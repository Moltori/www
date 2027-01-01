import { archDiagram } from "./diagrams.mjs";

export const repoUrl = "https://github.com/Moltori/moltori";
export const wwwRepoUrl = "https://github.com/Moltori/www";
export const releaseUrl = "https://github.com/Moltori/moltori/releases/tag/v0.1.8";
export const version = "0.1.8";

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
    siteTitle: "Moltori · Local-first Physical AI Workbench (v0.1.8)",
    tagline:
      "Local-first Physical AI workbench. Wrap untouched robotics repos into FlowGraphs, inspect three pre-baked benchmark demos immediately, and link any GPU daemon.",
    nav: {
      overview: "Overview",
      benchmarks: "Benchmarks",
      docs: "Docs",
      agents: "CLI & Agents",
    },
    docs: "Documentation",
    overview: "Overview",
    quickstart: "Quickstart",
    prebuiltDemos: "Prebuilt Demos",
    compute: "Compute Daemons",
    research: "Benchmarks",
    forAgents: "For Agents",
    project: "Project",
    source: "GitHub",
    search: "Search or ask",
    menu: "Menu",
    skip: "Skip to content",
    onThisPage: "On this page",
    markdownTwin: "Read as Markdown",
    groups: {
      start: "Get Started",
      use: "Workbench & Simulation",
      reference: "Compute, Blueprints & Agents",
      research: "Empirical Benchmarks",
    },
    heroBadge: "v0.1.8 · Rungent 0.15.6 · 98 CLI + 42 MCP · Zero Login",
    heroTitle: "Forge robotic motion locally. Inspect real benchmarks out of the box.",
    heroLead:
      "Moltori wraps untouched robotics repositories into executable FlowGraphs on localhost:8770. Ship v0.1.8 with three pre-baked robotics demos — Booster T2 humanoid mimic, RoboTwin asymmetric bimanual HITL, and YAM 6-DoF VLA/WAM — and link any remote GPU daemon when you scale up.",
    ctaPrimary: "Explore Prebuilt Demos",
    ctaSecondary: "Quickstart",
    ctaRelease: "Release v0.1.8",
    cmd1: "1. Install v0.1.8 wheel (+ optional local MuJoCo replay)",
    cmd2: "2. Launch workbench & Rungent 0.15.6 sidecar",
    cmd3: "3. Initialize a prebuilt benchmark demo",
    heroChromeUrl: "http://127.0.0.1:8770/workbench?workspace=01-booster-t2",
    heroChromeAction: "Prebuilt Demos →",
    heroShotAlt: "Moltori v0.1.8 Workbench Split view displaying the Booster T2 FlowGraph alongside Studio 3D replay and evaluation panels.",
    heroShotCaption: "Live Moltori v0.1.8 screenshot — 01-booster-t2 FlowGraph (Composer) paired with Studio replay and evaluation panels.",
    demosEyebrow: "3 Pre-Baked Benchmark Demos",
    demosTitle: "Real robotics evidence bundled inside the wheel",
    demosLead:
      "Zero wait for GPU queues to explore Moltori: all three demos bundle completed runs, 3D trajectories, evaluation matrices, curves, and frozen Blueprints. Re-running stages exercises FlowGraph scheduling, HITL gates, and scoped services via emit_precomputed.py.",
    readBenchmark: "Read full benchmark →",
    openDemoGuide: "Demo setup guide →",
    demoCases: [
      {
        id: "booster",
        tab: "01 · Booster T2 Mimic",
        tag: "31-DoF Humanoid · 9 Runs · verified-booster-t2-bakeoff",
        summary:
          "CPU C++ MuJoCo 3.17.0 (1000 Hz, dt=0.001 s) mimic bake-off across 2 held-out clips × 8 seeds (16 episodes per cell) comparing untrained step-0, PPO PD policies, and SuperMimic world-model BPTT under delay, torque-speed, friction, and push regimes.",
        metrics: [
          ["SuperMimic Nominal / 15 ms", "100.0%"],
          ["20 ms + Push Survival", "81.25% (vs 37.5% / 0% PD)"],
          ["Mean Abs Torque (iter2 vs iter1)", "6.89 vs 14.54 Nm (−53%)"],
          ["Pre-baked Artifacts", "9 runs · 1 Blueprint"],
        ],
        benchPath: "/research/booster-t2-sim2real-bakeoff/",
        shots: [
          { type: "doc", file: "demo-booster-workbench", cap: "01-booster-t2 inside live Moltori v0.1.8 Studio." },
          { type: "grounding", file: "bakeoff_rollouts.png", cap: "Matched-seed Booster T2 rollout contact sheet comparing baseline PD vs. SuperMimic." },
          { type: "grounding", file: "training_and_stress.png", cap: "Training curves and physical perturbation stress-test matrix (nominal, 15 ms, 20 ms + push)." },
        ],
      },
      {
        id: "robotwin",
        tab: "02 · RoboTwin Bimanual + HITL",
        tag: "SAPIEN 3 Dual Franka · 9 Runs · verified-robotwin-collab",
        summary:
          "Asymmetric dual-arm collaboration (independent πL and πR 7-DoF policies on 30 matched seeds, H=148) with a live interactive HITL curation gate (48 raw → 8 human seeds → agent triage → 11 overrides → labeled_v1).",
        metrics: [
          ["Cabinet Collab (iter2)", "70.0% (21/30)"],
          ["Cabinet Collisions (iter2)", "0.0% vs 86.7% pinned"],
          ["Handover Collab (iter2)", "40.0% (12/30)"],
          ["HITL Gate", "48 raw → labeled_v1"],
        ],
        benchPath: "/research/robotwin-bimanual-hitl-gate/",
        shots: [
          { type: "doc", file: "demo-robotwin-workbench", cap: "02-robotwin asymmetric dual-arm workflow inside Moltori v0.1.8 Split view." },
          { type: "grounding", file: "cabinet_collab.png", cap: "Dual-arm put_object_cabinet evaluation on matched seeds (1000..1029)." },
          { type: "grounding", file: "collab_ablation.png", cap: "Single-arm pin vs. joint partner-aware iteration ablation across cabinet and handover." },
        ],
      },
      {
        id: "vlawam",
        tab: "03 · YAM 6-DoF VLA / WAM",
        tag: "Sensor-Only WS Loop · 12 Runs · 2 Blueprints",
        summary:
          "Decoupled Vision-Language-Action (:29300) vs. modular World-Action Model (:29301) closed-loop service mesh evaluated across 20 ID + 20 OOD seeds (chunk_horizon=16, replan_every=8), recovering OOD failure cohorts cleanly in Round 1.",
        metrics: [
          ["vla_v1 (ID / OOD)", "20/20 · 20/20 (100%)"],
          ["wam_w1_idm1 (ID / OOD)", "20/20 · 20/20 (100%)"],
          ["WS Round-Trip Latency", "46.3–53.2 ms"],
          ["Pre-baked Artifacts", "12 runs · 2 Blueprints"],
        ],
        benchPath: "/research/yam-vla-wam-failure-loop/",
        shots: [
          { type: "doc", file: "demo-vlawam-workbench", cap: "03-vla-wam service mesh inside Moltori v0.1.8 Split view." },
          { type: "grounding", file: "wam_imagined_vs_actual.png", cap: "WAM imagined frames aligned tick-for-tick against actual rollout observations." },
          { type: "grounding", file: "d0_vs_d1_comparison.png", cap: "Round-0 baseline (0/20 OOD) vs. Round-1 D1 failure-recovered policies (20/20 OOD)." },
        ],
      },
    ],
    showcaseEyebrow: "Inside v0.1.8",
    showcaseTitle: "Engineered for real robotics iteration",
    showcaseLead:
      "Every screenshot below was captured directly from live Moltori v0.1.8 running the three prebuilt workspaces and a connected compute daemon.",
    showcase: [
      {
        tag: "FlowGraph · Portals & Bus",
        title: "Dense multi-stage workflows stay readable without touching upstream repos",
        desc: "Wrap existing CLI commands with zero import moltori. Switch between Portals mode (wireless fan-out badges like d1_cohort ⇢3) and Bus mode, model scoped HTTP/WS services, HITL interactive gates, and synchronous L2 closed-loop plant co-sim stages.",
        shot: "composer-flowgraph",
        alt: "Moltori v0.1.8 Composer displaying the 10-stage 03-vla-wam FlowGraph in Portals mode.",
        href: "/docs/flowgraph/",
        cta: "Read FlowGraph guide →",
      },
      {
        tag: "Studio · Evidence & Replay",
        title: "Inspect trajectories, eval matrices, and SHA-256 lineage in one surface",
        desc: "Studio binds typed sinks directly to completed or streaming runs. Compare baseline and contender checkpoints side-by-side, inspect matched-seed deltas, and freeze reproducible Blueprints with pinned input digests.",
        shot: "studio-replay-eval",
        alt: "Moltori v0.1.8 Studio displaying Booster T2 evaluation matrix and recorded curves.",
        href: "/docs/studio-sinks/",
        cta: "Read Studio & Sinks guide →",
      },
      {
        tag: "Compute · Any GPU Host",
        title: "Decoupled GPU compute daemons with live NVML Cluster Matrix",
        desc: "Run molt daemon on any workstation or GPU server, forward over Phaevo, Tailscale, Nebula, LAN, or SSH, and declare GPU counts instead of brittle device indices. Reconnect resilience keeps remote runs alive through laptop sleep.",
        shot: "compute-matrix",
        alt: "Moltori v0.1.8 Cluster Matrix (/compute) showing connected daemon b-a800-06-tunnel ready.",
        href: "/docs/compute/",
        cta: "Read Compute Daemon guide →",
      },
      {
        tag: "Rungent 0.15.6 · CLI & MCP",
        title: "One OpenAPI catalog powers the ⌘J Assistant, 98 CLI ops, and 42 MCP tools",
        desc: "molt up auto-boots a local Rungent 0.15.6 sidecar with zero login on loopback. Run read-only discovery via headless /mcp in Claude Code, Cursor, Codex, or Antigravity, and execute confirmation-gated writes via molt CLI or the Workbench Assistant.",
        shot: "assistant-rungent",
        alt: "Moltori v0.1.8 Workbench with the Rungent 0.15.6 Assistant drawer open.",
        href: "/docs/agents/",
        cta: "Read CLI & Agents guide →",
      },
    ],
    archEyebrow: "Architecture",
    archTitle: "Local control plane. Remote GPU execution.",
    archLead: "Keep your code, FlowGraphs, Blueprints, and Assistant history on localhost:8770 while delegating containers, physics, and training to any molt daemon.",
    docsSectionEyebrow: "Documentation",
    docsSectionTitle: "Start fast, go deep when needed",
    docsSectionLead: "Ten focused v0.1.8 guides covering installation, prebuilt demos, FlowGraphs, FMI 2.0 co-sim, compute daemons, Blueprints, and Rungent agents.",
    docsCards: [
      { slug: "quickstart", title: "Quickstart", desc: "Install the v0.1.8 wheel, run molt doctor --fix, and launch your first local CPU or GPU workflow." },
      { slug: "prebuilt-demos", title: "Prebuilt Demos", desc: "Run and inspect 01-booster-t2, 02-robotwin, and 03-vla-wam with exact stage topologies and Blueprints." },
      { slug: "workbench", title: "Workbench & Wrapping", desc: "Debug untouched repos in the persistent sandbox, mount read-only folders, and wrap CLI commands." },
      { slug: "flowgraph", title: "FlowGraphs & Lifecycles", desc: "Portals vs. Bus routing, typed ports, project bridge networking, and the four node lifecycles." },
      { slug: "plant-cosim", title: "Plant Co-Sim (FMI 2.0)", desc: "Attach .fmu actuator/firmware models and distilled Zero-Picard electric-drive surrogates at 1 kHz." },
      { slug: "agents", title: "Unified CLI, MCP & Rungent", desc: "Use 98 dynamic CLI ops, 42 read-only /mcp tools, skill.md, and the ⌘J Assistant safely." },
    ],
    browseAllDocs: "Browse all 10 guides →",
    researchEyebrow: "Empirical Reports",
    researchTitle: "Measured robotics benchmarks",
    researchLead: "Three reproducible benchmark reports backed by exact JSON metrics, failure analyses, and SHA-256 lineage from Moltori/research-grounding.",
    readNote: "Read report →",
    ctaBandTitle: "Run all three real robotics benchmarks locally in minutes",
    ctaBandLead: "Install moltori-0.1.8-py3-none-any.whl, run molt up, and open Booster T2, RoboTwin, and YAM VLA/WAM in Studio right away.",
    rights: ". Open engineering documentation for Moltori.",
    notFound: "Page not found",
    notFoundLead: "This URL does not exist on the Moltori documentation site.",
    home: "Back to Overview",
  },
  zh: {
    siteTitle: "Moltori · 本地优先的物理 AI 工作台（v0.1.8）",
    tagline:
      "本地优先的物理 AI 工作台。零侵入编排机器人仓库为 FlowGraph，内置三套真实基准预置演示，开箱即用并可链接任意 GPU 算力节点。",
    nav: {
      overview: "概览",
      benchmarks: "实证基准",
      docs: "文档",
      agents: "CLI 与 Agent",
    },
    docs: "技术文档",
    overview: "概览",
    quickstart: "快速开始",
    prebuiltDemos: "预置演示",
    compute: "算力守护进程",
    research: "实证基准",
    forAgents: "供 Agent 读取",
    project: "项目",
    source: "GitHub",
    search: "搜索或提问",
    menu: "菜单",
    skip: "跳到正文",
    onThisPage: "本页目录",
    markdownTwin: "查看 Markdown 原文",
    groups: {
      start: "快速上手",
      use: "工作台与仿真",
      reference: "算力、蓝图与 Agent",
      research: "实证基准报告",
    },
    heroBadge: "v0.1.8 · Rungent 0.15.6 · 98 项 CLI + 42 个 MCP · 零登录",
    heroTitle: "在本地锻造机器人运动，开箱直看真实基准实证。",
    heroLead:
      "Moltori 在 localhost:8770 零侵入编排机器人仓库为可执行 FlowGraph。v0.1.8 随包内置三套真实基准演示——Booster T2 人形模仿、RoboTwin 非对称双臂协作与 HITL 门控、YAM 6-DoF VLA/WAM 闭环——需要规模训练时随时挂载任意 GPU 守护进程。",
    ctaPrimary: "查看预置演示",
    ctaSecondary: "快速开始",
    ctaRelease: "v0.1.8 发布页",
    cmd1: "1. 安装 v0.1.8 wheel（[sim] 含本地 MuJoCo 回放）",
    cmd2: "2. 启动工作台与 Rungent 0.15.6 sidecar",
    cmd3: "3. 初始化预置基准演示工作区",
    heroChromeUrl: "http://127.0.0.1:8770/workbench?workspace=01-booster-t2",
    heroChromeAction: "预置演示指南 →",
    heroShotAlt: "Moltori v0.1.8 工作台分屏实景截图，左侧为 Booster T2 FlowGraph 编排画布，右侧为 Studio 3D 回放与评测面板。",
    heroShotCaption: "Moltori v0.1.8 真实运行截图 —— 01-booster-t2 FlowGraph 编排画布与 Studio 回放/评测同屏协同。",
    demosEyebrow: "3 套随包预置基准演示",
    demosTitle: "真实机器人实验数据直接内置在安装包中",
    demosLead:
      "无需排队等待 GPU 即可完整体验 Moltori：三套演示内置已完成运行记录、量化 3D 轨迹、评测矩阵、曲线与冻结蓝图。重跑阶段会通过 emit_precomputed.py 真实走通 FlowGraph 调度、交互门控与作用域服务。",
    readBenchmark: "阅读完整基准报告 →",
    openDemoGuide: "预置演示指南 →",
    demoCases: [
      {
        id: "booster",
        tab: "01 · Booster T2 人形模仿",
        tag: "31-DoF 人形 · 9 次运行 · verified-booster-t2-bakeoff",
        summary:
          "基于 CPU C++ MuJoCo 3.17.0（1000 Hz，dt=0.001 s），在 2 段留出动作 × 8 种子（每格 16 回合）下对比 step-0、PPO PD 与 SuperMimic 世界模型 BPTT 在零延迟、15 ms 转矩-速度、20 ms 摩擦与外力推扰下的抗扰能力。",
        metrics: [
          ["SuperMimic 标称 / 15 ms", "100.0%"],
          ["20 ms + 推扰存活率", "81.25%（对比加固/朴素 PD 37.5% / 0%）"],
          ["平均绝对力矩（iter2 vs iter1）", "6.89 vs 14.54 Nm（−53%）"],
          ["预置产物", "9 次运行 · 1 份蓝图"],
        ],
        benchPath: "/research/booster-t2-sim2real-bakeoff/",
        shots: [
          { type: "doc", file: "demo-booster-workbench", cap: "Moltori v0.1.8 Studio 中的 01-booster-t2 实景画面。" },
          { type: "grounding", file: "bakeoff_rollouts.png", cap: "Booster T2 同种子回放序列对比图（基线 PD 与 SuperMimic）。" },
          { type: "grounding", file: "training_and_stress.png", cap: "训练曲线与三档物理扰动压力测试矩阵（标称、15 ms、20 ms + 推扰）。" },
        ],
      },
      {
        id: "robotwin",
        tab: "02 · RoboTwin 双臂 + HITL",
        tag: "SAPIEN 3 双 Franka · 9 次运行 · verified-robotwin-collab",
        summary:
          "非对称双臂协作基准（独立 πL / πR 7-DoF 策略，30 个配对种子，H=148），内嵌真实人工交互筛选门控（48 条原始回合 → 8 条种子标注 → Agent 分流 → 11 次人工改判 → labeled_v1）。",
        metrics: [
          ["放物入柜协作（iter2）", "70.0%（21/30）"],
          ["开柜双臂碰撞率（iter2）", "0.0%（对比固定左臂 86.7%）"],
          ["空中交接协作（iter2）", "40.0%（12/30）"],
          ["HITL 策展门控", "48 原始 → labeled_v1"],
        ],
        benchPath: "/research/robotwin-bimanual-hitl-gate/",
        shots: [
          { type: "doc", file: "demo-robotwin-workbench", cap: "Moltori v0.1.8 分屏中的 02-robotwin 双臂协作工作流。" },
          { type: "grounding", file: "cabinet_collab.png", cap: "put_object_cabinet 任务在 30 个配对种子（1000..1029）下的协作评估。" },
          { type: "grounding", file: "collab_ablation.png", cap: "单臂固定 vs. 双方感知联合迭代在开柜与交接任务上的消融对比。" },
        ],
      },
      {
        id: "vlawam",
        tab: "03 · YAM 6-DoF VLA / WAM",
        tag: "纯传感器 WS 闭环 · 12 次运行 · 2 份蓝图",
        summary:
          "解耦视觉-语言-动作（:29300）与模块化世界动作模型（:29301）服务网格，在 20 个 ID + 20 个 OOD 配对种子（chunk_horizon=16, replan_every=8）上完成首轮失效挖掘与 Round-1 OOD 恢复。",
        metrics: [
          ["vla_v1（ID / OOD）", "20/20 · 20/20（100%）"],
          ["wam_w1_idm1（ID / OOD）", "20/20 · 20/20（100%）"],
          ["WS 往返延迟", "46.3–53.2 ms"],
          ["预置产物", "12 次运行 · 2 份蓝图"],
        ],
        benchPath: "/research/yam-vla-wam-failure-loop/",
        shots: [
          { type: "doc", file: "demo-vlawam-workbench", cap: "Moltori v0.1.8 分屏中的 03-vla-wam 服务网格。" },
          { type: "grounding", file: "wam_imagined_vs_actual.png", cap: "WAM 预测帧与真实观测帧按目标时间步严格对齐对比。" },
          { type: "grounding", file: "d0_vs_d1_comparison.png", cap: "Round-0 基线（OOD 0/20）与 Round-1 D1 恢复后策略（OOD 20/20）对比。" },
        ],
      },
    ],
    showcaseEyebrow: "v0.1.8 实景能力",
    showcaseTitle: "为真实机器人研发迭代而设计",
    showcaseLead: "以下界面全部直接截取自运行中的 Moltori v0.1.8 工作台、三套真实预置工作区与已连接的算力守护进程。",
    showcase: [
      {
        tag: "FlowGraph · Portals 与 Bus",
        title: "零侵入包裹多阶段复杂流程，保持画布清晰可读",
        desc: "上游仓库保持 100% 原样，零 import moltori。支持在 Portals 无线扇出视图（如 d1_cohort ⇢3）与 Bus 正交总线视图间一键切换，原生支持作用域 HTTP/WS 服务、HITL 门控与 L2 闭环协同仿真。",
        shot: "composer-flowgraph",
        alt: "Moltori v0.1.8 Composer 在 Portals 模式下展示 10 阶段 03-vla-wam FlowGraph。",
        href: "/docs/flowgraph/",
        cta: "阅读 FlowGraph 指南 →",
      },
      {
        tag: "Studio · 评测与回放",
        title: "同屏审阅轨迹、评测矩阵与 SHA-256 血缘",
        desc: "Studio 将带类型输出槽直接绑定到已完成或实时运行。支持基线与候选模型同种子对比、指标差值审阅，以及锁定输入摘要的可复现 Blueprint 冻结。",
        shot: "studio-replay-eval",
        alt: "Moltori v0.1.8 Studio 展示 Booster T2 评测矩阵与训练曲线。",
        href: "/docs/studio-sinks/",
        cta: "阅读 Studio 与 Sinks 指南 →",
      },
      {
        tag: "算力 · 任意 GPU 节点",
        title: "解耦 GPU Compute Daemon 与实时 NVML 集群矩阵",
        desc: "在任意工作站或 GPU 服务器运行 molt daemon，网络可达交由 Phaevo、Tailscale、Nebula、局域网或 SSH。按 GPU 数量声明而非硬编码卡号，支持笔记本休眠与隧道闪断重连。",
        shot: "compute-matrix",
        alt: "Moltori v0.1.8 /compute 集群矩阵显示 b-a800-06-tunnel 就绪状态。",
        href: "/docs/compute/",
        cta: "阅读算力守护进程指南 →",
      },
      {
        tag: "Rungent 0.15.6 · CLI 与 MCP",
        title: "同一份 OpenAPI 目录驱动 ⌘J 助手、98 项 CLI 与 42 个 MCP 工具",
        desc: "molt up 在本地免登录自动拉起 Rungent 0.15.6 sidecar。外部无头 /mcp 为 Claude Code、Cursor、Codex 与 Antigravity 提供 42 个只读工具，写与启动操作经 molt CLI 或助手表单确认后执行。",
        shot: "assistant-rungent",
        alt: "Moltori v0.1.8 工作台打开 Rungent 0.15.6 助手抽屉。",
        href: "/docs/agents/",
        cta: "阅读 CLI 与 Agent 指南 →",
      },
    ],
    archEyebrow: "系统架构",
    archTitle: "本地轻量控制面，远端弹性 GPU 执行",
    archLead: "代码挂载、FlowGraph、Blueprint 与助手会话留在 localhost:8770；容器构建、物理仿真与策略训练下沉至任意 molt daemon。",
    docsSectionEyebrow: "技术文档",
    docsSectionTitle: "快速上手，按需深入",
    docsSectionLead: "10 篇紧扣 v0.1.8 的双语文档，覆盖安装、预置演示、FlowGraph、FMI 2.0 协同仿真、算力调度、Blueprint 与 Rungent Agent。",
    docsCards: [
      { slug: "quickstart", title: "快速开始", desc: "安装 v0.1.8 wheel，执行 molt doctor --fix，运行首个本地 CPU 或远端 GPU 流程。" },
      { slug: "prebuilt-demos", title: "预置基准演示", desc: "完整拆解 01-booster-t2、02-robotwin 与 03-vla-wam 的拓扑、阶段与冻结蓝图。" },
      { slug: "workbench", title: "沙箱与节点封装", desc: "在持久沙箱调试未改动仓库，只读挂载源码，并将 CLI 封装为类型化节点。" },
      { slug: "flowgraph", title: "FlowGraph 与生命周期", desc: "Portals/Bus 切换、类型端口、项目级 Docker 网桥以及四种节点生命周期。" },
      { slug: "plant-cosim", title: "机电协同仿真（FMI 2.0）", desc: "在 1 kHz L2 闭环阶段挂载 .fmu 固件模型与 Zero-Picard 电驱代理模型。" },
      { slug: "agents", title: "统一 CLI、MCP 与 Rungent", desc: "使用 98 项动态 CLI 操作、42 个只读 /mcp 工具、skill.md 与 ⌘J 本地助手。" },
    ],
    browseAllDocs: "浏览全部 10 篇文档 →",
    researchEyebrow: "实证报告",
    researchTitle: "基于真实数据的机器人基准",
    researchLead: "三份可复现实验报告，直接采用 Moltori/research-grounding 证据 JSON、失败分析图与 SHA-256 血缘。",
    readNote: "阅读报告 →",
    ctaBandTitle: "几分钟内在本地完整体验三套真实机器人基准",
    ctaBandLead: "安装 moltori-0.1.8-py3-none-any.whl 并执行 molt up，即可在 Studio 直接审阅 Booster T2、RoboTwin 与 YAM VLA/WAM。",
    rights: "。Moltori 开放工程文档。",
    notFound: "页面不存在",
    notFoundLead: "Moltori 文档站上没有这个地址。",
    home: "返回概览",
  },
};

