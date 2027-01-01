# Claude Code

Claude Code 如何做到 [标准](../STANDARD.md) 所要求的事。Checked against https://code.claude.com/docs on 2026-12-24.

| 标准要求什么 | 在 Claude Code 里 |
|---|---|
| 指令 | `CLAUDE.md`。只有在没有 `CLAUDE.md` 时它才会自己去读 `AGENTS.md`，所以两者都在时，`CLAUDE.md` 里需要一行 `@AGENTS.md`。 |
| 针对某一部分代码的规则 | `.claude/rules/<topic>.md`，在 frontmatter 里写 `paths:` |
| 可重复的活 | `.claude/skills/<name>/SKILL.md`，用一个 `description` 说明什么时候用它 |
| 安全的动作直接跑，危险的停下 | `.claude/settings.json` 里的 `permissions.allow`、`ask` 和 `deny`。其余由 auto 模式决定，而且只在本人自己的 `~/.claude/settings.json` 里生效：写在项目文件里会被忽略。 |
| 团队的工具 | `.mcp.json`，用 `${VARIABLE}` 代替任何密钥。本人用 `/mcp` 登录。 |
| 角色分开 | `.claude/agents/<role>.md`。`disallowedTools` 会整个拿走工具：那里写 `Bash(git push*)` 会移除整个 Bash。用 `openfactory lead` 启动负责人。 |
| 由第二个 agent 审查 | 在 pull request 之前用 `/code-review`，任何套餐都行。在 Team 和 Enterprise 套餐里，owner 可以为这个仓库开启 Code Review。 |
| 按计划做维护 | `/schedule`，或 https://claude.ai/code/routines。两者都不会出现在仓库里。 |
| 合上电脑也能干活 | 在 https://claude.ai/code 上的一个云端会话，从一份全新的 clone 启动 |

**值得知道**
- 在往 `.claude/` 以及 `.mcp.json` 这样的少数文件里写之前，它会先问本人，而项目设置关不掉
  这一点。没人来点确认？那就继续做其余所有事，把这个文件的内容放在 "Waiting on you" 下面。*"Yes, and allow Claude to edit files in this project's .claude folder for
  this session"* 回答一次就够了。
- hook 用 `"$CLAUDE_PROJECT_DIR"/.claude/hooks/...` 指向脚本，所以从任何文件夹都能运行。
- 改 `~/.claude/settings.json` 会影响那台机器上的每个项目。要说明这一点，而且只有在本人点头之后才这么做。

