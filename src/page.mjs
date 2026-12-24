import { archDiagram } from "./diagrams.mjs";

export const repoUrl = "https://github.com/Moltori/moltori";
export const wwwRepoUrl = "https://github.com/Moltori/www";
export const version = "0.1.0";

export const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export const locales = {
  en: { prefix: "", html: "en", short: "EN" },
  zh: { prefix: "/zh", html: "zh-CN", short: "中文" },
};

export const localize = (path, lang, base = "") => `${base}${locales[lang].prefix}${path}`;

const mark = `<svg class="mark" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false"><defs><linearGradient id="m-bg" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#141926"/><stop offset="100%" stop-color="#090C14"/></linearGradient><linearGradient id="m-md" x1="10" y1="22" x2="32" y2="52" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#5B6B91"/><stop offset="50%" stop-color="#323C56"/><stop offset="100%" stop-color="#1D2436"/></linearGradient><linearGradient id="m-un" x1="46" y1="19" x2="26" y2="41" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FBBF24"/><stop offset="48%" stop-color="#F97316"/><stop offset="100%" stop-color="#B43B08"/></linearGradient><linearGradient id="m-ov" x1="18" y1="43" x2="38" y2="19" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#C2410C"/><stop offset="45%" stop-color="#F97316"/><stop offset="100%" stop-color="#FDE047"/></linearGradient><radialGradient id="m-or" cx="30.8" cy="14" r="7.5" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FFFBEB"/><stop offset="42%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F97316"/></radialGradient><mask id="m-ct"><rect width="64" height="64" fill="#FFF"/><path d="M18.2 41.2 V22.4 L22.8 19.2 L38.0 36.2 L34.2 39.6 L23.8 27.9 V43.0 Z" fill="#000" stroke="#000" stroke-width="3" stroke-linejoin="round"/></mask></defs><rect x="2" y="2" width="60" height="60" rx="16" fill="url(#m-bg)" stroke="#2A334B" stroke-width="1.5"/><path d="M10 25.5 L15.2 22.8 V42.8 L29.4 47.4 V52.8 L12.2 47.2 C10.9 46.8 10 45.5 10 44.1 Z" fill="url(#m-md)"/><path d="M54 25.5 L48.8 22.8 V42.8 L34.6 47.4 V52.8 L51.8 47.2 C53.1 46.8 54 45.5 54 44.1 Z" fill="url(#m-md)"/><path d="M30.8 52.6 V46.4 L32 44.8 L33.2 46.4 V52.6 Z" fill="#F97316"/><path d="M45.8 41.2 V22.4 L41.2 19.2 L26.0 36.2 L29.8 39.6 L40.2 27.9 V43.0 Z" fill="url(#m-un)" mask="url(#m-ct)"/><path d="M18.2 41.2 V22.4 L22.8 19.2 L38.0 36.2 L34.2 39.6 L23.8 27.9 V43.0 Z" fill="url(#m-ov)"/><circle cx="32" cy="14.8" r="4.6" fill="url(#m-or)"/></svg>`;

