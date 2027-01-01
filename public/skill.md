---
name: moltori-v2
description: Use Moltori to inspect and author FlowGraph workspaces, connect to the local gateway, run stages on compute daemons, and verify Studio outputs and Blueprints.
---

# Moltori v2 workspace and Blueprint skill

Use this guide to turn an existing research command into a reproducible workflow. Composer and the file editor operate on the same graph. Studio opens a named sink on the selected run.

## Connect before operating

This skill gives instructions. It cannot grant permissions or register tools.

1. Use the connected Moltori MCP tools first. Discover the tools actually exposed by your MCP session before planning edits or launches: headless `/mcp` sessions expose read-only discovery, graph inspection, `preflight_workspace`, and run-evidence tools (`approval: "never"`), whereas write and launch operations (`open_workspace_sandbox`, `wrap_workspace_node`, `save_project_pipeline`, `run_workspace_pack`, `run_pipeline_stage`, `freeze_workspace_run`) require operator confirmation through the `molt` CLI or Workbench UI. Call `list_workspaces`, match the requested folder, and carry the returned `(workspace, project, profile)` identity across `get_project_pipeline`, `list_project_profiles`, and `preflight_workspace`. When a write or launch tool is unavailable in your MCP session, report the last verified step and give the exact `molt` CLI command or Workbench UI action without assuming broader permissions.
2. The gateway is the origin of the Workbench URL printed by `molt up`, normally `http://127.0.0.1:8770`. Use that origin for `/mcp`, `/healthz` and `/api/openapi.json`. The default remote in `~/.moltori/config.yaml` is a compute daemon, even when forwarded to localhost. Never infer the gateway from a daemon URL.
3. In the Antigravity App, open **Plugins (Customizations) → Installed → MCP Servers → Copy Config File Path** and edit that file. In Antigravity IDE, use **MCP Servers → Manage MCP Servers → View raw config**. Merge the following entry into the active config, keeping existing servers. Substitute the actual gateway port. Refresh MCP servers and verify `list_workspaces`.

```json
{"mcpServers":{"moltori":{"serverUrl":"http://127.0.0.1:8770/mcp"}}}
```

4. If MCP is unavailable (or after read-only `/mcp` inspection finishes and an authorized write/launch is needed), use `molt status`, `molt tools`, and `molt <operation> --yes` (`@rungent/cli` over OpenAPI/REST, which exposes both read tools and confirmation-gated write/launch/freeze tools; in Windows PowerShell 5.1, pass JSON object arguments via `--input-json <file>`). On Windows, if `Get-Command molt` fails, find the existing uv executable before considering a reinstall.

```powershell
$molt = Join-Path (uv tool dir --bin) 'molt.exe'
& $molt --host http://127.0.0.1:8770 status
& $molt --host http://127.0.0.1:8770 list-workspaces
```

5. If the shell reports EPERM or blocks loopback, stop probing local files for credentials. Report the first blocked action and the required permission. Use a configured MCP client on the gateway host or request access to that specific endpoint. Keep sandbox protections enabled. Do not read `rungent.env`, copy secrets, or use a blanket sandbox bypass. With files alone, distinguish local edits from verified runs.

Carry the selected workspace, project, stage and run through later calls. `molt skill` and `get_workbench_skill` return this guide.

## CLI Authoring Quickstart (`molt`)

To try a local CPU example, use `molt init ./demo --template arm-replay`, then `molt validate ./demo` and `molt up ./demo`. Choose **Run workflow** in **Composer** and press **Play** in Studio’s **Arm replay**. Use `quickstart` for training, HTTP inference and evaluation, or `car-lab` for an interactive CPU car. For the car, choose **Run workflow**, then **Studio → Driving desk → Cockpit → Record**, hold ↑ and choose **Save drive**. Enter `play`, `pause` or `seek 1` in **Terminal**. **Circuit**, **Inputs** and the terminal dashboard subscribe to the same live or recorded `car.sim` signal. **Commit snapshot** hands the CSV to **Analyze drive**. For later takes, commit first and choose **Run workflow** again. Use **Terminal → Shell** for the curl commands in **Cockpit → HTTP**. Give each example a fresh directory. The same template IDs work with `create_workspace`. The generated README describes what to change and compare.

