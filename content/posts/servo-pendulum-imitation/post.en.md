## 1. Introduction

Learned controllers often fail because of the data, the evaluation or the simulated world around them. To isolate these, we built the smallest loop Moltori supports: one hinge, one position servo, two demonstration datasets, a linear imitation policy, and a matched-start evaluation against a do-nothing baseline.

Every number in this loop can be checked by hand. On the final model, imitating untargeted demonstrations fails and imitating goal-directed demonstrations passes on every seed. An earlier run of the same loop nearly passed instead, and its per-tick trace exposed a 5 mm overlap between the bob and its support post. We report both, because the defect and the way the protocol surfaced it are as instructive as the final result [7].

## 2. Data

**Format.** Demonstrations are a `mujoco.demonstrations.v1` JSON document: a title, the actuator names in model order, an optional recording rate, and 2–256 episodes. Each episode carries per-frame `qpos`, `qvel` and `ctrl` matrices and a `train` or `validation` split. The validator requires both splits, one state width and at most 20 000 frames; a dataset's id is the SHA-256 of its canonical JSON.

**Plant.** `arm/examples/pendulum.xml` has a single hinge `pivot` (range ±1.3 rad, damping 0.12 N·m·s/rad) carrying a 0.12 kg shaft and a 0.35 kg bob at 0.26 m. A position actuator with kp = 9 N·m/rad drives it, and physics runs at a 4 ms timestep [4]. Bob and shaft together give a gravity moment of G sin θ with G = (0.35·0.26 + 0.12·0.13)·9.81 = 1.046 N·m; the joint inertia is 0.0267 kg·m². In the fixed model the support post stands at y = 0.10 m, leaving 15 mm between its face and the bob at every angle. Before the fix it stood at y = 0.08 m (Section 6).

**Datasets.** Both datasets come from `studio/pendulum_demos.py`, which uses the model's own servo as the teacher: 12 episodes × 100 frames at 25 Hz, with the last two episodes held out. By default it writes the *random-target* set, whose commands are a sum of two slow sinusoids and so carry no goal. With `--reach` it writes the *goal-directed* set, which commands 0.6 rad plus a ±0.03 rad uniform dither, from starts in ±0.5 rad. Both regenerate bit-exactly from the checked-in model.

```figure
{
  "kind": "image",
  "src": "images/scene-viewport.webp",
  "caption": {
    "en": "Fixed pendulum scene revision scene-20261128T173430047842Z on the shared world (paused after capture).",
    "zh": "修正模型修订 scene-20261128T173430047842Z 的场景视口（截图后世界已暂停）。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/datasets-pane.webp",
  "caption": {
    "en": "Data stage listing the two imported demonstration datasets used in the loops.",
    "zh": "数据页：两条导入的示教数据集。"
  }
}
```

```figure
{
  "kind": "table",
  "src": "figures/datasets.json",
  "caption": {
    "en": "The two demonstration datasets on the fixed model, with values before the fix in parentheses.",
    "zh": "修正模型上的两个示教数据集；括号内为修正前的数值。"
  }
}
```

```figure
{
  "kind": "line",
  "src": "figures/demo-episode.json",
  "caption": {
    "en": "Random-target episode pendulum-seed-1, same commands on both models. On the fixed model the angle tracks the command with a small gravity lag. Before the fix it stayed pinned at −0.23 rad whenever the command was above −0.24 rad.",
    "zh": "随机目标片段 pendulum-seed-1，两个模型上指令相同。修正模型上角度跟随指令，只有很小的重力滞后；修正前，只要指令高于 −0.24 rad，角度就停在 −0.23 rad。"
  }
}
```

## 3. Imitation

The `state-ridge` trainer fits a linear map from the state s = (θ, θ̇) to the command u. It standardises each state coordinate using training-split means and standard deviations. It then solves ridge regression with λ = 10⁻⁵ on the standardised slopes, leaves the bias unpenalised, and maps the result back to raw coordinates [3]. The output is a `mujoco.linear.v1` policy, u = W s + b, scored by mean squared error on the held-out episodes.

This is behaviour cloning in its simplest form [1]. A linear state policy can represent a proportional–derivative law around a fixed point, and it can represent a constant command through its bias. It cannot represent anything the state does not determine. If the teacher's command depended on a target the policy never observes, the best linear fit is the conditional mean of the command given the state. Cloned policies also drift outside the demonstration distribution, where errors compound [2].

```figure
{
  "kind": "table",
  "src": "figures/fitted-policies.json",
  "caption": {
    "en": "Fitted policies. Each live fit is reproduced exactly from its downloaded dataset with demonstrations.fit.",
    "zh": "拟合得到的策略。每次线上拟合都可用下载的数据集经 demonstrations.fit 完全复现。"
  }
}
```

## 4. Task and protocol