const ui = {
  en: {
    siteTitle: "Moltori · Local-first Physical AI Workbench",
    tagline: "Local-first Physical AI workbench. Wrap untouched robotics repos into FlowGraphs and link any GPU daemon.",
    docs: "Docs",
    overview: "Overview",
    quickstart: "Quickstart",
    compute: "Compute Daemons",
    research: "Research Notes",
    forAgents: "For Agents",
    project: "Project",
    source: "GitHub",
    search: "Search or ask",
    menu: "Menu",
    skip: "Skip to content",
    onThisPage: "On this page",
    markdownTwin: "Read as Markdown",
    groups: { start: "Get Started", use: "Workbench & Compute", reference: "Reference", research: "Research Notes" },
    heroBadge: "molt up · zero login · decoupled GPU daemon",
    heroTitle: "Forge robotic motion locally. Link any GPU compute base.",
    heroLead:
      "Moltori is a local-first Physical AI workbench. Wrap untouched robotics repositories into executable FlowGraphs, inspect live MuJoCo Warp worlds in Studio, and connect remote GPU hosts like b-a800-06 via a lightweight compute daemon — zero cloud hosting, zero login wall.",
    ctaStart: "Quickstart",
    ctaResearch: "Empirical Research",
    ctaGithub: "View on GitHub",
    cmd1: "1. Run local workbench (no login)",
    cmd2: "2. Start daemon on GPU host (e.g. b-a800-06)",
    cmd3: "3. Register reachable daemon URL",
    archTitle: "Local-first architecture",
    archLead: "The control plane runs on localhost:8770. Heavy Docker builds, MuJoCo Warp simulations, and policy training run wherever your GPUs live.",
    pillarsTitle: "Built around real robotics R&D",
    pillars: [
      ["Zero-invasion FlowGraphs", "Upstream repos stay 100% untouched — zero import moltori, zero proprietary wrappers. Wrap any CLI command into typed nodes, pipes, and Studio sinks."],
      ["Anywhere GPU Compute Daemon", "Run molt daemon on b-a800-06 or any workstation, expose it via Phaevo, Tailscale, or HushSign hardware-backed SSH, and register its URL with molt remote or /compute."],
      ["Agent-native via Rungent 0.15", "One 188-operation OpenAPI catalog powers the auto-booted local assistant (⌘J), zero-login /mcp, unified molt CLI (@rungent/cli), and skill.md with explicit approval before every write."],
    ],
    b06Title: "Empirical Grounding on b-a800-06",
    b06Lead: "Before finalizing Moltori v2, we built and ran three non-toy, zero-Moltori robotics workflows on b-a800-06 A800 GPUs and designed the workbench around their real friction.",
    b06Cases: [
      {
        id: "booster",
        tab: "Case 1 · Booster T2 Mimic",
        tag: "b-a800-06 · GPUs 2–3 · :29100 Viser",
        summary: "Multi-environment humanoid imitation bakeoff preserving sibling uv checkouts across separate training and evaluation containers.",
        metrics: [["FlowGraph", "6 stages · 12 pipes"], ["Artifacts", "SHA-256 CAS"], ["Isolation", "Per-stage containers"]],
        shots: [
          ["bakeoff_rollouts.png", "Booster T2 matched-seed rollout contact sheet comparing baseline vs. trained mimic policies."],
          ["training_and_stress.png", "Training curves and physical stress-test diagnostics recorded on b-a800-06."],
        ],
      },
      {
        id: "robotwin",
        tab: "Case 2 · RoboTwin Collab",
        tag: "b-a800-06 · GPUs 4–5 · :29200 HITL Gate",
        summary: "Asymmetric dual-arm cabinet collaboration with an interactive human-in-the-loop curation gate that commits versioned snapshots mid-run.",
        metrics: [["FlowGraph", "5 stages · 9 pipes"], ["Gate", "HITL web labeler"], ["Lineage", "Per-arm digest stamps"]],
        shots: [
          ["cabinet_collab.png", "Dual-arm cabinet collaboration rollout on RoboTwin evaluated on matched seeds."],
          ["labeler_workbench_preview.png", "Interactive HITL curation gate embedded directly in Studio via reverse-proxied UI origin."],
        ],
      },
      {
        id: "vlawam",
        tab: "Case 3 · Decoupled VLA / WAM",
        tag: "b-a800-06 · GPUs 6–7 · :29300–29302",
        summary: "Decoupled Vision-Language-Action & World-Action Model server loop with failure-cohort lineage tracing and tick-aligned imagined vs. actual frame comparison.",
        metrics: [["FlowGraph", "10 stages · 12 pipes"], ["Topology", "Scoped HTTP/WS services"], ["Audit", "Tick-aligned WAM compare"]],
        shots: [
          ["wam_imagined_vs_actual.png", "World-Action Model imagined frames aligned tick-for-tick against actual rollout observations."],
          ["language_sensitivity_probe.png", "Language sensitivity probe verifying real policy conditioning across held-out prompts."],
        ],
      },
    ],
    researchTitle: "Research Notes & Benchmarks",
    researchLead: "Honest, reproducible engineering reports migrated from our internal dev lab — reporting failures alongside successes with SHA-256 lineage.",
    readNote: "Read note →",
    rights: ". Open engineering documentation for Moltori.",
    notFound: "Page not found",
    notFoundLead: "This URL does not exist on the Moltori documentation site.",
    home: "Back to Overview",
  },
  zh: {
    siteTitle: "Moltori · 本地优先的具身智能与物理 AI 工作台",
    tagline: "本地优先的具身智能工作台。零侵入编排机器人仓库为 FlowGraph，通过 Compute Daemon 连接任意 GPU 算力底座。",
    docs: "文档",
    overview: "概览",
    quickstart: "快速开始",
    compute: "算力守护进程",
    research: "研究笔记",
    forAgents: "供 Agent 读取",
    project: "项目",
    source: "GitHub",
    search: "搜索或提问",
    menu: "菜单",
    skip: "跳到正文",
    onThisPage: "本页目录",
    markdownTwin: "查看 Markdown 原文",
    groups: { start: "快速上手", use: "工作台与算力", reference: "参考文档", research: "研究笔记" },
    heroBadge: "molt up · 零登录 · 解耦 GPU 算力 Daemon",
    heroTitle: "在本地锻造机器人运动，链接任意 GPU 算力底座。",
    heroLead:
      "Moltori 是本地优先的具身智能与物理 AI 工作台。无需改造上游机器人仓库即可编排 FlowGraph，在 Studio 实时观测 MuJoCo Warp 仿真与评测，并通过轻量 Compute Daemon 链接 b-a800-06 等任意 GPU 节点——零云端托管、零登录墙。",
    ctaStart: "快速开始",
    ctaResearch: "查看实证研究",
    ctaGithub: "访问 GitHub",
    cmd1: "1. 本地启动工作台（免登录）",
    cmd2: "2. 在 GPU 算力机（如 b-a800-06）启动守护进程",
    cmd3: "3. 在本地登记可达算力端点",
    archTitle: "本地优先解耦架构",
    archLead: "控制面直接运行在 localhost:8770；容器构建、MuJoCo Warp 仿真与策略训练下沉到任意可访问的 GPU 算力守护进程。",
    pillarsTitle: "源于真实机器人研发闭环",
    pillars: [
      ["零侵入 FlowGraph", "上游机器人仓库保持 100% 原样——零 import moltori、零专有包装；将原生 CLI 直接封装为带类型端口的节点、管道与 Studio 面板。"],
      ["任意 GPU 算力 Daemon", "在 b-a800-06 或任意工作站运行 molt daemon，网络可达交由 Phaevo、Tailscale 或 HushSign 硬件密钥 SSH 处理，通过 molt remote 或 /compute 登记 URL 即可使用。"],
      ["Rungent 0.15 原生 Agent 与统一 CLI", "同一份 188 项 OpenAPI 目录同时驱动随 molt up 自动拉起的本地助手（⌘J）、免登录 /mcp、由 @rungent/cli 赋能的统一 molt CLI 与 skill.md，所有写操作先经确认。"],
    ],
    b06Title: "b-a800-06 真实机器人研发实证",
    b06Lead: "在定型 Moltori v2 之前，我们在 b-a800-06 的 A800 GPU 上跑通了三套零平台侵入的真实机器人研发工作流，并围绕真实工程摩擦反推架构设计。",
    b06Cases: [
      {
        id: "booster",
        tab: "案例 1 · Booster T2 人形模仿",
        tag: "b-a800-06 · GPUs 2–3 · :29100 Viser",
        summary: "多环境人形机器人模仿学习对比评测，在独立训练与评估容器之间完整保留同级 uv 依赖路径。",
        metrics: [["FlowGraph", "6 阶段 · 12 管道"], ["产物追溯", "SHA-256 CAS"], ["环境隔离", "按阶段独立容器"]],
        shots: [
          ["bakeoff_rollouts.png", "Booster T2 同种子回放对比图，直观对比基线策略与迭代模仿策略的稳定性。"],
          ["training_and_stress.png", "b-a800-06 上记录的训练曲线与物理扰动压力测试结果。"],
        ],
      },
      {
        id: "robotwin",
        tab: "案例 2 · RoboTwin 双臂协作",
        tag: "b-a800-06 · GPUs 4–5 · :29200 HITL 门控",
        summary: "非对称双臂柜门协作任务，引入人工交互筛选门控（interactive_gate），在运行中按版本提交策展快照。",
        metrics: [["FlowGraph", "5 阶段 · 9 管道"], ["交互门控", "Studio 内嵌标注台"], ["血缘记录", "左右臂独立摘要"]],
        shots: [
          ["cabinet_collab.png", "RoboTwin 双臂协作开柜任务同种子评测回放。"],
          ["labeler_workbench_preview.png", "经反向代理直接嵌入 Studio 的人工交互筛选界面。"],
        ],
      },
      {
        id: "vlawam",
        tab: "案例 3 · 解耦 VLA / WAM 闭环",
        tag: "b-a800-06 · GPUs 6–7 · :29300–29302",
        summary: "解耦视觉-语言-动作（VLA）与世界动作模型（WAM）服务闭环，支持失败样本血缘追踪与按时间步对齐的预测帧/实测帧对比。",
        metrics: [["FlowGraph", "10 阶段 · 12 管道"], ["进程拓扑", "作用域 HTTP/WS 服务"], ["科学审计", "同时间步帧对齐对比"]],
        shots: [
          ["wam_imagined_vs_actual.png", "世界动作模型（WAM）预测帧与真实观测帧按目标时间步严格对齐对比。"],
          ["language_sensitivity_probe.png", "语言敏感性探针测试，验证策略对不同指令条件的真实响应。"],
        ],
      },
    ],
    researchTitle: "研究笔记与实证报告",
    researchLead: "从原 dev 实验环境完整迁移的 7 篇双语工程笔记——成功与失败一并如实记录，全部数据带 SHA-256 血缘可复现。",
    readNote: "阅读笔记 →",
    rights: "。Moltori 开放工程文档。",
    notFound: "页面不存在",
    notFoundLead: "Moltori 文档站上没有这个地址。",
    home: "返回概览",
  },
};

