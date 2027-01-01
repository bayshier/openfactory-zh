# The factory in your project

`factory/` 写明你的团队是怎么组织的：谁做什么、工作怎么流转、人在哪里拍板。它是纯文本，给人看，也给每个 agent 看。默认配置是一个负责人、一个构建者和一个审查者。**这一切都由你来改。**

```text
factory/
  factory.json      "openfactory": 1, the name, and a model for every role if you want one
  roles/            one page for each role
  workflows/        one page for each kind of work
  extensions/       one page for each service, rule or check they build on, if you have any
```

如果项目里已经有一个叫 `factory` 的文件夹、装的是别的东西，那就改用 `.factory/`。

## Change it

告诉你的 agent 你想要什么，比如 *"Add a security reviewer. It reads every change to payments, after the first reviewer."* 然后它会：

1. 修改某个页面，或者新增一个，
2. 运行 `openfactory setup`。对于使用角色文件的 agent，新角色需要的文件会由它补上，比如 Claude Code 里的 `.claude/agents/`。
   它不改动任何已存在的文件，
3. 运行 `openfactory`，它会指出页面之间、或页面与 agent 自己的文件之间互相矛盾的地方，并修好。

`factory.json` 里的 `"openfactory": 1` 是用来把这个文件夹和任何另一个叫 `factory` 的文件夹区分开的东西：没有它，这里的内容一概不读。

不想要审查者的人可以把它去掉。没有什么会阻止你这么做，只是 `second-review` 这条会接着说没有别人在读这些改动，除非
有 agent 在 CI 里审查它们。

## A role

`factory/roles/security-reviewer.md`:

```markdown
---
name: Security reviewer
does: reads each change to payments, and reports what opens a door
never: edits, commits or merges
edits: no
reviews: yes
---
# Security reviewer

Look for a way to see, change or pay for something that isn't yours. Give each finding its line and the steps that show it.
```

