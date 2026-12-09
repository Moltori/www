## 1. 引言

一个面向物理 AI 的工作台，只有在陌生人能够重建其结果时才值得信任。我们的第一个探针 CartPole 检验的是：一个平衡控制器能否从笔记本电脑迁移到 GPU 世界后依然有效 [5]。那个任务没有接触、没有物体，除了"保持竖直"之外也没有完成的概念。操作任务是自然的第二个探针：夹爪必须建立并断开接触，一个自由刚体必须被搬运到新位置，而成功与否只能在控制器松手之后判定。

本文报告 YAM 机械臂上的一个单臂抓放任务：拿起蓝色方块，放进红色盒子。本文同时报告一件不那么显眼、但我们视为核心论点的事情。该用例首次构建时的归档在一次裸金属重新部署中丢失。2026-11-28，本文涉及的全部策略都由仓库中的脚本与公开资产在一台 Compute Daemon (GPU Host) A800 虚拟机上重新生成，计算耗时不到三分钟，随后在线上工作台（http://127.0.0.1:8770，Compute Daemon (GPU Host) 登录）完成评估 [3]。评估运行记录的 SHA-256 摘要与仓库中文件的摘要一致。因此下文的一切都可以从公开来源重建，每个数字都可以在 localhost:8770 上打开查看。

我们研究三个控制器：逆运动学（IK）教师、从教师成功回合中蒸馏得到的学习克隆，以及属于另一个更简单族系的视觉到达策略。教师与克隆在全部四个匹配起点上都完成了放置。第 6 节会谨慎说明这种一致性能证明什么、不能证明什么。

## 2. 场景与任务

**机器人。** 机械臂采用 mjlab 资产库中打包的原版 I2RT YAM，关节结构、夹爪联动、初始姿态和位置执行器均未改动 [1][2][7]。I2RT 模型以 MIT 许可证发布，许可证文本随每个保存的场景包一同分发。物理仿真在 MuJoCo Warp 上的 mjlab 1.6.1 中以 2 ms 步长运行；每个控制步执行 25 个物理步，即 20 Hz 控制。

**场景编辑。** 一段简短脚本在原版模型上做修改而非替换：在 (0.32, −0.105) m 放置一个 4.6 × 3.0 × 3.6 cm 的方块（35 g，摩擦系数 1.4）；在 (0.32, 0.095) m 处添加一个外形 12.6 × 11.4 cm 的带壁盒子；让机械臂停在远离方块的位置；把俯视相机设为从 0.72 m 高处垂直向下；并为接触操作提高伺服增益（六个关节刚度依次为 120、180、150、45、35、24，指尖滑轨为 1 100）。本文使用的保存版本为 `scene-20261128T164237019984Z`，模型摘要 `043a0587…`。

**任务判据。** 成功只依据自由方块本身判定，与机械臂状态无关。判据每个控制步计算一次；当所有条件在持续窗口内都成立后，首个满足的控制步记为通过。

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

抬升条件排除了把方块沿桌面推入的做法；释放与静置条件排除了把方块搬到盒子上方后一直夹着不放的策略。

## 3. 控制器

**IK 教师。** 教师是一个按阶段编排、内含学习得到的逆运动学映射的控制器。八个定时阶段（接近、下降、抓取、抬升、搬运、下放、释放、撤离）各自给出位于方块或盒子上方的笛卡尔目标及夹爪指令。为把目标转换为关节目标，`fit_bin.py` 在工作空间中采样 2 600 个点，对竖直向下的抓取姿态求解阻尼最小二乘 IK，保留在 1.5 mm 与 0.012 rad 以内收敛的 2 502 个解，并为每个解加上重力补偿。我们用 96 个固定随机 tanh 特征加岭回归读出层拟合其中 2 144 个解；在留出的 358 个解上，关节均方根误差为 5.2 × 10⁻⁴ rad。运行时，教师对 192 × 144 的俯视图像做颜色分割，经相机模型反投影得到两个物体的位置，并对每个关节的单步变化做限幅。

