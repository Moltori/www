---
title: Tour of the workbench
description: Track experiment turns on Overview and enter any of the six workbench pages to work with a V2 entity or its standalone GPU compute host.
group: start
order: 2
---

## The top bar

On the left is the project switcher and—inside a project—the **World lease** pill showing whether a GPU simulation world is available, active, or busy; in the middle **Projects**, **Compute**, **Research** and **Docs**; on the right search (⌘K), the assistant (⌘J) and your account (language, theme, sign out).

- **Search** finds projects, scenes, policies, jobs and runs across all projects; its last row hands the question to the assistant.
- **The assistant** is a sidebar you can close; it takes no fixed room on the page, and expanded it fills the window.

## Projects

One card per project, with its counts of loops, scenes, policies, jobs and runs. Click **New project** to start, or **Ask the assistant** to have it create one.

{{shot:projects|The project list: each card counts the records in one project.}}

## Workbench pages

Open **Overview** to review the project’s [loops](/docs/loops) or select **Start next loop** to record a new turn. Scene, Data, Train, Policies and Evaluate open the corresponding V2 entities. Compute opens the standalone GPU compute host view. Start on any page. For example, connect a controller in **Scene → Policy** and open **Evaluate** to compare matched seeds without running **Train**.

| Page | What it is for |
|---|---|
| **Scene** | Lease and control the live world (run, pause, step, reset), manage scene revisions, connect a library, hosted, or local browser-pipe policy, and compose Attachment & Fault Harness revisions |
| **Data** | Datasets (collect, import, add a sample) and tasks (create task) |
| **Train** | The trainers available here, training jobs, and each job's metrics and checkpoints |
| **Policies** | The policy library: built-in, trained, hosted endpoint and local browser-pipe policies, with their lineage and bindings |
| **Evaluate** | Evaluation runs: matched-start comparisons, **Run matched seeds** (nominal vs. stressed attachment bursts), per-seed results, replays and **`[A3]` Failure triage** |
| **Compute** | Inspect world leases, service readiness and reserved GPU time |

In **Mode 1 · Human-first**, use the pages directly. To bring your own policy, open **Scene → Policy** and select **Local Policy (Browser Pipe)** or **Hosted inference endpoint**. In **Mode 2 · Agent-assisted**, **Ask the assistant** includes the current page and project and asks before each write. **Mode 3 · Autonomous [A0]** is planned for budget-bounded loops in Phase 2.

## Compute

**Compute** shows **World leases** (active owner, expiry, release and elapsed reserved GPU time), which GPU compute host runs the live world, its state, and whether each world service is ready. While the world is offline or held by another project, records stay readable, but physics can't advance and policies can't attach. See [Compute](/docs/compute).

## Research

**Research** holds whole loops on record: the question, the method, where every number comes from, screenshots and data figures, and "Reproduce with the assistant". Anyone can read them.
