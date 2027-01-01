# How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/how-it-works-dark.webp">
  <img src="../assets/how-it-works-light.webp" width="100%" alt="审计用 git 列出你项目的文件，把它们当文本读取，判定九条并报告。它从不运行你的代码，从不用网络，也从不写入。">
</picture>

OpenFactory 有两个部分，而哪个部分做什么很要紧：

| | 审计 | 设置 |
|---|---|---|
| **谁来做** | 一个小程序，`openfactory` | 你自己的编码 agent，照着[那些步骤](../steps/setup.md) |
| **它能知道什么** | 文件里摆着什么：一条命令存在、某个设置被忽略、某条规则没了 | 它好不好：它跑应用、弄坏一条规则、来问你 |
| **它能改动东西吗** | 从不 | 被要求时，只在你说是之后，且只改它点名的那些文件 |
| **同样的输入，同样的结果** | 是，在同一天和同样的 git 状态下 | 否，它是一个 agent |

把它们分开，是这里最主要的决定。事实来自一个可测试的程序。判断来自一个必须展示它所见之物的 agent。

## The audit

1. **列出。** `git ls-files` 给出文件，所以被忽略的和生成的都被排除在外。一个指向项目之外的链接从不被跟随，而当它是一个设置文件时会被点出。
2. **读取。** 文件按文本读取，每个最多 2 MB。任何输出之前，已知形式的密钥会被隐藏。
3. **判定。** 九条把读到的东西变成发现。每个都有一个级别、一个稳定的 `id`，以及（若有）文件和行号。
4. **报告。** 给人和 agent 的文本，给程序的 JSON，给 CI 的退出码。

### What each agent reads is data

agent 各不相同：一个读 `CLAUDE.md`，另一个读 `AGENTS.md`；一个忽略某个设置，另一个却需要它。这一切都在
[每个 agent 一个文件](../agents/) 里，带一个审计加载的 JSON 块。**一个新 agent 就是一个新文件，极少是新代码。** 所以这些条目对每个
agent 都一样，而且没人非得读程序才能更正一个事实。

### What a verdict means

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/verdicts-dark.webp">
  <img src="../assets/verdicts-light.webp" width="100%" alt="一条如何得到它的判定：坏掉的失败且没有作答能藏住它；被证明的通过；被作答的按团队的话通过或跳过；其余的失败或询问。">
</picture>

一套好设置里有一部分不在仓库里，比如某人账号里的一个定时任务。审计可以忽略那个，或相信一切。相反它去询问，
写下说了什么和何时说的，并**单独计数**：“9 条里有 8 条通过，其中 3 条依据团队的话”。180 天后，那个作答不再算数。

### Why false alarms come first

一条不实的警告损耗的信任，比十条真实的挣来的还多。所以审计只在读到了那个坏掉的东西时才称之为**坏掉**，只在不确定时才警告。它找不到的东西
算作**缺失**并让该条失败，即使它其实以不寻常的措辞、或以英语之外的某种语言存在：用它寻找的那些标题，或作答该条。我们发现的每个误报都变成一个
用能复现它的最小项目的测试。当一个读取第二次出错时，我们改它读取的方式，而不加例外。

## The setup

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/setup-dark.webp">
  <img src="../assets/setup-light.webp" width="100%" alt="你粘贴一条消息。你的 agent 审计、搭起设置、在一份副本里弄坏每条规则以看到检查失败、再次审计并报告。然后你说要构建什么。">
</picture>

**最要紧的一步是弄坏它。** 一个总是通过的检查，看起来和一个真正管用的检查一模一样。所以 agent 复制项目，改动
*程序*的一行，让它把一条规则弄错，并看那个检查是否变红。如果它保持绿色，就没有测试守住那条规则。

这些是给 agent 的指令，而 agent 并不总是照做。[我们测到的](measurements.md) 说了它们在哪里没照做。

## Why it is safe to run

你运行这个是因为一个链接，在一个你在乎的项目上。守住每个承诺靠的是：

