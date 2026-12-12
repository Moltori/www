## 1. 引言

《[YAM 机械臂方块入盒：从公开来源重建》](/research/yam-block-into-bin) 说明：从公开脚本可以重建 IK 教师，并在四个匹配起点上蒸馏出一个行为接近的克隆。那篇笔记停在离线拟合与一次评估运行，没有把工作台里的**循环**、**训练任务**与**在线驱动**连成一条可审计的链。本文在 yam 项目上补齐这一步：教师 → `bin-imitation` 训练 → 留出种子上的匹配起点评测 → 学生在共享仿真世界中驱动机械臂。核心问题是：只看复位时一帧顶视相机（`front_cam`）的学生，能否在未参与训练的方块与盒子布置上达到 IK 教师？

循环 `loop-f9207a815c8b` 已总结，结论为**有提升**。下文数字均来自 http://127.0.0.1:8770 上可打开的记录。

## 2. 背景与循环

**任务与判据** 与方块入盒笔记相同：保存场景 `scene-20261128T164237019984Z`，成功判据在 152 个控制步内要求抬升、入盒、静置与释放。教师为内置 `worker:bin-cuda`（IK 阶段表 + 学习的 IK 映射）。

**循环问题。** 学生仅在一次复位时读取俯视图像，用颜色分割得到方块与盒子的平面坐标，再按控制步索引输出全部七个驱动目标（含夹爪）；没有 IK、没有阶段脚本。

```figure
{
  "kind": "image",
  "src": "images/loop-page.webp",
  "caption": {
    "en": "Loop #1 on project yam: question, linked revision, teacher, training job, evaluation run and conclusion.",
    "zh": "yam 项目循环 #1：问题、场景修订、教师、训练任务、评估运行与结论。"
  }
}
```

## 3. 训练（bin-imitation）

训练任务 `2179b929aad14357a3442ff732af5130` 使用训练器 `bin-imitation`：在网关上用 OSMesa 渲染，对 176 个随机布置（方块 ±3.6 cm、盒子 ±1.8 cm）回放教师，保留全部通过判据的回合。教师 **176/176** 成功，共 **26 752** 个控制步用于岭回归（λ=0.03，40 个随机 tanh 特征）；导出前在 20 个新采样的 CPU 回合上检验，**20/20** 通过。产物为学生策略 `project:91c8b5d5ac12a21322186aec78b312e8`（接口 `yam.top.bin.v1`，种类 `bin-student`，父策略 `worker:bin-cuda`），并上传至 A800 仿真 worker。

```figure
{
  "kind": "table",
  "src": "figures/training-metrics.json",
  "caption": {
    "en": "Training job metrics read from job 2179b929aad14357a3442ff732af5130.",
    "zh": "训练任务 2179b929aad14357a3442ff732af5130 的指标。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/train-job.webp",
  "caption": {
    "en": "Training job page: progress message Teacher 176/176 · student 20/20 held-out passes.",
    "zh": "训练任务页：进度信息 Teacher 176/176 · student 20/20 held-out passes。"
  }
}
```

## 4. 评估协议

评估运行 `4c30562f90ab4db6a95f55de501159d8` 使用 `compare_policies`：学生对学生父策略 IK 教师，同一修订，种子 **201–208**（均未参与训练），时长 **152** 步，容差 **4**。每个种子下两策略初始观测哈希相同，为匹配起点试验。

## 5. 结果

学生与教师均为 **8/8** 通过。学生在每个种子上于第 **138** 步首次满足判据；教师在 **138–141** 步之间。学生到盒中心的最终距离均值 **0.63 cm**（各次 0.55–0.77 cm），教师均值 **0.77 cm**（0.65–0.88 cm）。八次试验全部以方块抬升、入盒、静置并释放结束。

```figure
{
  "kind": "table",
  "src": "figures/seeds-results.json",
  "caption": {
    "en": "Matched-start evaluation on seeds 201–208. Each cell: outcome, final distance to bin centre, first success tick.",
    "zh": "种子 201–208 匹配起点评测。每格：结果、到盒中心最终距离、首次成功步。"
  }
}
```

