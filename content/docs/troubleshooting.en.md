---
title: Doctor & Troubleshooting
description: Diagnose Python, Node.js, Rungent 0.15.8 lockfile drift, daemon connectivity, and MCP loopback issues in Moltori v0.1.8.
group: start
order: 3
---

Run `molt doctor --fix` whenever upgrading Moltori or bringing up a new workstation.

## Upgrade & Rungent sidecar drift

Moltori v0.1.8 checks installed Rungent package versions against the bundled lockfile (rather than only checking file existence) and reruns `npm ci` automatically during `molt doctor --fix` when mismatched.

```bash
molt --version                  # expect: moltori 0.1.8
molt doctor --fix --json        # expect: "ok": true
molt doctor --json ./my-ws      # validates FlowGraph, mounts, and Blueprint schema
```

Requirements for the local Rungent `0.15.8` sidecar:
- **Node.js `>= 22.15`** (for built-in `node:sqlite`).
- **`npm`** available on `PATH` (co-located with `node` is detected automatically).
- If you only need the Workbench UI without `/mcp` or the `⌘J` Assistant, run `molt up --no-rungent`.

## Daemon probe states (`ready` / `auth_failed` / `unreachable`)

Run `molt remote ls --probe --json` or open `/compute` to classify every registered GPU daemon in a single round trip:

| State | Meaning | Action |
|---|---|---|
| `ready` | Reachable and Bearer token verified (`authenticated: true`) | Ready to accept runs |
| `auth_failed` | TCP succeeded, token missing or mismatched | Re-run `molt remote add` with matching `--token` |
| `unreachable` | Connection refused or timed out | Verify Phaevo, Tailscale, VPN, or `ssh -N -L` tunnel |

## Assistant model settings & API keys

In v0.1.8, editing the **Base URL** in the Assistant model setup form preserves your typed API key, and the backend blocks reusing a saved key across a changed destination host. Provide keys via environment variables (`DASHSCOPE_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`) or `~/.moltori/rungent.env`.

Even without an API key, `molt up` still launches `/mcp`, `⌘K` doc search, `molt status`, and `molt tools`.

## Headless MCP vs. CLI tools

- `/mcp` intentionally serves **42 read-only tools** (`approval: "never"`): discovery, graph inspection, `preflight_workspace`, and run evidence.
- `molt tools` (`@rungent/cli` over OpenAPI/REST) exposes **98 operations**, including confirmation-gated writes and launches (`--yes` in scripts).
- On Windows PowerShell 5.1, pass complex JSON object arguments via `--input-json <file>`.
- Always connect MCP clients to the **gateway** origin (`http://127.0.0.1:8770/mcp`), never to a forwarded compute daemon port (such as `:28804` or `:28814`).

## Remote submission timeouts

Remote preflight and upload waits share a bounded submission deadline (`45 s` default) while shielding the underlying background upload task. If a large repo upload times out during request waiting, check run status via `molt get-workspace-run` before retrying.
