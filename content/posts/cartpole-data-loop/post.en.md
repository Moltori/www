## 1. Introduction

A research workbench is useful to an agent only if the agent can carry a problem from a scene to an evaluated policy and leave evidence that someone else can open and check. We tested that claim on the smallest control problem we have: balancing a pole on a cart. The question is narrow. Can an operator, human or assistant, working only through Moltori's catalog of operations, import a scene, define a task, deploy controllers, compare them under matched starts, turn the winning trajectories into training data, train children, and compare the children against their parent, with every step recorded on a ledger?

Everything reported here ran on 2026-11-28 in one project on the dev deployment at http://127.0.0.1:8770, against a MuJoCo Warp world on a Compute Daemon (GPU Host) A800 virtual machine [1]. Every number in the tables below is read from the live run, job and dataset records, and every run can be opened in the workbench (Section 7). The loop works end to end. Its trained parts are weak: a ridge imitation child matches its parent's pass rate and recovers more slowly, and two generations of the search trainer fail every evaluation seed. We report those failures with the successes.

## 2. Background

**CartPole as a probe.** The cart-pole is a classic benchmark for learning control [2]. Its value here is not difficulty. A four-dimensional state and one actuator make every failure easy to read, a linear controller can solve it, and the same MJCF file runs on a laptop CPU and on the GPU world. That makes it a good probe of the workbench rather than of a learning method: when something fails, the cause is usually visible in a handful of numbers.

**Matched-start evaluation.** A Lab run compares two policies on the same task over a range of seeds. For each seed the world is reset with that seed's disturbance, both policies run from it, and the server refuses the run if the two initial observations differ (their SHA-256 hashes are stored per trial). A trial passes when the controlled coordinate stays inside the band for the dwell count of consecutive control ticks within the horizon; it ends at that tick, which is recorded as the success tick. The minimum possible success tick therefore equals the dwell. When a checkpoint carries training seeds, the server rejects evaluation seeds that overlap them, so children are evaluated on fresh seeds.

**The data loop.** The loop under test is: trajectories from a run → dataset → training job → child policy in the project library → matched-start comparison of child against parent → attaching a policy to the live world. Each arrow is one catalog operation [3], each write waits for an approval, and each product is a ledger object with an id.

## 3. Method

**Controller family.** All policies are `mujoco.linear.v1`: a linear map from the state `[x, θ, ẋ, θ̇]` (cart position, pole angle and their velocities) to one cart force, clipped to ±10 N.

**Task.** "Hold upright with initial disturbance": keep `pole_angle` at 0 ± 0.2 rad for 20 consecutive control ticks within 120 ticks (6 s at 20 Hz). At reset the pole angle is perturbed uniformly within ±0.6 rad.

**Hand-designed controllers.** We deployed three gain vectors: hand gains `[−1, 25, −1.5, 4]`, LQR-derived gains `[1, 20, 1.6, 3]`, and gains `[0.2, 25, 0.8, 5]` tuned on a local CPU MuJoCo copy of the same MJCF (20 Hz control, 25 substeps of 2 ms) until they reached the band from every start in the grid {−0.6, −0.3, 0.3, 0.6} rad [1]. The baseline is a zero-force policy.

**Imitation.** `collect_dataset` turns the tuned controller's four trials from the first Lab run into a demonstration dataset (state, velocity and action at 20 Hz). Because trials end at the success tick, each episode covers only the recovery from the initial disturbance into the band. The `state-ridge` trainer fits a linear state-feedback policy by ridge regression (λ = 10⁻⁵, train-only feature normalization); the last episode is held out.

**Search.** The trainer registered as `mujoco-coordinate-search` is a cross-entropy method [4] over the linear gains and bias, run in CPU MuJoCo on the saved scene: 7 generations of 18 Gaussian candidates, each scored on three training seeds (378 rollouts), keeping the top 5 as elites. The initial standard deviation is half the control range (10 N) per parameter and the best candidate so far is carried into each generation. The per-tick reward is −|θ| plus 0.2 while inside an in-band streak, averaged over the horizon. The best candidate is then rolled out on seeds 201–210 to produce a rollout dataset; seeds 209–210 are its validation trials. A second job starts the search centred on the first child (`parent`).

