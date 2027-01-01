# The OpenFactory standard

Version 1。[软件工厂](factories/software)的标准，也是第一座 [AI 工厂](README.md#what-an-ai-factory-is)：在这样一个项目里，任何编码 agent 都能找到活、构建它、检查它并交付它，而人来决定什么要紧。

四个工位下面有九条。每条说明项目有什么，以及如何判断。一条在其测试通过时**通过**，在有东西缺失或坏掉时**失败**，在答案存在于仓库之外时（比如某人账号里的一个定时任务）被**询问**。一条只说必须成立什么，从不说怎么做，所以你的工具、你的流程和你自己的规则都叠在它之上。没有任何一条提到某个 agent：[每个 agent 一个文件](agents/) 说明那个 agent 具体怎么做。

`npx github:AgentlyLabs/openfactory` 测试的正是这几条。每一次通过，它都展示背后的文件，好让你自己判断证据。

## Find

### upkeep: Upkeep runs on a schedule and finds its own work
至少有一个任务按计划唤醒一个 agent 去找活：不稳定的测试、死代码、过时的文档、缓慢的检查。

**Test:** 一个按计划运行的 CI 任务启动一个 agent。在别处维护的计划会被询问。

### tools: The agent sees what the team sees
出问题时，agent 能读到错误、数据和讨论，而不只是代码。

**Test:** 仓库为 agent 连上至少一个工具，且文件里没有写出它能认出的任何密钥。在某个人的账号里连接的工具会被询问。

## Build

### principles: Product, design and security principles are in the repo
为谁而做、什么不做、该长什么样、该怎么表现、什么需要保护。这些 agent 猜不出来。

**Test:** 三个主题各有一页，或在指令里有一个对应标题。当某个主题不适用时，在它标题下写一行说明即可。一个空标题不算。

### instructions: The instructions are true, and give goals
一份每个 agent 都会读的 `AGENTS.md`。它装着代码显示不出来的东西：命令、坑、决策，以及想要的结果，而不是步骤。

**Test:** 文件存在，项目用到的每个 agent 都读它，而它点名的 import、设置，以及 npm、pnpm、yarn、bun、make、just 命令都是真的。它点名的其他命令，请你自己跑一遍。

### safety: Safe actions run without a click, risky ones stop
一个什么都要问的 agent，只会换来一个疲惫的“是”。

**Test:** 仓库写明什么必须停下——在 agent 自己的规则里，或在指令里一个类似 "Ask first" 的标题下——而且那里没有任何一个设置是 agent 会忽略的。一个自上次提交后已消失的设置文件或权限规则也会失败，直到有人把它提交上去。

### fresh-copy: A fresh copy installs and passes
这样合上笔记本也能在云上干活。

**Test:** 项目在 git 里且有远程，它的 Node 包已锁定，CI 从一份干净的检出运行测试。

## Check

### self-check: The agent can test its own work from end to end
最好是一条命令：跑测试、启动真东西、使用它，并守住那些绝不能出错的规定。

**Test:** 有测试，且指令里一个类似 "Check your work" 的标题，或一个叫 verify 的技能或命令，告诉 agent 如何运行项目、如何看到某个改动有效。审计看不出那个检查是否真的用到了程序，并会这么说明。

### second-review: A second agent reviews every change
写下它的那个，是它最差的评判者。

**Test:** CI、指令、某个 agent 的审查规则，或项目的[工厂](docs/factory.md)要求由第二个 agent 审查，且那座工厂里没有任何工作流能绕过它——除非 CI 里有一个 agent 审查每一次改动。在别处开启的审查可以代为作答。

## Ship

### merge: An agent follows a change to the end, and people's rules decide the merge
agent 处理失败的检查和评论。谁可以合并什么，是写下来的。

**Test:** 指令说明 agent 在一个改动通过之前要做些什么，而仓库说明谁决定合并。

## Answering for what the repo can't show

一条被询问的、因正当理由缺失的、或在别处完成的，都在 `.openfactory.json` 里作答。报告会把它显示成由团队给出的作答，附上日期，与审计自己发现的分开。它有效 180 天：之后得有人再看一眼。

```json
{
  "answers": {
    "upkeep": { "yes": "Weekly flaky test task, in the owner's scheduled tasks", "on": "2026-12-24" },
    "tools": { "skip": "A library with nothing running, so no errors or data to see", "on": "2026-12-24" }
  }
}
```

只写下某人当天确实看过的东西。如果答案是“部分”，就把那条留着不答。坏掉的东西仍然是坏掉的：一个作答藏不住它。

## Expecting more than the standard

一个团队可以用自己的规则来要求它自己。每条都变成检查里的一条：文件必须存在，且必须含有那些字。

```json
{
  "expects": {
    "claimed-first": {
      "station": "build", "title": "Work is claimed before it is edited", "why": "Two agents change the same file.",
      "file": ".claude/settings.json", "says": "edit-guard.mjs"
    }
  }
}
```

`says` 可以省略，也可以是一个列表。它表明这条规则仍然被写下来或接了线，而不是每个人都遵守它：那是你 `watch` 里自己的指标该管的事。

## Not scored

其中一些是习惯，任何文件都证明不了：让一个主导 agent 跑一个大活、给出带数字的目标、在你迷失时要求解释、要求比你认为它能做的更多。设置以一个实践这些的首个任务收尾。

## Where it comes from

这些想法来自 [Boris Cherny](https://x.com/bcherny/status/2135821781680509089)，出自他关于如何用 Claude Code 构建的十二条心得。把它们翻译到任意 agent、任意模型是我们的工作。这是非官方的：他和 Anthropic 都没有撰写、审阅或认可它。
