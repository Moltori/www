---
title: 统一 CLI、MCP 与 Rungent 0.15.8
description: 通过同一份 OpenAPI 目录驱动 98 项动态 CLI 操作、42 个只读 /mcp 工具、skill.md 与 ⌘J 本地助手。
group: reference
order: 10
---

Moltori v0.1.8 原生集成 **Rungent `0.15.8`**：`molt up` 会在 `127.0.0.1:8770` 免登录自动拉起本地 Rungent sidecar（`local-operator` 身份），以同一份 OpenAPI/`x-rungent` 目录驱动 UI、CLI、MCP 与内置助手。

{{shot:assistant-rungent|Moltori v0.1.8 工作台打开 Rungent 0.15.8 助手抽屉（⌘J / Ctrl+J）。}}

## 权限面划分：98 项 CLI 与 42 个只读 `/mcp` 工具

| 入口 | 工具数量 | 审批策略 |
|---|---|---|
| **统一 `molt` CLI**（`@rungent/cli` 走 OpenAPI/REST） | **98** 项动态网关操作 + 本地生命周期命令（`up`、`doctor`、`daemon`、`remote`、`init`、`mount`、`wrap`、`pipe`、`sink`、`validate`、`run`、`freeze`、`edge`、`skill`） | 只读与 `preflight-workspace` 直接执行；写与启动在终端确认或传 `--yes` |
| **无头 `/mcp`**（Streamable HTTP） | **42** 个只读工具（`approval: "never"`） | 安全发现、图读取、`preflight_workspace` 与运行证据查询 |
| **内置助手（`⌘J` / `Ctrl+J`）** | AG-UI 1.0 流式对话 + 原生审批表单 | 写操作执行前弹出内联确认 |
| **`/skill.md` 与 `/llms.txt`** | Agent 指导与索引 | 只读静态/实时文档 |

## 常用 `molt` CLI 命令

```bash
molt status                        # server: Moltori gateway 0.15.8, tools: 98
molt tools                         # 列出全部 98 项动态操作
molt tools daemon --json           # 按关键词过滤并输出 JSON
molt search "booster"              # 检索工作区、运行、Pack 与本地文档
molt list-daemons
molt list-workspaces
molt get-workspace-run-report --workspace 01-booster-t2 --run-id "$RUN"

# 脚本中的写操作需显式 --yes
molt --yes save-daemon --name b-a800-06 --url http://127.0.0.1:28814 --token "$MOLTORI_DAEMON_TOKEN"
molt --host http://127.0.0.1:8771 status
```

如需强制转发至 `@rungent/cli`，使用 `molt api <args...>`。在 Windows PowerShell 5.1 中，复杂 JSON 对象参数请使用 `--input-json <file>`。

## 接入 Claude Code、Cursor、Codex 或 Antigravity

```bash
# Claude Code
claude mcp add --transport http moltori http://127.0.0.1:8770/mcp
```

在 Antigravity 的 `mcp_config.json` 中合并：

```json
{
  "mcpServers": {
    "moltori": {
      "serverUrl": "http://127.0.0.1:8770/mcp"
    }
  }
}
```

将 `molt skill` 输出（或 `https://moltori.com/skill.md`）保存至 `.agents/skills/moltori-v2/SKILL.md` 作为 Agent 指令。

## 配置内置助手（`⌘J`）

在环境变量或 `~/.moltori/rungent.env` 中设置 `DASHSCOPE_API_KEY`、`GEMINI_API_KEY` 或 `OPENAI_API_KEY`（或在助手 **Model** 表单直接填写）。v0.1.8 修改 Base URL 会保留刚输入的 API Key，且禁止跨不同主机复用已保存旧 Key。即使没有 API Key，`/mcp`、`⌘K` 搜索、`molt status` 与 `molt tools` 仍完整可用。

## 7 步 Agent 核验流程

1. 核对当前会话实际开放的工具列表（`molt tools` 对比 `/mcp`）。
2. 全程携带 `list_workspaces`、`get_project_pipeline`、`list_project_profiles` 返回的 `(workspace, project, profile)`。
3. 修改前先读上游 README、Dockerfile 与生产者/消费者脚本。
4. 检查 FlowGraph 连线、`scoped_to` 服务生命周期与 `{service.<id>.url}` / `{service.<id>.ws_url}` 占位符。
5. 运行 `preflight_workspace`（或 `molt validate --target --profile <profile>`），明确列出 `unchecked_assumptions`。
6. 获得授权后先跑最小生产者阶段，核实 `status == "completed"` 与 `lineage_outputs[<port>].sha256`。
7. 比对下游 `input_digests[<port>]` 与所选上游 `lineage_outputs[<port>].sha256` 一致后再汇报成功。
