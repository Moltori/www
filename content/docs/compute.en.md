---
title: Compute Daemons & GPU Hosts
description: Connect any reachable remote or local GPU machine (such as b-a800-06) to localhost Moltori via molt daemon and molt remote.
group: use
order: 3
---

{{loop:compute}}

## Decoupled control plane and compute daemon

Moltori keeps the control plane on `localhost:8770` (~150–250 MB RAM, 0 GPU) and delegates all container builds, MuJoCo Warp simulations, and policy training jobs to one or more **Compute Daemons** (`molt daemon`):

- **Zero cloud coupling:** No TurboMesh, no Kubernetes ingress, and no browser login required.
- **Transport-agnostic reachability:** `molt` manages only `{name, url, token}` endpoints. Network reachability is handled cleanly by your existing connectivity layer (Phaevo, Tailscale, Nebula, LAN, or `ssh -N -L`).
- **Protected daemon boundary:** `molt daemon` binds to `127.0.0.1:28804` by default and supports an optional shared secret (`--token` / `MOLTORI_DAEMON_TOKEN`) verified on every execution and artifact endpoint.

## Connecting `b-a800-06`

```bash
# 1. On b-a800-06 (restrict allocatable GPUs if sharing the node)
MOLTORI_WORKER_GPUS=2,3,4,5,6,7 molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 2. Expose :28804 via Phaevo, Tailscale/Nebula, LAN, or ssh -N -L

# 3. Register the reachable URL locally and launch workbench
molt remote add b-a800-06 http://127.0.0.1:28804 --token "$MOLTORI_DAEMON_TOKEN" --default
molt up --daemon b-a800-06
```

Registered daemons are stored in `~/.moltori/config.yaml` and managed live on `/compute` or through `/api/daemons` (showing `ready`, `auth_failed`, and `unreachable` diagnostics).

{{shot:compute|The Compute page: live Compute Daemons table, registration guide, world leases, and simulation services.}}

## Zero-plaintext SSH and daemon tokens with HushSign

For remote GPU workstations and shared lab clusters, pair Moltori with [HushSign](https://hushsign.com) so neither SSH private keys nor `MOLTORI_DAEMON_TOKEN` secrets ever sit in plaintext dotfiles:

- **Secure Enclave `SSH_AUTH_SOCK`:** Hold GPU tunnel SSH keys inside your Mac / iPhone Secure Enclave and approve new `ssh -N -L 28804:127.0.0.1:28804` tunnels with Touch ID or Apple Watch double-tap.
- **`hs://` opaque token handles:** Store daemon bearer tokens and model gateway keys as `hs://moltori_b06` handles injected at runtime via `hs run`, keeping coding agents and FlowGraph scripts completely secret-free.

## When a daemon is offline

When the remote daemon or network channel is unreachable, the workbench remains fully responsive: workspaces, FlowGraphs, historical runs, datasets, and evaluation artifacts stay browsable on localhost, idempotent CAS transfers automatically retry transient drops, and `/compute` clearly distinguishes unreachable endpoints from token mismatches.
