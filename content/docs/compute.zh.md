---
title: 算力守护进程与 GPU 节点
description: 通过 molt daemon 与 SSH 隧道将任意远端或本地 GPU 机器（如 b-a800-06）接入本地 localhost Moltori。
group: use
order: 3
---

{{loop:compute}}

## 控制面与算力守护进程解耦

Moltori 把控制面留在本地 `localhost:8770`（仅占 ~150–250 MB 内存、0 GPU），将容器构建、MuJoCo Warp 仿真与策略训练全部下沉到运行在 GPU 机器上的 **Compute Daemon**（`molt daemon`）：

- **零云端耦合**：无需 TurboMesh、无需 k3s Ingress、无需浏览器登录。
- **任意算力底座即插即用**：不论是机房的 A800（`b-a800-06`）、实验室工作站还是其他 GPU 节点，都可以通过标准 SSH 端口转发（`molt link`）、Tailscale 或局域网直接连接。
- **最小权限边界**：`molt daemon` 默认只监听 `127.0.0.1:28804`，并支持通过 `--token` / `MOLTORI_DAEMON_TOKEN` 对所有执行和产物接口做 Bearer Token 校验。

## 两条命令连接 `b-a800-06`

```bash
# 在 b-a800-06 上启动（共享机器可通过 MOLTORI_WORKER_GPUS 限定可用卡号）
MOLTORI_WORKER_GPUS=2,3,4,5,6,7 molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 在本地电脑建立 SSH 隧道并注册
molt link b-a800-06 --port 28804 --token "$MOLTORI_DAEMON_TOKEN" --register
molt up --daemon b-a800-06
```

所有已关联节点统一保存在 `~/.moltori/config.yaml`，可在 `/compute` 页面或通过 `/api/daemons` 实时探测健康状态与切换默认节点。

{{shot:compute|算力页：实时展示已关联的 Compute Daemon、一键连接命令、世界租约与仿真服务。}}

## 节点离线时的行为

当远端算力守护进程暂时离线时，本地工作台依然完全可用：工作区、FlowGraph、历史运行记录、数据集与评测产物均可照常浏览；新的远端任务会明确报告目标离线，不会静默降级。