function topNavLinks(currentPath, lang, base) {
  const t = ui[lang];
  const items = [
    { path: "/", match: (p) => p === "/", label: t.nav.overview },
    { path: "/research/", match: (p) => p.startsWith("/research/"), label: t.nav.benchmarks },
    { path: "/docs/quickstart/", match: (p) => p.startsWith("/docs/") && p !== "/docs/agents/", label: t.nav.docs },
    { path: "/docs/agents/", match: (p) => p === "/docs/agents/", label: t.nav.agents },
  ];
  return items
    .map((it) => {
      const href = localize(it.path, lang, base);
      const active = it.match(currentPath) ? ' aria-current="page"' : "";
      return `<a href="${href}"${active}>${esc(it.label)}</a>`;
    })
    .join("");
}

function topMenuHtml({ docs, posts, currentPath, lang, base }) {
  const t = ui[lang];
  const link = (p, label) => {
    const href = localize(p, lang, base);
    const active = p === currentPath ? ' aria-current="page"' : "";
    return `<li><a href="${href}"${active}>${esc(label)}</a></li>`;
  };
  return [
    `<li><h2>${esc(t.siteTitle.split("·")[0].trim())}</h2><ul>${link("/", t.nav.overview)}${link("/research/", t.nav.benchmarks)}${link("/docs/quickstart/", t.nav.docs)}${link("/docs/agents/", t.nav.agents)}</ul></li>`,
    sidebarHtml({ docs, posts, currentPath, lang, base }),
  ].join("");
}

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
    docGroups,
    `<li><h2>${esc(t.groups.research)}</h2><ul>${link("/research/", t.research)}${postItems}</ul></li>`,
  ].join("");
}

