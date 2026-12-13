---
title: Studio 面板、解码器与错误信封
description: 将实时训练曲线、三维 MuJoCo 轨迹、Viser 交互界面与自定义解码器接入可停靠的 Studio 多模态面板。
group: use
order: 3
---

## 多模态 Studio 观测面板

Studio 通过五类强类型 **Sink** 将观测渲染与训练容器彻底解耦（可通过 `get_sink_schemas` 查询完整信号契约）：

- **`plot`：** 对持续增长的 CSV 与 JSONL 文本标量文件通过 HTTP `Range: bytes=<offset>-` 增量流式拉取（`sync: live_tail`；Sink 面板直连解码对 CSV 与 JSONL 均支持最多 10,000 个采样点，而运行摘要快速预览对 CSV 保留 10,000 行、对 JSONL 保留 500 行），并支持独立解析 TensorBoard 事件文件标量。
- **`viewport`：** 结合工作区机器人 MJCF 模型回放 `.npz` / `.json` 关节轨迹（`qpos`），支持同种子残影叠加对比。
- **`eval`：** 汇总按回合评测指标、样本集血缘告警以及跨运行对比矩阵；当节点产出内置资源的自包含 `.html` 回放或报告文件时，支持在严格隔离沙箱（`default-src 'none'` CSP）中一键点击 **Preview `<file>.html`** 预览或下载原文件。
- **`web`：** 通过独立安全源嵌入容器内运行的 Viser、Gradio、人工标注台或自定义 `.moltori/sinks/<name>.html`，原生兼容 WebGL `SharedArrayBuffer`，并在网络闪断恢复后对未就绪页面自动重连而不丢失已打开编辑器的状态。
- **`terminal`：** 提供持久化 `xterm.js` PTY 交互终端、实时 `stdout.log` 日志流与自定义诊断视图（`auto`、`tty`、`logs`、`custom_html`）。

## 按需懒加载 Python 解码器（`block:<id>`）

需要在不改动训练镜像的前提下可视化自定义 HDF5 / MCAP 产物时，可在 Sink 上配置 `decoder: "block:<id>"`。网关会在隔离的 UTF-8 子进程中以只读副本调用 `blocks/<id>.py`（或 `nodes/<stage>/decoders/<id>.py`），并按 `(解码器摘要, 输入摘要, 参数)` 将 JSON 结果缓存至 CAS。

## 统一错误诊断信封

无需在 FlowGraph 中手工连接错误管道。所有 Studio 面板统一内置 `<SinkFailureEnvelope>`，自动区分 **`schedule`**（无满足条件的 GPU 守护进程或上游服务就绪超时）、**`runtime`**（容器非零退出或 OOM，自动提炼缺失 Python 依赖、显存耗尽、离线缓存缺失或磁盘已满等简明提示，并保留下方已流式产出的曲线）与 **`contract`**（进程退出码为 0 但缺失声明产物或解码格式不匹配）。