**它的对话作为 [负责人](../docs/run.md#talk-with-the-one-who-leads)**
- 2026-12-30 查阅，https://code.claude.com/docs/en/permissions：`ask` 下面的一条规则会在每种模式里都问本人，在 auto 模式里也一样，而且胜过一条放行的规则。它会把用 `&&` 连起来的命令逐段来看。同一条命令
  换一种写法就认不出来，所以那不是一堵墙。`--append-system-prompt` 和 `--settings` 只对那次对话有效，而且不会写任何文件。
- 2026-12-30 在 Mac 上用 2.1.358、在 auto 模式下试过：每次 `openfactory answer` 之前它都会问，包括带两行文本的那次，而一个 "No" 就让它没有运行。

**它的 hook 与 [factory 的规则](../docs/factory.md#a-rule-that-holds-by-itself)**
- 2026-12-30 查阅，https://code.claude.com/docs/en/hooks：`PreToolUse` 会以 `tool_name` 和 `tool_input` 拿到工具，里面有 `command`、`file_path` 或 `notebook_path`，当它是 `.claude/agents/` 里某一个时，还会以 `agent_type` 拿到那个 agent 的名字。
  退出码 2 表示拒绝，Claude 会听到错误输出上打印的内容。任何其他退出码、崩溃或超时都会让动作放行。
- 2026-12-30 用 2.1.358、`claude -p` 在一个一次性项目里、以及作为 `openfactory run` 的一个步骤试过：一条无害的命令和一次编辑被拒绝了，Claude 复述了原因。另一条命令通过了。那里不需要对 hook 说是。
- 同一天在一个位于更大仓库某个文件夹里的项目里试过：从那个文件夹启动时，Claude 的那条命令被拒绝。从仓库顶层启动时，它没有读下面那个文件夹的设置，命令就通过了。

## What the audit reads

```json
{
  "id": "claude-code",
  "name": "Claude Code",
  "command": "claude",
  "tested": "2.1.358",
  "run": { "builder": ["-p", "{task}", "--permission-mode", "auto", "--strict-mcp-config", "--disallowedTools", "Bash(gh pr merge:*),Bash(gh release:*),Bash(npm publish:*)"], "reviewer": ["-p", "{task}", "--permission-mode", "auto", "--strict-mcp-config", "--disallowedTools", "Edit,Write,NotebookEdit,Bash(gh pr merge:*),Bash(gh release:*),Bash(npm publish:*)"],
    "events": ["--output-format", "stream-json", "--verbose"],
    "resume": { "builder": ["-p", "{task}", "--resume", "{session}", "--permission-mode", "auto", "--strict-mcp-config", "--disallowedTools", "Bash(gh pr merge:*),Bash(gh release:*),Bash(npm publish:*)"], "reviewer": ["-p", "{task}", "--resume", "{session}", "--permission-mode", "auto", "--strict-mcp-config", "--disallowedTools", "Edit,Write,NotebookEdit,Bash(gh pr merge:*),Bash(gh release:*),Bash(npm publish:*)"] } },
  "account": { "home": "CLAUDE_CONFIG_DIR", "usual": ".claude", "signs": ".claude.json", "counts": "projects", "signIn": ["auth", "login"], "signOut": ["auth", "logout"], "keys": ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "CLAUDE_CODE_OAUTH_TOKEN"], "state": ["auth", "status", "--json"], "usage": ["-p", "/usage", "--output-format", "json", "--strict-mcp-config", "--no-session-persistence"] },
  "chat": { "model": "--model", "models": ["opus", "sonnet", "haiku", "fable"], "newest": true, "words": true,
    "list": ["-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--no-session-persistence", "--strict-mcp-config", "--setting-sources", "project"],
    "say": "{\"type\":\"control_request\",\"request_id\":\"models\",\"request\":{\"subtype\":\"initialize\"}}",
    "ask": { "first": ["-p", "--session-id", "{session}"], "next": ["-p", "--resume", "{session}"], "last": ["--output-format", "stream-json", "--verbose", "--include-partial-messages", "--permission-mode", "acceptEdits"], "allow": "--allowedTools",
      "alone": { "last": ["--output-format", "stream-json", "--verbose", "--include-partial-messages", "--permission-mode", "auto"] } } },
  "lead": { "open": ["{first}", "--append-system-prompt", "{words}", "--settings", "{\"permissions\":{\"ask\":{asks}}}", "--disallowedTools", "Edit,Write,NotebookEdit"], "asks": ["Bash({command})", "Monitor({command})"] },
  "places": ["~/.local/bin/claude"],
  "install": { "unix": "curl -fsSL https://claude.ai/install.sh | bash", "windows": "irm https://claude.ai/install.ps1 | iex" },
  "docs": "https://code.claude.com/docs/en/",
  "uses": ["(^|/)CLAUDE(\\.local)?\\.md$", "(^|/)\\.claude/(settings(\\.local)?\\.json|(rules|skills|agents|commands|hooks)/)"],
  "instructions": ["CLAUDE.md", ".claude/CLAUDE.md"],
  "sharesAgentsMd": "import",
  "rules": "(^|/)\\.claude/rules/.+\\.md$",
  "skills": "(^|/)\\.claude/skills/[^/]+/SKILL\\.md$",
  "commands": "(^|/)\\.claude/commands/.+\\.md$",
  "subagents": "(^|/)\\.claude/agents/.+\\.md$",
  "skillFields": ["name", "description", "when_to_use", "argument-hint", "arguments", "disable-model-invocation", "user-invocable", "allowed-tools", "disallowed-tools", "model", "effort", "context", "agent", "background", "hooks", "paths", "shell", "metadata", "license", "compatibility"],
  "subagentFields": ["name", "description", "tools", "disallowedTools", "model", "permissionMode", "maxTurns", "autoCompactWindow", "skills", "mcpServers", "hooks", "memory", "background", "omitClaudeMd", "effort", "isolation", "color", "initialPrompt", "experimental"],
  "roleFile": { "path": ".claude/agents/{role}.md", "blocks": ["Edit", "Write", "NotebookEdit"] },
  "readOnlyWhen": { "permissionMode": "plan" },
  "subagentRequires": ["name", "description"],
  "wholeToolOnly": "disallowedTools",
  "editTools": ["Edit", "Write"],
  "maxDescription": 1536,
  "settings": "(^|/)\\.claude/settings(\\.local)?\\.json$",
  "personalSettings": "\\.local\\.json$",
  "ignoredSettings": [{ "path": "permissions.defaultMode", "values": ["auto", "bypassPermissions"], "worksFrom": "~/.claude/settings.json" }],
  "allowList": "permissions.allow",
  "keeps": [{ "file": "(^|/)\\.claude/settings\\.json$", "key": "permissions" }],
  "allowsAll": "^Bash(\\(\\*?\\))?$",
  "stops": [{ "file": "(^|/)\\.claude/settings\\.json$", "text": "\"(deny|ask)\"\\s*:\\s*\\[\\s*\"|\"PreToolUse\"" }],
  "hooks": "(^|/)\\.claude/settings(\\.local)?\\.json$",
  "hookEvents": ["SessionStart", "Setup", "InstructionsLoaded", "UserPromptSubmit", "UserPromptExpansion", "PreSkillShellCommand", "MessageDisplay", "PreToolUse", "PermissionRequest", "PostToolUse", "PostToolUseFailure", "PostToolBatch", "PermissionDenied", "Notification", "SubagentStart", "SubagentStop", "TaskCreated", "TaskCompleted", "Stop", "StopFailure", "Interrupt", "TeammateIdle", "ConfigChange", "CwdChanged", "DirectoryAdded", "FileChanged", "WorktreeCreate", "WorktreeRemove", "PreCompact", "PostCompact", "PreModelSwitch", "PostModelSwitch", "SessionEnd", "Elicitation", "ElicitationResult"],
  "tools": [{ "file": "(^|/)\\.mcp\\.json$", "key": "mcpServers" }],
  "ci": "claude-code-action|\\bclaude\\s+(-p|--print)\\b|@anthropic-ai/claude-code",
  "review": "(?<![\\w./-])/(code-)?review(?![\\w/-])",
  "reviewRules": ["REVIEW.md"],
  "holds": {"file": ".claude/settings.json", "at": ["hooks", "PreToolUse"], "entry": {"matcher": "Bash|PowerShell|Monitor|Edit|Write|NotebookEdit", "hooks": [{"type": "command", "command": "node \"$CLAUDE_PROJECT_DIR\"/{script}", "timeout": 15}]}, "off": {"at": ["disableAllHooks"], "is": true}}
}
```
