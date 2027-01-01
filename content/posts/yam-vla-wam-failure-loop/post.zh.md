本报告记录 Moltori v0.1.8 内置预置演示 **`03-vla-wam`**（`demo-vla-wam`，12 次预置运行，冻结蓝图 `round0-d0-baseline` 与 `round1-d1-recovered`）的完整对比结果。完整训练配方位于 `Moltori/research-grounding/benchmarks/03-vla-wam-server-loop`。

## 纯传感器 WebSocket 服务契约

- **VLA 服务**：`ws://127.0.0.1:29300/infer`
- **WAM 服务**：`ws://127.0.0.1:29301/infer`
- **交互 Playground**：`:29302`
- **评测协议**：20 个 ID + 20 个 OOD 配对种子，`chunk_horizon=16`，`replan_every=8`。

## 完整 10 组策略消融矩阵

| 策略变体 | ID 成功率 | OOD 成功率 | 平均 WS RTT |
|---|---|---|---|
| `vla_step0` | `0/20`（`0.0%`） | `0/20`（`0.0%`） | `61.2 ms` |
| `wam_step0` | `0/20`（`0.0%`） | `0/20`（`0.0%`） | `54.9 ms` |
| `vla_v0_naive` | `6/20`（`30.0%`） | `0/20`（`0.0%`） | `52.5 ms` |
| `vla_v0_coordconv` | `8/20`（`40.0%`） | `0/20`（`0.0%`） | `54.1 ms` |
| `vla_v0`（Round 0） | `20/20`（`100.0%`） | `0/20`（`0.0%`） | `57.9 ms` |
| `wam_v0`（Round 0） | `20/20`（`100.0%`） | `0/20`（`0.0%`） | `54.8 ms` |
| **`vla_v1`（`D0+D1_delta`）** | **`20/20`（`100.0%`）** | **`20/20`（`100.0%`）** | **`46.3 ms`** |
| `wam_w1_idm0`（仅升级世界模型） | `20/20`（`100.0%`） | `0/20`（`0.0%`） | `53.1 ms` |
| `wam_w0_idm1`（仅升级 IDM） | `20/20`（`100.0%`） | `0/20`（`0.0%`） | `55.9 ms` |
| **`wam_w1_idm1`（`D0+D1_delta`）** | **`20/20`（`100.0%`）** | **`20/20`（`100.0%`）** | **`53.2 ms`** |

## 核心工程发现：世界模型与 IDM 必须协同更新

拆解测试 `wam_w1_idm0`（仅更新潜在世界模型）与 `wam_w0_idm1`（仅更新逆动力学 IDM）表明，**单一模块升级均无法恢复 OOD 泛化**（两者 OOD 均为 `0/20`）。唯有在 `D0+D1_delta` 上同步更新两者（`wam_w1_idm1`）方可达到 `20/20`（`100.0%`），与 `vla_v1` 持平。

由于 `D1_delta` 源于 Round-0 评测队列的失效挖掘，Studio 显式展示 `cohort_lineage`，确保恢复声明诚实透明。

{{grounding:wam_imagined_vs_actual.png|WAM 预测未来帧与真实闭环观测帧按时间步严格对齐对比。}}

{{grounding:d0_vs_d1_comparison.png|Round-0 基线（OOD 0/20）与 Round-1 D1 失效恢复（OOD 20/20）在 VLA 与 WAM 变体上的对比。}}

{{grounding:language_sensitivity_probe.png|语言敏感性探针测试，验证策略对不同留出指令的真实响应。}}

## 在 Moltori v0.1.8 本地打开

```bash
molt init ./03-vla-wam --template demo-vla-wam
molt up ./03-vla-wam
```
