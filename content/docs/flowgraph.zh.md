---
title: FlowGraph、Portals 与项目容器网络
description: 掌握四类节点生命周期，在 Portals 与 Bus 信号视图之间自由切换，并实现单机网桥与跨节点集群内的项目容器互通。
group: use
order: 2
---

## 信号路由视图：Portals 与 Bus 模式

具身智能实验经常需要将同一份动作数据或基线权重广播给多个训练、评测与可视化阶段。通过 Composer 工具栏的 **Portals | Bus** 切换器可消除复杂流程图的连线缠绕：

- **Portals 模式：** 将一对多广播管道（消费者 `>= 2`）折叠为成对配色的无线传送徽章（`⇢2`、`⇢3`）。悬停或**点击**任意徽章时，画布会持久高亮该信号的全部虚线路径与悬浮信号契约胶囊（`信号名 · 类型 · ×分支数`），并在右侧打开管道检查器；再次点击同一徽章即可收起。
- **Bus 模式：** 将广播管道绘制为带圆角的正交总线干路，并自动避让节点卡片、顶部状态胶囊与其他标签；支持拖拽微调标签偏移、双击复位。

## 四类节点生命周期

| 生命周期 | 适用场景 | 就绪与下游交接机制 |
|---|---|---|
| `task` | 数据预处理、策略训练、模型导出或批量评测任务 | 进程以退出码 `0` 结束并将声明产物写入 SHA-256 CAS |
| `service` | 通过 `scoped_to` 绑定消费者的 HTTP/WebSocket/TCP 推理服务 | 先于消费者拉起并通过 `http_ready`（`/health`）探针，消费者结束后自动回收 |
| `interactive_gate` | 位于 DAG 中段的人工筛选或数据标注 Web 应用 | 点击 **Commit snapshot** 即发布不可变版本快照，同时标注界面可继续运行 |
| `instrument` | 按需启动的 Viser 三维查看器或实时交互试验台 | 独立按需启停，批量 **Run workflow** 时自动跳过 |

## 运行时占位符展开

| 占位符 | 含义 |
|---|---|
| `{in.<port>}` | 上游阶段产物或锁定快照在当前运行中的就绪路径 |
| `{out.<port>}` | 节点退出时自动采集并写入 SHA-256 CAS 的输出路径 |
| `{mount.<name>}` | 工作区挂载目录在容器或宿主机内的映射路径 |
| `{port.<name>}` | 为 `ports.ui`、`ports.tcp` 或 `ports.sim` 动态分配的监听端口 |
| `{service.<id>.url}` | 已就绪上游 `service` 阶段的访问地址（同时支持 `ws_url`、`host`、`port`） |

## 项目级容器网络隔离与跨节点服务中继

容器运行时阶段（`runtime.kind: container`）在同一工作区与项目下默认接入宿主机上的专属 Docker 网桥（`moltori-ws-<workspace>-<hash>`），宿主机映射端口仅绑定在 `127.0.0.1`，并在同机网桥内注册无冲突的运行与阶段 DNS 别名；跨多台 `molt daemon` 节点时，系统对已声明的服务端口自动建立受管 TCP/HTTP/WebSocket 中继（`{service.<id>.url}`），并在隧道或守护进程短暂重连后自动恢复活动消费者的对端路由。Docker 网桥默认隔离不同工作区之间的容器流量；容器访问宿主机本地监听端口的流量经过 Linux `INPUT` 链。`MOLTORI_BRIDGE_HOST_FIREWALL` 控制按网桥的 `INPUT` 过滤策略：`auto`（默认，在具备 `iptables` 的 Linux root 环境下尽力应用，无权限或不可用时退回未托管状态）、`strict`（无法安装 `iptables` 规则时直接失败拒绝启动）与 `off`（显式关闭）。处于未托管状态（非 root 的 `auto` 或 `off`）时，请通过宿主机 `INPUT` 防火墙规则保护绑定 `0.0.0.0` 的无关宿主服务（仅在物理硬件驱动确需宿主网络时显式设置 `runtime.network: host`）。

## 单阶段快速迭代与服务冷启动等待

- **锁定输入端口（Pin）：** 将下游端口固定到 `<run_id>.<port>`，无需重跑上游即可反复调试评测或可视化脚本。
- **服务冷启动等待（Service wait）：** 当上游推理 `service` 首次加载大容量模型权重耗时较长时，可在下游消费该服务的 `task` 或 `instrument` 节点检查器中设置 **Service wait (s)**（或使用 `molt run <consumer_pack_id> --workspace <path> --service-timeout-s 300`，支持 `1`–`3600` 秒），为本次运行延长服务就绪等待窗口。
- **临时试跑（Scratch Run）：** 勾选 **Scratch run**（`molt run --stage <id> --scratch`）验证额外参数与环境变量，确认有效后用 `promote_scratch_run` 一键写回正式流程图。
