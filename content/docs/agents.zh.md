---
title: 接入外部 Agent（CLI、MCP 与 skill.md）
description: 通过统一的 molt 命令行、免登录 Streamable HTTP MCP（/mcp）或 skill.md 驱动全部工作区与集群操作。
group: reference
order: 1
---

## 同一份目录同时驱动 UI、CLI 与 MCP

Moltori 的全部能力均定义在同一份 OpenAPI 与 `x-rungent` 操作目录中。在本地运行 `molt up` 时，网关会自动在 `127.0.0.1:8770` 后拉起 **Rungent 0.15** 侧车，并以 `local-operator` 身份（配合回环 `Host`/`Origin` 安全校验）实现免登录访问。

| 接入入口 | 适用场景 |
|---|---|
| 内置智能体助手（`⌘J` / `Ctrl+J`） | 网页端实时协同，原生表单与写操作审批卡片开箱即用 |
| 统一 `molt` CLI（`@rungent/cli`） | 同时覆盖本地生命周期（`up`、`daemon`、`remote`、`init`、`wrap`、`run`、`freeze`）与全部动态网关工具 |
| Streamable HTTP MCP（`/mcp`） | Claude Code、Codex、Cursor 等 MCP 客户端直连 `http://127.0.0.1:8770/mcp` |
| `skill.md` 与 `llms.txt` | 向任意编程智能体提供完整的 FlowGraph 编排与血缘核验规范 |

## 统一命令行（`molt` + `@rungent/cli`）

```bash
# 本地生命周期与离线编排命令
molt up | daemon | remote | doctor | tunnel | init | wrap | mount | pipe | sink | validate | run | build | freeze | edge | skill

# 通过 @rungent/cli 动态调用网关工具
molt status
molt tools
molt search "Portals"
molt list-daemons
molt list-workspaces

# 写操作默认弹出交互确认（脚本自动化可加 --yes）
molt --yes save-daemon --name gpu-node --url http://127.0.0.1:28814 --token "$MOLTORI_DAEMON_TOKEN"
```

## 接入 Claude Code、Codex 或 Cursor

任何支持 Streamable HTTP MCP 的本地智能体均可免 Token 直连：

```bash
claude mcp add --transport http moltori http://127.0.0.1:8770/mcp
```

同时可将 [`/skill.md`](/skill.md)（或运行 `molt skill`）提供给外部智能体，确保其遵循只读挂载、声明式 GPU 调度与 SHA-256 血缘追溯规范。
