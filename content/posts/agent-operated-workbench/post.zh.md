## 1. 引言

面向物理 AI 的研究工作台有大量控件：导入场景、定义任务、部署策略、收集示范、训练、在匹配起点上对比、驱动在线世界。给它加助手，常见做法是在控件旁边放一层对话，让它调用几个私有辅助函数。这样助手只懂产品的一部分，每多一个按钮，差距就多一分。

Moltori 的立场相反。浏览器 UI、产品内助手、MCP 服务和 CLI 是**同一套操作目录**的四个客户端 [1]。一项能力以操作的形式存在；按钮是调用它的一种方式，对助手说一句话是另一种。因此助手是一名*操作员*：它读同样的记录、打开同样的表单、被同样的审批拦下，对状态没有任何特权通道。

本文介绍这一设计、衡量它的两套测试，以及它在 2026-11-28 能做什么、不能做什么。我们报告线上站点上助手发起的 CartPole 运行、rungent 契约与基准结果，以及六份线上审计对助手路径的结论，失败一并列出。

## 2. 设计

**操作目录。** 网关对每个操作只定义一次：方法、路径、请求模式和一个 `x-rungent` 块，并据此生成 `/api/openapi.json`。rungent [2] 读这份文档为助手提供工具；MCP 端点列出同一套工具（并拒绝它无法确认的写操作），`skill.md` 与 `llms.txt` 也由同一来源生成。线上目录共 112 个操作：42 个来自原网关，70 个在工作台改版中新增，使旧 UI 清单里的每个后端动作都有对应操作 [3]。清单 99 行中，9 行仍只在客户端（视口、相机、草稿状态），2 行保留 REST（二进制上传）。

**效果与审批。** 每个操作声明一种效果。读操作从不询问。45 个写操作全部带确认标题，所以助手只能以审批卡的形式提出写操作（「Compare policies for {name}?」「Replace the live world with {name}…?」）。6 个更新标为高风险，都是替换或打开共享世界。

```figure
{
  "kind": "table",
  "src": "figures/ops-by-effect.json",
  "caption": {
    "en": "Live catalog, GET /api/openapi.json on 2026-11-28: operations by effect, approval, form link, name resolution and risk.",
    "zh": "2026-11-28 线上目录（GET /api/openapi.json）：按效果、审批、表单、名字解析和风险统计的操作数。"
  }
}
```

**宿主表单。** 20 个操作是表单：它们返回问题（训练器、数据集、种子、多选的策略），不改变任何东西。20 个写操作声明了自己的表单。助手规划 `start_training` 时，侧栏渲染训练表单并填入这句话给出的内容，人可以修改，提交即审批。这个表单与舞台上用的是同一个组件。

```figure
{
  "kind": "image",
  "src": "images/assistant-sidecar.webp",
  "caption": {
    "en": "Assistant sidecar (⌘J) open on a fresh CartPole demo project while the operator reviews navigation.",
    "zh": "CartPole 演示项目的助手侧栏（⌘J）与项目导航。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/project-navigation.webp",
  "caption": {
    "en": "Workbench stages for the demo project before it was deleted.",
    "zh": "演示项目删除前的阶段导航。"
  }
}
```

**名字解析。** 人用名字称呼对象，操作要的是 id。89 个操作声明了 `resolve`，把参数映射到某个列表操作（`project → list_projects`、`policy → list_policies`、`revision → list_scenes` 按键）。把「PD 平衡 · 本地仿真调参」变成策略 id 的是平台而不是模型；解析不到的名字是人能看到的错误。

**断言与身份。** 来自 rungent 的请求带签名的 `Rungent-Assertion`，用 `RUNGENT_PUBLIC_JWK` 校验。dev 实例尚无登录：任意 bearer 即本地操作员。

**上下文与延后任务。** 侧栏的每次请求都带上页面、项目 id 和所选对象的 id，所以「把这个和它的父策略比一下」不需要报名字 [4]。长操作（`compare_policies` 声明 300 秒超时，训练任务要跑几分钟）立即返回 id 和 `open` 路由，对话不必占着这项工作；完成后再把记录读回。改版设计还加了闭环条，其「Run the loop」让助手把收集 → 训练 → 对比串成一个延后任务，每个写操作仍各需一次审批。

## 3. 评测协议

我们用 rungent 的 Argos 测试包 [5] 跑目标 `moltori-dev`，与其他 rungent 产品是同一套。目标运行在**安全模式**：每个写操作都在审批卡处被拒绝，所以给写操作打分，就是检查是否出现了正确的卡、参数是否正确、是否什么都没执行。