function footerHtml(lang, base) {
  const t = ui[lang];
  const l = (p) => localize(p, lang, base);
  return `<footer class="bottom"><div class="footer-grid">
<div><a href="${l("/")}" class="brand">${mark}<span>Moltori</span></a><p class="footer-tagline">${esc(t.tagline)}</p></div>
<nav aria-label="${esc(t.docs)}"><h2>${esc(t.docs)}</h2><ul><li><a href="${l("/")}">${esc(t.overview)}</a></li><li><a href="${l("/docs/prebuilt-demos/")}">${esc(t.prebuiltDemos)}</a></li><li><a href="${l("/docs/quickstart/")}">${esc(t.quickstart)}</a></li><li><a href="${l("/docs/compute/")}">${esc(t.compute)}</a></li></ul></nav>
<nav aria-label="${esc(t.forAgents)}"><h2>${esc(t.forAgents)}</h2><ul><li><a href="${base}/skill.md">skill.md</a></li><li><a href="${base}/llms.txt">llms.txt</a></li><li><a href="${base}/mcp">/mcp</a></li><li><a href="${l("/docs/agents/")}">MCP &amp; CLI</a></li></ul></nav>
<nav aria-label="${esc(t.project)}"><h2>${esc(t.project)}</h2><ul><li><a href="${repoUrl}">Moltori/moltori</a></li><li><a href="${releaseUrl}">Release v${version}</a></li><li><a href="${wwwRepoUrl}">Moltori/www</a></li><li><a href="https://hushsign.com" target="_blank" rel="noopener">${lang === "zh" ? "HushSign 硬件认证 ↗" : "HushSign Hardware Auth ↗"}</a></li><li><a href="https://rungent.dev" target="_blank" rel="noopener">Rungent ↗</a></li></ul></nav>
</div><div class="colophon"><p>© ${new Date().getFullYear()} Moltori${esc(t.rights)}</p></div></footer>`;
}

