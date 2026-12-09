---
title: Connect an agent
description: Claude Code, Codex, Cursor and other agents use the same operation catalog as the web app over MCP, the CLI or skill.md, acting as your standalone Moltori identity.
group: use
order: 2
---

## One catalog, several ways in

Every Moltori feature is an operation: list projects, acquire a world lease, import a scene, save an attachment revision, start training, run an evaluation… The web app, the assistant, MCP, the CLI and the Python SDK call one 130+ operation catalog, with the same names, arguments and results; writes ask for confirmation everywhere.

| Way in | For |
|---|---|
| The assistant in the web app | Mode 2 collaboration while you watch |
| MCP | Claude Code, Cursor and other MCP clients: every read and search |
| CLI | Agents in a terminal or script: reads and writes, writes confirmed in the terminal |
| Python client / SDK (`moltori.py`) | Standalone scriptable access to any catalog operation, trial ZIP downloads and reproduction |
| skill.md | Teaching an agent how Moltori is used |

## Identity

Agents authenticate with a **Moltori API token** (`# local-first: no login token needed on localhost`) and act as your standalone Moltori operator identity: they see the same workspaces, projects, and compute you see in the web app.

## MCP

The MCP endpoint is `/mcp` on the workbench's host (Streamable HTTP). It offers every read operation and search: an agent can look up projects, loops, jobs and evaluations and read the records a conclusion rests on. For writes, use the CLI or the assistant in the web app. In Claude Code:

```sh
claude mcp add --transport http moltori http://127.0.0.1:8770/mcp \
  --header "# local-first: no login token needed on localhost"
```

## CLI

```sh
npx @rungent/cli login http://127.0.0.1:8770
rungent-cli tools
```

Write operations ask for confirmation in the terminal.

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
