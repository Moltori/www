# Moltori v2 workspace and Blueprint skill

Use this guide to turn an existing research command into a reproducible workflow. Composer and the file editor operate on the same graph. Studio opens a named sink on the selected run.

Start with `list_workspaces` and `get_project_pipeline` (or `molt tools` / `GET /api/openapi.json` to inspect every operation supported by the connected gateway). Carry the selected workspace, project, stage and run through later calls. `molt skill` / `get_workbench_skill` returns this guide.

## CLI Authoring Quickstart (`molt`)

Wrap an untouched repository (mounted read-only with `--mode ro`) into a typed container FlowGraph without modifying upstream source files:

```bash
# Prerequisite for remote execution: register a reachable `molt daemon` endpoint with `molt remote add ... --default`
molt init ./my-ws --name my-ws --default-profile remote
molt mount src_repo src_repo ./my-ws --mode ro --local /path/to/repo --remote /remote/path/to/repo
molt wrap prep ./my-ws --workdir src_repo --runtime-kind container --image my-sim:latest --gpus 1 \
  --out manifest=manifest.json -- python scripts/prep.py --repo {mount.src_repo} --out {out.manifest}
molt wrap score ./my-ws --workdir src_repo --runtime-kind container --image my-sim:latest --gpus 1 \
  --in manifest:metrics:json --out report=metrics.json curve=curve.csv \
  -- python scripts/score.py --in {in.manifest} --report {out.report} --curve {out.curve}
molt sink eval_board ./my-ws --kind eval --name "Eval Matrix" --decoder eval_table
molt sink loss_plot ./my-ws --kind plot --name "Training Curve"
molt pipe p_manifest ./my-ws --from prep.manifest --to score.manifest --type metrics:json
molt pipe p_report ./my-ws --from score.report --to eval_board --type metrics:json
molt pipe p_curve ./my-ws --from score.curve --to loss_plot --type series:csv
molt validate ./my-ws --remote
molt run ./my-ws --target remote
```

- **Port type syntax (`<family>:<fmt>`):** `model` (`model:pt`, `model:onnx`, `model:safetensors`), `dataset` (`dataset:npz`, `dataset:zarr`, `dataset:hdf5`), `trajectory` (`trajectory:qpos`, `trajectory:npz`), `metrics` (`metrics:json`), `series` (`series:csv`, `series:jsonl`), `scene` (`scene:mjcf`, `scene:urdf`), `media` (`media:mp4`, `media:image`), `stream` (`stream:http`, `stream:sim`, `stream:webrtc`), `custom:<fmt>`, `raw`, `auto`.
- **`molt wrap` input vs output flags:** `--in <port>:<type>` (or `--in <port>[:<type>]=<default_path>`) declares input ports; `--out <port>[:<type>]=<relative_path>` declares output files; pass the command after `--`.

## Start in a sandbox

1. Call `open_workspace_sandbox` on the selected root. Reattach to its persistent `/workspace` through the Web Terminal (`ports.tty`) and Quick Editor, or open the VS Code / Cursor Remote-SSH URI. Request `web_ide: true` for a browser IDE.
2. Run the repository's ordinary CLI and observe what it reads, writes and listens on. Record its exact `command` and `workdir`.
3. Call `wrap_workspace_node` with those values, a node `id` and a runtime. Choose an `image`, a `dockerfile` or `build`, or pass `snapshot_from_run` with the sandbox run ID to capture installed software. Declare named inputs, output paths and ports. Set `auto_wire: true` for matching pipes and Studio sinks.
4. Read back the saved L1 node and L0 stage in `.moltori/flowgraph.yaml`. Select that placement when calling `run_workspace_pack`. Poll `get_workspace_run` and inspect the selected output. An accepted launch only establishes that the gateway accepted the request.

## Author the graph

One workspace maps to one root folder. Use `.moltori/workspace.yaml` for mounts, `.moltori/flowgraph.yaml` for behavior, `.moltori/flowgraph.layout.yaml` for Composer coordinates and `.moltori/studio.yaml` for Studio docking. Put adapters in `blocks/*.py` and build recipes in `.moltori/Dockerfile.*`. A separate workspace can mount the user's repositories unchanged.

L0 `workflow.stages` reference L1 definitions using `node: <id>`. Named `workflow.pipes` connect **stage** ports and named `workflow.sinks`. Top-level `nodes` own commands and ports. Top-level `sinks` configure decoders for the sink instances. For example, these two placements run existing scripts and send their result to an evaluation panel.

```yaml
workflow:
  stages:
    - {id: baseline, node: fit}
    - {id: judge, node: score}
  sinks:
    - {id: results, kind: eval}
  pipes:
    policy: {from: baseline.weights, to: [judge.actor], type: "model:pt"}
    metrics: {from: judge.report, to: [results], type: "metrics:json"}
nodes:
  fit:
    kind: task
    runtime: {dockerfile: .moltori/Dockerfile.fit}
    command: python scripts/train.py --data {mount.demos} --out {out.weights}
    outputs: {weights: actor.pt}
  score:
    kind: task
    runtime: {image: lab/eval:1}
    command: python scripts/score.py --model {in.actor} --json {out.report}
    inputs: {actor: "model:pt"}
    outputs: {report: metrics.json}
sinks:
  results: {decoder: eval_table}
```

