---
title: The assistant
description: The assistant reads every record, fills in forms for you and waits for confirmation before writing. It uses the same operations as the web app, can carry you through a whole loop, and reproduces research notes.
group: use
order: 1
---

## Opening it

Press ⌘J (Ctrl J on Windows) or click **Assistant** at the top right. It is a sidebar that can expand to fill the window or close at any time; past conversations are under its history. **Ask the assistant** on each page hands it the page and project.

{{shot:assistant|The assistant opened on a project's Overview: it knows the project and offers a few ways to start.}}

## What it does

- **Reads**: projects, loops, scene revisions, tasks, datasets, jobs, policies, evaluations and compute, and answers questions like "what should this project do next?".
- **Writes**: imports scenes, creates tasks, deploys policies, starts training and evaluations, starts and concludes loops.
- **Opens pages**: after an operation it takes you to the record.

## Confirmation & Rungent 0.13.0 safety guards

Every write the assistant proposes pauses for approval first (powered by Rungent 0.13.0): showing the exact target, impact, and arguments. Inputs open the page's own native React form with a default 15-minute expiry (`expiresAt`) so stale prompts never execute unexpectedly. Consecutive distinct writes from one model step batch into a single `BatchApprovalCard` for one-shot review. High-risk (`risk: high`) and delete (`effect: delete`) confirmations enforce a 5-second approve cooldown while keeping Reject immediately active, and human wait time is excluded from execution trace durations.

## Good requests

- Name the project and the goal: "In the yam project, compare the latest student with the IK teacher on seeds 201–208."
- Have it look before it acts: "List this project's scene revisions, then start a loop from the latest."
- Ask for evidence: "Which evaluation does this conclusion rest on?"

The assistant answers from the records and never calls something submitted "done". When the world is offline it says so and doesn't retry on its own.

## Reproducing a research note

Every [research note](/research) has **Reproduce with the assistant**: one click opens the workbench with the assistant holding the note's prompt and steps, rerunning them step by step in a new project and asking before each write.

## Operating modes and roadmap

To bring your own policy, open **Scene → Policy** and choose **Local Policy (Browser Pipe)** or **Hosted inference endpoint**. The same workflow supports direct operation and assistant collaboration.

- **Mode 1 · Human-first (available today):** every page, CLI command, and Python SDK call works directly with the assistant closed.
- **Mode 2 · Agent-assisted (available today):** the in-app assistant (⌘J) operates over the full 210+ operation catalog (covering both the Everything-as-Code Workbench and hosted Sim/Lab loops) with native forms, batched approvals, and 5-second danger cooldowns; **`[A3]` Failure triage** clusters failed trials on evaluation runs. Dedicated specialist triggers for `[A1]` Data Curation, `[A4]` Attachment & Faults, and `[A5]` Scene Authoring roll out incrementally.
- **Mode 3 · Autonomous `[A0]` (Phase 2) and `[A2]` Calibration Digital Twin (Phase 3):** planned next—budget-bounded autonomous loops under an explicit goal, scorer, and GPU ceiling (Phase 2), and real-to-sim calibration twins from hardware logs (Phase 3).
