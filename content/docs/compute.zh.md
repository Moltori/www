---
title: 算力守护进程与 GPU 节点
description: 通过 molt daemon 与 molt remote 将任意网络可达的远端或本地 GPU 机器（如 b-a800-06）接入本地 localhost Moltori。
group: use
order: 3
---

{{loop:compute}}

## 控制面与算力守护进程解耦

Moltori 把控制面留在本地 `localhost:8770`（仅占 ~150–250 MB 内存、0 GPU），将容器构建、MuJoCo Warp 仿真与策略训练全部下沉到运行在 GPU 机器上的 **Compute Daemon**（`molt daemon`）：

- **零云端耦合**：无需 TurboMesh、无需 k3s Ingress、无需浏览器登录。
- **与网络传输彻底解耦**：`molt` 仅管理 `{name, url, token}` 端点清单，网络可达性交由 Phaevo、Tailscale、Nebula、局域网或 `ssh -N -L` 等外部网络工具处理。
- **最小权限边界**：`molt daemon` 默认只监听 `127.0.0.1:28804`，并支持通过 `--token` / `MOLTORI_DAEMON_TOKEN` 对所有执行和产物接口做 Bearer Token 校验。

## 接入 `b-a800-06`

```bash
# 1. 在 b-a800-06 上启动（共享机器可通过 MOLTORI_WORKER_GPUS 限定可用卡号）
MOLTORI_WORKER_GPUS=2,3,4,5,6,7 molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 2. 通过 Phaevo、Tailscale/Nebula、局域网或 ssh -N -L 打通 :28804 可达性

# 3. 在本地登记可达 URL 并启动工作台
molt remote add b-a800-06 http://127.0.0.1:28804 --token "$MOLTORI_DAEMON_TOKEN" --default
molt up --daemon b-a800-06
```

所有已注册节点统一保存在 `~/.moltori/config.yaml`，可在 `/compute` 页面或通过 `/api/daemons` 实时探测健康状态（区分就绪、鉴权失败与网络不可达）并切换默认节点。

{{shot:compute|算力页：实时展示已注册的 Compute Daemon、接入步骤、世界租约与仿真服务。}}

## 节点离线时的行为

当远端算力守护进程或外部网络通道暂时离线时，本地工作台依然完全可用：工作区、FlowGraph、历史运行记录、数据集与评测产物均可照常浏览；幂等 CAS 传输会自动重试瞬时断连，`/compute` 页面清晰区分网络不可达与 Token 不匹配。
