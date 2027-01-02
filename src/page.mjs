import { renderDemoVisuals, renderHeroWorkbench, renderShowcaseVisual } from "./home-visuals.mjs";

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
    heroBadge: "v0.1.8 · Local-First · 3 Built-In Robotics Projects · Web, CLI & AI Agents",
    heroTitle: "Run, replay, and compare your robotics experiments from one local workbench.",
    heroLead:
      "Point Moltori at your existing robotics repo and manage data review, training, 3D motion replay, and side-by-side evaluation on localhost:8770 — with three ready-to-explore projects built in and one-command remote GPU connection when you scale.",
    ctaPrimary: "Explore Prebuilt Demos",
    ctaSecondary: "Quickstart",
    ctaRelease: "Release v0.1.8",
    cmd1: "1. Install Moltori",
    cmd2: "2. Launch the local workbench",
    cmd3: "3. Open a built-in robotics project",
    heroChromeUrl: "http://127.0.0.1:8770/workbench?workspace=01-booster-t2",
    heroChromeAction: "Prebuilt Demos →",
    heroShotAlt: "Moltori v0.1.8 Workbench Split view displaying the Booster T2 workflow alongside 3D replay and evaluation metrics.",
    heroShotCaption: "Moltori Workbench split view: chain data prep, training, and evaluation on the left while orbiting 3D motion replays and survival metrics on the right.",
    demosEyebrow: "3 Ready-to-Explore Projects",
    demosTitle: "Open, replay, and compare real robotics runs immediately",
    demosLead:
      "No GPU setup required to try Moltori: all three built-in projects include completed runs, interactive 3D motion replays, side-by-side comparisons, and training curves ready to inspect in your browser.",
    readBenchmark: "Read full benchmark →",
    openDemoGuide: "Demo setup guide →",
    demoCases: [
      {
        id: "booster",
        tab: "01 · Booster T2 Mimic",
        tag: "31-DoF Humanoid · 9 Completed Runs",
        summary:
          "Compare untrained, standard PD, and SuperMimic walking policies under delayed control, torque limits, and external pushes across 16 matched test episodes per scenario.",
        metrics: [
          ["Normal / 15 ms Delay", "100.0% survival"],
          ["20 ms + External Push", "81.25% (vs 37.5% / 0%)"],
          ["Average Joint Torque", "6.89 vs 14.54 Nm (−53%)"],
          ["Included in Wheel", "9 runs · 1 saved baseline"],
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
        tag: "Dual 7-DoF Arms · Browser Data Review",
        summary:
          "Coordinate left and right arms across 30 matched test scenarios on cabinet loading and block handover, and review or override recorded demonstrations directly in your browser.",
        metrics: [
          ["Cabinet Success Rate", "70.0% (21/30)"],
          ["Arm-to-Arm Collisions", "0.0% (down from 86.7%)"],
          ["Handover Success Rate", "40.0% (12/30)"],
          ["In-Browser Curation", "48 raw → labeled_v1"],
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
        tag: "Visual Grasping · 40 Matched Scenarios",
        summary:
          "Test vision-guided grasping policies on both familiar and unseen scenes, collect failure cases, retrain, and verify full recovery from 0% to 100% on unfamiliar layouts.",
        metrics: [
          ["VLA (Seen / Unseen)", "20/20 · 20/20 (100%)"],
          ["WAM (Seen / Unseen)", "20/20 · 20/20 (100%)"],
          ["Unseen Scene Recovery", "0/20 → 20/20 after Round 1"],
          ["Included in Wheel", "12 runs · 2 saved baselines"],
        ],
        benchPath: "/research/yam-vla-wam-failure-loop/",
        shots: [
          { type: "doc", file: "demo-vlawam-workbench", cap: "03-vla-wam service mesh inside Moltori v0.1.8 Split view." },
          { type: "grounding", file: "wam_imagined_vs_actual.png", cap: "WAM imagined frames aligned tick-for-tick against actual rollout observations." },
          { type: "grounding", file: "d0_vs_d1_comparison.png", cap: "Round-0 baseline (0/20 OOD) vs. Round-1 D1 failure-recovered policies (20/20 OOD)." },
        ],
      },
    ],
    showcaseEyebrow: "How You Use Moltori",
    showcaseTitle: "Built around your daily robotics workflow",
    showcaseLead:
      "From connecting your existing scripts and lab GPUs to comparing 3D replays and locking winning baselines, every step stays visual and straightforward.",
    showcase: [
      {
        tag: "Workflow Canvas",
        title: "Visual workflows without modifying your repo",
        desc: "Keep your existing Python and C++ training commands completely untouched. Toggle between compact Portals tags and full Bus wiring to follow multi-step experiments cleanly on one screen.",
        shot: "composer-flowgraph",
        alt: "Moltori 03-vla-wam visual workflow switching between Portals tags and Bus wiring.",
        href: "/docs/flowgraph/",
        cta: "Read workflow guide →",
      },
      {
        tag: "Compare & Lock Baselines",
        title: "Compare versions side-by-side & lock winning baselines",
        desc: "See survival rates, tracking errors, and gains over your previous run in one table. When a policy beats your baseline, freeze it with one click so any teammate can re-run or compare against it later.",
        shot: "studio-replay-eval",
        alt: "Moltori side-by-side scenario comparison table and saved baseline gain summary.",
        href: "/docs/studio-sinks/",
        cta: "Read comparison guide →",
      },
      {
        tag: "Shared GPU Pool",
        title: "Pool your workstation & lab GPUs",
        desc: "Connect your own GPU machines with one command. Request how many GPUs a job needs instead of hardcoding card numbers — busy cards used by teammates are skipped automatically, and training keeps running even after you close your laptop.",
        shot: "compute-matrix",
        alt: "Moltori connected GPU pool showing available cards, active jobs, and skipped teammate jobs.",
        href: "/docs/compute/",
        cta: "Read GPU setup guide →",
      },
      {
        tag: "Web, CLI & AI Agents",
        title: "Use Web UI, CLI, or your AI coding assistant",
        desc: "Ask the built-in ⌘J assistant, Claude Code, Cursor, or Codex in plain language to compare recent runs or queue a re-test on a free GPU. Launching jobs always waits for your confirmation first.",
        shot: "assistant-rungent",
        alt: "Moltori ⌘J experiment assistant comparing recent runs and proposing a confirmed re-test.",
        href: "/docs/agents/",
        cta: "Read CLI & AI guide →",
      },
    ],
    docsSectionEyebrow: "Usage Guides",
    docsSectionTitle: "Start fast, go deep when needed",
    docsSectionLead: "Step-by-step guides organized around what you want to do — from installing locally to pooling lab GPUs and connecting AI assistants.",
    docsCards: [
      { slug: "quickstart", title: "Install & Launch Locally", desc: "Install Moltori, start the local workbench with zero login, and launch your first workflow." },
      { slug: "prebuilt-demos", title: "Try 3 Built-In Projects", desc: "Walk through Booster T2, RoboTwin, and YAM grasping runs without waiting for a GPU." },
      { slug: "workbench", title: "Connect Your Own Repo", desc: "Mount your existing code read-only and turn CLI commands into reusable workflow steps." },
      { slug: "studio-sinks", title: "3D Replay, Compare & Review", desc: "Inspect 3D motion replays, compare scenario metrics side-by-side, and review demonstrations in the browser." },
      { slug: "compute", title: "Connect Remote GPUs", desc: "Link workstations or lab servers, ask jobs for GPU counts, and keep runs alive through laptop sleep." },
      { slug: "agents", title: "CLI & AI Coding Assistants", desc: "Query experiments and trigger confirmation-gated runs from molt CLI, ⌘J, Cursor, Claude Code, or Codex." },
    ],
    browseAllDocs: "Browse all 10 guides →",
    researchEyebrow: "Empirical Reports",
    researchTitle: "Measured robotics benchmarks",
    researchLead: "Three reproducible benchmark reports backed by exact JSON metrics, failure analyses, and SHA-256 lineage from Moltori/research-grounding.",
    readNote: "Read report →",
    ctaBandTitle: "Run all three real robotics benchmarks locally in minutes",
    ctaBandLead: "Install the Moltori wheel, run molt up, and open Booster T2, RoboTwin, and YAM grasping right in your browser.",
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
    heroBadge: "v0.1.8 · 本地免登录 · 内置 3 套机器人项目 · Web / CLI / AI 助手",
    heroTitle: "用一套本地工作台，跑通你的机器人训练、3D 回放与评测对比。",
    heroLead:
      "直接接入现有机器人代码仓库，无需云端账号即可在 localhost:8770 串联数据处理、训练、3D 动作回放与多版本对比。随包内置人形运动、双臂协作与机械臂视觉抓取三套完整项目，需要算力时一行命令连接你的 GPU 服务器。",
    ctaPrimary: "查看预置演示",
    ctaSecondary: "快速开始",
    ctaRelease: "v0.1.8 发布页",
    cmd1: "1. 安装 Moltori",
    cmd2: "2. 启动本地工作台（免登录）",
    cmd3: "3. 打开内置机器人项目",
    heroChromeUrl: "http://127.0.0.1:8770/workbench?workspace=01-booster-t2",
    heroChromeAction: "预置演示指南 →",
    heroShotAlt: "Moltori v0.1.8 工作台分屏视图，左侧为 Booster T2 流程画布，右侧为 3D 回放与评测指标。",
    heroShotCaption: "Moltori 工作台分屏视图：左侧串联数据处理、训练与评测步骤，右侧直接拖拽查看 3D 动作回放、基线残影与关键指标。",
    demosEyebrow: "开箱即用的 3 套项目",
    demosTitle: "装好就能在本地回放、对比和重跑",
    demosLead:
      "无需先配齐 GPU 环境：三套内置项目已附带完整的运行记录、交互式 3D 动作回放、多模型对比与训练曲线，打开浏览器就能直接体验。",
    readBenchmark: "阅读完整基准报告 →",
    openDemoGuide: "预置演示指南 →",
    demoCases: [
      {
        id: "booster",
        tab: "01 · Booster T2 人形模仿",
        tag: "31-DoF 人形 · 9 次完整运行",
        summary:
          "在延迟、力矩限制与外力推搡三类测试场景下，同批比较未训练、常规 PD 与 SuperMimic 策略的站立稳定性与能耗表现（每格 16 回合）。",
        metrics: [
          ["常规 / 15 ms 延迟", "100.0% 存活"],
          ["20 ms + 外力推搡", "81.25%（对比 37.5% / 0%）"],
          ["平均关节力矩", "6.89 vs 14.54 Nm（−53%）"],
          ["内置资源", "9 次运行 · 1 份已存基线"],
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
        tag: "双 7-DoF 机械臂 · 网页数据筛选",
        summary:
          "覆盖放物入柜与空中交接两项双臂协作任务（30 组配对场景），并可在浏览器中直接审阅、改判示范数据后再进入训练。",
        metrics: [
          ["放物入柜成功率", "70.0%（21/30）"],
          ["双臂碰撞率", "0.0%（从 86.7% 降至 0）"],
          ["空中交接成功率", "40.0%（12/30）"],
          ["网页示范筛选", "48 原始 → labeled_v1"],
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
        tag: "视觉抓取 · 40 组配对场景",
        summary:
          "同时评测熟悉场景与陌生场景下的视觉抓取策略，收集失败样本并重训后，将陌生场景成功率从 0% 恢复至 100%。",
        metrics: [
          ["VLA（熟悉 / 陌生）", "20/20 · 20/20（100%）"],
          ["WAM（熟悉 / 陌生）", "20/20 · 20/20（100%）"],
          ["陌生场景恢复", "首轮重训 0/20 → 20/20"],
          ["内置资源", "12 次运行 · 2 份已存基线"],
        ],
        benchPath: "/research/yam-vla-wam-failure-loop/",
        shots: [
          { type: "doc", file: "demo-vlawam-workbench", cap: "Moltori v0.1.8 分屏中的 03-vla-wam 服务网格。" },
          { type: "grounding", file: "wam_imagined_vs_actual.png", cap: "WAM 预测帧与真实观测帧按目标时间步严格对齐对比。" },
          { type: "grounding", file: "d0_vs_d1_comparison.png", cap: "Round-0 基线（OOD 0/20）与 Round-1 D1 恢复后策略（OOD 20/20）对比。" },
        ],
      },
    ],
    showcaseEyebrow: "日常使用场景",
    showcaseTitle: "围绕机器人实验日常打造的核心体验",
    showcaseLead: "从接入现有训练脚本、连接实验室 GPU，到同屏对比 3D 回放与锁定最佳版本，每一步都直观可控。",
    showcase: [
      {
        tag: "可视化流程编排",
        title: "不改一行原有代码，把脚本串成清晰流程图",
        desc: "直接沿用现有的 Python 与 C++ 训练命令，仓库保持原样。支持在简洁 Portals 标签模式与完整 Bus 连线模式间一键切换，复杂多步实验也能一眼看清数据流向。",
        shot: "composer-flowgraph",
        alt: "Moltori 03-vla-wam 流程编排视图，支持 Portals 与 Bus 一键切换。",
        href: "/docs/flowgraph/",
        cta: "阅读流程编排指南 →",
      },
      {
        tag: "版本对比与基线锁定",
        title: "同屏对比多版本指标，一键锁定最佳基线",
        desc: "在同一张视图里查看存活率、跟踪误差与相对上一版的提升幅度。跑出更优策略后一键保存为基线，随时供自己或团队复测和横向对比。",
        shot: "studio-replay-eval",
        alt: "Moltori 多场景指标对比表与基线提升摘要。",
        href: "/docs/studio-sinks/",
        cta: "阅读对比评测指南 →",
      },
      {
        tag: "共享 GPU 资源池",
        title: "轻松接入工作站与实验室 GPU",
        desc: "一行命令把远端 GPU 机器加入资源池。任务只需声明申请几张卡，无需记卡号；他人占用的显卡自动避让，合上笔记本电脑也不会中断训练。",
        shot: "compute-matrix",
        alt: "Moltori 已连接 GPU 资源池，显示可用卡数、运行任务与自动避让状态。",
        href: "/docs/compute/",
        cta: "阅读 GPU 连接指南 →",
      },
      {
        tag: "网页 / CLI / AI 助手",
        title: "支持网页操作、命令行与你的 AI 编程助手",
        desc: "直接在 ⌘J 内置助手、Claude Code、Cursor 或 Codex 中用自然语言对比最近实验、在空闲卡发起复测；涉及启动或写入的操作始终需要你二次确认。",
        shot: "assistant-rungent",
        alt: "Moltori ⌘J 实验助手对比最近两次运行并发起确认复测卡片。",
        href: "/docs/agents/",
        cta: "阅读 CLI 与 AI 指南 →",
      },
    ],
    docsSectionEyebrow: "使用指南",
    docsSectionTitle: "按你需要完成的任务快速查阅",
    docsSectionLead: "从本地安装体验内置项目，到接入自有仓库、连接实验室 GPU 和搭配 AI 编程助手，每篇文档直奔实操步骤。",
    docsCards: [
      { slug: "quickstart", title: "安装与快速启动", desc: "安装 Moltori、免登录打开本地工作台，跑通第一条流程。" },
      { slug: "prebuilt-demos", title: "体验 3 套内置项目", desc: "不用等 GPU，直接打开 Booster T2、RoboTwin 与 YAM 抓取项目。" },
      { slug: "workbench", title: "接入你自己的代码库", desc: "只读挂载现有仓库，把常用命令封装成可复用的流程步骤。" },
      { slug: "studio-sinks", title: "3D 回放、对比与数据筛选", desc: "拖拽查看 3D 动作、对比多版本场景指标，并在网页端筛选示范数据。" },
      { slug: "compute", title: "连接远端 GPU 服务器", desc: "接入工作站或实验室算力，按卡数派发任务并支持断线续跑。" },
      { slug: "agents", title: "命令行与 AI 编程助手", desc: "通过 molt CLI、⌘J、Cursor、Claude Code 或 Codex 查询实验并确认启动。" },
    ],
    browseAllDocs: "浏览全部 10 篇文档 →",
    researchEyebrow: "实证报告",
    researchTitle: "基于真实数据的机器人基准",
    researchLead: "三份可复现实验报告，直接采用 Moltori/research-grounding 证据 JSON、失败分析图与 SHA-256 血缘。",
    readNote: "阅读报告 →",
    ctaBandTitle: "几分钟内在本地完整体验三套真实机器人项目",
    ctaBandLead: "安装 Moltori 并执行 molt up，即可在浏览器中直接体验 Booster T2、RoboTwin 与 YAM 视觉抓取。",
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
      return `<div class="tab-panel" role="tabpanel" id="panel-${c.id}"${idx === 0 ? "" : " hidden"}>
        <div class="tab-meta"><h3>${esc(c.tab)}</h3><span class="pill">${esc(c.tag)}</span></div>
        <p class="tab-summary">${esc(c.summary)}</p>
        <dl class="metrics-row">${metrics}</dl>
        ${renderDemoVisuals(c.id, lang, base)}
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
          ${renderShowcaseVisual(item.shot, lang)}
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
    ${renderHeroWorkbench(lang, base)}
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
      <p class="eyebrow">${esc(t.docsSectionEyebrow)}</p>
      <h2>${esc(t.docsSectionTitle)}</h2>
      <p class="lead">${esc(t.docsSectionLead)}</p>
    </div>
    <div class="docs-grid">${docCards}</div>
    <div class="section-more"><a class="link-arrow" href="${l("/docs/quickstart/")}">${esc(t.browseAllDocs)}</a></div>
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
