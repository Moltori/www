---
title: 常见问题（FAQ）
description: 关于本地免登录运行、只读代码挂载、项目容器网络互通、GPU 隧道断连恢复与实验可复现性的常见问题解答。
group: reference
order: 4
---

## 使用 Moltori 需要注册账号或云端登录吗？

不需要。`molt up` 直接运行在本地 `http://127.0.0.1:8770`，通过回环 `Host`/`Origin` 校验自动以 `local-operator` 身份工作。所有代码、数据集与运行血缘均保存在你自己的机器上。

## 需要修改现有机器人仓库或添加 `import moltori` 吗？

不需要。通过 **+ Mount** 或 `molt mount` 以只读模式（`mode: ro`）挂载原始仓库即可；所有流程图与节点配置均独立存放在 `.moltori/` 与 `nodes/<id>/node.yaml` 中。

## 同一项目下的多个容器可以互相通信吗？会与其他工作区串扰吗？

可以。同一工作区与项目下的容器阶段默认接入单机专属 Docker 网桥（`moltori-ws-<workspace>-<hash>`），宿主机映射端口仅绑定 `127.0.0.1`；跨 `molt daemon` 节点时对已声明服务端口提供受管中继，并隔离不同工作区之间的容器通信。`MOLTORI_BRIDGE_HOST_FIREWALL` 支持 `auto`（在具备 `iptables` 的 Linux root 环境下尽力启用 `INPUT` 过滤）、`strict`（失败即拒绝执行）与 `off`（关闭）；在未托管状态下若存在绑定 `0.0.0.0` 的无关宿主服务，请针对托管网桥网卡配置宿主机 `INPUT` 防火墙规则。

## 训练途中笔记本合盖或 SSH 隧道闪断会中断训练吗？

不会。作业在远端 GPU 机的 `molt daemon` 内独立运行；本地网关会显示琥珀色 **reconnecting** 提示并在 15 分钟窗口内自动重连，连通恢复后自动同步日志、产物与显卡租约状态。

## Moltori 如何保证评测结论真实可复现？

已声明的输入数据、模型权重与容器构建配方均按 SHA-256 存入 CAS，只读挂载也会记录校验摘要（本地可达挂载按内容快照，仅存在于远端的挂载记录其定位与配置摘要）；启用健康探针校验时服务会核对返回的 `model_sha256`，提供 `dataset:manifest` `source_episode_ids` 元数据时评测阶段会自动检测恢复微调样本与测试集是否重叠（`cohort_lineage`），并支持通过 `molt freeze` 导出可重放的 `.blueprint.yaml` 契约。

## 内置助手会未经许可修改文件或占用显卡吗？

不会。助手发起的所有写操作与运行请求都必须经过人工确认卡片审批，删除与高风险操作还带有 5 秒冷却保护。
