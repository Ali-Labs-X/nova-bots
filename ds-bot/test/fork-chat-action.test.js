import assert from 'node:assert/strict'
import { test } from 'node:test'
import { teamActions } from '../src/client/team-actions.js'

// The context menu and /fork both go through the shared actions.
test('the shared actions fork a Bot chat through the host', async () => {
  const calls = []
  const actions = teamActions({
    call: (endpoint, payload) => { calls.push([endpoint, payload]); return Promise.resolve({ sessionId: 'child' }) },
    after: promise => promise,
    partFor: id => id,
    roster: { getSnapshot: () => ({ roomsById: {} }) },
    ui: { set: () => {} },
  })
  assert.deepEqual(await actions.forkChat('b1'), { sessionId: 'child' })
  assert.deepEqual(calls, [['fork-chat', { botId: 'b1' }]])
})
