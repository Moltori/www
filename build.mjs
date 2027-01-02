// Builds the Moltori v0.1.8 static product & documentation site into dist/ in English (/)
// and Simplified Chinese (/zh/), with expanded markdown twins, redirect stubs, llms.txt,
// sitemap.xml, Rungent search-anchor parity checks, and broken-link checks.
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { build as esbuild } from "esbuild";
import { Marked } from "marked";
import { archDiagram, lifecyclesDiagram, loopFigure, renderPostFigure } from "./src/diagrams.mjs";
import { docPage, esc, homePage, localize, locales, notFoundPage, researchIndexPage } from "./src/page.mjs";

const root = import.meta.dirname;
const out = join(root, "dist");
const BASE = (process.env.SITE_BASE ?? "").replace(/\/+$/, "");
const ORIGIN = (process.env.SITE_ORIGIN ?? "https://moltori.com").replace(/\/+$/, "");

const read = (p) => readFileSync(join(root, p), "utf8");
const write = (p, body) => {
  mkdirSync(dirname(join(out, p)), { recursive: true });
  writeFileSync(join(out, p), body);
};

function frontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) throw new Error("missing frontmatter");
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (key) meta[key] = val;
  }
  return { meta, body: text.slice(m[0].length) };
}

// Match Rungent 0.15.8's exact markdown plain-text stripping and GitHub heading slugger
// (node_modules/rungent/dist/knowledge-*.js) so every search result fragment resolves in HTML.
const rungentPlainText = (md) =>
  String(md ?? "")
    .replace(/^\s*(`{3,}|~{3,}).*$/gm, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<(https?:\/\/[^>]+)>/g, "$1")
    .replace(/<\/?[A-Za-z][^>]*>/g, "")
    .replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/gm, "")
    .replace(/\*\*|__|\*|`|~~/g, "")
    .replace(/\s+/g, " ")
    .trim();

const rungentSlug = (heading) =>
  heading.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "").replace(/ /g, "-");

function uniqueSlug(seen, heading) {
  const base = rungentSlug(heading);
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

function redirectHtml(target) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${esc(target)}"><link rel="canonical" href="${esc(ORIGIN + target)}"><title>Redirecting…</title></head><body><p>Redirecting to <a href="${esc(target)}">${esc(target)}</a>…</p></body></html>\n`;
}

function localizeInternalLinks(md, { base, lang }) {
  return md.replace(/\]\(\/(docs|research)(\/[^)#\s]*)?(#[^)\s]*)?\)/g, (_, kind, rest = "", hash = "") => {
    if (rest && /\.[a-zA-Z0-9]+$/.test(rest)) {
      return `](${base}/${kind}${rest}${hash})`;
    }
    const cleanRest = rest ? `${rest.replace(/\/+$/, "")}/` : "/";
    return `](${localize(`/${kind}${cleanRest}`, lang, base)}${hash})`;
  });
}

function resolveDocShot(name, lang) {
  const preferred = `images/docs/${name}.${lang}.webp`;
  const fallback = `images/docs/${name}.${lang === "en" ? "zh" : "en"}.webp`;
  const chosen = existsSync(join(root, "public", preferred)) ? preferred : fallback;
  if (!existsSync(join(root, "public", chosen))) {
    throw new Error(`Missing doc screenshot: public/${preferred}`);
  }
  return chosen;
}

