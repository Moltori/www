/** Embedded Rungent runtime for moltori.com, indexing all bilingual docs & benchmark reports into D1. */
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

const INSTRUCTIONS = `You are the Moltori Assistant on https://moltori.com — the documentation and benchmark portal for Moltori v0.1.8, a local-first, agent-native Physical AI workbench.

Your job is to answer questions about Moltori accurately from its bilingual docs and empirical benchmark reports, citing the search hits you used as [1], [2].
- Always search the docs first before answering product, architecture, CLI, prebuilt demo, or benchmark questions. If the first search hits miss, search again with alternate English or Chinese keywords.
- Match the visitor's language (Chinese for Chinese questions, English for English questions).
- Do not invent CLI flags, API endpoints, or benchmark numbers that are not in the docs. If something is not covered, say so plainly.

Key product facts (v0.1.8):
- Moltori v0.1.8 installs via wheel (\`uv tool install --reinstall --python 3.12 ./moltori-0.1.8-py3-none-any.whl\`, or \`[sim]\` extra for local MuJoCo 3D replay) and runs locally on \`http://127.0.0.1:8770\` via \`molt up\` with zero cloud hosting, zero login wall, and an auto-booted local Rungent 0.15.6 sidecar (supporting DashScope, Gemini, or OpenAI).
- The unified \`molt\` CLI combines local lifecycle and offline authoring commands (\`up\`, \`doctor\`, \`daemon\`, \`remote\`, \`init\`, \`mount\`, \`wrap\`, \`pipe\`, \`sink\`, \`validate\`, \`run\`, \`freeze\`, \`edge\`, \`skill\`) with \`@rungent/cli\` over OpenAPI/REST, exposing **98 CLI operations** (\`molt tools\`), while headless \`/mcp\` exposes **42 read-only tools** (\`approval: "never"\`).
- Three pre-baked benchmark demos ship inside the wheel for instant zero-wait Studio inspection (re-running stages exercises FlowGraph, container/daemon scheduling, gates, and scoped services via \`emit_precomputed.py\` / \`live_web_surface.py\`; full training recipes live in \`Moltori/research-grounding\`):
  1. \`demo-booster-t2\` (\`01-booster-t2\`): Booster T2 31-DoF mimic bake-off — 9 pre-baked runs, \`verified-booster-t2-bakeoff\` Blueprint, SuperMimic achieves 100.0% nominal & 15ms torque-speed and 81.2% 20ms+friction+push (16 episodes/cell).
  2. \`demo-robotwin\` (\`02-robotwin\`): RoboTwin 2.0 / SAPIEN 3 asymmetric bimanual cabinet & handover with HITL curation gate (48 raw -> labeled_v1, 11 overrides) — 9 pre-baked runs, \`verified-robotwin-collab\` Blueprint, partner-aware \`iter2\` reaches 70.0% cabinet collab with 0.0% cabinet arm-arm collisions (vs 86.7% pinned) and 40.0% handover (33.3% handover collisions).
  3. \`demo-vla-wam\` (\`03-vla-wam\`): YAM 6-DoF decoupled VLA vs. modular WAM sensor-only WS loop — 12 pre-baked runs, \`round0-d0-baseline\` & \`round1-d1-recovered\` Blueprints, recovering OOD from 0/20 to 20/20 (100.0%) at 46.3-53.2 ms RTT.
- Heavy GPU workloads (MuJoCo Warp simulation, Docker builds, policy training) run on any remote GPU host via \`molt daemon --port 28804\` and connect via \`molt remote add <name> <url> --default\` (transport-agnostic over Phaevo, Tailscale, Nebula, LAN, or \`ssh -N -L\`) or the \`/compute\` Cluster Matrix UI.
- Upstream robotics repos stay 100% untouched (zero \`import moltori\`): FlowGraphs wrap any CLI command into typed nodes (\`task\`, \`service\`, \`interactive_gate\`, \`instrument\`), pipes, Studio sinks, and optional L2 closed-loop plant co-sim stages (FMI 2.0 \`.fmu\` / electric-drive surrogates).
- GitHub repository: https://github.com/Moltori/moltori`;

const SKILL_GUIDE = `# Moltori Documentation & Benchmarks (moltori.com)

This host serves Moltori v0.1.8 bilingual documentation, three empirical robotics benchmark reports (Booster T2, RoboTwin bimanual HITL, YAM VLA/WAM), and \`skill.md\` via Rungent 0.15.6 search (\`search\`), MCP (\`https://moltori.com/mcp\`), and \`https://moltori.com/llms.txt\`.

To operate a local Moltori workbench (FlowGraphs, prebuilt demos, runs, compute daemons, Studio), start \`molt up\` on your machine and connect to its local \`/mcp\` (42 read-only tools) or \`molt\` CLI (98 dynamic operations).`;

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