| 承诺 | 如何 | 测试 |
|---|---|---|
| 不运行你的任何代码 | 除了 `lead`、`run`、`start`、`restart`、一个 agent、一个对话，或一个你从屏幕启动的登录，那些报告你套餐用了多少的 agent，以及一个你为 `open` 在家目录里写下的状态命令，还有[一个看板](run.md#work-from-your-board)的命令（在你明确同意之后），它只启动一个程序 `git`（对 `open` 和你启动的工位还启动 `ps`，来看哪些还活着、各自启动了什么；在 Mac 上启动一次 `sysctl`，来知道它上次何时醒来；在 Windows 上当你停下 agent 时启动 PowerShell，来确定就是那一个；以及用 `git` 和 `npm` 去找更新的版本，从每个项目之外），在你项目之外找到它，并把你 git 设置里的钩子、辅助程序和远程都关掉 | `nothing is fetched, and no program of the project is started` |
| 不发送任何东西 | 源码里没有网络代码。屏幕向 `git` 和 `npm` 询问公开的版本列表，且不透露任何关于你的事；`OPENFACTORY_NO_UPDATE_CHECK=1` 关掉它 | `the package runs nothing on install and depends on nothing` |
| 审计不写任何东西 | 只有 `new`、`setup` 和 `rules --write` 会在项目里创建文件。`run`、`task`、`answer`、`note`、`board`、`start` 和 `open` 把它们的记录放在你家目录里，而一个任务的工作在那里的一个工作树里。没有代码会重命名任何东西。被删除的只有一个对话或一个隐藏项目的记录（当有人要求时）、旧的计数、一个看板之前说的、一个因为别人拿着它的卡片而从未开始的任务（连同它空的分支和工作树），以及一个记录在拿到真名之前的第一个名字 | `the package runs nothing on install and depends on nothing` |
| 一套设置不改动你的任何文件 | 它把每个文件当作新文件打开，这在文件已存在时会失败，且不跟随任何指向项目之外的链接 | `the building blocks never replace a file or leave the project` |
| 只有 `rules --write` 改动一个文件 | 它往某个 AI 的钩子设置里加一个条目、展示它，并放过一个它读不了的文件。除非有人改过它，它会更新自己的脚本 | `"rules --write" adds the script and one line for each AI in use, beside what the team has, and twice changes nothing` |
| 待在文件夹里 | 每个路径在读取之前都被解析 | `nothing outside the project is read, and nothing endless` |
| 不显示它认出的密钥 | 值在所有输出里都被隐藏，JSON 也是 | `a key is never printed, wherever it stands` |
| 骗不了你的终端 | 控制码被去除 | `no terminal codes reach the screen` |
| 只在你按 `Enter` 时安装一个 AI | 它先展示那家公司自己文档里的那一行，并在你的终端里精确运行那一行。安装器是他们的，不是我们的 | `an AI that is missing is installed with the line of its maker, only on Enter, and one that fails says so` |
| 不带来任何东西 | 没有依赖，没有安装脚本 | `the package runs nothing on install and depends on nothing` |

在终端里，一个失败的审计会提议打开你的编码 agent，`new`、`setup` 和 `fix` 也一样。这只在你选中一个时发生。
[`run`](run.md) 启动你点名的 agent，并说明它可以做什么。[`lead`](run.md#talk-with-the-one-who-leads) 为一次对话打开它，而对话可以启动工位。[`start`](run.md#a-list-of-tasks-and-places-that-work-on-it) 让一个工位持续运行，它为你的清单上任务的各个步骤、以及[你同意了其时间的那些工作流](run.md#work-that-starts-at-its-time) 一次次启动你的 agent。[`answer` 和 `note`](run.md#what-needs-you) 只写下你说的，不启动任何 agent。屏幕只在你打开一行并按下它的编号时启动一个：你自己的
agent，在这个终端里，用你在那里看到的文字，按它惯常的规则。

有一样东西在它能力之外：`npx` 本身会遵循项目的 `.npmrc`。在一个你不信任的项目里，从另一个文件夹运行它，并把路径加进去。

## The source

不到 10,350 行纯 JavaScript，没有构建步骤。

| 文件 | 装着 |
|---|---|
| [`src/cli.mjs`](../src/cli.mjs) | 命令和退出码 |
| [`src/audit.mjs`](../src/audit.mjs) | 那些条目：什么算作证据、什么算作发现 |
| [`src/read.mjs`](../src/read.mjs) | 文件和 git，以及一切让读取保持安全的东西 |
| [`src/ci.mjs`](../src/ci.mjs) | 一个 CI 任务实际运行什么 |
| [`src/limit.mjs`](../src/limit.mjs) | 给审计最多一分钟 |
| [`src/keys.mjs`](../src/keys.mjs) | 寻找并隐藏密钥 |
| [`src/report.mjs`](../src/report.mjs) | 报告作为文本，以及之前对比之后 |
| [`src/history.mjs`](../src/history.mjs) | 从 Git 历史计数，供 `report` |
| [`src/page.mjs`](../src/page.mjs) | 报告作为一个 HTML 页面 |
| [`src/factories.mjs`](../src/factories.mjs) | 你工厂的列表，以及每一座的表现 |
| [`src/crew.mjs`](../src/crew.mjs) | 工位，它们持续运行并做完某个角色的各个步骤：启动、列出、查看、停止和重启 |
| [`src/lead.mjs`](../src/lead.mjs) | 与主导者的对话：它以什么开始、你的 AI 如何带着它被打开，以及哪些命令仍归你 |
| [`src/board.mjs`](../src/board.mjs) | 你团队的看板：你对它命令的同意、它们如何运行，以及一张卡片还得听到什么 |
| [`src/schedule.mjs`](../src/schedule.mjs) | 到点自启的工作流：那是何时、你对它的同意，以及两者如何读取 |
| [`src/standin.mjs`](../src/standin.mjs) | 你允许哪些账号来顶替、各自还有多少余量，以及谁做下一步 |
| [`src/list.mjs`](../src/list.mjs) | 任务清单：接下来是什么、谁拿着它，以及同时有多少在干活 |
| [`src/flow.mjs`](../src/flow.mjs) | 沿一个工作流的各步骤推进一个任务，直到需要一个人 |
| [`src/needs.mjs`](../src/needs.mjs) | 每个项目里等你的事、你对它的作答，以及给一个继续中的任务的话 |
| [`src/events.mjs`](../src/events.mjs) | agent 干活时报告的东西，对所有 agent 用同一种形式 |
| [`src/roles.mjs`](../src/roles.mjs) | 你为每个角色选了哪个 AI，以及谁做每条的那一条规则 |
| [`src/change.mjs`](../src/change.mjs) | 一个任务改了什么：文件以及每一行，来自一次读取 |
| [`src/pace.mjs`](../src/pace.mjs) | 交付了什么、多快，本周对比上周，以及对一座工厂的判定 |
| [`src/goals.mjs`](../src/goals.mjs) | 大块的工作，以及每块里偏掉的地方 |
| [`src/open.mjs`](../src/open.mjs) | `open` 的按键和循环 |
| [`src/screen.mjs`](../src/screen.mjs) | 它的各个屏幕 |
| [`src/keymap.mjs`](../src/keymap.mjs) | 每个键一次：它做什么、底行怎么称呼它、帮助怎么说 |
| [`src/home.mjs`](../src/home.mjs) | 带它那个方框的第一页、设置和帮助 |
| [`src/connect.mjs`](../src/connect.mjs) | “连接你的 AI”：哪些 agent 在这儿、登录了没有，以及如何得到一个 |
| [`src/who.mjs`](../src/who.mjs) | 谁做一件活：账号、模型和权限。也是你的预设和设置 |
| [`src/commands.mjs`](../src/commands.mjs) | 一个输入框里 `/` 能做什么 |
| [`src/edit.mjs`](../src/edit.mjs) | 在输入框里书写 |
| [`src/tasks.mjs`](../src/tasks.mjs) | 屏幕显示的一个任务：它处在哪、它到目前为止的路，以及你能做什么 |
| [`src/find.mjs`](../src/find.mjs) | `ctrl k`：屏幕上按名字的一切 |
| [`src/form.mjs`](../src/form.mjs) | 你在屏幕上填写的东西，以及它变成的命令 |
| [`src/chats.mjs`](../src/chats.mjs) | 屏幕里的对话：你说什么，以及 agent 回报什么 |
| [`src/pulse.mjs`](../src/pulse.mjs) | 一个 agent 上次给出信号是何时、它上次做了什么、何时算作安静，以及终端如何叫你 |
| [`src/doing.mjs`](../src/doing.mjs) | “谁在做什么”：一个列表里的每个 agent |
| [`src/talk.mjs`](../src/talk.mjs) | 一个对话长什么样 |
| [`src/prose.mjs`](../src/prose.mjs) | 一个作答作为文本：标题、列表和代码，取代它们的标记 |
| [`src/accounts.mjs`](../src/accounts.mjs) | 你的账号：每个还剩什么，以及再一次登录 |
| [`src/usage.mjs`](../src/usage.mjs) | 每个账号用了什么，按天、按模型、按项目 |
| [`src/analytics.mjs`](../src/analytics.mjs) | 按这个速度某个上限何时用完，以及每个账号的工作如何收场 |
| [`src/usage-page.mjs`](../src/usage-page.mjs) | Usage 页面 |
| [`src/account-cards.mjs`](../src/account-cards.mjs) | 账号作为卡片 |
| [`src/teams.mjs`](../src/teams.mjs) | 用一个名字保留一个团队，并把它交给另一个项目 |
| [`src/update.mjs`](../src/update.mjs) | 说明有更新版本时，并在你要求时装上它 |
| [`src/lines.mjs`](../src/lines.mjs) | 一个页面里会打开的那些行：每条为何要紧，以及 agent 得到的话 |
| [`src/draw.mjs`](../src/draw.mjs) | 给终端的颜色、面板、图表和小图 |
| [`src/agents.mjs`](../src/agents.mjs) | 加载 `agents/*.md` |
| [`factories/software/`](../factories/software/factory.json) | 为软件搭起的支柱：它的角色、工作流、它们的文本和九条，由一个测试对照 [STANDARD.md](../STANDARD.md)。默认的那座 |
| [`src/factory.mjs`](../src/factory.mjs) | 读取一座工厂，你的或默认的，并找出其中自相矛盾之处 |
| [`src/hold.mjs`](../src/hold.mjs) | 一条规则拒绝什么。同一个文件会进入一个项目，在那里每个 AI 的钩子启动它 |
| [`src/rules.mjs`](../src/rules.mjs) | 谁守住规则：每个 AI 的钩子设置，以及一个步骤之后对文件的查看 |
| [`src/standard.mjs`](../src/standard.mjs) | 加载默认工厂 |

确切的规则在[规范](../SPEC.md)里。
