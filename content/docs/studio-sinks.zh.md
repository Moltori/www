---
title: Studio、Sinks 与血缘审计
description: 将 3D 轨迹回放、评测矩阵、训练曲线、接触表图与 HITL 交互界面绑定到类型化 Studio 槽位并校验 SHA-256 血缘。
group: use
order: 6
---

Studio 直接打开 `.moltori/flowgraph.yaml` 声明并停靠于 `.moltori/studio.yaml` 的命名输出槽，支持已完成运行与实时流式运行。

{{shot:studio-replay-eval|Moltori v0.1.8 Studio 绑定真实运行产物，展示 Booster T2 3D 回放、评测指标与曲线。}}

## 内置 Sink 类型与解码器

| Sink 类型 | 解码器 / 负载 | 预置演示中的实例 |
|---|---|---|
| `eval` | 基于 `metrics:json` 的 `eval_table` | `Sim2Real Stress Matrix`、`Bimanual Collaboration Eval`、`Closed-Loop VLA vs WAM Matrix` |
| `plot` | `series:csv` / `series:jsonl` 曲线 | `Training Curves`、`Left & Right Arm Training Curves`、`VLA / World / IDM Training Curves` |
| `viewport` | 量化 `trajectory:qpos` / `.traj.json`、PNG 对比图 | `T2 3D Sim2Real Replay`、`YAM 6-DoF 3D Manipulation Replay`、`Held-Out Rollouts Sheet` |
| `ui` / `gate` | 经反向代理嵌入的 `ports.ui` 界面 | `:29100` Viser、`:29200` HITL 标注器、`:29302` VLA/WAM playground |

## 从 CLI 读取同源评测报告

终端与 Agent 可直接读取与 Studio 完全一致的证据数据：

```bash
# 单次运行报告
molt get-workspace-run-report --workspace 01-booster-t2 --run-id "$RUN"

# 基线与候选版本对比差值
molt get-workspace-run-report --workspace 01-booster-t2 --run-id "$RUN" --baseline-id "$BASELINE"
```

## 血缘摘要与队列透明度

评测矩阵的每个单元格均记录 `code`、`env` 与 `input_digests[<port>]`（`sha256`），确保消费者指标与所读取的上游产物严格对应。若恢复训练数据来自评估队列（如 `03-vla-wam` Round 1），显式报告 `cohort_lineage` 以保证留出结论诚实可信。

## 数据集契约：`raw` 与 `dataset:manifest`

- 原生回合目录统一使用 `raw`（生产者、管道与消费者保持一致）。
- 仅在包含整文件 `sha256` 哈希的分片清单上使用 `dataset:manifest`，stage-in 阶段会逐片校验。
- 仓库自定义目录索引格式使用 `custom:<fmt>`。
