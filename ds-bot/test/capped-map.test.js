import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cappedMap } from '../src/client/capped-map.js'

test('a capped map keeps the newest entries and the Map API the client uses', () => {
  const map = cappedMap(2)
  map.set('a', 1)
  map.set('b', 2)
  map.set('c', 3)
  assert.deepEqual([map.has('a'), map.has('b'), map.has('c'), map.size], [false, true, true, 2])
  assert.equal(map.get('c'), 3)
  // A key written again counts as new, so the least recently written goes first.
  map.set('b', 4)
  map.set('d', 5)
  assert.deepEqual([map.has('b'), map.has('c'), map.has('d')], [true, false, true])
  map.delete('b')
  assert.equal(map.has('b'), false)
  assert.deepEqual([...map.values()], [5])
})
