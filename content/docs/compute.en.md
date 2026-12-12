---
title: Compute Daemons & Cluster Matrix
description: Schedule declarative GPU requests across multi-GPU hosts, inspect live NVML telemetry, run storage GC, and survive laptop or tunnel disconnects.
group: use
order: 4
---

{{loop:compute}}

## Instance-transparent GPU scheduling

Nodes declare **how many GPUs** they need (`gpus: 0 | 1 | 2 | 4 | 8 | "all"`) plus an optional resource tag (`class: a800`), rather than hardcoding fragile `CUDA_VISIBLE_DEVICES=2,3` strings into workflow manifests. The `DaemonPoolScheduler` probes registered daemons in parallel, skips GPUs occupied by foreign processes (`foreign`), and assigns conflict-free device slots automatically.

```bash
# 1. Start or install the daemon on your GPU host
molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 2. Forward :28804 from your workstation (or connect via Tailscale / Phaevo / LAN)
ssh -N -L 127.0.0.1:28814:127.0.0.1:28804 user@gpu-host

# 3. In another workstation terminal, register and probe the tagged daemon
molt remote add gpu-node http://127.0.0.1:28814 \
  --token "$MOLTORI_DAEMON_TOKEN" \
  --tags a800,8x40gb,gpu-train \
  --default

# 4. Probe live health, latency, and free/allocated GPUs
molt remote list
```

## Non-loopback daemon security

By default, `molt daemon` binds to `127.0.0.1:28804` for local or SSH port-forwarded access. When bound to a non-loopback address (such as `0.0.0.0` or a private LAN/Tailscale IP) without `--token`, the daemon atomically generates an owner-only (`0600`) bearer token in `~/.moltori-daemon/daemon.token` before accepting requests.

## Laptop sleep & tunnel disconnect resilience

Remote jobs run autonomously inside `molt daemon`:

1. If your laptop sleeps or an SSH tunnel drops briefly, active runs show an amber **reconnecting** pill while the gateway retries polling with backoff for up to 15 minutes (`MOLTORI_POLL_RECONNECT_S=900`).
2. GPU leases remain held until the daemon confirms terminal status; if a run finishes while disconnected, a background reconciler releases the lease automatically once connectivity returns.
3. Open **Cluster Matrix** (`/compute` or the top-right GPU pill) anytime to inspect per-GPU VRAM, utilization, foreign PIDs, run **GC** (`gc_daemon`), or cancel any Moltori-owned GPU slot in one click.
