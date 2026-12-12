## 1. 引言

研究工作台对 agent 有用，前提是 agent 能把一个问题从场景一路推进到经过评估的策略，并留下别人能打开核对的证据。我们用手头最小的控制问题来检验这一点：小车上的倒立摆。问题很窄：操作者（人或助手）只通过 Moltori 的操作目录，能否完成导入场景、定义任务、部署控制器、在匹配起点下比较、把胜出者的轨迹变成训练数据、训练子策略、再把子策略与父策略对比，并让每一步都记在账本上？

本文所有内容都在 2026-11-28 于 dev 部署 http://127.0.0.1:8770 的同一个项目中完成，世界是 Compute Daemon (GPU Host) A800 虚拟机上的 MuJoCo Warp [1]。下文表格中的每个数字都读自线上的运行、训练任务与数据集记录，每次运行都能在工作台打开（第 7 节）。闭环端到端跑通；其中训练出的部分较弱：岭回归模仿子策略的通过率与父策略相同，但恢复更慢；两代搜索训练器在所有评估种子上都失败。失败与成功一并报告。

## 2. 背景

**CartPole 作为探针。** 小车倒立摆是学习控制的经典基准 [2]。这里看重的不是难度：四维状态、一个执行器，任何失败都容易读懂；线性控制器就能解；同一份 MJCF 在笔记本 CPU 和 GPU 世界上都能跑。因此它检验的是工作台，而不是学习方法：出了问题，原因通常就在几个数字里。

**匹配起点评估。** 一次 Lab 运行在同一任务上、按一段种子比较两个策略。每个种子先用该种子的扰动重置世界，两个策略都从这个状态出发；若两者初始观测不同（每个 trial 都存了 SHA-256），服务端直接拒绝该运行。被控坐标在上限 tick 内连续停留在容差带内达到驻留数即为通过，trial 在该 tick 结束，并记为达标 tick，因此达标 tick 的最小值等于驻留数。若检查点带有训练种子，服务端会拒绝与之重叠的评估种子，所以子策略总在新种子上评估。

**数据闭环。** 被检验的闭环是：运行中的轨迹 → 数据集 → 训练任务 → 项目资料库中的子策略 → 子策略与父策略的匹配起点对比 → 把策略挂到在线世界。每个箭头是一项目录操作 [3]，每次写入都等待审批，每个产物都是带 id 的账本对象。

## 3. 方法

**控制器族。** 所有策略都是 `mujoco.linear.v1`：从状态 `[x, θ, ẋ, θ̇]`（小车位置、杆角及其速度）到一个小车力的线性映射，限幅 ±10 N。

**任务。** 「保持直立 · 带初始扰动」：在 120 tick（20 Hz 下 6 s）内让 `pole_angle` 在 0 ± 0.2 rad 内连续保持 20 个控制 tick。重置时杆角在 ±0.6 rad 内均匀扰动。

**手工设计的控制器。** 部署了三组增益：手工增益 `[−1, 25, −1.5, 4]`、LQR 推导增益 `[1, 20, 1.6, 3]`，以及在本地 CPU MuJoCo 上用同一份 MJCF（20 Hz 控制、每 tick 25 个 2 ms 子步）调出的 `[0.2, 25, 0.8, 5]`，后者在 {−0.6, −0.3, 0.3, 0.6} rad 的每个起点都能进入容差带 [1]。基线是零力策略。

**模仿。** `collect_dataset` 把第一次 Lab 运行里调参控制器的 4 个 trial 收成示范数据集（20 Hz 的位置、速度与动作）。由于 trial 在达标 tick 结束，每条轨迹只覆盖从初始扰动恢复进带内的过程。`state-ridge` 训练器用岭回归拟合线性状态反馈策略（λ = 10⁻⁵，特征只用训练集归一化），最后一条轨迹留作验证。

**搜索。** 注册名为 `mujoco-coordinate-search` 的训练器实际是对线性增益与偏置的交叉熵方法 [4]，在保存的场景上用 CPU MuJoCo 运行：7 代、每代 18 个高斯候选，每个候选在 3 个训练种子上打分（共 378 次 rollout），保留前 5 名作为精英。每个参数的初始标准差为控制范围的一半（10 N），历代最优候选带入每一代。每 tick 奖励为 −|θ|，处于带内连续段时加 0.2，再在上限内取平均。随后用最优候选在种子 201–210 上 rollout 生成数据集，其中 209–210 是验证 trial。第二个训练任务以第一代子策略为中心（`parent`）重新开始搜索。

