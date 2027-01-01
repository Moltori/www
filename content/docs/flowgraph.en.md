---
title: FlowGraphs, Portals & Lifecycles
description: Model tasks, scoped HTTP/WS services, HITL interactive gates, instruments, and L2 closed-loop stages with Portals and Bus routing.
group: use
order: 5
---

One workspace maps to one root folder with `.moltori/workspace.yaml` (mounts), `.moltori/flowgraph.yaml` (behavior), `.moltori/flowgraph.layout.yaml` (coordinates), and `.moltori/studio.yaml` (panel docking).

{{shot:composer-flowgraph|10-stage 03-vla-wam FlowGraph in Portals mode with the d1_cohort fan-out trace illuminated alongside the Pipe Inspector.}}

## Portals vs. Bus routing

Dense robotics pipelines broadcast datasets and checkpoints across many downstream consumers. Switch cleanly in the Composer toolbar:

- **Portals mode**: collapses fan-out pipes (`>= 2` consumers) into color-coded badges (`d1_cohort ⇢3`, `vla_ckpt ⇢2`). Click any portal badge to highlight the full dashed trace and open its Pipe Inspector.
- **Bus mode**: routes multi-consumer pipes as rounded orthogonal trunks with draggable labels and automatic collision avoidance.

## Four node lifecycles & L2 closed-loop stages

{{lifecycles}}

| Kind | Behavior |
|---|---|
| `task` | Batch job exits 0 and snapshots declared outputs into SHA-256 CAS |
| `service` | Starts via `scoped_to` before consumers, waits for `http_ready`, tears down in `finally` |
| `interactive_gate` | Declares `ports.ui` + `outputs`; `commit_gate_snapshot` commits versioned revisions mid-run |
| `instrument` | On-demand Viser viewer, playground, or sandbox; skipped during batch **Run workflow** |

Any stage in `workflow.stages` can also reference a synchronous L2 closed-loop block diagram via `{id: sim_plant, flowgraph: plant_loop}` (see [Plant Co-Sim](/docs/plant-cosim/)).

## Runtime placeholders & port types

| Placeholder | Expanded Value |
|---|---|
| `{in.<port>}` | Staged path of upstream artifact or pinned snapshot |
| `{out.<port>}` | Writable path snapshotted into CAS on exit |
| `{mount.<name>}` | Mounted repository or dataset path |
| `{port.<name>}` | Allocated listener port for `ports.ui`, `ports.tcp`, or `ports.sim` |
| `{service.<id>.url}` / `{service.<id>.ws_url}` | Ready HTTP or WebSocket URL of a scoped `service` stage |

Port type syntax uses `<family>:<fmt>`: `model:pt`, `model:onnx`, `model:bundle`, `dataset:npz`, `dataset:zarr`, `dataset:hdf5`, `dataset:manifest`, `trajectory:qpos`, `trajectory:npz`, `metrics:json`, `series:csv`, `series:jsonl`, `scene:mjcf`, `scene:urdf`, `media:mp4`, `media:image`, `stream:http`, `stream:sim`, `raw`, or `custom:<fmt>`.

## Project-scoped container networking

Container stages in the same workspace and project attach to a dedicated Docker bridge (`moltori-ws-<workspace>-<hash>`), publishing ports on `127.0.0.1` and resolving `{service.<id>.url}` cleanly across single-node bridges or multi-daemon cluster relays.

## Atomic single-stage iteration

- **Pin inputs**: lock a consumer port to `<run_id>.<port>[@sha256:<hex>]`; send `pin: null` to follow the pipe again.
- **Scratch runs**: run `molt run <stage> --scratch -- --epochs 2` to test overrides without editing `flowgraph.yaml`, then call `promote_scratch_run` on winning configs.
- **Safe deletion & rollback (v0.1.8)**: deleting a pack validates all graph, layout, edge, workflow mode, mux selector, and pipe references before unlinking, rolling back reverse-order writes on failure.
