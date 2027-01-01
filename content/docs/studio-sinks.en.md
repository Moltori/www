---
title: Studio, Sinks & Lineage
description: Bind 3D trajectories, evaluation matrices, curves, contact sheets, and interactive HITL web gates to typed Studio sinks with SHA-256 lineage.
group: use
order: 6
---

Studio opens named sinks declared in `.moltori/flowgraph.yaml` and docked in `.moltori/studio.yaml` directly against completed or live streaming runs.

{{shot:studio-replay-eval|Moltori v0.1.8 Studio displaying Booster T2 3D replay, evaluation metrics, and curves bound to verified run artifacts.}}

## Built-in sink kinds & decoders

| Sink Kind | Typical Decoder / Payload | Examples in Prebuilt Demos |
|---|---|---|
| `eval` | `eval_table` over `metrics:json` | `Sim2Real Stress Matrix`, `Bimanual Collaboration Eval`, `Closed-Loop VLA vs WAM Matrix` |
| `plot` | `series:csv` / `series:jsonl` curves | `Training Curves`, `Left & Right Arm Training Curves`, `VLA / World / IDM Training Curves` |
| `viewport` | Quantized `trajectory:qpos` / `.traj.json`, PNG contact sheets | `T2 3D Sim2Real Replay`, `YAM 6-DoF 3D Manipulation Replay`, `Held-Out Rollouts Sheet` |
| `ui` / `gate` | Reverse-proxied HTTP UI via `ports.ui` | `:29100` Viser viewer, `:29200` HITL boundary labeler, `:29302` VLA/WAM playground |

## Compare matched-seed runs from the CLI

Query the exact same recorded evidence rendered by Studio from any terminal or agent:

```bash
# Single run report
molt get-workspace-run-report --workspace 01-booster-t2 --run-id "$RUN"

# Baseline vs. contender delta
molt get-workspace-run-report --workspace 01-booster-t2 --run-id "$RUN" --baseline-id "$BASELINE"
```

## Lineage & cohort transparency

Every evaluation matrix cell records `code`, `env`, and `input_digests[<port>]` (`sha256`), guaranteeing that consumer metrics match the exact producer artifact revision they consumed. When recovery data originates from an evaluation cohort (as in Round 1 of `03-vla-wam`), report `cohort_lineage` explicitly so held-out claims stay honest.

## Dataset contracts: `raw` vs. `dataset:manifest`

- Use `raw` for a native episode folder on both producer, pipe, and consumer.
- Use `dataset:manifest` only for an ordered shard manifest containing whole-file `sha256` hashes verified during stage-in.
- Use `custom:<fmt>` when wrapping a repository's native directory index format.
