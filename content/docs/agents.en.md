---
title: Connect an agent
description: Claude Code, Codex, Cursor and other agents use the same operation catalog as the web app over MCP, the CLI or skill.md, acting as your standalone Moltori identity.
group: use
order: 2
---

## One catalog, several ways in

Every Moltori feature is an operation: list projects, probe compute daemons, acquire a world lease, import a scene, wrap a repository node, start training, run an evaluation… The web app, the auto-booted local Rungent 0.13 assistant (`⌘J`), MCP (`/mcp`), the unified `molt` CLI (`@rungent/cli`), and the Python SDK call one **188-operation OpenAPI / `x-rungent` catalog**, with identical names, arguments, and results; writes ask for confirmation everywhere.

| Way in | For |
|---|---|
| Local assistant (`⌘J`) | Auto-booted by `molt up` (DashScope / Gemini / OpenAI); Mode 2 collaboration with approval cards |
| Unified `molt` CLI (`@rungent/cli`) | Local lifecycle (`up`, `daemon`, `remote`, FlowGraphs) plus every live MCP tool (`molt tools`, `molt search`, `molt list-daemons`) with zero login on localhost |
| MCP (`/mcp`) | Claude Code, Cursor, Codex and other Streamable HTTP MCP clients on `http://127.0.0.1:8770/mcp` |
| Python client / SDK (`moltori.py`) | Standalone scriptable access to any catalog operation, trial ZIP downloads and reproduction |
| `skill.md` & `llms.txt` | Teaching any coding agent how Moltori works without manual prompt wiring |

## Zero-login local identity

When running locally via `molt up`, Moltori authenticates loopback requests automatically as `local-operator` (protected by loopback `Host`/`Origin` guards). Local agents, `molt` CLI commands, and the built-in Rungent assistant work immediately without cloud accounts or browser sign-in.

## MCP

The MCP endpoint is `http://127.0.0.1:8770/mcp` (Streamable HTTP). In Claude Code:

```sh
claude mcp add --transport http moltori http://127.0.0.1:8770/mcp
```

## Unified CLI (`molt` + `@rungent/cli`)

`molt` runs both local lifecycle commands (`molt up`, `molt daemon`, `molt remote`) and every gateway MCP tool dynamically through `@rungent/cli` with zero login on localhost:

```sh
# 1. Start the local workbench + auto-booted Rungent 0.13 sidecar
molt up

# 2. Discover and call any of the 188 live gateway operations via Rungent
molt status
molt tools
molt search "daemon"
molt list-daemons
molt list-projects

# Mutating commands prompt for confirmation (or pass --yes in scripts)
molt --yes save-daemon --name b-a800-06 --url http://127.0.0.1:28804 --token "$MOLTORI_DAEMON_TOKEN"
```

Every Rungent command emits structured JSON on stdout (`0` ok, `1` tool error, `2` usage, `3` auth, `4` network) and supports `--host <url>` for targeting another instance.

## Download and reproduce a trial

Download the [standalone Python client](/docs/moltori.py). It uses Python 3.9+ and the gateway's live operation catalog. Set `MOLTORI_API_TOKEN` to your own token. Use `--origin` for a local gateway. These commands list the IDs you will need and save the selected trial's files:

```sh
python moltori.py list_projects
python moltori.py list_runs '{"project":"PROJECT_ID"}'
python moltori.py get_run '{"project":"PROJECT_ID","run":"RUN_ID"}'
python moltori.py download_trial '{"project":"PROJECT_ID","run":"RUN_ID","index":0}' --output trial.zip
python moltori.py acquire_world_lease '{"project":"PROJECT_ID","workload":"reproduce trial"}'
python moltori.py reproduce_trial '{"project":"PROJECT_ID","run":"RUN_ID","index":0,"lease_id":"LEASE_ID"}'
```

Replace the IDs and zero-based trial index. Use the lease ID returned by the acquire command. Confirm the last command to run the recorded policy and comparator on that seed. Read the returned run ID with `get_run`. Once it completes, use its returned index with `get_trial_reproduction` to compare the initial hash, checkpoint, tick count and outcome. Call `release_world_lease` with your project and lease ID when finished.

The ZIP contains the effective settings, run record, selected trace and recorded binding. Saved Lab scenes include their original scene archive. Packaged walking trials include the ONNX actor and the source archive URL and model path in the manifest. Portable checkpoint files are included when available. Hosted endpoints retain their checkpoint ID. Attachment and archive revisions are null for runs that did not record them.

For a Lab trial with a saved fault harness, `attachment.json` contains the transform order, parameters, seed and exact binding. The trace records the input sent to the policy, its proposed action and the worker's acknowledged control. Reproducing the comparison reuses each side's recorded attachment.

The same file is an importable SDK. Any catalog operation is available by name:

```python
import os
from moltori import Client

mf = Client("http://127.0.0.1:8770", os.environ["MOLTORI_API_TOKEN"])
trial = mf.call("get_trial_reproduction", project=project_id, run=run_id, index=0)
mf.download_trial(project_id, run_id, trial["index"], "trial.zip")
```

## skill.md

`http://127.0.0.1:8770/skill.md` is the usage guide for agents: the ways in, how to authenticate, and a few working rules: list before acting, never invent revision digests, policy ids or seeds, say so when the world is offline instead of retrying, and read an evaluation until it finishes before reading its trials.

## Tips for agents

- Have the agent put each run's id in its conclusions, so a person can open and check it.
- Don't carry large text (scene sources, data) between operations: use the ids of revisions, templates and datasets.
