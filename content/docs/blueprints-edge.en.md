---
title: Blueprints & Robot Edge Sync
description: Freeze end-to-end SHA-256 execution lineage into portable Blueprints and exchange verified model bundles and episode logs with physical robots.
group: use
order: 5
---

## Freeze reproducible Blueprints

Once an evaluation run establishes a result worth keeping, freeze its exact code tree, container image or Dockerfile, mount digests, parameters, and upstream checkpoint lineage into an immutable YAML artifact:

```bash
molt freeze ./workspaces/01-booster-t2 --run <run_id> --name nominal-v1
molt run ./workspaces/01-booster-t2/blueprints/nominal-v1.blueprint.yaml
```

You can also export standalone Docker Compose and Slurm batch bundles for cluster handoff with `molt compile`.

## Physical robot edge exchange (`molt edge`)

Moltori includes a lightweight digest-verified edge workflow over outbound HTTP/HTTPS so robot onboard computers never need inbound SSH opened from the cluster:

```bash
# Pull a published model:bundle onto the robot with SHA-256 verification
molt edge pull <bundle_name> --workspace <ws> --gateway http://127.0.0.1:8770 --out ./actor.pt

# Push recorded robot episodes (MCAP / HDF5 / NPZ) back into a dataset:manifest
molt edge push recovery_demos ./episode_042.mcap --source-episode-id ep-042 --workspace <ws>
```

When `source_episode_ids` metadata is recorded on `dataset:manifest` inputs and evaluation cohorts, downstream evaluations flag overlaps (`cohort_lineage`) so recovery fine-tuning data is distinguished from held-out test suites.
