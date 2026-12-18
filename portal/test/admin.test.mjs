import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Auth } from '../auth.mjs'

// The admin module reads the token when it loads, so it has to be in place first.
process.env.NOVA_ADMIN_TOKEN = 'admin-token-for-tests'
const { handleAdmin } = await import('../admin.mjs')

const makeRes = () => {
  const state = { status: 0, body: '' }
  return { state, writeHead: status => { state.status = status }, end: body => { state.body = body ?? '' } }
}
const makeReq = (token, method = 'GET') => ({ method, headers: token === undefined ? {} : { 'x-nova-bots-token': token } })

// The real limiter, with the audit trail kept in memory: the test needs no database.
const makeCtx = () => {
  const auth = new Auth({ databaseUrl: 'postgres://unused', jwtSecret: 'x'.repeat(32) })
  const audited = []
  auth.audit = async (entry) => { audited.push(entry) }
  return {
    auth,
    audited,
    ctx: { auth, clientIp: () => '203.0.113.7', tenants: null, closeUserSockets: () => {}, policy: { tenancy: 'shared' } },
    close: () => auth.pool.end(),
  }
}

test('a wrong admin token is refused and written to the audit trail', async (t) => {
  const { audited, ctx, close } = makeCtx()
  t.after(close)
  const res = makeRes()
  await handleAdmin(makeReq('wrong'), res, '/api/v1/bots-admin/overview', ctx)
  assert.equal(res.state.status, 401)
  assert.deepEqual([audited.length, audited[0].action, audited[0].ok, audited[0].ip], [1, 'admin-auth-failed', false, '203.0.113.7'])
})

test('a run of wrong tokens is rate limited', async (t) => {
  const { ctx, close } = makeCtx()
  t.after(close)
  const statuses = []
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const res = makeRes()
    await handleAdmin(makeReq('wrong'), res, '/api/v1/bots-admin/overview', ctx)
    statuses.push(res.state.status)
  }
  assert.deepEqual(statuses, [401, 401, 401, 401, 401, 429])
})

test('a right token clears the count and reaches the router', async (t) => {
  const { ctx, close } = makeCtx()
  t.after(close)
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await handleAdmin(makeReq('wrong'), makeRes(), '/api/v1/bots-admin/overview', ctx)
  }
  const res = makeRes()
  await handleAdmin(makeReq('admin-token-for-tests'), res, '/api/v1/bots-admin/nope', ctx)
  assert.equal(res.state.status, 404)
  // The count was cleared, so a wrong token again is a plain refusal.
  const again = makeRes()
  await handleAdmin(makeReq('wrong'), again, '/api/v1/bots-admin/overview', ctx)
  assert.equal(again.state.status, 401)
})
