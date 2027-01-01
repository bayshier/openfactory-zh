---
name: openfactory
description: 设置一个项目，让任何编码 agent 都能在其中找到活、构建它、检查它并交付它。拿 OpenFactory 标准审计它，不问问题地搭起设置，并证明结果。
argument-hint: "[audit | fix]"
disable-model-invocation: true
---

本人要求的是：`$ARGUMENTS`（空表示全部，`audit` 表示只做审计，`fix` 表示[一次修复](../../steps/fix.md)）。

读[那些步骤](../../steps/setup.md)并照着做。这是已安装的副本，所以凡是步骤里写 `openfactory` 的地方，别用 npx，改用
`node "${CLAUDE_SKILL_DIR}/../../src/cli.mjs"`。