| 顶部字段 | 含义 |
|---|---|
| `name`, `does` | 它是谁，各占一行。两者都必需 |
| `never` | 它把哪些事留给别人 |
| `use` | 什么时候该启动它。它会写进 agent 自己的文件，负责人就在那里找它 |
| `edits` | 它会改文件时写 `yes`。不写就是 no。在 Claude Code 里，不改文件的角色拿不到编辑工具。它保留 shell，所以在那里这是一条约定 |
| `reviews` | 它会读别人做的东西时写 `yes` |
| `hands-to` | 它把工作交给哪些角色，例如 `builder, reviewer`。这样负责人下面还可以有负责人。有这一行、既不改文件也不审查的角色就是负责人：[`openfactory lead`](run.md#talk-with-the-one-who-leads) 会让你的 AI 以它的身份工作 |
| `reaches` | 它可以使用哪些 [extensions](#an-extension)，例如 `site, brand-voice` |
| `at-once` | 它最多可以同时干几件。这是给负责人参考的：没有任何东西强制执行 |
| `model` | 它运行在哪个模型上，用 Claude Code 的叫法写。不写就用 `factory.json` 里的 `"model"`，否则用 agent 自己的默认值 |

文件名就是这个角色在工作流里用的名字，用短横线：`security-reviewer`。每条事实占一行，最多 300 个字符。顶部其他任何字段都是错误，除非它以 `x-` 开头。分隔线以下，
写这个角色需要知道的一切。

## A workflow

`factory/workflows/payment.md`:

```markdown
---
name: Change a payment
does: from a wish to a payment that is safe
starts: something about paying has to change
done: both reviewers found nothing open, and it is merged
---
# Change a payment

## Build
- By: builder

## Review
- By: reviewer
- Next: build, when a finding breaks something
- Next: security, when nothing is open

## Security
- By: security-reviewer
- Next: build, when a finding opens a door
- Next: merge, when nothing is open

## Merge
- By: lead
- Asks: the person, before it goes live
- Next: end
```

第二级的每个标题就是一个步骤，第一个就是起点。一页最多放 50 个步骤。其下每一行都必须从页面行首开始，
像 `- By: builder` 这样：

| 行 | 含义 |
|---|---|
| `By` | 谁来做：一个角色、用逗号分隔的多个角色，或者 `person` |
| `Next` | 去哪里，以及什么时候。不写就走到下一个标题的步骤，最后一个步骤之后就是结束。`end` 就是终点 |
| `Uses` | 这个步骤要用到哪些 [extensions](#an-extension)。做这个步骤的角色必须能触达它们 |
| `Asks` | 这里由人来定一件事，以及定的是什么 |
| `Changes: nothing` | 一个本来会改文件的角色，在这个步骤里只读 |

标题下的其他内容都是写给执行者看的文字：只有以这几个词加冒号开头的行会被读取，代码块或注释里的不算。步骤名前面的数字
和大小写都不影响。

## A workflow with a time

工作流顶部的这几行让它自己启动，[前提是你已经对它们说了同意](run.md#work-that-starts-at-its-time)，用 `openfactory schedule on <workflow>`。一个 `upkeep` 可以这样写：

```text
every: Monday 08:00
until: 18:00
at most: 90 minutes
leaves: 50 percent
```

| 顶部字段 | 含义 |
|---|---|
| `every` | 什么时候来，按电脑的时间：某个星期几、`day` 或 `weekday`（周一到周五）配上 `07:30` 这样的时刻，或者 `6 hours` |
| `until` | 过了这个时刻，当天那一次就不再启动。如果它早于 `every` 的时刻，指的是第二天早上。不能和小时数一起用 |
| `at most` | 一次运行里 agent 最多可以工作多少分钟，所有步骤和所有轮次加起来算 |
| `leaves` | 启动前套餐里必须还剩多少。不写就是 30 percent |

它必须有一条在没什么可做的情况下、无需人参与就能走到终点的路径：一个先去看一眼的第一步，配上 `- Next: end, when nothing needs doing`，或者一个可以改点东西的步骤，由它来说明什么都不必改。部门的不能带时间。

## An extension

角色和工作流对任何种类的工作都是一样的。不同的是它们建立在什么之上：交付代码的团队有一个托管平台，写东西的团队有一个网站和一种语调。
这些各占一个页面，所以你可以增、换、删而不影响其余部分。

`factory/extensions/site.md`:

```markdown
---
name: Our website
does: shows an article to everyone
kind: service
secrets: SITE_TOKEN
asks: yes
---
# Our website

Save as a draft first. Look at the draft on a phone before you publish it.
```

| 顶部字段 | 含义 |
|---|---|
| `name`, `does` | 它是什么，各占一行。两者都必需 |
| `kind` | 外部的东西用 `service`，必须遵守的东西用 `rule`，给出是或否的东西用 `check`，[你的卡片放在哪里](#a-board) 用 `board`。必需 |
| `secrets` | 它需要的 secret 的**名字**，全大写、单词之间用 `_`，例如 `SITE_TOKEN`。绝不能写值：值留在你存 secret 的地方，在这里被发现会让检查失败 |
| `asks` | 使用前需要人先同意时写 `yes`。此后每个用到它的步骤都需要一行 `Asks`，除非那个步骤只由人来做 |

一条还可以说 [它拒绝什么](#a-rule-that-holds-by-itself)，说了它就会被执行。

OpenFactory 不连接任何东西，也不读任何 secret。这个页面是告诉人和 agent 有哪些东西，检查则把角色和工作流约束到它上面。只有看板的命令会被运行，
而且只在你同意之后。

## A rule that holds by itself

一条只是被要求 agent 去读的页面，一个忘了它的 agent 不会因此被拦下。所以 `kind: rule` 的页面可以说清它拒绝什么，写一次，对你用的每个 AI 都生效。
`factory/extensions/database.md`:

```markdown
---
name: Our database
does: keeps the data of our customers
kind: rule
---
# Our database

A migration that ran can't be taken back. Write down the change you need, and the lead adds it.

## Refuses
- Command: prisma migrate reset*
- Command: git push --force*, git push -f
- Edit: migrations/**, except migrations/README.md   Roles: builder, cleaner
- Decides: node scripts/may-edit.mjs
```

然后运行 `openfactory rules --write`，并把它新增的内容提交：一个小脚本 `factory/hold.mjs`，以及在此处正在使用的、带钩子的每个 AI 的钩子设置里为它加一行：
钩子文件在项目里的那种 AI，或者 [你的某个执行者](run.md#your-workers)。它会展示每一处改动，不拿走你任何一行，
重复运行结果不变。这个脚本只需要电脑上有 Node，别的不需要。它每次都重新读那些页面，所以改过的立刻生效。被拒绝的一方会听到
标题下面第一句话和那个页面的名字。

| 行 | 拒绝什么 |
|---|---|
| `Command` | 一条 shell 命令。整条参与比较，`*` 代表任意内容：`npm test` 就只是它自己，`npm test*` 还包括 `npm test -- one.js` |
| `Edit` | 对文件的改动，按从项目顶层文件夹算起的路径匹配。这里 `*` 也代表任意内容，所以 `src/*` 是 `src/` 下的一切，`src` 也是。`**/` 也可以代表零层文件夹：`**/.env` 匹配每个 `.env`，包括顶层那个 |
| `Decides` | 你自己的程序说不行的东西，用于模式表达不了的情况 |

一行可以用逗号加空格分隔，列出好几个。命令本身含有逗号加空格时，用反引号包起来。`, except ...` 从一条 `Command` 或 `Edit` 里排除一些内容。对命令来说它必须覆盖整条：写了 `rm -rf *, except rm -rf dist`，
那么 `rm -rf dist src` 会被拒绝，`rm -rf dist` 多加一个选项也会被拒绝。行尾的 `Roles:` 说明对谁生效：不写就是对所有人。在 OpenFactory 启动的步骤里，AI 会带一个角色；在 Claude Code 里，同名的那个 agent 也带。

**命令是怎么读的。** 按文本读，按 shell 拆解它的方式。`a && b`、`a; b`、`a | b` 和 `$(a)` 会逐个读。被引号包住的词、heredoc 的正文和注释都不算命令，但传给 `bash -c` 的内容算。程序名前面的
路径和程序名本身同等对待，`sudo`、`timeout 60`、`npx --yes` 或 `git -C <folder>` 不改变任何判断。被赋了值的变量，只和第一个词里带 `=` 的模式比较：`SKIP_CHECKS=*` 会拒绝 `SKIP_CHECKS=1 git push`、`export SKIP_CHECKS=1` 和 `env SKIP_CHECKS=1 git push`，而 `node*` 会放过 `node_version=$(cat .nvmrc)`。`command -v docker` 只是问 `docker` 在哪里，所以不算运行它。规则里的一个选项可以出现在程序后面的任意位置，周围还可以有别的词：`git push --force*` 也会拒绝
`git push origin main --force-with-lease`。短选项可以合并：`rm -rf *` 也会拒绝 `rm -r -f build`。同一选项的长形式和短形式是两个，所以两个都要写。
有些词其实不是命令，但会被当作命令：`case` 里的词、`[[ ]]` 里的词、方括号列表里的词。`docker*` 也会拒绝 `tools=(docker node)`。

**一个负责拍板的程序** 不经过 shell 启动，在顶层文件夹里运行。它从标准输入收到一个 JSON，对每个 AI 都一样：`{"what":"command","command":"npm run seed","role":"builder","folder":"/home/me/shop"}`，文件则是
`{"what":"edit","paths":["src/a.js"],...}`。没有角色时 `role` 会被省略。退出码 0 放行，2 拒绝，并把它打印的内容作为理由。其他任何结束方式都放行，并在钩子的错误输出上说明；
超过 5 秒未结束的也是这样。

**由谁来执行。** `openfactory rules` 会就此处正在使用的每个 AI 说明：

| | 事情发生之前 | OpenFactory 启动的步骤结束之后 |
|---|---|---|
| `Edit` | 在有钩子的 AI 里 | 在所有 AI 里：角色不能改的文件会让该步骤失败，并给出规则和文件。什么都不回滚 |
| `Command`, `Decides` | 在有钩子的 AI 里 | 不看。那时不会去问任何拍板的程序，文件也不问 |

- **它拦得住失误，拦不住存心绕过的人。** 脚本可以做出命令被禁止的事，一条命令也可以改文件而事先看不到这次编辑。绝不该发生的事，需要在它发生的那个位置加锁：受保护的
  branch，没有该权限的数据库用户。
- **有些 AI 会等你同意** 才运行项目的钩子，`openfactory rules` 会说该怎么做。Codex 在你允许之前会跳过钩子，在 OpenFactory 启动的步骤里则一直如此。
- **在 Windows 上，据我们所知 Codex 和 Antigravity CLI 不会在事情发生前执行规则：** 没人能在那里试它们的钩子。步骤结束之后对文件的检查不受影响。
- **出错不拦人。** 脚本读不了的页面什么都不拒绝，`openfactory check` 会发现它。步骤之后只比较 Git 不忽略的文件，本仓库之内嵌套仓库里的也不算。
- **大仓库子文件夹里的项目：** 它的规则对该文件夹里的文件生效，仓库顶层的规则同样生效。步骤在仓库顶层工作，而 AI 在那里看不到下面某个文件夹的钩子设置。所以在那里 `Command` 和 `Decides`
  不会被执行，而 `Edit` 要等你从那个文件夹启动的步骤结束后才会被发现。
- 部门的规则在项目整体范围内同样生效，除非它点名了角色。

## A board

你的团队本来就在某处管理工作：issues、工单、卡片。`kind: board` 的会点名那些能连到它的命令。命令做什么由你写，OpenFactory 不认识任何看板。
之后 [工位](run.md#work-from-your-board) 会自己去取下一张卡。一个可以有一个看板，各部门没有自己的。

| 顶部字段 | 命令做什么 | 退出码 0 的含义 |
|---|---|---|
| `list` | 打印当前可以被领取的卡片，最合适的在最前，格式是 JSON：一个列表，每张有 `id` 和 `title`，有的话还有 `text`、`workflow` 和 `link` | 打印出来了 |
| `take` | 领取卡片 `{id}` | 这张卡现在归我们了。任何其他退出码说明别人拿到了 |
| `note` | 把 `{text}` 写到卡片 `{id}` 上 | 写好了 |
| `close` | 关闭卡片 `{id}`，把最后一次交接作为 `{text}` | 关闭了 |
| `workflow` | 没有命令：没指明走法的卡片按这个走 | |

`list` 和 `take` 是必需的。

- **命令不经过 shell 启动，** 按原样逐词拆开。引号、`|` 和 `$(...)` 在其中没有意义。需要这些的请写进脚本。
- **`{id}` 和 `{text}` 各自是一个独立的词，** 绝不是第一个词，各自成为一个参数。绝不要让 shell 去解释它们：里面装的是别人写的内容。
- **`take`、`note` 和 `close` 对同一张卡可能运行两次，** 因为工位可能中途断掉。已经持有该卡的人再调用 `take` 必须仍然返回 0：它运行在
  任务自己的文件夹、自己的 branch 上，两次结果一致。其余几个运行在你项目的文件夹里。`take` 连不上看板并以错误结束时，会放弃这张卡：
  只有超时的那次会重试。
- **每个命令有一分钟，** `list` 最多打印 1 MB。只读前 100 张卡，标题最多 200 个字符，正文最多 20,000。`id` 以字母或数字开头，不含空格。

下面这个把卡片放在 `~/cards` 文件夹里，每张是一个形如 `12.md` 的文件，第一行是标题。页面是 `factory/extensions/cards.md`：

```markdown
---
name: Our cards
does: holds what we want done
kind: board
list: node factory/board.mjs list
take: node factory/board.mjs take {id}
note: node factory/board.mjs note {id} {text}
close: node factory/board.mjs close {id} {text}
workflow: feature
---
# Our cards

Who wants something writes a card. The oldest number comes first.
```

还有 `factory/board.mjs`，用于 macOS 和 Linux：

```js
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const cards = process.env.CARDS ?? path.join(os.homedir(), 'cards');
const [does, id, text] = process.argv.slice(2);
const at = (name) => path.join(cards, name);
const [open, taken, done] = ['md', 'taken', 'done.md'].map((end) => at(`${id}.${end}`));
if (does !== 'list' && !/^\d+$/.test(id)) process.exit(1);

if (does === 'list') {
  const free = fs.readdirSync(cards).filter((f) => /^\d+\.md$/.test(f) && !isLink(at(f.replace('.md', '.taken'))));
  console.log(JSON.stringify(free.sort((a, b) => parseInt(a, 10) - parseInt(b, 10)).map((f) => {
    const [title, ...rest] = fs.readFileSync(at(f), 'utf8').split('\n');
    return { id: f.replace('.md', ''), title, text: rest.join('\n').trim() };
  })));
}
if (does === 'take') {
  if (!fs.existsSync(open)) process.exit(1);
  // A link is there whole or not at all, so one gets the card. It says which folder has it, and that one gets it again.
  try { fs.symlinkSync(process.cwd(), taken); } catch { if (!isLink(taken) || fs.readlinkSync(taken) !== process.cwd()) process.exit(1); }
}
if (does === 'note' || does === 'close') {
  const card = fs.existsSync(done) ? done : open;
  if (!fs.readFileSync(card, 'utf8').includes(text)) fs.appendFileSync(card, `\n---\n${text}\n`);
  if (does === 'close' && card === open) fs.renameSync(open, done);
}
function isLink(file) { try { return fs.lstatSync(file).isSymbolicLink(); } catch { return false; } }
```

换成 GitHub issues 的话大概长这样。**这个我们没有试过。** 两个人同时领同一个 issue，在这里会两人都拿到，因为 `gh` 说不出
谁先。有多台电脑时，把 `take` 放进一个能做到的脚本里：

```markdown
---
name: Our issues
does: holds what we want done
kind: board
list: gh issue list --label ready --search no:assignee --json number,title,body,url --jq [.[]|{id:.number,title,text:.body,link:.url}]
take: gh issue edit {id} --add-assignee @me
note: gh issue comment {id} --body {text}
close: gh issue close {id} --comment {text}
workflow: feature
---
```

## A standard of its own

不做额外配置时，一个受 OpenFactory 的 [九条](../STANDARD.md) 约束，而那九条是针对交付代码的项目的。做别的东西的团队，
可以在 `factory.json` 里带上自己的：

```text
"standard": [
  "instructions",
  { "id": "second-review", "title": "Someone else reads every article" },
  { "id": "sources", "station": "check", "title": "Every fact has a source",
    "why": "A wrong fact costs readers.", "file": "guide.md", "says": "link each fact" },
  { "id": "readers", "station": "find", "title": "We know what readers ask", "why": "Else we guess." }
]
```

- **我们的一条** 用它的 id 引用，并按我们的方式测试。它可以有自己的标题。
- **你自己的一条** 需要 `station`（find、build、check 或 ship）、`title` 和 `why`。给了 `file`，检查就会看它在不在，并
  核对 `says` 里的话。不给的话，由人来 [回答它](../STANDARD.md)。
- `instructions` 永远保留：一个坏掉的配置就是从这一条上暴露出来的。

有两件事让一份短清单保持诚实。每份报告都会说明我们的九条里被去掉了多少条，`openfactory` 会点名它们。而坏掉的东西
照样会被发现、照样算失败，落在 `instructions` 下：文件里的一个密钥、设置里一扇开着的门、一个谁都读不了的文件。

## The same team in every project

```bash
openfactory save ours           # in the project that has the team
openfactory setup --from ours   # in any other one
```

`save` 会把角色、工作流、扩展和部门，以及 `.openfactory.json` 里你在盯的边界和你的 expects，存进 `~/.openfactory/teams/`。
它会点名旁边那些留下的文件，比如脚本。对有拒绝内容的，在新项目里运行 `openfactory rules --write`。项目的命令和回答会留下，
因为下一个项目有自己的。单独运行 `openfactory save` 会列出你的团队；用同名再存一次，会为下一个项目刷新它：
从它起步的那些项目保持自己现有的内容。已经有 `factory/` 的项目不会被改动，已经有自己的
`.openfactory.json` 的项目会保留那个文件。

要分享一个团队，就分享它所在的项目：`openfactory setup --from ../their-project` 直接从那个文件夹取。含密钥的文件会被拒绝。

## Departments

一个项目可以容纳多个团队。每个都在 `factory/departments/<name>/` 里，形状和一个一样：自己的 `factory.json`、角色、
工作流、扩展和标准。软件旁边放一个 SEO 是这样的：

```text
factory/
  factory.json  roles/  workflows/  extensions/     the main one
  departments/
    seo/
      factory.json  roles/  workflows/  extensions/
```

`openfactory add seo` 会放上一个初始版本：一个负责人、一个研究员、一个写手和一个编辑，两个工作流，以及它们所依赖的东西。
它是新的，还没在真实页面上跑过，所以请当作起点来看。它只新增文件，不改动任何文件。

- 部门可以使用主里的扩展，比如品牌语调，同时自己再多配一些，用不重名的名字。主里
  需要人先点头的东西，部门同样要问。
- 每个角色都需要一个别人没占用的名字，比如 `seo-writer`：agent 只按名字认角色。
- 它的回答和 expects 写进自己文件夹里的 `.openfactory.json`。
- `openfactory` 会带着各自的条目显示每个部门，`check` 在它们全部通过时才算通过。整个项目范围的问题，
  比如文件里的一个密钥，只说一次，由主来说。部门自己页面里的问题一定在它那里失败。

## What the check finds

| 它会说 | 条目 |
|---|---|
| 被点名却不存在的步骤、角色或页面，谁也到不了或出不去的步骤，它不认识的字段 | `instructions` 失败 |
| agent 自己的文件让某个角色去做它页面上说不做的事，或者相反 | `instructions` 失败 |
| `## Refuses` 下它不认识的行，那里写了不存在的角色，此处正在使用的某个 AI 没被告知某条，以及指向空处的钩子 | `instructions` 失败 |
| 规则的脚本比当前版本的旧，或者被手改过 | 值得看一眼 |
| 读不懂的时间，不是边界的边界，以及一条在没什么可做时没有人就无法结束、却带了时间的工作流 | `instructions` 失败 |
| 没有 `list` 或 `take` 的看板，我们不会替你填的占位符、或者它出现在第一个词，命令里一个谁也看不见的符号，或者第二个看板 | `instructions` 失败 |
| 用到其角色触达不到的东西的步骤，该问人却没问的步骤，以及不只是名字的 secret | `instructions` 失败 |
| 一条工作流上存在某段路，走过它时没有别人来读某角色做的东西，以及是哪条路 | `second-review` 失败 |
| 在本来可以有文件的 agent 里却没有文件的角色 | 值得看一眼 |

它读的是那些页面。它看不出 agent 是否照做了：那要靠项目自己的检查、审查和
[你自己的指标](good-to-know.md#watch-your-own-numbers)。[`openfactory run`](run.md#follow-a-whole-workflow) 会带着一个任务
沿工作流往前走，直到需要人的地方。
