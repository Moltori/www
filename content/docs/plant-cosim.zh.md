---
title: 机电协同仿真（FMI 2.0）
description: 在 1 kHz L2 闭环阶段挂载 FMI 2.0 .fmu 执行器固件模型或蒸馏后的 Zero-Picard 电驱代理模型。
group: use
order: 7
---

除 L1 `node:` 阶段外，Moltori 支持同步 L2 闭环阶段（`flowgraph: <id>`），以 1 kHz 将 MuJoCo 世界、零侵入 Python 策略与力矩执行器模型耦合为 `world <-> policy <-> adapter`（实验特性）。

## 声明 L2 闭环阶段

在 Composer 点击 **`+ Node` → `+ Closed-loop sim stage`**，或在 `.moltori/flowgraph.yaml` 中直接声明：

```yaml
workflow:
  stages:
    - {id: sim_plant, name: Plant Closed Loop, flowgraph: plant_loop}
flowgraphs:
  plant_loop:
    nodes:
      world:
        kind: world
        role: world
        params: {asset: assets/t2/T2_31dof_squat.xml, cameras: false, control_hz: 1000}
      policy:
        kind: t2-squat-policy
        role: policy
        params: {frequency: 1000}
      drive:
        kind: fmu-cosim-plant
        role: adapter
        flipped: true
    edges:
      - "world.obs -> policy.obs"
      - "world.state -> policy.state"
      - "world.reward -> policy.reward"
      - "policy.action -> drive.in"
      - "drive.ctrl -> world.ctrl"
```

## 安全 `.fmu` 检查与执行器约束

- 绑定的 MuJoCo 执行器必须为单自由度 `hinge` / `slide` 关节上的直接力矩 `<motor>`（`dyntype="none"`、`gaintype="fixed"`）；支持部分绑定，未绑定执行器直接透传策略指令。
- 调用 `inspect_workspace_fmu`（`GET /api/workspaces/{ws}/fmu/inspect?path=...`）可流式解析 `modelDescription.xml`（`platforms`、`can_get_set_state`、`units`、`variables`），不解压或加载原生动态库。

## 教师模型（`WorkspaceFmuAdapter`）与电驱代理（`WorkspaceElectricDriveAdapter`）

两个运行时均内置于 `"builtin://plant_cosim"`，无需手写适配器脚本：

- **`WorkspaceFmuAdapter`**：直接包装力矩 `.fmu`（`coupling: "auto"` 在 `canGetAndSetFMUstate="true"` 时启用迭代 `rollback`，否则使用单次广义惯量 `predictor`），自动换算 FMI 2.0 / Modelica 标准单位别名（`N.m`、`rad/s`、`A`、`V`、`Ohm`、`degC`/`K`）。
- **`WorkspaceElectricDriveAdapter`**：通过 `distill_electric_drive`（`POST /api/workspaces/{ws}/projects/{project}/plant/distill`）从 `.fmu` 蒸馏高速 Zero-Picard 电热代理模型。
  - `bench_mount: "auto"` 在激励扫频时将浮动基座机器人悬挂在虚拟骨盆测试台上。
  - `rail_topology` 支持 `"shared"`（单 48 V 母线）、`"separate"` 或显式多母线映射。
  - `k_elec` 针对低电感硬刚度 QDD 电机自动缩放（`>= max(4, ceil(dt * max(R_hot / L) / 0.25))`）。
  - 切换 `drive` 至 `bundle.json` 前请确认 `conditioning[sku].well_conditioned`。

## 零侵入 Python 策略契约

策略代码无需 `import moltori`：`__init__` 按参数名接收 `params`、`workspace_dir`、`mounts`、`resolve_path`、`model`、`data`、`variables`、`checkpoint_path`；可选 `reset(model, data)`；`act(context)` 返回长度为 `model.nu` 的一维浮点向量。`mode: ro` 挂载文件务必通过 `resolve_path(...)` 解析。
