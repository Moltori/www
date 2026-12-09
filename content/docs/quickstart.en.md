---
title: Quickstart
description: Start Moltori on localhost with zero login, link a GPU compute daemon such as b-a800-06, and run your first robotics FlowGraph or CartPole loop.
group: start
order: 1
---

## Zero login, local-first

Moltori runs directly on your machine at `http://127.0.0.1:8770` with **no cloud hosting, no TurboMesh dependency, and no browser sign-in screen**. Opening `http://127.0.0.1:8770/workbench` lands straight in the workspace as the local operator.

```bash
git clone https://github.com/Moltori/moltori.git
cd moltori
cd web && pnpm install && pnpm build && cd ..
cd backend && uv venv .venv && uv sync --frozen && cd ..
export PATH="$PWD/backend/.venv/bin:$PATH"

molt up
```

## Connect a GPU compute daemon (e.g. `b-a800-06`)

Because the control plane is decoupled from GPU execution and network transport, Moltori behaves identically wherever you run it. Expose `:28804` with your own network layer (Phaevo, Tailscale, Nebula, LAN, or `ssh -N -L`), then register the reachable URL:

```bash
# 1. On the GPU compute node (e.g. b-a800-06)
molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 2. Register the reachable URL in ~/.moltori/config.yaml (after exposing via Phaevo / VPN / SSH)
molt remote add b-a800-06 http://127.0.0.1:28804 --token "$MOLTORI_DAEMON_TOKEN" --default

# 3. Launch localhost workbench pointing to that daemon
molt up --daemon b-a800-06
```

Open `http://127.0.0.1:8770/compute` to verify live GPU inventory, latency, and switch between linked daemons dynamically.

{{shot:compute|The Compute page: linked compute daemons (such as b-a800-06), live GPU telemetry, and world services.}}

## Operating modes

- **Mode 1 · Human-first:** Author FlowGraphs in **Composer**, inspect live runs and replays in **Studio**, or drive every operation via `molt` CLI.
- **Mode 2 · Agent-assisted:** Open the in-app **Rungent 0.13** assistant (`⌘J` / `Ctrl+J`) or connect Claude Code / Cursor to `http://127.0.0.1:8770/mcp`. Every mutating action renders a native form or approval card before writing.

## First end-to-end loop

1. **Wrap an untouched repository:** Open any local robotics repo folder in `/workbench`, try its native command in the sandbox terminal, and click **Wrap Command as Node** (`molt wrap`). Your repo stays 100% free of `import moltori`.
2. **Wire pipes and Studio sinks:** Connect outputs to downstream training/evaluation stages and attach live Viser, WebRTC, or trajectory sinks in Studio.
3. **Compare policies on matched seeds:** Save immutable scene revisions, evaluate baseline vs. candidate checkpoints on identical seeds, and freeze a SHA-256 Blueprint (`molt freeze`).

{{shot:scene|The Scene page: live MuJoCo world on the left and immutable saved revisions on the right.}}