**学习学生。** 仓库脚本 `clone_bin.py` 与工作台训练器 `bin-imitation` 执行同一流程：在 CPU MuJoCo / OSMesa 上让教师在 176 个随机布置上运行（方块偏移至多 ±3.6 cm，盒子至多 ±1.8 cm），保留所有通过判据的回合：176 个中 176 个通过，共 26 752 个控制步。学生只看俯视图像在复位时给出的四个坐标和当前回合步数，经 40 个随机 tanh 特征与岭回归预测包括夹爪在内的全部七个驱动目标；阶段表与 IK 都不参与它的指令。导出前须在 20 个新采样的 CPU 回合上达到至少 16/20 通过；本文离线拟合为 20/20。完整闭环记录见[《YAM 方块入盒模仿闭环》](/research/yam-bin-imitation)。在评估中，教师与学生都以 Torch 运行在承载物理仿真的同一块 A800 上。

**视觉到达。** `fit_yam.py` 在默认桌面场景上拟合另一族策略：从蓝色立方体的图像质心到其上方 10 cm 处重力补偿关节目标的三次回归，训练数据为 460 个渲染的 IK 示范，各关节均方根误差约在 5 × 10⁻³ 到 1.6 × 10⁻² rad 之间。它只到达、不抓取，以 HTTP 端点提供服务，模式为 `yam.front.reach.v1`，也就是用户自带控制器需要实现的接口。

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

## 4. 评估协议

我们用 `compare_policies` 在种子 101–104 上比较教师与克隆 [4]。对每个种子，Lab 复位一个独立世界，按种子对方块起始位置施加偏移，并让两个控制器从同一状态出发。轨迹记录了初始观测的哈希；每个种子下教师与克隆的哈希完全相同，因此两次试验是匹配的。在这四个种子下，方块起始位置距盒中心 18.4 至 22.8 cm（名义值 20 cm）。每个控制器运行 152 个控制步（7.6 s），即教师阶段表的长度。

有一个协议错误值得记录。我们的第一次运行（`a537edf2…`）没有指定时长，沿用了评估默认的 20 步。回合结束时两个控制器都还处在接近阶段，方块没有移动，八次试验全部判为未达标。这次运行保留在账本中：它说明判据不会奖励未完成的回合，也说明时长应当写进任务定义，而不应依赖调用者记得传入。

## 5. 结果

在 152 步时长下（运行 `317a5b73…`），教师与克隆各自 4/4 通过。八次试验全部以方块被抬升、位于盒内、静置且已释放结束。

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

克隆最终离盒中心略近（0.57–0.77 cm，教师为 0.71–0.84 cm），且在每个种子上都于第 138 步满足判据；教师分别在第 138、145、138、143 步满足。四个种子不足以把这些差异与噪声区分开，我们不将其解读为克隆优于教师。

逐步轨迹让操作过程清晰可见。以种子 101 为例：方块初始静置于 1.8 cm 高度，第 62 步被抬过 7.5 cm 阈值，搬运中最高约 13 cm，第 84 步进入盒子投影范围，约第 132 步下放并释放，最终静置于盒底 2.4 cm 处。教师与克隆的曲线几乎重合。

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

每次试验进行 76 次推理调用，每次返回两个动作；轨迹记录的每次调用耗时中位数约 105 ms。物理仿真与两个策略报告的设备相同，均为 NVIDIA A800-SXM4-40GB。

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

## 6. 讨论

**结果说明了什么。** 一个由公开资产和几百行脚本组装的教师能在 GPU 物理中可靠地放置方块；一个只用该教师回合拟合的克隆，在未见过的匹配起点上复现了这一行为，而且夹爪动作是学出来的，而非脚本给定。结合第 1 节，这正是我们要检验的性质：原始产物丢失后，该用例可以完全从公开来源端到端重建，且重建的检查点与被评估的检查点逐位一致。

