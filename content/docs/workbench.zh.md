---
title: 沙箱调试与节点封装
description: 在持久化 GPU 沙箱中验证原始机器人仓库命令，零侵入封装为标准化的强类型工作流节点。
group: use
order: 1
---

## 保持上游研究仓库零侵入

Moltori 不要求在用户代码里添加 `import moltori` 或专用装饰器。通过资源管理器 **+ Mount**（或 `molt mount`）以只读模式（`mode: ro`）挂载原始代码仓，所有编排配置独立存放在 `.moltori/` 与 `nodes/<id>/node.yaml` 中。

## 先在持久化沙箱跑通原生命令

点击工作台顶栏的 **Code** 按钮，可直接进入与正式节点一致的运行环境：

- **Open sandbox terminal：** 基于 `xterm.js` 与 WebSocket 的持久化真 PTY 终端，自动兼容 `/bin/bash` 与 `/bin/sh`，并支持挂载 `/moltori/tools/bin` 静态工具集。
- **Open Web IDE：** 远端存在 `openvscode-server` 或 `code-server` 时直接拉起完整 VS Code Web；极简离线容器自动回退至内置零依赖 **Moltori Sandbox Lite IDE**。
- **Open in VS Code (SSH)：** 一键复制或拉起本地 VS Code / Cursor Remote-SSH。

## 标准化单目录节点（`nodes/<id>/`）

除了内联写在 `.moltori/flowgraph.yaml` 中，每个节点也可以作为自包含文件夹放在 `nodes/<id>/node.yaml` 下自动被发现：

```yaml
# nodes/train_policy/node.yaml
kind: task
command: python train.py --dataset {in.demos} --out {out.ckpt}
workdir: src_repo
runtime:
  kind: container
  image: nvcr.io/nvidia/pytorch:24.09-py3
resources:
  gpus: 1
  shm_size: 16g
inputs:
  demos:
    type: dataset:npz
    default: datasets/initial_demos.npz
outputs:
  ckpt:
    type: model:bundle
    path: checkpoints/latest
```

同样支持通过命令行交互式引导完成初始化与节点封装：

```bash
molt doctor
molt init -i
molt wrap -i
```
