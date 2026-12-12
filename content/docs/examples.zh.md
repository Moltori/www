---
title: 示例模板与实证研究笔记
description: 秒级跑通内置 00-quickstart 三阶段闭环模板，并查阅真实机器人实证基准与可复现研究笔记。
group: reference
order: 3
---

## 内置 `00-quickstart` 快速起步模板

通过命令行 `molt init ./00-quickstart --template quickstart` 或网页端新建工作区弹窗中的 **Create 00-quickstart**，即可一键生成零外部下载的三阶段示例工作区（默认使用宿主 Python `runtime.kind: python` 直接运行，无需拉取 Docker 镜像）：

- **`nodes/train_policy/`（`task`）：** 训练阻尼非线性摆控制策略，将 `curve.csv` 实时流式推送至 Studio **Training Curve**（`plot`）面板并导出 `policy.json`。
- **`nodes/policy_service/`（`service`）：** 提供带 `model_sha256` 血缘校验的 `GET /health` 与 `POST /act` 推理接口，生命周期自动绑定至 `eval_rollout`。
- **`nodes/eval_rollout/`（`task`）：** 通过本地回环（或跨节点远程调度时的受管中继）请求 `{service.policy_service.url}/act` 完成同种子闭环评测，并将 `metrics.json` 呈现在 Studio **Rollout Eval Matrix**（`eval`）面板。

跑通后，只需以只读模式挂载你自己的机器人仓库（`molt mount src src_repo ./00-quickstart --local /path/to/repo --mode ro`），并将 `nodes/<id>/node.yaml` 切换为 `runtime.kind: container` 指向你的 Dockerfile 与 GPU 数量，即可启用项目级 Docker 网桥隔离并接入正式课题。

## 实证研究笔记

- **CartPole 与伺服摆数据闭环：** 状态透明、易于归因的控制闭环基线：[CartPole 数据闭环](/research/cartpole-data-loop)、[伺服摆模仿学习](/research/servo-pendulum-imitation)。
- **YAM 六自由度桌面操作：** 基于逆运动学教师演示与相机视觉的抓取放置学习：[抓取入筐模仿闭环](/research/yam-bin-imitation)、[YAM 积木入筐](/research/yam-block-into-bin)。
- **Microduck 双足行走：** 在 A800 GPU（512 并行环境）上训练与多次重复验证的速度跟踪步态策略：[Microduck 步态训练](/research/microduck-locomotion)、[Microduck 第四轮迭代](/research/microduck-loop-4)。
- **Agent 驱动工作台实验：** 检验智能体仅凭公开操作目录独立推进完整实验闭环：[Agent 操控工作台实证](/research/agent-operated-workbench)。
