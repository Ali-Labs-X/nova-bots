import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const CLIENT = join(dirname(dirname(fileURLToPath(import.meta.url))), 'src', 'client')

// A sheet a module exports is meant to reach a <style> through the client. One that is
// left out still ships in client.js, because the bundle keeps every declaration, so its
// page renders unstyled and nothing says why.
test('every stylesheet a client module exports is installed by the client', () => {
  const exported = new Map()
  for (const file of readdirSync(CLIENT).filter(name => name.endsWith('.js'))) {
    const source = readFileSync(join(CLIENT, file), 'utf8')
    for (const [, name] of source.matchAll(/^export const ([A-Z][A-Z0-9_]*_CSS)\s*=/gm)) exported.set(name, file)
  }
  const index = readFileSync(join(CLIENT, 'index.js'), 'utf8')
  const installed = [...index.matchAll(/install(?:Compiled)?Styles\(([^)]*)\)/g)].map(match => match[1]).join(' ')
  const missing = [...exported]
    .filter(([name]) => !new RegExp(`\\b${name}\\b`).test(installed))
    .map(([name, file]) => `${name} (${file})`)
  assert.deepEqual(missing, [])
})