**Assistant operation.** The same operations are exposed to the workbench assistant (built on rungent [5]) and over MCP. The assistant fills a form or a choice card from the request, and nothing is written until the operator approves the card.

## 4. Setup

| Item | Value |
|---|---|
| Project | `p-0f5660658ed44926` (CartPole · Demo 2026-11-28) |
| Scene revision | `scene-20261128T015120345238Z`, from `arm/examples/cartpole.xml` (model `57e4933f…`) |
| World | Compute Daemon (GPU Host) test A800 VM [6], NVIDIA A800-SXM4-40GB, mjlab 1.6.1 with MuJoCo Warp [7][8] |
| Physics and control | 2 ms physics step, 20 Hz control, policy inference on CPU |
| Task | `task-1cba9676…`: band 0.2 rad, dwell 20, horizon 120, reset jitter ±0.6 rad |
| Seeds | 101–104 (Lab), 105–108 (assistant replication), 111–114 (children) |
| Search training seeds | 101–103 in the trainer's own generator; rollouts 201–210 |

```figure
{
  "kind": "image",
  "src": "images/scene-viewport.webp",
  "caption": {
    "en": "Scene page with revision scene-20261128T015120345238Z open on the shared A800 world (paused after capture).",
    "zh": "场景页：在共享 A800 世界上打开修订 scene-20261128T015120345238Z（截图后已暂停）。"
  }
}
```

The zero-force baseline is stored in the library under the name `audit-hold-cartpole`. The policy records do not expose weights, so we identify it by behaviour: its first action is 0.0 on every seed of every run. The hand and LQR gain vectors come from the case record [1].

## 5. Results

### 5.1 Lab baseline

```figure
{
  "kind": "table",
  "src": "figures/seeds-results.json",
  "caption": {
    "en": "Matched-start Lab runs on seeds 101–104. A pass shows its success tick (minimum 20); a miss shows the final absolute pole-angle error. The three runs share the zero-force comparator and the same initial observation per seed.",
    "zh": "种子 101–104 上的匹配起点 Lab 运行。通过显示达标 tick（最小 20），未达标显示最终杆角绝对误差。三次运行共用零力对照，同一种子初始观测相同。"
  }
}
```

```figure
{
  "kind": "bar",
  "src": "figures/lab-ticks.json",
  "caption": {
    "en": "Success tick per seed for the four policies; a miss is drawn at the 120-tick horizon.",
    "zh": "四个策略在各种子上的达标 tick；未达标画在 120 tick 上限处。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/evaluate-pd-lab.webp",
  "caption": {
    "en": "Evaluate run 6529f3a9: tuned PD vs zero-force on seeds 101–104.",
    "zh": "评估运行 6529f3a9：调参 PD 与零力基线，种子 101–104。"
  }
}
```

Only the locally tuned gains pass all four seeds. The hand gains pass one seed, and the LQR gains pass none; on three of four seeds both end with errors above 13 rad, meaning the pole spun over. The LQR trial on seed 103 ends at 0.15 rad, inside the band, but never held it for 20 consecutive ticks. Trial 0 of run `6529f3a9` was reopened in the simulation world afterwards; its recorded initial observation and first action were both reproduced.

### 5.2 Data loop

```figure
{
  "kind": "image",
  "src": "images/loop-imitation.webp",
  "caption": {
    "en": "Loop loop-b734377d38c0: ridge imitation trained from the tuned PD Lab rollouts.",
    "zh": "闭环 loop-b734377d38c0：由调参 PD 的 Lab 轨迹训练岭回归模仿。"
  }
}
```

```figure
{
  "kind": "table",
  "src": "figures/data-loop-steps.json",
  "caption": {
    "en": "The data loop as executed. Every row is one catalog operation and names the ledger object it produced. Step 5 has no ledger record; its figures come from the case record.",
    "zh": "实际执行的数据闭环。每行是一项目录操作，并列出它产生的账本对象。第 5 步没有账本记录，数字取自用例记录。"
  }
}
```

