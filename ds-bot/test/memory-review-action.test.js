import assert from 'node:assert/strict'
import { test } from 'node:test'
import { teamActions } from '../src/client/team-actions.js'

// Settings → General switches the automatic memory review through the shared actions.
test('the shared actions switch the automatic memory review', async () => {
  const calls = []
  const actions = teamActions({
    call: (endpoint, payload) => { calls.push([endpoint, payload]); return Promise.resolve(null) },
    after: promise => promise,
    partFor: id => id,
    roster: { getSnapshot: () => ({ roomsById: {} }) },
    ui: { set: () => {} },
  })
  await actions.setMemoryReview(false)
  assert.deepEqual(calls, [['memory-review', { on: false }]])
})