The task is a control task on `pivot` with target 0.6 rad, band 0.1 rad, a 100-tick horizon, dwell 10 and objective *reach*. A trial passes once the angle stays within the band for 10 consecutive control ticks, and it ends at that tick. Trials run in the private Lab world (mjlab with MuJoCo Warp on an NVIDIA A800), with 12 physics steps per tick (20.8 Hz). Policy inference runs on CPU.

`compare_policies` runs a candidate and a comparator from matched starts. For each seed the Lab resets both trials and rejects the pair unless the two initial observations hash identically. The comparator is a hold-initial-pose policy that commands the starting angle, here 0 rad. Seeds are `101-104`.

The task's reset jitter is 0, so every seed starts from θ = 0 at rest with one shared observation hash, and the physics is deterministic. The four seeds are four replicates of a single start: they show reproducibility, not robustness across starts.

## 5. Results

```figure
{
  "kind": "image",
  "src": "images/evaluate-reach-child.webp",
  "caption": {
    "en": "Evaluate run 8fb23920: goal-directed child vs hold baseline on the fixed model.",
    "zh": "评估运行 8fb23920：目标导向子策略与保持基线（修正模型）。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/loop-reach-imitation.webp",
  "caption": {
    "en": "Loop loop-f0fbb44e6c88: state-ridge on goal-directed demonstrations.",
    "zh": "闭环 loop-f0fbb44e6c88：目标导向示教的 state-ridge 训练。"
  }
}
```

```figure
{
  "kind": "table",
  "src": "figures/seed-results.json",
  "caption": {
    "en": "Outcome and final absolute error (rad) per seed, band 0.1 rad. The first four rows are the fixed model; the last four are the same loop before the fix. All trials of a run start from the same state (Section 4).",
    "zh": "各种子的结果与最终绝对误差（rad），误差带 0.1 rad。前四行为修正模型，后四行为修正前的同一闭环。同一运行的所有试验起始状态相同（见第 4 节）。"
  }
}
```

**Random-target child (run 09e555c0): negative.** The policy commands −0.0003 rad from rest, and the pendulum settles at −0.004 rad. Its final error is 0.603, against 0.600 for the hold baseline.

**Goal-directed child (run 8fb23920): positive.** The policy commands 0.602 rad from the first tick. The pendulum overshoots to 0.89 rad at tick 3, rings with decaying amplitude, and stays in band from tick 22. The trial passes at tick 31, the first tick at which 10 consecutive in-band ticks are complete. The error there is 0.041 rad. The hold baseline stays at 0 and misses.

**Before the fix.** The same loop on the original model gave Miss for both children: final error 0.598 for the random-target child (run 78aae0ff) and 0.130 for the goal-directed child (run b2ec1cc5). Its trace led to the fix.

```figure
{
  "kind": "line",
  "src": "figures/angle-trace.json",
  "caption": {
    "en": "Pivot angle for seed 101. The fixed-model child trial ends when it passes at tick 31. The before-fix child creeps for 86 ticks, then rings around the target until the horizon. Band 0.5–0.7 rad.",
    "zh": "种子 101 的 pivot 角度。修正模型上子策略的试验在第 31 步通过时结束；修正前的子策略缓慢爬升 86 步，随后在目标附近振荡直到时域结束。误差带 0.5–0.7 rad。"
  }
}
```

```figure
{
  "kind": "runs",
  "src": "figures/runs.json",
  "caption": {
    "en": "Evaluate views for the four runs.",
    "zh": "四次运行的评估页面。"
  }
}
```

## 6. Analysis

**What the matched-start trace exposed.** In run b2ec1cc5 the goal-directed child commanded 0.600 rad from the first tick, yet the pendulum crept upward at about 0.05 rad/s for 86 ticks. It then lurched, overshot to 0.76 rad and was still ringing at tick 100, where it read 0.470 rad. A kp = 9 servo should get there in a few ticks, so the trace pointed at the world. A CPU MuJoCo replay of the checked-in model also matched the live trace, to within 0.0004 rad during the creep and 0.02 rad after the release, which ruled out the GPU simulator and the policy.

**The overlap.** The original support box spanned y ∈ [0.04, 0.12] m, while the bob, radius 0.045 m, swings in the plane y = 0. The two overlapped by 5 mm, and MuJoCo reported a bob–post contact for every |θ| < 0.235 rad. Starting inside the overlap, the bob ground slowly through it. Approaching from the negative side, it could not enter at all and was pinned at −0.227 rad. Once released, the servo drove a lightly damped oscillator, ωₙ = √((kp + G cos θ*)/I) = 19.2 rad/s with ζ = 0.12, and 13 ticks were too few for it to settle. The same contact explains the earlier datasets. In 85 % of random-target frames the bob was pinned, the angle–command correlation fell to 0.27, and only 5 of 12 goal-directed demonstrations ended in band. A local replay with bob contact disabled predicted a pass at tick 31, which is exactly what run 8fb23920 later produced on the fixed model.

