---
title: Example worlds
description: The worlds that come with Moltori: CartPole, the servo pendulum, the YAM arm's block into bin, and Microduck walking. Each has a research note with a whole loop.
group: use
order: 4
---

## CartPole

A pole balanced on a cart: a four-dimensional state and one actuator, so every failure is easy to read. A good first loop: hand-tuned PD and LQR controllers, matched-start evaluation, the winner's trajectories as data, and children trained by imitation and cross-entropy search.

Template: **New from template → CartPole**. Research note: [CartPole data loop](/research/cartpole-data-loop).

## Servo pendulum

A single-joint servo pendulum: turn the arm to a commanded angle and hold it, the smallest whole data loop. Good practice for task definitions (target, band, dwell) and imitation; in its note, imitating random-target demonstrations only learned to hold the current angle, while imitating goal-directed demonstrations passed on every seed at tick 31.

Template: **New from template → Servo pendulum**. Research note: [Servo pendulum imitation](/research/servo-pendulum-imitation).

## YAM block into bin

The YAM arm puts a blue block into a red bin. A built-in IK teacher comes with it; a student that sees one overhead camera frame at reset learns from the teacher's 176 demonstrations with bin-imitation and matches the teacher, 8/8 each, on unseen placements.

Research notes: [Block into bin imitation loop](/research/yam-bin-imitation), [YAM block into bin](/research/yam-block-into-bin).

## Microduck walking

Pollen Robotics' small open biped, walking to velocity commands. Trained with PPO on the A800 (512 parallel environments), optionally continuing from a parent; evaluations compare velocity tracking and replays. PPO on a GPU isn't guaranteed to reproduce, so claims need repeats.

Research notes: [Microduck locomotion](/research/microduck-locomotion), [Microduck loop #4](/research/microduck-loop-4).

## An agent-operated workbench

A note testing whether an agent can carry a problem from scene to evaluation through the operation catalog alone: [Agent-operated workbench](/research/agent-operated-workbench).