For instant Studio results without waiting on a GPU, initialize one of the three prepared benchmark demos bundled inside the wheel (pre-baked completed runs, quantized 3D trajectories, eval matrices, curves, and frozen Blueprints; re-running stages exercises FlowGraph, container/daemon scheduling, gates, and scoped services by re-emitting staged artifacts via `emit_precomputed.py` / `live_web_surface.py`, while full training recipes live in `Moltori/research-grounding`): `demo-booster-t2` (9 runs, `verified-booster-t2-bakeoff`), `demo-robotwin` (9 runs, `verified-robotwin-collab`), or `demo-vla-wam` (12 runs, `round0-d0-baseline` & `round1-d1-recovered`).

For a Python block, `molt block demo-policy ./my-ws --script ./policy.py --category policies --in obs --out action` copies a local script from the shell's working directory. Supply plain port names. To reference a file on a read-only mount in place, set the block YAML's `runtime.script` to the mounted path.

Wrap an untouched repository (mounted read-only with `--mode ro`) into a typed container FlowGraph without modifying upstream source files. Choose **local upload** or an **explicit worker checkout** deliberately:

```bash
# Option A — Upload your local checkout automatically on Run (default: omit --remote)
molt init ./my-ws --name my-ws --default-profile remote
molt mount src_repo src_repo ./my-ws --mode ro --local /path/to/repo

# Option B — Use a pre-existing checkout on the remote worker (--remote wins on remote runs & preflight)
# Use this only when /remote/path/to/repo already exists on the worker; sync never overwrites --remote.
molt mount src_repo src_repo ./my-ws --mode ro --local /path/to/repo --remote /remote/path/to/repo
```

Then wrap commands, connect typed pipes and Studio sinks, run target preflight, and launch:

```bash
# Prerequisite for remote execution: register a reachable `molt daemon` endpoint with `molt remote add ... --default`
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
molt validate ./my-ws --target --profile remote
molt run ./my-ws --target remote
```

- **Port type syntax (`<family>:<fmt>`):** `model` (`model:pt`, `model:onnx`, `model:safetensors`), `dataset` (`dataset:npz`, `dataset:zarr`, `dataset:hdf5`), `trajectory` (`trajectory:qpos`, `trajectory:npz`), `metrics` (`metrics:json`), `series` (`series:csv`, `series:jsonl`), `scene` (`scene:mjcf`, `scene:urdf`), `media` (`media:mp4`, `media:image`), `stream` (`stream:http`, `stream:sim`, `stream:webrtc`), `custom:<fmt>`, `raw`, `auto`.
- **`molt wrap` input vs output flags:** `--in <port>:<type>` (or `--in <port>[:<type>]=<default_path>`) declares input ports; `--out <port>[:<type>]=<relative_path>` declares output files; pass the command after `--`.

## Start in a sandbox

1. Call `open_workspace_sandbox` on the selected root. Reattach to its persistent `/workspace` through the Web Terminal (`ports.tty`) and Quick Editor, or open the VS Code / Cursor Remote-SSH URI. Request `web_ide: true` for a browser IDE.
2. Run the repository's ordinary CLI and observe what it reads, writes and listens on. Record its exact `command` and `workdir`. Commands run as an argument list. Put successive commands in separate stages and pass files through ports. A bare `&&` between commands fails workflow validation. For an intentional literal argument, quote `'&&'`.
3. Call `wrap_workspace_node` with those values, a node `id` and a runtime. Choose an `image`, a `dockerfile` or `build`, or pass `snapshot_from_run` with the sandbox run ID to capture installed software. Declare named inputs, output paths and ports. Set `auto_wire: true` for matching pipes and Studio sinks.
4. Read back the saved L1 node and L0 stage in `.moltori/flowgraph.yaml`. Select that placement when calling `run_workspace_pack`. Poll `get_workspace_run` and inspect the selected output. An accepted launch only establishes that the gateway accepted the request.

## Author the graph

One workspace maps to one root folder. Use `.moltori/workspace.yaml` for mounts, `.moltori/flowgraph.yaml` for behavior, `.moltori/flowgraph.layout.yaml` for Composer coordinates and `.moltori/studio.yaml` for Studio docking. Custom FlowGraph block contracts saved via `save_workspace_block` (`POST /api/workspaces/{workspace}/blocks` or `+ Custom block → Save block`) live in `.moltori/blocks/<id>.yaml`. Drop-in contracts and Python glue at workspace root `blocks/<id>.yaml` / `blocks/<id>.py` are also auto-discovered.

