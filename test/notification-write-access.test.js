'use strict'

const assert = require('node:assert/strict')
const test = require('node:test')
const canPutNotifications = require('../lib/notification-write-access')

test('allows the coarse readwrite boundary when Signal K exposes no path ACL checker', () => {
  assert.equal(canPutNotifications({}, { userId: 'operator' }), true)
})

test('allows an authenticated admin without consulting path ACLs', () => {
  let checked = false
  const app = { securityStrategy: { checkACL() { checked = true; return false } } }
  const request = { skPrincipal: { identifier: 'admin-user', permissions: 'admin' } }
  assert.equal(canPutNotifications(app, request), true)
  assert.equal(checked, false)
})

test('requires Signal K PUT permission for the notifications tree', () => {
  const calls = []
  const app = { securityStrategy: { checkACL(...args) { calls.push(args); return false } } }
  const request = { skPrincipal: { identifier: 'limited-user', permissions: 'readwrite' } }

  assert.equal(canPutNotifications(app, request), false)
  assert.deepEqual(calls, [['limited-user', 'vessels.self', 'notifications.*', '', 'put']])
})

test('accepts a readwrite user when Signal K grants notifications PUT', () => {
  const app = { securityStrategy: { checkACL: (_id, _context, path, _source, operation) => path === 'notifications.*' && operation === 'put' } }
  const request = { skPrincipal: { identifier: 'operator', permissions: 'readwrite' } }
  assert.equal(canPutNotifications(app, request), true)
})
