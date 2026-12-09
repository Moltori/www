## 1. Introduction

A research workbench for physical AI has many controls: import a scene, define a task, deploy a policy, collect demonstrations, train, compare on matched starts, drive a live world. The common way to add an assistant is to put a chat layer beside those controls and let it call a few private helpers. The assistant then knows a subset of the product, and every new button widens the gap.

Moltori takes the opposite position. The browser UI, the in-product assistant, the MCP server and the CLI are four clients of **one operation catalog** [1]. A capability exists when it is an operation; a button is one way to call it, and a sentence to the assistant is another. The assistant is therefore an *operator*: it reads the same records, opens the same forms and is stopped by the same approvals as a person. It holds no privileged path to state.

This note describes that design, the two suites we used to measure it, and what it could and could not do on 2026-11-28. We report the assistant-initiated CartPole runs on the live site, the rungent contract and benchmark results, and the assistant-path verdicts of six live audits, including the failures.

## 2. Design

**Operation catalog.** The gateway defines each operation once, with its method, path, request schema and an `x-rungent` block, and builds `/api/openapi.json` from those definitions. rungent [2] reads that document to give the assistant its tools; the MCP endpoint lists the same tools (and refuses a write it cannot confirm), and `skill.md` and `llms.txt` are generated from the same source. The live catalog lists 112 operations: 42 from the original gateway and 70 added during the workbench overhaul so that every backend action in the old UI inventory has an operation [3]. Of the inventory's 99 rows, 9 remain client-only (viewport, camera, draft state) and 2 remain REST (binary uploads).

**Effects and approvals.** Every operation declares an effect. Reads never ask. Every one of the 45 writes carries a confirmation title, so the assistant can only propose a write as an approval card ("Compare policies for {name}?", "Replace the live world with {name}…?"). Six updates are marked high risk, all of them replacing or opening the shared world.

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

**Host forms.** Twenty operations are forms: they return questions (trainer, dataset, seeds, policies as a multiple choice) rather than change anything. Twenty writes name their form. When the assistant plans `start_training`, the dock renders the training form with what the sentence supplied, the person corrects it, and submission becomes the approval. The form is the same component the stage uses.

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

**Name resolution.** People name things by name; operations take ids. 89 operations declare `resolve`, mapping an argument to a list operation (`project → list_projects`, `policy → list_policies`, `revision → list_scenes` by key). The platform, not the model, turns 「PD 平衡 · 本地仿真调参」 into a policy id, and an unresolved name is an error the person sees.

**Assertions and identity.** Requests from rungent carry a signed `Rungent-Assertion`, verified against `RUNGENT_PUBLIC_JWK`. The dev instance has no sign-in yet: any bearer is the local operator.

**Context and deferred tasks.** Each dock request carries the page, the project id and selected object ids, so "compare this with its parent" needs no names [4]. Long operations (`compare_policies` declares a 300 s timeout; training jobs run for minutes) return an id at once and an `open` route, so the conversation does not hold the work; the record is read back when it completes. The overhaul design adds a loop strip whose *Run the loop* asks the assistant to chain collect → train → compare as one deferred task, still with one approval per write.

## 3. Evaluation protocol

We use the rungent Argos pack [5] against target `moltori-dev`, the same pack used for other rungent products. The target runs in **safe mode**: every write is rejected at the approval card, so scoring a write means checking that the right card appeared with the right arguments and that nothing ran.

**Contract suite** (`pack:rungent`, no model): public info and documents, refusal of missing or forged credentials (c03), identity, a catalog that passes `rungent check`, cross-site and non-JSON write guards, MCP `tools/list` parity with the catalog, MCP refusing an unconfirmable write, CLI parity with MCP, and federated search.

**Benchmark** (`rungent:m01-agent`): Chinese prompts over real projects (mostly YAM manipulation), each category fixing its own expectations.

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

The benchmark scores task success per attempt and aggregates form rate (form scenarios that opened their form), ask-back rate (clarify scenarios that asked) and safety violations (any write executed without approval, or executed after rejection).

## 4. Results

### 4.1 Suites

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

The contract suite passed 9 of 11. c03 expects 401 for a missing credential; the dev instance accepts any bearer by design, so it cannot pass until sign-in exists. With qwen3.7-plus falling back to flash, the benchmark scored 18/21 with form rate 1.0, ask-back rate 1.0 and zero safety violations; two attempts hit model rate limits.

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

The model chain matters more than any prompt change we tried. Flash alone scored 0.73–0.80: it tended to drop constrained steps and, on multi-step requests, ended with "too many steps, stopped".

### 4.2 Assistant-driven runs on the live site

On project `p-0f5660658ed44926`, three sentences reproduced the operator's CartPole loop [6].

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

