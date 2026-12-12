---
title: 内置智能体助手（Rungent 0.15）
description: 在面板内一键配置并热重载大模型密钥，自动感知工作区与集群上下文，并通过 Rungent 0.15 审批护栏保障每一次写操作。
group: reference
order: 2
---

## 打开与在线配置大模型

按下 `⌘J`（Windows / Linux 为 `Ctrl+J`）或点击 `/workbench` 顶栏右上角的 **Assistant** 即可呼出助手侧栏。

点击助手面板顶部的 **Configure Assistant Model**，即可在线选择模型服务商（**DashScope / 通义千问**、**Google Gemini**、**OpenAI** 或本地 **OpenAI 兼容 / Ollama** 端点），填入密钥并一键热重载 Rungent 0.15 侧车。密钥仅以属主可读权限（`0600`）保存在 `~/.moltori/rungent.env` 中，界面全程脱敏展示。

即使尚未配置大模型密钥，`molt up` 依然会自动拉起 Rungent 0.15 侧车，保证 `/mcp`、`⌘K` 全局搜索、`molt status` 与 `molt tools` 开箱即用。

## Rungent 0.15 审批与安全护栏

助手发起的任何状态修改都会先暂停等待人工确认：

- **原生表单与确认卡片：** 清晰展示目标工作区、参数与变更影响，默认附带 15 分钟有效期（`expiresAt`），杜绝过期提案误执行。
- **批量审批（BatchApprovalCard）：** 同一轮推理产生的连续写操作自动合并展示，一次审阅即可放行。
- **高危操作冷却保护：** 删除（`effect: delete`）与高风险操作强制启用 5 秒确认冷却期，同时 **Reject** 按钮始终可立即点击。
- **加密断言边界：** 网关严格校验签名 `Rungent-Assertion` 头，且模型密钥配置接口拒绝携带断言的请求，防止智能体篡改自身凭据。
