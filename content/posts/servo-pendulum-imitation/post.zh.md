## 1. 引言

学习型控制器的失败，常常源于它周围的数据、评测或仿真世界。为了把这些因素逐一分离，我们搭建了 Moltori 所能支持的最小闭环：一个铰链、一个位置伺服、两个示教数据集、一个线性模仿策略，以及一次与"什么都不做"基线的匹配起点对比。

这个闭环里的每个数字都可以手算核对。在最终模型上，模仿无目标的示教失败，模仿目标导向的示教在所有种子上通过。同一闭环的早先一次运行则险些通过，它的逐步轨迹暴露出摆球与支柱之间 5 mm 的重叠。我们把两者都报告出来，因为这个缺陷以及协议发现它的过程，与最终结果同样有启发性 [7]。

## 2. 数据

**格式。** 示教数据是一份 `mujoco.demonstrations.v1` JSON 文档，包含标题、按模型顺序排列的执行器名称、可选的记录频率，以及 2–256 个片段。每个片段逐帧记录 `qpos`、`qvel`、`ctrl` 三个矩阵，并标注 `train` 或 `validation` 划分。校验器要求两种划分齐全、状态维度一致、总帧数不超过 20 000；数据集 ID 是其规范化 JSON 的 SHA-256。

**被控对象。** `arm/examples/pendulum.xml` 只有一个铰链 `pivot`（范围 ±1.3 rad，阻尼 0.12 N·m·s/rad），上面挂着 0.12 kg 的摆杆和 0.26 m 处 0.35 kg 的摆球。驱动它的是 kp = 9 N·m/rad 的位置执行器，物理步长 4 ms [4]。摆球与摆杆合计的重力矩为 G sin θ，其中 G = (0.35·0.26 + 0.12·0.13)·9.81 = 1.046 N·m；关节转动惯量为 0.0267 kg·m²。修正后的模型中，支柱位于 y = 0.10 m，在任何角度下其表面与摆球之间都留有 15 mm 间隙；修正前它位于 y = 0.08 m（见第 6 节）。

**数据集。** 两个数据集都由 `studio/pendulum_demos.py` 生成，以模型自带的伺服为示教者：12 个片段 × 100 帧，频率 25 Hz，最后两个片段留作验证。默认生成*随机目标*数据集，其指令是两个慢速正弦之和，因此不携带任何目标。加 `--reach` 则生成*目标导向*数据集：从 ±0.5 rad 内的起点出发，指令为 0.6 rad 加 ±0.03 rad 的均匀抖动。两者都能由仓库中的模型逐位复现。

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

## 3. 模仿学习

`state-ridge` 训练器拟合从状态 s = (θ, θ̇) 到指令 u 的线性映射。它先用训练集的均值和标准差对每个状态分量做标准化，再以 λ = 10⁻⁵ 对标准化后的斜率做岭回归，偏置不加惩罚，最后把结果换算回原始坐标 [3]。输出是一个 `mujoco.linear.v1` 策略 u = W s + b，在留出片段上以均方误差评分。

这是最简单形式的行为克隆 [1]。线性状态策略可以表示不动点附近的比例–微分控制律，也可以借助偏置表示一个恒定指令；凡是状态无法决定的东西，它都表示不了。如果示教者的指令依赖于策略看不到的目标，那么最优线性拟合就是"给定状态下指令的条件均值"。克隆策略还会漂移到示教分布之外，误差随之累积 [2]。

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

## 4. 任务与评测协议

任务是 `pivot` 上的控制任务：目标 0.6 rad，误差带 0.1 rad，时域 100 个控制步，驻留 10 步，目标类型为 *reach*。一旦角度连续 10 个控制步处于误差带内，试验即判为通过，并在该步结束。试验在私有 Lab 世界中运行（mjlab + MuJoCo Warp，NVIDIA A800），每个控制步包含 12 个物理步（20.8 Hz）；策略推理在 CPU 上进行。

`compare_policies` 让候选策略与对照策略从匹配的起点出发。对每个种子，Lab 分别重置两次试验；若两者初始观测的哈希不一致，这一对试验即被拒绝。对照策略是"保持初始姿态"策略，它下发起始角度作为指令，此处为 0 rad。种子为 `101-104`。

