---
title: 算力守护进程与集群矩阵
description: 通过 molt daemon 链接任意 GPU 服务器，按数量声明 GPU 并借助 NVML 实时监控与断线重连保护长时任务。
group: reference
order: 8
---

Docker 构建、MuJoCo Warp 仿真与策略训练运行在一个或多个 `molt daemon` 端点上。网络穿透交由 Phaevo、Tailscale、Nebula、局域网或 `ssh -N -L`。

{{shot:compute-matrix|Moltori v0.1.8 集群矩阵（/compute）显示 b-a800-06-tunnel 就绪与单 RTT 延迟诊断。}}

## 启动并登记算力守护进程

```bash
# 在 GPU 服务器上启动
MOLTORI_WORKER_GPUS=0,1,2,3 molt daemon \
  --host 127.0.0.1 \
  --port 28804 \
  --work-dir ~/.moltori-daemon \
  --token "$MOLTORI_DAEMON_TOKEN"

# 通过 SSH 隧道、Tailscale 或 Phaevo 转发 :28804
ssh -N -L 127.0.0.1:28814:127.0.0.1:28804 user@gpu-host

# 在本地登记并探测
molt remote add b-a800-06 http://127.0.0.1:28814 \
  --token "$MOLTORI_DAEMON_TOKEN" \
  --tags a800,gpu-train,mujoco-warp \
  --default

molt remote ls --probe --json
```

当绑定非回环地址（如 `0.0.0.0`、局域网或 Tailscale IP）且未传 `--token` 时，`molt daemon` 会自动在 `~/.moltori-daemon/daemon.token` 生成仅属主可读（`0600`）的 Bearer Token。

## 透明 GPU 数量调度

节点声明所需 **GPU 数量**（`gpus: 0 | 1 | 2 | 4 | 8 | "all"`）与可选标签（`class: a800`），避免硬编码 `CUDA_VISIBLE_DEVICES`。`DaemonPoolScheduler` 并行探测已登记节点，跳过外部进程占用的卡并自动分配无冲突索引。

## 笔记本休眠与隧道闪断恢复

远端任务在 `molt daemon` 内独立运行：

1. 笔记本休眠或 SSH 隧道中断时，运行卡片显示琥珀色 **reconnecting** 状态，最长持续重试 15 分钟（`MOLTORI_POLL_RECONNECT_S=900`）。
2. 在守护进程确认终态前 GPU 租约不会误释放；连接恢复后后台对账器自动回收已完成任务的租约。
3. 随时打开 `/compute` 查看显存、利用率、外部 PID、执行 GC 或停止 Moltori 管理的任务槽位。

## 守护进程常驻管理

`molt daemon` 内置 `install`、`status`、`uninstall` 与 `gc` 子命令，便于在 Linux GPU 节点以 `systemd --user` 常驻运行。