### 5.3 Children against the parent

```figure
{
  "kind": "image",
  "src": "images/train-ridge-job.webp",
  "caption": {
    "en": "Training job 886c270d (state-ridge) that produced policy c49f39cb.",
    "zh": "训练任务 886c270d（state-ridge），产出策略 c49f39cb。"
  }
}
```

```figure
{
  "kind": "table",
  "src": "figures/children-results.json",
  "caption": {
    "en": "Children evaluated on fresh seeds 111–114 with matched starts. The parent row and the gen 1 row each appear in two runs with identical results.",
    "zh": "子策略在新种子 111–114 上匹配起点评估。父策略和第一代各出现在两次运行中，结果完全一致。"
  }
}
```

```figure
{
  "kind": "bar",
  "src": "figures/imitation-vs-parent.json",
  "caption": {
    "en": "Run e492f0e0: success tick of the ridge imitation child and its PD parent on seeds 111–114. Both pass every seed.",
    "zh": "运行 e492f0e0：岭回归模仿子策略与 PD 父策略在种子 111–114 上的达标 tick。两者全部通过。"
  }
}
```

The imitation child passes 4/4, like its parent, but reaches the band 14 ticks later on seeds 111–113 and ties on seed 114. It was fit on 73 frames from three episodes (validation MSE 0.163 on the 26 held-out frames of seed 104), so it reproduces the parent's recovery without improving it.

### 5.4 Search generations

```figure
{
  "kind": "line",
  "src": "figures/search-reward.json",
  "caption": {
    "en": "Best training reward of the two search jobs (4f2a2c09, 7b05dbba). Each used 378 rollouts; both passed 0 of 2 validation rollouts.",
    "zh": "两次搜索任务（4f2a2c09、7b05dbba）的最佳训练奖励。各用 378 次 rollout，验证 rollout 均为 0/2。"
  }
}
```

The second generation raises the best reward from −2.231 to −2.191. On this scale a policy that kept the pole near upright would score above zero; a reward near −2.2 means a mean angle error of about 2 rad, a fallen pole. Both children miss every evaluation seed, with final errors of 1.5–4.1 rad.

### 5.5 Assistant-initiated runs

```figure
{
  "kind": "table",
  "src": "figures/assistant-lab.json",
  "caption": {
    "en": "Run 510e87ee, requested in natural language, filled into the Lab form by the assistant and executed after approval.",
    "zh": "运行 510e87ee：用自然语言提出，由助手填入 Lab 表单，审批后执行。"
  }
}
```

The assistant's replication on new seeds 105–108 gives the same split: the tuned controller passes 4/4 and zero force 0/4. The assistant also collected a dataset from run `6529f3a9` (`demo-d729de2d`, after a choice card for the policy) and started a `state-ridge` job on it (`71ea8559`). The dataset has a new id but the same 99 frames, and the job produced the same metrics and the same content-addressed checkpoint `c49f39cb` as the operator's job, so the library holds one policy for both.

## 6. Discussion

**Negative results.** The search trainer's failure is informative. Its starting distribution has a standard deviation of 10 per gain, its budget is 378 rollouts, and its reward penalizes angle error without shaping the swing back into the band. With that budget it does not find the basin a hand-tuned PD finds in a few trials. The second generation starts from a failing centre and improves the reward by 2%, which does not change any outcome. The imitation child is limited by its data: about a hundred frames of recovery, truncated at success, with no long-horizon stabilization. The two hand-designed gain sets that failed show why the evaluation must be matched: the zero-force results are identical across the three Lab runs, so the differences in Table 5.1 are differences between controllers.

**Sim-to-A800 gap.** We did not measure it. The tuned gains passed every local start and then 8/8 A800 seeds, but the Lab records hold only hashes of the initial observation, not the sampled angle, so we cannot pair a local start with an A800 trial. Evaluation on the A800 world is deterministic: the PD parent and the gen 1 child produce identical success ticks and final errors in two separate runs.

