# 自动记忆整理的开关

- 日期：2026-12-16
- 代码：`ds-bot/src/host/memory.js`（`setMemoryReview`、`reviewAllowed`）、`ds-bot/src/host/channel.js`（`memory-review`）、`ds-bot/src/client/team-actions.js`、`ds-bot/src/client/settings.js`

## 为什么

每段对话空闲后会自动做一次记忆整理（`memory.js` 的 `reviewOn`）。它只能由宿主配置关掉（`config.memoryReview`），用户和 Bot 都没有办法暂停：模型判断失误时，记忆会被不断改写，而用户只能整个关掉记忆。

## 已定的行为

- 设置 → 通用 → 记忆里有一个开关「自动记忆整理」，默认打开。关掉后，记忆本身照常工作：条目都在，`remember` / `forget` / 记忆面板 / 记忆库都能用，只是空闲后不再自动整理。
- 开关存在团队状态里（`state.prefs.memoryReview`），所有窗口、所有设备一致，重启后保留。
- 暂停时：已经排队的整理全部丢弃，等待中的定时器清掉；已经在跑的那一次跑完。
- 暂停后，Bot 的记忆提示词不再写「每次回复后会整理记忆」，改成「只有你提出时才改记忆」。提示词是按 Session 冻结的，所以切换后下一次渲染会重新冻结，规则和实际一致。
- 恢复后，下一段对话结束照常整理。
- 宿主把记忆整个关掉时（`config.memory === false`），设置里不显示这个开关。

## 不做什么

- 不做「每个 Bot 一个开关」：整理是团队级的行为，一个开关够用。
- 不删任何已保存的条目，也不改 `journal.jsonl` 的写法。

## 已知限制

- 正在跑的那一次整理不会被打断。
- 冻结的提示词在切换后要等下一次渲染才更新。
