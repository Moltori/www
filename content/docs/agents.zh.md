---
title: 接入 agent
description: Claude Code、Codex、Cursor 等 agent 通过 MCP、CLI 或 skill.md 使用和网页同一份操作目录，以你的 Moltori 独立身份行事。
group: use
order: 2
---

## 一套操作，几种入口

Moltori 的每个功能都是一项操作：列出项目、租用仿真世界、导入场景、保存挂接配置版本、开始训练、发起评估……网页、助手、MCP、CLI 和 Python SDK 调用的是同一份 130+ 操作目录，名字、参数和结果都一样；写入同样要确认。

| 入口 | 适合 |
|---|---|
| 网页里的助手 | 模式 2 · 助手协作，每次写入前确认 |
| MCP | Claude Code、Cursor 等支持 MCP 的 agent：读取全部记录和搜索 |
| CLI | 终端和脚本里的 agent：读和写，写入在终端确认 |
| Python 客户端 / SDK（`moltori.py`） | 独立脚本调用任意目录操作、下载试验 ZIP 并复现 |
| skill.md | 让 agent 先读懂 Moltori 的用法 |

## 身份

agent 使用 **Moltori 个人 API Token** 认证（`# local-first: no login token needed on localhost`），以你的独立 Moltori 操作员身份行事：看到的算力、工作区与项目权限和你在网页上看到的一样。

## MCP

MCP 地址是工作台域名下的 `/mcp`（Streamable HTTP），提供全部读取操作和搜索：agent 可以查项目、循环、训练和评估，读结论依据的记录。需要写入时用 CLI 或网页里的助手。在 Claude Code 里：

```sh
claude mcp add --transport http moltori http://127.0.0.1:8770/mcp \
  --header "# local-first: no login token needed on localhost"
```

## CLI

```sh
npx @rungent/cli login http://127.0.0.1:8770
rungent-cli tools
```

写入操作会在终端里请你确认。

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
