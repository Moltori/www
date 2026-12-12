---
title: 算力守护进程与集群矩阵
description: 按声明式 GPU 数量跨多机调度任务，实时观测 NVML 显存与外部进程占用，支持在线存储回收并耐受隧道闪断。
group: use
order: 4
---

{{loop:compute}}

## 与物理机器解耦的声明式 GPU 调度

节点只需声明**所需 GPU 数量**（`gpus: 0 | 1 | 2 | 4 | 8 | "all"`）与可选资源标签（如 `class: a800`），无需在流程图里硬编码机器 IP 或 `CUDA_VISIBLE_DEVICES=2,3`。`DaemonPoolScheduler` 会并发探测所有已注册守护进程，自动避开非平台外部进程（`foreign`）占用的显卡并分配无冲突的空闲卡号。

```bash
# 1. 在 GPU 算力机启动或安装守护进程
molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 2. 在本地工作站建立 SSH 端口转发（或使用 Tailscale / Phaevo / 局域网）
ssh -N -L 127.0.0.1:28814:127.0.0.1:28804 user@gpu-host

# 3. 在工作站另一个终端窗口登记带标签的算力节点
molt remote add gpu-node http://127.0.0.1:28814 \
  --token "$MOLTORI_DAEMON_TOKEN" \
  --tags a800,8x40gb,gpu-train \
  --default

# 4. 实时探测在线状态、延迟以及空闲/已分配 GPU 数量
molt remote list
```

## 非回环地址自动鉴权保护

`molt daemon` 默认监听 `127.0.0.1:28804` 供本地或 SSH 隧道访问。若绑定到非回环网卡（如 `0.0.0.0` 或内网 IP）且未显式传入 `--token`，守护进程会在 `~/.moltori-daemon/daemon.token` 原子生成仅属主可读（`0600`）的访问令牌，防止未授权容器执行。

## 笔记本休眠与隧道闪断恢复

远程任务在 `molt daemon` 宿主机上独立运行：

1. 当本地 SSH 隧道短暂闪断或笔记本合盖恢复时，活动运行会显示琥珀色 **reconnecting** 状态并在 15 分钟窗口内（`MOLTORI_POLL_RECONNECT_S=900`）自动退避重连，不会误判正在训练的远程容器失败。
2. 在收到远端终态确认前，网关不会提前释放 GPU 租约；若任务在断连期间结束，后台对账器会在恢复连通后自动同步终态并释放显卡。
3. 随时访问 **Cluster Matrix**（`/compute` 或顶栏 GPU 胶囊），即可查看每张显卡的利用率、显存、外部 PID，一键触发存储清理（**GC**）或停止任意由 Moltori 分配的卡槽运行。
