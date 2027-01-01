---
title: Blueprint 冻结与边缘交互
description: 将已完成运行冻结为锁定 SHA-256 摘要的 Blueprint，支持严格复现、边缘部署包拉取以及机器人实机日志回传。
group: reference
order: 9
---

Blueprint 记录一次已完成运行的完整图结构、容器镜像、参数、环境与输入/输出 SHA-256 摘要，保证数周后仍可严格复现并与新版本公平对比。

{{shot:blueprint-report|03-vla-wam 的冻结蓝图 round1-d1-recovered.blueprint.yaml 与其 100.0% ID/OOD 评测指标同屏展示。}}

## 冻结与重放 Blueprint

```bash
# 冻结已完成运行到 blueprints/baseline.blueprint.yaml
molt freeze . --run "$RUN_ID" --name baseline

# 按声明资源严格重放
molt run blueprints/baseline.blueprint.yaml --workspace .

# 将重放结果与冻结基线对比
molt get-workspace-run-report --workspace . --run-id "$REPLAY_RUN" --baseline-id "$RUN_ID"
```

三套预置演示自带可审阅蓝图：
- `01-booster-t2/blueprints/verified-booster-t2-bakeoff.blueprint.yaml`
- `02-robotwin/blueprints/verified-robotwin-collab.blueprint.yaml`
- `03-vla-wam/blueprints/round0-d0-baseline.blueprint.yaml`
- `03-vla-wam/blueprints/round1-d1-recovered.blueprint.yaml`

无头 `/mcp` 会话仅开放只读检查工具（`read_blueprint_file`、`list_edge_bundles`）；编译、冻结、发布与回传注册（`build_project_blueprint`、`freeze_workspace_run`、`freeze_run_lineage`、`publish_edge_bundle`、`ingest_edge_dataset`）属于需确认的写操作，请通过 `molt` CLI（脚本中传 `--yes`）或 Workbench UI 执行。

## 与边缘硬件交换部署包与日志（HIL）

1. 使用 `publish_edge_bundle` 发布生产者运行与输出端口，并通过 `list_edge_bundles` 列表确认。
2. 在机器人/边缘主机上拉取并校验摘要：
   ```bash
   molt edge pull
   ```
3. 经出站 HTTPS 443 回传实机采集日志（`MCAP`、`HDF5`、`rosbag`）：
   ```bash
   molt edge push
   ```
4. 调用 `ingest_edge_dataset` 将回传日志注册为新的 `dataset:manifest` 版本，形成仿真到实机再回流的闭环。
