---
title: 沙箱、节点与零侵入封装
description: 以只读模式挂载上游机器人仓库，在持久沙箱内调试并将原生 CLI 命令封装为类型化 FlowGraph 节点。
group: use
order: 4
---

Moltori 要求上游研究仓库零侵入——无需 `import moltori` 或专有 SDK。将原始代码通过 `mode: ro` 只读挂载，所有编排元数据独立保存在 `.moltori/` 或 `nodes/<id>/node.yaml` 中。

{{shot:workbench-explorer|Moltori v0.1.8 Explorer 展示 01-booster-t2 的 blueprints/、datasets/、runs/、staged/ 与 .moltori/ 目录。}}

## 挂载既有代码仓库

在“运行自动上传”与“复用远端既有检出”之间明确二选一：

```bash
# 选项 A：每次 Run 自动上传本地代码（省略 --remote）
molt init ./my-ws --name my-ws --default-profile remote
molt mount src_repo src_repo ./my-ws --mode ro --local /path/to/repo

# 选项 B：直接复用远端算力机上已有的检出目录
molt mount src_repo src_repo ./my-ws --mode ro --local /path/to/repo --remote /remote/path/to/repo
```

在 `.moltori/workspace.yaml` 中使用 `container_path` 可完整保留 `../mjlab_research` 这类同级依赖相对路径。

## 先在持久沙箱中验证命令

点击 Workbench 顶栏的 **Code** 即可附着到工作区容器或主机环境：

- **Open sandbox terminal**：持久 `xterm.js` WebSocket PTY 会话。
- **Open Web IDE**：优先打开 `openvscode-server` / `code-server`，离线精简镜像自动回退内置 **Moltori Sandbox Lite IDE**。
- **Open in VS Code (SSH)**：复制或唤起 Remote-SSH URI。

## 将原生 CLI 封装为类型化节点

```bash
molt wrap prep ./my-ws --workdir src_repo --runtime-kind container --image my-sim:latest --gpus 1 \
  --out manifest=manifest.json -- python scripts/prep.py --repo {mount.src_repo} --out {out.manifest}

molt wrap score ./my-ws --workdir src_repo --runtime-kind container --image my-sim:latest --gpus 1 \
  --in manifest:metrics:json --out report=metrics.json curve=curve.csv \
  -- python scripts/score.py --in {in.manifest} --report {out.report} --curve {out.curve}

molt sink eval_board ./my-ws --kind eval --name "Eval Matrix" --decoder eval_table
molt pipe p_manifest ./my-ws --from prep.manifest --to score.manifest --type metrics:json
molt pipe p_report ./my-ws --from score.report --to eval_board --type metrics:json
```

命令以参数列表执行；多步命令请拆分为多个阶段并用管道连接（裸 `&&` 会触发校验报错）。

## 独立 `nodes/<id>/node.yaml` 规范

封装节点既可内联写入 `.moltori/flowgraph.yaml`，也可作为独立目录放在 `nodes/<id>/node.yaml`：

```yaml
kind: task
command: python train.py --dataset {in.demos} --out {out.ckpt}
workdir: src_repo
runtime:
  kind: container
  image: nvcr.io/nvidia/pytorch:24.09-py3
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

自定义块契约保存在 `.moltori/blocks/<id>.yaml`（同时自动发现根目录 `blocks/<id>.yaml` / `blocks/<id>.py`）。