任务的重置抖动为 0，因此每个种子都从静止的 θ = 0 出发，共享同一个观测哈希，物理过程又是确定性的。四个种子是同一起点的四次重复：它们说明结果可复现，而不说明跨起点的稳健性。

## 5. 结果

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

**随机目标子策略（运行 09e555c0）：负结果。** 策略从静止出发下发 −0.0003 rad 的指令，摆最终停在 −0.004 rad。其最终误差为 0.603，保持基线为 0.600。

**目标导向子策略（运行 8fb23920）：正结果。** 策略从第一步起就下发 0.602 rad。摆在第 3 步过冲到 0.89 rad，随后振幅逐渐衰减，从第 22 步起一直处于误差带内。试验在第 31 步通过，这是首次凑满连续 10 步带内的时刻，此时误差为 0.041 rad。保持基线始终停在 0，未通过。

**修正前。** 同一闭环在原始模型上的两个子策略都未通过：随机目标子策略（运行 78aae0ff）最终误差 0.598，目标导向子策略（运行 b2ec1cc5）最终误差 0.130。正是后者的轨迹引出了这次修正。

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

## 6. 分析

**匹配起点轨迹暴露了什么。** 在运行 b2ec1cc5 中，目标导向子策略从第一步起就下发 0.600 rad，摆却以约 0.05 rad/s 的速度缓慢爬升了 86 步，随后猛然甩出，过冲到 0.76 rad，到第 100 步仍在振荡，读数为 0.470 rad。kp = 9 的伺服本应几步之内到达，因此轨迹指向的是世界。用仓库中的模型在 CPU MuJoCo 上重放，与线上轨迹吻合（爬升阶段误差在 0.0004 rad 以内，甩出后在 0.02 rad 以内）。这就排除了 GPU 仿真器和策略本身。

**重叠。** 原来的支柱盒体占据 y ∈ [0.04, 0.12] m，而半径 0.045 m 的摆球在 y = 0 平面内摆动，两者重叠 5 mm。只要 |θ| < 0.235 rad，MuJoCo 就会报告摆球–支柱接触。从重叠区内出发，摆球只能在接触中缓慢"磨"过去；从负方向靠近时，它根本无法进入，被卡在 −0.227 rad。脱离接触后，伺服驱动的是一个轻阻尼振子，ωₙ = √((kp + G cos θ*)/I) = 19.2 rad/s，ζ = 0.12，剩下的 13 步不足以让它稳定下来。同一接触也解释了早先的数据集：随机目标数据中 85 % 的帧里摆球被卡住，角度与指令的相关系数降到 0.27；12 个目标导向示教中只有 5 个最终落在误差带内。关闭摆球接触的本地重放曾预测第 31 步通过，这正是运行 8fb23920 随后在修正模型上得到的结果。

**重力下垂得到证实。** 平衡时伺服力矩与重力矩相抵：kp(u − θ*) = G sin θ*。取 u = 0.600 rad，得 θ* = 0.540 rad，稳态误差 0.060 rad，落在误差带内。运行 8fb23920 测得的 0.041 更小，是因为试验在通过的那一步就结束了，此时摆仍高于平衡位置（0.559 rad，正在下行）。以同一指令继续重放，到第 50 步摆停在 0.540 rad，误差 0.060。目标导向示教最终稳定在 0.534–0.552 rad，与之吻合。

**随机目标子策略为何失败。** 在修正模型上，示教数据是干净的（相关系数 0.97），岭回归得到 u ≈ 1.04 θ：下发当前角度，让摆停在原处。这准确模仿了一个跟随指令的伺服（验证 MSE 0.0075），但指令不携带任何关于 0.6 rad 的信息，所以从静止出发，子策略与基线一样停在 0。

**目标导向子策略为何通过。** 它的指令与状态无关（相关系数 −0.02），所以条件均值是一个常数。岭回归返回偏置 0.602，验证 MSE 0.0003 恰好等于 ±0.03 抖动的方差（0.06²/12）。子策略复现了示教者，而在修正模型上示教者本身就能通过。

**仍待解决的问题。**

