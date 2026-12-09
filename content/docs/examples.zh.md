---
title: 示例世界
description: Moltori 自带的几个世界：CartPole、伺服摆、YAM 机械臂方块入盒、Microduck 双足行走。每个都有完整循环的研究笔记。
group: use
order: 4
---

## CartPole

小车上的倒立摆：四维状态、一个执行器，任何失败都一眼能读懂。适合第一次走完整个循环：手调 PD 和 LQR 控制器、匹配起点评估、把赢家的轨迹变成数据、模仿训练和交叉熵搜索训练子策略。

模板：「从模板新建 → CartPole」。研究笔记：[CartPole 数据闭环](/research/cartpole-data-loop)。

## 伺服摆

单关节伺服摆：把摆杆转到指令角度并停住，是最小的完整数据闭环。适合练习任务定义（目标、容差带、驻留）和模仿训练；研究笔记里，模仿随机目标示教只学会了保持当前角度，模仿目标导向示教则在所有种子上第 31 步通过。

模板：「从模板新建 → 伺服摆」。研究笔记：[伺服摆模仿](/research/servo-pendulum-imitation)。

## YAM 方块入盒

YAM 机械臂把蓝色方块放进红盒。内置一个 IK 教师；学生策略只看复位时的一帧顶视相机画面，用 bin-imitation 从教师的 176 次演示学出，在没见过的摆放上与教师同为 8/8。

研究笔记：[方块入盒模仿闭环](/research/yam-bin-imitation)、[YAM 方块入盒](/research/yam-block-into-bin)。

## Microduck 双足行走

Pollen Robotics 公开的小型双足机器人，按速度指令行走。在 A800 上用 PPO 训练（512 个并行环境），可以从父策略续训；评估按速度跟踪和回放比较。GPU 上的 PPO 不保证可复现，结论要多次重复。

研究笔记：[Microduck 行走](/research/microduck-locomotion)、[Microduck 循环 #4](/research/microduck-loop-4)。

## Agent 操作的工作台

一篇专门检验 agent 能否只通过操作目录把一个问题从场景推到评估的笔记：[Agent 操作的工作台](/research/agent-operated-workbench)。