export function shell({ at, origin, base, lang, path, title, description, body, menu, twin = true, pageClass = "" }) {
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
</head><body${pageClass ? ` class="${esc(pageClass)}"` : ""}>
<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="top">
<div class="top-left">
<a class="brand" href="${localize("/", lang, base)}" aria-label="Moltori">${mark}<span>Moltori</span></a>
<a class="version" href="${releaseUrl}">v${version}</a>
</div>
<nav class="top-nav" aria-label="${esc(t.docs)}">${topNavLinks(path, lang, base)}</nav>
<div class="actions-top">
<button type="button" class="ask" data-rungent-search><span>${esc(t.search)}</span><kbd>⌘K</kbd></button>
<a class="btn btn-gh" href="${repoUrl}">${esc(t.source)}</a>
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
  const menu = topMenuHtml({ docs, posts, currentPath: "/", lang, base });

  const demoTabs = t.demoCases
    .map(
      (c, idx) =>
        `<button type="button" class="tab-btn" role="tab" aria-selected="${idx === 0}" aria-controls="panel-${c.id}">${esc(c.tab)}</button>`,
    )
    .join("");

  const demoPanels = t.demoCases
    .map((c, idx) => {
      const metrics = c.metrics
        .map(([k, v]) => `<div class="metric"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
        .join("");
      const shots = c.shots
        .map((s) => {
          const src =
            s.type === "doc"
              ? `${base}/images/docs/${s.file}.${lang}.webp`
              : `${base}/images/grounding/${s.file}`;
          return `<figure class="shot"><img src="${src}" alt="${esc(s.cap)}" loading="lazy"><figcaption>${esc(s.cap)}</figcaption></figure>`;
        })
        .join("");
      return `<div class="tab-panel" role="tabpanel" id="panel-${c.id}"${idx === 0 ? "" : " hidden"}>
        <div class="tab-meta"><h3>${esc(c.tab)}</h3><span class="pill">${esc(c.tag)}</span></div>
        <p class="tab-summary">${esc(c.summary)}</p>
        <dl class="metrics-row">${metrics}</dl>
        <div class="shot-grid shot-grid-3">${shots}</div>
        <div class="tab-links">
          <a class="link-arrow" href="${l(c.benchPath)}">${esc(t.readBenchmark)}</a>
          <a class="link-arrow-muted" href="${l("/docs/prebuilt-demos/")}">${esc(t.openDemoGuide)}</a>
        </div>
      </div>`;
    })
    .join("");

  const showcaseRows = t.showcase
    .map(
      (item, idx) => `<article class="showcase-item${idx % 2 === 1 ? " showcase-rev" : ""}">
        <div class="showcase-copy">
          <p class="eyebrow">${esc(item.tag)}</p>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.desc)}</p>
          <div class="showcase-links"><a class="link-arrow" href="${l(item.href)}">${esc(item.cta)}</a></div>
        </div>
        <div class="showcase-media">
          <div class="shot-card">
            <img src="${base}/images/docs/${item.shot}.${lang}.webp" alt="${esc(item.alt)}" loading="lazy">
          </div>
        </div>
      </article>`,
    )
    .join("");

  const docCards = t.docsCards
    .map(
      (c) => `<a class="doc-card" href="${l(`/docs/${c.slug}/`)}">
        <b>${esc(c.title)}</b>
        <span>${esc(c.desc)}</span>
      </a>`,
    )
    .join("");

  const postCards = posts
    .map(
      (p) => `<article class="card card-bench">
        <div class="card-tags">
          <span class="pill">${esc(p.date)}</span>
          ${p.tags.slice(0, 2).map((tag) => `<span class="pill">${esc(tag)}</span>`).join("")}
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.abstract.slice(0, 175))}${p.abstract.length > 175 ? "…" : ""}</p>
        <a class="card-link" href="${l(p.path)}">${esc(t.readNote)}</a>
      </article>`,
    )
    .join("");

  const body = `<main id="main" class="landing">
  <section class="landing-hero">
    <div class="landing-hero-copy">
      <span class="hero-badge">${esc(t.heroBadge)}</span>
      <h1>${esc(t.heroTitle)}</h1>
      <p class="lead">${esc(t.heroLead)}</p>
      <div class="hero-actions cta-center">
        <a class="btn btn-primary btn-lg" href="${l("/docs/prebuilt-demos/")}">${esc(t.ctaPrimary)}</a>
        <a class="btn btn-lg" href="${l("/docs/quickstart/")}">${esc(t.ctaSecondary)}</a>
        <a class="btn btn-lg" href="${releaseUrl}">${esc(t.ctaRelease)}</a>
      </div>
    </div>
    <div class="hero-cmd">
      <div class="cmd-card"><div class="cmd-title">${esc(t.cmd1)}</div><pre><code>uv tool install --reinstall --python 3.12 "./moltori-0.1.8-py3-none-any.whl[sim]"</code></pre></div>
      <div class="cmd-card"><div class="cmd-title">${esc(t.cmd2)}</div><pre><code>molt doctor --fix &amp;&amp; molt up</code></pre></div>
      <div class="cmd-card"><div class="cmd-title">${esc(t.cmd3)}</div><pre><code>molt init ./booster --template demo-booster-t2</code></pre></div>
    </div>
    <figure class="hero-shot-wrap">
      <div class="shot-chrome">
        <span class="chrome-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="chrome-url">${esc(t.heroChromeUrl)}</span>
        <a class="chrome-go" href="${l("/docs/prebuilt-demos/")}">${esc(t.heroChromeAction)}</a>
      </div>
      <img src="${base}/images/docs/hero-workbench.${lang}.webp" alt="${esc(t.heroShotAlt)}" width="1440" height="900" fetchpriority="high">
      <figcaption>${esc(t.heroShotCaption)}</figcaption>
    </figure>
  </section>

  <section class="landing-section landing-section-alt" id="demos" data-tabs>
    <div class="section-head">
      <p class="eyebrow">${esc(t.demosEyebrow)}</p>
      <h2>${esc(t.demosTitle)}</h2>
      <p class="lead">${esc(t.demosLead)}</p>
    </div>
    <div class="tabs tabs-center" role="tablist">${demoTabs}</div>
    ${demoPanels}
  </section>

  <section class="landing-section">
    <div class="section-head">
      <p class="eyebrow">${esc(t.showcaseEyebrow)}</p>
      <h2>${esc(t.showcaseTitle)}</h2>
      <p class="lead">${esc(t.showcaseLead)}</p>
    </div>
    <div class="showcase">${showcaseRows}</div>
  </section>

  <section class="landing-section landing-section-alt">
    <div class="section-head">
      <p class="eyebrow">${esc(t.archEyebrow)}</p>
      <h2>${esc(t.archTitle)}</h2>
      <p class="lead">${esc(t.archLead)}</p>
    </div>
    <div class="arch-wrap">${archDiagram(lang)}</div>
  </section>

  <section class="landing-section">
    <div class="section-head">
      <p class="eyebrow">${esc(t.docsSectionEyebrow)}</p>
      <h2>${esc(t.docsSectionTitle)}</h2>
      <p class="lead">${esc(t.docsSectionLead)}</p>
    </div>
    <div class="docs-grid">${docCards}</div>
    <div class="section-more"><a class="link-arrow" href="${l("/docs/quickstart/")}">${esc(t.browseAllDocs)}</a></div>
  </section>

  <section class="landing-section landing-section-alt">
    <div class="section-head">
      <p class="eyebrow">${esc(t.researchEyebrow)}</p>
      <h2>${esc(t.researchTitle)}</h2>
      <p class="lead">${esc(t.researchLead)}</p>
    </div>
    <div class="grid-3">${postCards}</div>
  </section>

  <section class="landing-section">
    <div class="cta-band">
      <div>
        <h2>${esc(t.ctaBandTitle)}</h2>
        <p>${esc(t.ctaBandLead)}</p>
      </div>
      <div class="hero-actions" style="margin:0">
        <a class="btn btn-primary btn-lg" href="${l("/docs/quickstart/")}">${esc(t.ctaSecondary)}</a>
        <a class="btn btn-lg" href="${repoUrl}">${esc(t.source)}</a>
      </div>
    </div>
  </section>
