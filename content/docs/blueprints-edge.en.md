---
title: Blueprints & Edge Exchange
description: Freeze verified runs into SHA-256 Blueprints for exact replay, publish edge bundles, and ingest robot MCAP/HDF5 logs back into new revisions.
group: reference
order: 9
---

Blueprints capture the exact graph, runtime images, arguments, environment, and input/output SHA-256 digests of a completed run so you can replay or compare contenders honestly weeks later.

{{shot:blueprint-report|03-vla-wam frozen round1-d1-recovered.blueprint.yaml open alongside its verified 100.0% ID/OOD evaluation metrics.}}

## Freeze & replay a Blueprint

```bash
# Freeze a completed run into blueprints/baseline.blueprint.yaml
molt freeze . --run "$RUN_ID" --name baseline

# Replay against the declared runtime resources
molt run blueprints/baseline.blueprint.yaml --workspace .

# Compare replay against the frozen run
molt get-workspace-run-report --workspace . --run-id "$REPLAY_RUN" --baseline-id "$RUN_ID"
```

Every prebuilt demo ships with ready-to-inspect Blueprints:
- `01-booster-t2/blueprints/verified-booster-t2-bakeoff.blueprint.yaml`
- `02-robotwin/blueprints/verified-robotwin-collab.blueprint.yaml`
- `03-vla-wam/blueprints/round0-d0-baseline.blueprint.yaml`
- `03-vla-wam/blueprints/round1-d1-recovered.blueprint.yaml`

Headless `/mcp` sessions expose read-only inspection tools (`read_blueprint_file`, `list_edge_bundles`), whereas compiling, freezing, publishing, and ingesting (`build_project_blueprint`, `freeze_workspace_run`, `freeze_run_lineage`, `publish_edge_bundle`, `ingest_edge_dataset`) are confirmation-gated write operations invoked via the `molt` CLI (`--yes` in scripts) or the Workbench UI.

## Exchange bundles with edge hardware (HIL)

1. Publish a producer run and output port with `publish_edge_bundle`, then inspect with `list_edge_bundles`.
2. On the robot / edge host, pull and hash-verify the bundle:
   ```bash
   molt edge pull
   ```
3. Upload collected robot logs (`MCAP`, `HDF5`, `rosbag`) over outbound HTTPS 443:
   ```bash
   molt edge push
   ```
4. Register uploaded digests back into the workspace as a new `dataset:manifest` revision via `ingest_edge_dataset`, closing the sim-to-real-to-sim data loop.
