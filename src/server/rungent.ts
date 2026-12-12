/** Embedded Rungent runtime for moltori.com, indexing all bilingual docs & research notes into D1. */
import { createRungent, type Rungent, SqlStore } from "rungent";
import { importPublicKeys, importSigningKey } from "rungent/delegation";
import { createKnowledge, type Knowledge, type KnowledgeDocument } from "rungent/knowledge";
import type { SqlDriver } from "rungent/sql";
import { d1Driver } from "rungent/sql/d1";
import { migrateSite } from "./db";
import { SITE_DOCS } from "./docs.generated";
import type { SiteEnv } from "./env";
import { createHost } from "./host";

/** Alibaba Cloud DashScope chain: Qwen Flash first, DeepSeek Flash fallback. */
const MODELS = ["qwen3.7-flash", "deepseek-v4.1-flash"] as const;

const INSTRUCTIONS = `You are the Moltori Assistant on https://moltori.com — the documentation and research portal for Moltori, a local-first, agent-native Physical AI workbench.

Your job is to answer questions about Moltori accurately from its bilingual docs and empirical research notes, citing the search hits you used as [1], [2].
- Always search the docs first before answering product, architecture, CLI, or empirical robotics research questions. If the first search hits miss, search again with alternate English or Chinese keywords.
- Match the visitor's language (Chinese for Chinese questions, English for English questions).
- Do not invent CLI flags, API endpoints, or benchmark numbers that are not in the docs. If something is not covered, say so plainly.

Key product facts:
- Moltori ("molten" + "mold" + Latin "oriri" + Japanese "ori") runs locally on http://127.0.0.1:8770 via \`molt up\` with zero cloud hosting, zero login wall, and an auto-booted local Rungent 0.15 sidecar (supporting DashScope, Gemini, OpenAI, or local OpenAI-compatible/Ollama endpoints via inline hot-reload setup).
- The unified \`molt\` CLI combines local lifecycle commands (\`molt up\`, \`molt daemon\`, \`molt remote\`, \`molt doctor\`, \`molt tunnel\`, \`molt init --template quickstart\`, FlowGraph authoring) with \`@rungent/cli\` over \`/mcp\`, exposing all gateway operations (\`molt status\`, \`molt tools\`, \`molt search\`, \`molt list-daemons\`, \`molt --yes save-daemon\`) with zero login on localhost.
- Heavy GPU workloads (MuJoCo Warp simulation, Docker builds, policy training) run on any remote GPU host via \`molt daemon --port 28804\` (with optional \`molt daemon install\` systemd persistence and \`molt daemon gc\` storage pruning) and connect to localhost via \`molt remote add <name> <url> --tags ... --default\` (transport-agnostic over Phaevo, VPN/Tailscale/Nebula, LAN, or \`ssh -N -L\`) or the \`/compute\` Cluster Matrix UI.
- Upstream robotics repos stay 100% untouched (zero \`import moltori\`): mount repos read-only (\`mode: ro\`) and wrap commands into typed \`nodes/<id>/node.yaml\` stages, Portals/Bus signal views, and Studio sinks wrapped in \`<SinkFailureEnvelope>\`. Container stages within a workspace/project attach to a per-project local Docker bridge (\`moltori-ws-<workspace>-<hash>\`) publishing ports on \`127.0.0.1\`, with managed relays for declared service ports across multi-daemon clusters (\`MOLTORI_BRIDGE_HOST_FIREWALL\` supports best-effort \`auto\` when root \`iptables\` is available, fail-closed \`strict\`, and disabled \`off\`; configure host \`INPUT\` firewall rules on unmanaged/non-root hosts if unrelated host services bind \`0.0.0.0\`).
- Three A800 GPU empirical grounding cases shaped Moltori v2: (1) Booster T2 Mimic (Viser 3D viewer, 6-stage FlowGraph + SHA-256 CAS), (2) RoboTwin Collab (interactive HITL gate + dataset manifests), and (3) Decoupled VLA / WAM Server Loop (scoped HTTP/WS services + tick-aligned imagined vs. actual frame comparison).
- GitHub repository: https://github.com/Moltori/moltori`;

