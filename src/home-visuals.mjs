// Frontend-rendered HTML/CSS/SVG/WebGL visual surfaces for the Moltori v0.1.8 homepage.
// Zero raster images: every diagram, chart, workbench UI mock, and 3D physics replay
// renders sharply at any devicePixelRatio in both light and dark modes.

const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

// Real empirical training series sampled verbatim from Moltori/moltori/demos/*/staged/*.csv.
const SUPERMIMIC_STEPS = [13, 180, 346, 513, 679, 845, 999, 1165, 1332, 1498, 1665, 1831]; // thousands
const SUPERMIMIC_REWARD = [0.27, 1.01, 1.88, 4.36, 13.44, 17.98, 22.11, 24.42, 31.06, 34.07, 39.76, 40.53];
const SUPERMIMIC_WM_LOSS = [1.16, 0.35, 0.37, 0.33, 0.3, 0.25, 0.2, 0.16, 0.13, 0.11, 0.07, 0.06]; // x1e-3

const ROBOTWIN_STEPS = [0.9, 1.8, 2.7, 3.6, 4.4, 5.3, 6.2, 7.1, 8.0, 8.9]; // thousands
const ROBOTWIN_LEFT = [190.8, 141.8, 254.8, 228.0, 215.0, 257.5, 213.8, 192.3, 291.6, 230.9];
const ROBOTWIN_RIGHT = [127.9, 50.7, 91.7, 188.0, 2.5, 147.4, 135.0, 82.0, 103.0, 263.4];

const VLA_EPOCHS = [1, 4, 6, 9, 12, 14, 17, 19, 22, 25, 27, 30];
const VLA_VAL_LOSS = [0.02098, 0.014, 0.01635, 0.01469, 0.01301, 0.0118, 0.01155, 0.01214, 0.0116, 0.01164, 0.01197, 0.01148];
const WORLD_EPOCHS = [1, 3, 5, 8, 10, 12, 14, 16, 18, 21, 23, 25];
const WORLD_VAL_LOSS = [0.0658, 0.06082, 0.05384, 0.0527, 0.05212, 0.04986, 0.04743, 0.04564, 0.04488, 0.04386, 0.0432, 0.04298];
const IDM_VAL_LOSS = [0.01015, 0.00733, 0.00676, 0.00387, 0.00449, 0.00376, 0.00316, 0.00337, 0.00307, 0.00222, 0.00223, 0.00204];