function sidebarHtml({ docs, posts, currentPath, lang, base }) {
  const t = ui[lang];
  const link = (p, label) => {
    const href = localize(p, lang, base);
    const active = p === currentPath ? ' aria-current="page"' : "";
    return `<li><a href="${href}"${active}>${esc(label)}</a></li>`;
  };
  const groupOrder = ["start", "use", "reference"];
  const docGroups = groupOrder
    .map((g) => {
      const items = docs.filter((d) => d.group === g);
      if (!items.length) return "";
      return `<li><h2>${esc(t.groups[g] || g)}</h2><ul>${items.map((d) => link(d.path, d.title)).join("")}</ul></li>`;
    })
    .join("");
  const postItems = posts.map((p) => link(p.path, p.shortTitle)).join("");
  return [
    link("/", t.overview),
    docGroups,
    `<li><h2>${esc(t.groups.research)}</h2><ul>${link("/research/", t.research)}${postItems}</ul></li>`,
  ].join("");
}

function footerHtml(lang, base) {
  const t = ui[lang];
  const l = (p) => localize(p, lang, base);
  return `<footer class="bottom"><div class="footer-grid">
<div><a href="${l("/")}" class="brand">${mark}<span>Moltori</span></a><p style="margin:0.6rem 0 0;font-size:13.5px;color:var(--muted-foreground)">${esc(t.tagline)}</p></div>
<nav aria-label="${esc(t.docs)}"><h2>${esc(t.docs)}</h2><ul><li><a href="${l("/")}">${esc(t.overview)}</a></li><li><a href="${l("/docs/quickstart/")}">${esc(t.quickstart)}</a></li><li><a href="${l("/docs/compute/")}">${esc(t.compute)}</a></li><li><a href="${l("/research/")}">${esc(t.research)}</a></li></ul></nav>
<nav aria-label="${esc(t.forAgents)}"><h2>${esc(t.forAgents)}</h2><ul><li><a href="${base}/skill.md">skill.md</a></li><li><a href="${base}/llms.txt">llms.txt</a></li><li><a href="${base}/mcp">/mcp</a></li><li><a href="${l("/docs/agents/")}">MCP &amp; CLI</a></li></ul></nav>
<nav aria-label="${esc(t.project)}"><h2>${esc(t.project)}</h2><ul><li><a href="${repoUrl}">Moltori/moltori</a></li><li><a href="${wwwRepoUrl}">Moltori/www</a></li><li><a href="https://hushsign.com" target="_blank" rel="noopener">${lang === "zh" ? "HushSign 硬件密钥与签批 ↗" : "HushSign Hardware Auth ↗"}</a></li><li><a href="https://rungent.dev" target="_blank" rel="noopener">Rungent ↗</a></li></ul></nav>
</div><div class="colophon"><p>© ${new Date().getFullYear()} Moltori${esc(t.rights)}</p></div></footer>`;
}

