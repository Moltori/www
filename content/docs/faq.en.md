---
title: FAQ
description: Common questions about sign-in, world leases, who sees what, reproducibility, bringing your own policy, and the assistant.
group: use
order: 5
---

## What account do I need?

A standalone Moltori operator account or personal API token. The docs and research notes need no sign-in; opening the workbench takes you through the built-in `/login` page and back.

## Can others see my projects?

For now every signed-in user sees the same projects. Don't put data in a project that shouldn't be shared.

## Why does opening a revision ask first?

Opening a revision replaces the live physics state inside your leased world, so the workbench confirms before discarding the current state. While your project holds a world lease, other projects see **World busy** and cannot replace it (see [Lease a world](/docs/compute#lease-a-world)). Evaluations run in isolated matched-seed episodes.

## How far can I trust a conclusion?

Look at the evidence: how many seeds, whether they overlap training seeds (overlaps are refused), and the trial replays. CPU imitation training reproduces byte for byte; PPO on a GPU doesn't guarantee it, so repeat a one-run claim. Research notes say which reproductions succeeded and which didn't.

## Will the assistant change things on its own?

In **Mode 1 · Human-first**, you operate the workbench directly. In **Mode 2 · Agent-assisted**, each write requires confirmation, with extra attention drawn to replacing a world, driving a policy or deleting a record. **Mode 3 · Autonomous [A0]** is planned for Phase 2 with explicit goals, scoring rules and GPU budgets.

## Can I bring my own policy?

Yes—in two ways:

- **Local Policy (Browser Pipe):** run the Python wrapper (`local_policy.py`) on your laptop on `ws://127.0.0.1:<port>` and attach interactively from **Scene → Policy** so your weights never leave your machine.
- **Hosted inference endpoint:** choose this source in **Scene → Policy** and enter your private inference URL to drive the scene. For matched-seed batch evaluation, register the endpoint and checkpoint digest in the policy library.

Attaching checks that the policy matches the scene's observation interface and actuator order. See [Local policy](/docs/policies#local-policy).

## How do I connect my agent?

Over MCP, the CLI, the Python SDK (`moltori.py`), or `skill.md`, with a Moltori API token. See [Connect an agent](/docs/agents).
