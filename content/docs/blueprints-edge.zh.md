---
title: Blueprint 冻结与真机边缘同步
description: 将完整代码、镜像、挂载与上游权重血缘冻结为可复现 Blueprint，并与物理机器人安全交换模型与实机日志。
group: use
order: 5
---

## 冻结可复现 Blueprint

当某次评测达到预期效果后，可将其代码快照、容器构建配方、挂载摘要、运行参数与上游产物 SHA-256 血缘冻结为不可变的 YAML 契约：

```bash
molt freeze ./workspaces/01-booster-t2 --run <run_id> --name nominal-v1
molt run ./workspaces/01-booster-t2/blueprints/nominal-v1.blueprint.yaml
```

也可以通过 `molt compile` 一键导出标准 Docker Compose 与 Slurm 批处理脚本交付超算集群。

## 物理机器人边缘同步（`molt edge`）

机器人机载电脑只需单向外发访问网关即可完成带 SHA-256 校验的模型拉取与实机数据回传，无需向集群开放入站 SSH：

```bash
# 在机器人端校验并拉取已发布的 model:bundle
molt edge pull <bundle_name> --workspace <ws> --gateway http://127.0.0.1:8770 --out ./actor.pt

# 将实机采集的 MCAP / HDF5 / NPZ 片段回传注册为不可变 dataset:manifest
molt edge push recovery_demos ./episode_042.mcap --source-episode-id ep-042 --workspace <ws>
```

当 `dataset:manifest` 与评测记录中声明了 `source_episode_ids` 元数据时，下游评测会自动核对并标记样本集重叠（`cohort_lineage`），区分针对失败样本的恢复微调集与独立留出测试集。