**助手操作。** 同一套操作也提供给工作台助手（基于 rungent [5]）和 MCP。助手根据请求填写表单或选择卡，操作者确认审批卡之前不会写入任何东西。

## 4. 设置

| 项 | 值 |
|---|---|
| 项目 | `p-0f5660658ed44926`（CartPole · 演示 2026-11-28） |
| 场景修订 | `scene-20261128T015120345238Z`，来自 `arm/examples/cartpole.xml`（模型 `57e4933f…`） |
| 世界 | Compute Daemon (GPU Host) test A800 虚拟机 [6]，NVIDIA A800-SXM4-40GB，mjlab 1.6.1 + MuJoCo Warp [7][8] |
| 物理与控制 | 物理步长 2 ms，控制 20 Hz，策略推理在 CPU 上 |
| 任务 | `task-1cba9676…`：容差 0.2 rad，驻留 20，上限 120，重置扰动 ±0.6 rad |
| 种子 | 101–104（Lab），105–108（助手复现），111–114（子策略） |
| 搜索训练种子 | 训练器自身随机数生成器下的 101–103；rollout 201–210 |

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

零力基线在资料库中的名字是 `audit-hold-cartpole`。策略记录不公开权重，我们按行为识别它：在每次运行的每个种子上，它的第一个动作都是 0.0。手工增益和 LQR 增益取自用例记录 [1]。

## 5. 结果

### 5.1 Lab 基线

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

只有本地调参的增益通过了全部四个种子。手工增益通过一个种子，LQR 增益一个都没通过；两者都有三个种子的终值误差超过 13 rad，即杆被甩转了圈。LQR 在种子 103 上终值为 0.15 rad，处在带内，但从未连续保持 20 tick。运行 `6529f3a9` 的 trial 0 事后在仿真世界中重新打开，记录的初始观测和第一个动作都得到复现。

### 5.2 数据闭环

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

### 5.3 子策略与父策略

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

模仿子策略与父策略一样 4/4 通过，但在种子 111–113 上晚 14 tick 进入带内，在种子 114 上持平。它只用三条轨迹的 73 帧拟合（种子 104 的 26 帧留作验证，validation MSE 0.163），因此复现了父策略的恢复过程，没有改进它。

### 5.4 两代搜索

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

第二代把最佳奖励从 −2.231 提到 −2.191。按这个尺度，能让杆基本保持直立的策略得分应大于零；−2.2 左右意味着平均角度误差约 2 rad，即杆已倒下。两代子策略在所有评估种子上都未达标，终值误差 1.5–4.1 rad。

### 5.5 助手发起的运行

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

助手在新种子 105–108 上的复现给出同样的分化：调参控制器 4/4，零力 0/4。助手还从运行 `6529f3a9` 收集了数据集（`demo-d729de2d`，中间用选择卡确认策略），并在其上启动了 `state-ridge` 训练（`71ea8559`）。数据集 id 不同，但帧还是那 99 帧；训练得到与操作者那次相同的指标和同一个按内容寻址的检查点 `c49f39cb`，所以资料库里两次训练对应同一个策略。

## 6. 讨论

**负结果说明了什么。** 搜索训练器的失败是有信息量的。它的初始分布每个增益的标准差为 10，预算 378 次 rollout，奖励惩罚角度误差，却没有为摆回带内做奖励塑形。在这个预算下，它找不到手工 PD 几次尝试就能找到的吸引域。第二代从一个失败的中心出发，奖励只改善 2%，没有改变任何结果。模仿子策略受数据所限：大约一百帧恢复过程、在达标处截断、没有长时域的稳定段。两组失败的手工增益也说明了为什么评估必须匹配起点：零力结果在三次 Lab 运行中完全一致，所以表 5.1 中的差异就是控制器之间的差异。

**仿真到 A800 的差距。** 我们没有测量它。调参增益通过了本地每个起点，随后在 A800 上 8/8 通过，但 Lab 记录只保存初始观测的哈希，不保存采样到的角度，无法把本地起点与 A800 trial 一一配对。A800 世界上的评估是确定性的：PD 父策略和第一代子策略在两次独立运行中给出完全相同的达标 tick 和终值误差。

