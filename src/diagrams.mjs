// Inline SVG diagrams and empirical benchmark figure renderers for Moltori www (v0.1.8).

const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export function archDiagram(lang) {
  const zh = lang === "zh";
  const t = zh
    ? {
        title: "Moltori v0.1.8 本地优先架构：控制面与 GPU 算力守护进程解耦",
        local: "你的电脑 · localhost:8770（免登录）",
        ui: "Workbench · Composer · Studio（3 套预置演示）",
        gw: "Gateway v0.1.8 · Rungent 0.15.6（98 CLI / 42 MCP）",
        link1: "HTTP / WS · Bearer Token",
        link2: "Phaevo · Tailscale · SSH",
        gpu: "任意 GPU 算力节点 · 如 b-a800-06",
        dm: "molt daemon :28804 · NVML GPU 池 · CAS",
        repos: "零侵入仓库 · T2 / RoboTwin / VLA-WAM",
      }
    : {
        title: "Moltori v0.1.8 local-first architecture: control plane decoupled from GPU compute daemon",
        local: "Your Machine · localhost:8770 (Zero Login)",
        ui: "Workbench · Composer · Studio (3 Demos)",
        gw: "Gateway v0.1.8 · Rungent 0.15.6 (98 CLI / 42 MCP)",
        link1: "HTTP / WS · Bearer Token",
        link2: "Phaevo · Tailscale · SSH",
        gpu: "Any GPU Compute Host · e.g. b-a800-06",
        dm: "molt daemon :28804 · NVML GPU Pool · CAS",
        repos: "Untouched Repos · T2 / RoboTwin / VLA-WAM",
      };

  return `<figure class="diagram">
<svg viewBox="0 0 960 232" role="img" aria-label="${esc(t.title)}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="d-ember" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ea580c"/><stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
    <marker id="d-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 1 L9 5 L0 9 z" fill="#ea580c"/>
    </marker>
  </defs>
  <rect x="12" y="16" width="368" height="198" rx="14" class="d-box"/>
  <text x="30" y="44" class="d-head">${esc(t.local)}</text>
  <rect x="28" y="62" width="336" height="54" rx="9" class="d-card"/>
  <text x="196" y="94" text-anchor="middle" class="d-label">${esc(t.ui)}</text>
  <rect x="28" y="132" width="336" height="62" rx="9" class="d-card"/>
  <text x="196" y="168" text-anchor="middle" class="d-label">${esc(t.gw)}</text>

  <line x1="388" y1="115" x2="572" y2="115" stroke="url(#d-ember)" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#d-arrow)" marker-start="url(#d-arrow)"/>
  <rect x="404" y="78" width="152" height="24" rx="12" class="d-pill"/>
  <text x="480" y="94" text-anchor="middle" class="d-pill-text">HTTP / WS · Bearer</text>
  <text x="480" y="138" text-anchor="middle" class="d-small">${esc(t.link1)}</text>
  <text x="480" y="156" text-anchor="middle" class="d-small">${esc(t.link2)}</text>

  <rect x="580" y="16" width="368" height="198" rx="14" class="d-box d-box-accent"/>
  <text x="598" y="44" class="d-head">${esc(t.gpu)}</text>
  <rect x="596" y="62" width="336" height="54" rx="9" class="d-card"/>
  <text x="764" y="94" text-anchor="middle" class="d-label">${esc(t.dm)}</text>
  <rect x="596" y="132" width="336" height="62" rx="9" class="d-card"/>
  <text x="764" y="168" text-anchor="middle" class="d-label">${esc(t.repos)}</text>
</svg>
<figcaption>${esc(t.title)}</figcaption>
</figure>`;
}

export function lifecyclesDiagram(lang) {
  const zh = lang === "zh";
  const items = zh
    ? [
        ["task", "批处理任务", "退出码 0 后将声明输出", "归档至 SHA-256 CAS"],
        ["service", "长驻服务", "scoped_to 拉起服务，", "经 http_ready 就绪检查"],
        ["interactive_gate", "交互门控 (HITL)", "暴露 ports.ui 界面，", "运行中提交策展快照"],
        ["instrument", "按需观测器", "Viser / 沙箱终端，", "批量运行自动跳过"],
      ]
    : [
        ["task", "Batch Task", "Snapshots declared outputs", "to SHA-256 CAS on exit 0"],
        ["service", "Scoped Service", "Starts via scoped_to,", "waits on http_ready probe"],
        ["interactive_gate", "HITL Gate", "Serves ports.ui; commits", "versioned snapshots mid-run"],
        ["instrument", "Instrument", "Viser / sandbox viewer;", "skipped in batch runs"],
      ];
  const caption = zh
    ? "FlowGraph 四种节点生命周期，加上支持 FMI 2.0 协同仿真的 L2 闭环阶段（flowgraph: <id>）。"
    : "Four FlowGraph node lifecycles alongside synchronous L2 closed-loop stages (flowgraph: <id>) for FMI 2.0 plant co-sim.";
  const cards = items
    .map(([kind, title, line1, line2], i) => {
      const x = 14 + i * 234;
      return `<rect x="${x}" y="18" width="218" height="104" rx="12" class="d-card${i === 1 || i === 2 ? " d-active" : ""}"/>
  <text x="${x + 16}" y="44" class="d-pill-text">${esc(kind)}</text>
  <text x="${x + 16}" y="68" class="d-head">${esc(title)}</text>
  <text x="${x + 16}" y="90" class="d-small-wrap">${esc(line1)}</text>
  <text x="${x + 16}" y="106" class="d-small-wrap">${esc(line2)}</text>`;
    })
    .join("\n");
  const l2Label = zh
    ? "L2 闭环阶段（flowgraph: plant_loop） · world ↔ policy ↔ adapter · 1000 Hz 物理 + FMI 2.0 / 电驱代理模型"
    : "L2 Closed-Loop Stage (flowgraph: plant_loop) · world ↔ policy ↔ adapter · 1 kHz physics + FMI 2.0 / drive surrogate";
  return `<figure class="diagram">
<svg viewBox="0 0 960 190" role="img" aria-label="${esc(caption)}" xmlns="http://www.w3.org/2000/svg">
  ${cards}
  <rect x="14" y="136" width="932" height="40" rx="10" class="d-box d-box-accent"/>
  <text x="480" y="161" text-anchor="middle" class="d-small">${esc(l2Label)}</text>
</svg>
<figcaption>${esc(caption)}</figcaption>
</figure>`;
}

