This report documents the empirical benchmark bundled in Moltori v0.1.8 as **`01-booster-t2`** (`demo-booster-t2`, 9 pre-baked runs, frozen Blueprint `verified-booster-t2-bakeoff`). Full GPU training recipes live in `Moltori/research-grounding/benchmarks/01-booster-t2-mimic-bakeoff`.

## Evaluation setup

- **Judge engine**: CPU C++ MuJoCo `3.17.0` (`dt=0.001 s` / `1000 Hz`, 20× decimation → `50 Hz` control).
- **Held-out cohort**: 2 unseen motion clips (`eval_clip_01`, `eval_clip_02`) × 8 seeds (`1000..1007`) = **16 episodes per cell** (`192` total episodes across 4 policies × 3 stress regimes).
- **Fall criteria**: `trunk_z < 0.55 m OR torso_tilt > 1.00 rad` (`57.3°`).
- **Separate Python runtimes**: PPO PD policies train in Python `3.12.3` (`mujoco==3.17.0`); `supermimic_t2` trains in Python `3.13.18` (`mjlab==1.6.0` editable sibling `../mjlab_research`, `mujoco-core==4.0.1`), demonstrating Moltori's per-stage container isolation and `container_path` sibling mounts.

## Survival & tracking matrix (16 episodes / cell)

| Policy | `nominal_0ms` | `delayed_15ms_torque_speed` | `delayed_20ms_friction_push` |
|---|---|---|---|
| `untrained_step0` | `0.0%` (`frac 20.1%`, `rmse 0.508 rad`, `3.52 Nm`) | `0.0%` (`frac 19.9%`, `rmse 0.507 rad`, `3.55 Nm`) | `0.0%` (`frac 19.6%`, `rmse 0.507 rad`, `3.42 Nm`) |
| `iter1_naive_pd` (Py 3.12 PPO) | `50.0%` (`frac 63.1%`, `rmse 0.460 rad`, `5.21 Nm`) | `25.0%` (`frac 63.3%`, `rmse 0.447 rad`, `11.30 Nm`) | `0.0%` (`frac 15.1%`, `rmse 0.477 rad`, `14.54 Nm`) |
| `iter2_sim2real_pd` (Py 3.12 hardened PPO) | `31.2%` (`frac 71.6%`, `rmse 0.443 rad`, `6.31 Nm`) | `31.2%` (`frac 75.1%`, `rmse 0.448 rad`, `6.56 Nm`) | `37.5%` (`frac 75.1%`, `rmse 0.448 rad`, `6.89 Nm`) |
| **`supermimic_t2`** (Py 3.13 WM+BPTT) | **`100.0%`** (`frac 100.0%`, `rmse 0.399 rad`, `5.49 Nm`) | **`100.0%`** (`frac 100.0%`, `rmse 0.397 rad`, `5.36 Nm`) | **`81.25%` (13/16)** (`frac 84.3%`, `rmse 0.425 rad`, `6.97 Nm`) |

*(Note: `13/16 = 81.25%` displays as `81.3%` under standard half-up rounding in Studio and `81.2%` under Python half-to-even rounding.)*

## Key findings

1. **Actuator delay drives sharp mean torque spikes on naive PD**: `iter1_naive_pd` passes half of nominal rollouts (`50.0%`) but collapses to `0.0%` under `delayed_20ms_friction_push` while mean absolute torque (`mean_abs_torque_nm`) jumps from `5.21 Nm` to `14.54 Nm`.
2. **Sim2Real domain randomization cuts mean absolute torque by 53%**: `iter2_sim2real_pd` trades slight nominal peak survival (`50.0% → 31.2%`) for lower mean absolute torque (`14.54 → 6.89 Nm`, `-52.6%`), lifting `20 ms + push` survival from `0.0%` (`iter1_naive_pd`) to `37.5%` and `frac` from `15.1%` to `75.1%`.
3. **World-model BPTT leads all three regimes**: `supermimic_t2` clears `100.0%` in both `nominal_0ms` and `delayed_15ms_torque_speed`, and holds `13/16` (`81.25%`) under `delayed_20ms_friction_push` (`mean_abs_torque_nm = 6.97 Nm`, compared with `37.5%` for `iter2_sim2real_pd` and `0.0%` for `iter1_naive_pd`) with the lowest joint RMSE (`0.399 / 0.397 / 0.425 rad`).

{{grounding:bakeoff_rollouts.png|Matched-seed Booster T2 rollout contact sheet comparing baseline PD policies against SuperMimic across held-out clips.}}

{{grounding:training_and_stress.png|Training curves and physical perturbation stress-test diagnostics recorded from C++ MuJoCo 3.17.0.}}

## Inspect locally in Moltori v0.1.8

```bash
molt init ./01-booster-t2 --template demo-booster-t2
molt up ./01-booster-t2
```

{{shot:demo-booster-workbench|01-booster-t2 opened directly in Moltori v0.1.8 Studio with 3D humanoid replay and stress metrics.}}
