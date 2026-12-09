## 1. Introduction

A workbench for physical AI earns trust when a stranger can rebuild its results. Our first probe, CartPole, tested whether a balance controller survives the move from a laptop to a GPU world [5]. That task has no contact, no object and no notion of completion beyond staying upright. Manipulation is the natural second probe: a gripper must make and break contact, a free body must travel to a new place, and success can only be judged after the controller lets go.

This note reports a single-arm pick-and-place task on the YAM arm: pick up a blue block and place it in a red bin. It also reports something less glamorous that we consider the main claim. The archive from the first build of this use case was lost in a bare-metal redeploy. On 2026-11-28 every policy in the note was regenerated from checked-in scripts and public assets on a Compute Daemon (GPU Host) A800 VM, in under three minutes of compute, and the regenerated checkpoints were evaluated on the live workbench at http://127.0.0.1:8770 (Compute Daemon (GPU Host) sign-in) [3]. The SHA-256 digests the evaluation run records match the files in the repository. Everything below can therefore be rebuilt from public sources, and every number can be opened on localhost:8770.

We study three controllers: an inverse-kinematics (IK) teacher, a learned clone distilled from the teacher's successful episodes, and a visual reach policy that belongs to a separate, simpler family. The teacher and the clone both place the block on all four matched starting states. We are careful in Section 6 about what that agreement does and does not establish.

## 2. Scene and task

**Robot.** The arm is the stock I2RT YAM as packaged in the mjlab asset zoo, with its articulation, gripper coupling, home pose and position actuators unchanged [1][2][7]. The I2RT model is distributed under the MIT licence; the licence travels inside every saved scene bundle. Physics runs at 2 ms per step in mjlab 1.6.1 on MuJoCo Warp; one control tick applies 25 physics steps, giving 20 Hz control.

**Authored scene.** A short script edits the stock model rather than replacing it. It places a 4.6 × 3.0 × 3.6 cm block (35 g, friction 1.4) at (0.32, −0.105) m, adds a walled bin with a 12.6 × 11.4 cm footprint centred at (0.32, 0.095) m, parks the arm clear of the block, points an overhead camera straight down from 0.72 m, and raises the servo gains for contact work (stiffness 120, 180, 150, 45, 35, 24 for the six joints and 1 100 for the finger slide). The saved revision used here is `scene-20261128T164237019984Z`, model digest `043a0587…`.

**Task gate.** Success is judged from the free block alone, never from the arm. The gate below is evaluated every tick; a trial passes at the first tick where all conditions have held for the dwell window.

```figure
{
  "kind": "image",
  "src": "images/scene-bin.webp",
  "caption": {
    "en": "YAM block-into-bin scene on the live workbench (revision scene-20261128T164237019984Z).",
    "zh": "工作台上 YAM 方块入盒场景（修订 scene-20261128T164237019984Z）。"
  }
}
```

```figure
{
  "kind": "table",
  "src": "figures/gate-criteria.json",
  "caption": {
    "en": "Lab success gate for block-into-bin. The lift is a one-time event; containment, rest and release must then hold together for six consecutive ticks.",
    "zh": "方块入盒任务的 Lab 成功判据。抬升只需发生一次；之后入盒、静置与释放须同时连续保持 6 个控制步。"
  }
}
```

The lift requirement rules out pushing the block across the table; the release and rest requirements rule out a policy that carries the block into the bin footprint and holds it there.

## 3. Controllers

**IK teacher.** The teacher is a phase-scripted controller with a learned inverse-kinematics map. Eight timed phases (approach, descend, grasp, lift, carry, lower, release, retreat) each specify a Cartesian goal above either the block or the bin and a gripper command. To turn a goal into joint targets, `fit_bin.py` solves damped least-squares IK for a top-down grasp at 2 600 sampled points in the workspace, keeps the 2 502 solutions that converge within 1.5 mm and 0.012 rad, and adds gravity compensation to each. A layer of 96 fixed random tanh features with a ridge readout is fitted to 2 144 of them; on the 358 held-out solutions the joint RMSE is 5.2 × 10⁻⁴ rad. At run time the teacher locates both objects by colour segmentation of the 192 × 144 overhead image, back-projected through the camera model, and rate-limits each joint step.