function polylinePoints(xs, ys, xMin, xMax, yMin, yMax, left, top, width, height) {
  return xs
    .map((x, i) => {
      const px = left + ((x - xMin) / (xMax - xMin || 1)) * width;
      const py = top + height - ((ys[i] - yMin) / (yMax - yMin || 1)) * height;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(" ");
}

function areaPath(xs, ys, xMin, xMax, yMin, yMax, left, top, width, height) {
  const pts = xs.map((x, i) => {
    const px = left + ((x - xMin) / (xMax - xMin || 1)) * width;
    const py = top + height - ((ys[i] - yMin) / (yMax - yMin || 1)) * height;
    return [px, py];
  });
  const base = top + height;
  return (
    `M ${pts[0][0].toFixed(1)},${base.toFixed(1)} ` +
    pts.map(([px, py]) => `L ${px.toFixed(1)},${py.toFixed(1)}`).join(" ") +
    ` L ${pts[pts.length - 1][0].toFixed(1)},${base.toFixed(1)} Z`
  );
}

function trajFallbackSvg(kind) {
  if (kind === "booster") {
    return `<svg class="traj-fallback" viewBox="0 0 360 220" aria-hidden="true">
      <ellipse cx="180" cy="186" rx="115" ry="18" class="tf-floor"/>
      <g class="tf-ghost" transform="translate(-46,16) rotate(-26 180 175)">
        <circle cx="180" cy="64" r="11"/><path d="M180 76v48m0-38l-24 22m24-22l22-18m-22 56l-18 52m18-52l20 52"/>
      </g>
      <g class="tf-active">
        <circle cx="192" cy="58" r="12"/><path d="M192 71v48m0-38l-28 24m28-24l24-26m-24 64l-16 54m16-54l18 54"/>
      </g>
    </svg>`;
  }
  if (kind === "robotwin") {
    return `<svg class="traj-fallback" viewBox="0 0 360 220" aria-hidden="true">
      <polygon points="60,168 300,168 332,126 92,126" class="tf-floor"/>
      <rect x="200" y="96" width="66" height="58" rx="4" class="tf-prop"/>
      <g class="tf-active"><path d="M112 152L126 112L168 104M236 152L224 106L182 96"/></g>
      <rect x="148" y="136" width="16" height="16" rx="2" class="tf-cube"/>
    </svg>`;
  }
  return `<svg class="traj-fallback" viewBox="0 0 360 220" aria-hidden="true">
    <polygon points="62,172 298,172 330,126 94,126" class="tf-floor"/>
    <rect x="158" y="136" width="46" height="24" rx="3" class="tf-tray"/>
    <rect x="118" y="140" width="18" height="18" rx="3" class="tf-cube"/>
    <circle cx="242" cy="148" r="10" class="tf-prop"/>
    <g class="tf-active"><path d="M180 86L154 110L128 138"/></g>
  </svg>`;
}

export function renderTrajViewport({
  kind,
  title,
  sub,
  activeLabel,
  ghostLabel,
  base,
  lang,
  compact = false,
}) {
  const zh = lang === "zh";
  const playLbl = zh ? "播放" : "Play";
  const pauseLbl = zh ? "暂停" : "Pause";
  const ghostLbl = zh ? "参考残影" : "Ref Ghost";
  const resetLbl = zh ? "重置视角" : "Reset 3D";
  const dragHint = zh ? "拖拽旋转 3D · 滚轮缩放" : "Drag to orbit · Scroll to zoom";
  const src = `${base}/data/traj/${kind}.json`;

  return `<div class="traj-card${compact ? " is-compact" : ""}" data-traj-viewer="${kind}" data-traj-src="${esc(src)}" data-label-play="${esc(playLbl)}" data-label-pause="${esc(pauseLbl)}">
  <div class="traj-bar">
    <div class="traj-title">
      <span class="traj-dot" aria-hidden="true"></span>
      <b>${esc(title)}</b>
      ${sub ? `<span class="traj-sub">${esc(sub)}</span>` : ""}
    </div>
    <div class="traj-tools">
      <button type="button" class="traj-btn" data-traj-ghost aria-pressed="true">${esc(ghostLbl)}</button>
      <button type="button" class="traj-btn" data-traj-reset>${esc(resetLbl)}</button>
    </div>
  </div>
  <div class="traj-stage">
    <canvas class="traj-canvas" aria-label="${esc(title)}"></canvas>
    ${trajFallbackSvg(kind)}
    <div class="traj-legend">
      <span class="tl-item"><i class="tl-solid"></i>${esc(activeLabel)}</span>
      <span class="tl-item"><i class="tl-ghost"></i>${esc(ghostLabel)}</span>
    </div>
    <span class="traj-hint">${esc(dragHint)}</span>
  </div>
  <div class="traj-controls">
    <button type="button" class="traj-play" data-traj-play aria-label="${esc(playLbl)}">${esc(playLbl)}</button>
    <input type="range" class="traj-scrub" data-traj-scrub min="0" max="35" value="18" aria-label="${esc(title)} frame scrubber">
    <span class="traj-readout" data-traj-readout>19/36 · 1.80s</span>
  </div>
</div>`;
}

export function renderHeroWorkbench(lang, base) {
  const zh = lang === "zh";
  const t = zh
    ? {
        url: "http://127.0.0.1:8770/workbench?workspace=01-booster-t2",
        cta: "预置演示指南 →",
        loop: ["全部 (7)", "采集与仿真 2", "训练 3", "服务与评测 2"],
        modes: ["Composer", "Split", "Studio"],
        daemon: "b-a800-06 · 8×A800 就绪",
        caption:
          "Moltori 工作台分屏视图：左侧串联数据处理、训练与评测步骤，右侧直接拖拽查看 3D 动作回放、基线残影与关键指标。",
        prov: "Run #9 · 已完成 · 已保存基线：booster-t2-bakeoff",
        paneMeta: "7 个步骤 · 可直接运行",
        fgData: "数据准备",
        fgTrain: "单卡训练",
        fgDone: "已完成 · 192 回合",
        fgEvalMeta: "1000Hz MuJoCo 测试",
        fgSinkTitle: "评测看板",
        fgSinkSub: "3D 回放 · 指标 · 曲线",
        fgBestMeta: "81.3% 存活 · 最佳",
        kpis: [
          ["标称 0ms 存活", "100.0%", "ok"],
          ["15ms + T-N 存活", "100.0%", "ok"],
          ["20ms + 推扰存活", "81.3%", "accent"],
          ["平均绝对力矩", "6.89 Nm", "muted"],
        ],
        trajTitle: "T2 3D 动作实时回放",
        trajSub: "1000Hz MuJoCo",
        active: "SuperMimic",
        ghost: "PPO Iter1 (1.5s 倒地)",
      }
    : {
        url: "http://127.0.0.1:8770/workbench?workspace=01-booster-t2",
        cta: "Prebuilt Demos →",
        loop: ["All (7)", "Collect & Sim 2", "Train 3", "Serve & Eval 2"],
        modes: ["Composer", "Split", "Studio"],
        daemon: "b-a800-06 · 8×A800 Ready",
        caption:
          "Moltori Workbench split view: chain data prep, training, and evaluation on the left while orbiting 3D motion replays, baseline ghosts, and survival metrics on the right.",
        prov: "Run #9 · Completed · Saved baseline: booster-t2-bakeoff",
        paneMeta: "7 stages · Ready to run",
        fgData: "Data Prep",
        fgTrain: "1× GPU · Train",
        fgDone: "Completed · 192 eps",
        fgEvalMeta: "1000Hz MuJoCo Eval",
        fgSinkTitle: "Results",
        fgSinkSub: "3D Replay · Metrics · Curves",
        fgBestMeta: "81.3% survival · best",
        kpis: [
          ["Nominal 0ms", "100.0%", "ok"],
          ["15ms + T-N", "100.0%", "ok"],
          ["20ms + Push", "81.3%", "accent"],
          ["Mean Abs Torque", "6.89 Nm", "muted"],
        ],
        trajTitle: "T2 3D Motion Replay",
        trajSub: "1000Hz MuJoCo",
        active: "SuperMimic",
        ghost: "PPO Iter1 (falls 1.5s)",
      };

  return `<figure class="hero-shot-wrap hero-wb-figure">
  <div class="shot-chrome">
    <span class="chrome-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span class="chrome-url">${esc(t.url)}</span>
    <a class="chrome-go" href="${base}${zh ? "/zh" : ""}/docs/prebuilt-demos/">${esc(t.cta)}</a>
  </div>
  <div class="wb-shell">
    <div class="wb-topbar">
      <div class="wb-top-left">
        <span class="wb-ws">01-booster-t2</span>
        <div class="wb-loop" aria-hidden="true">
          ${t.loop.map((x, i) => `<span class="wb-loop-pill${i === 0 ? " is-on" : ""}">${esc(x)}</span>`).join("")}
        </div>
      </div>
      <div class="wb-seg" aria-hidden="true">
        ${t.modes.map((m, i) => `<span class="${i === 1 ? "is-on" : ""}">${esc(m)}</span>`).join("")}
      </div>
      <div class="wb-top-right">
        <span class="wb-status-pill"><i class="dot-ok"></i>Local :8770</span>
        <span class="wb-status-pill wb-daemon-pill"><i class="dot-cyan"></i>${esc(t.daemon)}</span>
        <kbd>⌘K</kbd>
        <kbd>⌘J</kbd>
      </div>
    </div>

    <div class="wb-split">
      <div class="wb-pane-dag">
        <div class="wb-pane-bar">
          <span>${esc(zh ? "实验流程 · Composer" : "Workflow · Composer")}</span>
          <span class="wb-pane-meta">${esc(t.paneMeta)}</span>
        </div>
        <div class="fg-canvas fg-hero">
          <svg class="fg-edges" viewBox="0 0 560 318" preserveAspectRatio="none" aria-hidden="true">
            <path d="M144 154 C162 154, 160 66, 177 66" class="fg-edge"/>
            <path d="M144 154 L177 154" class="fg-edge"/>
            <path d="M144 154 C162 154, 160 244, 177 244" class="fg-edge fg-edge-accent"/>
            <path d="M352 66 C378 66, 376 134, 399 134" class="fg-edge"/>
            <path d="M352 154 L399 154" class="fg-edge"/>
            <path d="M352 244 C378 244, 376 172, 399 172" class="fg-edge fg-edge-accent"/>
            <path d="M472 192 L472 226" class="fg-edge fg-edge-cyan"/>
          </svg>
          <div class="fg-node fg-col1" style="top:120px">
            <div class="fg-kind">${esc(t.fgData)}</div>
            <b>prepare_motions</b>
            <span class="fg-meta">50Hz clips · ⇢4</span>
          </div>
          <div class="fg-node fg-col2" style="top:34px">
            <div class="fg-kind">${esc(t.fgTrain)}</div>
            <b>booster_nominal</b>
            <span class="fg-meta">Iter 1 Naive PD · 0% stress</span>
          </div>
          <div class="fg-node fg-col2" style="top:122px">
            <div class="fg-kind">${esc(t.fgTrain)}</div>
            <b>booster_ppo</b>
            <span class="fg-meta">Iter 2 DR · 37.5% stress</span>
          </div>
          <div class="fg-node fg-col2 is-accent" style="top:210px">
            <div class="fg-kind fg-kind-accent">${esc(t.fgTrain)}</div>
            <b>supermimic_bptt</b>
            <span class="fg-meta">${esc(t.fgBestMeta)}</span>
          </div>
          <div class="fg-node fg-col3 is-ok" style="top:114px">
            <div class="fg-kind fg-kind-ok">${esc(t.fgDone)}</div>
            <b>sim2real_judge</b>
            <span class="fg-meta">${esc(t.fgEvalMeta)}</span>
          </div>
          <div class="fg-sink fg-col3" style="top:226px">
            <span>${esc(t.fgSinkTitle)}</span>
            <small>${esc(t.fgSinkSub)}</small>
          </div>
        </div>
      </div>

      <div class="wb-pane-studio">
        ${renderTrajViewport({
          kind: "booster",
          title: t.trajTitle,
          sub: t.trajSub,
          activeLabel: t.active,
          ghostLabel: t.ghost,
          base,
          lang,
          compact: true,
        })}
        <div class="wb-prov"><i class="dot-ok"></i><code>${esc(t.prov)}</code></div>
        <div class="wb-kpi-grid">
          ${t.kpis
            .map(
              ([k, v, tone]) =>
                `<div class="wb-kpi is-${tone}"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`,
            )
            .join("")}
        </div>
      </div>
    </div>
  </div>
  <figcaption>${esc(t.caption)}</figcaption>
</figure>`;
}

function renderBoosterCharts(lang) {
  const zh = lang === "zh";
  const rows = [
    ["Reference Clip", 100, "ref", zh ? "6.8s 基准动作" : "6.8s held-out GT"],
    ["Untrained step_0", 20.1, "fail", zh ? "1.4s 摔倒 · 0%" : "falls 1.4s · 0%"],
    ["PPO Iter 1 (Naive)", 15.1, "warn", zh ? "1.5s 摔倒 · 0%" : "falls 1.5s · 0%"],
    ["PPO Iter 2 (Sim2Real)", 75.1, "mid", zh ? "5.1s 摔倒 · 37.5%" : "falls 5.1s · 37.5%"],
    ["SuperMimic WM+BPTT", 100, "ok", zh ? "6.8s 完赛 · 81.25%" : "survives 6.8s · 81.25%"],
  ];

  const regimes = [
    [zh ? "标称 0ms" : "Nominal 0ms", [0, 50, 31.3, 100]],
    [zh ? "15ms + T-N" : "15ms + T-N", [0, 25, 31.3, 100]],
    [zh ? "20ms + 推扰" : "20ms + Push", [0, 0, 37.5, 81.3]],
  ];
  const pColors = ["is-fail", "is-warn", "is-mid", "is-ok"];
  const pNames = ["step_0", "Iter1 PD", "Iter2 DR", "SuperMimic"];

  const rewPts = polylinePoints(SUPERMIMIC_STEPS, SUPERMIMIC_REWARD, 0, 1850, 0, 44, 42, 16, 266, 118);
  const rewArea = areaPath(SUPERMIMIC_STEPS, SUPERMIMIC_REWARD, 0, 1850, 0, 44, 42, 16, 266, 118);
  const lossPts = polylinePoints(SUPERMIMIC_STEPS, SUPERMIMIC_WM_LOSS, 0, 1850, 0, 1.25, 42, 16, 266, 118);

  return {
    extraLeft: `<div class="chart-card">
      <div class="chart-head">
        <b>${esc(zh ? "外力推搡测试：各版本撑过的时间" : "Push-Test Survival Timeline")}</b>
        <span class="chart-sub">${esc(zh ? "推扰时刻：1.5s · 3.2s · 5.0s" : "Pushes: 1.5s · 3.2s · 5.0s")}</span>
      </div>
      <div class="tl-list">
        ${rows
          .map(
            ([name, pct, tone, note]) => `<div class="tl-row">
              <span class="tl-name">${esc(name)}</span>
              <div class="tl-track">
                <i class="tl-push" style="left:22%"></i>
                <i class="tl-push" style="left:47%"></i>
                <i class="tl-push" style="left:74%"></i>
                <span class="tl-bar is-${tone}" style="width:${pct}%"></span>
              </div>
              <span class="tl-note">${esc(note)}</span>
            </div>`,
          )
          .join("")}
      </div>
    </div>`,
    right: `<div class="chart-card">
      <div class="chart-head">
        <b>${esc(zh ? "三种测试场景下的存活率 (%)" : "Survival Rate Across 3 Test Scenarios (%)")}</b>
        <div class="chart-legend-inline">
          ${pNames.map((n, i) => `<span><i class="${pColors[i]}"></i>${n}</span>`).join("")}
        </div>
      </div>
      <div class="gb-grid">
        ${regimes
          .map(
            ([lbl, vals]) => `<div class="gb-group">
              <div class="gb-bars">
                ${vals
                  .map(
                    (v, i) =>
                      `<div class="gb-col"><span class="gb-val">${v === 0 ? "0" : v}</span><div class="gb-bar-wrap"><span class="gb-bar ${pColors[i]}" style="height:${Math.max(v, 2)}%"></span></div></div>`,
                  )
                  .join("")}
              </div>
              <div class="gb-lbl">${esc(lbl)}</div>
            </div>`,
          )
          .join("")}
      </div>
    </div>
    <div class="chart-card">
      <div class="chart-head">
        <b>${esc(zh ? "训练过程：得分提升与跟踪误差下降" : "Training Progress: Return & Tracking Error")}</b>
        <div class="chart-legend-inline">
          <span><i class="is-ok"></i>${esc(zh ? "回报 0.27 → 40.53" : "Return 0.27 → 40.53")}</span>
          <span><i class="is-cyan"></i>${esc(zh ? "误差 1.16e-3 → 6e-5" : "Error 1.16e-3 → 6e-5")}</span>
        </div>
      </div>
      <svg class="svg-chart" viewBox="0 0 360 156" role="img" aria-label="SuperMimic reward and world-model loss curve">
        <g class="sc-grid">
          <line x1="42" y1="16" x2="308" y2="16"/><line x1="42" y1="55" x2="308" y2="55"/>
          <line x1="42" y1="95" x2="308" y2="95"/><line x1="42" y1="134" x2="308" y2="134"/>
        </g>
        <path d="${rewArea}" class="sc-area-ok"/>
        <polyline points="${rewPts}" class="sc-line sc-line-ok"/>
        <polyline points="${lossPts}" class="sc-line sc-line-cyan sc-dashed"/>
        <g class="sc-axis">
          <text x="36" y="20" text-anchor="end">44</text>
          <text x="36" y="79" text-anchor="end">22</text>
          <text x="36" y="138" text-anchor="end">0</text>
          <text x="314" y="20" text-anchor="start" class="sc-cyan">1.2e-3</text>
          <text x="314" y="138" text-anchor="start" class="sc-cyan">0</text>
          <text x="42" y="150">0</text>
          <text x="175" y="150" text-anchor="middle">0.9M steps</text>
          <text x="308" y="150" text-anchor="end">1.83M</text>
        </g>
      </svg>
    </div>`,
  };
}

function renderRobotwinCharts(lang) {
  const zh = lang === "zh";
  const funnel = zh
    ? [
        ["48 原始回合", "采集录制完成", 100, "mid"],
        ["8 人工种子", "入柜 4 + 交接 4", 46, "accent"],
        ["智能预分流", "16 接收 · 13 拒绝 · 11 待审", 84, "cyan"],
        ["labeled_v1", "11 次人工改判后保存", 66, "ok"],
      ]
    : [
        ["48 Raw Episodes", "Recorded clips", 100, "mid"],
        ["8 Human Seeds", "4 cabinet + 4 handover", 46, "accent"],
        ["Smart Triage", "16 ok · 13 rej · 11 rev", 84, "cyan"],
        ["labeled_v1", "Saved after 11 overrides", 66, "ok"],
      ];

  const cab = [
    ["Ego-Blind", 3.3, 93.3],
    ["Pinned L", 70.0, 86.7],
    ["Partner-Aware", 70.0, 0.0],
  ];
  const ho = [
    ["Ego-Blind", 6.7, 80.0],
    ["Pinned L", 10.0, 83.3],
    ["Partner-Aware", 40.0, 33.3],
  ];

  const lPts = polylinePoints(ROBOTWIN_STEPS, ROBOTWIN_LEFT, 0.8, 9.0, 0, 310, 42, 16, 294, 118);
  const rPts = polylinePoints(ROBOTWIN_STEPS, ROBOTWIN_RIGHT, 0.8, 9.0, 0, 310, 42, 16, 294, 118);

  return {
    extraLeft: `<div class="chart-card">
      <div class="chart-head">
        <b>${esc(zh ? "示范数据网页筛选漏斗" : "Demonstration Review Funnel (In-Browser)")}</b>
        <span class="chart-sub">${esc(zh ? "30 组配对测试场景" : "30 matched scenarios")}</span>
      </div>
      <div class="tl-list">
        ${funnel
          .map(
            ([label, note, pct, tone]) => `<div class="tl-row tl-row-wide">
              <span class="tl-name">${esc(label)}</span>
              <div class="tl-track"><span class="tl-bar is-${tone}" style="width:${pct}%"></span></div>
              <span class="tl-note">${esc(note)}</span>
            </div>`,
          )
          .join("")}
      </div>
    </div>`,
    right: `<div class="chart-card">
      <div class="chart-head">
        <b>${esc(zh ? "双臂任务成功率 vs 碰撞率" : "Task Success vs. Arm Collision Rate")}</b>
        <div class="chart-legend-inline">
          <span><i class="is-ok"></i>${esc(zh ? "协作成功" : "Success")}</span>
          <span><i class="is-fail"></i>${esc(zh ? "双臂碰撞" : "Collision")}</span>
        </div>
      </div>
      <div class="ablation-split">
        ${[
          ["put_object_cabinet", cab],
          ["handover_block", ho],
        ]
          .map(
            ([task, list]) => `<div class="abl-col">
              <div class="abl-title"><code>${esc(task)}</code></div>
              ${list
                .map(
                  ([lbl, ok, col]) => `<div class="abl-row">
                    <span>${esc(lbl)}</span>
                    <div class="abl-bars">
                      <div><i class="is-ok" style="width:${Math.max(ok, 1)}%"></i><b>${ok}%</b></div>
                      <div><i class="is-fail" style="width:${Math.max(col, 1)}%"></i><b>${col}%</b></div>
                    </div>
                  </div>`,
                )
                .join("")}
            </div>`,
          )
          .join("")}
      </div>
    </div>
    <div class="chart-card">
      <div class="chart-head">
        <b>${esc(zh ? "左右机械臂训练得分曲线" : "Left & Right Arm Training Return")}</b>
        <div class="chart-legend-inline">
          <span><i class="is-cyan"></i>${esc(zh ? "左臂" : "Left Arm")}</span>
          <span><i class="is-accent"></i>${esc(zh ? "右臂" : "Right Arm")}</span>
        </div>
      </div>
      <svg class="svg-chart" viewBox="0 0 360 156" role="img" aria-label="Dual-arm PPO return curves">
        <g class="sc-grid">
          <line x1="42" y1="16" x2="336" y2="16"/><line x1="42" y1="55" x2="336" y2="55"/>
          <line x1="42" y1="95" x2="336" y2="95"/><line x1="42" y1="134" x2="336" y2="134"/>
        </g>
        <polyline points="${lPts}" class="sc-line sc-line-cyan"/>
        <polyline points="${rPts}" class="sc-line sc-line-accent"/>
        <g class="sc-axis">
          <text x="36" y="20" text-anchor="end">310</text>
          <text x="36" y="79" text-anchor="end">155</text>
          <text x="36" y="138" text-anchor="end">0</text>
          <text x="42" y="150">0.9k</text>
          <text x="189" y="150" text-anchor="middle">4.9k steps</text>
          <text x="336" y="150" text-anchor="end">8.9k</text>
        </g>
      </svg>
    </div>`,
  };
}

function renderVlawamCharts(lang) {
  const zh = lang === "zh";
  const subgoals = [
    ["ID · 5000", "RED", "2.7 px", "ok"],
    ["ID · 5001", "BLUE", "3.0 px", "ok"],
    ["OOD · 6000", "RED", "3.7 px", "cyan"],
    ["OOD · 6001", "BLUE", "4.2 px", "cyan"],
  ];

  const matrix = [
    ["VLA v0 (D0)", 100, 0],
    ["WAM v0 (D0)", 100, 0],
    ["WAM w1+idm0", 100, 0],
    ["WAM w0+idm1", 100, 0],
    ["VLA v1 (D1)", 100, 100],
    ["WAM w1+idm1", 100, 100],
  ];

  const toLog = (arr) => arr.map((v) => Math.log10(v));
  const yMin = Math.log10(0.0018);
  const yMax = Math.log10(0.08);
  const vlaPts = polylinePoints(VLA_EPOCHS, toLog(VLA_VAL_LOSS), 1, 30, yMin, yMax, 48, 16, 288, 118);
  const worldPts = polylinePoints(WORLD_EPOCHS, toLog(WORLD_VAL_LOSS), 1, 30, yMin, yMax, 48, 16, 288, 118);
  const idmPts = polylinePoints(WORLD_EPOCHS, toLog(IDM_VAL_LOSS), 1, 30, yMin, yMax, 48, 16, 288, 118);

  return {
    extraLeft: `<div class="chart-card">
      <div class="chart-head">
        <b>${esc(zh ? "抓取落点偏差与失误归因" : "Grasp Target Error & Failure Breakdown")}</b>
        <span class="chart-sub">${esc(zh ? "40 组配对测试 · 视觉闭环" : "40 matched tests · closed-loop")}</span>
      </div>
      <div class="subgoal-grid">
        ${subgoals
          .map(
            ([seed, target, mae, tone]) => `<div class="sg-card is-${tone}">
              <span>${esc(seed)}</span>
              <b>${esc(target)}</b>
              <small>MAE ${esc(mae)}</small>
            </div>`,
          )
          .join("")}
      </div>
      <div class="failure-pill-row">
        <span class="fp-pill">${esc(zh ? "D0 失误归因：未够到 22 · 撞干扰物 18" : "D0 mined: 22 missed reach · 18 knocked distractor")}</span>
        <span class="fp-pill is-ok">${esc(zh ? "D1 恢复后：OOD 碰撞 0/20" : "D1 recovered: 0/20 OOD collisions")}</span>
      </div>
    </div>`,
    right: `<div class="chart-card">
      <div class="chart-head">
        <b>${esc(zh ? "补充失败样本前后的成功率对比" : "Success Rate Before & After Failure Retraining")}</b>
        <div class="chart-legend-inline">
          <span><i class="is-cyan"></i>${esc(zh ? "熟悉场景" : "Seen")}</span>
          <span><i class="is-ok"></i>${esc(zh ? "陌生场景" : "Unseen")}</span>
        </div>
      </div>
      <div class="abl-list-compact">
        ${matrix
          .map(
            ([lbl, idv, oodv]) => `<div class="mat-row${oodv === 100 ? " is-win" : ""}">
              <code>${esc(lbl)}</code>
              <div class="mat-bars">
                <span class="mat-track"><i class="is-cyan" style="width:${idv}%"></i></span><b>${idv}%</b>
                <span class="mat-track"><i class="is-ok" style="width:${Math.max(oodv, 1)}%"></i></span><b>${oodv}%</b>
              </div>
            </div>`,
          )
          .join("")}
      </div>
    </div>
    <div class="chart-card">
      <div class="chart-head">
        <b>${esc(zh ? "训练过程验证误差下降曲线" : "Validation Loss Across Training Epochs")}</b>
        <div class="chart-legend-inline">
          <span><i class="is-accent"></i>World</span>
          <span><i class="is-cyan"></i>VLA</span>
          <span><i class="is-ok"></i>IDM</span>
        </div>
      </div>
      <svg class="svg-chart" viewBox="0 0 360 156" role="img" aria-label="VLA World IDM log validation loss">
        <g class="sc-grid">
          <line x1="48" y1="16" x2="336" y2="16"/><line x1="48" y1="55" x2="336" y2="55"/>
          <line x1="48" y1="95" x2="336" y2="95"/><line x1="48" y1="134" x2="336" y2="134"/>
        </g>
        <polyline points="${worldPts}" class="sc-line sc-line-accent"/>
        <polyline points="${vlaPts}" class="sc-line sc-line-cyan"/>
        <polyline points="${idmPts}" class="sc-line sc-line-ok"/>
        <g class="sc-axis">
          <text x="42" y="20" text-anchor="end">0.08</text>
          <text x="42" y="79" text-anchor="end">0.012</text>
          <text x="42" y="138" text-anchor="end">0.002</text>
          <text x="48" y="150">Ep 1</text>
          <text x="192" y="150" text-anchor="middle">Ep 15</text>
          <text x="336" y="150" text-anchor="end">Ep 30</text>
        </g>
      </svg>
    </div>`,
  };
}

export function renderDemoVisuals(caseId, lang, base) {
  const zh = lang === "zh";
  const cfg =
    caseId === "booster"
      ? {
          title: zh ? "Booster T2 3D 回放" : "Booster T2 3D Replay",
          sub: "31-DoF · 1000Hz",
          active: "SuperMimic",
          ghost: "PPO Iter1",
          charts: renderBoosterCharts(lang),
        }
      : caseId === "robotwin"
        ? {
            title: zh ? "RoboTwin 双臂 3D 回放" : "RoboTwin Bimanual 3D",
            sub: "SAPIEN 3 · 240Hz",
            active: "iter2 partner-aware",
            ghost: "iter1 collision",
            charts: renderRobotwinCharts(lang),
          }
        : {
            title: zh ? "YAM 6-DoF 3D 回放" : "YAM 6-DoF 3D Replay",
            sub: zh ? "视觉闭环" : "Visual closed-loop",
            active: "wam_w1_idm1 (D1)",
            ghost: "vla_v0 (D0)",
            charts: renderVlawamCharts(lang),
          };

  return `<div class="demo-visual-grid">
  <div class="demo-visual-col">
    ${renderTrajViewport({
      kind: caseId,
      title: cfg.title,
      sub: cfg.sub,
      activeLabel: cfg.active,
      ghostLabel: cfg.ghost,
      base,
      lang,
    })}
    ${cfg.charts.extraLeft}
  </div>
  <div class="demo-visual-col">
    ${cfg.charts.right}
  </div>
</div>`;
}

export function renderShowcaseVisual(shotKey, lang) {
  const zh = lang === "zh";

  if (shotKey === "composer-flowgraph") {
    return `<div class="ui-card" data-flow-mode-card data-mode="portals">
      <div class="ui-card-head">
        <span class="ui-card-title">03-vla-wam · FlowGraph</span>
        <div class="ui-toggle" role="group" aria-label="Routing mode">
          <button type="button" data-flow-mode="portals" aria-pressed="true">Portals</button>
          <button type="button" data-flow-mode="bus" aria-pressed="false">Bus</button>
        </div>
      </div>
      <div class="ui-flow-body">
        <div class="ui-flow-canvas">
          <div class="ui-flow-inner">
          <svg class="fg-edges fg-bus-lines" viewBox="0 0 100 222" preserveAspectRatio="none" aria-hidden="true">
            <path d="M29 112 H35 V48 H41" class="fg-edge fg-edge-cyan"/>
            <path d="M35 112 H41" class="fg-edge fg-edge-cyan"/>
            <path d="M35 112 V178 H41" class="fg-edge fg-edge-cyan"/>
            <path d="M68 48 H73 V112 H77.5" class="fg-edge"/>
            <path d="M68 112 H77.5" class="fg-edge"/>
            <path d="M68 178 H73 V112" class="fg-edge"/>
          </svg>
          <div class="ui-node ui-node-src">
            <small>host</small><b>mine_failures</b><span class="portal-tag">d1_cohort ⇢3</span>
          </div>
          <div class="ui-node ui-node-mid" style="top:16px">
            <small>1×GPU</small><b>train_vla</b><span class="portal-tag-in">⇠ d1_cohort</span>
          </div>
          <div class="ui-node ui-node-mid is-accent" style="top:82px">
            <small>1×GPU</small><b>train_world</b><span class="portal-tag-in">⇠ d1_cohort</span>
          </div>
          <div class="ui-node ui-node-mid" style="top:148px">
            <small>1×GPU</small><b>train_idm</b><span class="portal-tag-in">⇠ d1_cohort</span>
          </div>
          <div class="ui-node ui-node-dst is-ok">
            <small>ws</small><b>eval_loop</b>
          </div>
          </div>
        </div>
        <aside class="ui-inspector">
          <div class="insp-head"><b>d1_cohort</b><span>${esc(zh ? "数据集" : "dataset")}</span></div>
          <dl>
            <div><dt>${esc(zh ? "数据来源" : "Source")}</dt><dd>mine_failures</dd></div>
            <div><dt>${esc(zh ? "下游任务" : "Used by")}</dt><dd>vla · world · idm</dd></div>
            <div><dt>${esc(zh ? "样本规模" : "Episodes")}</dt><dd>${esc(zh ? "40 条恢复轨迹" : "40 recovery clips")}</dd></div>
            <div><dt>${esc(zh ? "当前状态" : "Status")}</dt><dd>${esc(zh ? "就绪可运行" : "Ready to run")}</dd></div>
          </dl>
        </aside>
      </div>
    </div>`;
  }

  if (shotKey === "studio-replay-eval") {
    const matrixRows = [
      ["untrained_step0", "0.0%", "0.508", "0.0%", "0.507", "0.0%", "0.507", false],
      ["iter1_naive_pd", "50.0%", "0.460", "25.0%", "0.447", "0.0%", "0.477", false],
      ["iter2_sim2real_pd", "31.3%", "0.443", "31.3%", "0.448", "37.5%", "0.448", false],
      ["supermimic_t2", "100.0%", "0.399", "100.0%", "0.397", "81.3%", "0.425", true],
    ];
    return `<div class="ui-card">
      <div class="ui-card-head">
        <div class="ui-tabs-inline">
          <span class="is-on">${esc(zh ? "多场景对比" : "Scenario Comparison")}</span>
          <span>${esc(zh ? "训练曲线" : "Training Curves")}</span>
          <span>${esc(zh ? "3D 回放" : "3D Replays")}</span>
        </div>
        <span class="ui-pill-ok">${esc(zh ? "锁定为基线" : "Save Baseline")}</span>
      </div>
      <div class="ui-prov-strip">
        <code>${esc(zh ? "Run #9 · supermimic_t2 · 已完成" : "Run #9 · supermimic_t2 · Completed")}</code>
        <span>${esc(zh ? "mocap_clips_v2 · 16 组配对场景" : "mocap_clips_v2 · 16 matched episodes")}</span>
      </div>
      <div class="ui-table-wrap">
        <table class="ui-table">
          <thead>
            <tr>
              <th>${esc(zh ? "策略版本" : "Policy")}</th>
              <th>${esc(zh ? "常规 0ms" : "Nominal 0ms")}</th>
              <th>15ms + T-N</th>
              <th>${esc(zh ? "20ms + 推扰" : "20ms + Push")}</th>
            </tr>
          </thead>
          <tbody>
            ${matrixRows
              .map(
                ([name, a, ra, b, rb, c, rc, win]) => `<tr class="${win ? "is-win" : ""}">
                  <td><code>${name}</code></td>
                  <td><b>${a}</b><small>RMSE ${ra}</small></td>
                  <td><b>${b}</b><small>RMSE ${rb}</small></td>
                  <td><b>${c}</b><small>RMSE ${rc}</small></td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="ui-compare-bar">
        <span><b>supermimic_t2</b> · 81.3%</span>
        <span class="ui-delta">${esc(zh ? "较上一版存活率提升 +43.8%（37.5%）" : "+43.8% survival vs. prior run (37.5%)")}</span>
      </div>
    </div>`;
  }

  if (shotKey === "compute-matrix") {
    const gpus = [
      ["GPU 0", "supermimic_bptt", 72, 96, "lease"],
      ["GPU 1", "supermimic_bptt", 72, 94, "lease"],
      ["GPU 2", zh ? "视觉评估服务" : "wam_eval_service", 34, 41, "svc"],
      ["GPU 3", zh ? "他人占用（自动避让）" : "Teammate job (skipped)", 88, 99, "foreign"],
      ["GPU 4", zh ? "空闲" : "Free", 1, 0, "free"],
      ["GPU 5", zh ? "空闲" : "Free", 1, 0, "free"],
      ["GPU 6", zh ? "空闲" : "Free", 1, 0, "free"],
      ["GPU 7", zh ? "空闲" : "Free", 1, 0, "free"],
    ];
    return `<div class="ui-card">
      <div class="ui-card-head">
        <span class="ui-card-title">/compute · ${esc(zh ? "已连接 GPU 资源池" : "Connected GPU Pool")}</span>
        <span class="ui-pill-ok"><i class="dot-ok"></i>2 / 2 ${esc(zh ? "在线" : "Online")}</span>
      </div>
      <div class="ui-mini-kpis">
        <div><span>${esc(zh ? "总卡数" : "Total GPUs")}</span><b>10</b></div>
        <div><span>${esc(zh ? "空闲可用" : "Available")}</span><b class="c-ok">6</b></div>
        <div><span>${esc(zh ? "我的任务" : "My Jobs")}</span><b class="c-accent">3</b></div>
        <div><span>${esc(zh ? "他人占用" : "In Use")}</span><b class="c-warn">1</b></div>
      </div>
      <div class="ui-host-box">
        <div class="ui-host-head">
          <b>b-a800-06-tunnel</b>
          <span class="ui-host-meta">8 × A800-80GB · 1.7 ms</span>
          <span class="ui-pill-ok">● ${esc(zh ? "就绪" : "Ready")}</span>
        </div>
        <div class="nvml-grid">
          ${gpus
            .map(
              ([id, job, vram, util, state]) => `<div class="nvml-cell is-${state}">
                <div class="nvml-top"><b>${id}</b><span>${util}%</span></div>
                <div class="nvml-bar"><i style="width:${vram}%"></i></div>
                <small>${esc(job)}</small>
              </div>`,
            )
            .join("")}
        </div>
      </div>
      <div class="ui-host-box ui-host-compact">
        <div class="ui-host-head">
          <b>rtx4090-lab-ws</b>
          <span class="ui-host-meta">2 × RTX 4090 · 4.2 ms</span>
          <span class="ui-pill-ok">● ${esc(zh ? "2 张空闲" : "2 Free")}</span>
        </div>
      </div>
    </div>`;
  }

  return `<div class="ui-card">
    <div class="ui-card-head">
      <span class="ui-card-title">${esc(zh ? "⌘J 实验助手" : "⌘J Experiment Assistant")}</span>
      <span class="ui-pill-accent">${esc(zh ? "本地免登录" : "No Login")}</span>
    </div>
    <div class="rg-body">
      <div class="rg-msg rg-user">${esc(zh ? "对比 01-booster-t2 最近两次评测，并在空闲 GPU 启动 SuperMimic 复测。" : "Compare the latest two 01-booster-t2 evals and re-run SuperMimic on a free GPU.")}</div>
      <div class="rg-tools">
        <span class="rg-tool">${esc(zh ? "✓ 已读取最近两次运行" : "✓ Checked latest 2 runs")}</span>
        <span class="rg-tool">${esc(zh ? "✓ 已对比各场景存活率" : "✓ Compared survival rates")}</span>
      </div>
      <div class="rg-msg rg-assistant">
        ${esc(zh ? "supermimic_t2 在 20ms+推扰下达 81.3%，较上一版提升 +43.8%。已在 b-a800-06 找到空闲显卡，确认后立即启动复测：" : "supermimic_t2 holds 81.3% under 20ms+push (+43.8% vs. prior run). Found a free GPU on b-a800-06 — confirm to start:")}
      </div>
      <div class="rg-action">
        <div>
          <b>Launch Eval · sim2real_judge</b>
          <small>${esc(zh ? "b-a800-06 · 申请 1 张空闲 GPU · 16 组测试回合" : "b-a800-06 · 1 available GPU · 16 test episodes")}</small>
        </div>
        <span class="rg-confirm">${esc(zh ? "确认启动" : "Confirm Run")}</span>
      </div>
    </div>
    <div class="rg-foot">
      <span>${esc(zh ? "⌘J 网页助手" : "⌘J Web Assistant")}</span>
      <span>molt CLI</span>
      <span>Cursor / Claude Code / Codex</span>
    </div>
  </div>`;
}
