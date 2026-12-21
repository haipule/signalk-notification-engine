'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { QuietHours, shipTime, validateWindow } = require('../lib/quiet-hours')
const { extractActiveRules, validateRules, normalizeFlowRules } = require('../lib/flow-rules')
const { PolicyResolver } = require('../lib/policies')
const night = { start: '22:00', end: '07:00' }
const quiet = () => new QuietHours(() => null, () => {})

test('quiet hours span midnight including start but excluding end, never emergency', () => {
  const q = quiet()
  assert.equal(q.muted('warn', night, '23:01'), false)
  q.enabled = true
  for (const t of ['22:00', '23:59', '00:00', '06:59']) {
    assert.equal(q.muted('warn', night, t), true)
    assert.equal(q.muted('emergency', night, t), false)
  }
  for (const t of ['21:59', '07:00', null]) assert.equal(q.muted('alarm', night, t), false)
  assert.equal(q.muted('alarm', { start: '12:00', end: '13:00' }, '12:30'), true)
  assert.equal(q.muted('alarm', false, '23:00'), false)
})

test('ship time uses signed hhmm with minute offsets and no GPS date', () => {
  const t = Date.parse('2026-12-19T02:05:00Z')
  assert.equal(shipTime(() => ({ value: -400 }), t), '22:05')
  assert.equal(shipTime(() => ({ value: 545 }), t), '07:50')
  assert.equal(shipTime(() => ({ value: -330 }), t), '22:35')
  assert.equal(shipTime(() => ({ value: 460 }), t), null)
  assert.equal(shipTime(() => undefined, t), null)
  assert.equal(shipTime(() => ({ value: 0 }), NaN), null)
  assert.equal(shipTime(key => ({ value: key.endsWith('Region') ? 'UTC' : -400 }), t), null)
})

test('only explicit valid schedules and boolean exemptions pass validation', () => {
  for (const v of [true, null, {}, '22:00', { start: '22:00', end: '22:00' }, { ...night, end: '24:00' }]) {
    assert.throws(() => validateWindow(v), /silenceTime/)
  }
})

test('last choice survives restart and invalid state falls back to off', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'quiet-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const q = quiet()
  q.load(dir)
  for (const value of [true, false]) {
    q.set(value)
    const restored = quiet()
    restored.load(dir)
    assert.equal(restored.enabled, value)
  }
  q.set(true)
  fs.writeFileSync(q.file, '{"version":1,"enabled":"false"}')
  q.load(dir)
  assert.equal(q.enabled, false)
  assert.throws(() => q.set('true'))
})

test('builder accepts schedule anywhere before Activate and preserves a path exemption', () => {
  const [window, exempt] = require('../examples/silence-time.json')
  const flow = [
    { id: 'warn', type: 'inject', payloadType: 'json', payload: '{"state":"warn"}', wires: [[window.id, 'anchor']] },
    { ...window, wires: [['a']] },
    { id: 'anchor', type: 'change', rules: [{ t: 'set', pt: 'msg', p: 'payload.match.path', to: 'notifications.navigation.anchor' }], wires: [[exempt.id]] },
    { ...exempt, wires: [['a']] },
    { id: 'a', type: 'debug', name: 'Activate' }
  ]
  const resolver = new PolicyResolver(normalizeFlowRules(validateRules(extractActiveRules(flow))))
  assert.deepEqual(resolver.resolve({ state: 'warn', path: 'notifications.other' }).silenceTime, night)
  assert.equal(resolver.resolve({ state: 'warn', path: 'notifications.navigation.anchor' }).silenceTime, false)
  flow[1].wires = [[]]
  assert.equal(extractActiveRules(flow).length, 1)
})
