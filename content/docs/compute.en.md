---
title: Compute Daemons & GPU Hosts
description: Link any remote or local GPU machine (such as b-a800-06) to localhost Moltori via molt daemon and SSH tunnels.
group: use
order: 3
---

{{loop:compute}}

## Decoupled control plane and compute daemon

Moltori keeps the control plane on `localhost:8770` (~150–250 MB RAM, 0 GPU) and delegates all container builds, MuJoCo Warp simulations, and policy training jobs to one or more **Compute Daemons** (`molt daemon`):

- **Zero cloud coupling:** No TurboMesh, no Kubernetes ingress, and no browser login required.
- **Works anywhere:** Connect an IDC A800 server (`b-a800-06`), a lab RTX workstation, or a cloud GPU box through standard SSH port-forwarding (`molt link`), Tailscale, or LAN.
- **Protected daemon boundary:** `molt daemon` binds to `127.0.0.1:28804` by default and supports an optional shared secret (`--token` / `MOLTORI_DAEMON_TOKEN`) verified on every execution and artifact endpoint.

## Connecting `b-a800-06` in two commands

```bash
# On b-a800-06 (restrict allocatable GPUs if sharing the node)
MOLTORI_WORKER_GPUS=2,3,4,5,6,7 molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# On your local machine
molt link b-a800-06 --port 28804 --token "$MOLTORI_DAEMON_TOKEN" --register
molt up --daemon b-a800-06
```

Registered daemons are stored in `~/.moltori/config.yaml` and managed live on `/compute` or through `/api/daemons`.

{{shot:compute|The Compute page: live Compute Daemons table, quick-link commands, world leases, and simulation services.}}

## When a daemon is offline

When the remote daemon or simulation worker is unreachable, the workbench remains fully responsive: workspaces, FlowGraphs, historical runs, datasets, and evaluation artifacts stay browsable on localhost, while new remote launches clearly report the offline target rather than silently falling back.
