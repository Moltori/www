---
title: Compute Daemons & Cluster Matrix
description: Link any GPU workstation or server via molt daemon, schedule declarative GPU counts with NVML telemetry, and survive tunnel drops.
group: reference
order: 8
---

Heavy Docker builds, MuJoCo Warp rollouts, and policy training run on one or more `molt daemon` endpoints. Moltori keeps network reachability outside the product: use Phaevo, Tailscale, Nebula, LAN, or `ssh -N -L`.

{{shot:compute-matrix|Moltori v0.1.8 Cluster Matrix (/compute) showing connected daemon b-a800-06-tunnel ready with single-RTT latency diagnostics.}}

## Start & register a compute daemon

```bash
# On the GPU host
MOLTORI_WORKER_GPUS=0,1,2,3 molt daemon \
  --host 127.0.0.1 \
  --port 28804 \
  --work-dir ~/.moltori-daemon \
  --token "$MOLTORI_DAEMON_TOKEN"

# Expose :28804 via SSH tunnel, Tailscale, or Phaevo
ssh -N -L 127.0.0.1:28814:127.0.0.1:28804 user@gpu-host

# Register locally
molt remote add b-a800-06 http://127.0.0.1:28814 \
  --token "$MOLTORI_DAEMON_TOKEN" \
  --tags a800,gpu-train,mujoco-warp \
  --default

molt remote ls --probe --json
```

When bound to a non-loopback address (`0.0.0.0`, LAN, or Tailscale IP) without `--token`, `molt daemon` automatically creates an owner-only (`0600`) bearer token at `~/.moltori-daemon/daemon.token`.

## Instance-transparent GPU scheduling

Nodes declare **how many GPUs** they require (`gpus: 0 | 1 | 2 | 4 | 8 | "all"`) plus optional tags (`class: a800`) rather than hardcoded `CUDA_VISIBLE_DEVICES` indices. `DaemonPoolScheduler` probes registered daemons in parallel, skips GPUs occupied by foreign processes, and allocates conflict-free indices.

## Laptop sleep & tunnel drop resilience

Remote jobs run autonomously inside `molt daemon`:

1. If your laptop sleeps or an SSH forward drops, active runs display an amber **reconnecting** badge while polling retries up to 15 minutes (`MOLTORI_POLL_RECONNECT_S=900`).
2. GPU leases remain held until the daemon confirms terminal status; a background reconciler releases expired leases once connectivity returns.
3. Open `/compute` anytime to inspect live VRAM, utilization, foreign PIDs, run GC, or cancel Moltori-owned GPU slots.

## Manage persistent daemons

`molt daemon` also provides `install`, `status`, `uninstall`, and `gc` subcommands for `systemd --user` persistence on Linux GPU nodes.