export function shell({ at, origin, base, lang, path, title, description, body, menu, twin = true }) {
  const t = ui[lang];
  const here = localize(path, lang, base);
  const full = path === "/" ? t.siteTitle : `${title} · Moltori`;
  const switcher = Object.entries(locales)
    .map(
      ([code, l]) =>
        `<a href="${localize(twin ? path : "/", code, base)}" hreflang="${l.html}" lang="${l.html}" data-lang="${code}"${
          code === lang ? ' aria-current="true"' : ""
        }>${l.short}</a>`,
    )
    .join("");
  const alternates = twin
    ? Object.values(locales)
        .map((l) => `<link rel="alternate" hreflang="${l.html}" href="${origin}${base}${l.prefix}${path}">`)
        .join("") + `<link rel="alternate" hreflang="x-default" href="${origin}${base}${path}">`
    : "";

  return `<!doctype html>
<html lang="${locales[lang].html}" dir="ltr" data-lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f6f6f8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b0e17" media="(prefers-color-scheme: dark)">
<link rel="canonical" href="${origin}${here}">${alternates}
<meta property="og:url" content="${origin}${here}"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:site_name" content="Moltori"><meta property="og:type" content="website"><meta property="og:image" content="${origin}${base}/og.png">
<link rel="icon" href="${base}/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${base}/moltori.png">
<link rel="alternate" type="text/plain" title="llms.txt" href="${base}/llms.txt">
<link rel="stylesheet" href="${at("styles.css")}">
<link rel="stylesheet" href="${at("rungent.css")}">
<script src="${at("site.js")}" defer></script>
<script type="module" src="${at("rungent.js")}"></script>
</head><body>
<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="top">
<a class="brand" href="${localize("/", lang, base)}" aria-label="Moltori">${mark}<span>Moltori</span></a>
<span class="version">v${version}</span>
<div class="actions-top">
<button type="button" class="ask" data-rungent-search><span>${esc(t.search)}</span><kbd>⌘K</kbd></button>
<a class="btn" href="${repoUrl}">${esc(t.source)}</a>
<span class="lang" role="group" aria-label="Language / 语言">${switcher}</span>
${menu ? `<details class="menu"><summary>${esc(t.menu)}</summary><nav aria-label="${esc(t.menu)}"><ul>${menu}</ul></nav></details>` : ""}
</div>
</header>
${body}
<div id="rungent-root"></div>
</body></html>
`;
}

