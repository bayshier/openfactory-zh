# How OpenFactory is maintained

写给维护者，也写给基于这个标准做构建、想知道它会怎么变的人。

## Who decides
由 Agently 维护。每一次合并、发布和标准改动都由人来拍板。agent 承担大部分工作，但从不决定这些。

## What GitHub holds for us
- 改动落在 `development` 上：维护者把 pull request 放进合并队列，放进队列本身就是它的通过票，队列会在结果上跑那四项
  测试。谁也不能绕过队列。
- `main` 是人们不指定版本时所运行的内容。只有管理员能移动它，只能向前，且只能指向某一次四项测试全绿的 commit。它是不是
  `development` 的祖先由我们自己负责；打在其他 commit 上的 tag 不会在 npm 上准备任何东西。
- 版本 tag 一旦打上就永不移动，也永不删除。
- 这些 job 只能读，例外只有：每周那个 job 开出的 issue，以及
  [版本 tag](.github/workflows/release.yml) 在 npm 上准备的包和 GitHub 上的 release 页面。负责页面的 job 对仓库可写，
  因为 GitHub 没有比这更小的权限给它，所以它不运行我们任何代码。GitHub 上不保存任何 secret。每个 action 都固定在具体的
  commit 上，并由 Dependabot 提出更新的版本。
- 在为陌生人的改动启动测试之前，先通读整个改动：测试会运行其中的内容。

## How the standard changes
1. **从一个真实案例开始，** 记在 issue 里：一个标准判断错了、或者漏掉了问题所在的项目。
2. **一条需要脚本能跑的测试，** 必须对每个 agent 都成立，并且只说必须为真的是什么，从不说怎么做。
3. **我们先自己受它约束。** 从这里起，新增的一条或更严的测试会先在我们自己的代码上跑，然后才发布。
4. **不会一声不响地把谁的绿勾变成红的。** changelog 会点名每一条可能改变的判定，以及该怎么应对。CI
   用的模板固定一个确切的版本，所以一个项目什么时候升级由它的团队决定。版本号规则见
   [SPEC.md](SPEC.md#10-versions)。
5. **条目可以撤掉。** 一条不断产生我们修不好的误报、或者从来发现不了任何东西的，会被移除。

## Every week
[一个定时 job](.github/workflows/upkeep.yml) 运行测试和 `npm run upkeep`。只在确实需要有人处理时开一个 issue：
- `agents/` 里某个 agent 的文件，上次对照该 agent 的文档核对已经是 40 天以前，
- `.openfactory.json` 里某个回答快到期了（上限 180 天），
- 测试在 `main` 上失败。

当没有事项待处理时，它会关掉这个 issue。如果还有事项未处理而被手动关掉，它下周一会重新出现。

## A false alarm
误报排在一切之前，因为一次误报损耗的信任，比十条真实发现挣来的还多。先写一个测试，配上能复现它的最小项目，
然后是修复，然后是发布。

## A release
1. 测试在 Linux 和 Windows 上、Node 18 和 22 下通过，并在 Mac 上通过。
2. 审计在十几个真实公开项目上运行，只读。每一个新出现的 ✗ 都人工核对。
3. 步骤有变化时：对 README 表格里标着 "Yes" 的每个 agent，在全新会话里跑一遍完整 setup。
4. changelog 写清对用户有什么改变。agent 读的那段里的确切版本、步骤以及 CI 模板会随之一起移动。
   `node scripts/release-notes.mjs` 会显示 release 页面将得到的文本。
5. 维护者同意后：`main` 移动到 `development` 的那个 commit，tag 打在它上面。tag 会准备 npm 上的包，
   维护者在那里批准后包才公开。包准备好之后，GitHub 上的 release 页面随即公开，内容是 changelog 中属于该版本的部分；
   缺少这部分就什么都不发布。含有害缺陷的版本会被标记为 deprecated 并写明原因，但绝不删除。
