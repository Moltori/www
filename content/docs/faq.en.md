---
title: FAQ
description: Common questions about zero-login local operation, read-only repository mounts, container networking, GPU daemon disconnects, and reproducibility.
group: reference
order: 4
---

## Do I need an account or cloud login?

No. `molt up` runs locally on `http://127.0.0.1:8770` and authenticates loopback requests automatically as `local-operator` with `Host`/`Origin` CSRF protection. Your code, datasets, and run records stay on your own machines.

## Do I have to modify my robotics repository or add `import moltori`?

No. Mount existing repositories read-only (`mode: ro`) via **+ Mount** or `molt mount`. Orchestration metadata lives outside your source code in `.moltori/` and `nodes/<id>/node.yaml`.

## Can multiple containers in my project talk to each other safely?

Yes. Container stages within the same workspace and project attach to a per-project local Docker bridge (`moltori-ws-<workspace>-<hash>`) with `127.0.0.1`-only host port publishing, and use managed relays for declared service ports across multi-daemon clusters while isolating inter-workspace container traffic. `MOLTORI_BRIDGE_HOST_FIREWALL` supports `auto` (best-effort Linux root `iptables` `INPUT` filtering), `strict` (fail-closed), and `off` (disabled); when unmanaged (`auto` without root/`iptables` or `off`), use host `INPUT` firewall rules on managed bridge interfaces if unrelated host services bind `0.0.0.0`.

## What happens if my laptop sleeps or my SSH tunnel drops mid-training?

Training continues uninterrupted inside `molt daemon` on the GPU host. The local gateway displays an amber **reconnecting** badge, retries polling for up to 15 minutes (`MOLTORI_POLL_RECONNECT_S=900`), and reconciles GPU leases automatically when connectivity resumes.

## How are evaluation claims kept honest and reproducible?

Declared inputs, checkpoints, and container recipes are hashed into SHA-256 CAS, and read-only mount digests are recorded (snapshotting local mounts into CAS when available or hashing remote mount locator metadata for daemon-local mounts). When configured, `http_ready` probes verify that running inference services report the expected `model_sha256`, evaluation stages check `dataset:manifest` `source_episode_ids` to flag training/recovery cohort overlaps (`cohort_lineage`), and `molt freeze` locks the execution DAG into a replayable `.blueprint.yaml` artifact.

## Will the Assistant mutate files or launch GPUs without asking?

No. Every write operation requires human confirmation through a native form or approval card, with a 5-second approve cooldown on destructive actions.
