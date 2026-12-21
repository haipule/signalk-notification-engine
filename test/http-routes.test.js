'use strict'

const assert = require('node:assert/strict')
const test = require('node:test')
const registerHttpRoutes = require('../lib/http-routes')

function fakeRouter() {
  const routes = []
  return {
    routes,
    access(level) {
      return Object.fromEntries(['get', 'post', 'patch', 'delete'].map(method => [method, (path, handler) => routes.push({ level, method, path, handler })]))
    }
  }
}

function api(overrides = {}) {
  return {
    notifications: async () => ({ notifications: [] }), rules: () => null, history: () => [],
    translations: () => ({}), translation: () => ({}), diagnostics: () => ({}),
    notificationWriteAuthorized: () => true,
    processingUnavailable: () => null, configurationError: () => null, audioUnavailable: () => null,
    runtimeTests: { list: () => [], raise: () => ({}), update: () => ({}), clear: async () => true },
    audioTest: { enabled: () => true, start: () => ({}), notHeard: () => ({}), heard: () => ({}) }, clearHistory: async () => true,
    actionAll: async () => 0, action: async () => {}, ...overrides
  }
}

test('keeps readonly and readwrite routes on their Signal K access boundaries', () => {
  const router = fakeRouter()
  registerHttpRoutes(router, api())
  assert.deepEqual(router.routes.map(({ level, method, path }) => ({ level, method, path })), [
    { level: 'readonly', method: 'get', path: '/notifications' },
    { level: 'readonly', method: 'get', path: '/rules' },
    { level: 'readonly', method: 'get', path: '/history' },
    { level: 'readonly', method: 'get', path: '/translations' },
    { level: 'readonly', method: 'get', path: '/translations/:locale' },
    { level: 'readonly', method: 'get', path: '/diagnostics' },
    { level: 'readwrite', method: 'get', path: '/write-access' },
    { level: 'readwrite', method: 'post', path: '/silence-time' },
    { level: 'readwrite', method: 'get', path: '/runtime-tests' },
    { level: 'readwrite', method: 'post', path: '/runtime-tests/:slot' },
    { level: 'readwrite', method: 'patch', path: '/runtime-tests/:slot' },
    { level: 'readwrite', method: 'delete', path: '/runtime-tests/:slot' },
    { level: 'readwrite', method: 'post', path: '/audio-retry' },
    { level: 'readwrite', method: 'post', path: '/audio-test/start' },
    { level: 'readwrite', method: 'post', path: '/audio-test/not-heard' },
    { level: 'readwrite', method: 'post', path: '/audio-test/heard' },
    { level: 'readwrite', method: 'delete', path: '/history' },
    { level: 'readwrite', method: 'post', path: '/notifications/action-all/:action' },
    { level: 'readwrite', method: 'post', path: '/notifications/:id/:action' }
  ])
  const posts = router.routes.filter(route => route.method === 'post').map(route => route.path)
  assert.ok(posts.indexOf('/notifications/action-all/:action') < posts.indexOf('/notifications/:id/:action'))
})

test('write-access probe crosses only the readwrite boundary and changes no state', () => {
  const router = fakeRouter()
  registerHttpRoutes(router, api())
  const route = router.routes.find(candidate => candidate.method === 'get' && candidate.path === '/write-access')
  let body
  route.handler({}, { json(value) { body = value } })
  assert.deepEqual(body, { authorized: true })
})

test('rejects mutating runtime tests while processing is unavailable', () => {
  const router = fakeRouter()
  registerHttpRoutes(router, api({ processingUnavailable: () => 'Notification processing is not ready' }))
  const route = router.routes.find(candidate => candidate.method === 'post' && candidate.path === '/runtime-tests/:slot')
  let status
  let body
  route.handler({ params: { slot: 'a' }, body: {} }, { status(value) { status = value; return this }, json(value) { body = value } })
  assert.equal(status, 503)
  assert.equal(body.state, 'REJECTED')
})

