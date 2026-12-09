---
title: 接入 agent
description: Claude Code、Codex、Cursor 等 agent 通过 MCP、CLI 或 skill.md 使用和网页同一份操作目录，以你的 Moltori 独立身份行事。
group: use
order: 2
---

## 一套目录，多种入口

Moltori 的每个功能都是一项标准操作：列出项目、探测 GPU 算力守护进程、租用仿真世界、封装仓库节点、开始训练、发起评估……网页端、`molt up` 自动引导的本地 Rungent 0.13 助手（`⌘J`）、MCP（`/mcp`）、统一 `molt` CLI（底层由 `@rungent/cli` 驱动）与 Python SDK 共享同一份 **188 项 OpenAPI / `x-rungent` 操作目录**，名字、参数和结果完全一致；所有写操作都会先确认。

| 入口 | 适合 |
|---|---|
| 本地内置助手（`⌘J`） | 随 `molt up` 自动拉起（支持 DashScope / Gemini / OpenAI），写操作前弹出确认卡片 |
| 统一 `molt` CLI（`@rungent/cli`） | 集成本地生命周期（`up`、`daemon`、`remote`、FlowGraph）与全部动态 MCP 工具（`molt tools`、`molt search`、`molt list-daemons`），本机免登录 |
| MCP（`/mcp`） | Claude Code、Cursor、Codex 等 Streamable HTTP MCP 客户端直连 `http://127.0.0.1:8770/mcp` |
| Python 客户端 / SDK（`moltori.py`） | 独立脚本调用任意目录操作、下载试验 ZIP 并复现 |
| `skill.md` 与 `llms.txt` | 让任意编程 agent 一键掌握 Moltori 用法 |

## 本机免登录身份

通过 `molt up` 在本地运行时，所有回环请求自动以 `local-operator` 身份执行（受回环 `Host`/`Origin` 保护）。本地 agent、`molt` CLI 与内置 Rungent 助手开箱即用，无需云端账号或登录跳转。

## MCP

本地 MCP 地址为 `http://127.0.0.1:8770/mcp`（Streamable HTTP）。在 Claude Code 中一键接入：

```sh
claude mcp add --transport http moltori http://127.0.0.1:8770/mcp
```

## 统一 CLI（`molt` + `@rungent/cli`）

`molt` 同时承载本地生命周期命令（`molt up`、`molt daemon`、`molt remote`）与由 `@rungent/cli` 动态驱动的全部网关 MCP 工具，连接 localhost 自动免登录：

```sh
# 1. 启动本地工作台并自动拉起 Rungent 0.13 助手
molt up

# 2. 通过 Rungent 动态发现并调用全部 188 项网关操作
molt status
molt tools
molt search "daemon"
molt list-daemons
molt list-projects

# 写操作默认在终端请求确认（脚本中可传 --yes 自动确认）
molt --yes save-daemon --name b-a800-06 --url http://127.0.0.1:28804 --token "$MOLTORI_DAEMON_TOKEN"
```

所有 Rungent 命令均在 stdout 输出结构化 JSON（退出码：`0` 成功、`1` 工具错误、`2` 用法错误、`3` 鉴权、`4` 网络），并支持 `--host <url>` 指定目标网关。

## 下载并复现一次试验

下载[独立 Python 客户端](/docs/moltori.py)，使用 Python 3.9 或更高版本。客户端从网关读取当前操作目录。将个人令牌设置在环境变量 `MOLTORI_API_TOKEN` 中。连接本地网关可使用 `--origin`。

```sh
python moltori.py list_projects
python moltori.py list_runs '{"project":"PROJECT_ID"}'
python moltori.py get_run '{"project":"PROJECT_ID","run":"RUN_ID"}'
python moltori.py download_trial '{"project":"PROJECT_ID","run":"RUN_ID","index":0}' --output trial.zip
python moltori.py acquire_world_lease '{"project":"PROJECT_ID","workload":"reproduce trial"}'
python moltori.py reproduce_trial '{"project":"PROJECT_ID","run":"RUN_ID","index":0,"lease_id":"LEASE_ID"}'
```

换成实际的项目 ID、运行 ID 和从零开始的试验序号，使用上一步返回的租约 ID。确认最后一条命令后，Lab 会按原参数在该种子上运行原策略和对照策略。用返回的运行 ID 调用 `get_run`。运行完成后，使用返回的试验序号调用 `get_trial_reproduction`，对比初始状态摘要、检查点、步数和结果。结束后带上项目和租约 ID 调用 `release_world_lease`。

ZIP 包含生效的配置、运行记录、选中试验的轨迹及已记录的绑定。普通 Lab 试验附带保存的场景压缩包；内置步行任务附带 ONNX 策略，并在清单中提供模型源码压缩包地址和路径。可下载的检查点随包提供，托管端点保留其检查点 ID。未记录的挂接配置或归档修订显示为 null。

使用挂接配置与故障注入的 Lab 试验会附带 `attachment.json`，其中记录了变换顺序、参数、随机种子和对应的策略绑定。轨迹包含实际送入策略的观测、策略输出的动作以及仿真端确认的控制量。复现时会分别采用对照双方原先的挂接配置。

同一个文件也提供 Python SDK，可按名称调用目录中的操作：

```python
import os
from moltori import Client

mf = Client("http://127.0.0.1:8770", os.environ["MOLTORI_API_TOKEN"])
trial = mf.call("get_trial_reproduction", project=project_id, run=run_id, index=0)
mf.download_trial(project_id, run_id, trial["index"], "trial.zip")
```

## skill.md

`http://127.0.0.1:8770/skill.md` 是给 agent 读的使用说明：有哪些入口、怎么认证，以及几条工作规则——先列出再操作，不要编造修订摘要、策略 id 或种子；世界离线时如实说明而不是重试；评估在后台跑，读到终态再看试验。

## 给 agent 的建议

- 让 agent 把每次运行的 id 写进结论，方便人打开核对。
- 大段文本（场景源码、数据）不要在操作之间搬运：用修订、模板和数据集的 id。
