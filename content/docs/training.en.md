---
title: Training
description: A trainer, a recipe and inputs make checkpoints, which join the policy library with their parent and training data. Imitation, search and PPO trainers.
group: concepts
order: 5
---

{{loop:train}}

## Trainers

The top of the Train page lists the trainers available in this project; which ones depends on the project's scenes:

| Trainer | Kind | Input | Where it runs |
|---|---|---|---|
| Linear state-feedback imitation | Imitation | A demonstration dataset | CPU, minutes |
| Cross-entropy search | Search | A task | CPU, independent MuJoCo rollouts |
| Bin imitation (camera-conditioned student) | Imitation | A block-into-bin revision and a teacher | CPU with offscreen rendering |
| Microduck PPO | Reinforcement learning | A recipe and an optional parent | GPU (A800) |

## Starting a job

Click **Start training** and choose the trainer, its input (dataset, task or scene revision) and a parent policy, filling in parameters or a saved recipe where needed. Started from a loop page, the job is linked to that loop.

## The job page

Each job has a page: status, trainer, learning mode, metrics and checkpoints. Metrics with a history draw as curves; otherwise their final values show. Each checkpoint row can **Open policy**, **Evaluate this policy**, and download the checkpoint and recipe.

{{shot:train-job|A block-into-bin job: teacher 176/176, student 20/20 held-out checks, a fit over 26 752 control ticks.}}

## Recipes

Trainers with many parameters, such as PPO, use **recipes**: a named, versioned set of saved parameters. A new job can start from a recipe, or you can create one first with **New recipe**.

## Reproducibility

CPU imitation training with the same inputs reproduces (a research note reproduced a checkpoint byte for byte). PPO on a GPU does not guarantee it: the same inputs can train a different child, so claims need repeats.

*Roadmap note:* Today GPU training covers single-node Microduck PPO on A800 alongside the CPU imitation and search trainers above. Managed multi-GPU RL and VLA fine-tuning over derived dataset views are planned for later phases.
