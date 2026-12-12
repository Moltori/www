---
title: Connect an Agent (CLI, MCP & skill.md)
description: Drive every workspace and cluster operation from the unified molt CLI, Streamable HTTP MCP (/mcp), or skill.md with zero login on localhost.
group: reference
order: 1
---

## One catalog across UI, CLI & MCP

Every Moltori capability is defined in one OpenAPI and `x-rungent` operation catalog. When `molt up` runs on `127.0.0.1:8770`, it automatically boots the local **Rungent 0.15** sidecar under `local-operator` identity (protected by loopback `Host`/`Origin` guards) with zero browser sign-in required.

| Entry point | Best for |
|---|---|
| Built-in Assistant (`⌘J` / `Ctrl+J`) | Interactive in-app collaboration with native forms and approval cards |
| Unified `molt` CLI (`@rungent/cli`) | Local lifecycle (`up`, `daemon`, `remote`, `init`, `wrap`, `run`, `freeze`) plus every live gateway MCP tool |
| Streamable HTTP MCP (`/mcp`) | Claude Code, Codex, Cursor, and custom MCP clients on `http://127.0.0.1:8770/mcp` |
| `skill.md` & `llms.txt` | Teaching any coding agent FlowGraph authoring, verification, and lineage rules |

## Unified CLI (`molt` + `@rungent/cli`)

```bash
# Offline lifecycle & FlowGraph commands
molt up | daemon | remote | doctor | tunnel | init | wrap | mount | pipe | sink | validate | run | build | freeze | edge | skill

# Live gateway operations over /mcp via @rungent/cli
molt status
molt tools
molt search "Portals"
molt list-daemons
molt list-workspaces

# Mutating operations prompt for confirmation (or pass --yes in automation scripts)
molt --yes save-daemon --name gpu-node --url http://127.0.0.1:28814 --token "$MOLTORI_DAEMON_TOKEN"
```

## Connect Claude Code, Codex, or Cursor

Point any Streamable HTTP MCP client directly at your local gateway:

```bash
claude mcp add --transport http moltori http://127.0.0.1:8770/mcp
```

Share [`/skill.md`](/skill.md) (or run `molt skill`) so external agents follow Moltori's zero-invasion mounting, declarative GPU scheduling, and SHA-256 lineage conventions.