</main>
${footerHtml(lang, base)}`;

  return shell({ at, origin, base, lang, path: "/", title: t.overview, description: t.tagline, body, menu, pageClass: "is-landing" });
}

export function docPage({ at, origin, base, lang, docs, posts, doc, html, toc, h1Id, mdPath }) {
  const t = ui[lang];
  const nav = sidebarHtml({ docs, posts, currentPath: doc.path, lang, base });
  const menu = topMenuHtml({ docs, posts, currentPath: doc.path, lang, base });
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
  <h1 id="${esc(h1Id || "top")}">${esc(doc.title)}</h1>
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

  return shell({ at, origin, base, lang, path: doc.path, title: doc.title, description: doc.description || t.tagline, body, menu });
}

export function researchIndexPage({ at, origin, base, lang, docs, posts }) {
  const t = ui[lang];
  const l = (p) => localize(p, lang, base);
  const menu = topMenuHtml({ docs, posts, currentPath: "/research/", lang, base });
  const cards = posts
    .map(
      (p) => `<article class="card card-bench">
        <div class="card-tags">
          <span class="pill">${esc(p.date)}</span>
          ${p.tags.slice(0, 4).map((tag) => `<span class="pill">${esc(tag)}</span>`).join("")}
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.abstract)}</p>
        <a class="card-link" href="${l(p.path)}">${esc(t.readNote)}</a>
      </article>`,
    )
    .join("");
  const body = `<main id="main" class="landing">
  <section class="research-hero">
    <p class="eyebrow">${esc(t.researchEyebrow)}</p>
    <h1>${esc(t.researchTitle)}</h1>
    <p class="lead">${esc(t.researchLead)}</p>
    <div class="grid-3" style="margin-top:2rem">${cards}</div>
  </section>
</main>
${footerHtml(lang, base)}`;
  return shell({ at, origin, base, lang, path: "/research/", title: t.research, description: t.researchLead, body, menu, pageClass: "is-landing" });
}

export function notFoundPage({ at, origin, base, lang }) {
  const t = ui[lang];
  const body = `<main id="main" class="inset" style="max-width:42rem;margin:4rem auto;padding:2.5rem 2rem;text-align:center">
    <h1 style="margin:0">${esc(t.notFound)}</h1>
    <p style="color:var(--muted-foreground)">${esc(t.notFoundLead)}</p>
    <p><a class="btn btn-primary" href="${localize("/", lang, base)}">${esc(t.home)}</a></p>
  </main>`;
  return shell({ at, origin, base, lang, path: "/404.html", title: t.notFound, description: t.notFoundLead, body, menu: "", twin: false });
}
