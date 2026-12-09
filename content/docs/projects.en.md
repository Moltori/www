---
title: Projects
description: A project keeps versioned records for Scene, Data, Training, Policy and Eval & scoring alongside a timeline of experiment turns.
group: concepts
order: 2
---

{{loop:project}}

## What a project holds

| Record | What it is |
|---|---|
| Scene revision | A saved snapshot of the world that tasks and evaluations start from |
| Task | A scene revision, a reset distribution and a success criterion |
| Dataset | Demonstrations and trajectories from evaluations, imports or samples |
| Training job | Trainer, recipe, inputs and the checkpoints it produced |
| Policy | Built-in, trained, hosted endpoint, or local browser-pipe policy, with lineage, bindings and Attachment & Fault Harness revisions |
| Evaluation | A matched-start comparison or nominal-vs-stressed burst with per-seed trials, replays and `[A3]` failure triage |
| Loop | One question's turn from inputs to conclusion |

Every record has an id, and records refer to each other by id: an evaluation knows which policies or attachment revisions it compared and which scene revision it started from; a policy knows its parent and its training data. Each project's world lease history and elapsed GPU time are recorded on [Compute](/docs/compute#lease-a-world).

## The Overview

A project's Overview is the timeline of its loops, newest first. Follow a turn back to its parent to see which policy revision changed and how the child performed on the same seeds. Each loop is a card: its stage, its outcome, and links to the dataset, task, job, policy and evaluation it used.

## Across projects

- Scene revisions can be shared: a new project can start from another project's revision (ask the assistant to "copy this YAM revision in").
- Built-in policies join every project that has their scene.
- A project can be deleted from its menu; the records only it owns go with it, and deletion is refused while the live world or an attached policy is using it.

For now every signed-in user sees the same projects.
