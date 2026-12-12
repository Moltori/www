---
title: 环境体检、隧道与排障指南
description: 一键诊断本地与算力节点依赖，管理 systemd 持久服务与存储回收（GC），按需转发远程容器端口，并兼容极简与离线镜像。
group: start
order: 2
---

## 一键环境体检（`molt doctor`）

随时运行 `molt doctor` 检查 Python、Node（`>= 22.15`）、Docker、NVIDIA 显卡可见性、Rungent 侧车依赖以及所有已注册算力守护进程的连通性：

```bash
molt doctor --fix
molt remote list
```

## 守护进程持久化服务与存储垃圾回收（GC）

在 Linux GPU 算力机上，可将 `molt daemon` 一键注册为用户级 `systemd` 服务，并安全清理未被引用的历史 CAS 块、已退出容器临时目录与空闲托管网桥：

```bash
# 安装并查看用户级 systemd 服务（~/.config/systemd/user/moltori-daemon.service）
molt daemon install --port 28804 --gpus 0,1
molt daemon status

# 按容量上限与保留天数回收未引用的 CAS 产物与历史临时目录（活动运行自动受锁保护）
molt daemon gc --max-gb 50 --max-age-days 7
```

## 按需转发活动运行的声明 TCP 端口（`molt tunnel`）

Studio 已自动反向代理 `ports.ui` 中声明的 Web 界面。若需要从本地直接连接远程活动运行已声明并分配的端口（`ports.ui`、`ports.tcp` 或 `ports.sim`），可开启带鉴权的本地回环隧道：

```bash
molt tunnel <run_id> --target-port <已分配或已声明端口> --port 18080
```

## 极简镜像、无头 EGL 渲染与内网镜像源适配

Moltori 容器执行器默认消除了集群上最常见的三类环境报错：

- **非 root UID/GID 家目录与共享缓存**：自动挂载可写 `HOME` 与持久化缓存目录（`HF_HOME`、`UV_CACHE_DIR`、`TORCHINDUCTOR_CACHE_DIR`、`TRITON_CACHE_DIR`、`WARP_CACHE_PATH`），避免宿主 UID 在极简镜像内触发 `PermissionError`。
- **无头 MuJoCo EGL 硬件加速**：启用 GPU 或 `MUJOCO_GL=egl` 时自动注入 `10_nvidia.json` ICD 配置，无需在业务 Dockerfile 中手工补齐 GLVND 文件。
- **内网镜像源与离线策略透传**：自动将算力机宿主上的镜像与离线变量（`HF_ENDPOINT`、`HF_HUB_OFFLINE`、`PIP_INDEX_URL`、`UV_INDEX_URL`）透传至作业容器（默认跳过含 `user:token@` 内嵌凭据的 URL；在共享主机上请始终配置不含凭据的镜像源地址）。
