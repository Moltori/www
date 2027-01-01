本报告记录 Moltori v0.1.8 内置预置演示 **`01-booster-t2`**（`demo-booster-t2`，9 次预置运行，冻结蓝图 `verified-booster-t2-bakeoff`）的完整实证结果。完整 GPU 训练配方位于 `Moltori/research-grounding/benchmarks/01-booster-t2-mimic-bakeoff`。

## 评测配置

- **评测引擎**：CPU C++ MuJoCo `3.17.0`（`dt=0.001 s` / `1000 Hz`，20× 降采样 → `50 Hz` 控制）。
- **留出测试集**：2 段未见动作（`eval_clip_01`、`eval_clip_02`）× 8 个种子（`1000..1007`）= **每格 16 回合**（4 策略 × 3 工况合计 `192` 回合）。
- **跌倒判据**：`trunk_z < 0.55 m OR torso_tilt > 1.00 rad`（`57.3°`）。
- **异构 Python 运行时**：PPO PD 策略运行在 Python `3.12.3`（`mujoco==3.17.0`），`supermimic_t2` 运行在 Python `3.13.18`（可编辑同级仓库 `../mjlab_research` + `mujoco-core==4.0.1`），验证了按阶段容器隔离与 `container_path` 同级挂载能力。

## 生存率与跟踪误差矩阵（每格 16 回合）

| 策略 | `nominal_0ms` | `delayed_15ms_torque_speed` | `delayed_20ms_friction_push` |
|---|---|---|---|
| `untrained_step0` | `0.0%`（`frac 20.1%`, `rmse 0.508 rad`, `3.52 Nm`） | `0.0%`（`frac 19.9%`, `rmse 0.507 rad`, `3.55 Nm`） | `0.0%`（`frac 19.6%`, `rmse 0.507 rad`, `3.42 Nm`） |
| `iter1_naive_pd`（Py 3.12 PPO） | `50.0%`（`frac 63.1%`, `rmse 0.460 rad`, `5.21 Nm`） | `25.0%`（`frac 63.3%`, `rmse 0.447 rad`, `11.30 Nm`） | `0.0%`（`frac 15.1%`, `rmse 0.477 rad`, `14.54 Nm`） |
| `iter2_sim2real_pd`（Py 3.12 加固 PPO） | `31.2%`（`frac 71.6%`, `rmse 0.443 rad`, `6.31 Nm`） | `31.2%`（`frac 75.1%`, `rmse 0.448 rad`, `6.56 Nm`） | `37.5%`（`frac 75.1%`, `rmse 0.448 rad`, `6.89 Nm`） |
| **`supermimic_t2`**（Py 3.13 WM+BPTT） | **`100.0%`**（`frac 100.0%`, `rmse 0.399 rad`, `5.49 Nm`） | **`100.0%`**（`frac 100.0%`, `rmse 0.397 rad`, `5.36 Nm`） | **`81.25%`（13/16）**（`frac 84.3%`, `rmse 0.425 rad`, `6.97 Nm`） |

*（注：`13/16 = 81.25%` 在 Studio 前端四舍五入显示为 `81.3%`，Python 银行家舍入为 `81.2%`。）*

## 核心结论

1. **执行器延迟导致朴素 PD 平均绝对力矩飙升并崩溃**：`iter1_naive_pd` 在标称工况存活 `50.0%`，但在 `delayed_20ms_friction_push` 跌至 `0.0%`，平均绝对力矩（`mean_abs_torque_nm`）从 `5.21 Nm` 升至 `14.54 Nm`。
2. **Sim2Real 域随机化使平均绝对力矩降低 53%**：`iter2_sim2real_pd` 将 `20 ms + push` 下的 `mean_abs_torque_nm` 从 `14.54 Nm` 降至 `6.89 Nm`（`-52.6%`），存活率相比 `iter1_naive_pd` 的 `0.0%` 升至 `37.5%`，存活时长占比从 `15.1%` 跃升至 `75.1%`。
3. **世界模型 BPTT 全工况领跑**：`supermimic_t2` 在 `nominal_0ms` 与 `delayed_15ms_torque_speed` 均为 `100.0%`，在 `delayed_20ms_friction_push` 保持 `13/16`（`81.25%`，`mean_abs_torque_nm = 6.97 Nm`，对比加固 PD `37.5%` 与朴素 PD `0.0%`），且关节 RMSE 最低（`0.399 / 0.397 / 0.425 rad`）。

{{grounding:bakeoff_rollouts.png|Booster T2 同种子回放序列对比图，直观对比基线 PD 策略与 SuperMimic 在留出动作上的表现。}}

{{grounding:training_and_stress.png|C++ MuJoCo 3.17.0 记录的训练曲线与三档物理扰动压力测试结果。}}

## 在 Moltori v0.1.8 本地打开

```bash
molt init ./01-booster-t2 --template demo-booster-t2
molt up ./01-booster-t2
```

{{shot:demo-booster-workbench|在 Moltori v0.1.8 Studio 中直接审阅 01-booster-t2 的 3D 人形回放与抗扰指标。}}