function expandMarkdownTwin(md, { origin, base, lang }) {
  const zh = lang === "zh";
  const archText = zh
    ? "> **架构概览（v0.1.8）**：本地控制面运行在 `localhost:8770`（免登录 Workbench / Composer / Studio + Gateway v0.1.8 + Rungent 0.15.8，98 项 CLI / 42 个只读 MCP），通过 HTTP/WS Bearer Token（经 Phaevo、Tailscale 或 SSH 转发）连接远端 GPU `molt daemon :28804`（NVML GPU 池 + SHA-256 CAS + 零侵入仓库）。"
    : "> **Architecture Summary (v0.1.8)**: Local control plane runs on `localhost:8770` (zero-login Workbench / Composer / Studio + Gateway v0.1.8 + Rungent 0.15.8, 98 CLI / 42 read-only MCP), linked over HTTP/WS Bearer Token (via Phaevo, Tailscale, or SSH) to remote GPU `molt daemon :28804` (NVML GPU pool + SHA-256 CAS + untouched repos).";
  const lifecyclesText = zh
    ? "> **节点生命周期与 L2 闭环**：`task`（退出码 0 归档至 SHA-256 CAS）、`service`（`scoped_to` 拉起并经 `http_ready` 就绪）、`interactive_gate`（暴露 `ports.ui` 并在运行中提交策展快照）、`instrument`（按需观测器，批量运行跳过），以及用于 1 kHz FMI 2.0 / 电驱代理仿真的 L2 闭环阶段（`flowgraph: plant_loop`）。"
    : "> **Node Lifecycles & L2 Closed Loop**: `task` (snapshots outputs to SHA-256 CAS on exit 0), `service` (starts via `scoped_to` and waits on `http_ready`), `interactive_gate` (serves `ports.ui` and commits versioned snapshots mid-run), `instrument` (on-demand viewer skipped in batch runs), plus synchronous L2 closed-loop stages (`flowgraph: plant_loop`) for 1 kHz FMI 2.0 / electric-drive surrogate co-sim.";
  const loopText = zh
    ? "> **闭环流程**：仓库挂载 → 策展与门控 → 策略训练 → 服务与绑定 → 同种子评测（全部运行在 GPU Compute Daemon 上并以 SHA-256 摘要串联）。"
    : "> **Loop**: Repo mount → Curate & gate → Training → Scoped services → Matched-seed evaluation (executed on GPU Compute Daemons and linked by SHA-256 digests).";

  const expanded = md
    .replace(/^\{\{arch\}\}$/gm, () => archText)
    .replace(/^\{\{lifecycles\}\}$/gm, () => lifecyclesText)
    .replace(/^\{\{loop:[\w-]+\}\}$/gm, () => loopText)
    .replace(/^\{\{grounding:([\w.-]+)\|([^\n]+)\}\}$/gm, (_, file, caption) => {
      const rel = `images/grounding/${file}`;
      if (!existsSync(join(root, "public", rel))) {
        throw new Error(`Missing grounding image: public/${rel}`);
      }
      return `![${caption}](${origin}${base}/${rel})`;
    })
    .replace(/^\{\{shot:([\w-]+)\|([^\n]+)\}\}$/gm, (_, name, caption) => {
      const chosen = resolveDocShot(name, lang);
      return `![${caption}](${origin}${base}/${chosen})`;
    });
  return localizeInternalLinks(expanded, { base, lang });
}

function renderMarkdown(md, { base, lang, title, postDir, postSlug }) {
  const toc = [];
  const seen = new Map();
  const deepSeen = new Map();
  const h1Id = uniqueSlug(seen, rungentPlainText(title));

  let expanded = md
    .replace(/^\{\{arch\}\}$/gm, () => archDiagram(lang))
    .replace(/^\{\{lifecycles\}\}$/gm, () => lifecyclesDiagram(lang))
    .replace(/^\{\{loop:([\w-]+)\}\}$/gm, (_, focus) => loopFigure(lang, focus))
    .replace(/^\{\{grounding:([\w.-]+)\|([^\n]+)\}\}$/gm, (_, file, caption) => {
      const rel = `images/grounding/${file}`;
      if (!existsSync(join(root, "public", rel))) {
        throw new Error(`Missing grounding image: public/${rel}`);
      }
      return `<figure class="shot"><img src="${base}/${rel}" alt="${esc(caption)}" loading="lazy"><figcaption>${esc(caption)}</figcaption></figure>`;
    })
    .replace(/^\{\{shot:([\w-]+)\|([^\n]+)\}\}$/gm, (_, name, caption) => {
      const chosen = resolveDocShot(name, lang);
      return `<figure class="shot"><img src="${base}/${chosen}" alt="${esc(caption)}" loading="lazy"><figcaption>${esc(caption)}</figcaption></figure>`;
    })
    .replace(/```figure\r?\n([\s\S]*?)```/g, (_, jsonText) => {
      try {
        const spec = JSON.parse(jsonText);
        if (postDir && spec.src && !spec.src.startsWith("images/") && !spec.src.startsWith("grounding/")) {
          const p = join(postDir, spec.src);
          if (existsSync(p)) spec._raw = readFileSync(p, "utf8");
        }
        return renderPostFigure(spec, postDir, postSlug, lang, base);
      } catch {
        return "";
      }
    });

  expanded = localizeInternalLinks(expanded, { base, lang });

  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text: rawText }) {
        const htmlText = this.parser.parseInline(tokens);
        const plain = rungentPlainText(rawText);
        const id = depth <= 3 ? uniqueSlug(seen, plain) : uniqueSlug(deepSeen, plain);
        if (depth === 2 || depth === 3) toc.push({ depth, id, text: plain });
        return `<h${depth} id="${esc(id)}">${htmlText}</h${depth}>\n`;
      },
    },
  });
  return { html: marked.parse(expanded), toc, h1Id };
}

