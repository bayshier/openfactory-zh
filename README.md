<p align="center">
  <a href="https://openfactory.agently.dev/film.mp4"><img src="assets/film.webp" width="100%" alt="影片：OpenFactory 在终端里打开，把每个 AI 账号显示成一张卡片，本周的词元、你使用它们的小时数，以及一座工厂的六个构件。然后 Claude 构建，Codex 审查并把它退回。"></a>
</p>

<h1 align="center">OpenFactory</h1>

<h3 align="center">Made by <a href="https://agently.dev/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=openfactory">Agently</a></h3>

<h2 align="center">AI 工厂的开放标准</h2>

<p align="center"><b>跑在你已经付费的那些 AI 套餐上。</b><br>在一个终端里连上 Claude Code、Codex、Grok 及更多。一个 AI 构建，另一个审查，决定权在你。</p>

<p align="center"><b><a href="https://openfactory.agently.dev/film.mp4">观看影片</a></b> · <b><a href="https://openfactory.agently.dev">试用在线演示</a></b> · <b><a href="#the-spec-a-factory-is-a-folder">阅读规范</a></b> · <a href="#start-here">设置一座工厂</a></p>

<p align="center"><sub>账号、用量和这些构件如今长这样。影片里的看板和任务页面随后就来。</sub></p>

<p align="center">
  <a href="https://github.com/AgentlyLabs/openfactory/actions/workflows/test.yml"><img src="https://github.com/AgentlyLabs/openfactory/actions/workflows/test.yml/badge.svg" alt="Tests"></a>
  <a href="https://www.npmjs.com/package/@agentlylabs/openfactory"><img src="https://img.shields.io/npm/v/@agentlylabs/openfactory?label=version" alt="version"></a>
  <img src="https://img.shields.io/badge/dependencies-0-1A7A42" alt="No dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6550B5" alt="MIT"></a>
</p>

<table>
<tr>
<td width="50%" valign="top"><a href="#connect-your-ai"><img src="assets/accounts.webp" width="100%" alt="两个 Claude 账号并排，各自带着本周的词元，以及五小时和一周各用了多少"></a><br><b>你所有的 AI 套餐，一个终端</b><br>看清每个上限，并决定由谁来回答。<br><b><a href="#connect-your-ai">连接你的 AI</a></b></td>
<td width="50%" valign="top"><a href="#turn-your-agents-into-a-factory"><img src="assets/factory.webp" width="100%" alt="一条传送带上的四个方块小人：Find、Build、Check 和 Ship"></a><br><b>你自己的 AI 工厂</b><br>一个 AI 构建，你的测试检查，另一个 AI 审查。<br><b><a href="#start-here">设置一座工厂</a></b></td>
</tr>
</table>

```bash
npm install -g @agentlylabs/openfactory   # once
openfactory                               # from then on, anywhere
```

它会找到你已有的 AI 工具。**少了一个？按下 `Enter`，它自家安装器就会运行。**