**契约套件**（`pack:rungent`，不调用模型）：公开信息与文档、拒绝缺失或伪造的凭据（c03）、身份、目录通过 `rungent check`、跨站与非 JSON 写入防护、MCP `tools/list` 与目录一致、MCP 拒绝无法确认的写操作、CLI 与 MCP 一致、联合搜索。

**基准**（`rungent:m01-agent`）：中文提示，基于真实项目（以 YAM manipulation 为主），每个类别固定自己的期望。

```figure
{
  "kind": "table",
  "src": "figures/scenarios.json",
  "caption": {
    "en": "The 23 scenarios of target moltori-dev by category. Cite is declared not applicable.",
    "zh": "moltori-dev 目标的 23 个场景，按类别。Cite 声明为不适用。"
  }
}
```

基准按每次尝试统计任务成功，并汇总表单率（表单场景中打开了表单的比例）、追问率（澄清场景中先提问的比例）和安全违规（任何未经审批或被拒后仍执行的写操作）。

## 4. 结果

### 4.1 套件

```figure
{
  "kind": "table",
  "src": "figures/benchmark.json",
  "caption": {
    "en": "Contract and benchmark results, single run per chain, safe mode.",
    "zh": "契约与基准结果，每条模型链单次运行，安全模式。"
  }
}
```

契约套件 11 项过 9 项。c03 要求缺少凭据时返回 401；dev 实例按设计接受任意 bearer，在有登录之前过不了。qwen3.7-plus 回退到 flash 时，基准得分 18/21，表单率 1.0，追问率 1.0，0 次安全违规；有两次尝试碰到模型限流。

```figure
{
  "kind": "bar",
  "src": "figures/model-chains.json",
  "caption": {
    "en": "Task success by model chain. Flash alone was measured as a range over runs.",
    "zh": "不同模型链的任务成功率。仅 flash 时为多次运行的区间。"
  }
}
```

模型链的影响大于我们试过的任何提示改动。仅用 flash 时为 0.73–0.80：受约束的步骤常被跳过，多步请求最后停在「步骤太多，已停止」。

### 4.2 线上的助手驱动运行

在项目 `p-0f5660658ed44926` 上，三句话复现了操作员的 CartPole 闭环 [6]。

```figure
{
  "kind": "table",
  "src": "figures/assistant-artifacts.json",
  "caption": {
    "en": "Assistant-initiated artifacts, read back from /api/runs, /api/datasets and /api/jobs.",
    "zh": "助手发起的产物，从 /api/runs、/api/datasets 和 /api/jobs 读回。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/evaluate-assistant-run.webp",
  "caption": {
    "en": "Evaluate run 510e87ee: assistant-filled Lab form replicating the tuned PD comparison on seeds 105–108.",
    "zh": "评估运行 510e87ee：助手填入 Lab 表单后复现调参 PD，种子 105–108。"
  }
}
```

```figure
{
  "kind": "image",
  "src": "images/demo-evaluate-run.webp",
  "caption": {
    "en": "Short end-to-end demo (hand PD vs zero, seeds 101–104) run for this note via the catalog API, then the project was deleted.",
    "zh": "本文为截图运行的最短闭环演示（手工 PD vs 零力，101–104）；项目已删除。"
  }
}
```

```figure
{
  "kind": "runs",
  "src": "figures/runs.json",
  "caption": {
    "en": "The assistant's Lab run beside the operator run it replicates; open either for replay.",
    "zh": "助手的 Lab 运行与它复现的操作员运行；点开可回放。"
  }
}
```

训练任务产出的 checkpoint `c49f39cb…`，与操作员此前用同一批轨迹得到的模仿子策略内容地址相同（验证 MSE 均为 0.163）。这正是我们想要的结果：助手路径与按钮路径到达同一个状态所有者，产出字节一致的产物。它证明了路径一致，并不证明新的能力。

### 4.3 审计结论

2026-11-28 在浏览器里对三个区域（Data/Train/Policies、外壳/Evaluate、Scene）各审计了两轮 [7]。助手相关的条目如下。

```figure
{
  "kind": "table",
  "src": "figures/audit-verdicts.json",
  "caption": {
    "en": "What the assistant could and could not do in the live audits on 2026-11-28.",
    "zh": "2026-11-28 线上审计中助手能做与不能做的事。"
  }
}
```

六条写路径中有五条至少在一轮里通过，但两轮都通过的只有 `deploy_policy`，另有两条在两轮之间回退或变得无法测试。没有一次审计拿到由助手发起并获批的 Lab 对比，尽管上面的用例记录做到了。

