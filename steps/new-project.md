# Start from an empty folder

写给负责做设置的编码 agent，用于审计发现一个空文件夹时。`openfactory guide setup` 里的规则在这里同样成立：什么都别问，什么都别编。你设置的是工作怎么走。程序随第一个任务而来，一旦对方说了他们想要什么。下文的 `openfactory` 指 `npx --yes github:AgentlyLabs/openfactory#v1.33.0`。

`openfactory new` 已把构件就位：写明工作怎么走的 `AGENTS.md`、指向它的 Claude Code 文件、`factory/`（每个角色、每个工作流各一页）、`.claude/agents/` 里每个角色一个文件，以及 `.gitignore`。它还启动了 Git。你的任务很短：

1. **确认它们都在**（`git status`）。有一个因为沙箱拒绝而缺失？命令打印了它的文本：你自己写出来。Git 没启动？由对方运行 `git init`。这不会卡住其他任何东西。
2. **让它们保持原样。** "First job" 那部分在等程序，而 "How we work" 从第一次改动起就生效。
3. **运行审计**（`openfactory`）。那些需要程序的行，在第一个任务做完之前会失败。这是对的：留着它们，别为了通过而写任何回答或空文件。
4. **用几行汇报：** 现在有什么、多少行通过、其余随程序而来、一旦检查变绿且一个第二个 agent 没发现未决之事，agent 就自行合并，以及任何在等他们的东西。说明一旦新文件提交，`openfactory lead` 会打开一个与负责人的对话。以这句结尾：
   **"你想构建什么？"**