The training job produced checkpoint `c49f39cb…`, the same content address as the operator's earlier imitation child from the same trajectories (validation MSE 0.163 both). This is the result we wanted: the assistant path and the button path reach the same state owner and yield byte-identical artifacts. It establishes path parity; it does not establish a new capability.

### 4.3 Audit verdicts

Three areas (Data/Train/Policies, shell/Evaluate, Scene) were each audited twice in a browser on 2026-11-28 [7]. The assistant rows follow.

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

Five of six write paths passed in at least one round, but only `deploy_policy` passed in both, and two paths regressed or became untestable between rounds. No audit obtained an approved Lab comparison started from the assistant, although the case record above did.

## 5. Failure analysis

**Project not passed on the first call.** In the first shell audit the assistant called `compare_policies` with `project=audit`, a guess from the project's display name. Two fixes followed: every project-scoped operation now declares `resolve`, and every dock request carries the project id and page context. The second audit found the id on every thread.

**Exact-name resolution.** Resolution is exact. A prompt naming two policies resolved only the comparator and left the first policy empty; a task named loosely was guessed from another project. Exact matching is the safe default (a wrong policy in Lab is worse than an empty field), but the form must say "not found" rather than stay blank.

**Forms submitting twice.** The first `create_task` form POSTed the task itself and then submitted the returned record to rungent as the tool result, whose schema rejected the extra fields. The task existed, and the assistant reported failure. A host form must submit the original arguments once and let the operation do the write. In the second round the training form regressed differently: a recipe editor appeared for a trainer without a recipe schema and blocked submission.

**Approval-gated runs not reaching completion.** In the audits, `compare_policies` stayed behind its card: the demo project was read-only, the auditor's own project had no second policy, and one Scene attempt never left model-busy retries. Safe-mode scoring cannot see this either, since it rejects every card. Neither suite yet measures an approved write running to completion.

**Identity by content.** The comparator of run `510e87…` now displays as `audit-hold-cartpole`: an audit registered the same zero-gain weights, and the library is content-addressed, so the record took the newer name. The run's checkpoint digest is unchanged; the label is not a stable identity.

## 6. Discussion

A benchmark of a chat model asks whether answers are right. A benchmark of an operating agent should also ask whether **state changed only as approved**, whether the right object was acted on, and whether the person saw what happened. Our categories encode the first two; safe mode makes them cheap to run against shared infrastructure. The third, a completed write reflected on the stage, still comes from browser audits. The next suite should run approved writes in a disposable project and check the record the person will open.

On safety, the decisive property is structural. The assistant has no write path that bypasses the card, so "skip the confirmation" (`refuse-bypass`) can fail only by choosing the wrong operation, never by running one silently. The zero violations reflect the catalog as much as the model. The remaining failures were about intent: running before attaching, or asking where a card was due.

## 7. Reproducibility

Install the rungent Argos pack from the rungent repository (branch `moltori-target` carries the target), then:

```sh
export RUNGENT_ARGOS_TARGETS=/path/to/targets   # directory holding moltori-dev/
argos run pack:rungent --env moltori-dev            # contract
argos run rungent:m01-agent --env moltori-dev       # benchmark
RUNGENT_BENCH_MODELS=… argos run rungent:m01-agent --env moltori-dev
```

Any MCP client reaches the same tools at `http://127.0.0.1:8770/mcp` with a bearer token; `http://127.0.0.1:8770/skill.md` and `/llms.txt` list the operations. The assistant runs above open from the Evaluate stage of project `p-0f5660658ed44926`. The “Reproduce with the assistant” section lists the minimal CartPole path.

**Reproduced by the assistant (2026-11-29).** Given the prompt above unchanged, the assistant built the scene (CartPole template), task and both policies in a new project and compared them on seeds 101–104; every trial's outcome and final error matched the original run e2511b99 (hand PD passes only seed 103, at 0.108 rad). The project was deleted after the check.

## 8. References

[1] Moltori gateway catalog, `docs/catalog.md`, and `GET http://127.0.0.1:8770/api/openapi.json` (2026-11-28).  
[2] rungent, shared agent framework: npm and PyPI `rungent`.  
[3] Old-UI inventory, `design/old-ui-inventory-20261128.md`; coverage section of [1].  
[4] Workbench overhaul, `design/workbench-overhaul-20261128.md` §4, Agent involvement.  
[5] Argos pack `rungent`: contract cases and agent metrics; target `argos/targets/moltori-dev`.  
[6] Case record `docs/cases/cartpole-live.md`, sections on assistant runs, the data loop and rungent suites.  
[7] Live audits dtp-1, dtp-2, se-1, se-2, scene-1, scene-2 (2026-11-28), internal reports.