export function homePage({ at, origin, base, lang, docs, posts }) {
  const t = ui[lang];
  const l = (p) => localize(p, lang, base);
  const nav = sidebarHtml({ docs, posts, currentPath: "/", lang, base });

  const b06Tabs = t.b06Cases
    .map(
      (c, idx) =>
        `<button type="button" class="tab-btn" role="tab" aria-selected="${idx === 0}" aria-controls="panel-${c.id}">${esc(c.tab)}</button>`,
    )
    .join("");
  const b06Panels = t.b06Cases
    .map((c, idx) => {
      const metrics = c.metrics
        .map(([k, v]) => `<div class="metric"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
        .join("");
      const shots = c.shots
        .map(
          ([file, cap]) =>
            `<figure class="shot"><img src="${base}/images/grounding/${file}" alt="${esc(cap)}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>`,
        )
        .join("");
      return `<div class="tab-panel" role="tabpanel" id="panel-${c.id}"${idx === 0 ? "" : " hidden"}>
        <div class="tab-meta"><h3 style="margin:0">${esc(c.tab)}</h3><span class="pill">${esc(c.tag)}</span></div>
        <p style="margin:0 0 1rem;color:var(--muted-foreground);font-size:14.25px">${esc(c.summary)}</p>
        <dl class="metrics-row">${metrics}</dl>
        <div class="shot-grid">${shots}</div>
      </div>`;
    })
    .join("");

  const postCards = posts
    .map(
      (p) => `<article class="card">
        <span class="pill">${esc(p.date)}</span>
        <h3 style="margin-top:0.6rem">${esc(p.title)}</h3>
        <p>${esc(p.abstract.slice(0, 180))}${p.abstract.length > 180 ? "…" : ""}</p>
        <a class="card-link" href="${l(p.path)}">${esc(t.readNote)}</a>
      </article>`,
    )
    .join("");

  const body = `<div class="frame">
<nav class="doc-nav" aria-label="${esc(t.docs)}"><ul>${nav}</ul></nav>
<div class="inset">
<main id="main" class="page-wide">
  <section class="hero">
    <span class="hero-badge">${esc(t.heroBadge)}</span>
    <h1>${esc(t.heroTitle)}</h1>
    <p class="lead">${esc(t.heroLead)}</p>
    <div class="hero-actions">
      <a class="btn btn-primary btn-lg" href="${l("/docs/quickstart/")}">${esc(t.ctaStart)}</a>
      <a class="btn btn-lg" href="${l("/research/")}">${esc(t.ctaResearch)}</a>
      <a class="btn btn-lg" href="${repoUrl}">${esc(t.ctaGithub)}</a>
    </div>
    <div class="hero-cmd">
      <div class="cmd-card"><div class="cmd-title">${esc(t.cmd1)}</div><pre><code>molt up</code></pre></div>
      <div class="cmd-card"><div class="cmd-title">${esc(t.cmd2)}</div><pre><code>molt daemon --port 28804</code></pre></div>
      <div class="cmd-card"><div class="cmd-title">${esc(t.cmd3)}</div><pre><code>molt remote add b-a800-06 http://127.0.0.1:28804 --default</code></pre></div>
    </div>
  </section>

  <section class="section">
    <h2>${esc(t.archTitle)}</h2>
    <p class="lead">${esc(t.archLead)}</p>
    ${archDiagram(lang)}
  </section>

  <section class="section">
    <h2>${esc(t.pillarsTitle)}</h2>
    <div class="grid-3">
      ${t.pillars.map(([h, p]) => `<div class="card"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}
    </div>
  </section>

  <section class="section" data-tabs>
    <h2>${esc(t.b06Title)}</h2>
    <p class="lead">${esc(t.b06Lead)}</p>
    <div class="tabs" role="tablist">${b06Tabs}</div>
    ${b06Panels}
  </section>

  <section class="section">
    <h2>${esc(t.researchTitle)}</h2>
    <p class="lead">${esc(t.researchLead)}</p>
    <div class="grid-2">${postCards}</div>
  </section>
