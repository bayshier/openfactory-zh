# Codex

Codex 如何做到 [标准](../STANDARD.md) 所要求的事。Checked against https://learn.chatgpt.com/docs on 2026-12-24.

| 标准要求什么 | 在 Codex 里 |
|---|---|
| 指令 | `AGENTS.md`，从顶层文件夹一路到它工作所在的那个文件夹。累计到 32 KiB 它就停止再加文件，而且不告诉任何人。 |
| 针对某一部分代码的规则 | 那个文件夹里的一个 `AGENTS.md` |
| 可重复的活 | `.agents/skills/<name>/SKILL.md`，带 `name` 和 `description`。命令行只把名字展示给模型，所以名字必须说清这件活。 |
| 安全的动作直接跑，危险的停下 | 一个 sandbox 和一条审批策略，在 `.codex/config.toml` 里。针对单条命令的规则放在 `.codex/rules/*.rules`，写成 `allow`、`prompt` 或 `forbidden`。 |
| 团队的工具 | `.codex/config.toml` 里的 `[mcp_servers.<name>]` |
| 角色分开 | 通过 `AGENTS.md` 用 `factory/roles/`，或者 `.codex/agents/<role>.toml`，带 `name`、`description` 和 `developer_instructions`。这样的文件收窄不了 sandbox："edits nothing" 在那里是一条规则，不是一道拦截。 |
| 由第二个 agent 审查 | 在 pull request 上用 `@codex review`，或者从 https://chatgpt.com/settings/code-review 来的自动审查。它会遵循 `AGENTS.md` 里一个 `## Code Review Rules` 小节。 |
| 按计划做维护 | ChatGPT 网页版或桌面应用里的定时任务。命令行造不出它们。它们不会出现在仓库里。 |
| 合上电脑也能干活 | 云端 Codex，从一个已连接的 GitHub 仓库来 |

**值得知道**
- 项目里的 `.codex/` 只有在本人把该项目标为受信任之后才算数，而每个新增或改动的 hook
  在运行前都需要他们过目。
- 它的 sandbox 可能拒绝 `git init`（2026-12-24 见到）。那就由本人来跑那一条命令，其余一切照常继续。
- 网络访问关着时（那是默认），它的 sandbox 不让任何程序打开端口（2026-12-24 见到：`listen EPERM`）。一个要启动
  服务器的检查在那里会失败，而这说明不了项目的任何问题。把它放在 "Waiting on you" 下面：他们可以让那一条命令在 sandbox 之外运行。
  绝不要让检查跳过那一部分，也绝没有他们的同意就打开网络访问。

