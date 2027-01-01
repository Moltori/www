本报告记录 Moltori v0.1.8 内置预置演示 **`02-robotwin`**（`demo-robotwin`，9 次预置运行，冻结蓝图 `verified-robotwin-collab`）的完整消融结果。完整训练配方位于 `Moltori/research-grounding/benchmarks/02-robotwin-asymmetric-collab`。

## 仿真环境与 Stage 2 HITL 策展门控

- **仿真器**：`sapien==3.0.0b1`（PhysX `240 Hz`），双 8-DoF Franka Panda 机械臂 + `036_cabinet/46653`。
- **配对测试集**：30 个配对种子（`1000..1029`，`H=148`），独立训练的 `πL` 与 `πR` 7-DoF 策略。
- **交互门控（`:29200`）**：`48` 条原始回合 → `8` 条人工种子标注 → Agent 批处理分流（`16` `AGENT_ACCEPTED`、`11` `NEEDS_REVIEW`、`13` `AGENT_REJECTED`）→ **`11` 次人工改判**（`63` 条 WebSocket 事件）→ 提交版本快照 `labeled_v1`（待审与未标清零）。

{{grounding:labeler_workbench_preview.png|通过反向代理端口直接嵌入 Studio 的人工交互边界标注器。}}

## `put_object_cabinet`（30 个配对种子）

| 策略组合 | 协作成功率 | 双臂碰撞率 | 关键失效 / 里程碑 |
|---|---|---|---|
| `step0_L + step0_R` | `0.0%`（`0/30`） | `0.0%` | 未训练基线 |
| `iter1_L + iter1_R`（仅自身视角） | `3.3%`（`1/30`） | `93.3%` | `83.3%` 抽屉未开失败，`73.3%` 掉落 |
| `pinned_iter1_L + tweaked_R` | **`70.0%`**（`21/30`） | `86.7%` | 抽屉未开从 `83.3%` 降至 `3.3%`；旧 `iter1_L` 仍导致高碰撞 |
| **`iter2_L + iter2_R`（双方感知）** | **`70.0%`**（`21/30`） | **`0.0%`**（`0/30`） | `93.3%` 开柜成功，双臂零碰撞 |

## `handover_block`（30 个配对种子）

| 策略组合 | 协作成功率 | 双臂碰撞率 | 关键失效 / 里程碑 |
|---|---|---|---|
| `step0_L + step0_R` | `0.0%`（`0/30`） | `0.0%` | 未训练基线 |
| `iter1_L + iter1_R` | `6.7%`（`2/30`） | `80.0%` | `80.0%` 过早松爪掉落，`23.3%` 双爪共握 |
| `pinned_iter1_L + tweaked_R` | `10.0%`（`3/30`） | `83.3%` | `86.7%` 掉落——典型双边耦合瓶颈 |
| **`iter2_L + iter2_R`** | **`40.0%`**（`12/30`） | **`33.3%`** | `60.0%` 空中双爪共握，`30.0%` 掉落 |

## 单臂固定（Pin）的诊断价值

锁定 `iter1_L` 仅迭代 `tweaked_R` 能直接区分单边瓶颈与双边瓶颈：在 `put_object_cabinet` 中，单独改进 `πR` 即可将成功率从 `3.3%` 拉升至 `70.0%`，但碰撞率仍高达 `86.7%`，直到双方感知 `iter2` 才降至 `0.0%`；而在 `handover_block` 中，固定 `iter1_L` 会把上限死锁在 `10.0%`，直观暴露双边时序协同瓶颈。

{{grounding:cabinet_collab.png|SAPIEN 3 上的双臂 put_object_cabinet 配对种子评测回放。}}

{{grounding:collab_ablation.png|放物入柜与空中交接任务上的单臂固定与联合迭代消融对比。}}

{{grounding:handover_collab.png|空中交接任务回放诊断，重点反映双爪共握时序。}}

## 在 Moltori v0.1.8 本地打开

```bash
molt init ./02-robotwin --template demo-robotwin
molt up ./02-robotwin
```
