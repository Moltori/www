## 1. 引言

我们对工作台的前两个探针是倒立摆和机械臂，几百次试验就能回答大部分问题。足式机器人的检验更严格。行走策略要在数千个并行世界中用强化学习训练，在与训练时不同的仿真器中评估，评判标准是持续数秒的行为，而不是单个成功标志。如果工作台能把一台行走机器人从公开资产一路带到训练、导出、回放和对比，并且每个数字都能追溯到一条已存储的运行记录，那么我们计划放到工作台上的大部分任务它也能承载。

我们选择了 Pollen Robotics 的 Microduck：一台 14 关节的小型双足机器人，训练代码、舵机模型和行走策略全部公开 [1][2][3]。「可由公开资料复现」具体有四层含义：机器人、任务和奖励取自 Pollen 仓库的固定修订版本；参考策略是 Pollen 发布的 `alpha_walking.onnx`，用 SHA-256 校验；训练在我们自己的硬件上从随机权重开始，不接触 Pollen 的检查点或日志；判定策略能否行走的评估，使用 Pollen 自己为真机准备的 CPU 回放循环，并由单元测试检查它与 Pollen `infer_policy.py` 的结果逐位一致。模型采用 CC BY-NC-SA 4.0 许可，代码采用 Apache-2.0；我们仅在本地用于研究。

本文报告这一过程需要什么、发现了什么。多数发现是失败，我们如实记录。

## 2. 任务与运行时

任务描述 `microduck-flat` 规定了 61 维观测（机体角速度、投影重力、14 个相对关节位置、14 个关节速度、上一步原始动作、速度指令以及头部与机体姿态指令）和 14 维动作（相对站立姿态的关节偏移），控制频率 50 Hz。一次评估试验执行一段连续日程：站立 50 个决策步，以 0.30 m/s 前进 120 步，以 0.6 rad/s 转向 100 步，停止 80 步。通过条件是：各阶段平均前进误差不超过 0.075 m/s，转向误差不超过 0.42 rad/s，停止时速度低于 0.09 m/s，且躯干高度始终不低于 0.065 m、竖直分量不低于 0.5。

日程中前进阶段最初的指令是 0.12 m/s，第 3 节说明了修改的原因。