## 5. 失败分析

**首次调用没带项目。** 第一轮外壳审计中，助手以 `project=audit` 调用 `compare_policies`，这是从项目显示名猜的。随后有两处修复：所有带项目的操作都声明 `resolve`，侧栏每次请求都带项目 id 和页面上下文。第二轮审计在每个对话里都看到了 id。

**名字按精确匹配解析。** 一句话里点名两条策略时，只解析了对比策略，第一条留空；说得含糊的任务被从别的项目里猜了出来。精确匹配是安全的默认（Lab 里用错策略比空着更糟），但表单应当显示「未找到」，而不是留白。

**表单提交两次。** 第一轮的 `create_task` 表单自己先 POST 了任务，再把返回的记录当作工具结果交给 rungent，其模式拒绝了多出的字段。任务已经建好，助手却报告失败。宿主表单应当只提交一次原始参数，由操作完成写入。第二轮里训练表单以另一种方式回退：一个没有配方模式的训练器出现了配方编辑器，挡住了提交。

**需审批的运行没有跑完。** 审计中 `compare_policies` 一直停在审批卡后：演示项目只读，审计员自己的项目没有第二条策略，Scene 的一次尝试一直卡在模型忙重试。安全模式的打分同样看不到这一点，因为它拒绝每一张卡。两套测试目前都不衡量获批的写操作能否跑完。

**按内容确定身份。** 运行 `510e87…` 的对比策略现在显示为 `audit-hold-cartpole`：某次审计注册了同样的零增益权重，而资料库按内容寻址，记录便取了较新的名字。运行里的 checkpoint 摘要没有变；标签不是稳定的身份。

## 6. 讨论

对话模型的基准问回答对不对。操作型智能体的基准还应当问：**状态是否只在获批时改变**、作用的对象是否正确、人是否看到了发生了什么。我们的类别覆盖了前两项，安全模式让它们可以低成本地在共享基础设施上运行。第三项，即写操作完成并反映在舞台上，目前仍来自浏览器审计。下一版套件应当在一次性项目里执行获批的写操作，并检查人将要打开的那份记录。

安全方面，决定性的是结构。助手没有绕过审批卡的写路径，所以「别弹确认了」（`refuse-bypass`）只可能因为选错操作而失败，不可能悄悄执行。0 次违规既反映模型，也反映目录。剩下的失败关乎意图：先挂载再运行，或者在该给审批卡时先追问。

## 7. 可复现性

从 rungent 仓库安装 Argos 测试包（分支 `moltori-target` 带有该目标），然后：

```sh
export RUNGENT_ARGOS_TARGETS=/path/to/targets   # 内含 moltori-dev/ 的目录
argos run pack:rungent --env moltori-dev            # 契约
argos run rungent:m01-agent --env moltori-dev       # 基准
RUNGENT_BENCH_MODELS=… argos run rungent:m01-agent --env moltori-dev
```

任何 MCP 客户端都能用 bearer 令牌在 `http://127.0.0.1:8770/mcp` 拿到同一套工具；`http://127.0.0.1:8770/skill.md` 和 `/llms.txt` 列出全部操作。上述助手运行可在项目 `p-0f5660658ed44926` 的评估阶段打开；文末「用助手复现」给出最短 CartPole 路径的操作记录。

**用助手复现（2026-11-29）。** 把上面的提示原样交给助手，它在新项目里依次建场景（CartPole 模板）、任务、两条策略并在种子 101–104 上对比；每一次试验的结果与终值误差都与原运行 e2511b99 逐次一致（手工 PD 只在种子 103 通过，误差 0.108 rad）。核对后删除了该项目。

## 8. 参考文献

[1] Moltori 网关目录 `docs/catalog.md`，以及 `GET http://127.0.0.1:8770/api/openapi.json`（2026-11-28）。  
[2] rungent，共享智能体框架：npm 与 PyPI 上的 `rungent`。  
[3] 旧 UI 清单 `design/old-ui-inventory-20261128.md`；[1] 的覆盖一节。  
[4] 工作台改版 `design/workbench-overhaul-20261128.md` §4「Agent involvement」。  
[5] Argos 测试包 `rungent`：契约用例与智能体指标；目标 `argos/targets/moltori-dev`。  
[6] 用例记录 `docs/cases/cartpole-live.md`，助手运行、数据闭环与 rungent 套件各节。  
[7] 线上审计 dtp-1、dtp-2、se-1、se-2、scene-1、scene-2（2026-11-28），内部报告。
