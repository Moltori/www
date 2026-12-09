---
title: Policies
description: A policy is a deployable controller: a trained checkpoint, a built-in controller, a hosted inference endpoint, or a local laptop policy over the browser pipe. Bindings and attachment revisions connect it to a world.
group: concepts
order: 6
---

{{loop:policy}}

## Policy kinds and sources

- **Trained**: checkpoints from training jobs, filed in the library automatically.
- **Built-in**: controllers that come with a scene, such as the block-into-bin IK teacher; they join every project that has their scene.
- **Hosted inference endpoint**: a private HTTP inference service you run (or the Docker sidecar beside the gateway), registered with its URL and checkpoint SHA-256 for interactive use or batch evaluation.
- **Local Policy (Browser Pipe)**: a checkpoint running on your own laptop behind the Python wrapper (`ws://127.0.0.1:<port>`), relayed interactively through your browser tab so weights never leave your machine.

You can also deploy a linear feedback policy directly from a set of gains and biases; the task supplies the scene and the actuator order.

## The library

The Policies page lists every policy in the project: name, kind, interface (input → output size and format) and parent. A policy's page shows its lineage, bindings and the evaluations that used it.

{{shot:policies|The Policies page: each policy's interface and parent at a glance.}}

## Lineage

Every trained policy records:

- **its parent**: where it started from and what it is compared with;
- **its training data**: which dataset or which teacher demonstrations;
- **its training seeds**: evaluation seeds that overlap them are refused, so children are always evaluated on unseen seeds.

## Bindings and fault harnesses

A binding says how a policy connects to a world: which observations (joint state, camera frames) go in and in what order, and which actuators its actions drive. Attaching checks that binding and scene agree (actuator names and order, state sizes) and says why when they don't.

On top of a binding, the **Attachment & Fault Harness** saves an immutable attachment revision with observation delay/jitter, noise, frame-drop probability, actuator clipping, action delay/jitter, and fault seed. The same revision applies identically across both Browser Pipe and Hosted inference transports, and can be paired in [matched-seed evaluations](/docs/evaluation#matched-nominal-and-stressed-seeds). Once attached, preview inputs, run chunks, drive, and trigger live faults on the Scene page; see [Scenes and the live world](/docs/scenes).

**Roadmap.** The same Policy ↔ Scene attachment contract will support optional GPU lumped electrical, battery and thermal models in Phase 2. Containerized FMI/FMU co-simulation is planned for Phases 2–3. The attachment revision will identify the selected model.

## Local policy

Download the [Python wrapper](/docs/local_policy.py) to the laptop that holds your checkpoint. Write an adapter with the simulator’s observation interface and exact actuator names in binding order. The adapter loads the checkpoint once and returns a function that accepts an observation and the previous policy memory. Return one action vector per control tick, with an optional next memory value.

This runnable one-actuator example reads `{"gain": 0.2}` from a file named `weights.bin`. Set the actuator name to your saved scene’s motor name. To run your own checkpoint, replace the JSON loader and feedback calculation with your inference code.

```python
import json
from pathlib import Path

INTERFACE = "mujoco.state.v1"
ACTUATORS = ["drive"]

def load_policy(checkpoint):
    gain = json.loads(Path(checkpoint).read_bytes())["gain"]
    def predict(observation, memory):
        command = -gain * observation["q"][0]
        return {"actions": [[command]], "memory": memory}
    return predict
```

Save the adapter as `adapter.py` and start the wrapper with the origin displayed in your workbench address bar. Include the scheme and port when present. The optional final argument sets the port and defaults to 8769.

```sh
python -m pip install aiohttp
python local_policy.py adapter.py weights.bin http://127.0.0.1:8770 8769
```

1. In **Scene → Policy**, acquire the project world. Choose **Local Policy (Browser Pipe)** under **Policy source**, enter the port and click **Connect wrapper**. Allow the browser’s local-network prompt for this workbench origin if prompted.
2. Check the reported SHA-256, observation interface and actuator order. Select the saved scene. **Connect binding** uses its matching checkpoint. **Register and connect** adds your local policy to the project using its name and metadata. Its weights stay on your laptop.
3. Attach to Sim, preview the inputs, then run one chunk. The last acknowledged step and actuator values come from the simulation worker. The connection panel reports the wrapper round trip. In **Attachment & Fault Harness**, select a revision to apply the same delays, clipping and live faults to this policy.
4. Keep the tab and wrapper open during driving. If a reply misses the deadline, the wrapper stops, or the browser blocks the connection, inspect the last acknowledgement. Reconnect and explicitly attach before driving again. **Hosted inference endpoint** accepts a private inference URL reachable from the world for a compatible checkpoint.

The wrapper accepts observations up to 8 MiB. Keep the complete JSON reply with actions and memory within 64 KiB.

## Run the same adapter beside the gateway

Download the [Python wrapper](/docs/local_policy.py) and its [Dockerfile](/docs/hosted-policy.Dockerfile) into a directory named `hosted-runtime`. In a separate directory named `policy`, put the same `adapter.py`, `weights.bin` and any modules the adapter imports. Make those files readable by container UID 10001. The image includes Python and aiohttp. For adapters that need other dependencies, supply a Python base image containing them with `--build-arg BASE_IMAGE=your-policy-base`.

From the parent directory, build the runtime and mount your policy read-only. Replace `mf-gateway` with the name of your gateway container. The sidecar shares its network namespace and serves on loopback.

```sh
docker build -t mf-hosted-policy -f hosted-runtime/hosted-policy.Dockerfile hosted-runtime
docker run --rm --name mf-policy --network container:mf-gateway --mount "type=bind,source=$(pwd)/policy,target=/policy,readonly" mf-hosted-policy
```

For a gateway running directly on your machine, start the same entry point with `python hosted-runtime/local_policy.py policy/adapter.py policy/weights.bin --http-port 8772`. Choose **Hosted inference endpoint** in Scene and enter `http://127.0.0.1:8772/infer`. Use the checkpoint SHA-256 reported by the local wrapper when registering the endpoint in the policy library.

The first HTTP request contains the raw observation. This wrapper advertises `mf.policy-memory.v1` in its response. If the adapter returns memory, the next request carries the original observation and that lane’s previous memory in separate JSON fields, `observation` and `memory`. Each call uses the same `predict(observation, memory)` function as the browser wrapper.
