import assert from 'node:assert/strict'
import { test } from 'node:test'
import { teamActions } from '../src/client/team-actions.js'

// A Bot's context menu stops it everywhere through the shared actions.
test('the shared actions stop a Bot everywhere it is at work', async () => {
  const calls = []
  const actions = teamActions({
    call: (endpoint, payload) => { calls.push([endpoint, payload]); return Promise.resolve(null) },
    after: promise => promise,
    partFor: id => id,
    roster: { getSnapshot: () => ({ roomsById: {} }) },
    ui: { set: () => {} },
  })
  await actions.stopBot('b1')
  assert.deepEqual(calls, [['stop-bot', { botId: 'b1' }]])
})
