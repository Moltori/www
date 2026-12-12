---
title: Built-in Assistant (Rungent 0.15)
description: Configure LLM providers inline with hot-reload, inspect live workspace and GPU context, and approve every write through Rungent 0.15 safety guards.
group: reference
order: 2
---

## Opening & configuring the Assistant

Press `⌘J` (`Ctrl+J` on Windows/Linux) or click **Assistant** in the top-right header of `/workbench`.

Click **Configure Assistant Model** directly inside the Assistant header to choose your provider (**DashScope / Qwen**, **Google Gemini**, **OpenAI**, or a local **OpenAI-compatible / Ollama** endpoint), paste an API key, and hot-reload the Rungent 0.15 sidecar in place. Keys are stored owner-only (`0600`) in `~/.moltori/rungent.env` and masked in the UI.

Even before an LLM key is configured, `molt up` still boots the local Rungent 0.15 sidecar so `/mcp`, `⌘K` documentation search, `molt status`, and `molt tools` work immediately.

## Rungent 0.15 confirmation & safety guards

Every mutating operation the Assistant proposes pauses for explicit human review:

- **Native forms & approval cards:** Shows exact target workspace, arguments, and impact with a 15-minute expiry (`expiresAt`) so stale proposals never fire unexpectedly.
- **Batched review:** Consecutive distinct writes from one turn combine into a single `BatchApprovalCard`.
- **High-risk cooldown:** Delete (`effect: delete`) and high-risk operations enforce a 5-second approve cooldown while keeping **Reject** immediately active.
- **Cryptographic assertion boundary:** Every Assistant-originated HTTP call carries a signed `Rungent-Assertion` verified by the gateway, while model configuration routes reject assertions so an agent can never overwrite its own credentials.
