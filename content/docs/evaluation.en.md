---
title: Evaluation
description: Policies are compared on one task over one set of seeds, each pair starting from the same initial observation. Every trial keeps a replay, curves and policy-camera frames.
group: concepts
order: 7
---

{{loop:evaluate}}

## Matched starts

An evaluation compares two or more policies on one task over a range of seeds (say `201-208`):

1. each seed resets the world with that seed's disturbance;
2. every policy starts from that state;
3. the server compares each trial's initial observation hash and **refuses the run if they differ**.

So any difference on a seed comes from the policies. If a policy carries training seeds, evaluation seeds that overlap them are refused too.

## New evaluation

Acquire a project world lease (see [Lease a world](/docs/compute#lease-a-world)), then click **New evaluation** on the Evaluate page: choose the scene revision, the policies to compare (the comparison can be the parent, another policy or **Hold (zero action)**), the seed range and the ticks. It runs in the background, usually a few minutes on the A800. Started from a loop, it is linked to the loop.

## Matched nominal and stressed seeds

In Scene, save two attachment revisions (for example nominal and stressed) against the same policy and scene binding. In Evaluate, acquire the project lease and choose **Run matched seeds**. Select the binding, the hosted copy of its checkpoint and both attachment revisions. Supply the seeds, control horizon, scorer and policy cameras in inference order. The form shows the active seed, parallel-world and time limits—or whether a batch evaluation worker is configured on the current gateway—before submission.

The run shows the queue, peak active worlds and the score change for each completed seed pair. **Stop run** cancels pending work and releases its batch slots while completed trials keep their recorded inputs. **`[A3]` Failure triage** (**Triage failures**) groups failed trials by their observed outcome; open a representative to see the worker step, the camera input delivered to inference, the action and the recorded faults. The replay identifies the input's original step when a fault delayed the frame.

## Reading the result

An evaluation run shows:

- **Settings**: revision, policies, comparison, seeds, ticks, matched starts;
- **Comparison**: each policy's pass rate and the task's own measure (such as the final distance to the bin centre);
- **Per seed**: who passed on each seed and how the curves run;
- **Replays**: each trial's recorded frames, viewable from other angles (oblique, side, or a scene camera).

{{shot:evaluate-run|Student against IK teacher: seeds 201–208 at 152 ticks, 8/8 each; mean distance to the bin centre 0.629 cm for the student, 0.767 cm for the teacher.}}

Use the run ID and trial index to download the original trace and settings or repeat the comparison from a terminal. [Python SDK and CLI instructions](/docs/agents#download-and-reproduce-a-trial)

## Failures are records too

A failed trial is still a valid execution record. Evaluations keep three things apart: whether the policy ran, whether the task was done, and whether it generalizes to unseen starts. Research notes report failures with the successes.
