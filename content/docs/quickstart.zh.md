---
title: 快速开始
description: 安装 Moltori v0.1.8，在本地免登录启动工作台，直接体验三套预置机器人基准演示并连接远端 GPU 算力守护进程。
group: start
order: 1
---

在本地工作站安装 Moltori v0.1.8，无需云端账号或登录墙即可打开 `http://127.0.0.1:8770`。

## 安装 v0.1.8 wheel

从 [GitHub Release v0.1.8](https://github.com/Moltori/moltori/releases/tag/v0.1.8) 下载 `moltori-0.1.8-py3-none-any.whl`，使用 `uv` 安装：

```bash
# 附加 [sim] 以支持本地 MuJoCo + NumPy 3D 回放
uv tool install --reinstall --python 3.12 "./moltori-0.1.8-py3-none-any.whl[sim]"

molt --version        # moltori 0.1.8
molt doctor --fix     # 检查 Python、Node.js 22.15+、npm 与 Rungent 0.15.8 sidecar
```

启动控制面、Workbench SPA 以及自动拉起的 Rungent `0.15.8` sidecar：

```bash
molt up
```

保持 `molt up` 在当前终端运行，另开一个终端确认网关与动态 CLI 目录：

```bash
molt status           # server: Moltori gateway 0.15.8, tools: 98
```

若仅需使用 Workbench 而跳过 Rungent sidecar，可运行 `molt up --no-rungent`。

{{shot:hero-workbench|Moltori v0.1.8 本地免登录运行 01-booster-t2 预置演示的分屏实景。}}

## 直接打开预置基准演示

安装包内置三套已完成运行的基准工作区，无需等待 GPU 即可在 Studio 中审阅轨迹、曲线、矩阵与蓝图。重跑阶段通过 `emit_precomputed.py` / `live_web_surface.py` 走通 FlowGraph 调度、HITL 门控与作用域服务（完整训练配方位于 `Moltori/research-grounding`）：

```bash
molt init ./booster --template demo-booster-t2
molt init ./robotwin --template demo-robotwin
molt init ./vla-wam --template demo-vla-wam
```

可直接运行 `molt up ./booster`，或在 UI 的 **New workspace** 中创建。各演示的拓扑、运行数量与蓝图详见[预置基准演示](/docs/prebuilt-demos/)。

## 运行本地 CPU 示例模板

如果需要从零执行可编辑的本地 CPU 代码，可初始化三套入门模板：

- `arm-replay`：规划轨迹回放与跟踪误差对比。
- `quickstart`：3 阶段摆锤训练、HTTP 推理服务与 6 回合评测矩阵。
- `car-lab`：交互式 CPU 小车，支持 `car.sim` 遥测录制与快照提交。

```bash
molt init ./demo --template arm-replay
molt validate ./demo
molt up ./demo
```

## 连接远端 GPU 算力守护进程

Docker 构建、MuJoCo Warp 仿真与策略训练运行在任意可达的 `molt daemon` 端点。网络穿透交由 Phaevo、Tailscale、Nebula、局域网或 `ssh -N -L`：

```bash
# 在 GPU 服务器上启动守护进程
molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 使用 SSH、Tailscale 或 Phaevo 转发端口
ssh -N -L 127.0.0.1:28814:127.0.0.1:28804 user@gpu-host

# 在本地登记并探测
molt remote add gpu-node-01 http://127.0.0.1:28814 \
  --token "$MOLTORI_DAEMON_TOKEN" --tags a800,gpu-train --default
molt remote ls --probe
```

{{arch}}

## 从源码构建（可选）

```bash
cd web && pnpm install && pnpm build && cd ..
cd backend && uv venv .venv && uv sync --frozen && cd ..
npm install --prefix rungent
backend/.venv/bin/molt up
```
