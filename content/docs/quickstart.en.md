---
title: Quickstart
description: Start Moltori on localhost with zero login, scaffold a runnable 3-stage starter workspace, and link any GPU compute daemon.
group: start
order: 1
---

## Zero login, local-first

Moltori runs its control plane directly on your workstation at `http://127.0.0.1:8770` with **no cloud hosting, no login wall, and zero proprietary SDK imports in your robotics repositories**. Opening `http://127.0.0.1:8770/workbench` lands straight in the workspace as `local-operator` while auto-starting the Rungent 0.15 sidecar.

```bash
# Requires Moltori v2.2+ (check out the v2.2 release/branch after cloning)
git clone https://github.com/Moltori/moltori.git
cd moltori
cd web && pnpm install && pnpm build && cd ..
cd backend && uv venv .venv && uv sync --frozen --extra sim && cd ..
npm install --prefix rungent
export PATH="$PWD/backend/.venv/bin:$PATH"

# Scaffold a runnable 3-stage starter workspace (or click "Create 00-quickstart" in UI)
molt init ./00-quickstart --template quickstart
molt up ./00-quickstart
```

## Link a GPU compute daemon

Heavy Docker builds, MuJoCo Warp rollouts, and policy training execute on one or more `molt daemon` hosts. Network reachability stays in your existing connectivity tools (Phaevo, Tailscale, Nebula, LAN, or `ssh -N -L`):

```bash
# 1. On the GPU compute node (or install persistently with `molt daemon install --port 28804`)
molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 2. Forward or expose :28804 via SSH, Tailscale, Nebula, Phaevo, or LAN
ssh -N -L 127.0.0.1:28814:127.0.0.1:28804 user@gpu-host

# 3. Register and probe the daemon on your workstation
molt remote add gpu-node http://127.0.0.1:28814 --token "$MOLTORI_DAEMON_TOKEN" --tags a800,gpu-train --default
molt remote list
```

Open `http://127.0.0.1:8770/compute` (or click the top-right GPU pill) anytime to inspect live per-GPU utilization, VRAM, foreign processes, and storage garbage collection.

## Operating modes

- **Mode 1 · Human-first:** Author FlowGraphs in **Composer** (`Portals` or `Bus` signal views), inspect live curves, 3D trajectories, and Viser apps in **Studio**, or drive every operation via `molt` CLI.
- **Mode 2 · Agent-assisted:** Open the built-in **Rungent 0.15** assistant (`⌘J` / `Ctrl+J`) or connect Claude Code, Codex, or Cursor to `http://127.0.0.1:8770/mcp`. Every mutating action renders a native form or approval card before writing.

## Land your own research repository

1. **Mount an untouched repository read-only:** Attach your existing codebase with `molt mount src src_repo ./00-quickstart --local /path/to/repo --mode ro` (or **+ Mount** in Explorer). Your repository stays 100% free of `import moltori`.
2. **Test in Sandbox, then wrap into `nodes/<id>/`:** Open **Code → Sandbox Terminal** (`xterm.js` PTY) to verify commands interactively, then run `molt wrap -i` or edit `nodes/<id>/node.yaml` with declarative GPU counts (`gpus: 1`). For local host/Python commands starting with `python` or `python3`, place a `.venv` in the local workspace outside the mounted repository and set `runtime.python` to `.venv/bin/python` (or `.venv/Scripts/python.exe`) relative to the working directory — Moltori invokes that workspace interpreter in place without copying virtual environments into run snapshots.
3. **Compare on matched seeds & freeze lineage:** Stream live series and evaluation tables into Studio, preview self-contained HTML outputs in an isolated sandbox, and freeze winning experiments into SHA-256 Blueprints (`molt freeze`).
