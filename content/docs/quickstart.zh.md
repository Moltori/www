---
title: 快速开始
description: 免登录在 localhost 启动 Moltori，通过 Compute Daemon 链接 b-a800-06 等 GPU 算力机，并跑通第一个机器人 FlowGraph 或仿真闭环。
group: start
order: 1
---

## 本地优先、零登录

Moltori 直接运行在你自己的机器上（`http://127.0.0.1:8770`），**完全脱离云端托管、TurboMesh 依赖与登录墙**。启动后直接打开 `/workbench`，以本地操作员身份开始工作。

```bash
git clone https://github.com/Moltori/moltori.git
cd moltori
cd web && pnpm install && pnpm build && cd ..
cd backend && uv venv .venv && uv sync --frozen && cd ..
export PATH="$PWD/backend/.venv/bin:$PATH"

molt up
```

## 接入 GPU 算力守护进程（以 `b-a800-06` 为例）

Moltori 将控制面、GPU 算力执行与网络穿透彻底解耦。用你现有的网络工具（Phaevo、Tailscale、Nebula、局域网或 `ssh -N -L`）打通远端 `:28804` 后，只需在本地登记可达地址：

```bash
# 1. 在 GPU 算力机（如 b-a800-06）启动算力守护进程
molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 2. 在本机登记经 Phaevo / VPN / SSH 打通后的可达地址到 ~/.moltori/config.yaml
molt remote add b-a800-06 http://127.0.0.1:28804 --token "$MOLTORI_DAEMON_TOKEN" --default

# 3. 启动本地工作台并指向该算力节点
molt up --daemon b-a800-06
```

打开 `http://127.0.0.1:8770/compute` 即可查看 `b-a800-06` 的实时在线状态、GPU 列表与延迟，并可在页面上动态管理多个算力节点。

{{shot:compute|算力页：实时展示已链接的 Compute Daemon（如 b-a800-06）、GPU 状态与仿真世界服务。}}

## 两种使用方式

- **人工操作**：在 **Composer** 编排 FlowGraph，在 **Studio** 检查实时视口与回放，或直接使用 `molt` CLI。
- **Agent 协同**：按 `⌘J` / `Ctrl+J` 打开内置 **Rungent 0.13** 助手，或把 Claude Code / Cursor 直接连到 `http://127.0.0.1:8770/mcp`；所有写操作都会先弹出确认卡片。

## 跑通第一个端到端闭环

1. **零侵入封装仓库**：在 `/workbench` 打开任意本地机器人仓库，在终端跑通原生命令后执行 **Wrap Command as Node**（`molt wrap`），上游代码无需引入任何 `moltori` 依赖。
2. **连接管道与 Studio 面板**：将各阶段输出接到下游训练与评估节点，并在 Studio 挂载 Viser、WebRTC 或轨迹回放面板。
3. **同种子对比与冻结**：保存不可变场景修订，在相同种子上对比基线与新策略，并用 `molt freeze` 冻结带 SHA-256 摘要的 Blueprint。

{{shot:scene|场景页：左侧为实时 MuJoCo 世界，右侧为不可变的场景修订记录。}}
