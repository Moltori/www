// Inline SVG diagrams and research figure renderers for Moltori www.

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
        title: "Moltori 本地优先架构：控制面与 GPU 算力守护进程彻底解耦",
        local: "你的电脑 · localhost:8770（免登录）",
        ui: "Workbench SPA · Composer · Studio",
        gw: "Moltori Gateway + Rungent 0.13 Sidecar",
        link1: "HTTP / WS + Token",
        link2: "Phaevo · VPN · SSH",
        gpu: "任意 GPU 算力底座 · 如 b-a800-06",
        dm: "molt daemon :28804 · GPU 池 · CAS",
        repos: "零侵入仓库 · Booster T2 / RoboTwin / VLA",
      }
    : {
        title: "Moltori local-first architecture: control plane decoupled from GPU compute daemon",
        local: "Your Machine · localhost:8770 (Zero Login)",
        ui: "Workbench SPA · Composer · Studio",
        gw: "Moltori Gateway + Rungent 0.13 Sidecar",
        link1: "HTTP / WS + Token",
        link2: "Phaevo · VPN · SSH",
        gpu: "Any GPU Compute Host · e.g. b-a800-06",
        dm: "molt daemon :28804 · GPU Pool · CAS",
        repos: "Untouched Repos · Booster T2 / RoboTwin / VLA",
      };

  return `<figure class="diagram">
<svg viewBox="0 0 960 230" role="img" aria-label="${esc(t.title)}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="d-ember" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ea580c"/><stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
    <marker id="d-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 1 L9 5 L0 9 z" fill="#ea580c"/>
    </marker>
  </defs>
  <!-- Local box -->
  <rect x="12" y="16" width="356" height="196" rx="14" class="d-box"/>
  <text x="30" y="44" class="d-head">${esc(t.local)}</text>
  <rect x="28" y="62" width="324" height="54" rx="9" class="d-card"/>
  <text x="44" y="94" class="d-label">${esc(t.ui)}</text>
  <rect x="28" y="132" width="324" height="62" rx="9" class="d-card"/>
  <text x="44" y="168" class="d-label">${esc(t.gw)}</text>

  <!-- Tunnel connector -->
  <line x1="376" y1="114" x2="584" y2="114" stroke="url(#d-ember)" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#d-arrow)" marker-start="url(#d-arrow)"/>
  <rect x="404" y="78" width="152" height="24" rx="12" class="d-pill"/>
  <text x="480" y="94" text-anchor="middle" class="d-pill-text">HTTP / WS · Bearer</text>
  <text x="480" y="138" text-anchor="middle" class="d-small">${esc(t.link1)}</text>
  <text x="480" y="156" text-anchor="middle" class="d-small">${esc(t.link2)}</text>

  <!-- Remote GPU box -->
  <rect x="592" y="16" width="356" height="196" rx="14" class="d-box d-box-accent"/>
  <text x="610" y="44" class="d-head">${esc(t.gpu)}</text>
  <rect x="608" y="62" width="324" height="54" rx="9" class="d-card"/>
  <text x="624" y="94" class="d-label">${esc(t.dm)}</text>
  <rect x="608" y="132" width="324" height="62" rx="9" class="d-card"/>
  <text x="624" y="168" class="d-label">${esc(t.repos)}</text>
</svg>
<figcaption>${esc(t.title)}</figcaption>
</figure>`;
}

export function loopFigure(lang, focus) {
  const zh = lang === "zh";
  const nodes = zh
    ? [
        ["scene", "1. 场景与仓库"],
        ["data", "2. 数据与示教"],
        ["train", "3. 策略训练"],
        ["policies", "4. 策略与绑定"],
        ["evaluate", "5. 同种子评测"],
        ["compute", "GPU Compute Daemon"],
      ]
    : [
        ["scene", "1. Scene & Repo"],
        ["data", "2. Datasets"],
        ["train", "3. Training"],
        ["policies", "4. Policies"],
        ["evaluate", "5. Matched Eval"],
        ["compute", "GPU Compute Daemon"],
      ];
  const caption = zh
    ? "Moltori 具身智能闭环：每个环节可独立复现，产物以 SHA-256 追溯。"
    : "The Moltori physical-AI loop: every stage is reproducible and linked by SHA-256 digests.";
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
  <text x="428" y="115" text-anchor="middle" class="d-small">${esc(nodes[5][1])} · molt daemon :28804 · MuJoCo Warp &amp; Docker/Host Runners</text>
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
    const filename = String(spec.src || "").replace(/^images\//, "");
    const src = `${base}/images/posts/${slug}/${filename}`;
    return `<figure class="shot"><img src="${esc(src)}" alt="${esc(caption)}" loading="lazy">${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`;
  }

  // Load JSON data for table / bar / line / runs
  const fsPath = `${postDir}/${spec.src}`;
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

  if (spec.kind === "runs" && Array.isArray(data.items)) {
    const items = data.items
      .map((it) => `<li><code>${esc(it.id.slice(0, 12))}</code> — ${esc(pick(it.label, lang))}</li>`)
      .join("");
    return `<figure class="data-figure"><ul class="run-list">${items}</ul>${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`;
  }

  if ((spec.kind === "bar" || spec.kind === "line") && Array.isArray(data.series)) {
    const cats = (data.categories || data.x || []).map((c) => pick(c, lang));
    const head = `<th>${esc(pick(data.xLabel || data.yLabel || (lang === "zh" ? "项目" : "Series"), lang))}</th>` +
      data.series.map((s) => `<th>${esc(pick(s.name, lang))}</th>`).join("");
    const len = Math.max(cats.length, ...data.series.map((s) => (s.values || s.y || []).length));
    const rows = [];
    for (let i = 0; i < Math.min(len, 24); i++) {
      const label = cats[i] ?? String(i + 1);
      const vals = data.series
        .map((s) => {
          const arr = s.values || s.y || [];
          const v = arr[i];
          return `<td>${v == null ? "—" : esc(typeof v === "number" ? Number(v.toFixed(4)) : v)}</td>`;
        })
        .join("");
      rows.push(`<tr><td>${esc(label)}</td>${vals}</tr>`);
    }
    return `<figure class="data-figure"><div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows.join("")}</tbody></table></div>${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`;
  }

  return caption ? `<figure class="diagram"><figcaption>${esc(caption)}</figcaption></figure>` : "";
}
