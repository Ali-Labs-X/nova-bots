# 一个 Bot 在所有地方都停下

- 日期：2026-12-16
- 代码：`ds-bot/src/host/groups.js`（`stopBot`）、`ds-bot/src/host/channel.js`（`stop-bot`）、`ds-bot/src/client/team-actions.js`、`ds-bot/src/client/context-menu.js`、`ds-bot/src/client/icons.js`

## 为什么

用户现在只能一段一段地停：私聊里的「停止」，或者某个群里某个成员的停止。一个 Bot 同时在私聊和几个群里干活时，要停它就得逐个去点。主 Bot 有 `stop_bot` 工具可以一次停掉，用户没有。

## 已定的行为

- Bot 的右键菜单多一项「叫停这个 Bot」。它停掉这个 Bot 的私聊，以及它在每个群里的那一轮。
- 复用现有的两条路径：`stopChat`（私聊，含子代理）和 `stopMemberWork`（群里的那一轮，含子代理，并在群里记一条「已停下」）。
- 其他 Bot 不受影响：别的群、别的成员照常工作。
- 这个 Bot 不在团队里时返回 `false`，什么都不做。
- 不发任何消息给这个 Bot：这是用户的停止，不是主 Bot 的 `stop_bot`，所以没有「为什么停下」的新一轮。

## 不做什么

- 不做「停掉所有 Bot」：范围太大，容易误伤。
- 不改 `stopChat`、`stopMemberWork`、`stopRoomWork` 现有的行为。
- 不暂停记忆整理，也不改权限。

## 已知限制

- 已经在跑的那一轮模型调用会被取消；已经发出的工具调用结果不会回滚。
- 菜单项一直显示，即使这个 Bot 现在没有在干活（点了什么也不会发生）。
