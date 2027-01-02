---
title: Unified CLI, MCP & Rungent 0.15.8
description: Operate Moltori v0.1.8 through one OpenAPI catalog driving 98 dynamic CLI ops, 42 read-only /mcp tools, skill.md, and the ⌘J Assistant.
group: reference
order: 10
---

Moltori v0.1.8 integrates **Rungent `0.15.8`** natively: `molt up` automatically boots the local Rungent sidecar on `127.0.0.1:8770` with zero login (`local-operator` identity), exposing one unified OpenAPI/`x-rungent` catalog across the UI, CLI, MCP, and built-in Assistant.

{{shot:assistant-rungent|Moltori v0.1.8 Workbench with the Rungent 0.15.8 Assistant drawer open (⌘J / Ctrl+J).}}

## Surface split: 98 CLI ops vs. 42 read-only `/mcp` tools

| Surface | Operations | Approval Policy |
|---|---|---|
| **Unified `molt` CLI** (`@rungent/cli` over OpenAPI/REST) | **98** dynamic gateway ops + local lifecycle (`up`, `doctor`, `daemon`, `remote`, `init`, `mount`, `wrap`, `pipe`, `sink`, `validate`, `run`, `freeze`, `edge`, `skill`) | Reads and `preflight-workspace` run immediately; writes/launches prompt in TTY or require `--yes` |
| **Headless `/mcp`** (Streamable HTTP) | **42** read-only tools (`approval: "never"`) | Safe inspection, graph reads, `preflight_workspace`, and run-evidence reads |
| **Workbench Assistant (`⌘J` / `Ctrl+J`)** | AG-UI 1.0 streaming chat + native approval forms | Explicit inline approval before any mutating call |
| **`/skill.md` & `/llms.txt`** | Agent guidance & discovery | Read-only static/live guides |

## Common `molt` CLI commands

```bash
molt status                        # server: Moltori gateway 0.15.8, tools: 98
molt tools                         # list all 98 dynamic operations
molt tools daemon --json           # filter catalog as structured JSON
molt search "booster"              # search workspaces, runs, packs, and docs
molt list-daemons
molt list-workspaces
molt get-workspace-run-report --workspace 01-booster-t2 --run-id "$RUN"

# Scripted mutating calls require --yes
molt --yes save-daemon --name b-a800-06 --url http://127.0.0.1:28814 --token "$MOLTORI_DAEMON_TOKEN"
molt --host http://127.0.0.1:8771 status
```

Use `molt api <args...>` to force dispatch through `@rungent/cli` if a tool shares a name with a local command. On Windows PowerShell 5.1, pass complex JSON arguments via `--input-json <file>`.

## Connect Claude Code, Cursor, Codex, or Antigravity

```bash
# Claude Code
claude mcp add --transport http moltori http://127.0.0.1:8770/mcp
```

For Antigravity (`mcp_config.json`), merge:

```json
{
  "mcpServers": {
    "moltori": {
      "serverUrl": "http://127.0.0.1:8770/mcp"
    }
  }
}
```

Save the output of `molt skill` (or `https://moltori.com/skill.md`) to `.agents/skills/moltori-v2/SKILL.md` for agent instructions.

## Configure the built-in Assistant (`⌘J`)

Set `DASHSCOPE_API_KEY`, `GEMINI_API_KEY`, or `OPENAI_API_KEY` in your shell or `~/.moltori/rungent.env` (or configure directly in the Assistant **Model** drawer). In v0.1.8, Base URL edits preserve typed API keys while refusing to reuse saved keys across changed hosts. Without an API key, `/mcp`, `⌘K` search, `molt status`, and `molt tools` all stay active.

## 7-step agent verification sequence

1. Inspect the exact tools exposed by your session (`molt tools` vs. `/mcp`).
2. Carry `(workspace, project, profile)` from `list_workspaces`, `get_project_pipeline`, and `list_project_profiles`.
3. Read upstream README, Dockerfile, and producer/consumer scripts before editing.
4. Check FlowGraph wiring, `scoped_to` service lifetimes, and `{service.<id>.url}` / `{service.<id>.ws_url}` tokens.
5. Run `preflight_workspace` (or `molt validate --target --profile <profile>`) and explicitly report `unchecked_assumptions`.
6. With permission, run the smallest producer stage first and verify `status == "completed"` and `lineage_outputs[<port>].sha256`.
7. Compare consumer `input_digests[<port>]` against the selected producer `lineage_outputs[<port>].sha256` before declaring success.