这里涉及两套运行时，本文很大一部分内容都关于两者之间的差距（图 1）。训练与**原生**评估使用单卡 A800 上的 mjlab 1.6.1 与 MuJoCo Warp 3.11，执行器模型沿用上游任务配置；原生评估包含四个相互独立的用例（站立、前进、后退、转向），每个用例单独复位。**回放**在 MuJoCo 3.11 CPU 上运行单个世界，使用 Pollen 的 BAM XL330 舵机模型 [3] 和单线程 ONNX Runtime。这是 Pollen 上真机之前使用的循环，也是 [localhost:8770](http://127.0.0.1:8770) 场景页行走视图与评估页回放驱动的循环（需 Compute Daemon (GPU Host) 登录）。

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

## 3. 参考策略

Pollen 发布的策略（SHA-256 `e36332d3…`）是自然的基线。第一次匹配运行（`551994de`，种子 1–4）使用原来的 0.12 m/s 前进指令，已发布策略没有行走，所有种子的前进阶段平均速度都低于 0.001 m/s。从复位开始的自由运行证实了这一点：0.12 m/s 下 300 个决策步只前进 6.6 mm，0.30 m/s 下前进 0.585 m 且不摔倒（图 2）。

我们先怀疑是自己的回放有问题，结果不是。同样的现象出现在 Pollen 自己的 `infer_policy.py` 主循环中，而我们的运行时与它逐位一致；Pollen 键盘控制中「向前走」请求的正是 0.30 m/s。Pollen 关于该策略的笔记在其基准中记录了类似的响应曲线：指令 0.4 m/s 实际约 0.17 m/s，原地以 0.6 rad/s 转向几乎没有响应 [4]。也就是说，该策略在 0.12 到 0.30 m/s 之间某处存在指令死区，死区以上的增益也远小于 1。

因此我们把日程的前进指令改为 0.30 m/s，即机器人作者自己使用的数值。转向仍然很弱：从复位开始，0.6 rad/s 指令在 300 个决策步内只带来约 0.09 rad 的转角，之后机器人停稳；在评估日程中，转向紧接在行走之后，测得角速度为 0.19–0.28 rad/s。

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

## 4. 通过工作台训练

训练使用已注册的配方 `microduck-velocity-ppo`（第 2 版）：在 mjlab [6] 上运行 RSL-RL PPO [5]，裁剪系数 0.2，熵系数 0.01，15% 的指令样本用于转向，不加额外偏航奖励。作业从训练页面提交，参数为种子、并行环境数、更新次数和不超过 2 700 s 的时限。每次更新在每个环境中采集 24 次转移。作业完成后，训练进程导出已折叠观测归一化的 ONNX 策略并运行原生评估；网关逐一校验产物的校验和，然后才在场景与评估中提供该子策略。续训会加载父作业的完整检查点，包括优化器状态和课程计数器，请求的更新次数为新增次数。

我们先运行了一个 3 次更新的冒烟作业（`bb22cc33`），然后是图 3 中的三个作业。图 8 为线上工作台中循环 #3 与 1600 次父策略对 Pollen 的评估页截图。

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
```32 次更新的作业用于检查流程；600 次更新的作业是在单次预算内留有余量的最大从零训练；续训作业在其基础上再加 1 000 次更新，累计 1 600 次。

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

学习曲线（图 4）是行走类 PPO 的典型形态：先有一段较长的平台期，策略在学习保持直立；然后在第 300 到 500 次更新之间上升，回合长度从约 100 步增至约 600 步。续训延续了这条曲线：奖励在累计第 935 次更新首次超过 83，在第 1 461 次达到峰值 95.3，最终为 77.4。512 个环境下的稳态吞吐约为每秒 8 000 次转移。600 次与 1 600 次更新后的原生前进速度完全相同（0.139 m/s），也就是说，追加的 1 000 次更新提高了训练奖励，却没有改变这一指标。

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

## 5. 评估

**协议。** 每次评估运行在种子 1–4 上将候选策略与已发布策略配对。种子只决定初始朝向（在 ±0.04 rad 内均匀采样）；每次试验记录初始状态的哈希，因此配对试验从同一状态出发。回放是确定性的：已发布策略在 0.30 m/s 下的试验，在包含它的三次运行中完全一致。每个阶段报告测得的前进速度 `vx`（m/s）和偏航角速度 `wz`（rad/s），取阶段平均。

**原生结果**（图 5）。32 次更新的子策略在 0.12 m/s 下只会站着不动。600 次与 1 600 次更新的子策略在 0.30 m/s 指令下都以 0.139 m/s 前进，但都无法静止站立：站立指令下仍以 0.06–0.07 m/s 向前漂移，偏航角速度达 ±0.16–0.17 rad/s。后退只有 −0.02 到 −0.03 m/s；0.6 rad/s 的转向指令下，子策略转速为 0.16–0.17 rad/s，其中 600 次更新的子策略方向相反。这些试验无一通过。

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

**回放结果**（图 6）。已发布策略在所有种子上都完成了四个阶段而未摔倒，前进速度 0.110–0.114 m/s。32 次更新的子策略速度更快（0.18 m/s），但以 1.48 rad/s 原地打转，所有种子都在进入前进阶段 55 步后摔倒。600 次更新的子策略在原生评估中能走，但站立 50 步之后就完全不动。1 600 次更新的子策略在站立之后能起步，前进 0.087–0.095 m/s，转向 0.18–0.22 rad/s，从不摔倒。它是第一个在回放中表现接近参考策略的训练子策略。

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

阶段平均值掩盖了策略的运动方式。关节速度是记录观测的一部分，因此每次试验都带有逐步的电机活动记录。图 7 绘制了种子 1 的关节速度均方根。已发布策略在站立（0.05 rad/s）和停止（0.12 rad/s）阶段几乎静止，中间阶段活跃。子策略-600 在站立阶段调整重心（0.33 rad/s），之后整段试验冻结不动。子策略-1600 在每个阶段（包括站立）都以约 1.3–1.5 rad/s 持续迈步：平均来看它直立且没有位移，实际上却在原地踏步。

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

## 6. 发现

**参考策略存在指令死区。** 已发布策略对 0.12 m/s 没有响应。指令低速的基准会把它判为不会走路，这与事实不符。指令幅值是任务定义的一部分，选取它需要先测试参考策略，而不能直接从取值范围里抄一个数。

**由站到走是一项独立技能。** 原生评估在每个用例前复位，从不要求策略从稳定站姿起步。子策略-600 复位后立即可以行走，站立 50 步后却失败。我们核实了这是策略本身的性质，与导出无关：子策略与已发布策略共享相同的 61 维观测布局、关节顺序、站立姿态和内嵌归一化；从检查点重新导出得到的 ONNX 与原文件逐字节一致；PyTorch 与 ONNX 的动作差异在 7.2×10⁻⁷ 以内。在 CPU 上种子 0 的条件下，它复位后立即行走的平均速度为 +0.091 m/s，站立之后为 −0.0003 m/s；已发布策略在同样的站立之后达到 +0.096 m/s。

**仿真间差距是双向的。** 每个子策略的原生与回放结果都不一致。子策略-32 在原生评估中不动，在回放中却会走、打转并摔倒；子策略-600 原生能走，回放中冻结；子策略-1600 与子策略-600 原生前进速度相同，在回放中却能走。两套运行时在执行器模型（BAM 与训练执行器）、复位方式和评估协议上都不同，现有数据还无法把差距归因于其中任何一项。

**容限连参考策略本身都过不了。** 已发布策略在回放中的前进误差为 0.19 m/s，约为 0.075 m/s 容限的 2.5 倍；转向误差 0.32–0.41 rad/s，刚好落在 0.42 以内。机器人自己的部署策略通过率为 0/4，说明阈值标定有误，不能据此认为参考策略不会走路。

## 7. 讨论

一个对这台机器人公平的基准，还缺少几样东西：容限应当标定到已发布策略能够通过，或者按参考策略实测增益的相对值给出；原生评估在独立复位之外，还需要一个先站后走的连续用例；静止站立的评分应同时考虑关节活动和机体速度；每项结论都应在两套运行时中同时报告，因为二者互相无法预测。

训练方面，单次 2 700 s 预算内有三个方向可做：设计从零指令过渡的指令课程，让由站到走在训练中出现；参照 Pollen 自己的配方，对 BAM 的摩擦、阻尼和齿隙参数做域随机化；以及更长时间的续训，因为 1 600 次更新时奖励仍在上升。Pollen 的笔记提醒，训练更久并不能修复偏航 [4]，转向问题可能需要改动奖励或指令分布，而不只是增加更新次数。

## 8. 可复现性

以下操作均在工作台操作目录中，可从界面、助手和 MCP 调用；项目 `microduck`，任务 `microduck-flat`。研究笔记页底部的「用助手复现」会发送等价的自然语言任务与操作记录。

1. `interaction_catalog`：任务、策略、作业和运行。
2. `interaction_train`，配方 `microduck-velocity-ppo`，种子 11，128 环境 × 32 次更新 → 作业 `c455b5ca03714fda97d3edc2645f5df4`，策略 `7f609dc5…`。
3. `interaction_evaluate`，后端 `cluster`，子策略-32 对比 `e36332d3…`，种子 1–4；前进 0.12 m/s → 运行 `551994deaadd407b81c2ed3cec3c9174`；前进 0.30 m/s → 运行 `889c9dc3dba34d1c8bd4747495e3c336`。
4. `interaction_train`，种子 21，512 环境 × 600 次更新 → 作业 `ed6332de6e444a32beb7d3ef5914941d`，策略 `619dba9b…`；评估 → 运行 `4287063113a6485ebfb18641bee47bb4`。
5. `interaction_train`，父作业 `ed6332de…`，新增 1 000 次更新 → 作业 `c1c3e8e696ec44f89232406fd1c900a2`，策略 `5b70b1ff…`；评估 → 运行 `85ba52f4bae24e34b28457a0ea68bc22`。
6. `interaction_trace`（运行，试验）读取逐步观测；`interaction_native` 与 `interaction_artifact`（`progress.jsonl`、`metrics.json`）读取原生轨迹和学习曲线。

本地在 `physical-ai-mvp` 下运行 `python -m unittest discover -s tests -p 'test_microduck_runtime.py'`，检查回放与 Pollen `infer_policy.py` 的一致性；`test_microduck_export.py` 检查导出布局，并固定记录由站到走的失败。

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

## 9. 参考文献

[1] Pollen Robotics. *microduck_rl*，修订版本 `0daab160d3fb1c2cbaba16a4a19052f36709dd9e`。https://github.com/pollen-robotics/microduck_rl  
[2] Pollen Robotics. *microduck-policies*，`alpha_walking.onnx`，修订版本 `d5a8b55033e157f1af2ed6bd5c1e435b770a8ee0`，SHA-256 `e36332d383997d51401897734cd3e79cf5038406feddb18b4d57ecfb141daa6c`。https://huggingface.co/pollen-robotics/microduck-policies  
[3] Rhoban. *BAM: Better Actuator Models*，修订版本 `62bd8ce12154340be97e06f7f41a0ca8f116d967`。https://github.com/Rhoban/bam  
[4] Pollen Robotics. [1] 中的 `docs/velstand_policy.md`：velstand 系列策略与 `alpha_walking` 锚点策略的笔记。  
[5] Robotic Systems Lab, ETH Zurich. *RSL-RL*（rsl-rl-lib 5.4.2）。https://github.com/leggedrobotics/rsl_rl  
[6] *mjlab* 1.6.1。https://github.com/mujocolab/mjlab  
[7] Google DeepMind. *MuJoCo* 与 *MuJoCo Warp* 3.11.0。https://github.com/google-deepmind/mujoco_warp
