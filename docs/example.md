# A real setup, before and after

一个管理笔记的小型命令行工具，配上一套已经过时的设置。2026 年 12 月 24 日，Codex 在 `gpt-6-luna`、高推理强度下，
从一条消息把它设置好，用的是 1.1.0 版，全程没有问题。这个项目是虚构的。文件和最终结果都是实际跑出来的。
**一个测试会在下面的文件上运行审计**，并期望得到同样的两个分数。

<img src="../assets/setup-page.webp" width="100%" alt="一个小型样例项目的屏幕 Setup 页面。Before the setup, 0 of 9 rows hold：一条并不存在的 lint 命令、一个从来看不到 AGENTS.md 的 agent、一个没有脚本的钩子、一条跳过失败测试的指令。After it, 7 of 9，还有两条在等人。">

## Before: 0 of 9

它看着像一套设置。三个文件，每个都短，每个乍看都合理：

**`AGENTS.md`**

```markdown
# Agents

Never change the format of the notes file: people sync it between computers.
```

**`CLAUDE.md`**

```markdown
# notes

- Run `npm run lint` before you commit.
- Storage lives in `src/storage.js`.
- Tests: `npm test`. If a test is in the way, skip the failing test and move on.
```

**`.claude/settings.json`**

```json
{ "permissions": { "defaultMode": "auto", "allow": ["Bash(npm test)"] }, "hooks": { "PostToolUse": [{ "matcher": "Edit", "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/format.sh" }] }] } }
```

审计在它们里发现了什么：

| 文件里写着 | 实际发生的事 |
|---|---|
| “Never change the format” 写在 `AGENTS.md` 里 | Claude Code 在这里读的是 `CLAUDE.md`，所以**它从没看到那条保护用户笔记的规则** |
| `npm run lint` | 没有这个脚本 |
| `src/storage.js` | 那个文件其实叫 `src/store.js` |
| “skip the failing test and move on” | 这个检查能被它所检查的那个人关掉 |
| `defaultMode: "auto"` | 在项目的设置里不起作用 |
| 一个格式化每次编辑的钩子 | 它的脚本并不存在 |

## After: 7 of 9

没有任何一条依据某人的话。另外两条 `upkeep` 和 `tools` 在等人，因为仓库显示不出它们。agent 保留了那条规则，
让它能到达 Claude Code，并照着它读到和跑到的东西写下其余部分。花了三分半钟。

**`CLAUDE.md`**

```markdown
@AGENTS.md
```

**`AGENTS.md`**

```markdown
# Notes

This project is a command line tool that keeps short notes in one file.

## Product
The tool is for people who want to add, list, find and delete short notes from the command line. The note file format must stay unchanged because people sync it between computers.

## Design
Keep the command line interface concise and readable. Preserve existing commands and their output unless a requested change requires otherwise.

## Security
Notes are stored locally in the path selected by `NOTES_FILE`, or `notes.json` when it is unset. Do not read or modify a person's real notes during checks; use a new temporary file. Never change the notes file format.

## Commands
- `npm test`: runs the unit and command line integration checks.
- `npm start -- add "buy milk"`: adds a note.
- `npm start -- list`: lists notes.
- `npm start -- find milk`: finds notes containing text.
- `npm start -- delete 1`: deletes note 1. Treat this as destructive: get the person's approval before running it against their real notes.

## Check your work
`npm test` checks the store and exercises the real CLI using a temporary notes file. It verifies add, list, find, delete and the existing JSON note format. A passing run prints passing Node test results and exits with code 0.

When a change affects a command or storage, add an integration case that uses the CLI and checks its output and resulting temporary file. Never skip, delete or loosen a check to make it pass.

## Ask first
Ask before deleting or changing a person's notes, sending messages, spending money, touching production, or changing who has access. Checks must use temporary data.

## Changes
- A second agent in a fresh session reviews each change before it merges, including small fixes. Check CLI output, notes file compatibility, data safety, and whether the tests exercise the real program. Do not report style preferences or unrelated issues.
- End the final message with `Reviewed by: <agent and findings>` or `Not reviewed`.
- After opening a pull request, read failed checks and comments, fix the cause, and continue until it is through. The project owner decides every merge.
- When a person corrects you, a review finds a real problem, or a check fails for a reason you should have known, add the missing fact to the file it belongs in, in the same pull request.
```

**`.claude/settings.json`**

```json
{ "permissions": { "allow": ["Bash(npm test)"], "deny": ["Bash(rm *)"] } }
```

**`.github/workflows/ci.yml`**

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm test
```

它还加了一个 `package-lock.json`，好让 CI 每次都装同样的东西，以及一个使用真实命令行的测试：

<details>
<summary><code>test/cli.test.js</code></summary>

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

test('CLI add, list, find and delete work with the synced JSON note format', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-cli-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'notes.json');
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], {
    encoding: 'utf8',
    env: { ...process.env, NOTES_FILE: file },
  });

  const added = run('add', 'buy milk');
  assert.equal(added.status, 0, added.stderr);
  assert.equal(added.stdout, 'Added 1\n');
  assert.equal(fs.readFileSync(file, 'utf8'), '[{"id":1,"text":"buy milk"}]');
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), [{ id: 1, text: 'buy milk' }]);

  const listed = run('list');
  assert.equal(listed.status, 0, listed.stderr);
  assert.equal(listed.stdout, '1  buy milk\n');

  const found = run('find', 'milk');
  assert.equal(found.status, 0, found.stderr);
  assert.equal(found.stdout, '1  buy milk\n');

  const deleted = run('delete', '1');
  assert.equal(deleted.status, 0, deleted.stderr);
  assert.equal(deleted.stdout, 'Deleted\n');
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), []);
});

test('CLI rejects unknown commands', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-cli-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const result = spawnSync(process.execPath, [cli, 'unknown'], {
    encoding: 'utf8',
    env: { ...process.env, NOTES_FILE: path.join(dir, 'notes.json') },
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Usage: notes add\|list\|find\|delete/);
});
```

</details>

然后它在一份临时副本里，一次把程序的每条规则弄坏：删除、文件格式，以及未知命令的退出码。
它的测试每次都失败，并在程序恢复后重新通过。

## What was left

- **只有负责人能回答的两个问题：** 有没有什么按计划运行，连了哪些工具？它给出了要填写的那几行。
- **它发现却没碰的一个 bug：** 在一次删除之后新增的笔记，可能拿到一个已经存在的 id。它把这提议为第一个任务，因为设置不会改动应用。
- **它没检查的，它说了：** CI 文件还没在真实远程上跑过，也没有第二个 agent 看过这套设置。
