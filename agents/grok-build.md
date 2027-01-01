# Grok Build (with Cursor)

Grok Build 如何做到 [标准](../STANDARD.md) 所要求的事。Cursor 的文档现在在这里领头，而这个产品仍然读
`.cursor/`。Checked against https://docs.grok.com/build on 2026-12-24.

| 标准要求什么 | 在 Grok Build 里 |
|---|---|
| 指令 | `AGENTS.md`。终端也会读 `CLAUDE.md`。 |
| 针对某一部分代码的规则 | 带 `globs` 的 `.cursor/rules/<topic>.mdc`，或者那个文件夹里的一个 `AGENTS.md`。应用会忽略 `.cursor/rules/` 里一个普通的 `.md`。 |
| 可重复的活 | 应用里的 `.agents/skills/` 或 `.cursor/skills/`，终端里的 `.grok/skills/` |
| 安全的动作直接跑，危险的停下 | `.cursor/permissions.json` 列出哪些不用点击就能运行。`.cursor/hooks.json` 里的 hook 可以拒绝。终端的默认模式只在本人自己的 `~/.grok/config.toml` 里生效。 |
| 团队的工具 | `.cursor/mcp.json`。终端也会读它。 |
| 由第二个 agent 审查 | Bugbot，在 dashboard 里按仓库开启。它的规则放在 `.cursor/BUGBOT.md`。 |
| 按计划做维护 | Automations，在 https://cursor.com/automations。它们不会出现在仓库里。 |
| 合上电脑也能干活 | 云端 agent，在 `.cursor/environment.json` 里设置 |

**它的 hook 与 [factory 的规则](../docs/factory.md#a-rule-that-holds-by-itself)**
- 2026-12-30 查阅，https://docs.grok.com/build/agents-window/hooks 和 https://docs.grok.com/build/features/hooks：`.cursor/hooks.json` 里的 `preToolUse` 会为 `Shell`、`Write` 和 `Delete` 运行，从项目顶层开始。应用用
  `{"permission":"deny"}` 拒绝，终端用 `{"decision":"deny"}` 拒绝，两者也都用退出码 2 拒绝。崩溃或超时会让动作放行。终端也会读应用的那个文件，前提是本人用 `/hooks-trust` 信任了那个文件夹。
- 那里没说的：在 `Write` 和 `Delete` 里文件的路径叫什么，所以脚本会接受任何一个常见的名字。
- 当它被允许时，脚本什么都不打印，以退出码 0 结束。在应用里，一个不是 JSON 或形式不对的回答会拦截，无论 `failClosed` 怎么说，而 `permission` 没被标为可选，所以 `{}` 可能拦截一切。
  没有输出只在设了 `failClosed` 时才拦截，而我们的那条没有设它。在终端里只有 `deny` 会拦截。
- **我们没有试过。**

**自己干活**
- 在对话里让它自己干活（`shift tab`）：`--permission-mode auto`。2026-12-31 查阅，https://docs.grok.com/build/features/permissions 以及 xai-org/grok-build 里的用户指南：一个分类器会批准安全的东西。在没人能回答的地方，比如这里的一次对话，一个它不批准的调用会失败，而 Grok 会被告知这一点。**我们没有试过。**

## What the audit reads

```json
{
  "id": "grok-build",
  "name": "Grok Build",
  "command": "cursor-agent",
  "account": { "command": "grok", "home": "GROK_HOME", "signIn": ["login"], "signOut": ["logout"], "keys": ["XAI_API_KEY"], "asks": { "with": ["agent", "stdio"], "plan": "_x.ai/billing" } },
  "chat": { "model": "--model", "models": [], "list": ["models"],
    "ask": { "first": ["--no-auto-update", "--permission-mode", "acceptEdits", "--session-id", "{session}"], "next": ["--no-auto-update", "--permission-mode", "acceptEdits", "--resume", "{session}"], "last": ["--output-format", "streaming-json", "--prompt-file", "{words}"],
      "alone": { "first": ["--no-auto-update", "--permission-mode", "auto", "--session-id", "{session}"], "next": ["--no-auto-update", "--permission-mode", "auto", "--resume", "{session}"] } } },
  "install": { "unix": "curl -fsSL https://x.ai/cli/unified/install.sh | bash", "windows": "irm https://x.ai/cli/unified/install.ps1 | iex" },
  "docs": "https://docs.grok.com/build/",
  "uses": ["(^|/)\\.(cursor|grok)/", "^\\.cursorrules$"],
  "instructions": ["AGENTS.md"],
  "alsoReads": ["CLAUDE.md"],
  "sharesAgentsMd": "native",
  "rules": "(^|/)\\.cursor/rules/.+\\.mdc$",
  "skills": "(^|/)\\.(agents|cursor|grok)/skills/[^/]+/SKILL\\.md$",
  "stops": [
    { "file": "(^|/)\\.cursor/permissions\\.json$", "text": "terminalAllowlist|autoRun" },
    { "file": "(^|/)\\.cursor/hooks\\.json$", "text": "beforeShellExecution|preToolUse|beforeMCPExecution" }
  ],
  "hooks": "(^|/)\\.cursor/hooks\\.json$",
  "tools": [{ "file": "(^|/)\\.cursor/mcp\\.json$", "key": "mcpServers" }, { "file": "(^|/)\\.grok/config\\.toml$", "key": "mcp_servers" }],
  "ci": "\\bcursor-agent\\b|cursor\\.com/install|\\bgrok\\s+-p\\b",
  "review": "bugbot run|cursor review",
  "reviewRules": [".cursor/BUGBOT.md"],
  "holds": {"file": ".cursor/hooks.json", "at": ["hooks", "preToolUse"], "first": {"version": 1}, "entry": {"matcher": "Shell|Write|Delete", "command": "node {script}", "timeout": 15}, "person": "trust this folder in the app. In the terminal, type /hooks-trust once."}
}
```
