---
title: Scenes and the live world
description: A scene revision is an immutable snapshot of a MuJoCo world; the live world runs on MuJoCo Warp on a standalone GPU compute host and is viewed and driven in Studio.
group: concepts
order: 3
---

{{loop:scene}}

## Scene revisions

A scene revision is a saved MJCF model with its assets and physics state, identified by a digest. Once saved it never changes:

- tasks, training and evaluations point at a revision, so their starting point holds whatever happens to the world later;
- named revisions are listed; unnamed ones are recovery points that can be opened by id;
- a revision used by a task or loop can't be removed from the project.

To make a revision: start from a template (blank, CartPole, servo pendulum), import your own MJCF model, or start from another project's revision.

## The live world

The live world runs MuJoCo Warp on a leased standalone GPU compute host. The office dev provider currently runs one A800 slot (elastic multi-node provisioning is planned): click **Acquire world** in Scene before opening a revision, stepping physics, or attaching a policy. While one project holds the lease, other projects see **World busy** and cannot disrupt it; click **Release world** when finished (see [Lease a world](/docs/compute#lease-a-world)). The Scene page's viewport shows it:

- toolbar: run, pause, step, reset, with simulation time and tick count;
- viewport: the Studio view; orbit the camera, and **Request control** to work in the world directly;
- inspector: **Revisions** (saved revisions; **Open** loads one into the live world), **Files**, **Policy**, and **Properties** (joints, actuators, cameras).

**Opening a revision replaces the live world** inside your leased slot, so it always asks for confirmation.

{{shot:scene|The live world on the Scene page: a servo pendulum, with the project's three revisions in the inspector.}}

## Driving a policy and injecting faults

Under **Policy** in the inspector, choose a **Policy source**—**Library policy**, **Hosted inference endpoint**, or **Local Policy (Browser Pipe)** (see [Local policy](/docs/policies#local-policy))—and attach a compatible binding, then:

- **Preview inputs**: send the current observation and see the action it returns, without advancing physics;
- **Run chunk**: apply one chunk of decisions and inspect the worker's acknowledged step and actuator values;
- **Drive**: keep applying decisions until the limit or a pause.

In the **Attachment & Fault Harness** section below the binding, save immutable attachment revisions with observation delay/jitter, observation noise, frame drops, actuator clipping, action delay/jitter, and a fault seed. The same revision executes identically over both Browser Pipe and Hosted transports, and live triggers (**Drop next frame**, **Inject latency spike**) record the step at which the worker acknowledged each fault. Save nominal and stressed revisions here to compare them in [Evaluation](/docs/evaluation#matched-nominal-and-stressed-seeds).

A [binding](/docs/policies) connects a policy to a world: which observations go in and in what order, and which actuators its actions drive.

**Roadmap.** The same Policy ↔ Scene attachment contract will support optional GPU lumped electrical, battery and thermal models in Phase 2. Containerized FMI/FMU co-simulation is planned for Phases 2–3. The attachment revision will identify the selected model.