Mount an existing repository unchanged (`mode: ro`). Leave Remote empty to upload the local checkout on Run. An explicit Remote path selects the worker's copy. Read the README and reuse its Dockerfile. For `docker build -f docker/Dockerfile .` inside the mounted `repo`, set `runtime: {kind: container, build: {dockerfile: repo/docker/Dockerfile, context: repo}}`. Both paths start at the workspace root. Set `workdir` separately and direct writes to output ports. Verify on target checks literal COPY and ADD sources. A successful build and the declared outputs still need a real run.

When both targets are set, check the selected worker's recipe before authoring the build. If Verify reports different Dockerfiles, show the selected path. In Explorer, right-click the mount and choose **Edit mount → Use local checkout → Save mount** to upload the local version. Keep an intentionally selected worker checkout unless the user chooses to switch. Sync leaves that folder unchanged.

Read the producer's output and the reader's input code before wiring a dataset. Use `raw` for a native folder on the pipe and every reader. Preserve the output path, for example `episodes: {path: episodes, type: raw}`. Use `dataset:manifest` only for an actual shard manifest with whole-file hashes. A metadata folder or a project-specific episode list does not satisfy this contract. For a failed directory input, select the failed node in Composer and use **Use directory** to update all connected inputs together. Rerun the stage with the original output.

Each command runs as an argument list. Use separate stages for successive commands. Put environment variables in `runtime.env` with string values. Moltori also accepts a node's `env` map and uppercase variable names in `environment`. Runtime variables take precedence, followed by `env`, then flat `environment` variables. Check preflight warnings as well as errors before running.

L0 `workflow.stages` reference either an L1 task/service definition (`node: <id>`) or an L2 closed-loop control system (`flowgraph: <id>` under top-level `flowgraphs:`). Named `workflow.pipes` connect **stage** ports and named `workflow.sinks`. Top-level `nodes` own commands and ports. Top-level `sinks` configure decoders for the sink instances. For example, these two placements run existing scripts and send their result to an evaluation panel.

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
- Call `run_workspace_pack` with `project` and `stage_id` to distinguish placements. For a single launch set `scratch: true`, `extra_args` and `env_overrides`. The optional `pins` object maps individual input ports to run locators. CLI example for a node named `fit`: `molt run fit --workspace . --scratch -- --epochs 2`.
- While the run is active, tail a `live_tail` pipe by HTTP byte range or open the container `tty`. Inspect actual outputs, upstream digests and metrics. Choose **Promote** (`promote_scratch_run`) to persist that run's arguments and environment in the originating stage.
- A `model:bundle` port binds a directory and its JSON entrypoint manifest. Use named tuple inputs for `world` and `idm` or a map of `contenders` for cross-run comparisons. Each matrix cell records the exact input digests it consumed.
- A `dataset:manifest` lists file shards in order. Each entry needs `locator` or `path` and the whole file's `sha256`. Stage-in verifies each shard. For a project's native directory index, use a matching `custom:<format>` port on the producer, pipe and consumers. Wire the referenced directories to the same input paths on the index builder and every reader. Preserve native checksums. A hash of metadata cannot verify a whole shard. Sibling curation outputs can retain different numbers of episodes. Report `cohort_lineage` from the eval summary when recovery data came from the evaluation cohort.

## Agent verification sequence (7 steps)

Follow these steps in order when onboarding or verifying a repository workflow, and stop at the **first unavailable step** with an explicit handoff:

1. **Discover tools & permission boundary:** Check the exact tools exposed by your MCP client (or `molt tools` in an authorized shell). Headless `/mcp` sessions provide read-only inspection and `preflight_workspace`, while writes and launches require operator confirmation via `molt` CLI or Workbench UI. Never assume write access from this skill alone.
2. **Select workspace, project, and profile:** Call `list_workspaces`, `get_project_pipeline`, and `list_project_profiles` to select and carry the exact `(workspace, project, profile)` target across every call.
3. **Read native producer and consumer commands:** Inspect the upstream README, Dockerfile, and producer/consumer scripts (`read_blueprint_file`, `read_workspace_file`, `list_workspace_remote_files`) to confirm exact CLI flags, `workdir`, relative asset paths (XML/MJCF/URDF/configs), writable output paths, and native artifact formats (`raw` folder vs `custom:<fmt>` vs verified `dataset:manifest`).
4. **Check FlowGraph wiring and service tokens:** Verify `workflow.stages`, `workflow.pipes`, port types, `scoped_to` service lifetimes, and `{service.<stage_id>.url}` / `{service.<stage_id>.ws_url}` tokens (avoiding fixed `127.0.0.1` / `localhost` when a managed peer runs in another container). Graph inspection (`get_project_pipeline` or `molt validate` without `--target` / `--remote`) checks contracts only (`validation.target_verified == false`) and never implies target readiness.
5. **Run `preflight_workspace` and list assumptions:** Call `preflight_workspace(workspace, project=..., profile=..., stage_id=..., draft_node=...)` (or `molt validate <dir> --target --profile <profile> [--stage <id>]`). Review `graph_checks`, `target_checks`, `node_paths` (effective checkout, Dockerfile, build context, workdir, literal entry point, declared assets, writable destinations), and `planned_inputs` (pending expected producer outputs), and **explicitly list all `unchecked_assumptions`**, `warnings`, and `errors`.
6. **With permission, run the smallest producer first:** Using an authorized CLI (`molt run <dir> --profile <profile> --stage <producer>`) or Workbench **Run**, execute the smallest producer stage (or a short `--scratch` smoke run) and verify `status == "completed"`, no required `missing_outputs`, and a recorded `lineage_outputs[<port>].sha256`.
7. **Compare the consumer input digest against the selected producer digest:** After running the consumer (or full workflow), inspect `get_workspace_run` / `get_workspace_run_report` and verify that the consumer's (and any scoped `service`'s) `input_digests[<port>]` and `input_sources[<port>].sha256` match the selected producer attempt's `lineage_outputs[<port>].sha256` before reporting success. If a required tool or permission is unavailable at any step, report the last verified step and the exact authorized `molt` CLI command or Workbench action to run next.

## Freeze, replay and exchange with the edge

1. Save graph edits using `save_project_pipeline` with `expected_sha256`. On a conflict, reread the graph before reapplying the intended change. Save layout independently with `save_project_pipeline_layout`.
2. Run `preflight_workspace` on the active profile (or `molt validate . --target --profile <profile>`) to verify both graph contracts and target readiness; `molt validate . --profile local` without `--target` / `--remote` checks graph and local contracts only (`target_verified: false`). Resolve missing mounts, image dependencies, literal scripts/assets, read-only mount outputs, and unbound inputs at their owner.
3. Freeze a completed Pack or stage run with `molt freeze . --run <run_id> --name baseline`, `freeze_workspace_run` (`POST /api/workspaces/{workspace}/runs/{run_id}/freeze` for a completed child Pack run, e.g. `track: <id> completed` in Arm replay), or `freeze_run_lineage` (`POST /api/workspaces/{workspace}/projects/{project}/runs/{run_id}/freeze` for a project stage/Pack run). Use `molt run blueprints/baseline.blueprint.yaml --workspace .` to replay against the required resources (`get_workspace_run_report` populates `blueprint` on the run whose ID was frozen into that Blueprint, so pass the frozen run as `--baseline-id` when comparing a new replay run). `build_project_blueprint` compiles the current graph for a profile.
4. For HIL, use `publish_edge_bundle` with the producer run and port, then `list_edge_bundles`. On the edge host, `molt edge pull` verifies the chosen bundle. `molt edge push` uploads robot MCAP/HDF5/rosbag logs over outbound HTTPS 443. `ingest_edge_dataset` registers their digests, optional base manifest and source episodes as a new `dataset:manifest` revision.

## Plant co-simulation & electric-drive surrogates (Experimental)

Attach FMI 2.0 Co-Simulation `.fmu` actuator/firmware models (`win64` `.dll` / `linux64` `.so`) or distilled Zero-Picard electro-thermal surrogates onto an L2 closed-loop stage (`world <-> policy <-> adapter`, preserving `in -> ctrl` on the adapter port without modifying upstream policies):