**本研究的局限。** 每次比较只有四个种子，无法区分 4/4 的控制器和成功率 80% 的控制器。在线驱动（第 5 步）在暂停前推进了 1,225 个物理步，约为请求的 60 tick 中的 49 tick，而且在线会话不留账本记录。更早两次在无扰动任务上的 Lab 运行（`5f67d9d9`、`8bca67f9`）因 worker 隧道中断以 Error 结束，它们按这个状态留在账本上。

**更强的协议需要什么。** 每个 trial 记录采样到的初始状态；在 CPU MuJoCo 与 Warp 世界上跑同一批起点；至少 32 个种子并给出通过率的置信区间；给搜索一个与任务尺度相称的预算和初始化；用全时域轨迹训练模仿，包括已固定版本的公开 CartPole 示范数据 [9]。

## 7. 可复现性

每次运行都能在 `/workbench/evaluate?project=p-0f5660658ed44926&run=<id>` 打开并逐 trial 回放；下方链接直达。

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

| 操作 | 账本 id |
|---|---|
| `compare_policies`（Lab） | `6529f3a96d3a4ec8a71f172c99c24703`、`e2511b99e2f74ccbada5b0be8e9ca362`、`9cc6897703bb463395538a0c5d545d6a`、`510e87eec5be4a368041e80d9042c3c9` |
| `collect_dataset` | `demo-8e96c37e…`、`demo-d729de2d…` |
| `start_training` · `state-ridge` | `886c270d181b4754a7505dfaecf2fe00`、`71ea855902e646aeb85c6cd7177df1de` |
| `start_training` · 搜索 | `4f2a2c095000422c8b920d2c2f45e66d`、`7b05dbba196b405fb643cf2e1f6ba173` |
| `compare_policies`（子策略） | `e492f0e0afdd42629cf250ce32357a48`、`78a932452b3a48f482efc0b60b83f710`、`cad1cf75c3994af08113b23bf2092a7d` |

同样的记录可以用 `GET /api/runs/<id>?project=p-0f5660658ed44926`、`GET /api/jobs?project=…` 和 `GET /api/datasets?project=…` 读取。MCP 客户端连 `http://127.0.0.1:8770/mcp` 得到同一套操作。文末「用助手复现」给出逐步操作记录；本地调参脚本见仓库用例说明 [1]。

**用助手复现（2026-11-29）。** 助手按上面的提示在新项目里重做全程：三组增益与零力的对比、模仿子策略对比、两代 coordinate-search 及其对比，全部与原运行逐次一致（手工增益 1/4、LQR 0/4、调参 PD 4/4，模仿子策略在 111–114 上 4/4；搜索两代奖励 −2.2311 与 −2.1913，验证 0/2）。核对后删除了该项目。

## 8. 参考文献

\[1\] Moltori. CartPole 从场景到评估的操作记录（<http://127.0.0.1:8770>，项目 `p-0f5660658ed44926`），2026-11-28。

\[2\] A. G. Barto, R. S. Sutton, C. W. Anderson. Neuronlike adaptive elements that can solve difficult learning control problems. *IEEE Transactions on Systems, Man, and Cybernetics*, 13(5), 1983.

\[3\] Moltori. 操作目录。`docs/catalog.md`。

\[4\] P.-T. de Boer, D. P. Kroese, S. Mannor, R. Y. Rubinstein. A tutorial on the cross-entropy method. *Annals of Operations Research*, 134, 2005.

\[5\] rungent：共享 agent 框架。https://github.com/rungent/rungent

\[6\] Compute Daemon (GPU Host)：test 环境的 GPU 虚拟机（内部服务）。

\[7\] E. Todorov, T. Erez, Y. Tassa. MuJoCo: A physics engine for model-based control. *IROS*, 2012. MuJoCo Warp：https://github.com/google-deepmind/mujoco_warp

\[8\] mjlab. https://github.com/mujocolab/mjlab

\[9\] N. Gavenski. CartPole-v1 expert demonstrations. Hugging Face 数据集 `NathanGavenski/CartPole-v1`，修订 `523ca21d`。