**它的 hook 与 [factory 的规则](../docs/factory.md#a-rule-that-holds-by-itself)**
- 2026-12-30 查阅，https://learn.chatgpt.com/docs/hooks：`PreToolUse` 会以 `tool_name` 拿到 `Bash` 或 `apply_patch`，命令或整个补丁在 `tool_input.command` 里。退出码 2 会拒绝，并带上错误输出上打印的内容。
  项目的 hook 只有在本人信任该项目、并用 `/hooks` 恰好允许了这个 hook 之后才运行。对于这台电脑上的一个 hook，崩溃会怎样那里没有说。
- 在 Windows 上，我们在一件事发生之前就把相应的规则算作没被守住：那里用哪个 shell 运行 hook 没有说明，我们的脚本需要一个能填入 `$(git ...)` 的 shell，而且没人能试。步骤结束后对文件的检查照旧。
- 2026-12-30 用 0.178.0-alpha.5 试过。程序是真家伙，在一个它自己的 home 文件夹里，那个文件夹信任了一个一次性项目。一个小本地服务器给出模型的回答，所以这一部分没有用到登录，而 `--dangerously-bypass-hook-trust` 代替了
  `/hooks` 里的那个"是"。一条命令和一个补丁被拒绝了，从它的 `exec` 工具、从 shell 里的 `apply_patch`、以及在一个链接的 worktree 里也都是。一个崩溃的 hook 让命令通过了，而一个没人允许过的 hook 被一声不响地跳过了。
- 同一天用一次真登录、按 `openfactory run` 启动它的方式（`--ignore-user-config`）试过：那里的项目 hook 不运行。步骤结束后对文件的检查发现了那次被拒绝的编辑。
- 那天又试了一次：项目里的一个脚本写了那个被拒绝的文件，于是这一步失败了，在一个位于更大仓库某个文件夹里的项目中也一样。当它的会话被告知去纠正时，Codex 把那个文件撤回了，一个重做这一步的新会话也如此。有一个任务说"跑脚本然后结束"的，把文件留下了，那一步也失败了。

**它的对话作为 [负责人](../docs/run.md#talk-with-the-one-who-leads)**
- 2026-12-30 查阅，https://learn.chatgpt.com/docs/config-file/config-reference：`developer_instructions` 会往一个会话里加话，而 `-c` 为单个会话设置它。一条在命令前先问的规则
  只能来自一个 `.rules` 文件，所以我们这边没有任何东西能为一次对话加上这样一条。这就是为什么本人的命令在那里被拒绝。
- 2026-12-30 用 0.167.0 试过：`codex exec` 会遵循这样给进去的话。对话本身没有试过。

**自己干活**
- 在对话里让它自己干活（`shift tab`）：`codex exec --approve-for-me`。它会让自己的一个审查者去检查那些要离开 sandbox 的步骤，而 codex 会把它和 `--sandbox` 一起拒绝。2026-12-31 用 0.167.0 试过：新建的对话和继续的对话都接受这个选项。带着它跑完整个回答没有试过。一个更旧的 Codex 可能不认识它。

## What the audit reads

```json
{
  "id": "codex",
  "name": "Codex",
  "command": "codex",
  "tested": "0.178.0-alpha.5",
  "run": { "builder": ["exec", "--ignore-user-config", "--sandbox", "workspace-write", "{task}"], "reviewer": ["exec", "--ignore-user-config", "--sandbox", "read-only", "{task}"],
    "events": ["--json"],
    "resume": { "builder": ["exec", "--ignore-user-config", "--sandbox", "workspace-write", "resume", "{session}", "{task}"], "reviewer": ["exec", "--ignore-user-config", "--sandbox", "read-only", "resume", "{session}", "{task}"] } },
  "account": { "home": "CODEX_HOME", "usual": ".codex", "signs": "auth.json", "signIn": ["login"], "signOut": ["logout"], "keys": ["CODEX_API_KEY", "CODEX_ACCESS_TOKEN"], "state": ["login", "status"], "log": "sessions", "server": ["app-server"] },
  "chat": { "model": "--model", "models": [], "list": ["debug", "models"], "words": true,
    "ask": { "first": ["exec", "--sandbox", "workspace-write", "--skip-git-repo-check"], "next": ["exec", "--sandbox", "workspace-write", "resume", "{session}", "--skip-git-repo-check"], "last": ["--json", "-"],
      "alone": { "first": ["exec", "--approve-for-me", "--skip-git-repo-check"], "next": ["exec", "--approve-for-me", "resume", "{session}", "--skip-git-repo-check"] } } },
  "lead": { "open": ["-c", "developer_instructions={quoted}", "{first}"] },
  "places": ["/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex"],
  "install": { "unix": "npm install -g @openai/codex", "windows": "npm install -g @openai/codex" },
  "docs": "https://learn.chatgpt.com/docs/",
  "uses": ["(^|/)\\.codex/(config\\.toml|hooks\\.json|rules/|agents/|hooks/)", "(^|/)AGENTS\\.override\\.md$"],
  "instructions": ["AGENTS.md"],
  "sharesAgentsMd": "native",
  "maxInstructionBytes": 32768,
  "skills": "(^|/)\\.agents/skills/[^/]+/SKILL\\.md$",
  "stops": [
    { "file": "(^|/)\\.codex/rules/.+\\.rules$", "text": "decision\\s*=\\s*\"(prompt|forbidden)\"" },
    { "file": "(^|/)\\.codex/config\\.toml$", "text": "^\\s*(approval_policy|sandbox_mode|default_permissions)\\s*=(?!\\s*[\"']\\s*(danger|never))" },
    { "file": "(^|/)\\.codex/hooks\\.json$", "text": "\"PreToolUse\"" }
  ],
  "keeps": [{ "file": "(^|/)\\.codex/rules/.+\\.rules$" }],
  "hooks": "(^|/)\\.codex/hooks\\.json$",
  "hookEvents": ["SessionStart", "SessionEnd", "UserPromptSubmit", "PreToolUse", "PermissionRequest", "PostToolUse", "PreCompact", "PostCompact", "PreModelRequest", "PostModelRequest", "SubagentStart", "SubagentStop", "Stop"],
  "tools": [{ "file": "(^|/)\\.codex/config\\.toml$", "key": "mcp_servers" }],
  "ci": "openai/codex-action|\\bcodex\\s+exec\\b|@openai/codex",
  "review": "@codex review|^#+ Code Review Rules",
  "holds": {"file": ".codex/hooks.json", "at": ["hooks", "PreToolUse"], "entry": {"matcher": "Bash|apply_patch", "hooks": [{"type": "command", "command": "node \"$(git rev-parse --show-toplevel)/{from}{script}\"", "timeout": 15}]}, "steps": false, "windows": false, "person": "start Codex in this project, say that you trust it, then type /hooks and allow this hook. Until then Codex passes it over."}
}
```