function extractRungentAnchors(markdown) {
  const slugs = new Map();
  const anchors = [];
  let fence;
  for (const line of markdown.split(/\r?\n/)) {
    const fenceMark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (fenceMark?.startsWith(fence)) fence = undefined;
      continue;
    }
    if (fenceMark) {
      fence = fenceMark;
      continue;
    }
    const heading = /^ {0,3}(#{1,3})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/.exec(line);
    if (!heading) continue;
    const explicit = /^(.*?)[ \t]*\{#([\p{L}\p{N}_][\p{L}\p{N}_:.-]*)\}$/u.exec(heading[2]);
    const title = rungentPlainText(explicit ? explicit[1] : heading[2]);
    if (explicit) {
      const anchor = explicit[2];
      slugs.set(anchor, (slugs.get(anchor) ?? 0) + 1);
      anchors.push(anchor);
    } else {
      anchors.push(uniqueSlug(slugs, title));
    }
  }
  return anchors;
}

// 1. Reset dist/ & copy public assets + hashed styles/js
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, "public"), out, { recursive: true });
if (existsSync(join(root, "src/fonts"))) {
  cpSync(join(root, "src/fonts"), join(out, "assets/fonts"), { recursive: true });
}
const hashed = {};
function publishAsset(file, content) {
  const hash = createHash("sha256").update(content).digest("hex").slice(0, 10);
  const name = file.replace(/(\.[^.]+)$/, `.${hash}$1`);
  write(`assets/${name}`, content);
  hashed[file] = `${BASE}/assets/${name}`;
}
for (const file of ["styles.css", "site.js"]) {
  let content = read(`src/${file}`);
  if (file === "styles.css") content = content.replaceAll('url("fonts/', `url("${BASE}/assets/fonts/`);
  publishAsset(file, content);
}

// Bundle the Rungent floating assistant & ⌘K search island
const islandBundle = await esbuild({
  entryPoints: { rungent: join(root, "islands/rungent.tsx") },
  bundle: true,
  format: "esm",
  splitting: false,
  minify: true,
  write: false,
  outdir: "out",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
});
for (const file of islandBundle.outputFiles) {
  publishAsset(file.path.split("/").pop(), file.contents);
}
const at = (file) => hashed[file];

