'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { extractActiveRules, normalizeFlowRules, validateRules } = require('../lib/flow-rules')
const { PolicyResolver } = require('../lib/policies')
const { overviewRows } = require('../public/rule-overview')
const template = require('../examples/delay.json')[0]

function fixture(seconds = 10) {
  function node(id, field, to, tot, ...targets) {
    return { ...template, id, rules: [{ ...template.rules[0], p: 'payload.' + field, to, tot }], wires: [targets] }
  }
  return [
    node('state', 'state', 'alarm', 'str', 'table', 'wait', 'later'),
    node('table', 'visibleInTable', 'true', 'bool', 'end'),
    node('wait', 'delaySeconds', String(seconds), 'num', 'banner'),
    node('banner', 'display', 'banner', 'str', 'end'),
    node('later', 'delaySeconds', '30', 'num', 'audio'),
    node('audio', 'sound.file', 'alarm.wav', 'str', 'end'),
    { id: 'end', name: 'Activate' }
  ]
}
const n = { state: 'alarm', occurrenceId: '1', path: 'notifications.navigation.anchor' }

test('wire delays preserve independent table, banner and sound, including preview', () => {
  const rules = validateRules(extractActiveRules(fixture()))
  const resolver = new PolicyResolver(normalizeFlowRules(rules))
  let now = 0
  resolver.gate.clock = () => now
  const cells = overviewRows(resolver.overview(rules), {}, key => key).find(row => row.cells[0] === 'alarm').cells
  assert.match(cells[2], /10 s/)
  assert.match(cells[3], /30 s/)
  assert.equal(resolver.resolve(n).visible, true)
  now = 9999
  assert.equal(resolver.resolve(n).display, 'table')
  now++
  assert.equal(resolver.resolve(n).display, 'banner')
  assert.equal(resolver.resolve(n).audio, 'off')
  now = 30000
  assert.equal(resolver.resolve(n).sound, 'alarm.wav')
  assert.equal(resolver.resolve({ ...n, occurrenceId: '2' }).sound, null)
  resolver.resolve({ ...n, state: 'normal' })
  assert.equal(resolver.resolve(n).sound, null)
  resolver.gate.reset()
})

test('timer wakes once without another delta and cancels on clear', t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] })
  const calls = []
  const rules = normalizeFlowRules(extractActiveRules(fixture()))
  const r = new PolicyResolver(rules, {}, undefined, id => calls.push(r.resolve(n).display))
  r.gate.clock = Date.now
  r.resolve(n)
  t.mock.timers.tick(5000)
  r.resolve(n)
  t.mock.timers.tick(5000)
  assert.deepEqual(calls, ['banner'])
  r.gate.reset(n.occurrenceId)
  t.mock.timers.tick(30000)
  assert.deepEqual(calls, ['banner'])
})

test('condition must remain true, explicit path override owns its delay', () => {
  let active = true
  const rules = normalizeFlowRules(extractActiveRules(fixture()))
  rules[0].match.conditions = [{ path: 'a', operator: 'eq', value: true }]
  rules.push({ match: { state: 'alarm', path: n.path }, sound: { file: 'other.wav' } })
  const r = new PolicyResolver(rules, {}, () => active)
  let now = 0
  r.gate.clock = () => now
  assert.equal(r.resolve(n).sound, 'other.wav')
  active = false
  now = 9000
  r.resolve(n)
  active = true
  now = 11000
  assert.equal(r.resolve(n).display, 'table')
  r.gate.reset()
})

test('invalid durations fail closed and zero is immediate', () => {
  for (const v of [-1, 0.1, 'bad', 2147484, '']) assert.throws(() => extractActiveRules(fixture(v)), /delaySeconds/)
  assert.equal(extractActiveRules(fixture(0))[0].actions.delays.display, undefined)
})
