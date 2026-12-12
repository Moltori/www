// Builds the Moltori static product & documentation site into dist/ in English (/)
// and Simplified Chinese (/zh/), with markdown twins, llms.txt, sitemap.xml, and link checks.
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { build as esbuild } from "esbuild";
import { Marked } from "marked";
import { parse as parseYaml } from "yaml";
import { loopFigure, renderPostFigure } from "./src/diagrams.mjs";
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

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>|`/g, "")
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-|-$/g, "") || "section";

function renderMarkdown(md, { base, lang, postDir, postSlug }) {
  const toc = [];
  const seen = new Map();
  let expanded = md
    .replace(/^\{\{loop:([\w-]+)\}\}$/gm, (_, focus) => loopFigure(lang, focus))
    .replace(/^\{\{shot:([\w-]+)\|([^\n]+)\}\}$/gm, (_, name, caption) => {
      const preferred = `images/docs/${name}.${lang}.webp`;
      const fallback = `images/docs/${name}.${lang === "en" ? "zh" : "en"}.webp`;
      const chosen = existsSync(join(root, "public", preferred)) ? preferred : fallback;
      return `<figure class="shot"><img src="${base}/${chosen}" alt="${esc(caption)}" loading="lazy"><figcaption>${esc(caption)}</figcaption></figure>`;
    })
    .replace(/```figure\r?\n([\s\S]*?)```/g, (_, jsonText) => {
      try {
        const spec = JSON.parse(jsonText);
        if (postDir && spec.src && !spec.src.startsWith("images/")) {
          const p = join(postDir, spec.src);
          if (existsSync(p)) spec._raw = readFileSync(p, "utf8");
        }
        return renderPostFigure(spec, postDir, postSlug, lang, base);
      } catch {
        return "";
      }
    });

  // Prefix internal markdown doc/research links cleanly with locale & base (leaving static downloadable files unlocalized)
  expanded = expanded.replace(/\]\(\/(docs|research)(\/[^)#\s]*)?(#[^)\s]*)?\)/g, (_, kind, rest = "", hash = "") => {
    if (rest && /\.[a-zA-Z0-9]+$/.test(rest)) {
      return `](${base}/${kind}${rest}${hash})`;
    }
    const cleanRest = rest ? `${rest.replace(/\/+$/, "")}/` : "/";
    return `](${localize(`/${kind}${cleanRest}`, lang, base)}${hash})`;
  });

  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const plain = text.replace(/<[^>]+>/g, "");
        const baseId = slugify(plain);
        const n = seen.get(baseId) ?? 0;
        seen.set(baseId, n + 1);
        const id = n ? `${baseId}-${n}` : baseId;
        if (depth === 2 || depth === 3) toc.push({ depth, id, text: plain });
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
    },
  });
  return { html: marked.parse(expanded), toc };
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
  publishAsset(basename(file.path), file.contents);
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

// 3. Load bilingual research notes
const postSlugs = readdirSync(join(root, "content/posts"), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(root, "content/posts", d.name, "meta.json")))
  .map((d) => d.name);

const postsByLang = {};
for (const lang of Object.keys(locales)) {
  postsByLang[lang] = postSlugs
    .map((slug) => {
      const dir = join(root, "content/posts", slug);
      const meta = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8"));
      const md = readFileSync(join(dir, `post.${lang}.md`), "utf8");
      const title = meta.title?.[lang] || meta.title?.en || slug;
      const shortTitle = title.split(/[:：]/)[0].trim();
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

// 4. Emit pages, markdown twins & Rungent knowledge docs for EN (/) and ZH (/zh/)
const urls = [];
const knowledge = [];
for (const lang of Object.keys(locales)) {
  const prefix = locales[lang].prefix.replace(/^\//, "");
  const emit = (rel, html) => {
    const outRel = prefix ? `${prefix}/${rel}` : rel;
    write(outRel, html);
    if (rel.endsWith("index.html")) {
      const webPath = outRel === "index.html" ? "/" : `/${outRel.replace(/index\.html$/, "")}`;
      urls.push(`${ORIGIN}${BASE}${webPath}`);
    }
  };

  emit("index.html", homePage({ at, origin: ORIGIN, base: BASE, lang, docs: docsByLang[lang], posts: postsByLang[lang] }));
  emit("research/index.html", researchIndexPage({ at, origin: ORIGIN, base: BASE, lang, docs: docsByLang[lang], posts: postsByLang[lang] }));

  for (const doc of docsByLang[lang]) {
    const { html, toc } = renderMarkdown(doc.md, { base: BASE, lang });
    const mdRel = prefix ? `${prefix}/docs/${doc.slug}.md` : `docs/${doc.slug}.md`;
    const mdDoc = `# ${doc.title}\n\n${doc.description}\n\n${doc.md}`.replace(/\{\{[^}]+\}\}\n?/g, "").trim();
    write(mdRel, `${mdDoc}\n`);
    knowledge.push({
      id: `${lang}/docs/${doc.slug}`,
      title: doc.title,
      url: localize(doc.path, lang, BASE),
      markdown: mdDoc,
    });
    emit(
      `docs/${doc.slug}/index.html`,
      docPage({ at, origin: ORIGIN, base: BASE, lang, docs: docsByLang[lang], posts: postsByLang[lang], doc, html, toc, mdPath: `/${mdRel}` }),
    );
  }

  for (const post of postsByLang[lang]) {
    const { html, toc } = renderMarkdown(post.md, { base: BASE, lang, postDir: post.dir, postSlug: post.slug });
    const mdRel = prefix ? `${prefix}/research/${post.slug}.md` : `research/${post.slug}.md`;
    const mdDoc = `# ${post.title}\n\n${post.abstract}\n\n${post.md}`;
    write(mdRel, mdDoc);
    knowledge.push({
      id: `${lang}/research/${post.slug}`,
      title: post.title,
      url: localize(post.path, lang, BASE),
      markdown: mdDoc.replace(/```figure[\s\S]*?```/g, "").trim(),
    });
    const asDoc = { ...post, description: post.abstract, group: "research" };
    emit(
      `research/${post.slug}/index.html`,
      docPage({ at, origin: ORIGIN, base: BASE, lang, docs: docsByLang[lang], posts: postsByLang[lang], doc: asDoc, html, toc, mdPath: `/${mdRel}` }),
    );
  }
}

