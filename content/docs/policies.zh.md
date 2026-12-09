---
title: 策略
description: 策略是可部署的控制器：训练出的检查点、内置控制器、托管推理端点，或通过浏览器通道运行的本地策略。绑定与挂接配置将策略接到仿真世界上。
group: concepts
order: 6
---

{{loop:policy}}

## 策略类型与来源

- **训练出的**：训练作业产出的检查点，自动进入策略库。
- **内置的**：随场景提供的控制器，比如方块入盒的 IK 教师；它们会加入每个拥有对应场景的项目。
- **托管推理端点**：你自己运行的私有 HTTP 推理服务（或部署在网关旁的 Docker 边车），注册 URL 和检查点 SHA-256 后可用于交互驱动或批量评估。
- **本地策略（浏览器通道）**：在本机通过 Python 包装器（`ws://127.0.0.1:<port>`）运行的检查点，由浏览器标签页交互中继，权重留在本地无需上传。

另外可以直接部署一个线性反馈策略：给出一组增益和偏置，任务会提供场景和执行器顺序。

## 策略库

策略页列出项目里的全部策略：名称、类型、接口（输入维度 → 输出维度和格式）、父策略。点进去是策略详情：谱系、绑定和用到它的评估。

{{shot:policies|策略页：每个策略的接口和父策略一目了然。}}

## 谱系

每个训练出的策略都记着：

- **父策略**：它从谁出发、和谁比；
- **训练数据**：哪个数据集或哪次教师演示；
- **训练种子**：评估时与之重叠的种子会被拒绝，所以子策略总在没见过的种子上评估。

## 绑定与挂接配置

绑定说明一个策略怎样接到一个世界：哪些观测（关节状态、相机画面）按什么顺序送进去，动作驱动哪些执行器。挂载时系统会检查绑定和场景是否兼容（执行器名称和顺序、状态维度），不兼容的会直接说明原因。

在绑定之上，**挂接配置与故障注入**保存不可变的观测延迟/抖动、噪声、丢帧概率、执行器限幅、动作延迟/抖动与故障随机种子。同一挂接配置版本在浏览器通道和托管推理端点上执行一致，也可在[配对种子评估](/docs/evaluation#标称与受扰种子的配对评估)中直接对比。挂载后可在场景页预览输入、运行分块、驱动并触发实时故障，见[场景与在线世界](/docs/scenes)。

**规划**：同一套策略 ↔ 场景挂接契约将在第二阶段按需支持 GPU 集总电气、电池与热模型。第二至三阶段还将支持容器化 FMI/FMU 协同仿真，模型选择保存在挂接配置版本中。

## 本地策略

在保存检查点的电脑上下载 [Python 包装器](/docs/local_policy.py)。适配器声明仿真观测接口，并按绑定顺序列出执行器名称。适配器启动时加载一次检查点，返回接收观测与上次记忆的推理函数。每个控制周期返回一个动作向量，也可返回下次推理使用的记忆。

下面的单执行器示例从 `weights.bin` 文件读取 `{"gain": 0.2}`。将执行器名称替换为已保存场景中的电机名称。运行自己的检查点时，将 JSON 加载和反馈计算替换为自己的推理代码。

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

把适配器保存为 `adapter.py`。启动包装器时传入工作台地址栏中的来源，包括协议和显式端口。最后一个参数可选，默认端口为 8769。

```sh
python -m pip install aiohttp
python local_policy.py adapter.py weights.bin http://127.0.0.1:8770 8769
```

1. 在**场景 → 策略**中租用项目的仿真世界。在**策略来源**中选择**本地策略（浏览器通道）**，输入端口并点击**连接本地包装器**。若浏览器询问，请允许此工作台来源访问本地网络。
2. 核对 SHA-256、观测接口和执行器顺序。选择已保存的场景。**连接绑定**使用匹配的已注册检查点。**注册并连接**把本地策略的名称与元数据加入项目。权重保存在本机。
3. 将策略挂载到 Sim，预览输入，然后运行一个分块。最后确认的步骤与控制值来自仿真执行器。连接面板显示本地包装器往返时间。在**挂接配置与故障注入**中选择版本，即可为该策略应用延迟、限幅和实时故障。
4. 驱动时保持本标签页与包装器打开。若决策超时、包装器停止，或浏览器阻止连接，可查看执行器最近回执。重新连接并明确挂载后再驱动。**托管推理端点**支持仿真世界可访问且与检查点兼容的私有推理 URL。

包装器可接收不超过 8 MiB 的观测。包含动作与记忆的完整 JSON 回复应在 64 KiB 以内。

## 在网关旁运行同一适配器

把 [Python 包装器](/docs/local_policy.py)和 [Dockerfile](/docs/hosted-policy.Dockerfile) 下载到 `hosted-runtime` 目录。在另一个名为 `policy` 的目录中放置相同的 `adapter.py`、`weights.bin` 及适配器导入的本地模块，并确保容器用户 UID 10001 可以读取。镜像包含 Python 和 aiohttp。若适配器需要其他依赖，构建时通过 `--build-arg BASE_IMAGE=your-policy-base` 指定已安装依赖的 Python 基础镜像。

在这两个目录的上一级运行下列命令。将 `mf-gateway` 换成网关容器名。策略目录以只读方式挂载，策略容器与网关共享网络命名空间，服务只监听回环地址。

```sh
docker build -t mf-hosted-policy -f hosted-runtime/hosted-policy.Dockerfile hosted-runtime
docker run --rm --name mf-policy --network container:mf-gateway --mount "type=bind,source=$(pwd)/policy,target=/policy,readonly" mf-hosted-policy
```

若网关直接运行在本机，用 `python hosted-runtime/local_policy.py policy/adapter.py policy/weights.bin --http-port 8772` 启动同一服务。在场景的策略来源中选择**托管推理端点**，输入 `http://127.0.0.1:8772/infer`。在策略库中注册端点时使用本地包装器显示的检查点 SHA-256。

首次 HTTP 请求的正文是原始观测。此包装器在回复中声明 `mf.policy-memory.v1`。若适配器返回记忆，下一次请求会分别在 `observation` 和 `memory` 字段中传递原始观测及对应仿真环境上一步的记忆。每次调用的 `predict(observation, memory)` 与浏览器模式相同。
