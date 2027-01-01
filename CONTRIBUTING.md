# Contributing

`npm test` 需要 Node 18 或更新版本，此外别无要求。代码的规则见 [AGENTS.md](AGENTS.md)。

## How a pull request goes in
`main` 是人们实际运行的 branch，所以只存放已发布的版本。你的工作从 `development` 开始，也回到那里：把它选作
pull request 的 base branch。GitHub 会默认建议 `main`；如果你忘了，我们会替你改过来。`npx --yes github:AgentlyLabs/openfactory#development`
运行的就是接下来描述的内容。

1. **小而专一。** 更大的改动，或对标准的改动，请先开一个 issue。
2. **测试会自动运行，** 在 Linux 和 Windows 上，用 Node 18 和 22。你第一次提交时，维护者会先看一眼改动，再手动启动它们。Mac 上的任务是辅助用的：GitHub 常常没有空闲的 Mac，会把它取消。这不是你的问题，我们会在 Mac 上跑测试。
3. **由维护者阅读并决定。** agent 可以帮你编写和审查；请在描述里说明。你要为自己提交的内容负责。
4. **进入 merge 队列。** GitHub 会把它和排在它前面的改动一起测试，所以除非有冲突，你从不需要把 branch 更新到最新。它会以一条带你的名字 commit 合入，下一次发布会在 changelog 里提到你。

发现能让它写入、联网或泄露密钥的办法？[SECURITY.md](SECURITY.md) 说明了如何私下告诉我们。
这里每个人都遵守[行为准则](CODE_OF_CONDUCT.md)。

## Report a false alarm
这是你能提交的最有用的东西。[开一个 issue](https://github.com/AgentlyLabs/openfactory/issues)，附上它打印的那一行和
它读到的那段文字。修复的第一步是一个能复现它的测试。

## Add an agent
新增 `agents/<id>.md`，格式与其他文件一致：那个 agent 如何完成每一条，依据它当前的文档，以及审计要读取的 JSON 块。仅此而已。当有人用它把三种设置各完整走一遍——从粘贴的那句话到最后一次审计——都在新的会话里完成，并在 pull request 里说明之后，README 里的表格才会为该 agent 标上 "Yes"。

## Change the standard
先开一个 issue，附上一个标准判错或有所遗漏的项目。[MAINTAINING.md](MAINTAINING.md) 说明改动如何落地，[ROADMAP.md](ROADMAP.md) 说明接下来的计划。

## The check asks for `upkeep` or `tools`
`.openfactory.json` 里的回答已超过 180 天。看看它们是否仍然成立，然后改文字或改日期。

## Change a page or a picture
[docs/rows.md](docs/rows.md) 和 [docs/example.md](docs/example.md) 里的示例会被测试运行，所以要像改代码一样改它们。图表出自一个文件：
修改 `docs/diagrams/build.mjs`，然后运行 `node docs/diagrams/build.mjs`。
