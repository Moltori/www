---
title: Data and tasks
description: A task says where a trial starts and what counts as success; datasets are the demonstrations and trajectories training learns from, collected from evaluations, imported or added from samples.
group: concepts
order: 4
---

{{loop:data}}

## Tasks

A task is a **scene revision**, a **reset distribution** and a **success criterion**. For CartPole:

| Field | Example | Meaning |
|---|---|---|
| Scene revision | CartPole initial state | The world it starts from |
| Coordinate | The pole's joint | What is controlled |
| Target and band | 0 ± 0.2 rad | The range that counts as success |
| Ticks | 120 | The most control ticks in one trial |
| Dwell | 20 | Ticks in a row inside the band to succeed |
| Disturbance | ±0.6 rad | The random disturbance each seed resets with |

A trial ends at the tick it meets the criterion, recorded as its **success tick**. Create one on **Data → Tasks → Create task**; a task used by a job, evaluation or loop can't be removed.

## Datasets

**Data → Datasets** lists the project's datasets: name, source and size (episodes / held out · frames), each downloadable. They come from:

- **Collect**: all of one policy's trials in an evaluation become a demonstration dataset, the last episode held out.
- **Import**: upload a demonstration JSON document.
- **Add sample**: check and import a bundled sample (such as pendulum demonstrations). CartPole's public demonstrations are a built-in dataset and are listed already.

Some trainers need no dataset prepared in advance: block-into-bin imitation has its teacher demonstrate on random placements and fits the student from those demonstrations.

{{shot:data|The Data page: each dataset's source names the evaluation and policy whose trajectories it holds.}}

## Planned archive storage and curation

Today's datasets store validated `mujoco.demonstrations.v1` episodes (state, actuator commands, and train/validation splits). Format-agnostic raw archive storage—keeping lossless source files such as MCAP with digest and provenance, then deriving versioned LeRobot v2.1/v3, GR00T, and RLDS views—is planned next (MVP M3), along with `[A1]` Data Curation triggers for schema mapping.
