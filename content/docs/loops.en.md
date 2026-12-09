---
title: Loops
description: The V2 architecture has two connected loops. On Overview, a Loop records one experiment turn and its conclusion.
group: concepts
order: 1
---

{{loop:loop}}

## Two routes through the architecture

The **fast simulation and evaluation loop** follows Data → Eval & scoring → Policy ↔ Scene → Data. The policy sends actions to the scene and receives observations. Recorded trajectories return to Data for scoring. Enter at Scene, Policy or Evaluate to debug a software-in-the-loop controller, stress it with faults, run a matched-seed burst or synthesize data without training.

The **outer training and real-world loop** follows Data → Training → Policy → Scene / Real world → Data. Scores can guide retraining. Phase 3 adds physical trials, with measurements used to calibrate the scene and simulation results checked for transfer to hardware.

## One tracked turn

On a project's Overview, a Loop record starts with a question and links the inputs used to answer it. Select a scene revision, task, dataset or parent policy as needed. A turn can include a training job or use an existing policy. Compare policies on matched seeds, then record the evidence and one outcome — **improved**, **no change**, **regressed** or **inconclusive**. The Loop page links to the records for that turn.

Today you drive each turn directly (Mode 1) or with assistant confirmation (Mode 2); Mode 3 `[A0]` budget-bounded autonomous loops are planned for Phase 2, and real-world calibration joins in Phase 3.

{{shot:loop|A concluded loop: inputs, training, policy and evaluation cards, with the conclusion below.}}

## Following the turn before

A new loop can **follow a parent loop**. Without other inputs, it takes the parent loop's policy as its parent policy, so:

- every generation of children is compared with its direct parent, not only with the first baseline;
- on the Overview, the string of loops is the history of the line of research, regressions and inconclusive turns included.

## Writing the conclusion

Write only what the evidence supports: which seeds, how many ticks, how many passes, by how much. One PPO run on a GPU is not guaranteed to reproduce, so say whether a claim rests on one run or several. When unsure, choose **inconclusive** and say what the next turn should test.

## Where to do it

- **Overview**: **Start next loop**.
- **Loop page**: train in this loop, evaluate in this loop, **Conclude loop**.
- The assistant: "Start a loop asking …", "Conclude this loop as improved: …".

Related: [Projects](/docs/projects), [Evaluation](/docs/evaluation).
