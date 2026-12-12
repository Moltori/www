---
title: Doctor, Tunnels & Troubleshooting
description: Diagnose local and daemon dependencies, forward remote container ports, manage systemd services and storage GC, and run slim or air-gapped containers cleanly.
group: start
order: 2
---

## Preflight diagnostics (`molt doctor`)

Run `molt doctor` anytime to inspect Python, Node (`>= 22.15`), Docker, NVIDIA GPU visibility, Rungent sidecar readiness, and live health across all registered compute daemons:

```bash
molt doctor --fix
molt remote list
```

## Persistent daemon service & storage garbage collection

On Linux GPU hosts, install `molt daemon` as a user-level `systemd` service and reclaim unreferenced CAS blobs and exited container scratch directories without touching pinned runs:

```bash
# Install and check user systemd unit (~/.config/systemd/user/moltori-daemon.service)
molt daemon install --port 28804 --gpus 0,1
molt daemon status

# Prune unreferenced CAS blobs, idle managed Docker networks, and old run scratch directories
molt daemon gc --max-gb 50 --max-age-days 7
```

## Forward allocated run TCP ports (`molt tunnel`)

Studio automatically reverse-proxies HTTP and WebSocket UIs declared under `ports.ui`. When you need local TCP access to a port declared on an active remote run (`ports.ui`, `ports.tcp`, or `ports.sim`), open an authenticated loopback tunnel to that run's allocated port:

```bash
molt tunnel <run_id> --target-port <allocated_or_declared_port> --port 18080
```

## Slim containers, headless EGL & air-gapped mirrors

Moltori's container runner eliminates three common cluster failure modes automatically:

- **Non-root UID/GID home & cache mounts:** Mounts a writable synthetic `HOME` and persistent shared caches (`HF_HOME`, `UV_CACHE_DIR`, `TORCHINDUCTOR_CACHE_DIR`, `TRITON_CACHE_DIR`, `WARP_CACHE_PATH`) so arbitrary host UIDs never hit `PermissionError`.
- **Headless MuJoCo EGL acceleration:** Automatically injects `10_nvidia.json` ICD metadata whenever GPUs or `MUJOCO_GL=egl` are active on slim Debian/Ubuntu images.
- **Mirror & offline policy passthrough:** Forwards mirror and offline environment variables (`HF_ENDPOINT`, `HF_HUB_OFFLINE`, `PIP_INDEX_URL`, `UV_INDEX_URL`) from the daemon host into job containers while skipping URLs containing embedded `username:password@` credentials by default — always supply credential-free mirror URLs on shared hosts.
