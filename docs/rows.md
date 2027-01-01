# The nine rows, with examples

每条都讲：它为什么在这里、一个失败的项目长什么样，以及一个能通过的小例子。**Fails** 下面的那些行，就是 `openfactory` 针对该条打印的内容。
**测试会运行这些例子**（[test/docs.test.mjs](../test/docs.test.mjs)）：配上一个 `package.json`、一个测试文件、一个装着 `@AGENTS.md` 的 `CLAUDE.md`，
以及一个 git 远程，那些通过的例子合起来，就构成一个符合标准的项目。

| Find | Build | Check | Ship |
|---|---|---|---|
| [upkeep](#upkeep) | [principles](#principles) | [self-check](#self-check) | [merge](#merge) |
| [tools](#tools) | [instructions](#instructions) | [second-review](#second-review) | |
| | [safety](#safety) | | |
| | [fresh-copy](#fresh-copy) | | |

---

# Find

## upkeep

**Upkeep runs on a schedule and finds its own work.** 测试会变得不稳定，文档会过时，死代码在没人看的时候越积越多。一个唤醒 agent 的任务能自己把这些活找出来。

**Fails**
```text
? No scheduled job in the repo starts an agent. Schedules in a person's account don't show here.
```

**Passes:** CI 里一个按计划启动 agent 的任务，或一个说明计划在何处的作答。一个空的 “yes” 不算。

```json
{ "answers": { "upkeep": { "yes": "Weekly flaky test task, in the owner's scheduled tasks", "on": "2026-12-24" } } }
```

## tools

**The agent sees what the team sees.** 只能读代码的 agent，只能猜用户遇到了什么。有了错误和数据，它才看得清。

**Fails**
```text
? No tool is connected in the repo. Ones connected in a person's account don't show here.
```

**Passes:** 一个共享的连接，密钥该在的地方放一个变量。文件里被它认出的密钥会让这条失败，只是被它怀疑的会给出一个警告，两者都不打印出来。

```json
{ "mcpServers": { "errors": { "type": "http", "url": "https://errors.example.com/mcp", "headers": { "Authorization": "Bearer ${ERRORS_TOKEN}" } } } }
```

---

# Build

## principles

**Product, design and security principles are in the repo.** 代码显示建了什么，却不显示为谁而建、什么绝不能发生。没有这些，agent 只会建出那个“最可能”的东西。

**Fails**
```text
+ No page or heading for: product, design, security. A heading with that word in AGENTS.md, and what holds under it, is enough.
```

**Passes**
```markdown
## Product
For people who keep notes at a terminal. It never syncs by itself.

## Design
One command per action, plain text out, one note per line.

## Security
Notes are the user's own data: never lose them, never send them anywhere.
```

## instructions

**The instructions are true, and give goals.** agent 相信它读到的东西。一条失效的命令会在每次会话里耗掉它几分钟，而没人看得见这事发生。

**Fails**
```text
✗ CLAUDE.md:3  Says to run "npm run lint", but no package.json script is called "lint".
✗ AGENTS.md  Claude Code reads CLAUDE.md and never sees AGENTS.md. Add a line with @AGENTS.md to CLAUDE.md.
! CLAUDE.md:4  Names src/storage.js, which isn't in the repo.
```

**Passes:** 一份 `AGENTS.md`，装着代码显示不出来的东西，且里面每条命令都是真的。

```markdown
## Commands
- `npm test`: runs all the tests
```

## safety

**Safe actions run without a click, risky ones stop.** 什么都被问的人，很快就会对什么都说“是”。所以让安全的直接跑，只点名那几个必须停下的。

**Fails**
```text
✗ .claude/settings.json:1  permissions.defaultMode "auto" has no effect in a project file. Claude Code takes it only from ~/.claude/settings.json.
✗ .claude/settings.json:1  The PostToolUse hook runs .claude/hooks/format.sh, which doesn't exist.
```

**Passes**
```markdown
## Ask first
- Changing the format of the notes file
- Pushing, merging or publishing
```

上次提交里还在、如今已消失的设置文件，也会让这条失败；Claude Code 或 Codex 一条丢失的权限规则同样如此，直到有人把它提交上去。

## fresh-copy

**A fresh copy installs and passes.** “在我机器上能跑”同样会拖住 agent：它们在云上、在新的检出里工作，那里没人记得那个缺失的步骤。

**Fails**
```text
+ No CI, so nothing proves that a fresh copy works.
```

**Passes:** 带远程的 git、有 Node 包时的一个 lockfile，以及一个跑测试的 CI。

```yaml
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
      - run: npm test
```

---

# Check

## self-check

**The agent can test its own work from end to end.** 这条撑起其余各条。能启动真东西并使用它的 agent 能发现自己的错误；做不到的，就把错误交给你。

**Fails**
```text
✗ CLAUDE.md:5  Says to "skip the failing test". A check an agent may switch off proves nothing.
```

**Passes**
```markdown
## Check your work
`npm test` runs the real command line with a temporary notes file. Working means every test passes.
When it fails, fix the cause. Never skip or loosen a test.
```

> [!NOTE]
> **审计在这里止步，设置从这里继续。** 一个文件能显示某个检查被点名了，却显示不出它好不好。所以设置会在一份临时副本里把程序的每条规则都弄坏一次，
> 看那个检查是否在那里失败。

## second-review

**A second agent reviews every change.** 写下它的那个已经相信它了。一个只把这个改动摆在面前的全新会话，不会相信。

**Fails**
```text
+ The audit found no line that asks a second agent for a review. One in AGENTS.md is enough, like "A second agent reviews each change".
```

**Passes**
```markdown
## Changes
- A second agent, in a fresh session, reviews every change. Most worth catching: lost notes, a changed file format, a weakened test.
```

---

# Ship

## merge

**An agent follows a change to the end, and people's rules decide the merge.** 一个带着红色检查的 pull request 还不算完成。agent 要盯到底。谁可以合并不由它决定，所以要写下来。

**Fails**
```text
+ The audit found no line on what the agent does after it opens a change. One in AGENTS.md is enough, like "After you open a pull request, fix failed checks and answer comments until it is merged".
+ The audit found no line on who decides the merge. One in AGENTS.md is enough, like "The owner decides every merge".
```

**Passes**
```markdown
- After you open a pull request, read failed checks and comments, fix the cause, and go on until it is through.
- The owner decides every merge.
```
