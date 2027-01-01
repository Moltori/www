---
title: 诊断与故障排查
description: 使用 molt doctor --fix 排查 Python、Node.js、Rungent 0.15.6 锁文件漂移、守护进程连通性与 MCP 回环问题。
group: start
order: 3
---

升级 Moltori 或迁移到新工作站后，优先运行 `molt doctor --fix`。

## 升级与 Rungent sidecar 版本校验

Moltori v0.1.8 会比对已安装 Rungent 包版本与随包 lockfile（不再只检查文件存在）；发现版本不匹配时，`molt doctor --fix` 会自动执行 `npm ci` 同步至 `0.15.6`。

```bash
molt --version                  # 预期: moltori 0.1.8
molt doctor --fix --json        # 预期: "ok": true
molt doctor --json ./my-ws      # 校验 FlowGraph、挂载与蓝图结构
```

本地 Rungent `0.15.6` sidecar 环境要求：
- **Node.js `>= 22.15`**（依赖内置 `node:sqlite`）。
- **`npm`** 位于 `PATH` 或与 `node` 同目录。
- 若仅需 Workbench 而不需要 `/mcp` 或 `⌘J` 助手，可使用 `molt up --no-rungent`。

## 算力守护进程探测状态

执行 `molt remote ls --probe --json` 或打开 `/compute`，系统会在一次 RTT 内将每个节点归类为：

| 状态 | 含义 | 处理方式 |
|---|---|---|
| `ready` | 网络可达且 Bearer Token 校验通过 | 可正常调度任务 |
| `auth_failed` | 端口可达，但 Token 缺失或不匹配 | 使用一致的 `--token` 重新登记 |
| `unreachable` | 连接被拒绝或超时 | 检查 Phaevo、Tailscale、VPN 或 `ssh -N -L` |

## 助手模型设置与 API Key 保护

在 v0.1.8 中，在助手模型设置表单内修改 **Base URL** 不会清空刚输入的 API Key；同时后端禁止在目标主机变更后复用旧的已保存 Key。可通过环境变量（`DASHSCOPE_API_KEY`、`GEMINI_API_KEY`、`OPENAI_API_KEY`）或 `~/.moltori/rungent.env` 提供凭据。

即使未配置 LLM API Key，`molt up` 仍会启动 `/mcp`、`⌘K` 搜索、`molt status` 与 `molt tools`。

## 无头 MCP 与统一 CLI 权限边界

- `/mcp` 面向无头 Agent 仅开放 **42 个只读工具**（`approval: "never"`）：发现、图查看、`preflight_workspace` 与运行证据读取。
- `molt tools`（底层 `@rungent/cli` 走 OpenAPI/REST）暴露 **98 项操作**，写与启动需在终端确认或显式传 `--yes`。
- 在 Windows PowerShell 5.1 中，复杂 JSON 参数请通过 `--input-json <file>` 传入。
- MCP 客户端必须连接 **网关** 地址（`http://127.0.0.1:8770/mcp`），切勿误连转发来的守护进程端口（如 `:28804` 或 `:28814`）。

## 远端提交超时诊断

远端预检与上传等待共用 45 秒默认提交截止时间，同时保留后台上传任务继续执行。若大仓库上传触发等待超时，先用 `molt get-workspace-run` 查询状态再决定是否重试。
