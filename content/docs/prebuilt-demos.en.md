---
title: Prebuilt Benchmark Demos
description: Inspect 01-booster-t2, 02-robotwin, and 03-vla-wam — three real robotics benchmarks bundled directly inside Moltori v0.1.8.
group: start
order: 2
---

Moltori v0.1.8 bundles three complete, pre-baked benchmark workspaces (`prepared_demos.tar.gz`) directly inside the wheel so you can inspect real 3D rollouts, evaluation matrices, curves, and frozen Blueprints in seconds.

> Re-running stages inside a prebuilt demo exercises FlowGraph scheduling, container or daemon isolation, HITL gates, and scoped HTTP/WS services by re-emitting staged artifacts via `emit_precomputed.py` and `live_web_surface.py`. Full GPU training scripts live in `Moltori/research-grounding`.

## Demo matrix

| Template ID | Workspace | Stages / Pre-baked Runs | Frozen Blueprint(s) | Core Signal |
|---|---|---|---|---|
| `demo-booster-t2` | `01-booster-t2` | 7 stages · 9 runs | `verified-booster-t2-bakeoff` | SuperMimic `100.0%` nominal & 15 ms, `81.25%` (`13/16`) at 20 ms + push |
| `demo-robotwin` | `02-robotwin` | 6 stages · 9 runs | `verified-robotwin-collab` | `iter2` cabinet `70.0%` with `0.0%` arm collisions; HITL `48 → labeled_v1` |
| `demo-vla-wam` | `03-vla-wam` | 10 stages · 12 runs | `round0-d0-baseline`, `round1-d1-recovered` | `vla_v1` & `wam_w1_idm1` reach `20/20` ID & `20/20` OOD at `46.3–53.2 ms` RTT |

## 01 · Booster T2 Humanoid Mimic (`demo-booster-t2`)

```bash
molt init ./01-booster-t2 --template demo-booster-t2
molt up ./01-booster-t2
```

- **Judge engine**: CPU C++ MuJoCo `3.17.0` (`dt=0.001 s` / `1000 Hz`, `50 Hz` control), 2 held-out clips × 8 seeds = **16 episodes per cell**.
- **FlowGraph**: compares `untrained_step0`, `iter1_naive_pd` (Py 3.12 PPO), `iter2_sim2real_pd` (hardened PPO), and `supermimic_t2` (Py 3.13 SuperMimic WM+BPTT) across nominal, 15 ms torque-speed, and 20 ms friction + push stress regimes.
- **Studio panels**: `T2 3D Sim2Real Replay`, `Sim2Real Stress Matrix`, `Training Curves`, `Held-Out Rollouts Sheet`, and `Training & Stress Chart`.

{{shot:demo-booster-workbench|01-booster-t2 running inside live Moltori v0.1.8 Studio with 3D humanoid replay and stress metrics.}}

See the full quantitative breakdown in [Booster T2 Sim2Real Bake-Off](/research/booster-t2-sim2real-bakeoff/).

## 02 · RoboTwin Asymmetric Bimanual + HITL (`demo-robotwin`)

```bash
molt init ./02-robotwin --template demo-robotwin
molt up ./02-robotwin
```

- **Simulator**: SAPIEN `3.0.0b1` (PhysX `240 Hz`), dual 8-DoF Franka Panda arms + `036_cabinet/46653`, 30 matched seeds (`1000..1029`, `H=148`).
- **Interactive curation gate**: embeds a HITL boundary labeler (`:29200`) between collection and training (`48` raw episodes → `8` human seeds → agent triage → `11` human overrides → `labeled_v1`).
- **Studio panels**: `3D Dual-Arm Coordination Replay`, `Bimanual Collaboration Eval`, `Left & Right Arm Training Curves`, and `SAPIEN Rollouts`.

{{shot:demo-robotwin-workbench|02-robotwin Split view combining the asymmetric dual-arm FlowGraph with 3D cabinet collaboration replay.}}

See the full ablation in [RoboTwin Asymmetric Bimanual & HITL Gate](/research/robotwin-bimanual-hitl-gate/).

## 03 · YAM 6-DoF Decoupled VLA / WAM (`demo-vla-wam`)

```bash
molt init ./03-vla-wam --template demo-vla-wam
molt up ./03-vla-wam
```

- **Service mesh**: sensor-only WebSocket contract (`:29300/infer` VLA, `:29301/infer` WAM, `:29302` playground) across 20 ID + 20 OOD matched seeds (`chunk_horizon=16`, `replan_every=8`).
- **Two-round failure recovery**: contrasts Round 0 baseline (`0/20` OOD) against Round 1 failure-mined `D0+D1_delta` recovery (`20/20` ID and `20/20` OOD for both `vla_v1` and `wam_w1_idm1`).
- **Studio panels**: `YAM 6-DoF 3D Manipulation Replay`, `Closed-Loop VLA vs WAM Matrix`, `VLA / World / IDM Training Curves`, and `WAM Imagined vs Actual & D0→D1 Charts`.

{{shot:demo-vlawam-workbench|03-vla-wam Split view showing the 10-stage VLA/WAM service mesh and 3D manipulation replay.}}

See the full analysis in [YAM 6-DoF VLA vs. WAM Failure Loop](/research/yam-vla-wam-failure-loop/).
