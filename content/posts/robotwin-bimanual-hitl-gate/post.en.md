This benchmark ships inside Moltori v0.1.8 as **`02-robotwin`** (`demo-robotwin`, 9 pre-baked runs, frozen Blueprint `verified-robotwin-collab`). Full training recipes live in `Moltori/research-grounding/benchmarks/02-robotwin-asymmetric-collab`.

## Environment & Stage 2 HITL curation gate

- **Simulator**: `sapien==3.0.0b1` (PhysX `240 Hz`), dual 8-DoF Franka Panda arms + `036_cabinet/46653`.
- **Matched cohort**: 30 matched seeds (`1000..1029`, `H=148`), independent `πL` and `πR` 7-DoF policies.
- **Interactive gate (`:29200`)**: `48` raw episodes → `8` human seed labels → automated agent batch (`16` `AGENT_ACCEPTED`, `11` `NEEDS_REVIEW`, `13` `AGENT_REJECTED`) → **`11` human overrides** (`63` WebSocket events) → committed snapshot `labeled_v1` (`0` remaining review/raw items).

{{grounding:labeler_workbench_preview.png|Interactive HITL boundary labeler embedded in Studio via reverse-proxied ports.ui.}}

## `put_object_cabinet` (30 matched seeds)

| Policy Pair | Collab Success | Arm-Arm Collision | Failure / Milestone Note |
|---|---|---|---|
| `step0_L + step0_R` | `0.0%` (`0/30`) | `0.0%` | Untrained baseline |
| `iter1_L + iter1_R` (ego-blind) | `3.3%` (`1/30`) | `93.3%` | `83.3%` closed-drawer fails, `73.3%` drops |
| `pinned_iter1_L + tweaked_R` | **`70.0%`** (`21/30`) | `86.7%` | Closed-drawer fails drop `83.3% → 3.3%`; lingering `iter1_L` still causes collisions |
| **`iter2_L + iter2_R` (partner-aware)** | **`70.0%`** (`21/30`) | **`0.0%`** (`0/30`) | `93.3%` drawer open, zero arm-arm collisions |

## `handover_block` (30 matched seeds)

| Policy Pair | Collab Success | Arm-Arm Collision | Failure / Milestone Note |
|---|---|---|---|
| `step0_L + step0_R` | `0.0%` (`0/30`) | `0.0%` | Untrained baseline |
| `iter1_L + iter1_R` | `6.7%` (`2/30`) | `80.0%` | `80.0%` premature drops, `23.3%` dual grasp |
| `pinned_iter1_L + tweaked_R` | `10.0%` (`3/30`) | `83.3%` | `86.7%` drops — bilateral bottleneck |
| **`iter2_L + iter2_R`** | **`40.0%`** (`12/30`) | **`33.3%`** | `60.0%` mid-air dual grasp, `30.0%` drops |

## Why pinning one arm matters as a diagnostic

Pinning `iter1_L` while iterating only `tweaked_R` separates unilateral bottlenecks from bilateral ones cleanly: in `put_object_cabinet`, improving `πR` alone jumps success from `3.3%` to `70.0%`, yet leaves `86.7%` collisions intact until `πL` becomes partner-aware. In `handover_block`, pinning `iter1_L` caps success at `10.0%`, immediately flagging a bilateral coupling problem.

{{grounding:cabinet_collab.png|Matched-seed dual-arm put_object_cabinet evaluation on SAPIEN 3.}}

{{grounding:collab_ablation.png|Single-arm pin vs. joint partner-aware iteration ablation across cabinet and handover tasks.}}

{{grounding:handover_collab.png|Handover collaboration rollout diagnostics highlighting mid-air dual-grasp timing.}}

## Inspect locally in Moltori v0.1.8

```bash
molt init ./02-robotwin --template demo-robotwin
molt up ./02-robotwin
```
