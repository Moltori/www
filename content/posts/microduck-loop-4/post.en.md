## 1. Introduction

The [Microduck locomotion](http://127.0.0.1:8770/research/microduck-locomotion) note established a 1 600-update parent (`5b70b1ff…`) that can start walking after a stand phase in CPU playback. Loop #4 (`loop-1495f64d959b`) tests whether, within the same recipe and a 2 700 s budget, 600 more updates with seed 31 would close the forward gap to Pollen's reference actor. Playback regressed: forward tracking slowed and yaw drift worsened. The loop was concluded as regressed.

## 2. Background

The parent comes from job `c1c3e8e696ec44f89232406fd1c900a2`: 1 000 updates resumed from the 600-update child, 1 600 cumulative, seed 21. In run `85ba52f4bae24e34b28457a0ea68bc22` against Pollen's published actor, its walk-phase mean forward speed is about 0.091 m/s with near-neutral yaw, no falls on four seeds, and still zero passes under the descriptor's strict thresholds. Loop #4 keeps the velocity PPO recipe (clip 0.2, entropy 0.01, 15% turn commands) and changes only the resume seed and additional update count.

## 3. Methods

All operations use project `microduck` and task `microduck-flat`; numbers are read from records on [localhost:8770](http://127.0.0.1:8770). Training and native evaluation use the A800 mjlab runtime; playback for walking judgement uses the same BAM-servo CPU loop as before hardware deploy. The loop conclusion follows paired playback after training and evaluation.

## 4. Training setup

Job `4d7c9c61279d4d7a822ab4a9b91e6e36` started 2026-11-29 11:28:56 UTC and finished 11:44:15 UTC, about 15 minutes wall time. Five hundred twelve parallel environments ran 600 new updates for 2 200 cumulative and 7 372 800 transitions. The exported ONNX SHA-256 is `bf7a4843…`.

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

Mean episode reward during the resume (Figure 1) ends near 74.7 in 25-update windows, without collapse but without a clear gain over the parent. Native forward at 0.30 m/s reads 0.103 m/s after training (0.139 m/s for the parent at 1 600 cumulative), while playback forward drops from 0.091 to 0.076 m/s—again, native metrics do not predict playback.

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

## 5. Playback results

Run `92aaab128f7c439a9807e48937f442c4` pairs the new actor with the parent on seeds 1–4. Each phase reports phase-mean measured body velocities (vx, vy, yaw rate wz). Figure 2 averages the four seeds; the Pollen reference row uses the published actor from run `85ba52f4`.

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

Pollen reference walk vx ≈ 0.112 m/s, wz ≈ −0.05 rad/s. Parent (1 600) vx ≈ 0.091 m/s, walk wz ≈ −0.10 rad/s, stop wz ≈ −0.04 rad/s. Child (2 200) vx ≈ 0.076 m/s, walk wz ≈ **+0.20 rad/s**, stop wz ≈ **+0.29 rad/s**. No falls on any seed; 0/8 trials pass the descriptor.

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

## 6. Scene walking view

Driving policies in the Scene walking view at the 0.30 m/s forward preset matches the table. Child-2200 (name ending in seed 31) advances slowly while yawing right; parent-1600 (seed 21) is slightly faster with more neutral yaw. Figures 3–5 show start, mid and contrast frames during ~20 s of playback.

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

## 7. Discussion

More updates raised the native forward readout but hurt both line speed and yaw holding in paired playback against the parent. That matches the main locomotion note: training reward and playback can disagree on whether more updates help, and yaw does not fix itself by lengthening velocity PPO alone. The loop conclusion keeps the 1 600-update parent as the baseline; the next iteration should try higher `turn_fraction`, yaw rewards from the Turn tracking recipe, or a fresh seed from the 1 600 checkpoint—not more updates on seed 31.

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

## 8. Reproducibility

The operation record below matches the "Reproduce with the assistant" panel; the assistant asks approval on each write. This write-up created no new records.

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

### 8.1 Reproduction by the assistant (2026-11-29)

We gave the assistant this note's reproduce prompt unchanged. It opened loop #5 in microduck (loop-73671931a21d), resumed the same parent job c1c3e8e6 with the same recipe and seed 31 for 600 updates (job 545973f3), and played the child against the parent on the same seeds 1–4 (evaluation 2e4090c8). The parent's playback numbers match this note exactly; the new child does not (actor 53bd39ec…, not bf7a4843…): it walks faster than the parent (vx 0.114 m/s), barely turns (yaw −0.08 rad/s against a 0.6 command), drifts the other way when told to stop (−0.14 rad/s), and never falls.

The "regressed" conclusion therefore does not reproduce. The difference comes from PPO training on the GPU: the same inputs do not give a bit-identical policy. The numbers in this note can be checked, but one continuation run describes that run only; whether 600 more updates help needs several training runs compared together (repeats of the seed and new seeds). Loop #5 is concluded as inconclusive.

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

## 9. References

[1] Moltori. *Microduck Locomotion* research note. http://127.0.0.1:8770/research/microduck-locomotion  
[2] Pollen Robotics. *microduck_rl*. https://github.com/pollen-robotics/microduck_rl  
[3] Pollen Robotics. *microduck-policies* / `alpha_walking.onnx`. https://huggingface.co/pollen-robotics/microduck-policies