**结果没有说明什么。** 四个种子上的一致成功，检验的是教师自身分布内的蒸馏质量，而非视觉运动能力。克隆只在复位时读取一次图像；除向实测关节方向的限幅外，它在时间上是开环的，因此无法在抓取滑脱或方块被移动后重新规划。它的训练布置覆盖了评估布置，每个控制器四次试验对失败率的约束也很宽松。一切都在仿真中：方块是刚体，摩擦是设定值，相机是理想的。视觉到达策略已经拟合并提供服务，但尚未在 Lab 中与保持基线对比评估。

**下一步。** 三个实验可以加强结论。第一，用真实遥操作数据替代仿真示范：公开 YAM 数据集 `Dimios45/yam-pick-duster-200` 包含 200 个把蓝色掸子放进红盒的回合，含 25 Hz 的俯视与腕部 RGB 以及七维关节空间动作 [6]；使用它需要相机标定、夹爪映射以及重采样到 20 Hz。第二，在定位完成后扰动方块，当前形式的克隆预计会失败。第三，留出训练范围以外的布置，报告随距离变化的成功率曲线，而不只是一个计数。

## 7. 可复现性

| 项目 | 值 |
|---|---|
| 场景脚本 | `physical-ai-mvp/arm/bin_scene.py` |
| 教师 | `python studio/fit_bin.py runs/yam-lab/reference.zip arm/bin-policy.json` → `2ad81ef4…` |
| 学生（离线） | `python studio/clone_bin.py …` → `9d69966d…`；工作台上为训练器 `bin-imitation` |
| 视觉到达 | `python studio/fit_yam.py project.zip studio/yam-reach.json` → `a8b224ff…` |
| 场景版本 | `scene-20261128T164237019984Z`（模型 `043a0587…`） |
| 评估运行 | `317a5b731cc04dc98d11db4e552712b3`（152 步）、`a537edf2ab324f3ab0809998aa017407`（20 步） |
| 世界 | Compute Daemon (GPU Host) A800 虚拟机，mjlab 1.6.1，MuJoCo Warp，20 Hz 控制 |

所用操作为 Moltori 目录中的 `list_scenes`、`list_policies`、`compare_policies`、`get_run` 与 `get_trial`，可通过工作台、助手以及 MCP 调用 [4]。文末 **用助手复现** 可把本评估在新项目中重跑一遍。每条试验轨迹包含俯视帧、实际施加的动作、方块高度以及四个判据标志。

**用助手复现（2026-11-29）。** 助手按上面的提示把 YAM 修订复制进新项目，用 bin-imitation 训练学生（教师 176/176，留出 20/20），在种子 101–104、152 步、容差 4 下与 IK 教师对比：教师与学生都是 4/4。这里的学生是工作台训练的学生（检查点 91c8b5d5…），参考运行 317a5b73 对比的是离线拟合的 worker:bin-clone；两者结论相同。核对后删除了该项目。

## 8. 参考文献

[1] I2RT YAM 机械臂模型，mjlab 资产库（`mjlab/asset_zoo/robots/i2rt_yam`），MIT 许可证。https://github.com/mujocolab/mjlab/tree/main/src/mjlab/asset_zoo/robots/i2rt_yam  
[2] mjlab：基于 MuJoCo Warp 的 GPU 加速机器人学习，v1.6.1。https://github.com/mujocolab/mjlab  
[3] Moltori，`physical-ai-mvp/README.md`（"Blue block into red bin"）与仓库 `README.md`（"Built-in policies"）。  
[4] Moltori 操作目录，`docs/catalog.md`。  
[5] Moltori 研究笔记《CartPole 线上基线实验与数据闭环》及案例记录 `docs/cases/cartpole-live.md`（2026-11-28）。  
[6] Dimios45，*yam-pick-duster-200*，Hugging Face 数据集。https://huggingface.co/datasets/Dimios45/yam-pick-duster-200  
[7] Google DeepMind，MuJoCo Menagerie：高质量 MuJoCo 机器人模型集合。https://github.com/google-deepmind/mujoco_menagerie