</main>
${footerHtml(lang, base)}
</div>
</div>`;

  return shell({ at, origin, base, lang, path: "/", title: t.overview, description: t.tagline, body, menu: nav });
}

export function docPage({ at, origin, base, lang, docs, posts, doc, html, toc, mdPath }) {
  const t = ui[lang];
  const nav = sidebarHtml({ docs, posts, currentPath: doc.path, lang, base });
  const outline = toc.length
    ? `<aside class="outline" aria-label="${esc(t.onThisPage)}"><h2>${esc(t.onThisPage)}</h2><ul>${toc
        .map((h) => `<li><a class="d${h.depth}" href="#${esc(h.id)}">${esc(h.text)}</a></li>`)
        .join("")}</ul></aside>`
    : "";

  const body = `<div class="frame">
<nav class="doc-nav" aria-label="${esc(t.docs)}"><ul>${nav}</ul></nav>
<div class="inset">
<div class="page">
<main id="main" class="doc">
  <div class="crumbs"><a href="${localize("/", lang, base)}">${esc(t.overview)}</a><span>/</span><span>${esc(t.groups[doc.group] || t.docs)}</span></div>
  <h1>${esc(doc.title)}</h1>
  ${doc.description ? `<p class="lead">${esc(doc.description)}</p>` : ""}
  <div class="body">${html}</div>
  <div class="doc-foot">
    <a href="${base}${mdPath}">${esc(t.markdownTwin)}</a>
    <a href="${repoUrl}">Moltori/moltori</a>
  </div>
