---
title: Sandbox, Nodes & Wrapping
description: Mount untouched robotics repositories read-only, debug inside a persistent sandbox, and wrap CLI commands into typed FlowGraph nodes.
group: use
order: 4
---

Moltori requires zero `import moltori` or SDK wrappers inside your research repository. Keep upstream code untouched under a read-only mount (`mode: ro`) and store orchestration metadata cleanly in `.moltori/` or `nodes/<id>/node.yaml`.

{{shot:workbench-explorer|01-booster-t2 workspace in Moltori v0.1.8 Explorer showing blueprints/, datasets/, runs/, staged/, and .moltori/.}}

## Mount an existing repository

Choose deliberately between automatic local upload and a pre-existing worker checkout:

```bash
# Option A: upload your local checkout on Run (omit --remote)
molt init ./my-ws --name my-ws --default-profile remote
molt mount src_repo src_repo ./my-ws --mode ro --local /path/to/repo

# Option B: use an existing checkout on the remote GPU worker
molt mount src_repo src_repo ./my-ws --mode ro --local /path/to/repo --remote /remote/path/to/repo
```

Use `container_path` in `.moltori/workspace.yaml` to preserve upstream sibling dependencies such as `../mjlab_research`.

## Debug first in the persistent sandbox

Click **Code** in the Workbench header to attach to the workspace container or host environment:

- **Open sandbox terminal**: persistent `xterm.js` WebSocket PTY session.
- **Open Web IDE**: opens `openvscode-server` / `code-server` when installed, or falls back to the built-in **Moltori Sandbox Lite IDE**.
- **Open in VS Code (SSH)**: copies or launches a Remote-SSH URI.

## Wrap CLI commands into typed nodes

```bash
molt wrap prep ./my-ws --workdir src_repo --runtime-kind container --image my-sim:latest --gpus 1 \
  --out manifest=manifest.json -- python scripts/prep.py --repo {mount.src_repo} --out {out.manifest}

molt wrap score ./my-ws --workdir src_repo --runtime-kind container --image my-sim:latest --gpus 1 \
  --in manifest:metrics:json --out report=metrics.json curve=curve.csv \
  -- python scripts/score.py --in {in.manifest} --report {out.report} --curve {out.curve}

molt sink eval_board ./my-ws --kind eval --name "Eval Matrix" --decoder eval_table
molt pipe p_manifest ./my-ws --from prep.manifest --to score.manifest --type metrics:json
molt pipe p_report ./my-ws --from score.report --to eval_board --type metrics:json
```

Commands execute as argument lists (put sequential commands in separate stages linked by pipes; a bare `&&` fails validation unless quoted intentionally).

## Drop-in `nodes/<id>/node.yaml` contract

Every wrapped node can live inline inside `.moltori/flowgraph.yaml` or as a drop-in folder at `nodes/<id>/node.yaml`:

```yaml
kind: task
command: python train.py --dataset {in.demos} --out {out.ckpt}
workdir: src_repo
runtime:
  kind: container
  image: nvcr.io/nvidia/pytorch:24.09-py3
  gpus: 1
  shm_size: 16g
inputs:
  demos:
    type: dataset:npz
    default: datasets/initial_demos.npz
outputs:
  ckpt:
    type: model:bundle
    path: checkpoints/latest
```

Custom block contracts live in `.moltori/blocks/<id>.yaml` (or drop-in `blocks/<id>.yaml` + `blocks/<id>.py`).