**Learned student.** The repository script `clone_bin.py` and the workbench trainer `bin-imitation` run the same recipe: roll the teacher on 176 randomised placements (block up to ±3.6 cm, bin up to ±1.8 cm) in CPU MuJoCo / OSMesa and keep every episode that passes the gate—176 of 176, 26 752 control ticks. The student sees only the four reset coordinates from the overhead image and the episode tick, maps them through 40 random tanh features with ridge readout to all seven drive targets including the gripper, with no phase table or IK in its commands. Export requires at least 16/20 held-out CPU episodes; this offline fit passed 20/20. The full loop on yam is in [YAM bin imitation loop](/research/yam-bin-imitation). In evaluation both policies run in Torch on the A800 that hosts the physics.

**Visual reach.** `fit_yam.py` fits a separate family on the default tabletop: a cubic regression from the blue cube's image centroid to gravity-compensated joint targets 10 cm above it, learned from 460 rendered IK demonstrations, with per-joint RMSE between about 5 × 10⁻³ and 1.6 × 10⁻² rad. It reaches; it does not grasp. It is served as an HTTP endpoint with schema `yam.front.reach.v1`, the contract a user's own controller would implement.

```figure
{
  "kind": "table",
  "src": "figures/controllers.json",
  "caption": {
    "en": "The three controllers: what each observes, what it commands, and the data it was fitted to.",
    "zh": "三个控制器的输入、输出与训练数据。"
  }
}
```

## 4. Evaluation protocol

We compare the teacher and the clone with `compare_policies` on seeds 101–104 [4]. For each seed the Lab resets an independent world, displaces the block's starting position by a seeded amount, and starts both controllers from the same state. The trace records the hash of the initial observation; for every seed the teacher's and the clone's hashes are identical, so the two trials are matched. At these seeds the block starts between 18.4 and 22.8 cm from the bin centre (nominally 20 cm). Each controller runs for 152 ticks (7.6 s), the length of the teacher's phase schedule.

One protocol error is worth recording. Our first run (`a537edf2…`) omitted the horizon and inherited the evaluation default of 20 ticks. Both controllers were still in the approach phase when the episode ended, the block had not moved, and all eight trials were scored as misses. The run stays on the ledger: it shows that the gate does not reward an unfinished episode, and that the horizon belongs in the task definition rather than in the caller's memory.

## 5. Results

With the 152-tick horizon (run `317a5b73…`), the teacher and the clone each pass 4/4. Every one of the eight trials ends with the block lifted, inside the bin, settled and released.

```figure
{
  "kind": "image",
  "src": "images/eval-152-run.webp",
  "caption": {
    "en": "Evaluation run 317a5b731cc04dc98d11db4e552712b3 on the workbench (152 ticks, seeds 101–104).",
    "zh": "工作台评估运行 317a5b731cc04dc98d11db4e552712b3（152 步，种子 101–104）。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/eval-replay-101.webp",
  "caption": {
    "en": "Trial replay for seed 101: matched-start trace on the A800.",
    "zh": "种子 101 试验回放：A800 上匹配起点轨迹。"
  }
}
```

```figure
{
  "kind": "table",
  "src": "figures/seeds-results.json",
  "caption": {
    "en": "Matched-start placement on A800. Each cell: outcome, final distance from block to bin centre, first tick at which the gate is met. The 20-tick rows are the same pair under the default horizon.",
    "zh": "A800 上匹配起点的放置结果。每格依次为：结果、方块到盒中心的最终距离、首次满足判据的控制步。20 步两行为同一对策略在默认时长下的结果。"
  }
}
```

The clone finishes slightly closer to the bin centre (0.57–0.77 cm against 0.71–0.84 cm) and meets the gate at tick 138 on every seed; the teacher meets it at tick 138, 145, 138 and 143. Four seeds cannot separate these numbers from noise, and we do not read them as the clone outperforming its teacher.

The per-tick trace makes the manipulation sequence visible. For seed 101 the block rests at 1.8 cm, is lifted past the 7.5 cm threshold at tick 62, peaks at about 13 cm during the carry, enters the bin footprint at tick 84, is lowered and released around tick 132, and comes to rest on the bin floor at 2.4 cm. The teacher and clone curves are nearly indistinguishable.

```figure
{
  "kind": "line",
  "src": "figures/lift-curve.json",
  "caption": {
    "en": "Block centre height per control tick, seed 101, from the Lab trace. The flat line is the 7.5 cm lift threshold.",
    "zh": "种子 101 中方块中心高度随控制步的变化（取自 Lab 轨迹）。水平线为 7.5 cm 抬升阈值。"
  }
}
```

Each trial makes 76 inference calls of two actions, and the trace records a median of about 105 ms per call. The physics and both policies report the same device, an NVIDIA A800-SXM4-40GB.

