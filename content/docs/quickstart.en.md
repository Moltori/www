---
title: Quickstart
description: Install Moltori v0.1.8, launch the local workbench with zero login, inspect three pre-baked robotics demos, and link a remote GPU daemon.
group: start
order: 1
---

Install Moltori v0.1.8 on your workstation and open the workbench at `http://127.0.0.1:8770` with zero cloud account or login wall.

## Install the v0.1.8 wheel

Download `moltori-0.1.8-py3-none-any.whl` from [GitHub Release v0.1.8](https://github.com/Moltori/moltori/releases/tag/v0.1.8), then install with `uv`:

```bash
# Include [sim] for optional local MuJoCo + NumPy 3D replay
uv tool install --reinstall --python 3.12 "./moltori-0.1.8-py3-none-any.whl[sim]"

molt --version        # moltori 0.1.8
molt doctor --fix     # verifies Python, Node.js 22.15+, npm, and Rungent 0.15.6 sidecar
```

Start the control plane, Workbench SPA, and auto-booted Rungent `0.15.6` sidecar:

```bash
molt up
```

Keep `molt up` running in one terminal. In another terminal, confirm the gateway and dynamic CLI catalog:

```bash
molt status           # server: Moltori gateway 0.15.6, tools: 98
```

For Workbench without the Rungent sidecar, pass `molt up --no-rungent`.

{{shot:hero-workbench|Moltori v0.1.8 Workbench Split view running the 01-booster-t2 prebuilt demo with zero login on localhost.}}

## Open a prebuilt benchmark demo

Three pre-baked benchmark workspaces ship inside the wheel for instant Studio exploration — no GPU queue required. Re-running stages exercises FlowGraph scheduling, HITL gates, and scoped HTTP/WS services by re-emitting staged artifacts via `emit_precomputed.py` / `live_web_surface.py` (full training recipes live in `Moltori/research-grounding`):

```bash
molt init ./booster --template demo-booster-t2
molt init ./robotwin --template demo-robotwin
molt init ./vla-wam --template demo-vla-wam
```

Pass the folder directly to `molt up ./booster` or create any template from **New workspace** in the UI. See [Prebuilt Demos](/docs/prebuilt-demos/) for exact stage topologies, run counts, and Blueprints.

## Try a local CPU template

For editable local CPU code execution from scratch, initialize one of the three starter templates:

- `arm-replay`: planned trajectory playback and tracking error in Studio.
- `quickstart`: 3-stage pendulum training, HTTP inference server, and 6-trial eval matrix.
- `car-lab`: interactive CPU car with live `car.sim` telemetry recording and snapshot commits.

```bash
molt init ./demo --template arm-replay
molt validate ./demo
molt up ./demo
```

## Link a remote GPU compute daemon

Heavy Docker builds, MuJoCo Warp simulations, and policy training run on any reachable `molt daemon` endpoint. Transport stays in your own tools (Phaevo, Tailscale, Nebula, LAN, or `ssh -N -L`):

```bash
# On the GPU host
molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# Forward with SSH, Tailscale, or Phaevo
ssh -N -L 127.0.0.1:28814:127.0.0.1:28804 user@gpu-host

# Register and verify locally
molt remote add gpu-node-01 http://127.0.0.1:28814 \
  --token "$MOLTORI_DAEMON_TOKEN" --tags a800,gpu-train --default
molt remote ls --probe
```

{{arch}}

## Build from source (optional)

```bash
cd web && pnpm install && pnpm build && cd ..
cd backend && uv venv .venv && uv sync --frozen && cd ..
npm install --prefix rungent
backend/.venv/bin/molt up
```
