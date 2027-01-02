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
        caption:
          "Moltori v0.1.8 三区解耦架构：本地控制面零登录轻量化运行，经任意私有网络通道复用 HTTP/WS/CAS 协议调度远端 GPU 算力守护进程。",
        filterLabel: "按协议链路高亮查看",
        filters: [
          ["all", "全部链路"],
          ["dispatch", "1 · 阶段下发与 GPU 租约"],
          ["stream", "2 · 实时终端 / NVML / 交互流"],
          ["cas", "3 · 按需 SHA-256 CAS 血缘"],
        ],
        localZone: "本地控制面",
        localHost: "你的电脑 · localhost:8770",
        localBadges: ["免登录", "0 GPU", "~180 MB 内存", "休眠安全"],
        localAHead: "Workbench Web UI",
        localASub: "全前端实时编排、3D 回放与状态观测",
        localATags: ["Composer · Portals/Bus DAG", "Studio · 3D 回放 / 评测 / HITL", "/compute 集群矩阵"],
        localBHead: "Rungent 0.15.8 Sidecar",
        localBSub: "同一份 OpenAPI 目录驱动人机与 Agent",
        localBTags: ["⌘J 助手", "98 项 molt CLI", "42 个只读 /mcp", "/skill.md"],
        localCHead: "本地网关与元数据缓存",
        localCSub: "FlowGraph 编译、蓝图冻结与轻量结果落盘",
        localCTags: ["FlowGraph Compiler", "Frozen Blueprints", "metrics / curves / 3D traj"],
        bridgeZone: "零耦合网络边界",
        bridgeSub: "自带网络通道 · 无云端中继",
        lane1Title: "HTTP REST · HMAC Bearer",
        lane1Body: "POST /v1/jobs · 下发阶段 spec 与 gpus: N（免硬编码卡号）",
        lane1Dir: "控制面 → 算力节点",
        lane2Title: "WebSocket 多路复用",
        lane2Body: "PTY 日志 · NVML 遥测 · :29300/:29301 与 HITL UI 代理（断线自动重连）",
        lane2Dir: "双向实时流",
        lane3Title: "SHA-256 CAS 血缘同步",
        lane3Body: "仅按需回拉 KB 级指标与轨迹；GB 级权重留在 GPU 主机",
        lane3Dir: "远端 → 本地按需",
        transports: ["Phaevo", "Tailscale", "Nebula", "ssh -N -L", "LAN"],
        transportNote: "0 云中继 · 0 K8s Ingress",
        remoteZone: "远端 GPU 执行面",
        remoteHost: "任意 GPU 节点 · molt daemon :28804",
        remoteBadges: ["如 b-a800-06 (8×A800)", "cgroup v2", "零 import moltori"],
        remoteAHead: "NVML GPU 租约分配器与围栏",
        remoteASub: "按卡数动态租用，自动识别并隔离外部进程",
        gpuLegend: [
          ["lease", "Moltori 训练 (0–1)"],
          ["svc", "作用域服务 (2)"],
          ["foreign", "外部 PID 已围栏 (3)"],
          ["free", "空闲可调度 (4–7)"],
        ],
        remoteBHead: "异构阶段执行器",
        remoteBSub: "同一张 FlowGraph 混合编排容器与宿主机进程",
        remoteBTags: ["Docker · GPU + 16G shm + bridge", "Host · 1000Hz MuJoCo / 1kHz FMI 2.0 / HITL"],
        remoteCHead: "远端 SHA-256 CAS 与零侵入仓库",
        remoteCSub: "阶段间零拷贝直传，原始机器人仓库只读/镜像挂载",
        remoteCTags: ["ro/rw 挂载", "01-booster-t2", "02-robotwin", "03-vla-wam"],
        steps: [
          ["1 · GPU 主机", 'molt daemon --port 28804 --token "$TOKEN"'],
          ["2 · 私有通道", "ssh -N -L 28804:127.0.0.1:28804 b-a800-06"],
          ["3 · 本地工作站", "molt remote add b-a800-06 http://127.0.0.1:28804 --default"],
        ],
      }
    : {
        caption:
          "Moltori v0.1.8 three-zone architecture: zero-login local control plane speaking HTTP, WebSocket, and lazy SHA-256 CAS to any remote GPU compute daemon.",
        filterLabel: "Highlight protocol plane",
        filters: [
          ["all", "All Planes"],
          ["dispatch", "1 · Stage Dispatch & GPU Lease"],
          ["stream", "2 · Live PTY, NVML & UI Streams"],
          ["cas", "3 · Lazy SHA-256 CAS Lineage"],
        ],
        localZone: "Local Control Plane",
        localHost: "Your Machine · localhost:8770",
        localBadges: ["Zero Login", "0 GPU", "~180 MB RAM", "Sleep-Safe"],
        localAHead: "Workbench Web UI",
        localASub: "Real-time DAG authoring, 3D replay & eval panels",
        localATags: ["Composer · Portals/Bus DAG", "Studio · 3D Replay / Eval / HITL", "/compute Matrix"],
        localBHead: "Rungent 0.15.8 Sidecar",
        localBSub: "One OpenAPI catalog for humans and agents",
        localBTags: ["⌘J Assistant", "98 molt CLI ops", "42 read-only /mcp", "/skill.md"],
        localCHead: "Local Gateway & Metadata Cache",
        localCSub: "FlowGraph compiler, Blueprints & lightweight records",
        localCTags: ["FlowGraph Compiler", "Frozen Blueprints", "metrics / curves / 3D traj"],
        bridgeZone: "Transport-Agnostic Boundary",
        bridgeSub: "Bring-Your-Own Network · Zero Cloud Relay",
        lane1Title: "HTTP REST · HMAC Bearer",
        lane1Body: "POST /v1/jobs · Stage spec + gpus: N (no hardcoded device IDs)",
        lane1Dir: "Control → GPU Host",
        lane2Title: "WebSocket Multiplex",
        lane2Body: "PTY logs · NVML telemetry · :29300/:29301 & HITL UI proxy (auto-reconnect)",
        lane2Dir: "Bidirectional Live Stream",
        lane3Title: "SHA-256 CAS Lineage",
        lane3Body: "Pull KB-scale metrics/traj locally; keep GB checkpoints on GPU host",
        lane3Dir: "Remote → Local On-Demand",
        transports: ["Phaevo", "Tailscale", "Nebula", "ssh -N -L", "LAN"],
        transportNote: "0 Cloud Relay · 0 K8s Ingress",
        remoteZone: "Remote GPU Execution Plane",
        remoteHost: "Any GPU Host · molt daemon :28804",
        remoteBadges: ["e.g. b-a800-06 (8×A800)", "cgroup v2", "Zero import moltori"],
        remoteAHead: "NVML GPU Lease Allocator & Fencing",
        remoteASub: "Schedules by GPU count and fences foreign PIDs safely",
        gpuLegend: [
          ["lease", "Moltori Train (0–1)"],
          ["svc", "Scoped Service (2)"],
          ["foreign", "Foreign PID Fenced (3)"],
          ["free", "Free Pool (4–7)"],
        ],
        remoteBHead: "Heterogeneous Stage Executors",
        remoteBSub: "Mix containers and host processes in one FlowGraph",
        remoteBTags: ["Docker · GPU + 16G shm + bridge", "Host · 1000Hz MuJoCo / 1kHz FMI 2.0 / HITL"],
        remoteCHead: "Remote SHA-256 CAS & Untouched Repos",
        remoteCSub: "Zero-copy handoff with ro/rw upstream repo mounts",
        remoteCTags: ["ro/rw Mounts", "01-booster-t2", "02-robotwin", "03-vla-wam"],
        steps: [
          ["1 · GPU Host", 'molt daemon --port 28804 --token "$TOKEN"'],
          ["2 · Tunnel / VPN", "ssh -N -L 28804:127.0.0.1:28804 b-a800-06"],
          ["3 · Your Laptop", "molt remote add b-a800-06 http://127.0.0.1:28804 --default"],
        ],
      };

  const gpuSlots = [
    ["G0", "lease", "train"],
    ["G1", "lease", "train"],
    ["G2", "svc", ":29301"],
    ["G3", "foreign", "PID"],
    ["G4", "free", "free"],
    ["G5", "free", "free"],
    ["G6", "free", "free"],
    ["G7", "free", "free"],
  ];

  const chips = (items, cls = "") =>
    items.map((x) => `<span class="arch-chip${cls ? ` ${cls}` : ""}">${esc(x)}</span>`).join("");

  const arrowRight = `<svg class="arch-arrow-svg" viewBox="0 0 28 12" aria-hidden="true"><path d="M1 6h22m-5-4.5L24.5 6 18 10.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const arrowBi = `<svg class="arch-arrow-svg" viewBox="0 0 28 12" aria-hidden="true"><path d="M6.5 1.5L1.5 6l5 4.5M21.5 1.5L26.5 6l-5 4.5M2.5 6h23" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const arrowLeft = `<svg class="arch-arrow-svg" viewBox="0 0 28 12" aria-hidden="true"><path d="M27 6H5m5-4.5L3.5 6 10 10.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  return `<figure class="diagram arch-blueprint" data-arch-blueprint data-active-lane="all">
  <div class="arch-toolbar" role="toolbar" aria-label="${esc(t.filterLabel)}">
    ${t.filters
      .map(
        ([key, label], i) =>
          `<button type="button" class="arch-filter-btn" data-arch-filter="${key}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(label)}</button>`,
      )
      .join("")}
  </div>

  <div class="arch-grid">
    <section class="arch-zone arch-zone-local">
      <header class="arch-zone-head">
        <div>
          <span class="arch-zone-kicker">${esc(t.localZone)}</span>
          <strong>${esc(t.localHost)}</strong>
        </div>
        <div class="arch-badge-row">${chips(t.localBadges, "arch-chip-subtle")}</div>
      </header>

      <div class="arch-mod" data-arch-lane="dispatch stream">
        <div class="arch-mod-head"><b>${esc(t.localAHead)}</b></div>
        <p>${esc(t.localASub)}</p>
        <div class="arch-chip-row">${chips(t.localATags)}</div>
      </div>

      <div class="arch-mod" data-arch-lane="dispatch">
        <div class="arch-mod-head"><b>${esc(t.localBHead)}</b></div>
        <p>${esc(t.localBSub)}</p>
        <div class="arch-chip-row">${chips(t.localBTags)}</div>
      </div>

      <div class="arch-mod" data-arch-lane="cas">
        <div class="arch-mod-head"><b>${esc(t.localCHead)}</b></div>
        <p>${esc(t.localCSub)}</p>
        <div class="arch-chip-row">${chips(t.localCTags)}</div>
      </div>
    </section>

    <section class="arch-bridge">
      <header class="arch-bridge-head">
        <span class="arch-zone-kicker">${esc(t.bridgeZone)}</span>
        <span class="arch-bridge-sub">${esc(t.bridgeSub)}</span>
      </header>

      <div class="arch-lanes">
        <div class="arch-lane arch-lane-dispatch" data-arch-lane="dispatch">
          <div class="arch-lane-top">
            <span class="arch-lane-title">${esc(t.lane1Title)}</span>
            ${arrowRight}
          </div>
          <p>${esc(t.lane1Body)}</p>
          <span class="arch-lane-dir">${esc(t.lane1Dir)}</span>
        </div>

        <div class="arch-lane arch-lane-stream" data-arch-lane="stream">
          <div class="arch-lane-top">
            <span class="arch-lane-title">${esc(t.lane2Title)}</span>
            ${arrowBi}
          </div>
          <p>${esc(t.lane2Body)}</p>
          <span class="arch-lane-dir">${esc(t.lane2Dir)}</span>
        </div>

        <div class="arch-lane arch-lane-cas" data-arch-lane="cas">
          <div class="arch-lane-top">
            <span class="arch-lane-title">${esc(t.lane3Title)}</span>
            ${arrowLeft}
          </div>
          <p>${esc(t.lane3Body)}</p>
          <span class="arch-lane-dir">${esc(t.lane3Dir)}</span>
        </div>
      </div>

      <div class="arch-transports">
        <div class="arch-chip-row arch-chip-center">${chips(t.transports, "arch-chip-net")}</div>
        <span class="arch-transport-note">${esc(t.transportNote)}</span>
      </div>
    </section>

    <section class="arch-zone arch-zone-remote">
      <header class="arch-zone-head">
        <div>
          <span class="arch-zone-kicker arch-kicker-accent">${esc(t.remoteZone)}</span>
          <strong>${esc(t.remoteHost)}</strong>
        </div>
        <div class="arch-badge-row">${chips(t.remoteBadges, "arch-chip-accent")}</div>
      </header>

      <div class="arch-mod" data-arch-lane="dispatch stream">
        <div class="arch-mod-head"><b>${esc(t.remoteAHead)}</b></div>
        <p>${esc(t.remoteASub)}</p>
        <div class="arch-gpu-bar" role="img" aria-label="8-GPU NVML slot allocation">
          ${gpuSlots
            .map(
              ([id, state, label]) =>
                `<div class="arch-gpu-slot is-${state}"><span>${id}</span><small>${label}</small></div>`,
            )
            .join("")}
        </div>
        <div class="arch-gpu-legend">
          ${t.gpuLegend
            .map(([state, text]) => `<span><i class="is-${state}"></i>${esc(text)}</span>`)
            .join("")}
        </div>
      </div>

      <div class="arch-mod" data-arch-lane="dispatch stream">
        <div class="arch-mod-head"><b>${esc(t.remoteBHead)}</b></div>
        <p>${esc(t.remoteBSub)}</p>
        <div class="arch-chip-row">${chips(t.remoteBTags)}</div>
      </div>

      <div class="arch-mod" data-arch-lane="cas">
        <div class="arch-mod-head"><b>${esc(t.remoteCHead)}</b></div>
        <p>${esc(t.remoteCSub)}</p>
        <div class="arch-chip-row">${chips(t.remoteCTags)}</div>
      </div>
    </section>
  </div>

  <div class="arch-steps">
    ${t.steps
      .map(
        ([label, cmd]) =>
          `<div class="arch-step"><span>${esc(label)}</span><code>${esc(cmd)}</code></div>`,
      )
      .join("")}
  </div>
  <figcaption>${esc(t.caption)}</figcaption>
</figure>`.replace(/\n[ \t]*\n/g, "\n").replace(/\n[ \t]+/g, "\n");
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
