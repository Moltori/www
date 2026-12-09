## 1. 引言

[Microduck 行走](http://127.0.0.1:8770/research/microduck-locomotion) 研究笔记在单卡 A800 上已训练出能在 CPU 回放中由站起步的 1600 次更新父策略（`5b70b1ff…`）。循环 #4（`loop-1495f64d959b`）检验一个直接推论：在同一配方与 2 700 s 预算内再续训 600 次、换种子 31，能否在回放中缩小与 Pollen 参考策略的前进差距。结论是否定的——回放前进变慢且偏航漂移加重，循环标记为退步。

## 2. 背景

父策略来自作业 `c1c3e8e696ec44f89232406fd1c900a2`：在 600 次更新子策略上续训 1000 次，累计 1600 次、种子 21。其对 Pollen 已发布策略的回放评估（运行 `85ba52f4bae24e34b28457a0ea68bc22`）中，行走阶段平均前进速度约为 0.091 m/s，偏航接近零，四个种子均未摔倒，但仍未通过描述符的严格阈值。循环 #4 保持 velocity PPO 配方（裁剪 0.2、熵 0.01、15% 转向指令份额），只改变续训种子与新增更新次数。

## 3. 方法

操作均在项目 `microduck`、任务 `microduck-flat` 上完成，数据来自 [localhost:8770](http://127.0.0.1:8770) 的运行记录。训练与原生评估在 A800 mjlab 运行时；判定行走的回放使用与真机部署前相同的 BAM 舵机 CPU 循环。循环在训练与评估结束后由操作者根据回放对比写下结论。

## 4. 训练设置

作业 `4d7c9c61279d4d7a822ab4a9b91e6e36` 于 2026-11-29 11:28:56 UTC 启动，11:44:15 UTC 完成，墙钟约 15 分钟。512 个并行环境各完成 600 次新更新，累计 2 200 次，共 7 372 800 次转移。导出的 ONNX 策略 SHA-256 为 `bf7a4843…`。

```figure
{
  "kind": "table",
  "src": "figures/job-setup.json",
  "caption": {
    "en": "Loop #4 training job on one A800.",
    "zh": "循环 #4 的单卡 A800 训练作业。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/train-job.webp",
  "caption": {
    "en": "Training job page for 4d7c9c61 on localhost:8770.",
    "zh": "localhost:8770 上作业 4d7c9c61 的训练页面。"
  }
}
```

续训阶段的平均回合奖励（图 1）在 25 次更新窗口内末次记录为 74.7，曲线无断裂，但末段未明显高于父作业收束时的水平。原生评估在 0.30 m/s 前进指令下测得 0.103 m/s（父作业在 1600 次累计时的同类读数为 0.139 m/s），而回放前进却从 0.091 降至 0.076 m/s，再次说明原生指标不能推断回放表现。

```figure
{
  "kind": "line",
  "src": "figures/reward-resume.json",
  "caption": {
    "en": "Mean episode reward during the +600-update resume (cumulative updates 1601–2200).",
    "zh": "续训 +600 次期间的平均回合奖励（累计更新 1601–2200）。"
  }
}
```

```figure
{
  "kind": "table",
  "src": "figures/native-trials.json",
  "caption": {
    "en": "Native mjlab evaluation after loop #4 training (seed 0, independent resets).",
    "zh": "循环 #4 训练后的原生 mjlab 评估（种子 0，各用例独立复位）。"
  }
}
```

## 5. 回放结果

评估运行 `92aaab128f7c439a9807e48937f442c4` 在种子 1–4 上将新策略与父策略配对。各阶段报告机体坐标系下平均测得速度（vx、vy、偏航角速度 wz）。图 2 汇总四个种子的均值；Pollen 参考行取自运行 `85ba52f4` 中已发布策略的同款统计。

```figure
{
  "kind": "table",
  "src": "figures/playback-phase-means.json",
  "caption": {
    "en": "Playback phase means (vx / vy / wz) averaged over seeds 1–4.",
    "zh": "回放各阶段平均测得速度（vx / vy / wz），种子 1–4 平均。"
  }
}
```

```figure
{
  "kind": "bar",
  "src": "figures/walk-compare-bar.json",
  "caption": {
    "en": "Walk-phase tracking: forward speed fell below the parent; yaw drift turned strongly positive on the new actor.",
    "zh": "行走阶段：新策略前进速度低于父策略，偏航漂移转为明显正值。"
  }
}
```

主要数字如下。Pollen 参考行走 vx ≈ 0.112 m/s，wz ≈ −0.05 rad/s。父策略（1600 次）vx ≈ 0.091 m/s，行走 wz ≈ −0.10 rad/s，停止阶段 wz ≈ −0.04 rad/s。新策略（2200 次）vx ≈ 0.076 m/s，行走 wz ≈ **+0.20 rad/s**，停止 wz ≈ **+0.29 rad/s**。四个种子均未摔倒；八个试验均未通过描述符阈值（0/8）。

```figure
{
  "kind": "image",
  "src": "images/eval-run.webp",
  "caption": {
    "en": "Evaluation run 92aaab12 in the product: commanded vs measured velocity per phase for the 2200-update child and the 1600-update parent (mean over seeds 1–4), then each trial.",
    "zh": "产品中的评估运行 92aaab12：2200 次更新的子策略与 1600 次的父策略在各阶段的指令与实测速度（种子 1–4 取均值），下方为逐次试验。"
  }
}
```

## 6. 场景行走观感

在场景页行走视图中，以 0.30 m/s 前进预设驱动策略，与回放表格相互印证。2200 次子策略（名称以 seed 31 结尾）迈步时机体缓慢前移且持续右转；1600 次父策略（seed 21）前进稍快、偏航更接近中性。图 3–5 为同一回放约 20 s 内的起、中、末帧。

```figure
{
  "kind": "image",
  "src": "images/child-2200-walk-start.webp",
  "caption": {
    "en": "Child-2200 walking view at playback start (0.30 m/s forward).",
    "zh": "2200 次子策略行走视图·播放开始（前进 0.30 m/s）。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/child-2200-walk-mid.webp",
  "caption": {
    "en": "Child-2200 walking view mid-playback.",
    "zh": "2200 次子策略行走视图·播放中段。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/parent-1600-walk-mid.webp",
  "caption": {
    "en": "Parent-1600 walking view mid-playback for contrast.",
    "zh": "1600 次父策略行走视图·播放中段（对照）。"
  }
}
```

## 7. 讨论

续训提高了原生前进读数，却在与父策略配对的回放中同时损害线速度与偏航抑制。这与主研究笔记中的发现一致：训练奖励与回放指标可对更新次数作出相反响应，且偏航问题不会因单纯加长 velocity PPO 而消失。循环结论建议保留 1600 次父策略作为基线，下一轮尝试提高 `turn_fraction` 或启用 Turn tracking 配方中的偏航奖励，或从 1600 次检查点换种子重训，而不是在 seed 31 上继续堆叠更新。

```figure
{
  "kind": "image",
  "src": "images/loop-page.webp",
  "caption": {
    "en": "Concluded loop #4 on localhost:8770 (outcome regressed).",
    "zh": "localhost:8770 上已结束的循环 #4（结论：退步）。"
  }
}
```

## 8. 可复现性

下文操作记录与页面「用助手复现」按钮中的步骤一致；助手按提示依次请求写入批准。未创建新记录。

```figure
{
  "kind": "runs",
  "src": "figures/runs.json",
  "caption": {
    "en": "Playback runs cited in this note.",
    "zh": "本文引用的回放运行。"
  }
}
```

### 8.1 用助手复现的结果（2026-11-29）

我们把本文的「用助手复现」提示原样交给助手，它在 microduck 中开了循环 #5（loop-73671931a21d），以同一父作业 c1c3e8e6、同一配方、种子 31 再训 600 次（作业 545973f3），并在同样的种子 1–4 上与父策略回放对比（评估 2e4090c8）。父策略的回放数字与本文完全一致；新的子策略却不同（actor 53bd39ec…，而非 bf7a4843…）：行走 vx 0.114 m/s，高于父策略；转向阶段几乎不转（偏航 −0.08 rad/s，指令 0.6）；停止时向另一侧漂移（−0.14 rad/s）；无摔倒。

所以「退步」这一结论没有复现。差异来自 GPU 上的 PPO 训练本身：同样的输入并不会得到逐位相同的策略。本文的数字本身可以核对，但单次续训只能说明这一次训练的结果，不能据此判断再训 600 次是好是坏；要下结论需要多个训练运行（同种子重复与换种子）一起比较。循环 #5 的结论记为「不确定」。

```figure
{
  "kind": "table",
  "src": "figures/rerun-compare.json",
  "caption": {
    "en": "Paired playback means (vx m/s / yaw rad/s): the parent, loop #4's child, and the child of the assistant's rerun with the same inputs.",
    "zh": "配对回放均值（vx m/s / 偏航 rad/s）：父策略、循环 #4 的子策略，以及助手用同样输入复现训练得到的子策略。"
  }
}
```

## 9. 参考文献

[1] Moltori. *Microduck Locomotion* 研究笔记. http://127.0.0.1:8770/research/microduck-locomotion  
[2] Pollen Robotics. *microduck_rl*. https://github.com/pollen-robotics/microduck_rl  
[3] Pollen Robotics. *microduck-policies* / `alpha_walking.onnx`. https://huggingface.co/pollen-robotics/microduck-policies