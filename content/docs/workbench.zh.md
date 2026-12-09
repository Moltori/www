---
title: 工作台（节点、管道与 Studio）
description: 在沙箱中调通仓库命令，把它保存为节点，连接运行产物，并在 Studio 中查看结果。
group: use
order: 7
---

## 先在沙箱里跑通命令

打开「工作台」（`/workbench`），也可以从项目页进入。选择工作区根目录，点击「打开工作区沙箱」（`open_workspace_sandbox`）。再次打开会接回当前沙箱，文件保存在持久的 `/workspace` 中。

可以直接使用网页终端（`ports.tty`）和快速编辑器，也可以点击 Remote-SSH 链接，用本机的 VS Code 或 Cursor 打开同一目录。需要完整的浏览器编辑器时，按需开启 Web IDE。

在终端运行仓库原有的命令，记下工作目录、输入文件、生成的文件和监听端口。点击「将命令封装为节点」（`wrap_workspace_node`），填入这些信息。运行环境可以选现有镜像或 Dockerfile，也可以通过 `snapshot_from_run` 把当前沙箱中安装的软件固化成镜像。勾选自动连线后，工作台会为相应的产物创建管道和 Studio 面板。

## 在 Composer 中连接节点

一个工作区对应一个根目录。`.moltori/workspace.yaml` 管理挂载。`.moltori/flowgraph.yaml` 保存工作流。`workflow.stages` 中的每个阶段通过 `node: <id>` 引用顶层 `nodes` 定义的节点。`workflow.pipes` 以阶段和端口为端点，连接下游节点或 `workflow.sinks` 中的面板。顶层 `sinks` 为面板指定解码方式。

在 Explorer 点击 **+ Mount**，或从助手打开挂载表单，选择工作区、挂载名称、工作区相对路径、源目录和访问模式。共享数据集通常选只读（`ro`），需要写回时选 `rw`。远程 worker 可以使用自己的源路径。卸载时只移除引用，源目录和文件会保留。

例如，仓库的训练脚本接受 `--data` 和 `--csv` 参数，已有演示数据挂载为 `demos`，可以这样把训练曲线接到 Studio：

```yaml
workflow:
  stages:
    - {id: baseline, node: train}
  sinks:
    - {id: loss, kind: plot}
  pipes:
    curve: {from: baseline.history, to: [loss], type: "series:csv", sync: live_tail}
nodes:
  train:
    kind: task
    runtime: {dockerfile: .moltori/Dockerfile.train}
    command: python train.py --data {mount.demos} --csv {out.history}
    outputs: {history: history.csv}
sinks:
  loss: {decoder: csv, x: step}
```

把适配代码放在 `blocks/*.py`，把构建配方放在 `.moltori/Dockerfile.*`。命令行中的 `{in.<port>}`、`{out.<port>}` 和 `{mount.<name>}` 会替换成输入、输出和挂载路径。`{port.<name>}` 是分配给服务的监听端口，客户端通过 `{service.<id>.url}` 或 `{service.<id>.ws_url}` 连接已就绪的服务。

画布位置保存在 `.moltori/flowgraph.layout.yaml`，Studio 布局保存在 `.moltori/studio.yaml`。点击运行后，在 Studio 选择对应的运行和曲线面板，即可跟踪该次训练。打开文件会保留当前视图与面板选择。

管道可推断类型（`auto`）、透传（`raw`）、用 Bundle / Unbundle 组合和拆分端口，或用 Mux / Switch 选择路由。Studio 可并排打开多个面板，查看 CSV、JSONL 或 TensorBoard 曲线、指标表、媒体、三维视口、NPZ / JSON 轨迹回放和实时 Web UI / WebRTC。打开 Web UI 时，本地使用隔离源，HTTPS 反向代理下使用当前运行的同源代理地址。

## 选择节点的生命周期

