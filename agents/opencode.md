# OpenCode

OpenCode 如何做到 [标准](../STANDARD.md) 所要求的事。Checked against https://opencode.ai/docs on 2026-12-24.

| 标准要求什么 | 在 OpenCode 里 |
|---|---|
| 指令 | `AGENTS.md`。在一个没有它的文件夹里，它读 `CLAUDE.md`。 |
| 针对某一部分代码的规则 | 那个文件夹里的一个 `AGENTS.md`，在它读到那里某个文件时加载 |
| 可重复的活 | `.opencode/skills/`、`.agents/skills/` 或 `.claude/skills/`，各自是带 `description` 的 `<name>/SKILL.md` |
| 安全的动作直接跑，危险的停下 | `opencode.json` 里的 `permissions`：`allow`、`ask` 或 `deny`。最后一条匹配上的规则胜出。 |
| 团队的工具 | `opencode.json` 里的 `mcp.servers`（第 1 版里直接是 `mcp`） |
| 角色分开 | `.opencode/agents/<role>.md`，带拒绝 `edit` 的 `permissions` 规则 |
| 由第二个 agent 审查 | 它的 GitHub action，在 `pull_request` 上 |
| 按计划做维护 | 它的 GitHub action，在 `schedule` 上 |
| 合上电脑也能干活 | 同一个 GitHub action |

**它的 hook 与 [factory 的规则](../docs/factory.md#a-rule-that-holds-by-itself)**
- 2026-12-30 查阅，https://opencode.ai/docs/plugins 和 https://opencode.ai/docs/permissions：它的设置里没有一个能在工具运行前先问的程序的名字。那需要一个 plugin，所以这里守不住一条 `Command`，而一次 `Edit` 会在 OpenFactory 启动的那个步骤
  之后才被发现。同样的拒绝可以手工写在它的 `permissions` 里。

**自己干活**
- 在对话里让它自己干活（`shift tab`）：`opencode run --auto`。2026-12-31 查阅，https://opencode.ai/docs/permissions：它会批准设置没有拒绝的一切，而且事先没有任何东西检查一个步骤。所以屏幕上写着 "approves everything"。

## What the audit reads

```json
{
  "id": "opencode",
  "name": "OpenCode",
  "command": "opencode",
  "chat": { "model": "--model", "models": [], "list": ["models"], "ask": { "first": ["run", "--format", "json"], "next": ["run", "--format", "json", "--session", "{session}"],
      "alone": { "says": "approves everything", "first": ["run", "--auto", "--format", "json"], "next": ["run", "--auto", "--format", "json", "--session", "{session}"] } } },
  "install": { "unix": "npm install -g @opencode/cli", "windows": "npm install -g @opencode/cli" },
  "docs": "https://opencode.ai/docs/",
  "uses": ["(^|/)opencode\\.jsonc?$", "(^|/)\\.opencode/"],
  "instructions": ["AGENTS.md"],
  "alsoReads": ["CLAUDE.md"],
  "sharesAgentsMd": "native",
  "skills": "(^|/)\\.(opencode|agents|claude)/skills/(?:[^/]+/)*SKILL\\.md$",
  "stops": [{ "file": "(^|/)opencode\\.jsonc?$", "text": "\"(ask|deny)\"" }],
  "tools": [{ "file": "(^|/)opencode\\.jsonc?$", "key": "mcp" }],
  "ci": "opencode/github@|\\bopencode\\s+run\\b|(npm|npx|pnpm|bun|bunx)\\b[^\\n]*\\bopencode-ai\\b"
}
```
