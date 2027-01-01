# Gemini CLI

Gemini CLI 如何做到 [标准](../STANDARD.md) 所要求的事。Checked against
https://github.com/google-gemini/gemini-cli/tree/main/docs on 2026-12-24.

| 标准要求什么 | 在 Gemini CLI 里 |
|---|---|
| 指令 | `GEMINI.md`。在你明说之前它不读 `AGENTS.md`：在 `.gemini/settings.json` 里写 `{ "context": { "fileName": ["AGENTS.md", "GEMINI.md"] } }`，或者在 `GEMINI.md` 里写一行 `@AGENTS.md`。 |
| 针对某一部分代码的规则 | 那个文件夹里的一个 `GEMINI.md` |
| 可重复的活 | `.agents/skills/<name>/SKILL.md` 或 `.gemini/skills/` |
| 安全的动作直接跑，危险的停下 | 策略，但只从本人自己的 `~/.gemini/policies/`：项目的 `.gemini/policies/` 是被关掉的。`.gemini/settings.json` 里的 hook 可以拒绝。 |
| 团队的工具 | `.gemini/settings.json` 里的 `mcpServers` |
| 角色分开 | `.gemini/agents/<role>.md`。`tools` 列出它可以使用的一切。 |
| 由第二个 agent 审查 | 没有内置。在 CI 里跑。 |
| 按计划做维护 | 没有内置。从一个定时的 CI 任务跑。 |
| 合上电脑也能干活 | 没有内置。在 CI 里跑。 |

**它的 hook 与 [factory 的规则](../docs/factory.md#a-rule-that-holds-by-itself)**
- 2026-12-30 查阅，那里的 `docs/hooks/`：`BeforeTool` 会拿到 `tool_name` 和 `tool_input`，`run_shell_command` 用 `command`，`write_file` 和 `replace` 用 `file_path`。退出码 2 会拒绝，并带上错误输出上打印的内容，而任何
  其他退出码会带着一句警告放行。它的 `timeout` 以毫秒计。超时会造成什么没有说。在启用了受信任文件夹的地方，一个不受信任的项目的设置不会被读取。
- **我们没有试过。**

## What the audit reads

```json
{
  "id": "gemini-cli",
  "name": "Gemini CLI",
  "command": "gemini",
  "account": { "home": "GEMINI_CLI_HOME", "signIn": [], "keys": ["GEMINI_API_KEY", "GOOGLE_API_KEY"] },
  "chat": { "model": "--model", "models": ["auto", "gemini-3.1-pro-preview", "gemini-3-pro-preview", "gemini-3.8-flash", "gemini-3.5-flash", "gemini-3-flash-preview", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.5-flash-lite"], "words": true },
  "install": { "unix": "npm install -g @google/gemini-cli", "windows": "npm install -g @google/gemini-cli" },
  "docs": "https://github.com/google-gemini/gemini-cli/blob/main/docs/",
  "uses": ["(^|/)GEMINI\\.md$", "(^|/)\\.gemini/(settings\\.json|commands/|skills/|agents/|hooks/)"],
  "instructions": ["GEMINI.md"],
  "sharesAgentsMd": "import",
  "sharesAgentsMdSetting": { "file": ".gemini/settings.json", "text": "\"fileName\"[^\\]}]*AGENTS\\.md" },
  "skills": "(^|/)\\.(agents|gemini)/skills/[^/]+/SKILL\\.md$",
  "settings": "(^|/)\\.gemini/settings\\.json$",
  "stops": [{ "file": "(^|/)\\.gemini/settings\\.json$", "text": "\"BeforeTool\"" }],
  "tools": [{ "file": "(^|/)\\.gemini/settings\\.json$", "key": "mcpServers" }],
  "ci": "run-gemini-cli|\\bgemini\\s+(-p|--prompt)\\b|@google/gemini-cli",
  "holds": {"file": ".gemini/settings.json", "at": ["hooks", "BeforeTool"], "entry": {"matcher": "run_shell_command|write_file|replace", "hooks": [{"name": "openfactory-rules", "type": "command", "command": "node \"$GEMINI_PROJECT_DIR\"/{script}", "timeout": 15000}]}, "person": "trust this folder where Gemini CLI asks for it. It warns once about a new hook."}
}
```
