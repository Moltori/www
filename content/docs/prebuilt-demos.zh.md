---
title: 预置基准演示
description: 完整拆解 Moltori v0.1.8 随包内置的三套真实机器人基准工作区：01-booster-t2、02-robotwin 与 03-vla-wam。
group: start
order: 2
---

Moltori v0.1.8 在 wheel 内置了三套已预编译、已完成运行的基准工作区（`prepared_demos.tar.gz`），几秒内即可在 Studio 中审阅真实 3D 回放、评测矩阵、曲线与冻结蓝图。

> 在预置演示内重跑阶段会通过 `emit_precomputed.py` 与 `live_web_surface.py` 回放暂存产物，用于完整验证 FlowGraph 调度、容器/守护进程隔离、HITL 门控与作用域服务。完整 GPU 训练源码位于 `Moltori/research-grounding`。

## 演示总览

| 模板 ID | 工作区 | 阶段 / 运行 | 冻结蓝图 | 核心实证指标 |
|---|---|---|---|---|
| `demo-booster-t2` | `01-booster-t2` | 7 阶段 · 9 次运行 | `verified-booster-t2-bakeoff` | SuperMimic 标称与 15 ms 均为 `100.0%`，20 ms + 推扰 `81.25%`（`13/16`） |
| `demo-robotwin` | `02-robotwin` | 6 阶段 · 9 次运行 | `verified-robotwin-collab` | `iter2` 放物入柜 `70.0%` 且 `0.0%` 双臂碰撞；HITL `48 → labeled_v1` |
| `demo-vla-wam` | `03-vla-wam` | 10 阶段 · 12 次运行 | `round0-d0-baseline`, `round1-d1-recovered` | `vla_v1` 与 `wam_w1_idm1` 实现 `20/20` ID 与 `20/20` OOD（`46.3–53.2 ms` RTT） |

## 01 · Booster T2 人形模仿（`demo-booster-t2`）

```bash
molt init ./01-booster-t2 --template demo-booster-t2
molt up ./01-booster-t2
```

- **评测引擎**：CPU C++ MuJoCo `3.17.0`（`dt=0.001 s` / `1000 Hz`，`50 Hz` 控制），2 段留出动作 × 8 种子 = **每格 16 回合**。
- **对比矩阵**：横向对比 `untrained_step0`、`iter1_naive_pd`（Py 3.12 PPO）、`iter2_sim2real_pd`（加固 PPO）与 `supermimic_t2`（Py 3.13 SuperMimic WM+BPTT）在标称、15 ms 转矩-速度、20 ms 摩擦加推扰下的生存率。
- **Studio 面板**：`T2 3D Sim2Real Replay`、`Sim2Real Stress Matrix`、`Training Curves`、`Held-Out Rollouts Sheet` 与 `Training & Stress Chart`。

{{shot:demo-booster-workbench|Moltori v0.1.8 Studio 中的 01-booster-t2 实景，展示 3D 人形回放与抗扰指标。}}

完整定量分析见 [Booster T2 仿真到现实横向评测](/research/booster-t2-sim2real-bakeoff/)。

## 02 · RoboTwin 非对称双臂 + HITL（`demo-robotwin`）

```bash
molt init ./02-robotwin --template demo-robotwin
molt up ./02-robotwin
```

- **仿真器**：SAPIEN `3.0.0b1`（PhysX `240 Hz`），双 8-DoF Franka Panda + `036_cabinet/46653`，30 个配对种子（`1000..1029`，`H=148`）。
- **人工策展门控**：在采集与训练间嵌入 HITL 边界标注器（`:29200`），完成 `48` 条原始回合 → `8` 条种子 → Agent 分流 → `11` 次人工改判 → `labeled_v1`。
- **Studio 面板**：`3D Dual-Arm Coordination Replay`、`Bimanual Collaboration Eval`、`Left & Right Arm Training Curves` 与 `SAPIEN Rollouts`。

{{shot:demo-robotwin-workbench|Moltori v0.1.8 分屏中的 02-robotwin 双臂协作 FlowGraph 与 3D 放物入柜回放。}}

完整消融分析见 [RoboTwin 非对称双臂协作与 HITL 门控](/research/robotwin-bimanual-hitl-gate/)。

## 03 · YAM 6-DoF 解耦 VLA / WAM（`demo-vla-wam`）

```bash
molt init ./03-vla-wam --template demo-vla-wam
molt up ./03-vla-wam
```

- **服务网格**：纯传感器 WebSocket 协议（`:29300/infer` VLA、`:29301/infer` WAM、`:29302` playground），在 20 ID + 20 OOD 配对种子上评测（`chunk_horizon=16`, `replan_every=8`）。
- **两轮失效恢复**：对比 Round-0 基线（OOD `0/20`）与 Round-1 失效样本恢复 `D0+D1_delta`（`vla_v1` 与 `wam_w1_idm1` 均为 ID `20/20`、OOD `20/20`）。
- **Studio 面板**：`YAM 6-DoF 3D Manipulation Replay`、`Closed-Loop VLA vs WAM Matrix`、`VLA / World / IDM Training Curves` 与 `WAM Imagined vs Actual & D0→D1 Charts`。

{{shot:demo-vlawam-workbench|Moltori v0.1.8 分屏中的 03-vla-wam 10 阶段服务网格与 3D 操作回放。}}

完整分析见 [YAM 6-DoF VLA 与 WAM 失效恢复闭环](/research/yam-vla-wam-failure-loop/)。
