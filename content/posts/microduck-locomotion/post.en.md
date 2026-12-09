## 1. Introduction

Our first two probes of the workbench were a cart-pole and a robot arm: systems where a few hundred trials settle most questions. A legged robot is a harder test. Locomotion policies are trained by reinforcement learning on thousands of parallel worlds, evaluated in a different simulator from the one they were trained in, and judged on behaviour over seconds rather than on a single success flag. If the workbench can carry a walking robot from published assets through training, export, playback and comparison, with every number traceable to a stored run, it can carry most of what we intend to put on it.

We chose Pollen Robotics' Microduck, a small 14-joint biped whose training code, servo model and walking policy are all public [1][2][3]. "Reproducible from public sources" meant four concrete things. The robot, task and reward come from Pollen's repository at a pinned revision. The reference actor is Pollen's published `alpha_walking.onnx`, verified by SHA-256. Training runs on our own hardware from random weights, with no access to Pollen's checkpoints or logs. And the evaluation that decides whether a policy walks is the same CPU playback loop Pollen ships for its own robot, which we check for bit-identical agreement with their `infer_policy.py` in a unit test. The models are distributed under CC BY-NC-SA 4.0 and the code under Apache-2.0; we use them locally for research.

This note reports what that took and what we found. Most of the findings are failures, and we report them as such.

## 2. Task and runtimes

The task descriptor `microduck-flat` fixes a 61-dimensional observation (body angular velocity, projected gravity, 14 relative joint positions, 14 joint velocities, the previous raw action, a twist command and head and body pose commands) and a 14-dimensional action of joint offsets from the standing pose, at 50 Hz. An evaluation trial runs one continuous schedule: Stand for 50 decisions, Walk forward at 0.30 m/s for 120, Turn at 0.6 rad/s for 100 and Stop for 80. A trial passes when phase-mean forward error stays within 0.075 m/s, turn error within 0.42 rad/s, stopped speed below 0.09 m/s, and the trunk never drops below 0.065 m or tilts past an up-axis component of 0.5.

The schedule originally commanded 0.12 m/s in the walk phase. Section 3 explains why we changed it.

