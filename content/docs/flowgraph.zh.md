---
title: FlowGraph、Portals 与生命周期
description: 使用 Portals/Bus 视图、四种节点生命周期、类型化端口与 L2 闭环阶段编排复杂机器人研发流程。
group: use
order: 5
---

每个工作区对应一个根目录，核心配置拆分为 `.moltori/workspace.yaml`（挂载）、`.moltori/flowgraph.yaml`（行为）、`.moltori/flowgraph.layout.yaml`（坐标）与 `.moltori/studio.yaml`（面板停靠）。

{{shot:composer-flowgraph|03-vla-wam 的 10 阶段 FlowGraph（Portals 模式），高亮显示 d1_cohort ⇢3 扇出链路与右侧管道检查器。}}

## Portals 与 Bus 路由视图

复杂的机器人流程常将同一份数据集或权重广播到多个下游阶段，Composer 工具栏提供两种切换视图：

- **Portals 模式**：将扇出管道（`>= 2` 消费者）折叠为带色传送门徽章（`d1_cohort ⇢3`、`vla_ckpt ⇢2`），点击即可高亮完整虚线链路并打开管道检查器。
- **Bus 模式**：以带避障的圆角正交干线渲染多消费者管道，标签支持拖拽微调与双击复位。

## 四种节点生命周期与 L2 闭环阶段

{{lifecycles}}

| 类型 | 行为说明 |
|---|---|
| `task` | 批处理任务退出码 0 后将声明输出归档至 SHA-256 CAS |
| `service` | 通过 `scoped_to` 在消费者之前拉起，经 `http_ready` 检查就绪，并在 `finally` 回收 |
| `interactive_gate` | 同时声明 `ports.ui` 与 `outputs`，运行中调用 `commit_gate_snapshot` 提交版本快照 |
| `instrument` | 按需启动的 Viser 观测器、playground 或沙箱，批量 **Run workflow** 自动跳过 |

`workflow.stages` 还可直接引用顶层 `flowgraphs:` 下的同步 L2 闭环阶段：`{id: sim_plant, flowgraph: plant_loop}`（详见[机电协同仿真](/docs/plant-cosim/)）。

## 运行时占位符与端口类型

| 占位符 | 替换内容 |
|---|---|
| `{in.<port>}` | 上游产物或锁定快照的暂存路径 |
| `{out.<port>}` | 退出后归档至 CAS 的可写输出路径 |
| `{mount.<name>}` | 挂载仓库或数据集路径 |
| `{port.<name>}` | 为 `ports.ui`、`ports.tcp` 或 `ports.sim` 分配的监听端口 |
| `{service.<id>.url}` / `{service.<id>.ws_url}` | 作用域 `service` 就绪后的 HTTP / WebSocket 地址 |

端口类型语法为 `<family>:<fmt>`：`model:pt`、`model:onnx`、`model:bundle`、`dataset:npz`、`dataset:zarr`、`dataset:hdf5`、`dataset:manifest`、`trajectory:qpos`、`trajectory:npz`、`metrics:json`、`series:csv`、`series:jsonl`、`scene:mjcf`、`scene:urdf`、`media:mp4`、`media:image`、`stream:http`、`stream:sim`、`raw` 或 `custom:<fmt>`。

## 项目级容器网络隔离

同一工作区与项目下的容器阶段默认加入独立 Docker 网桥（`moltori-ws-<workspace>-<hash>`），端口仅发布到 `127.0.0.1`，并经单机网桥或跨守护进程中继稳定解析 `{service.<id>.url}`。

## 单阶段原子迭代

- **端口钉住**：将下游输入锁定至 `<run_id>.<port>[@sha256:<hex>]`；传 `pin: null` 恢复跟随上游。
- **临时试跑**：`molt run <stage> --scratch -- --epochs 2` 在不改动 `flowgraph.yaml` 的情况下测试参数覆盖，验证通过后调用 `promote_scratch_run`。
- **安全删除与回滚（v0.1.8）**：删除 Pack 前先预校验全部图、布局、边格式、workflow mode、mux 选择器与管道归属，写失败时按逆序独立回滚。