// 2. Load bilingual docs
const docSlugs = [...new Set(readdirSync(join(root, "content/docs")).filter((f) => f.endsWith(".en.md")).map((f) => f.replace(/\.en\.md$/, "")))];
const docsByLang = {};
for (const lang of Object.keys(locales)) {
  docsByLang[lang] = docSlugs
    .map((slug) => {
      const raw = read(`content/docs/${slug}.${lang}.md`);
      const { meta, body } = frontmatter(raw);
      return {
        slug,
        title: meta.title || slug,
        description: meta.description || "",
        group: meta.group || "use",
        order: Number(meta.order ?? 99),
        path: `/docs/${slug}/`,
        md: body,
      };
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

// 3. Load bilingual empirical benchmark reports
const postSlugs = existsSync(join(root, "content/posts"))
  ? readdirSync(join(root, "content/posts"), { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(join(root, "content/posts", d.name, "meta.json")))
      .map((d) => d.name)
  : [];

const postsByLang = {};
for (const lang of Object.keys(locales)) {
  postsByLang[lang] = postSlugs
    .map((slug) => {
      const dir = join(root, "content/posts", slug);
      const meta = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8"));
      const md = readFileSync(join(dir, `post.${lang}.md`), "utf8");
      const title = meta.title?.[lang] || meta.title?.en || slug;
      const shortTitle = meta.shortTitle?.[lang] || title.split(/[:：]/)[0].trim();
      return {
        slug,
        title,
        shortTitle,
        date: meta.date || "",
        tags: meta.tags || [],
        abstract: meta.abstract?.[lang] || meta.abstract?.en || "",
        path: `/research/${slug}/`,
        dir,
        md,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

// 4. Emit pages, expanded markdown twins & Rungent knowledge docs for EN (/) and ZH (/zh/)
const urls = [];
const knowledge = [];
const legacyDocRedirects = {
  tour: "/docs/workbench/",
  projects: "/docs/workbench/",
  scenes: "/docs/flowgraph/",
  data: "/docs/studio-sinks/",
  training: "/docs/compute/",
  policies: "/docs/plant-cosim/",
  evaluation: "/docs/studio-sinks/",
  loops: "/docs/flowgraph/",
  examples: "/docs/prebuilt-demos/",
  assistant: "/docs/agents/",
  faq: "/docs/troubleshooting/",
};

for (const lang of Object.keys(locales)) {
  const prefix = locales[lang].prefix.replace(/^\//, "");
  const emit = (rel, html, addToSitemap = true) => {
    const outRel = prefix ? `${prefix}/${rel}` : rel;
    write(outRel, html);
    if (addToSitemap && rel.endsWith("index.html")) {
      const webPath = outRel === "index.html" ? "/" : `/${outRel.replace(/index\.html$/, "")}`;
      urls.push(`${ORIGIN}${BASE}${webPath}`);
    }
  };

  emit("index.html", homePage({ at, origin: ORIGIN, base: BASE, lang, docs: docsByLang[lang], posts: postsByLang[lang] }));
  emit("research/index.html", researchIndexPage({ at, origin: ORIGIN, base: BASE, lang, docs: docsByLang[lang], posts: postsByLang[lang] }));
  emit("docs/index.html", redirectHtml(localize("/docs/quickstart/", lang, BASE)), false);
  for (const [oldSlug, target] of Object.entries(legacyDocRedirects)) {
    emit(`docs/${oldSlug}/index.html`, redirectHtml(localize(target, lang, BASE)), false);
  }

  for (const doc of docsByLang[lang]) {
    const { html, toc, h1Id } = renderMarkdown(doc.md, { base: BASE, lang, title: doc.title });
    const mdRel = prefix ? `${prefix}/docs/${doc.slug}.md` : `docs/${doc.slug}.md`;
    const mdBody = expandMarkdownTwin(doc.md, { origin: ORIGIN, base: BASE, lang });
    const mdDoc = `# ${doc.title}\n\n${doc.description}\n\n${mdBody}`;
    write(mdRel, mdDoc);
    knowledge.push({
      id: `${lang}/docs/${doc.slug}`,
      title: doc.title,
      url: localize(doc.path, lang, BASE),
      markdown: mdDoc.trim(),
    });
    emit(
      `docs/${doc.slug}/index.html`,
      docPage({ at, origin: ORIGIN, base: BASE, lang, docs: docsByLang[lang], posts: postsByLang[lang], doc, html, toc, h1Id, mdPath: `/${mdRel}` }),
    );
  }

  for (const post of postsByLang[lang]) {
    const { html, toc, h1Id } = renderMarkdown(post.md, { base: BASE, lang, title: post.title, postDir: post.dir, postSlug: post.slug });
    const mdRel = prefix ? `${prefix}/research/${post.slug}.md` : `research/${post.slug}.md`;
    const mdBody = expandMarkdownTwin(post.md.replace(/```figure[\s\S]*?```/g, ""), { origin: ORIGIN, base: BASE, lang });
    const mdDoc = `# ${post.title}\n\n${post.abstract}\n\n${mdBody}`;
    write(mdRel, mdDoc);
    knowledge.push({
      id: `${lang}/research/${post.slug}`,
      title: post.title,
      url: localize(post.path, lang, BASE),
      markdown: mdDoc.trim(),
    });
    const asDoc = { ...post, description: post.abstract, group: "research" };
    emit(
      `research/${post.slug}/index.html`,
      docPage({ at, origin: ORIGIN, base: BASE, lang, docs: docsByLang[lang], posts: postsByLang[lang], doc: asDoc, html, toc, h1Id, mdPath: `/${mdRel}` }),
    );
  }
}

// Emit bundled knowledge documents for the Cloudflare Worker Rungent runtime
writeFileSync(
  join(root, "src/server/docs.generated.ts"),
  `// Auto-generated by build.mjs: bilingual v0.1.8 docs & empirical benchmark reports for Rungent knowledge.\nimport type { KnowledgeDocument } from "rungent/knowledge";\n\nexport const SITE_DOCS: KnowledgeDocument[] = ${JSON.stringify(knowledge, null, 1)};\n`,
);

// 5. Emit 404.html, .nojekyll, llms.txt, robots.txt, sitemap.xml
write("404.html", notFoundPage({ at, origin: ORIGIN, base: BASE, lang: "en" }));
write(".nojekyll", "");
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}${BASE}/sitemap.xml\n`);
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join("\n")}\n</urlset>\n`,
);
write(
  "llms.txt",
  [
    "# Moltori (v0.1.8)",
    "",
    "> Local-first Physical AI workbench. Wrap untouched robotics repos into FlowGraphs, inspect three pre-baked benchmark demos (01-booster-t2, 02-robotwin, 03-vla-wam), link any GPU compute daemon (`molt daemon` + `molt remote`), and automate via Rungent 0.15.8 (98 CLI ops + 42 read-only `/mcp` tools) on `localhost:8770` with zero login.",
    "",
    "## Docs (English)",
    ...docsByLang.en.map((d) => `- [${d.title}](${ORIGIN}${BASE}/docs/${d.slug}.md): ${d.description}`),
    "",
    "## Empirical Benchmark Reports (English)",
    ...postsByLang.en.map((p) => `- [${p.title}](${ORIGIN}${BASE}/research/${p.slug}.md)`),
    "",
    "## Agent Skill",
    `- [MOLTORI_SKILL.md](${ORIGIN}${BASE}/skill.md)`,
    "",
  ].join("\n"),
);

// 6. Verify all internal href/src links resolve inside dist/
let broken = 0;
function walkHtml(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full);
    else if (entry.name.endsWith(".html")) {
      const txt = readFileSync(full, "utf8");
      if (txt.includes("&amp;amp;")) {
        console.error(`DOUBLE ESCAPE in ${full.slice(out.length)}`);
        broken++;
      }
      for (const m of txt.matchAll(/(?:href|src)="([^"]+)"/g)) {
        const ref = m[1];
        if (ref.startsWith("http://") || ref.startsWith("https://") || ref.startsWith("#") || ref.startsWith("mailto:")) continue;
        const clean = ref.split("#")[0].split("?")[0];
        if (!clean.startsWith("/")) continue;
        const stripped = BASE && clean.startsWith(BASE) ? clean.slice(BASE.length) || "/" : clean;
        if (/^\/(mcp|api\/|rungent\/)/.test(stripped)) continue;
        const target = stripped.endsWith("/") ? join(out, stripped, "index.html") : join(out, stripped);
        if (!existsSync(target)) {
          console.error(`BROKEN LINK in ${full.slice(out.length)}: ${ref} -> ${target}`);
          broken++;
        }
      }
      for (const m of txt.matchAll(/data-traj-src="([^"]+)"/g)) {
        const ref = m[1].split("?")[0];
        const stripped = BASE && ref.startsWith(BASE) ? ref.slice(BASE.length) || "/" : ref;
        const target = join(out, stripped.replace(/^\//, ""));
        if (!existsSync(target)) {
          console.error(`MISSING TRAJ JSON in ${full.slice(out.length)}: ${ref} -> ${target}`);
          broken++;
        } else {
          try {
            const traj = JSON.parse(readFileSync(target, "utf8"));
            if (!Array.isArray(traj.geoms) || traj.geoms.length === 0 || !Array.isArray(traj.frames) || traj.frames.length === 0) {
              console.error(`INVALID TRAJ JSON in ${full.slice(out.length)}: ${ref} (empty geoms or frames)`);
              broken++;
            }
          } catch (err) {
            console.error(`UNPARSEABLE TRAJ JSON in ${full.slice(out.length)}: ${ref} (${err.message})`);
            broken++;
          }
        }
      }
    }
  }
}
walkHtml(out);

// Enforce usage-focused zero-raster homepage & interactive quickstart architecture blueprint invariants
for (const homeRel of ["index.html", "zh/index.html"]) {
  const html = readFileSync(join(out, homeRel), "utf8");
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
  const mainHtml = mainMatch ? mainMatch[1] : "";
  if (/<img\b/i.test(mainHtml)) {
    console.error(`RASTER <img> inside <main> on /${homeRel}`);
    broken++;
  }
  if (mainHtml.includes("data-arch-blueprint")) {
    console.error(`UNEXPECTED data-arch-blueprint inside <main> on /${homeRel}`);
    broken++;
  }
}
for (const qsRel of ["docs/quickstart/index.html", "zh/docs/quickstart/index.html"]) {
  const html = readFileSync(join(out, qsRel), "utf8");
  if (!html.includes("data-arch-blueprint")) {
    console.error(`MISSING data-arch-blueprint on /${qsRel}`);
    broken++;
  }
}

// 7. Verify every Rungent knowledge heading anchor exists in its generated HTML page
let missingAnchors = 0;
let totalAnchors = 0;
for (const doc of knowledge) {
  const urlWithoutBase = BASE && doc.url.startsWith(BASE) ? doc.url.slice(BASE.length) || "/" : doc.url;
  const htmlRel = urlWithoutBase.replace(/^\//, "") + "index.html";
  const htmlFile = join(out, htmlRel);
  if (!existsSync(htmlFile)) {
    console.error(`MISSING HTML for knowledge doc ${doc.id}: ${htmlFile}`);
    missingAnchors++;
    continue;
  }
  const html = readFileSync(htmlFile, "utf8");
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1].replaceAll("&amp;", "&").replaceAll("&quot;", '"')));
  for (const anchor of extractRungentAnchors(doc.markdown)) {
    totalAnchors++;
    if (!ids.has(anchor)) {
      console.error(`MISSING ANCHOR in ${htmlRel} (${doc.id}): #${anchor}`);
      missingAnchors++;
    }
  }
}

// 8. Verify generated markdown twins have zero raw {{...}} directives and localized zh internal links
let badMd = 0;
const escapedBase = BASE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const unlocalizedZhRe = new RegExp(`\\]\\(${escapedBase}\\/(docs|research)\\/`);
function walkMd(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkMd(full);
    else if (entry.name.endsWith(".md")) {
      const rel = full.slice(out.length);
      if (rel === "/skill.md") continue;
      const txt = readFileSync(full, "utf8");
      if (/\{\{(?:shot|grounding|arch|lifecycles|loop)[:}]/.test(txt)) {
        console.error(`RAW DIRECTIVE in ${rel}`);
        badMd++;
      }
      if (rel.startsWith("/zh/") && unlocalizedZhRe.test(txt)) {
        console.error(`UNLOCALIZED LINK in ${rel}`);
        badMd++;
      }
    }
  }
}
walkMd(out);

if (broken > 0 || missingAnchors > 0 || badMd > 0) {
  throw new Error(`Build verification failed: ${broken} broken/escaped link(s), ${missingAnchors} missing anchor(s), ${badMd} markdown twin issue(s).`);
}
console.log(`Built Moltori www v0.1.8 (${urls.length} pages, ${totalAnchors} Rungent anchors verified, BASE="${BASE}", 0 errors).`);
