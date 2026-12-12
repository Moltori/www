---
title: Starter Template & Research Notes
description: Run the built-in 00-quickstart 3-stage loop in seconds and explore empirical robotics benchmarks and reproducible research notes.
group: reference
order: 3
---

## Built-in `00-quickstart` starter workspace

Create a zero-download 3-stage Physical AI workspace from the CLI (`molt init ./00-quickstart --template quickstart`) or by clicking **Create 00-quickstart** inside Workbench's **New workspace** dialog (runs out of the box in local host Python with `runtime.kind: python`, requiring no Docker image pull):

- **`nodes/train_policy/` (`task`):** Optimizes a damped nonlinear pendulum torque policy, streaming `curve.csv` (`sync: live_tail`) to the Studio **Training Curve** (`plot`) sink and saving `policy.json`.
- **`nodes/policy_service/` (`service`):** Serves `policy.json` over HTTP (`GET /health` returning `model_sha256` + `POST /act`), auto-scoped to `eval_rollout`.
- **`nodes/eval_rollout/` (`task`):** Queries `{service.policy_service.url}/act` over loopback (or managed cross-daemon relay when scheduled remotely) across matched evaluation seeds and publishes `metrics.json` to the Studio **Rollout Eval Matrix** (`eval`) sink.

Once verified, mount your own repository read-only (`molt mount src src_repo ./00-quickstart --local /path/to/repo --mode ro`) and switch `nodes/<id>/node.yaml` to `runtime.kind: container` with your Dockerfile and GPU count to exercise per-project Docker bridge isolation.

## Empirical Research Notes

- **CartPole & Servo Pendulum Loops:** Small, transparent control fixtures where every failure mode and demonstration distribution shift is immediately legible: [CartPole data loop](/research/cartpole-data-loop), [Servo pendulum imitation](/research/servo-pendulum-imitation).
- **YAM 6-DoF Manipulation:** Tabletop vision-conditioned imitation from an IK teacher across unseen block placements: [Block into bin imitation loop](/research/yam-bin-imitation), [YAM block into bin](/research/yam-block-into-bin).
- **Microduck Biped Locomotion:** GPU PPO velocity-tracking locomotion on A800 hardware (512 parallel environments) with multi-run reproducibility checks: [Microduck locomotion](/research/microduck-locomotion), [Microduck loop #4](/research/microduck-loop-4).
- **Agent-Operated Workbench:** Evaluating end-to-end research execution driven strictly through the operation catalog: [Agent-operated workbench](/research/agent-operated-workbench).