// Emit bundled knowledge documents for the Cloudflare Worker Rungent runtime
writeFileSync(
  join(root, "src/server/docs.generated.ts"),
  `// Auto-generated by build.mjs: bilingual docs & research notes for Rungent knowledge.\nimport type { KnowledgeDocument } from "rungent/knowledge";\n\nexport const SITE_DOCS: KnowledgeDocument[] = ${JSON.stringify(knowledge, null, 1)};\n`,
);

// 5. Emit 404.html, .nojekyll, llms.txt, robots.txt, sitemap.xml
write("404.html", notFoundPage({ at, origin: ORIGIN, base: BASE, lang: "en" }));
write(".nojekyll", "");
write(
  "robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}${BASE}/sitemap.xml\n`,
);
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join("\n")}\n</urlset>\n`,
);
write(
  "llms.txt",
  [
    "# Moltori",
    "",
    "> Local-first Physical AI workbench. Wrap untouched robotics repos into FlowGraphs, run MuJoCo Warp simulations on any GPU compute daemon (`molt daemon` + `molt remote`), and inspect results locally on `localhost:8770` with zero login.",
    "",
    "## Docs (English)",
    ...docsByLang.en.map((d) => `- [${d.title}](${ORIGIN}${BASE}/docs/${d.slug}.md): ${d.description}`),
    "",
    "## Research Notes (English)",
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
    }
  }
}
walkHtml(out);
if (broken > 0) {
  throw new Error(`Found ${broken} broken internal link(s).`);
}
console.log(`Built Moltori www (${urls.length} pages, BASE="${BASE}", 0 broken links).`);