Two runtimes are involved, and much of this note is about the gap between them (Figure 1). Training and *native* evaluation use mjlab 1.6.1 on MuJoCo Warp 3.11 on one A800, with the upstream task's actuator model; native evaluation runs four independent cases (stand, forward, reverse, turn), each from its own reset. *Playback* runs one world on MuJoCo 3.11 CPU, with Pollen's BAM model of the XL330 servos [3] and ONNX Runtime on one thread. It is the loop Pollen uses before deploying to hardware, and the one the Scene walking view and Evaluate playback on [localhost:8770](http://127.0.0.1:8770) drive.

```figure
{
  "kind": "table",
  "src": "figures/runtimes.json",
  "caption": {
    "en": "The two runtimes. Native evaluation scores each command from a fresh reset; playback runs the four phases back to back in one world with a servo model.",
    "zh": "两套运行时。原生评估对每条指令单独复位后评分；回放在同一世界中连续执行四个阶段，并使用舵机模型。"
  }
}
```

## 3. The reference actor

Pollen's published actor (SHA-256 `e36332d3…`) is the natural baseline. Our first matched run (`551994de`, seeds 1–4) used the original 0.12 m/s walk command. The published actor did not walk: its walk-phase mean forward velocity was below 0.001 m/s on every seed. A free run from reset confirmed it. Over 300 decisions at 0.12 m/s it advanced 6.6 mm; at 0.30 m/s it advanced 0.585 m without falling (Figure 2).

We first suspected our playback. It was not the cause. The same result appears in Pollen's own `infer_policy.py` main loop, which our runtime reproduces bit for bit, and Pollen's keyboard binding for "walk forward" requests exactly 0.30 m/s. Pollen's notes on the policy record a similar response curve in their own benchmark: 0.4 m/s commanded yields about 0.17 m/s achieved, and turning in place at 0.6 rad/s yields close to nothing [4]. The actor has a command dead zone below some threshold between 0.12 and 0.30 m/s, and a gain well below one above it.

We therefore moved the schedule's walk command to 0.30 m/s, the value the robot's authors use. Turning remains weak. From reset, 0.6 rad/s produces about 0.09 rad of rotation over 300 decisions before the robot settles. In the evaluation schedule, where the turn follows walking, the measured rate is 0.19–0.28 rad/s.

```figure
{
  "kind": "table",
  "src": "figures/command-levels.json",
  "caption": {
    "en": "Command-level dependence. At 0.12 m/s both the published actor and the 32-update child are inert; at 0.30 m/s the published actor walks at roughly a third of the command.",
    "zh": "指令幅值的影响。0.12 m/s 时已发布策略与 32 次更新子策略均不动；0.30 m/s 时已发布策略以约三分之一的指令速度行走。"
  }
}
```

## 4. Training through the workbench

Training uses the registered recipe `microduck-velocity-ppo` (version 2): RSL-RL PPO [5] on mjlab [6] with clip ratio 0.2, entropy coefficient 0.01, 15% of command samples reserved for turning and no extra yaw reward. A job is submitted from the Training page with a seed, an environment count, an update budget and a time limit of at most 2 700 s. Each update collects 24 transitions per environment. When a job completes, the worker exports an ONNX actor with the observation normaliser folded in and runs native evaluation. The gateway then verifies every artifact by checksum before it offers the child in Scene and Evaluate. A resumed job loads the parent's full checkpoint, including the optimiser state and curriculum counter, and the requested updates are additional.

We ran a 3-update smoke job (`bb22cc33`) and then the three jobs in Figure 3. Figures 8–9 are screenshots of loop #3 and run `85ba52f4` on the live workbench.

```figure
{
  "kind": "image",
  "src": "images/loop-1600.webp",
  "caption": {
    "en": "Loop #3 on localhost:8770 after training the 1600-update parent.",
    "zh": "localhost:8770 上训练 1600 次父策略后的循环 #3。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/eval-1600-vs-pollen.webp",
  "caption": {
    "en": "Evaluate run 85ba52f4: parent vs Pollen published actor.",
    "zh": "评估运行 85ba52f4：父策略对 Pollen 已发布策略。"
  }
}
``` The 32-update job checks the pipeline. The 600-update job is the largest from-scratch run that fits one budget with margin. The resumed job adds 1 000 updates to it, for 1 600 in total.

```figure
{
  "kind": "table",
  "src": "figures/jobs.json",
  "caption": {
    "en": "Training jobs on one A800. Reward is RSL-RL's mean episode reward at the first and last update; native forward is the mean measured velocity in the native forward case at the command shown.",
    "zh": "单卡 A800 上的训练作业。奖励为 RSL-RL 在首次与末次更新时的平均回合奖励；原生前进速度为原生前进用例中、在所示指令下测得的平均速度。"
  }
}
```

The learning curve (Figure 4) is typical of locomotion PPO: a long plateau while the policy learns to stay upright, then a rise between updates 300 and 500 as episodes lengthen from about 100 to about 600 decisions. Resumption continues the curve: reward first passes 83 at cumulative update 935, peaks at 95.3 at update 1 461 and ends at 77.4. Steady-state throughput is about 8 000 transitions per second at 512 environments. Native forward speed is identical (0.139 m/s) after 600 and 1 600 updates, so the extra 1 000 updates raised training reward without changing that metric.

```figure
{
  "kind": "line",
  "src": "figures/reward-curve.json",
  "caption": {
    "en": "Mean episode reward, averaged over 25-update windows, for the from-scratch job and its resumed continuation. The dip after the resume reflects episodes restarting with the new job.",
    "zh": "从零训练作业及其续训作业的平均回合奖励（25 次更新窗口平均）。续训开始处的回落来自新作业重新开始统计回合。"
  }
}
```

## 5. Evaluation

**Protocol.** Every evaluation run pairs a candidate with the published actor on seeds 1–4. The seed sets only the initial heading (uniform within ±0.04 rad), and each trial records the hash of its initial state, so paired trials start from the same state. Playback is deterministic: the published actor's trials at 0.30 m/s are exactly identical across the three runs that include them. Each phase reports measured forward velocity `vx` (m/s) and yaw rate `wz` (rad/s), averaged over the phase.

**Native results** (Figure 5). The 32-update child stands still and does nothing else at 0.12 m/s. The 600- and 1 600-update children both walk at 0.139 m/s when commanded 0.30 m/s, but neither stands still: when told to stand they drift forward at 0.06–0.07 m/s, with yaw rates of ±0.16–0.17 rad/s. Reverse walking reaches only −0.02 to −0.03 m/s. Commanded to turn at 0.6 rad/s, the children turn at 0.16–0.17 rad/s, and the 600-update child turns the wrong way. None of these trials passes.

```figure
{
  "kind": "table",
  "src": "figures/native-trials.json",
  "caption": {
    "en": "Native mjlab evaluation (seed 0, one reset per case). Child-32 was evaluated before the schedule moved to 0.30 m/s.",
    "zh": "原生 mjlab 评估（种子 0，每个用例独立复位）。子策略-32 的评估早于日程改为 0.30 m/s。"
  }
}
```

**Playback results** (Figure 6). The published actor survives all four phases on every seed and walks at 0.110–0.114 m/s. The 32-update child moves faster (0.18 m/s) but spins at 1.48 rad/s and falls 55 decisions into the walk phase on all seeds. The 600-update child, which walks natively, does not move at all once it has stood for 50 decisions. The 1 600-update child walks after standing, at 0.087–0.095 m/s, turns at 0.18–0.22 rad/s and never falls. That makes it the first trained child to behave like the reference in playback.

```figure
{
  "kind": "table",
  "src": "figures/playback-trials.json",
  "caption": {
    "en": "CPU playback with BAM servos, matched seeds 1–4; phase means of vx (m/s) / wz (rad/s). Published-actor rows are from run 85ba52f4 and are identical in runs 889c9dc3 and 42870631.",
    "zh": "带 BAM 舵机的 CPU 回放，匹配种子 1–4；各阶段 vx（m/s）/ wz（rad/s）平均值。已发布策略各行取自运行 85ba52f4，与运行 889c9dc3、42870631 中的结果完全一致。"
  }
}
```

Phase means hide how a policy moves. Joint velocities are part of the recorded observation, so each trial carries a per-tick record of motor activity. Figure 7 plots its RMS for seed 1. The published actor is nearly still during Stand (0.05 rad/s) and Stop (0.12 rad/s) and active in between. Child-600 shifts its weight during Stand (0.33 rad/s) and then freezes for the rest of the trial. Child-1600 steps continuously at about 1.3–1.5 rad/s in every phase, standing included: it is upright and stationary on average, but it is stepping in place.

```figure
{
  "kind": "line",
  "src": "figures/gait-activity.json",
  "caption": {
    "en": "RMS joint velocity from the recorded observations, 10-decision means, seed 1 of runs 85ba52f4 and 42870631. Only the published actor goes quiet when commanded to stand.",
    "zh": "由记录的观测计算的关节速度均方根（每 10 个决策步平均），运行 85ba52f4 与 42870631 的种子 1。只有已发布策略在站立指令下能安静下来。"
  }
}
```

## 6. Findings

**A command dead zone in the reference.** The published actor ignores 0.12 m/s. A benchmark that commands low speeds would score it as a non-walker, which it is not. The command level is part of the task definition, and choosing it requires probing the reference rather than copying a number from a range.

**Stand-to-walk is a separate skill.** Native evaluation resets the robot before each case, so it never asks a policy to start walking from a settled stance. Child-600 walks immediately after reset and fails after 50 standing decisions. We checked that this is a property of the policy rather than of our export. Child and published actors share the same 61-slot layout, joint order, standing pose and embedded normaliser. Re-exporting the child from its checkpoint reproduces its ONNX file byte for byte. PyTorch and ONNX actions agree within 7.2×10⁻⁷. On CPU at seed 0 it averages +0.091 m/s straight after reset and −0.0003 m/s after standing, while the published actor reaches +0.096 m/s after the same stand.

**A sim-to-sim gap in both directions.** Native and playback numbers disagree for every child. Child-32 is inert in native evaluation but walks, spins and falls in playback. Child-600 walks natively and freezes in playback. Child-1600 has the same native forward speed as child-600 but walks in playback. The two runtimes differ in actuator model (BAM vs the training actuator), reset and protocol, and our data cannot yet attribute the gap to any one of them.

**The tolerances fail the reference itself.** The published actor's forward error in playback is 0.19 m/s, about 2.5× the 0.075 m/s tolerance, and its turn error of 0.32–0.41 rad/s is just inside 0.42. A pass rate of 0/4 for the robot's own deployed policy shows that the thresholds are miscalibrated. It is not evidence that the reference cannot walk.

## 7. Discussion

A fair benchmark for this robot needs a few things it does not yet have. Its tolerances should be calibrated so that the published actor passes, or each tolerance should be stated relative to the reference's measured gain. Native evaluation needs a continuous stand-then-walk case alongside the independent resets. Standing still should be scored on joint activity as well as body speed. And every claim should be reported in both runtimes, because neither predicts the other.

On the training side, three directions are open within one 2 700 s budget: a command curriculum that samples the transition from zero command, so stand-to-walk appears in training; domain randomisation over BAM's friction, damping and backlash parameters, as Pollen's own recipe does; and longer resumed training, since reward was still rising at 1 600 updates. Pollen's notes warn that training longer does not fix yaw [4]. Turning will likely need a reward or command change rather than more updates.

## 8. Reproducibility

All operations are in the workbench catalog and reachable from the UI, the assistant and MCP; project `microduck`, task `microduck-flat`. The "Reproduce with the assistant" panel on this note sends the same intent in plain language plus the operation record.

1. `interaction_catalog` — task, actors, jobs and runs.
2. `interaction_train` recipe `microduck-velocity-ppo`, seed 11, 128 envs × 32 updates → job `c455b5ca03714fda97d3edc2645f5df4`, actor `7f609dc5…`.
3. `interaction_evaluate` backend `cluster`, actor child-32 vs `e36332d3…`, seeds 1–4, walk 0.12 m/s → run `551994deaadd407b81c2ed3cec3c9174`; walk 0.30 m/s → run `889c9dc3dba34d1c8bd4747495e3c336`.
4. `interaction_train` seed 21, 512 envs × 600 updates → job `ed6332de6e444a32beb7d3ef5914941d`, actor `619dba9b…`; evaluate → run `4287063113a6485ebfb18641bee47bb4`.
5. `interaction_train` parent `ed6332de…`, +1 000 updates → job `c1c3e8e696ec44f89232406fd1c900a2`, actor `5b70b1ff…`; evaluate → run `85ba52f4bae24e34b28457a0ea68bc22`.
6. `interaction_trace` (run, trial) for per-tick observations; `interaction_native` and `interaction_artifact` (`progress.jsonl`, `metrics.json`) for native traces and learning curves.

Locally, `python -m unittest discover -s tests -p 'test_microduck_runtime.py'` from `physical-ai-mvp` checks playback parity with Pollen's `infer_policy.py`; `test_microduck_export.py` checks export layout and pins the stand-to-walk failure.

```figure
{
  "kind": "runs",
  "src": "figures/runs.json",
  "caption": {
    "en": "Matched playback runs cited in this note.",
    "zh": "本文引用的匹配回放运行。"
  }
}
```

## 9. References

[1] Pollen Robotics. *microduck_rl*, revision `0daab160d3fb1c2cbaba16a4a19052f36709dd9e`. https://github.com/pollen-robotics/microduck_rl  
[2] Pollen Robotics. *microduck-policies*, `alpha_walking.onnx`, revision `d5a8b55033e157f1af2ed6bd5c1e435b770a8ee0`, SHA-256 `e36332d383997d51401897734cd3e79cf5038406feddb18b4d57ecfb141daa6c`. https://huggingface.co/pollen-robotics/microduck-policies  
[3] Rhoban. *BAM: Better Actuator Models*, revision `62bd8ce12154340be97e06f7f41a0ca8f116d967`. https://github.com/Rhoban/bam  
[4] Pollen Robotics. `docs/velstand_policy.md` in [1]: notes on the velstand policies and the `alpha_walking` anchor.  
[5] Robotic Systems Lab, ETH Zurich. *RSL-RL* (rsl-rl-lib 5.4.2). https://github.com/leggedrobotics/rsl_rl  
[6] *mjlab* 1.6.1. https://github.com/mujocolab/mjlab  
[7] Google DeepMind. *MuJoCo* and *MuJoCo Warp* 3.11.0. https://github.com/google-deepmind/mujoco_warp