**Gravity sag, confirmed.** At equilibrium the servo torque balances gravity: kp(u − θ*) = G sin θ*. With u = 0.600 rad, θ* = 0.540 rad, a steady-state error of 0.060 rad inside the band. The 0.041 measured in run 8fb23920 is smaller because the trial stops at the passing tick while the pendulum is still above equilibrium (0.559 rad, moving down). Continuing the replay with the same command settles it at 0.540 rad, an error of 0.060, by tick 50. The goal-directed demonstrations settle at 0.534–0.552 rad, which matches.

**Why the random-target child fails.** On the fixed model the demonstrations are clean (correlation 0.97), and ridge regression returns u ≈ 1.04 θ: it commands the current angle, holding the pendulum where it is. This accurately imitates a servo that follows its command (validation MSE 0.0075), but the commands carry no information about 0.6 rad, so from rest the child holds 0 like the baseline.

**Why the goal-directed child passes.** Its command is independent of the state (correlation −0.02), so the conditional mean is a constant. Ridge regression returns a bias of 0.602, and the validation MSE of 0.0003 equals the variance of the ±0.03 dither (0.06²/12). The child reproduces its teacher, and on the fixed model the teacher passes.

**What remains.**

1. Sag. The 0.060 rad offset is within this band, but an integral term or feed-forward u = target + G sin(target)/kp ≈ 0.66 rad would be needed for bands tighter than about 0.06 rad [5].
2. Independent starts. A nonzero reset jitter would make seeds 101–104 four distinct starts.
3. Generalisation. A target-conditioned policy, with the target appended to the state, would let varied goals teach a reaching law instead of one constant.
4. Rates. Demonstrations are recorded at 25 Hz and the Lab controls at 20.8 Hz, which a state-feedback policy would need to reconcile.

## 7. Reproducibility

All identifiers are on project `p-e7512447c70f429c` at http://127.0.0.1:8770; operation names follow the Moltori catalog [6]. The “Reproduce with the assistant” section lists the catalog steps.

1. Model and data: `python studio/pendulum_demos.py` and `python studio/pendulum_demos.py --reach` in `physical-ai-mvp` (commit `28cd5b8`), which write `arm/examples/pendulum-demonstrations.json` and `pendulum-reach-demonstrations.json`.
2. Scene: revision `scene-20261128T173430047842Z`, whose `source.mjcf` is byte-identical to the fixed `pendulum.xml`.
3. `import_dataset`: `demo-0c3777a7…` (random targets) and `demo-7012ce69…` (goal-directed). Both are byte-for-byte the files from step 1.
4. `start_training` with trainer `state-ridge`: job `a82608fd…` → policy `project:9a120997…` (validation MSE 0.0075); job `2cbdada0…` → policy `project:b8b5864a…` (validation MSE 0.0003).
5. `create_task`: coordinate 0, target 0.6, band 0.1, ticks 100, dwell 10, objective reach → `task-7fabbdb5…`.
6. `compare_policies` with `task`, `policy` set to each child, `compare` set to `project:4f0a4ed2…` (hold), and `seeds` `"101-104"` → runs `09e555c0a85c41b88052efecfebe9cec` and `8fb23920ff8942929abc781c5a036a55`.
7. `get_run`, then `GET /api/runs/<id>/trials/<i>` for per-tick traces.

Before the fix: revision `scene-20261128T163614197907Z`, datasets `demo-4cb8db63…` and `demo-b997eb07…`, jobs `b9ac47ff…` and `14363286…`, task `task-49d5846c…`, hold `project:b2060bf1…`, runs `78aae0ff…` and `b2ec1cc5…`. The local replays in Section 6 use MuJoCo 4.0.1 on CPU with `demonstrations.fit`.

**Reproduced by the assistant (2026-11-29).** Following the prompt above, the assistant started from the pendulum template, added both sample demonstration sets, trained state-ridge on each and compared against hold on seeds 101–104: the goal-directed child passes 4/4 at 0.041 rad and the random-target child fails 4/4 at 0.6035 rad, trial for trial as in runs 8fb23920 and 09e555c0. It used the built-in hold instead of deploying a hold policy, with the same result. The project was deleted after the check.

## 8. References

[1] D. A. Pomerleau. ALVINN: An Autonomous Land Vehicle in a Neural Network. NeurIPS, 1989.  
[2] S. Ross, G. Gordon, J. A. Bagnell. A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning. AISTATS, 2011.  
[3] A. E. Hoerl, R. W. Kennard. Ridge Regression: Biased Estimation for Nonorthogonal Problems. Technometrics, 1970.  
[4] E. Todorov, T. Erez, Y. Tassa. MuJoCo: A Physics Engine for Model-Based Control. IROS, 2012.  
[5] K. J. Åström, R. M. Murray. Feedback Systems: An Introduction for Scientists and Engineers. Princeton University Press, 2008.  
[6] Moltori operation catalog, `docs/catalog.md`.  
[7] Moltori sources: `physical-ai-mvp/arm/examples/pendulum.xml`, `studio/pendulum_demos.py`, `studio/demonstrations.py`, `studio/experiments.py`, `studio/task_environments.py`.
