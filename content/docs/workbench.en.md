---
title: Workbench (Nodes, Pipes & Studio)
description: Verify repository commands in a sandbox, wrap them into typed nodes, wire outputs across stages, and inspect results in Studio.
group: use
order: 7
---

## Start in the Workspace Sandbox

Open **Workbench** (`/workbench`, or from any project page), pick a workspace root folder, and start the persistent sandbox (`open_workspace_sandbox`). Reopening attaches to the running sandbox with files preserved under `/workspace`.

Use the built-in Web Terminal (`ports.tty`) and Quick Editor, connect VS Code or Cursor over Remote-SSH, or enable the optional browser Web IDE when you need a full editor.

Once your repository command works in the terminal, note its working directory, inputs, outputs and listening ports, then wrap it as a node (`wrap_workspace_node`). Choose an existing container image, a Dockerfile, or `snapshot_from_run` to freeze software installed inside the sandbox. Enabling auto-wiring creates matching pipes and Studio sinks automatically.

## Wire Nodes in Composer

One workspace maps one root folder. `.moltori/workspace.yaml` manages folder mounts, and `.moltori/flowgraph.yaml` stores the workflow. Each entry in `workflow.stages` references a top-level node via `node: <id>`. `workflow.pipes` connects stage ports to downstream stages or `workflow.sinks`, while top-level `sinks` defines each Studio panel's decoder.

Click **+ Mount** in Explorer (or use the Assistant mount form) to attach an external folder with a workspace mount path, local or remote-only source path, optional container path, and `ro` (default) or `rw` access mode. Detaching a mount removes only the reference and leaves files on disk intact.

```yaml
workflow:
  stages:
    - {id: baseline, node: train}
  sinks:
    - {id: loss, kind: plot}
  pipes:
    curve: {from: baseline.history, to: [loss], type: "series:csv", sync: live_tail}
nodes:
  train:
    kind: task
    runtime: {dockerfile: .moltori/Dockerfile.train}
    command: python train.py --data {mount.demos} --csv {out.history}
    outputs: {history: history.csv}
sinks:
  loss: {decoder: csv, x: step}
```

Keep glue adapters in `blocks/*.py` and container recipes in `.moltori/Dockerfile.*`. The runner expands `{in.<port>}`, `{out.<port>}`, `{mount.<name>}`, `{port.<name>}`, `{service.<id>.url}`, and `{service.<id>.ws_url}` at runtime—zero `import mf` in user repositories.

Pipes support progressive `auto` typing, `raw` passthrough, `Bundle`/`Unbundle`, and `Mux`/`Switch` routing. Studio renders side-by-side Dockview sinks for CSV/JSONL/TensorBoard curves, metric tables, media, 3D viewports, NPZ/JSON trajectory replays, and live Web UI / WebRTC streams (isolated origins locally, same-origin HTTPS proxy behind a reverse proxy).

## Choose a Node Lifecycle

| Lifecycle | When to use | When downstream continues |
|---|---|---|
| `task` | Training, export, evaluation or any finite batch command | Exits 0 and snapshots its declared outputs |
| `service` | Inference server scoped to a consumer via `scoped_to` | Starts first, passes `http_ready` (`/health`), then cleans up when the consumer exits |
| `interactive_gate` | Mid-DAG human-in-the-loop labeling webapp with `ports.ui` and `outputs` | Clicking **Commit snapshot** (`commit_gate_snapshot`) publishes a version while editing continues |
| `instrument` | On-demand Viser, playground or development sandbox | Launched independently; skipped by batch **Run workflow** |

Every active run provides **Stop / Cancel** (`cancel_workspace_run`). Closing a panel leaves the run intact so you can reopen it by run ID.

## Standalone Packs & Remote Execution

You can also register a standalone Pack (`.moltori/packs/<id>.yaml`) with workspace-relative `workdir` from Composer or the Assistant Pack form (legacy `$MOLTORI_IN/<port>` and `$MOLTORI_OUT/<port>` remain supported):

```sh
mf pack train ./bench --in dataset --out checkpoint -- python scripts/train.py --data '{in.dataset}' --out '{out.checkpoint}'
mf run train --workspace ./bench --target local --in dataset=../data -- --epochs 10
mf compile ./bench --pack train --emit all
```

For remote profiles, inspect mirrors with `get_workspace_sync`, push missing chunks with `sync_workspace`, launch single runs, Mux branches (`overrides.select`) or parameter matrices, and materialize large outputs locally with `pull_run_output`. Compile produces Docker Compose and Slurm artifacts.

## Iterate Without Rerunning the Whole DAG

- **Pin one input (`pin_pipeline_port`)**: Lock a single stage input to `<run_id>.<port>[@sha256:<hex>]` (or pass `pin: null` to clear, or pass `pins` to `run_workspace_pack` for a one-off run).
- **Scratch tweaks (`scratch: true` / `--scratch`)**: Test `extra_args` and `env_overrides` without mutating the graph, then persist winning settings with `promote_scratch_run`. Freeze reproducible Blueprints with `molt freeze . --run <run_id> --name baseline`.

## Exchange Models & Logs with Robots

1. Publish a verified `model:bundle` output with `publish_edge_bundle` and inspect versions with `list_edge_bundles`.
2. Run `molt edge pull` on the robot or edge box over outbound HTTPS 443 to verify digests and stage the bundle locally.
3. Upload MCAP, HDF5 or rosbag logs with `molt edge push`; `ingest_edge_dataset` verifies shards and registers an immutable `dataset:manifest` revision for the next training or evaluation loop.

The built-in Assistant (⌘J) reads live workspace, mounts, project, stage and run context, provides native forms for wrapping nodes, saving Packs and attaching mounts, and guards writes with approval cards. Global search (⌘K) indexes mounts, Packs, runs, edge bundles and docs. Locally, create `rungent.env` and run `molt up` to boot Rungent 0.12.4 behind the gateway; external agents connect via `/mcp` and `/skill.md`.