const SKILL_GUIDE = `# Moltori Documentation & Research (moltori.com)

This host serves Moltori's bilingual documentation, empirical robotics research notes, and agent skill via Rungent search (\`search\`), MCP (\`https://moltori.com/mcp\`), and \`https://moltori.com/llms.txt\`.

To operate a local Moltori workbench (FlowGraphs, runs, compute daemons, Studio), start \`molt up\` on your machine and use its local \`/mcp\` or \`/skill.md\` endpoint.`;

export function siteDocuments(): KnowledgeDocument[] {
  return SITE_DOCS.map((doc) => ({ ...doc }));
}

async function hashOf(documents: KnowledgeDocument[]): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(documents));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function indexDocs(driver: SqlDriver, knowledge: Knowledge): Promise<void> {
  const documents = siteDocuments();
  const hash = await hashOf(documents);
  const rows = await driver.query<{ value: string }>(
    "SELECT value FROM site_meta WHERE key = 'docs_hash'",
  );
  if (rows[0]?.value === hash) return;
  await knowledge.migrate();
  await knowledge.ingest("docs", documents);
  const current = new Set(documents.map((d) => d.id));
  const stale = await driver.query<{ id: string }>(
    "SELECT id FROM rungent_knowledge_documents WHERE collection = 'docs'",
  );
  const gone = stale.map((r) => r.id).filter((id) => !current.has(id));
  if (gone.length > 0) await knowledge.remove("docs", gone);
  await driver.query(
    "INSERT INTO site_meta (key, value) VALUES ('docs_hash', $1) ON CONFLICT (key) DO UPDATE SET value = $1",
    [hash],
  );
}

const INDEX_RETRY_MS = 10 * 60 * 1000;

export interface Site {
  readonly rungent: Rungent;
  readonly host: ReturnType<typeof createHost>;
  readonly driver: SqlDriver;
  readonly knowledge: Knowledge;
}

let site: Site | undefined;
let indexed = false;
let indexRetryAt = 0;

async function indexOnce(driver: SqlDriver, knowledge: Knowledge): Promise<void> {
  const now = Date.now();
  if (indexed || now < indexRetryAt) return;
  try {
    await indexDocs(driver, knowledge);
    indexed = true;
  } catch (err) {
    indexRetryAt = now + INDEX_RETRY_MS;
    console.error("docs indexing failed; serving existing index", err);
  }
}

export async function siteFor(env: SiteEnv): Promise<Site> {
  site ??= await build(env);
  await indexOnce(site.driver, site.knowledge);
  return site;
}

async function build(env: SiteEnv): Promise<Site> {
  const driver = d1Driver(env.DB);
  const jwk = JSON.parse(env.RUNGENT_SIGNING_KEY) as JsonWebKey & { kid: string };
  const signingKey = await importSigningKey(jwk);
  const { d: _private, ...publicJwk } = jwk;
  const keys = await importPublicKeys([publicJwk]);
  const origin = env.SITE_URL;
  const host = createHost({ driver, visitorSecret: env.VISITOR_SECRET, keys, origin });
  const knowledge = createKnowledge({ driver });
  const rungent = createRungent({
    name: "Moltori Assistant",
    url: origin,
    host: {
      origin,
      openapi: "/api/openapi.json",
      fetch: (request) => Promise.resolve(host.fetch(request, env)),
    },
    signingKey,
    secret: env.RUNGENT_SECRET,
    store: new SqlStore(driver),
    models: {
      chain: MODELS.map((model) => ({
        id: model,
        provider: "dashscope" as const,
        model,
        apiKey: env.DASHSCOPE_API_KEY,
        vision: true,
      })),
    },
    instructions: INSTRUCTIONS,
    sources: [knowledge.source({ collections: () => ["docs"] })],
    skill: { guide: SKILL_GUIDE },
    limits: { maxSteps: 6, runTimeoutSeconds: 90 },
  });
  await migrateSite(driver);
  return { rungent, host, driver, knowledge };
}
