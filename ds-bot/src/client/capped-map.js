// A Map that keeps at most `max` entries: the least recently written goes first.
//
// The client's caches (a turn's thinking time, a row's view, a model's thinking levels,
// a proposal's failed answer) are keyed by things that grow for as long as a window
// stays open, so an unbounded Map grows for the whole session.
export function cappedMap(max) {
  const map = new Map()
  return {
    get: key => map.get(key),
    has: key => map.has(key),
    set(key, value) {
      // A key written again counts as new, so what is dropped is the least recently
      // written rather than the first ever written.
      if (map.has(key)) map.delete(key)
      map.set(key, value)
      while (map.size > max) map.delete(map.keys().next().value)
      return value
    },
    delete: key => map.delete(key),
    values: () => map.values(),
    get size() { return map.size },
  }
}