**Limits of this study.** Four seeds per comparison cannot separate a 4/4 controller from one that succeeds 80% of the time. The live drive (Step 5) advanced 1,225 physics steps, about 49 of the 60 requested ticks, before the pause, and the live session leaves no ledger record. Two earlier Lab runs on an undisturbed task (`5f67d9d9`, `8bca67f9`) ended in Error when the worker tunnel dropped; they remain on the ledger with that status.

**A stronger protocol.** It would record the sampled initial state with each trial, run the same starts on CPU MuJoCo and on the Warp world, report pass rates with confidence intervals over at least 32 seeds, give the search a budget and initialization matched to the task scale, and train imitation on full-horizon trajectories, including the pinned public CartPole demonstrations [9].

## 7. Reproducibility

Every run opens at `/workbench/evaluate?project=p-0f5660658ed44926&run=<id>` with per-trial replay; the links below go there.

```figure
{
  "kind": "runs",
  "src": "figures/runs.json",
  "caption": {
    "en": "All complete runs cited in this post.",
    "zh": "本文引用的全部已完成运行。"
  }
}
```

| Operation | Ledger id |
|---|---|
| `compare_policies` (Lab) | `6529f3a96d3a4ec8a71f172c99c24703`, `e2511b99e2f74ccbada5b0be8e9ca362`, `9cc6897703bb463395538a0c5d545d6a`, `510e87eec5be4a368041e80d9042c3c9` |
| `collect_dataset` | `demo-8e96c37e…`, `demo-d729de2d…` |
| `start_training` · `state-ridge` | `886c270d181b4754a7505dfaecf2fe00`, `71ea855902e646aeb85c6cd7177df1de` |
| `start_training` · search | `4f2a2c095000422c8b920d2c2f45e66d`, `7b05dbba196b405fb643cf2e1f6ba173` |
| `compare_policies` (children) | `e492f0e0afdd42629cf250ce32357a48`, `78a932452b3a48f482efc0b60b83f710`, `cad1cf75c3994af08113b23bf2092a7d` |

The same records are read with `GET /api/runs/<id>?project=p-0f5660658ed44926`, `GET /api/jobs?project=…` and `GET /api/datasets?project=…`. MCP clients reach the same operations at `http://127.0.0.1:8770/mcp`. The “Reproduce with the assistant” section below lists the catalog steps; the local tuning script is in the repository [1].

**Reproduced by the assistant (2026-11-29).** Following the prompt above, the assistant redid the whole loop in a new project: the three gain sets against zero force, the imitation child against its parent, and both coordinate-search generations with their comparisons, all trial for trial as in the original runs (hand gains 1/4, LQR 0/4, tuned PD 4/4, imitation child 4/4 on 111–114; search rewards −2.2311 and −2.1913, 0/2 validation). The project was deleted after the check.

## 8. References

\[1\] Moltori. CartPole operation record on http://127.0.0.1:8770, project `p-0f5660658ed44926`, 2026-11-28.

\[2\] A. G. Barto, R. S. Sutton, C. W. Anderson. Neuronlike adaptive elements that can solve difficult learning control problems. *IEEE Transactions on Systems, Man, and Cybernetics*, 13(5), 1983.

\[3\] Moltori. Operation catalog. `docs/catalog.md`.

\[4\] P.-T. de Boer, D. P. Kroese, S. Mannor, R. Y. Rubinstein. A tutorial on the cross-entropy method. *Annals of Operations Research*, 134, 2005.

\[5\] rungent: shared agent framework. https://github.com/rungent/rungent.

\[6\] Compute Daemon (GPU Host): GPU virtual machines for the test environment (internal service).

\[7\] E. Todorov, T. Erez, Y. Tassa. MuJoCo: A physics engine for model-based control. *IROS*, 2012. MuJoCo Warp: https://github.com/google-deepmind/mujoco_warp.

\[8\] mjlab. https://github.com/mujocolab/mjlab.

\[9\] N. Gavenski. CartPole-v1 expert demonstrations. Hugging Face dataset `NathanGavenski/CartPole-v1`, revision `523ca21d`.