test('rejects starting a disabled alarm sound test server-side', () => {
  const router = fakeRouter()
  registerHttpRoutes(router, api({ audioTest: { enabled: () => false } }))
  const route = router.routes.find(candidate => candidate.method === 'post' && candidate.path === '/audio-test/start')
  let status
  let body
  route.handler({}, { status(value) { status = value; return this }, json(value) { body = value } })
  assert.equal(status, 409)
  assert.equal(body.state, 'REJECTED')
  assert.match(body.message, /disabled/)
})


test('Signal K 2.38 notification PUT denial blocks plugin mutations before domain actions', async () => {
  let mutationCalls = 0
  const router = fakeRouter()
  registerHttpRoutes(router, api({
    notificationWriteAuthorized: () => false,
    runtimeTests: {
      list: () => [],
      raise: () => { mutationCalls += 1 },
      update: () => { mutationCalls += 1 },
      clear: async () => { mutationCalls += 1; return true }
    },
    actionAll: async () => { mutationCalls += 1 },
    action: async () => { mutationCalls += 1 }
  }))
  const targets = [
    ['post', '/silence-time', { body: { enabled: true } }],
    ['post', '/runtime-tests/:slot', { params: { slot: 'one' }, body: {} }],
    ['patch', '/runtime-tests/:slot', { params: { slot: 'one' }, body: {} }],
    ['delete', '/runtime-tests/:slot', { params: { slot: 'one' } }],
    ['post', '/notifications/action-all/:action', { params: { action: 'silence' }, body: { ids: ['one'] } }],
    ['post', '/notifications/:id/:action', { params: { id: 'one', action: 'acknowledge' } }]
  ]
  for (const [method, path, request] of targets) {
    const route = router.routes.find(candidate => candidate.method === method && candidate.path === path)
    let status
    let body
    await route.handler(request, { status(value) { status = value; return this }, json(value) { body = value } })
    assert.equal(status, 403, `${method} ${path}`)
    assert.equal(body.state, 'REJECTED')
  }
  assert.equal(mutationCalls, 0)
})

test('passes only the submitted visible IDs to a bulk action', async () => {
  let received
  const router = fakeRouter()
  registerHttpRoutes(router, api({ actionAll: async (action, ids) => { received = { action, ids }; return ids.length } }))
  const route = router.routes.find(candidate => candidate.method === 'post' && candidate.path === '/notifications/action-all/:action')
  let status
  let body
  await route.handler(
    { params: { action: 'acknowledge' }, body: { ids: ['visible-warn'] } },
    { status(value) { status = value; return this }, json(value) { body = value } }
  )
  assert.deepEqual(received, { action: 'acknowledge', ids: ['visible-warn'] })
  assert.equal(status, 202)
  assert.deepEqual(body, { state: 'ACCEPTED', count: 1 })
})

test('does not reinterpret a history repository failure as an action conflict', async () => {
  const router = fakeRouter()
  const failure = new Error('history write failed')
  registerHttpRoutes(router, api({ clearHistory: async () => { throw failure } }))
  const route = router.routes.find(candidate => candidate.method === 'delete' && candidate.path === '/history')
  await assert.rejects(route.handler({ query: {} }, {}), failure)
})

test('quiet hours accept explicit boolean writes only while processing is ready', () => {
  const router = fakeRouter()
  let unavailable = null
  let enabled = false
  registerHttpRoutes(router, api({ processingUnavailable: () => unavailable, setQuietHours(value) { enabled = value; return { enabled } } }))
  const endpoint = router.routes.find(route => route.path === '/silence-time')
  const response = { status(code) { this.code = code; return this }, json(value) { return value } }
  endpoint.handler({ body: { enabled: 'true' } }, response)
  assert.equal(response.code, 400)
  unavailable = 'offline'
  endpoint.handler({ body: { enabled: true } }, response)
  assert.equal(response.code, 503)
  assert.equal(enabled, false)
  unavailable = null
  assert.deepEqual(endpoint.handler({ body: { enabled: true } }, response), { enabled: true })
})

test('retry requires notification write permission', async () => {
  const router = fakeRouter()
  registerHttpRoutes(router, api({ notificationWriteAuthorized: () => false }))
  let status
  await router.routes.find(r => r.path === '/audio-retry').handler({}, {
    status(code) { status = code; return this }, json() {}
  })
  assert.equal(status, 403)
})
