This benchmark ships inside Moltori v0.1.8 as **`03-vla-wam`** (`demo-vla-wam`, 12 pre-baked runs, frozen Blueprints `round0-d0-baseline` and `round1-d1-recovered`). Full training recipes live in `Moltori/research-grounding/benchmarks/03-vla-wam-server-loop`.

## Sensor-only WebSocket service contract

- **VLA server**: `ws://127.0.0.1:29300/infer`
- **WAM server**: `ws://127.0.0.1:29301/infer`
- **Interactive playground**: `:29302`
- **Evaluation protocol**: 20 ID + 20 OOD matched seeds, `chunk_horizon=16`, `replan_every=8`.

## Complete 10-policy ablation table

| Policy Variant | ID Success | OOD Success | Mean WS RTT |
|---|---|---|---|
| `vla_step0` | `0/20` (`0.0%`) | `0/20` (`0.0%`) | `61.2 ms` |
| `wam_step0` | `0/20` (`0.0%`) | `0/20` (`0.0%`) | `54.9 ms` |
| `vla_v0_naive` | `6/20` (`30.0%`) | `0/20` (`0.0%`) | `52.5 ms` |
| `vla_v0_coordconv` | `8/20` (`40.0%`) | `0/20` (`0.0%`) | `54.1 ms` |
| `vla_v0` (Round 0) | `20/20` (`100.0%`) | `0/20` (`0.0%`) | `57.9 ms` |
| `wam_v0` (Round 0) | `20/20` (`100.0%`) | `0/20` (`0.0%`) | `54.8 ms` |
| **`vla_v1` (`D0+D1_delta`)** | **`20/20` (`100.0%`)** | **`20/20` (`100.0%`)** | **`46.3 ms`** |
| `wam_w1_idm0` (World only) | `20/20` (`100.0%`) | `0/20` (`0.0%`) | `53.1 ms` |
| `wam_w0_idm1` (IDM only) | `20/20` (`100.0%`) | `0/20` (`0.0%`) | `55.9 ms` |
| **`wam_w1_idm1` (`D0+D1_delta`)** | **`20/20` (`100.0%`)** | **`20/20` (`100.0%`)** | **`53.2 ms`** |

## Key engineering insight: joint W + IDM recovery

Splitting the modular WAM into `wam_w1_idm0` (upgraded latent world model, baseline IDM) and `wam_w0_idm1` (baseline world model, upgraded IDM) proves that **neither component alone recovers OOD generalization** — both score `0/20` OOD. Only updating both modules jointly on `D0+D1_delta` (`wam_w1_idm1`) reaches `20/20` (`100.0%`), matching `vla_v1`.

Because `D1_delta` originates from failure mining on the Round-0 evaluation cohort, Studio reports `cohort_lineage` explicitly so recovery claims stay transparent.

{{grounding:wam_imagined_vs_actual.png|WAM imagined future frames aligned tick-for-tick against actual closed-loop observations.}}

{{grounding:d0_vs_d1_comparison.png|Round-0 baseline (0/20 OOD) vs. Round-1 D1 failure-mined recovery (20/20 OOD) across VLA and modular WAM variants.}}

{{grounding:language_sensitivity_probe.png|Language sensitivity probe verifying real prompt conditioning across held-out instructions.}}

## Inspect locally in Moltori v0.1.8

```bash
molt init ./03-vla-wam --template demo-vla-wam
molt up ./03-vla-wam
```
