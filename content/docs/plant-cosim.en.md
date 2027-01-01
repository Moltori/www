---
title: Plant Co-Simulation (FMI 2.0)
description: Attach FMI 2.0 Co-Simulation .fmu actuator models or distilled Zero-Picard electric-drive surrogates inside 1 kHz L2 closed-loop stages.
group: use
order: 7
---

Alongside L1 `node:` stages, Moltori supports synchronous L2 closed-loop stages (`flowgraph: <id>`) to couple a MuJoCo world, an untouched Python policy, and an effort-actuator plant model (`world <-> policy <-> adapter`) at 1 kHz (Experimental).

## Declare an L2 closed-loop stage

In Composer, click **`+ Node` → `+ Closed-loop sim stage`**, or declare it directly in `.moltori/flowgraph.yaml`:

```yaml
workflow:
  stages:
    - {id: sim_plant, name: Plant Closed Loop, flowgraph: plant_loop}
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

## Safe `.fmu` inspection & effort-actuator rules

- Bound MuJoCo actuators must be direct-effort `<motor>` transmissions on single-DoF `hinge` or `slide` joints (`dyntype="none"`, `gaintype="fixed"`). Partial binding leaves unbound actuators passing policy commands straight through.
- Call `inspect_workspace_fmu` (`GET /api/workspaces/{ws}/fmu/inspect?path=...`) to stream-parse `modelDescription.xml` (`platforms`, `can_get_set_state`, `units`, `variables`) without extracting or loading native binaries.

## Teacher (`WorkspaceFmuAdapter`) & Distilled Surrogate (`WorkspaceElectricDriveAdapter`)

Both runtimes ship via `"builtin://plant_cosim"` — zero custom adapter code required:

- **`WorkspaceFmuAdapter`**: wraps any effort `.fmu` (`coupling: "auto"` selects iterative `rollback` when `canGetAndSetFMUstate="true"`, otherwise 1-pass generalized-inertia `predictor`). Automatically converts standard FMI 2.0 / Modelica unit aliases (`N.m`, `rad/s`, `A`, `V`, `Ohm`, `degC`/`K`).
- **`WorkspaceElectricDriveAdapter`**: distill a fast Zero-Picard electro-thermal surrogate from the `.fmu` via `distill_electric_drive` (`POST /api/workspaces/{ws}/projects/{project}/plant/distill`).
  - `bench_mount: "auto"` suspends floating-base robots on a virtual pelvis stand during excitation sweeps.
  - `rail_topology` supports `"shared"` (single 48 V bus), `"separate"`, or explicit per-rail actuator mappings.
  - `k_elec` auto-scales for stiff low-inductance QDD actuators (`>= max(4, ceil(dt * max(R_hot / L) / 0.25))`).
  - Inspect `conditioning[sku].well_conditioned` before switching the `drive` block to the distilled `bundle.json`.

## Untouched Python policy contract

Policies require zero `import moltori`: `__init__` receives name-matched arguments (`params`, `workspace_dir`, `mounts`, `resolve_path`, `model`, `data`, `variables`, `checkpoint_path`), optional `reset(model, data)`, and `act(context)` returning a 1D float vector of length `model.nu`. Resolve `mode: ro` mount files via `resolve_path(...)`.