The example assumes a `demos` mount, both scripts and the declared container runtimes. Use `upsert_workspace_mount` to bind `local` to `mount_path`. `container_path` can preserve an upstream sibling dependency such as `../mjlab_research`. Optional `include` globs scope Explorer, sync and freeze hashing. Containers use real POSIX storage for active writes. A declared image/build fails closed. Select `runtime: { kind: host }` explicitly for host execution.

| CLI placeholder | Value supplied at launch |
|---|---|
| `{in.<port>}` | Staged file or directory bound to that input |
| `{out.<port>}` | Writable path for the declared output |
| `{port.<name>}` | Allocated listener port |
| `{service.<id>.url}` / `{service.<id>.ws_url}` | Ready service's HTTP / WebSocket URL, reachable from this consumer |
| `{mount.<name>}` | Mounted directory or file at its runtime target |

Pass these as arguments to the upstream command. The runner owns substitution, staging and capture. Use a two-sided `via` chain when export and load need different environments. Put the export block first with `placement: attach_producer` and the load adapter second with `placement: attach_consumer`.

## Choose the lifecycle

| Node kind | When the next stage can proceed |
|---|---|
| `task` | The batch job exits 0 and the runner snapshots declared outputs. Declare an absolute `/workspace/...` output if the script updates a file in place. |
| `service` | Use `scoped_to` to start it before the consuming task and wait for `http_ready: {path: /health}`. Add the expected model identity where available. Container services attach to a per-project Docker bridge (`moltori-ws-<workspace>-<hash>`) with managed relays for declared ports across daemons. The runner tears the service down in `finally`. |
| `interactive_gate` | Declare `ports.ui` and `outputs` together. Call `commit_gate_snapshot` with the live gate run ID. The consumer takes the committed artifact revision while editing continues. |
| `instrument` | Start an explorer, sandbox or viewer on demand. Batch **Run workflow** skips it. |

**Stop/Cancel** calls `cancel_workspace_run` with the active workspace and run ID for every lifecycle. Poll that same ID for terminal state.

## Iterate on one stage

- Discover outputs with `list_project_artifacts` or `get_workspace_run`. Use `pin_pipeline_port` with `{stage_id,port,pin}` on a consumer. The pin is `<run_id>.<port>[@sha256:<hex>]`. To follow the pipe again, send `pin: null`.
- Call `run_workspace_pack` with `project` and `stage_id` to distinguish placements. For a single launch set `scratch: true`, `extra_args` and `env_overrides` (and optional `service_timeout_s` / `--service-timeout-s <1..3600>` when cold-starting upstream services with large weights). The optional `pins` object maps individual input ports to run locators. CLI example for a node named `fit`: `molt run fit --workspace . --scratch -- --epochs 2`.
- While the run is active, tail a `live_tail` pipe by HTTP byte range or open the container `tty`. Inspect actual outputs, upstream digests and metrics. Choose **Promote** (`promote_scratch_run`) to persist that run's arguments and environment in the originating stage.
- A `model:bundle` port binds a directory and its JSON entrypoint manifest. Use named tuple inputs for `world` and `idm` or a map of `contenders` for cross-run comparisons. Each matrix cell records the exact input digests it consumed.
- A `dataset:manifest` lists shards in order with SHA-256 and `source_episode_ids`. Stage-in verifies each shard. Sibling curation outputs can retain different numbers of episodes. Report `cohort_lineage` from the eval summary when recovery data came from the evaluation cohort.

## Freeze, replay and exchange with the edge

1. Save graph edits using `save_project_pipeline` with `expected_sha256`. On a conflict, reread the graph before reapplying the intended change. Save layout independently with `save_project_pipeline_layout`.
2. Run `molt validate . --profile local` or inspect `get_project_pipeline` with `validate_paths=true`. For a selected target inspect `list_project_profiles` and the compiled Blueprint's preflight. Resolve missing mounts, image dependencies and unbound inputs at their owner.
3. Freeze the selected run with `molt freeze . --run <run_id> --name baseline` or `freeze_workspace_run`. Use `molt run blueprints/baseline.blueprint.yaml --workspace .` to replay against the required resources. `build_project_blueprint` freezes the current graph for a profile.
4. For HIL, use `publish_edge_bundle` with the producer run and port, then `list_edge_bundles`. On the edge host, `molt edge pull` verifies the chosen bundle. `molt edge push` uploads robot MCAP/HDF5/rosbag logs over outbound HTTPS 443. `ingest_edge_dataset` registers their digests, optional base manifest and source episodes as a new `dataset:manifest` revision.
