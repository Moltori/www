---
title: FlowGraphs, Portals & Container Networking
description: Master the four node lifecycles, switch between Portals and Bus signal views, and connect sibling containers across single nodes or multi-daemon clusters.
group: use
order: 2
---

## Signal routing: Portals vs. Bus mode

Dense robotics workflows often broadcast one motion dataset or baseline checkpoint across four or five downstream stages. Use the **Portals | Bus** switch in the Composer toolbar to keep large graphs readable:

- **Portals mode:** Collapses fan-out pipes (`>= 2` consumers) into color-coded wireless portal badges (`⇢2`, `⇢3`) on producer and consumer ports. Hovering or **clicking** any portal badge illuminates the full dashed signal trace across the canvas along with a floating signal contract pill (`name · type · ×count`) and opens the Pipe Inspector. Click the same badge again to dismiss.
- **Bus mode:** Routes multi-consumer pipes as rounded orthogonal trunks with a collision-avoiding label solver. Drag any pipe label to fine-tune its offset, or double-click to reset.

## Four node lifecycles

| Lifecycle | Purpose | Completion & downstream handoff |
|---|---|---|
| `task` | Finite batch training, data prep, export, or evaluation | Exits `0` and snapshots declared outputs into SHA-256 CAS |
| `service` | Inference server (HTTP/WebSocket/TCP) scoped via `scoped_to` | Boots first, passes `http_ready` (`/health`), tears down automatically when consumers exit |
| `interactive_gate` | Mid-DAG human-in-the-loop curation or labeling webapp | **Commit snapshot** publishes an immutable version while curation continues |
| `instrument` | On-demand Viser 3D viewer or live playground | Launched independently; skipped by batch **Run workflow** |

## Runtime placeholder expansion

| Placeholder | Meaning |
|---|---|
| `{in.<port>}` | Local staged path of an upstream artifact or pinned snapshot |
| `{out.<port>}` | Output file or directory collected into SHA-256 CAS on exit |
| `{mount.<name>}` | Resolved container or host path of a declared workspace mount |
| `{port.<name>}` | Allocated listener port for `ports.ui`, `ports.tcp`, or `ports.sim` |
| `{service.<id>.url}` | Ready HTTP base URL (`ws_url`, `host`, `port`) of an upstream `service` stage |

## Project-scoped container networking

Container-runtime stages (`runtime.kind: container`) within the same workspace and project attach to a per-project local Docker bridge (`moltori-ws-<workspace>-<hash>`), publishing mapped ports on `127.0.0.1` and registering unambiguous stage/run DNS aliases on that host. Across multiple `molt daemon` nodes, Moltori establishes managed TCP/HTTP/WebSocket relays for declared service ports (`{service.<id>.url}`) and automatically rebinds active consumers to their peer endpoints after transient tunnel or daemon reconnects. Docker bridges isolate inter-workspace container traffic; traffic to host-bound sockets traverses Linux `INPUT`. `MOLTORI_BRIDGE_HOST_FIREWALL` controls per-bridge `INPUT` filtering: `auto` (default, best-effort when running as root on Linux with `iptables` available, falling back to unmanaged if unavailable), `strict` (fail-closed if `iptables` rules cannot be applied), and `off` (disabled). When running unmanaged (`auto` without root/`iptables` or `off`), protect any unrelated `0.0.0.0` host services via host `INPUT` firewall rules (set `runtime.network: host` only when physical hardware drivers require host networking).

## Fast single-stage iteration & cold-start services

- **Pin an input:** Lock a consumer port to `<run_id>.<port>` so downstream debugging reuses a verified checkpoint immediately without rerunning upstream stages.
- **Cold-start service wait:** When an inference `service` needs extra time on first launch to download or initialize large weights, open the consuming `task` or `instrument` stage's Node Inspector and set **Service wait (s)** (or pass `molt run <consumer_pack_id> --workspace <path> --service-timeout-s 300`, `1`–`3600` seconds) to override the readiness probe timeout for that run.
- **Scratch runs:** Enable **Scratch run** (`molt run --stage <id> --scratch`) to test argument or environment overrides without mutating `flowgraph.yaml`, then promote winning settings with `promote_scratch_run`.