```figure
{
  "kind": "line",
  "src": "figures/lift-curve.json",
  "caption": {
    "en": "Block centre height per tick on seed 201 (student trial 0 vs teacher trial 1).",
    "zh": "种子 201 方块中心高度（学生 trial 0、教师 trial 1）。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/eval-table.webp",
  "caption": {
    "en": "Evaluation run summary table on the workbench.",
    "zh": "工作台评估运行汇总表。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/eval-replay.webp",
  "caption": {
    "en": "Evaluation replay (A800 recorded frames) for seed 201 — not the live drive.",
    "zh": "评估回放（A800 录制帧），种子 201 — 非在线驱动。"
  }
}
```

```figure
{
  "kind": "runs",
  "src": "figures/runs.json",
  "caption": {
    "en": "Ledger records for this note.",
    "zh": "本文引用的账本记录。"
  }
}
```

## 6. 在线驱动

在共享世界上打开同一场景修订，于场景页**策略**面板挂载学生（`方块入盒学生 · 176 次示教 · student`），打开起始场景，预览输入，驱动约 152 步后暂停并卸载。下图是挂载学生后的实时视口（MuJoCo Studio 默认视角）与策略面板；整个抓放过程用学生自己的顶视相机画面展示（同一学生在 A800 世界中的评估录制帧）。

```figure
{
  "kind": "image",
  "src": "images/drive-start.webp",
  "caption": {
    "en": "Live world after opening the starting scene: block on the table.",
    "zh": "打开起始场景后的实时世界：方块在桌面上。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/student-run-a800.webp",
  "caption": {
    "en": "What the student does, seen through its own overhead policy camera on the A800 (evaluation trial, seed 201): reach (tick 40), lift the block 12 cm (tick 80), set it in the bin 0.5 cm from the centre (tick 152). Frames recorded by the evaluation run 4c30562f.",
    "zh": "学生策略的动作，取自它自己的顶视策略相机（A800 评估录制帧，seed 201）：第 40 步伸向方块，第 80 步抬起 12 cm，第 152 步放入盒中、距中心 0.5 cm。帧来自评估运行 4c30562f。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/drive-policy-panel.webp",
  "caption": {
    "en": "Policy tab: attached student, preview and playback after the drive.",
    "zh": "策略面板：已挂载学生，驱动后的预览与回放。"
  }
}
```

## 7. 讨论

**说明了什么。** 工作台可以在单项目内把操作任务从循环问题一直推到有账本证据的评测与在线驱动。学生在留出种子上与教师同为 8/8，且首次成功步不晚于教师，说明在当前训练分布外的轻微布置上蒸馏成功。

**没有说明什么。** 学生仍在时间上是开环的（仅复位看图）；评估布置仍在教师随机化范围内；一切在仿真中。循环结论建议加大扰动或减少示教以探边界。

## 8. 可复现性

见文末 **用助手复现** 面板：在新项目里重复 `bin-imitation` 训练、种子 201–208 对比与场景驱动。（在 2026-11-29 原始 v1 共享世界记录中，对同一共享世界的并发操作通过 `flock /tmp/moltori-world.lock` 串行化。）

**用助手复现（2026-11-29）。** 助手按上面的提示把 YAM 修订复制进新项目、开循环、用 bin-imitation 训练学生（教师 176/176，留出 20/20，学生检查点与本文的 91c8b5d5… 逐字节相同），并在种子 201–208、152 步下与教师对比：学生与教师都是 8/8，与评估 4c30562f 逐次一致。核对后删除了该项目。

## 9. 参考文献

[1] Moltori 研究笔记《YAM 机械臂方块入盒：从公开来源重建》与项目 yam 上的运行 `317a5b731cc04dc98d11db4e552712b3`。  
[2] Moltori 操作目录 `docs/catalog.md`（`start_loop`、`start_training`、`compare_policies`、`attach_binding`）。  
[3] I2RT YAM 与 mjlab 资产，同方块入盒笔记。