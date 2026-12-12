---
title: Sandbox, Nodes & Wrapping
description: Test untouched robotics repositories in an interactive GPU sandbox, then wrap working commands into typed drop-in nodes.
group: use
order: 1
---

## Keep upstream repositories untouched

Moltori never requires `import moltori` or proprietary SDK decorators inside your research code. Mount an existing repository read-only (`mode: ro`) via **+ Mount** in Explorer or `molt mount`, and keep orchestration metadata cleanly separated under `.moltori/` and `nodes/<id>/node.yaml`.

## Debug first in the persistent sandbox

Click **Code** in the Workbench header to attach directly to your workspace container or host environment:

- **Open sandbox terminal:** Persistent `xterm.js` WebSocket PTY session with `/bin/bash` → `/bin/sh` fallback and optional static tools mounted at `/moltori/tools/bin`.
- **Open Web IDE:** Launches `openvscode-server` or `code-server` when present on the daemon, or falls back automatically to the built-in zero-dependency **Moltori Sandbox Lite IDE** so slim images remain editable offline.
- **Open in VS Code (SSH):** Copies or launches a direct Remote-SSH URI.

## Canonical drop-in node folder (`nodes/<id>/`)

Every wrapped command can live either inline in `.moltori/flowgraph.yaml` or as a self-contained drop-in folder under `nodes/<id>/node.yaml`:

```yaml
# nodes/train_policy/node.yaml
kind: task
command: python train.py --dataset {in.demos} --out {out.ckpt}
workdir: src_repo
runtime:
  kind: container
  image: nvcr.io/nvidia/pytorch:24.09-py3
resources:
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

You can also scaffold a workspace and wrap commands interactively from the terminal:

```bash
molt doctor
molt init -i
molt wrap -i
```
