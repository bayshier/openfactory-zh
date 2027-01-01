# Keep a big piece of work honest

在 `.openfactory.json` 里为它们指定一个文件夹：`{ "goals": "goals" }`。一个要花上好几天的功能，就会在主分支上对应一个文件，
例如 `goals/voice.json`：

```json
{
  "title": "Voice", "owner": "voice-lead", "branch": "feat/voice", "started": "2026-12-01", "plan": "docs/plans/voice.md",
  "live": { "what": "answers after 2.3 s", "on": "2026-12-01" },
  "tries": [{ "on": "2026-12-01T16:00:00Z", "what": "one spoken question, start to end", "guard": "a test account", "whole": true, "result": "answered after 6 s" }],
  "changes": [{ "what": "our own end of a sentence", "why": "two parts collided", "yes": "2026-12-02, by the founder" }],
  "holds": [{ "what": "it may only read", "why": "acting is not proven yet", "until": "2026-12-04" }],
  "dates": [{ "said": "2026-12-02", "from": "2026-12-05", "to": "2026-12-08" }]
}
```

之后 `openfactory goals` 和屏幕会指出哪里不对：

- 某一天没有真正试跑过，或者没有对当前线上状态的度量
- 未经你同意就改动了已商定的计划。同意的那条记录以它的日期开头
- 一条搁置没有理由和结束日期，或者已经过期。它自己永远不会结束
- 在整体第一次试跑之前给出的日期，或者只给了一天而不是一个区间
- 改过两次的日期。由你决定略去什么，`"cut": { "on": "2026-12-08", "what": "..." }` 可以把这件事定下来

`"alone": [{ "branch": "feat/voice-fix", "why": "..." }]` 列出某一部分，它的负责人允许它先于其余部分落地。屏幕会连同理由一起显示它。

它读取最新的版本：你本地的那份，或者自你上次 fetch 之后出现在 `origin` 上该目标自己分支上的那份。`"done": true` 表示目标已关闭。
没有带时刻的日期，在任何一个时区里都算作完整的一天。读不了的文件，或者含有错误值的文件，需要有人去看，永远不会被当作没问题。