1. **Create & enter an L2 closed-loop stage (UI or YAML):**
   - **In Composer UI:** Click **`+ Node` → `+ Closed-loop sim stage`** (or **`+ Closed-loop sim stage`** on an empty canvas). Composer creates the `world <-> policy <-> drive` L2 stage and opens its block diagram immediately (`Block library` + **`+ Custom block`** on the left). To re-enter from L0 later, double-click the stage card or select it and click **`Open block diagram ↗`**.
   - **In `.moltori/flowgraph.yaml` (`save_project_pipeline`):** Declare `{id: sim_plant, name: "Plant Closed Loop", flowgraph: plant_loop}` in `workflow.stages` and define `flowgraphs.plant_loop` at top level (coexisting alongside L1 `node:` stages):
     ```yaml
     workflow:
       stages:
         - {id: sim_plant, name: Plant Closed Loop, flowgraph: plant_loop}
         - {id: gpu_train, node: train_policy}
     flowgraphs:
       plant_loop:
         nodes:
           world:
             kind: world
             role: world
             params: {asset: assets/t2/T2_31dof_squat.xml, cameras: false, control_hz: 1000}
           policy:
             kind: t2-squat-policy
             role: policy
             params: {frequency: 1000}
           drive:
             kind: fmu-cosim-plant
             role: adapter
             flipped: true
         edges:
           - "world.obs -> policy.obs"
           - "world.state -> policy.state"
           - "world.reward -> policy.reward"
           - "policy.action -> drive.in"
           - "drive.ctrl -> world.ctrl"
     ```
2. **Wire an untouched `mode: ro` Python policy (`category: policies`):**
   - Save a `policies` block contract via `save_workspace_block` (writes `.moltori/blocks/<id>.yaml`; accepts either canonical nested `{development, deployment, plumbing}` or flat top-level aliases `{integration_mode, repo, source_paths, mounts, inputs, outputs, required_inputs}`). Standalone drop-in contracts at workspace root `blocks/<id>.yaml` / `blocks/<id>.py` are also auto-discovered, whereas any `blocks/<name>.py` already referenced by `.moltori/blocks/*.yaml` is not duplicated as an orphan adapter block. `runtime.script` may point directly into a `mode: ro` mount (e.g. `src_repo/policy.py`, sibling imports supported automatically) or to a thin workspace wrapper (`blocks/t2_policy.py`):
     ```yaml
     id: t2-squat-policy
     label: T2 Squat Policy
     category: policies
     development: {integration_mode: white, repo: ., source_paths: [src_repo/policy.py]}
     deployment: {target: inherit, runtime_kind: python, mounts: []}
     plumbing: {inputs: [obs, state, reward], outputs: [action], required_inputs: [obs]}
     runtime: {kind: python, script: blocks/t2_policy.py, callable: SquatPolicy}
     params: {frequency: 1000, ref_npz: src_repo/evidence/iter1_seed17.npz}
     ```
   - **Python policy contract (zero `import moltori`):**
     - Class `__init__` receives name-matched args from `(params, workspace_dir, mounts, resolve_path, model, data, variables, checkpoint_path)`. Always resolve `mode: ro` VFS mount files via `resolve_path(params["ref_npz"])` (or `mounts["src_repo"] / "evidence/iter1_seed17.npz"`), because VFS mounts in `.moltori/workspace.yaml` are not physical subdirectories of `workspace_dir`.
     - Optional `reset(self, model, data)` runs on `sim_session_reset` and at the start of each `closed_loop` `rerun_plant_reference` rollout.
     - `act(self, context)` (or function `def act(context):`) receives `context` with `sim_time`, `control_tick`, `qpos`, `qvel`, `ctrl`, `obs` (`qpos + qvel`), `state` (`{qpos, qvel, root_pos, root_quat}`), `model`, `data`, `actuator_names`, `joints`, `variables`, `mounts`, and `resolve_path`, and returns a 1D float vector of length `model.nu` (or `{"action": [...]}` / `{"actions": [[...]]}`).
