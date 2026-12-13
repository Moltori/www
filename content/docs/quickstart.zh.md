---
title: 快速开始
description: 在本地免登录启动 Moltori 工作台，一键初始化可运行的三阶段示例工作区，并连接任意远程 GPU 算力守护进程。
group: start
order: 1
---

## 本地优先，免登录即开即用

Moltori 控制面直接运行在本地 `http://127.0.0.1:8770`，**无需云端托管、无浏览器登录墙，也无需在机器人研究代码中注入任何平台 SDK**。打开 `http://127.0.0.1:8770/workbench` 即以 `local-operator` 身份进入工作台，并自动拉起 Rungent 0.15 智能体侧车。

```bash
# 需要 Moltori v2.2+（克隆后请切换至 v2.2 对应分支或版本）
git clone https://github.com/Moltori/moltori.git
cd moltori
cd web && pnpm install && pnpm build && cd ..
cd backend && uv venv .venv && uv sync --frozen --extra sim && cd ..
npm install --prefix rungent
export PATH="$PWD/backend/.venv/bin:$PATH"

# 一键生成可即刻运行的三阶段示例工作区（也可在网页端点击 Create 00-quickstart）
molt init ./00-quickstart --template quickstart
molt up ./00-quickstart
```

## 连接 GPU 算力守护进程

容器镜像构建、MuJoCo Warp 仿真与策略训练由一个或多个 `molt daemon` 节点执行。网络连通完全交由你现有的工具（Phaevo、Tailscale、Nebula、局域网或 `ssh -N -L`）负责：

```bash
# 1. 在 GPU 算力机启动守护进程（或用 `molt daemon install --port 28804` 安装持久服务）
molt daemon --host 127.0.0.1 --port 28804 --token "$MOLTORI_DAEMON_TOKEN"

# 2. 通过 SSH 端口转发、Tailscale、Nebula 或局域网暴露端口
ssh -N -L 127.0.0.1:28814:127.0.0.1:28804 user@gpu-host

# 3. 在本地登记算力端点并实时探测 GPU 状态
molt remote add gpu-node http://127.0.0.1:28814 --token "$MOLTORI_DAEMON_TOKEN" --tags a800,gpu-train --default
molt remote list
```

访问 `http://127.0.0.1:8770/compute`（或点击右上角 GPU 状态胶囊）即可实时查看每张显卡的利用率、显存占用、外部进程占用并一键执行存储清理（GC）。

## 协作运行模式

- **模式 1 · 研究者主导：** 在 **Composer**（支持 `Portals` 与 `Bus` 两种信号视图）中编排 FlowGraph，在 **Studio** 中实时观测训练曲线、三维轨迹与 Viser 交互界面，或通过 `molt` CLI 完成全部操作。
- **模式 2 · 智能体协同：** 随时呼出内置 **Rungent 0.15** 助手（`⌘J` / `Ctrl+J`），或将 Claude Code、Codex、Cursor 连接至 `http://127.0.0.1:8770/mcp`。所有写入操作均先渲染原生表单或确认卡片。

## 接入你自己的机器人研究仓库

1. **只读挂载原始代码仓：** 使用 `molt mount src src_repo ./00-quickstart --local /path/to/repo --mode ro`（或资源管理器 **+ Mount**）挂载现有项目，保持上游代码 100% 零 `import moltori`。
2. **沙箱验证后封装至 `nodes/<id>/`：** 通过 **Code → Sandbox Terminal**（持久化 `xterm.js` PTY）交互调通命令，再使用 `molt wrap -i` 或编辑 `nodes/<id>/node.yaml` 声明所需 GPU 数量（如 `gpus: 1`）。对于以 `python` 或 `python3` 开头的无容器本地任务，可在本地工作区（挂载代码仓目录之外）准备 `.venv`，并将 `runtime.python` 设为相对于工作目录的 `.venv/bin/python`（或 `.venv/Scripts/python.exe`），系统会直接就地调用该工作区解释器，无需将虚拟环境复制进运行快照。
3. **同种子评测对比与血缘冻结：** 将训练曲线与评测指标实时接入 Studio 面板，在隔离沙箱中直接预览自包含 HTML 报告产物，并用 `molt freeze` 将有效实验冻结为带 SHA-256 校验的可复现 Blueprint。
