# Antigravity CLI

Antigravity CLI 如何做到 [标准](../STANDARD.md) 所要求的事。Checked against https://antigravity.google/docs on 2026-12-26.

| 标准要求什么 | 在 Antigravity CLI 里 |
|---|---|
| 指令 | `AGENTS.md` 或 `GEMINI.md`，从它启动所在的文件夹一直到仓库顶层 |
| 针对某一部分代码的规则 | `.agents/rules/<name>.md`。如果它顶部的那些事实缺失，或者带一个它不认识的 `trigger`，这条规则会被一声不响地丢掉。 |
| 可重复的活 | `.agents/skills/<name>/SKILL.md` |
| 安全的动作直接跑，危险的停下 | 权限规则（deny 胜过 ask，ask 胜过 allow）和它的模式，由每个人各自设定。`.agents/hooks.json` 里的一个 `PreToolUse` hook 可以拒绝，但一个崩溃的 hook 会让动作放行。 |
| 团队的工具 | `.agents/mcp_config.json` 里的 `mcpServers` |
| 角色分开 | 通过 `AGENTS.md` 用 `factory/roles/`，或者 `.agents/agents/<role>.md` |
| 由第二个 agent 审查 | 再跑一遍，只给它读这次改动。或者在 CI 里跑。 |
| 按计划做维护 | 一个定时的 CI 任务 |
| 合上电脑也能干活 | 它的远程 agent，或者 CI |

**值得知道**
- Google 自家的套餐已经从 Gemini CLI 移到了这里。Gemini CLI 用一个 key 仍然能用。
- 它把登录信息存在电脑的 keychain 里，所以到目前为止 OpenFactory 把每台电脑认作一个 Antigravity 账号。

**它的 hook 与 [factory 的规则](../docs/factory.md#a-rule-that-holds-by-itself)**
- 2026-12-30 查阅，https://antigravity.google/docs/hooks/：`PreToolUse` 会拿到带 `name` 和 `args` 的 `toolCall`，`run_command` 用 `CommandLine`，`write_file` 和 `edit_file` 用 `Path`。只有在退出码为 0、
  且输出上是 `{"decision":"deny","reason":"..."}` 时它才拒绝。崩溃、任何其他退出码、超时，或一个不是 JSON 的回答，都会让动作放行。一个还没人信任过的文件夹会挡住项目的 hook。
- 在 Windows 上，我们在一件事发生之前就把相应的规则算作没被守住：那里的 hook 通过 `cmd.exe` 运行，它不会填入我们那个 `$(git ...)`，而且没人能试。步骤结束后对文件的检查照旧。
- **我们没有试过。**

**自己干活**
- 在对话里让它自己干活（`shift tab`）：`--mode auto`。2026-12-31 查阅，https://antigravity.google/docs/cli/reference/：命令在它的 sandbox 里运行，sandbox 之外的会被检查。仍然需要说是的那些会被拒绝。它在 business 和 enterprise 账号里没有：那些停留在默认模式。**我们没有试过。**

## What the audit reads

```json
{
  "id": "antigravity",
  "name": "Antigravity CLI",
  "command": "agy",
  "account": { "signIn": ["login"], "signOut": ["logout"], "state": ["login", "--status"], "usage": ["usage", "--json"] },
  "chat": { "model": "--model", "models": [], "list": ["models"],
    "ask": { "as": "event", "first": ["--mode", "accept-edits", "--disable-slash-commands"], "next": ["--mode", "accept-edits", "--disable-slash-commands", "--conversation", "{session}"], "last": ["--input-format", "stream-json", "--output-format", "stream-json"],
      "alone": { "first": ["--mode", "auto", "--disable-slash-commands"], "next": ["--mode", "auto", "--disable-slash-commands", "--conversation", "{session}"] } } },
  "docs": "https://antigravity.google/docs/",
  "uses": ["(^|/)\\.agents/(rules/|hooks\\.json$|mcp_config\\.json$)"],
  "instructions": ["AGENTS.md", "GEMINI.md"],
  "sharesAgentsMd": "native",
  "rules": "(^|/)\\.agents/rules/[^/]+\\.md$",
  "skills": "(^|/)\\.agents/skills/[^/]+/SKILL\\.md$",
  "stops": [{ "file": "(^|/)\\.agents/hooks\\.json$", "text": "\"PreToolUse\"" }],
  "hooks": "(^|/)\\.agents/hooks\\.json$",
  "tools": [{ "file": "(^|/)\\.agents/mcp_config\\.json$", "key": "mcpServers" }],
  "ci": "\\bagy\\s+(-p|--print|--prompt)\\b|antigravity\\.google/cli",
  "holds": {"file": ".agents/hooks.json", "at": ["openfactory", "PreToolUse"], "entry": {"matcher": "run_command|write_file|edit_file", "hooks": [{"type": "command", "command": "node \"$(git rev-parse --show-toplevel)/{from}{script}\"", "timeout": 15}]}, "off": {"at": ["openfactory", "enabled"], "is": false}, "windows": false, "person": "trust this folder where Antigravity asks for it. Until then it blocks the hook."}
}
```