| 类型 | 何时使用 | 下游何时可以继续 |
|---|---|---|
| `task` | 训练、导出、评估等有结束条件的命令 | 命令以 0 退出，已声明的产物完成快照后 |
| `service` | 为某次评估提供推理服务，用 `scoped_to` 指定消费任务 | 服务先启动，`http_ready` 探测 `/health` 成功后启动任务，任务结束时清理服务 |
| `interactive_gate` | 在工作流中途打开标注页面，同时声明 `ports.ui` 和 `outputs` | 点击「提交快照」（`commit_gate_snapshot`）后，下游可以读取该版本，页面仍可继续编辑 |
| `instrument` | 按需打开 Viser、Playground 或开发沙箱 | 独立使用，批量运行工作流会跳过它 |

各类运行中的节点都有「停止／取消」（`cancel_workspace_run`）按钮。关闭面板只会离开视图，可以用原运行 ID 重新查看状态。

## 独立 Pack 与远程运行

也可以从 Composer 或助手的 Pack 表单直接登记仓库命令，填写相对工作区的 `workdir` 和端口。Pack 配置位于 `.moltori/packs/`，旧命令可以继续使用 `$MOLTORI_IN/<port>` 和 `$MOLTORI_OUT/<port>`。例如，在已有训练脚本和数据的工作区中：

```sh
mf pack train ./bench --in dataset --out checkpoint -- python scripts/train.py --data '{in.dataset}' --out '{out.checkpoint}'
mf run train --workspace ./bench --target local --in dataset=../data -- --epochs 10
mf compile ./bench --pack train --emit all
```

选择远程 Profile 后，可通过 `get_workspace_sync` 检查镜像状态，或用 `sync_workspace` 同步缺失的内容。运行参数支持单个任务、Mux 分支（`overrides.select`）和参数矩阵。大产物保留在 worker 上，可用 `pull_run_output` 按需下载到本地 `runs/<id>/`。编译支持 Docker Compose 和 Slurm。

## 只重跑有变化的部分

例如，双臂评估需要左右两个模型，只想调整右臂时，可以在评估阶段固定左臂输入。调用 `pin_pipeline_port`，传入阶段 ID、输入端口和 `<run_id>.<port>[@sha256:<hex>]`。传 `pin: null` 后，该端口恢复跟随管道。若只想对本次运行生效，在 `run_workspace_pack` 的 `pins` 中传入绑定即可。

要试不同的训练轮数或环境设置，可启动临时运行（`scratch: true`，CLI 为 `--scratch`），填写 `extra_args` 和 `env_overrides`。例如，对上面的训练节点执行 `molt run train --workspace . --scratch -- --epochs 2`。核对曲线和输入摘要后，点击「保存本次参数」（`promote_scratch_run`），即可将设置写回原阶段。需要复现整条链路时，用 `molt freeze . --run <run_id> --name baseline` 冻结所选运行的 Blueprint。

## 与机器人交换模型和日志

1. 在训练结果中选择 `model:bundle` 输出，使用 `publish_edge_bundle` 发布。通过 `list_edge_bundles` 查看版本，最新的排在最前。
2. 在机器人或边缘机上运行 `molt edge pull`，校验所选版本的摘要后在本地使用。设备通过 HTTPS 443 主动连接，适用于校园内网。
3. 用 `molt edge push` 上传 MCAP、HDF5 或 rosbag 日志。`ingest_edge_dataset` 校验各分片，并将来源回合 ID 和已有基础清单登记为新的 `dataset:manifest` 版本，供下一轮训练或评估引用。

右侧助手（⌘J）可读取当前工作区、挂载、项目、阶段与运行 ID，提供节点封装、Pack 和挂载表单，以及运行、同步、拉取与冻结操作的审批卡。全局搜索（⌘K）可查找挂载、Pack、运行记录和边缘发布包。本地使用时，在仓库根目录配置 `rungent.env` 后运行 `molt up` 启动 Rungent 0.12.4；外部客户端可访问 `/mcp` 与 `/skill.md`。
