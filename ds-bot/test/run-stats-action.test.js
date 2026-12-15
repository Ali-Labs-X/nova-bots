import assert from 'node:assert/strict'
import { test } from 'node:test'
import { teamActions } from '../src/client/team-actions.js'

// The details drawer reads a Bot's turns, speed, cache hits and context through
// actions.runStats, and shows nothing when the action is missing.
test("the shared actions read a Bot's run figures from the host", async () => {
  const calls = []
  const actions = teamActions({
    call: (endpoint, payload) => { calls.push([endpoint, payload]); return Promise.resolve(null) },
    after: promise => promise,
    partFor: id => id,
    roster: { getSnapshot: () => ({ roomsById: {} }) },
    ui: { set: () => {} },
  })
  await actions.runStats('bot-1')
  assert.deepEqual(calls, [['run-stats', { botId: 'bot-1' }]])
})
