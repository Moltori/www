## 1. Introduction

The note [Block into Bin on the YAM Arm, Rebuilt from Public Sources](/research/yam-block-into-bin) showed that an IK teacher assembled from public scripts places reliably, and that a clone distilled from its rollouts matches on four matched starts. That note stopped at offline fitting and one evaluation run; it did not chain the workbench **loop**, **training job** and **live drive** into one auditable path. Here, on project `yam`, we complete the chain: teacher → `bin-imitation` training → matched-start evaluation on held-out seeds → the student driving the arm in the shared simulation world. The question: can a student that sees only one overhead frame at reset (`front_cam`) match the IK teacher on block and bin placements it did not train on?

Loop `loop-f9207a815c8b` is concluded with outcome **improved**. Every number below is read from records you can open on http://127.0.0.1:8770.

## 2. Background and loop

**Task and gate** match the block-into-bin note: saved scene `scene-20261128T164237019984Z`; success within 152 control ticks requires lift, containment, settle and release. The teacher is the built-in `worker:bin-cuda` (IK phase schedule plus a learned IK map).

**Loop question.** The student reads the overhead image once at reset, segments colour for the block and bin positions, and outputs all seven drive targets including the gripper indexed by control tick; no IK and no phase script.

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

## 3. Training (bin-imitation)

Job `2179b929aad14357a3442ff732af5130` uses trainer `bin-imitation`: OSMesa rendering on the gateway rolls out the teacher on 176 randomised placements (block ±3.6 cm, bin ±1.8 cm) and keeps every episode that passes the gate. The teacher succeeds **176/176**, for **26 752** control ticks in a ridge fit (λ = 0.03, 40 random tanh features); before export, **20/20** freshly sampled CPU episodes pass a held-out check. The product is student policy `project:91c8b5d5ac12a21322186aec78b312e8` (interface `yam.top.bin.v1`, kind `bin-student`, parent `worker:bin-cuda`), uploaded to the A800 simulation worker.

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

## 4. Evaluation protocol

Run `4c30562f90ab4db6a95f55de501159d8` uses `compare_policies`: student against its parent IK teacher, same revision, seeds **201–208** (none used in training), horizon **152** ticks, tolerance **4**. Initial observation hashes match per seed.

## 5. Results

Student and teacher each pass **8/8**. The student meets the gate at tick **138** on every seed; the teacher between **138** and **141**. Mean final distance from the block to the bin centre is **0.63 cm** for the student (0.55–0.77 cm per trial) and **0.77 cm** for the teacher (0.65–0.88 cm). Every trial ends with the block lifted, inside the bin, settled and released.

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

## 6. Live drive

We open the same scene revision on the shared world, attach the student on the Scene **Policy** tab (`方块入盒学生 · 176 次示教 · student`), open its starting scene, preview inputs, drive for about 152 ticks, then pause and detach. Below: the live viewport with the student attached (MuJoCo Studio's default view) and the policy panel; the pick-and-place itself is shown through the student's own overhead camera (frames the A800 recorded for the same student in its evaluation).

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
    "zh": "策略面板：已挂载学生，预览与回放。"
  }
}
```

## 7. Discussion

**What this shows.** The workbench can carry a manipulation loop from question to evaluated policy with ledger evidence and a live drive. The student matches the teacher at 8/8 on held-out seeds with the same first-success tick on every seed, so distillation holds slightly outside the training index range used here.

**What it does not show.** The student is still open-loop in time after the single reset image; evaluation placements remain inside the teacher’s randomisation envelope; everything is simulated. The loop conclusion proposes wider perturbations or fewer demonstrations to find the boundary.

## 8. Reproducibility

Use **Reproduce with the assistant** at the end of this page: repeat `bin-imitation`, comparison on seeds 201–208 and a scene drive in a new project. (In the original 2026-11-29 v1 shared-world setup, concurrent operations on the shared world ran serially under `flock /tmp/moltori-world.lock`.)

**Reproduced by the assistant (2026-11-29).** Following the prompt above, the assistant copied YAM's revision into a new project, opened a loop, trained the student with bin-imitation (teacher 176/176, held-out 20/20; the student checkpoint is byte-identical to 91c8b5d5… here) and compared it with the teacher on seeds 201–208 for 152 ticks: student and teacher both 8/8, trial for trial as in evaluation 4c30562f. The project was deleted after the check.

## 9. References

[1] Moltori research note “Block into Bin on the YAM Arm, Rebuilt from Public Sources” and run `317a5b731cc04dc98d11db4e552712b3` on yam.  
[2] Moltori operation catalog `docs/catalog.md` (`start_loop`, `start_training`, `compare_policies`, `attach_binding`).  
[3] I2RT YAM and mjlab assets, as in the block-into-bin note.