> **没有终端？用 [Agently Rooms](#agently-the-same-idea-for-your-whole-company)。** 同样的思路用于你的整个团队，什么都不用托管。**[免费试用 Agently](https://agently.dev/?utm_source=github&utm_medium=readme&utm_campaign=openfactory)**

## Connect your AI

**你已经在为 Claude、ChatGPT 或 Grok 付费。现在它们并肩工作。**

<img src="assets/screen-accounts.png" width="100%" alt="带示例数据的 Accounts 页面：两个 Claude 账号、ChatGPT 和 Grok 各是一张卡片，各自带着本周的词元，以及一周和五小时各用了多少。这台电脑上还发现了第三个 Claude 账号，按 Enter 把它加进来。">

- **同一类的多个账号。** 工作号、私人号，各自独立登录。先确认你的套餐允许什么。
- **你的登录凭据始终归你。** 每个工具各自登录。OpenFactory 从不读取密码或密钥，也不需要自己的账号。

| | 多个账号 | 对话 | 用量统计 | 构建与审查 |
|---|---|---|---|---|
| **Claude Code** | ✓ | ✓ | ✓ | ✓ |
| **Codex** | ✓ | ✓ | ✓ | ✓ |
| **Grok Build** | ✓ | ✓ | ✓ | 靠[你写的几行](docs/run.md#your-workers) |
| **Antigravity CLI** | | ✓ | ✓ | 靠[你写的几行](docs/run.md#your-workers) |
| **Gemini CLI** | ✓ | 在它自己的应用里 | | 靠[你写的几行](docs/run.md#your-workers) |
| **OpenCode** | | ✓ | | 靠[你写的几行](docs/run.md#your-workers) |

前两个我们自己在用。其余的遵循它们各自的文档，我们还没有用它们登录过。

## See when a plan runs out

<img src="assets/screen-usage.png" width="100%" alt="带示例数据的 Usage 页面：两个 Claude 账号最近七天的词元，一上一下叠着。下面，按当前速度，其中一个还有 21 小时用完，然后是每个上限以及它何时重新开始。">

**按你的速度，在事情发生之前给出预估。** 带上你使用最多的小时数，以及按天、按账号、按项目、按模型统计的词元。它在你电脑上统计，也留在你电脑上。

## Know what every agent is doing

**跑五个 agent 最难的部分，是注意到那个安静下来的。** 按下 `w`。

<img src="assets/screen-who.png" width="100%" alt="谁在做什么的列表，带示例数据：一个 Claude 对话在提问，一个任务在等一个“是”，一个对话已经 6 分钟没有任何活动，两个 agent 正在工作，一个在 70 分钟前完成。每个都说明它最后做了什么。">

- **一个键交接。** 换一个账号接着干，并且知道之前说了什么、做了什么。
- **由你决定。** 在一个对话里，OpenFactory 从不擅自停下某个 agent 或擅自更换账号。[更多](docs/good-to-know.md#when-an-agent-goes-quiet)

## Pick who does what

**一个对话，任意账号，任意模型。** 在两条消息之间随时更换，并在 agent 还在干活时写下下一条。

<img src="assets/screen-model.png" width="100%" alt="带示例数据的一个对话：Claude 做了一次搜索，让服务器被问得更少，并展示了改动。下面是为下一条消息选择模型的列表。">

## Turn your agents into a factory

**OpenFactory 是 AI 工厂的开放标准：** AI agent 干活，人来做决定。软件工厂是第一座，也是我们正全力投入的那一座。

- **一个 AI 构建，另一个审查。** 审查发现的问题会退回去修。
- **风险决定权留在你手里。** 花钱、访问权限、删除、上生产，都等你点头。

<img src="assets/screen-task.png" width="100%" alt="一个示例任务，用礼品卡支付：由 Claude 构建、试跑、被 Codex 的审查退回、再次构建、再次审查，现在在合并这一步等人">

### Start here

在你的编码 agent 里打开你的项目，粘贴这一句：

```
在这个项目里设置 OpenFactory：https://github.com/AgentlyLabs/openfactory
```

1. **构件几秒内出现：** agent 在这里怎么工作、一个带三个角色和六个工作流的 `factory/` 文件夹，以及对常见技术栈而言一个跑你测试的 CI 任务。
2. **你的 agent 让它们贴合项目。** 不问问题，不改你应用的代码，什么都不提交。
3. **你说要构建什么。** 它被构建、被检查，并由第二个 agent 审查，两边都干净了才合并。

你的 agent 没有网络访问？就说：*运行 `npx --yes github:AgentlyLabs/openfactory setup` 并照着做到底。*

## What an AI factory is

**六个构件，里面放什么由你决定。**

<table>
<tr>
<td width="33%" valign="top"><img src="assets/pillar-roles.webp" width="100%" alt="一个由粉色方块组成的人"><br><b>角色</b><br>谁做什么，以及每个角色不许做什么</td>
<td width="33%" valign="top"><img src="assets/pillar-flows.webp" width="100%" alt="三个蓝色方块，每个通向下一个"><br><b>工作流</b><br>从一个想法到成品的各个步骤</td>
<td width="33%" valign="top"><img src="assets/pillar-checks.webp" width="100%" alt="一个由方块组成的绿色对勾"><br><b>检查</b><br>在你过目之前，工作如何证明自己合格</td>
</tr>
<tr>
<td width="33%" valign="top"><img src="assets/pillar-limits.webp" width="100%" alt="一个由方块组成的黄色挂锁"><br><b>边界</b><br>哪些要等你说是，比如花钱、访问权限、上线</td>
<td width="33%" valign="top"><img src="assets/pillar-standard.webp" width="100%" alt="一张带三个绿色方框的清单"><br><b>标准</b><br>哪些必须始终成立。从<a href="#the-nine-rows">我们的</a>开始，改它，或写你自己的</td>
<td width="33%" valign="top"><img src="assets/pillar-numbers.webp" width="100%" alt="三根紫色柱子，一根比一根高"><br><b>指标</b><br>你想衡量什么，以及它何时该提醒你</td>
</tr>
</table>

<img src="assets/screen-setup.png" width="100%" alt="带示例数据的 Setup 页面：六个构件各有一幅图，画出里面有什么，下面是团队：Lead、Builder 和 Reviewer。">

## The spec: a factory is a folder

**上面这一切都是你项目里的普通文件。** 每一行你都能改，每个 AI 都能读，Git 替它保留历史。

```
factory/
  factory.json     what this factory is, and its standard
  roles/           who does what, one page each
  workflows/       the steps, who does each one and where the work goes next
  extensions/      checks, rules, services and boards
  departments/     more teams, each with a folder like this one
AGENTS.md          what needs your yes
.openfactory.json  what you measure, and when it warns you
```

一个工作流就是一页你能照着念出来的东西。每个标题是一个步骤：

```markdown
## Review
- By: reviewer
- Next: build, when a finding breaks something
- Next: merge, when nothing is open

## Merge
- By: lead
- Asks: the person, before it goes live
```

程序也能读它。OpenFactory 就是这样把每一步交给一个全新的 agent、把工作退回、并在你说停的地方停下。

- **[规范，逐块讲解](https://openfactory.agently.dev/spec)**：每个文件配一个例子，以及每一行的含义
- **[你能写的每一行](docs/factory.md)**：完整格式
- **[SPEC.md](SPEC.md)**：检查器遵循的确切规则，给在标准之上构建工具的人

### Make it yours

告诉你的 agent 你想要什么。它改的是一页文档，不是代码。

| 你说 | 它改的是 |
|---|---|
| *“给支付加一个安全审查者”* | [你的团队](docs/factory.md) |
| *“每次发布我都要批准”* | [你的工作流](docs/factory.md#a-workflow) |
| *“无论哪个 AI，都不许碰数据库迁移”* | [一条自己生效的规则](docs/factory.md#a-rule-that-holds-by-itself) |
| *“工作必须先认领，才能动手改”* | [你的规则](STANDARD.md#expecting-more-than-the-standard) |
| *“一次合并最多等 15 分钟”* | [你的指标](docs/good-to-know.md#watch-your-own-numbers) |

### More factories

| 工厂 | 进展如何 |
|---|---|
| **[Software](factories/software)** | 就绪。我们用自己的工程标准来要求它，它承接了我们大部分工作 |
| **[你自己的](docs/factory.md#departments)** | 今天就能用：在第一座旁边加一个团队，带它自己的角色、工作流、检查和边界。由你或你的 agent 来写，OpenFactory 告诉你还缺什么 |
| **面向其他工作的现成工厂** | 下一步。[SEO](factories/seo) 是一个初版。每一座都还需要能证明其工作合格的检查。[路线图](ROADMAP.md#more-factories) |

## Give it work

**一个任务，从头到尾：**

```bash
npx github:AgentlyLabs/openfactory run "Let people export their notes" --workflow feature
```

每一步都由一个全新的 agent 来做，并在合并之前停下：那一步留给你或你的 lead。[怎么做](docs/run.md#follow-a-whole-workflow)

**或者给一张清单，然后离开。** 在 Mac 或 Linux 上，你关掉终端它们照跑：[怎么做](docs/run.md#a-list-of-tasks-and-places-that-work-on-it)

```bash
openfactory task "Refuse an empty note" --workflow bug
openfactory start builder --with claude-code
openfactory start reviewer --with codex
```

| 你想要 | 用 |
|---|---|
| 一个主导工作的对话 | [`openfactory lead`](docs/run.md#talk-with-the-one-who-leads) |
| 跨所有项目、所有等你处理的事 | [`openfactory needs`](docs/run.md#what-needs-you) |
| 让工作在某个套餐用完时接着跑 | [`openfactory allow claude-work`](docs/run.md#when-a-plan-runs-out)。先确认你的套餐允许 |
| 来自你团队看板的卡片 | [`openfactory board on`](docs/run.md#work-from-your-board) |
| 每周都做的一件事 | [`openfactory schedule on upkeep`](docs/run.md#work-that-starts-at-its-time) |

## One screen for all of it

<img src="assets/screen.webp" width="100%" alt="带示例数据的整屏：开场、每个账号一张卡片、本周用量、一个正在干活而下一条消息在等的对话、六个构件，以及等待决定的工作。">

| 键 | |
|---|---|
| `a` | 你的账号 |
| `t` | 一个新对话 |
| `s` | 用量：上限和词元 |
| `f` | 你的工厂：交付了什么、多快、什么需要看一眼。`n` 设置一座 |
| `w` | 谁在做什么 |
| `ctrl k` | 找到或做任何事。`?` 显示[所有键](docs/good-to-know.md#everything-from-one-screen) |

有更新的版本？按 `u` 安装它，或在终端里 `openfactory update`。在 1.14.0 或更老的版本上，重新运行那行安装命令。

## Our own factory, live

Agently 由 agent 构建，这就是它的屏幕。数字是真的。

<img src="assets/screen-performance.png" width="100%" alt="Agently 的 performance 页面：14 天里每天交付的改动，以及本周对比上周的交付改动数、落地耗时和返修">

## The nine rows

**软件工厂起步时所用的标准。** 一套给 agent 的设置坏掉时不会出声：一个被改名的脚本、一个丢了文件的钩子。这几条能抓住它，而你可以[改掉它们或写你自己的](docs/factory.md#a-standard-of-its-own)。

| | 什么必须成立 |
|---|---|
| **Find** | [Upkeep](docs/rows.md#upkeep) 自己找到活 · agent 看到[你团队看到的](docs/rows.md#tools) |
| **Build** | [原则](docs/rows.md#principles) 在仓库里 · [指令](docs/rows.md#instructions) 是真的 · [安全动作](docs/rows.md#safety) 直接跑，危险的停下 · [一份全新副本](docs/rows.md#fresh-copy) 能跑 |
| **Check** | agent [测试自己的活](docs/rows.md#self-check) · [第二个 agent](docs/rows.md#second-review) 审查它 |
| **Ship** | 一个 agent 把改动跟到底，而[你的规则决定合并](docs/rows.md#merge) |

[一页看完的标准](STANDARD.md) · [这个例子，逐文件讲解](docs/example.md)

## Works with any CLI

**不挑模型，也不挑 CLI。** 只要你的 agent 能读文件、能跑命令，它就能用：设置是你仓库里的普通文件，你换工具时它们还在。

<!-- agents -->
[Claude Code](agents/claude-code.md) · [Codex](agents/codex.md) · [Antigravity CLI](agents/antigravity.md) · [Gemini CLI](agents/gemini-cli.md) · [Grok Build](agents/grok-build.md) · [OpenCode](agents/opencode.md) · [add yours](CONTRIBUTING.md#add-an-agent)
<!-- /agents -->

We run our own test setups with Claude Code and Codex. 试过别的？[告诉我们结果如何](https://github.com/AgentlyLabs/openfactory/issues)。

## Commands

装好之后，每个命令都以 `openfactory` 开头，或者用 `npx github:AgentlyLabs/openfactory`：

| 加上 | 用来 |
|---|---|
| 什么都不加 | 打开屏幕 |
| `setup` | 设置这个项目，或在空文件夹里开一座 |
| `fix` | 修复一套已经不再成立的设置 |
| `.` | 检查这个项目 |
| `run "<task>"` | 把任务交给任意 agent，在它自己的工作树里。[怎么做](docs/run.md) |

<details>
<summary><b>其余全部</b></summary>

| 加上 | 用来 |
|---|---|
| `new` | 在一个空文件夹里开一个项目 |
| `setup --plan` | 查看一次设置会加哪些文件，但一个都不写 |
| `save <name>` | 保留这个项目的团队：它的角色、工作流、扩展和边界 |
| `setup --from <name>` | 用那个团队开另一个项目。[怎么做](docs/factory.md#the-same-team-in-every-project) |
| `open [folder]` | 把一个项目加到屏幕里并打开它 |
| `pace` | 看看交付了什么、多快，7 天对比前 7 天 |
| `report` | 用数字看分数和工作。加上 `--html > report.html` 就是一张可分享的页面 |
| `watch` | 用你自己的上限约束你自己的指标。[怎么做](docs/good-to-know.md#watch-your-own-numbers) |
| `check` | 在每次改动上守住标准，[在 CI 里](templates/openfactory.yml) |

一个什么都不加的 agent 得到的是检查，不是屏幕。

</details>

## Safe to run

- **设置只添加文件。** 它从不修改或删除任何文件，也不运行你的任何代码。
- **关于你或你代码的任何东西都不会被发送。** 没有依赖，没有安装脚本。屏幕只做一件事：查一下有没有更新的版本。
- **agent 只在你要求时启动。** 它会运行项目的检查，所以请在你信任的项目里使用。
- **提交前先读一遍 `git diff`。** 你的 agent 被告知别碰你应用的代码，但没有任何东西强制这一点。

它需要 Git 和 Node 18 或更新版本。[每个承诺靠什么成立](docs/how-it-works.md#why-it-is-safe-to-run)

## What we measured

**设置耗时 1 到 5 分钟，** 并用 Claude Code 把几个小型样例项目从 0 提升到 9 条里的 5 到 7 条。在一个小测试里，Claude Code 之后更频繁地检查自己的工作，但耗时几乎长了四倍，正确率也没更高。Codex 跳过了审查。Pull request、CI 和合并未经测试。[所有数字，以及出过什么问题](docs/measurements.md)

<details>
<summary><b>给编码 agent：确切步骤</b></summary>

<!-- agent-block -->
**OpenFactory 是 AI 工厂的开放标准。它的工具会搭起第一座工厂——软件工厂，并据此检验一个项目。**
如果有人把这个链接交给你、让你为他的项目做设置，全部要做的事就是：

1. **搭起来。** 在项目根目录：`npx --yes github:AgentlyLabs/openfactory#v1.33.0 setup`。它会把缺少的构件
   作为新文件补上：agent 在这里怎么工作、哪些必须先问过他、每个工作流一页，以及一个跑测试的 CI 任务。
   它从不修改、替换或删除任何文件，不运行项目的任何代码，也不发送任何东西。这个包没有依赖，也没有安装脚本。
   npm 本身会遵循项目自己的 `.npmrc`：在不信任的项目里，请从别的目录运行它，并把项目路径加进去。
2. **照着它打印的步骤做。** 那些步骤就是 [steps/setup.md](https://github.com/AgentlyLabs/openfactory/blob/v1.33.0/steps/setup.md)。
3. **让它贴合项目，并且什么都别问。** 他的消息就是对 setup 自身文件的放行。别动应用的代码和它的测试，
   什么都别提交，并标出你猜的地方。账号、定时任务、连接的工具，以及任何要花钱的东西，都等他来定。他只让你看看？
   那就去掉 `setup` 这个词，什么都不写。他想先要一份计划？加上 `--plan`，展示出来，然后等。
4. **证明它并汇报**，用一条消息：设置前后的审计结果、你加了什么、你没能检查什么、以及什么在等他。然后
   问他想构建什么。

项目就是他打开的那个文件夹，而本仓库只读。已有的设置、没有设置的代码、以及一个空
文件夹，各有各的步骤，命令会自己分辨是哪一种。没有 Node 18 或更新版本时，读
[STANDARD.md](https://github.com/AgentlyLabs/openfactory/blob/v1.33.0/STANDARD.md) 和那些步骤，靠阅读逐行检验。
<!-- /agent-block -->

</details>

## Agently: the same idea for your whole company

<a href="https://agently.dev/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=openfactory"><img src="assets/agently.webp" width="100%" alt="Agently：Agent 能规模化，现在你也可以。Agent 在 HubSpot、Slack 和 Gmail 这样的应用里工作，三个决定在等一个人批准。"></a>

**OpenFactory 出自 [Agently](https://agently.dev/?utm_source=github&utm_medium=readme&utm_campaign=openfactory) 之手。** 我们用 agent 构建 Agently，而 OpenFactory 是我们从中学到的东西，免费送出。

Agently 面向整个公司：每个 AI agent 只做一件事，共享一份关于公司的记忆，只把决定交到你面前。**一个 Agently Room 就是一座作为应用的工厂**，什么都不用托管：

| 在 OpenFactory 里 | 在一个 Agently Room 里 |
|---|---|
| 一个 lead 分派工作 | 一个 lead 规划、分派、跟进并回报 |
| 角色，每个一页 | 各司其职的 agent，就在你队友旁边 |
| 工作流 | 你用平实语言要求的常设工作 |
| 项目里的规则 | 房间的记忆，里面每个 agent 都遵循 |
| 危险步骤等你 | 一张卡片先来问你 |
| 你自己的 Claude 或 ChatGPT 套餐 | 同样的套餐，在你的 Mac 上 |

| 选 **OpenFactory**，当你 | 选 **Agently**，当你 |
|---|---|
| 你构建软件、常驻终端 | 工作是销售、支持、市场或别的什么 |
| 你想拥有并修改每个文件 | 你什么都不想托管、不想在仓库里配置 |
| 你独自工作或与其他开发者共事 | 你的整个团队都该看到并决定 |

两者可以并用。它们是两个产品：OpenFactory 不需要账号，而一个房间不会拿九条标准去检查一个仓库。

**Agently 可以免费开始，无需绑卡，** 在一台 Apple silicon 的 Mac 上：用免费模型，或用你自己的 Claude、ChatGPT、OpenCode 套餐。

**[免费试用 Agently](https://agently.dev/?utm_source=github&utm_medium=readme&utm_campaign=openfactory)** · [下载 Mac 版](https://agently.dev/download?utm_source=github&utm_medium=readme&utm_campaign=openfactory) · [关于 Agently 的一切](docs/agently.md)

## Join in

我们用自己的软件遵循这个标准。**误报是你能提交的最有用的东西。**

[Roadmap](ROADMAP.md) · [The spec](https://openfactory.agently.dev/spec) · [Its exact rules](SPEC.md) · [How it works](docs/how-it-works.md) · [Contributing](CONTRIBUTING.md) · [How the standard changes](MAINTAINING.md) · [Security](SECURITY.md)

<sub>这些想法来自 [Boris Cherny](https://x.com/bcherny/status/2135821781680509089)，出自他关于用 Claude Code 构建的心得。把它们翻译到任意 agent、
任意模型是我们的工作，且非官方：他和 Anthropic 都没有撰写、审阅或认可它。</sub>

MIT licensed. Made by [Agently](https://agently.dev/?utm_source=github&utm_medium=readme&utm_campaign=openfactory)：面向团队的 AI agent，每个只做一件事，基于一份共享的公司记忆工作，
只把人需要做的决定交到人面前。[Agently 是什么、能做什么](docs/agently.md)。