</main>
${outline}
</div>
${footerHtml(lang, base)}
</div>
</div>`;

  return shell({ at, origin, base, lang, path: doc.path, title: doc.title, description: doc.description || t.tagline, body, menu: nav });
}

export function researchIndexPage({ at, origin, base, lang, docs, posts }) {
  const t = ui[lang];
  const l = (p) => localize(p, lang, base);
  const nav = sidebarHtml({ docs, posts, currentPath: "/research/", lang, base });
  const cards = posts
    .map(
      (p) => `<article class="card">
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center">
          <span class="pill">${esc(p.date)}</span>
          ${p.tags.slice(0, 4).map((tag) => `<span class="pill">${esc(tag)}</span>`).join("")}
        </div>
        <h3 style="margin-top:0.65rem">${esc(p.title)}</h3>
        <p>${esc(p.abstract)}</p>
        <a class="card-link" href="${l(p.path)}">${esc(t.readNote)}</a>
      </article>`,
    )
    .join("");
  const body = `<div class="frame">
<nav class="doc-nav" aria-label="${esc(t.docs)}"><ul>${nav}</ul></nav>
<div class="inset">
<main id="main" class="page-wide">
  <div class="crumbs"><a href="${l("/")}">${esc(t.overview)}</a><span>/</span><span>${esc(t.research)}</span></div>
  <h1 style="margin:0;font-size:2rem;letter-spacing:-0.025em">${esc(t.researchTitle)}</h1>
  <p class="lead" style="color:var(--muted-foreground);margin-top:0.6rem">${esc(t.researchLead)}</p>
  <div class="grid-2" style="margin-top:1.75rem">${cards}</div>
</main>
${footerHtml(lang, base)}
</div>
</div>`;
  return shell({ at, origin, base, lang, path: "/research/", title: t.research, description: t.researchLead, body, menu: nav });
}

export function notFoundPage({ at, origin, base, lang }) {
  const t = ui[lang];
  const body = `<div class="inset" style="max-width:42rem;margin:4rem auto;padding:2.5rem 2rem;text-align:center">
    <h1 style="margin:0">${esc(t.notFound)}</h1>
    <p style="color:var(--muted-foreground)">${esc(t.notFoundLead)}</p>
    <p><a class="btn btn-primary" href="${localize("/", lang, base)}">${esc(t.home)}</a></p>
  </div>`;
  return shell({ at, origin, base, lang, path: "/404.html", title: t.notFound, description: t.notFoundLead, body, menu: "", twin: false });
}