3. **MJCF effort-actuator rule & safe `.fmu` inspection:**
   - Bound MuJoCo actuators must be direct-effort `<motor>` transmissions on single-DoF joints (`hinge` or `slide`, `dyntype="none"`, `gaintype="fixed"`). Partial binding is supported: unbound actuators pass policy controls through untouched and contribute their force to $f_{\text{smooth}}$. Set `params: {frequency: 1000}` on `policy` (or `control_hz: 1000` on `world`) for 1 kHz plant loops.
   - Call `inspect_workspace_fmu` (`GET /api/workspaces/{workspace}/fmu/inspect?path=src_repo/fmu/model.fmu`) or **`+ Custom block` → `FMI 2.0 Co-Sim Adapter (Experimental)` → `Inspect FMU variables`** to stream-parse `modelDescription.xml` (`platforms`, `can_get_set_state`, `units`, `variables`) without extracting or loading native binaries.
4. **Author plant adapter blocks with `"builtin://plant_cosim"`** (zero workspace adapter script needed):
   - **FMI 2.0 Teacher (`callable: WorkspaceFmuAdapter`)** — works for any effort `.fmu` (`coupling: "auto"` selects iterative `rollback` when `canGetAndSetFMUstate="true"` and 1-pass generalized-inertia `predictor` otherwise; standard FMI 2.0 / Modelica unit aliases and `<BaseUnit>` dimensions such as `N.m`/`N*m`/`Nm`, `rad`/`rad/s`/`rad.s-1`, `A`, `V`, `Ohm`/`ohm`/`Ω`, `degC`/`C`/`°C`/`Cel`/`K`, and `1` are automatically validated and converted; optional `fmu_real_params` / `real_params`, `fmu_int_params` / `int_params`, `fmu_bool_params` / `bool_params`, and `explicit_speed_var` configure real/discrete FMU parameters, and `bus_V`/`current_A`/`winding_C`/`fault`/`derating` telemetry is auto-mapped from `bindings`):
     ```yaml
     id: fmu-cosim-plant
     label: FMI 2.0 Co-Simulation Adapter (Experimental)
     category: adapters
     development: {integration_mode: black, repo: ., source_paths: []}
     deployment: {target: inherit, runtime_kind: python, mounts: []}
     plumbing: {inputs: [in], outputs: [ctrl], required_inputs: [in]}
     runtime: {kind: python, script: "builtin://plant_cosim", callable: WorkspaceFmuAdapter}
     params:
       fmu_path: src_repo/fmu/t2_lower_qdd.fmu
       coupling: auto
       fmu_int_params: {}
       fmu_bool_params: {}
       bindings:
         - {actuator: hip_qdd, sku: qdd_hip, cmd_var: cmd_0, dq_var: dq_0, speed_var: speed_0, torque_var: torque_0, amps_var: amps_0, mean_amps_var: mean_amps_0, bus_v_var: bus_v_0, winding_var: winding_c_0, housing_var: housing_c_0}
     ```
   - **Distill & run a Zero-Picard Electric-Drive Surrogate (`callable: WorkspaceElectricDriveAdapter`):** Close any open Sim session (`DELETE /api/workspaces/{workspace}/projects/{project}/sim/session?session_id=...`), then call `distill_electric_drive` (`POST /api/workspaces/{workspace}/projects/{project}/plant/distill` with `{fmu_path, scene, bindings, rail_topology?, sku_specs?, fmu_real_params?, fmu_bool_params?, fmu_int_params?, explicit_speed_var?, out_dir?, internal_substeps?, k_elec?, steps_scale?, keyframe?, bench_mount?}`, or click **`Distill electric drive`** in `+ Custom block`). Requires per-motor `amps_var`, `winding_var`, and `housing_var` on `bindings`:
     - **`bench_mount` & `keyframe`:** `bench_mount: "auto"` (default) automatically suspends floating-base humanoids/quadrupeds on a virtual pelvis test stand above the floor and holds unbound joints near `keyframe` (`STAND` / `init_state` / `home` / `0`) so multi-second PRBS/chirp/thermal excitations sweep the bound actuators cleanly without collapsing; pass `"free"` only if unmounted free-fall is intended.
     - **`rail_topology`:** `"shared"` (default single 48 V bus), `"separate"` (one rail per bound actuator), or `{"rails": [{"id": "leg_bus_l", "actuators": ["l_hip", ...], "voc_v": 48.0, "rs_ohm": 0.21, "cap_f": 0.008, "brake_v": 48.5, "brake_g": 6.0}]}` (every bound actuator assigned to exactly one rail).
     - **`sku_specs`:** per-SKU overrides `{ "<sku_id>": { ... } }` over `DEFAULT_SKU_SPEC`: `kt_nom` (`0.84`), `peak_a` (`45.0`), `r25_ohm` (`0.48`), `temp_coeff_per_k` (`0.0039`), `kt_temp_derate_per_k` (`0.0006`), `ind_l_h` (`0.003`, alias `inductance_h`), `ambient_c` (`25.0`), `cw_j_k` (`9.0`, alias `cw_j_per_k`), `ch_j_k` (`36.0`, alias `ch_j_per_k`), `gwh_w_k` (`6.0`, alias `gwh_w_per_k`), `gha_w_k` (`2.5`, alias `gha_w_per_k`), `armature_kg_m2` (`0.016`, alias `armature`), `quant_nm` (`0.25`), `slew_nm_per_step` (`4.0`), `trip_winding_c` (`62.0`), `reset_winding_c` (`42.0`), `trip_uvlo_v` (`26.0`), `reset_uvlo_v` (`39.0`), `alloc_span_v` (`17.0`), `fold_start_c` (`50.0`), `fold_span_c` (`48.0`), `fold_min` (`0.75`), `fuse_i2t_a2s` (`600.0`), `fuse_scale` (`0.9`), `i2t_tau_s` (`1.5`, alias `fuse_tau_s`).
     - **`k_elec`:** When `k_elec` is omitted, Moltori automatically selects `k_elec >= max(4, ceil(dt * max(R_hot / L) / 0.25))` from `sku_specs` so stiff low-inductance QDD actuators remain unconditionally well-resolved.
     - Check `conditioning[sku].well_conditioned`, then switch `drive` (via **`Block implementation`** dropdown in Composer's `Block inspector` or `drive.kind` in YAML) to `WorkspaceElectricDriveAdapter` (`params: {bundle_path: assets/plant_bundles/<id>/bundle.json, rail_topology: bundle_default, predictor_mode: cholesky}`).
5. **Step interactive closed-loop sessions & verify against source `.fmu`:**
   - **Reset:** `sim_session_reset` (`POST /api/workspaces/{workspace}/projects/{project}/sim/reset` with `{stage_id: "sim_plant", seed: 0, keyframe?: "...", scene?: "...", variables?: {}}`) → returns initial frame and `session_id`.
   - **Step:** `sim_session_step` (`POST /api/workspaces/{workspace}/projects/{project}/sim/step` with `{session_id, variables?: {}}`) → steps one control decision (`1 / frequency` s) and returns `time`, `qpos`, `qvel`, `action`, `ctrl`, `torque`, and `adapter_telemetry` (`bus_V`, `current_A`, `winding_C`, `torque_Nm`, `fault`, `derating`, `dc_step_J`, `stored_step_J`, `loss_step_J`, `port_work_gap_J`, `internal_residual_J`, `escalate_to_fmu`, `escalation_reasons`: `ood_envelope`, `near_protection_limit`, `contact_or_constraint_work_gap`).
   - **Close:** `close_sim_session` (`DELETE /api/workspaces/{workspace}/projects/{project}/sim/session?session_id=...`).
   - **Reference verification:** `rerun_plant_reference` (`POST /api/workspaces/{workspace}/projects/{project}/plant/rerun` with `{mode: "closed_loop", stage_id: "sim_plant", bundle_path: "...", steps: 400, seed: 0, keyframe?: "..."}` or `mode: "open_loop"` with `{bundle_path, scene, commands}` where `commands` is a full-control array `float[T, model.nu]` covering all `model.nu` MuJoCo actuators) compares surrogate vs. teacher `.fmu` from an identical reset and returns `{q_rms_rad, torque_rms_Nm, bus_V_rms, winding_C_max_err, surrogate_trip_tick, fmu_trip_tick, trip_gap_ms, surrogate_fall_tick, fmu_fall_tick, protection_decisions_match, fall_outcomes_match, max_port_residual_J, passed}` (`q_rms_rad` and `torque_rms_Nm` are computed strictly over the bound 1-DoF joints/motors; `root_pos_rms_m` is also reported on floating-base models).
6. **Batched GPU training (`mujoco_warp` / PyTorch RL) & `surrogate_batched.pt` tensor contract:**
   - Declare a daemon-compatible v2 `nodes:` entry (`kind: task`, `workflow.stages: [{id: gpu_train, node: train_policy}]` — do not use legacy `run:` tasks against `molt daemon`). For host execution on a remote daemon venv, set `runtime: {kind: host, gpus: 1}` and use a portable `command: python scripts/train.py ...` (`molt daemon` automatically resolves leading `python`/`python3` on host jobs to its own venv interpreter; optional portable `runtime.python` accepts `python3` or `{mount.<name>}/bin/python` for a mounted venv, or workspace-relative `.venv/bin/python` for local-only runs since remote snapshots exclude `.venv/`; for `kind: container`, `command: python ...` uses the container image's Python — never put an absolute host interpreter path in `command:` or `runtime.python`; headless Linux workers default `MUJOCO_GL=disabled` automatically when `libOSMesa` is absent). Pass `"target": "local"` on `POST .../runs/stage` to execute CPU/judge stages locally even when a remote daemon is registered as default. Workspace files (`assets/plant_bundles/...`) sync via workspace mirror, and local-only `mode: ro` mounts without `remote:` are automatically archived into CAS and staged into the remote job directory at launch. When forwarding `molt daemon` over SSH, include `-o ServerAliveInterval=15 -o ServerAliveCountMax=3 -o ExitOnForwardFailure=yes`.
   - `surrogate_batched.pt` loads via pure PyTorch `surrogate = torch.jit.load(pt_path).to(device)` (zero `import moltori` inside research containers; also recorded under `torchscript_signature` in `bundle.json`):
     - **16 Positional Inputs (FP64 / int64 / bool on CPU or CUDA):**
       1. `cmd`: `float64[B, N_plant]` — motor-side effort command ($\text{N}\cdot\text{m}$)
       2. `dq_motor`: `float64[B, N_plant]` — `gears * qvel[:, dof_ids]` ($\text{rad/s}$)
       3. `m_full`: `float64[B, nv, nv]` — dense mass matrix $\mathbf{M} + \Delta t\,\text{diag}(\text{dof\_damping})$
       4. `f_smooth`: `float64[B, nv]` — `qfrc_passive + qfrc_applied - qfrc_bias + unbound_qfrc`
       5. `dof_ids`: `int64[N_plant]` — joint velocity DoF indices of bound actuators
       6. `gears`: `float64[N_plant]` — MuJoCo actuator gear ratios (`1.0` for direct-drive `<motor>`)
       7. `m_diag_only`: `float64[B, N_plant]` — diagonal fallback (used only when `use_cholesky=False`)
       8. `f_bias_motor`: `float64[B, N_plant]` — motor-side smooth force fallback (used only when `use_cholesky=False`)
       9. `use_cholesky`: `bool` — `True` for full coupled Cholesky inertia projection
       10. `amps`: `float64[B, N_plant]` — motor current state (init `0.0` A)
       11. `volts`: `float64[B, N_rails]` — DC bus capacitor voltage state (init `voc_v`, e.g. `48.0` V)
       12. `winding`: `float64[B, N_plant]` — winding temperature state (init `ambient_c`, e.g. `25.0` °C)
       13. `housing`: `float64[B, N_plant]` — housing temperature state (init `ambient_c`, e.g. `25.0` °C)
       14. `slew`: `float64[B, N_plant]` — slew-limiter torque state (init `0.0` N·m)
       15. `i2t`: `float64[B, N_plant]` — thermal fuse $I^2 t$ accumulator (init `0.0` $\text{A}^2\text{s}$)
       16. `fault`: `bool[B, N_plant]` — protection fault latch state (init `False`)
     - **16-Tuple Outputs:** `(torque_motor_Nm[B, N_plant], amps[B, N_plant], volts[B, N_rails], winding[B, N_plant], housing[B, N_plant], slew[B, N_plant], i2t[B, N_plant], fault[B, N_plant], derating[B, N_plant], speed_pred[B, N_plant], dc_step_J[B], stored_step_J[B], loss_step_J[B], ood_mask[B], near_limit_mask[B], escalate_mask[B])`. Write `torque_motor_Nm` into the bound `<motor>` columns of `ctrl` before advancing MuJoCo / `mujoco_warp`; after stepping physics (`dq_after = gears * qvel_next[:, dof_ids]`), optional contact/impact work-gap escalation is `port_gap_J = ((0.5 * (dq_after - speed_pred)) * torque_motor_Nm * dt).sum(dim=-1).abs()`.