export function loopFigure(lang, focus) {
  const zh = lang === "zh";
  const nodes = zh
    ? [
        ["scene", "1. 仓库挂载"],
        ["data", "2. 策展与门控"],
        ["train", "3. 策略训练"],
        ["policies", "4. 服务与绑定"],
        ["evaluate", "5. 同种子评测"],
        ["compute", "GPU Compute Daemon"],
      ]
    : [
        ["scene", "1. Repo Mount"],
        ["data", "2. Curate & Gate"],
        ["train", "3. Training"],
        ["policies", "4. Services"],
        ["evaluate", "5. Matched Eval"],
        ["compute", "GPU Compute Daemon"],
      ];
  const caption = zh
    ? "Moltori v0.1.8 具身智能闭环：每个阶段独立容器隔离，产物以 SHA-256 摘要串联。"
    : "Moltori v0.1.8 physical-AI loop: per-stage container isolation linked by SHA-256 digests.";
  const cells = nodes
    .slice(0, 5)
    .map(([key, label], i) => {
      const x = 16 + i * 168;
      const active = focus === key || focus === "loops" || focus === "projects";
      return `<rect x="${x}" y="20" width="146" height="52" rx="10" class="d-card${active ? " d-active" : ""}"/>
      <text x="${x + 73}" y="51" text-anchor="middle" class="d-label">${esc(label)}</text>${
        i < 4 ? `<line x1="${x + 148}" y1="46" x2="${x + 166}" y2="46" stroke="#ea580c" stroke-width="2"/>` : ""
      }`;
    })
    .join("");
  const gpuActive = focus === "compute";
  return `<figure class="diagram">
<svg viewBox="0 0 856 144" role="img" aria-label="${esc(caption)}" xmlns="http://www.w3.org/2000/svg">
  ${cells}
  <rect x="16" y="92" width="824" height="36" rx="9" class="d-box${gpuActive ? " d-box-accent" : ""}"/>
  <text x="428" y="115" text-anchor="middle" class="d-small">${esc(nodes[5][1])} · molt daemon :28804 · NVML Scheduling &amp; SHA-256 CAS</text>
</svg>
<figcaption>${esc(caption)}</figcaption>
</figure>`;
}

function pick(val, lang) {
  if (val == null) return "";
  if (typeof val === "object" && !Array.isArray(val)) return String(val[lang] ?? val.en ?? val.zh ?? "");
  return String(val);
}

export function renderPostFigure(spec, postDir, slug, lang, base) {
  const caption = pick(spec.caption, lang);
  if (spec.kind === "image") {
    const rawSrc = String(spec.src || "");
    const src = rawSrc.startsWith("grounding/")
      ? `${base}/images/${rawSrc}`
      : `${base}/images/posts/${slug}/${rawSrc.replace(/^images\//, "")}`;
    return `<figure class="shot"><img src="${esc(src)}" alt="${esc(caption)}" loading="lazy">${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`;
  }

  let data = null;
  try {
    data = JSON.parse(spec._raw || "{}");
  } catch {
    data = null;
  }
  if (!data) {
    return caption ? `<figure class="diagram"><figcaption>${esc(caption)}</figcaption></figure>` : "";
  }

  if (spec.kind === "table" && Array.isArray(data.headers) && Array.isArray(data.rows)) {
    const head = data.headers.map((h) => `<th>${esc(pick(h, lang))}</th>`).join("");
    const body = data.rows
      .map((row) => `<tr>${row.map((cell) => `<td>${esc(pick(cell, lang))}</td>`).join("")}</tr>`)
      .join("");
    return `<figure class="data-figure"><div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`;
  }

  return caption ? `<figure class="diagram"><figcaption>${esc(caption)}</figcaption></figure>` : "";
}