```figure
{
  "kind": "runs",
  "src": "figures/runs.json",
  "caption": {
    "en": "Lab runs cited in this note, linked to the workbench.",
    "zh": "本文引用的 Lab 运行，链接至工作台。"
  }
}
```

## 6. Discussion

**What the result shows.** A teacher assembled from public assets and a few hundred lines of script places the block reliably in GPU physics, and a clone fitted only to that teacher's rollouts reproduces it on matched starts it did not see, with the gripper learned rather than scripted. Combined with Section 1, this is the property we set out to test: the use case can be rebuilt end to end from public sources after the original artefacts are gone, and the rebuilt checkpoints are bit-identical to those under evaluation.

**What it does not show.** Matched success at four seeds is a test of distillation within the teacher's own distribution, not of visuomotor skill. The clone reads the image once, at reset; it is open-loop in time apart from a clamp toward the measured joints, so it cannot replan after a slipped grasp or a moved block. Its training placements cover the evaluation placements, and four trials per controller bound the failure rate only loosely. Everything is simulated: the block is rigid, the friction is chosen, and the camera is ideal. The visual reach policy was fitted and served but not yet evaluated in Lab against a hold baseline.

**Next.** Three experiments would strengthen the claim. First, replace simulated demonstrations with real teleoperation: the public YAM dataset `Dimios45/yam-pick-duster-200` contains 200 episodes of placing a blue duster in a red box, with overhead and wrist RGB at 25 Hz and seven joint-space actions [6]; using it requires camera calibration, a gripper mapping and resampling to 20 Hz. Second, perturb the block after localisation, which the clone in its current form should fail. Third, hold out placements outside the training range and report a success curve over distance rather than a count.

## 7. Reproducibility

| Item | Value |
|---|---|
| Scene script | `physical-ai-mvp/arm/bin_scene.py` |
| Teacher | `python studio/fit_bin.py runs/yam-lab/reference.zip arm/bin-policy.json` → `2ad81ef4…` |
| Student (offline) | `python studio/clone_bin.py …` → `9d69966d…`; on the workbench, trainer `bin-imitation` |
| Reach | `python studio/fit_yam.py project.zip studio/yam-reach.json` → `a8b224ff…` |
| Scene revision | `scene-20261128T164237019984Z` (model `043a0587…`) |
| Evaluation runs | `317a5b731cc04dc98d11db4e552712b3` (152 ticks), `a537edf2ab324f3ab0809998aa017407` (20 ticks) |
| World | Compute Daemon (GPU Host) A800 VM, mjlab 1.6.1, MuJoCo Warp, 20 Hz control |

The operations are `list_scenes`, `list_policies`, `compare_policies`, `get_run` and `get_trial` from the Moltori catalog, available through the workbench, the assistant and MCP [4]. **Reproduce with the assistant** at the end of this page reruns the evaluation in a new project. Each trial trace contains the overhead frames, applied actions, block height and the four gate flags.

**Reproduced by the assistant (2026-11-29).** Following the prompt above, the assistant copied YAM's revision into a new project, trained the student with bin-imitation (teacher 176/176, held-out 20/20) and compared it with the IK teacher on seeds 101–104 for 152 ticks at tolerance 4: teacher and student both 4/4. The student here is the workbench-trained one (checkpoint 91c8b5d5…); reference run 317a5b73 compared the offline-fitted worker:bin-clone, with the same conclusion. The project was deleted after the check.

## 8. References

[1] I2RT YAM arm model, mjlab asset zoo (`mjlab/asset_zoo/robots/i2rt_yam`), MIT licence. https://github.com/mujocolab/mjlab/tree/main/src/mjlab/asset_zoo/robots/i2rt_yam  
[2] mjlab: GPU-accelerated robot learning on MuJoCo Warp, v1.6.1. https://github.com/mujocolab/mjlab  
[3] Moltori, `physical-ai-mvp/README.md` (“Blue block into red bin”) and repository `README.md` (“Built-in policies”).  
[4] Moltori operation catalog, `docs/catalog.md`.  
[5] Moltori research note “CartPole Lab Baseline and Data Loop on Live Compute Daemon (GPU Host)” and case record `docs/cases/cartpole-live.md` (2026-11-28).  
[6] Dimios45, *yam-pick-duster-200*, Hugging Face dataset. https://huggingface.co/datasets/Dimios45/yam-pick-duster-200  
[7] Google DeepMind, MuJoCo Menagerie: a collection of high-quality MuJoCo robot models. https://github.com/google-deepmind/mujoco_menagerie
