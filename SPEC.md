# OpenFactory specification

**Version 1.** OpenFactory 是 AI 工厂的开放标准。这是它的第一座工厂——软件工厂：它必须有什么，以及如何判断。它固定住必须成立什么，而把怎么做留给每个团队。这一页写给在标准之上构建工具的人，或想知道一个判定究竟意味着什么的人。要设置一个项目，你只需要 [README](README.md)；想用平实语言了解九条，读 [STANDARD.md](STANDARD.md)。

MUST、MUST NOT、SHOULD 和 MAY 的用法同 [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119)。

- [1. Terms](#1-terms)
- [2. The rows](#2-the-rows)
- [3. Findings](#3-findings)
- [4. Verdicts](#4-verdicts)
- [5. Answers](#5-answers)
- [6. The report](#6-the-report)
- [7. Agent files](#7-agent-files)
- [8. What a checker must never do](#8-what-a-checker-must-never-do)
- [9. Conformance](#9-conformance)
- [10. Versions](#10-versions)

## 1. Terms

| 术语 | 含义 |
|---|---|
| **Project** | 一个文件夹及其中的内容，通常是一个 git 仓库 |
| **Agent** | 一个按平实语言指令来改代码的程序，比如 Claude Code 或 Codex |
| **Checker** | 一个拿本规范来检验项目的程序。`openfactory` 就是这样一个。 |
| **Station** | 四个工作阶段之一：`find`、`build`、`check`、`ship`，按此顺序 |
| **Row** | 一条要求，带一个固定的 `id` |
| **Finding** | 检查器注意到的一件事，带一个级别 |
| **Evidence** | 某条所依据的一个文件，以及（若有）一个行号 |
| **Answer** | 团队就某条仓库显示不出来的东西所说的话 |

## 2. The rows

一个检查器 MUST 判定这九条，并 MUST 按此顺序报告它们。团队自己的条目（见 5）排在它们之后。

| Station | Row | 项目 MUST 有 |
|---|---|---|
| `find` | `upkeep` | CI 里一个按计划启动 agent 的任务 |
| `find` | `tools` | 至少一个为 agent 连接的工具，且文件里没有检查器能认出的密钥 |
| `build` | `principles` | 为 product、design、security 各准备一页，或一个下面有文字的标题 |
| `build` | `instructions` | 一份项目所用每个 agent 都读的指令文件，且其中的 import、设置，以及 npm、pnpm、yarn、bun、make、just 命令都是真的 |
| `build` | `safety` | 至少一条在危险动作前拦下 agent 的规则，且没有任何 agent 会忽略的设置 |
| `build` | `fresh-copy` | 带远程的 git、Node 包的一个 lockfile，以及一个跑测试的 CI |
| `check` | `self-check` | 测试，以及一个写明 agent 如何看到自己改动有效的方法 |
| `check` | `second-review` | 由第二个 agent 审查，在 CI、指令、某 agent 的审查规则或团队的工厂中被要求，且工厂的工作流里没有绕过它的途径——除非 CI 审查每一次改动 |
| `ship` | `merge` | agent 在一个改动通过之前做什么，以及谁决定合并 |

[每条配一个失败的例子和一个通过的例子](docs/rows.md) 展示 `openfactory` 如何检验它们。

## 3. Findings

| 级别 | 标记 | 含义 | 对该条的影响 |
|---|---|---|---|
| `problem` | ✗ | 有东西在那儿，且是坏的 | 失败，无论团队作答什么 |
| `missing` | + | 有东西不在那儿 | 失败，除非团队作答 |
| `ask` | ? | 仓库显示不出来 | 询问，除非团队作答 |
| `warn` | ! | 值得看一眼 | 无 |
| `info` | i | 一条备注 | 无 |

一个级别为 `problem` 的发现 MUST 依据检查器读过的东西，且 SHOULD 点出文件和行号。当检查器不确定某物是否坏掉时，它 MUST 改用 `warn` 或 `ask`：**误报是检查器的缺陷，不是项目的。**

`missing` 意味着检查器没找到它。`openfactory` 会寻找特定的名称、标题和英文措辞，所以一样东西可能明明在、却仍被算作缺失。它的消息 MUST 说明它找了什么。

## 4. Verdicts

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/verdicts-dark.webp">
  <img src="assets/verdicts-light.webp" width="100%" alt="一条如何得到它的判定。规则在下面那个块里。">
</picture>

一条的判定是 `pass`、`fail`、`ask`、`skip` 之一。检查器 MUST 按此顺序、从该条的发现中得出它：

```text
if any finding is a problem              -> fail
else if none is missing or ask           -> pass
else if a valid answer exists            -> skip when it says "skip", otherwise pass
else if any finding is missing           -> fail
else                                     -> ask
```

一个依据作答的判定 MUST 带上该作答的文字和日期（`said`、`on`），并 MUST 被单独计数（`onWord`）。当每一条都是 `pass` 或 `skip` 时，一个项目**符合**标准。

## 5. Answers

团队在项目顶层文件夹的 `.openfactory.json` 里就某条作答
（[schema](schemas/answers.schema.json)）：

```json
{
  "answers": {
    "upkeep": { "yes": "Weekly flaky test task, in the owner's scheduled tasks", "on": "2026-12-24" },
    "tools": { "skip": "A library with nothing running, so no errors or data to see", "on": "2026-12-24" }
  }
}
```

- `yes` 说明那东西究竟在哪里。`skip` 说明它为何不值得在这里有。一个作答 MUST 恰好含其一，且 of at least 10 characters。
- 其他字段 MAY 存在，比如 `by`，且不起作用。
- `on` 是某人最后一次查看的日期，格式为 `YYYY-MM-DD`，且 MUST NOT 落在未来。检查器为时区留出一天。
- 一个作答有效 **180 days**。之后该条会询问或失败，直到有人再看一眼并改日期，或删掉这个作答。
- 对一个未知条目的作答、没有文字、或没有真实日期，本身就是一个 `problem`。
- 一个作答 MUST NOT 改动一条有 `problem` 的条目。

### The team's own rows

一个团队 MAY 在同一个文件的 `expects` 下要求高于标准的东西：用它的自有名称、一个 `station`、一个 `title`、一个 `why`、一个 `file`，以及 `says`（一段文字或一个列表）。当 Git 在项目里保留该文件、且它含有每一段文字时，这样的条目通过，其中任意连续的空格和换行算作一个空格。当它不含时是 `missing`，当文件读不出来时是 `ask`。一个违反这些规则、或带有其他字段的期望是一个 `problem`。检查器 MUST 表明该条及其文字属于团队，且 MAY 限制它们的数量和长度。

### The team's own factory

一个项目 MAY 在 `factory/` 或 `.factory/` 里描述它的团队：一个带 `"openfactory": 1` 的 `factory.json`，`roles/` 里每个角色一页，`workflows/` 里每类工作一页。[格式](docs/factory.md)。一个读取它的检查器 MUST 把一个破坏格式、或点名一个不存在的角色或步骤的页面，报告为 `instructions` 的一个 `problem`。一个步骤的事实是一整行。当某个工作流有一条通往终点的路径、而这条路径上没有任何“做审查的角色”读过某个“做修改的角色”产出的东西时，它 MUST 对 `second-review` 报告 `missing`。CI 里某个 agent 的审查覆盖所有路径。有哪些角色由团队决定，但当一个都不审查、CI 也不审查时，这对 `second-review` 同样是 `missing`。检查器 MUST 忽略一个没有那个标记的文件夹。

## 6. The report

`openfactory --json` 打印一个对象（[schema](schemas/report.schema.json)）：

| 字段 | 类型 | 含义 |
|---|---|---|
| `version` | number | 本规范的版本：`1` |
| `tool` | string | 检查器的版本 |
| `root` | string | 被读取的文件夹 |
| `facts` | object | 检查器关于项目查明的东西：语言、agent、指令、CI、测试、起点 |
| `rows` | array | 先九条，再团队自己的（带 `own`）：`station`、`id`、`title`、`state`、`evidence`，以及当团队就某件悬而未决的事作答时的 `said` 和 `on` |
| `findings` | array | `row`、`level`、`id`、`message`，以及（若有）`file` 和 `line` |
| `met` | number | 为 `pass` 或 `skip` 的条目数 |
| `onWord` | number | 依据作答且未失败的条目数 |
| `meets` | boolean | 每一条都满足，团队自己的也是 |

一个发现的 `id`（比如 `dead-command`）在一个版本内是稳定的。它的 `message` 是给人看的，随时可能改变，所以一个工具 SHOULD 读 `id`。

| 退出码 | 何时 |
|---|---|
| `0` | The audit ran. 审计跑完了。用 `check` 时：项目符合标准，或用 `--only-broken` 时没有 `problem` |
| `1` | With `check` only: 仅在 `check` 下：不符合 |
| `2` | The command itself was wrong |

在终端里，当某条失败时 `openfactory` 会提议打开一个编码 agent，`new`、`setup` 和 `fix` 总是如此。在那之后，退出码属于那个 agent。

## 7. Agent files

agent 读到的东西是数据，从不是代码。每个 agent 一个文件，`agents/<id>.md`：一页给人，以及一个检查器加载的 JSON 块（[schema](schemas/agent.schema.json)）。它说明哪些文件表明项目用了这个 agent、它的指令、规则、技能、钩子和工具在哪里、它在项目里会忽略哪些设置，以及什么算作一个停止点。

- 没有任何条目 MAY 依赖某个特定的 agent。一个用了某 agent 而这里没有对应文件的项目，只按 `AGENTS.md` 判定。
- 每个事实 MUST 来自该 agent 自己的当前文档或一个有记录的观察，并附上核实的日期。
- 当有人从全部三个起点都用它做过一次设置后，`tested` 记下该 agent 的版本。

## 8. What a checker must never do

人们运行一个检查器，是因为一个链接让他们这么做。所以它：

- MUST NOT 运行、导入或安装项目里的任何东西。它 MAY 启动 `git`，并把项目自己的 git 设置所点名的每个程序、钩子和远程都关掉。
- MUST NOT 打开网络连接。
- MUST NOT 写入项目。
- MUST NOT 读取项目之外的文件，也不通过链接读取。它 SHOULD 说明那里有个链接。
- MUST NOT 打印它认出的密钥——不在消息里、路径里或 JSON 里。
- MUST 从它打印的一切中去掉终端控制码。
- MUST 能在恶意输入下正常结束：无限的文件、极长的行、坏掉的 JSON、它无权打开的文件夹。

[`openfactory` 如何守住这些](docs/how-it-works.md#why-it-is-safe-to-run)，以及每条背后的测试。

## 9. Conformance

- **一个项目** 在一个合格的检查器说它符合标准时，即符合版本 1。这样声称的人 SHOULD 也说明有多少条依据团队的话，比如 "9 of 9 rows pass, 2 of them on the team's word"。
- **一个检查器** 当它判定九条（见 2）、按给定方式使用级别和判定（见 3、4）、尊重作答（见 5）、打印一个符合 schema 的报告（见 6）并守住 8 里的每条规则时，即符合版本 1。在某个条目内部，它 MAY 比 `openfactory` 找到更多或更少。

这一版本在“形式是一个文件所能显示的全部”之处只认形式：一个检查被点名了，而不是它好不好。检查器 MUST 在要紧处这么说明，而[设置](steps/setup.md#4-prove-it)通过在一份副本里把程序弄坏来覆盖其余部分。

## 10. Versions

- **本规范** 用整数。新增或移除一条、更严的测试、或报告里一个改动的字段，都需要一个新版本。一句更清楚的话不需要。
- **工具** 遵循[语义化版本](https://semver.org)。它在 `version` 里说明自己检验的是规范的哪个版本。
- 发现了一个漏洞，或一条对某个 agent 无法成立的规则？在提 pull request 之前先[开一个 issue](https://github.com/AgentlyLabs/openfactory/issues)。