1. 下垂。0.060 rad 的偏差在本任务的误差带之内；若误差带小于约 0.06 rad，就需要积分项或前馈 u = target + G sin(target)/kp ≈ 0.66 rad [5]。
2. 独立起点。非零的重置抖动可以让种子 101–104 成为四个不同的起点。
3. 泛化。以目标为条件的策略（把目标拼入状态）可以让多样的目标教会一个到达控制律，而不只是一个常数。
4. 频率。示教以 25 Hz 记录，Lab 以 20.8 Hz 控制，状态反馈策略需要处理这一差异。

## 7. 可复现性

所有标识均属于 http://127.0.0.1:8770 上的项目 `p-e7512447c70f429c`；操作名遵循 Moltori 操作目录 [6]。文末「用助手复现」列出逐步操作记录。

1. 模型与数据：在 `physical-ai-mvp`（提交 `28cd5b8`）中运行 `python studio/pendulum_demos.py` 与 `python studio/pendulum_demos.py --reach`，分别写出 `arm/examples/pendulum-demonstrations.json` 与 `pendulum-reach-demonstrations.json`。
2. 场景：修订 `scene-20261128T173430047842Z`，其 `source.mjcf` 与修正后的 `pendulum.xml` 逐字节一致。
3. `import_dataset`：`demo-0c3777a7…`（随机目标）与 `demo-7012ce69…`（目标导向），与第 1 步生成的文件逐字节一致。
4. `start_training`，训练器 `state-ridge`：作业 `a82608fd…` → 策略 `project:9a120997…`（验证 MSE 0.0075）；作业 `2cbdada0…` → 策略 `project:b8b5864a…`（验证 MSE 0.0003）。
5. `create_task`：coordinate 0，target 0.6，band 0.1，ticks 100，dwell 10，objective reach → `task-7fabbdb5…`。
6. `compare_policies`：传入 `task`，`policy` 分别设为两个子策略，`compare` 设为 `project:4f0a4ed2…`（保持基线），`seeds` 为 `"101-104"` → 运行 `09e555c0a85c41b88052efecfebe9cec` 与 `8fb23920ff8942929abc781c5a036a55`。
7. `get_run`，再用 `GET /api/runs/<id>/trials/<i>` 获取逐步轨迹。

修正前：修订 `scene-20261128T163614197907Z`，数据集 `demo-4cb8db63…` 与 `demo-b997eb07…`，作业 `b9ac47ff…` 与 `14363286…`，任务 `task-49d5846c…`，保持基线 `project:b2060bf1…`，运行 `78aae0ff…` 与 `b2ec1cc5…`。第 6 节的本地重放使用 CPU 上的 MuJoCo 4.0.1 与 `demonstrations.fit`。

**用助手复现（2026-11-29）。** 助手按上面的提示从伺服摆模板建场景、导入两套样例示教、各自训练 state-ridge 并在种子 101–104 上与保持基线对比：目标导向子策略 4/4 通过、误差 0.041 rad，随机目标子策略 0/4、误差 0.6035 rad，与运行 8fb23920 和 09e555c0 逐次一致。助手用内置的 hold 作基线而非部署一条保持策略，结果相同。核对后删除了该项目。

## 8. 参考文献

[1] D. A. Pomerleau. ALVINN: An Autonomous Land Vehicle in a Neural Network. NeurIPS, 1989.  
[2] S. Ross, G. Gordon, J. A. Bagnell. A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning. AISTATS, 2011.  
[3] A. E. Hoerl, R. W. Kennard. Ridge Regression: Biased Estimation for Nonorthogonal Problems. Technometrics, 1970.  
[4] E. Todorov, T. Erez, Y. Tassa. MuJoCo: A Physics Engine for Model-Based Control. IROS, 2012.  
[5] K. J. Åström, R. M. Murray. Feedback Systems: An Introduction for Scientists and Engineers. Princeton University Press, 2008.  
[6] Moltori 操作目录，`docs/catalog.md`。  
[7] Moltori 源码：`physical-ai-mvp/arm/examples/pendulum.xml`、`studio/pendulum_demos.py`、`studio/demonstrations.py`、`studio/experiments.py`、`studio/task_environments.py`。
