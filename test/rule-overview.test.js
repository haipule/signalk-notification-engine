'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { PolicyResolver } = require('../lib/policies')
const { normalizeFlowRules } = require('../lib/flow-rules')
const { overviewRows } = require('../public/rule-overview')
const path = 'notifications.navigation.anchor'
const rules = [
  { match: { state: 'warn' }, actions: { visibleInTable: true, hex: '#fbc02d' } },
  { match: { state: 'warn', path }, actions: { soundFile: '/sounds/1bells.wav', silenceTime: { start: '21:00', end: '09:00' } } },
  { match: { state: 'warn', path: 'notifications.propulsion.*', conditions: [{ path: 'engine.state', operator: 'eq', value: 'started' }] }, actions: { flash: true, hex: '#8b0000' } },
  { match: { state: 'emergency' }, actions: { soundFile: 'sirene.wav', sound: { count: 0 } } }
]
test('overview previews conditions separately from live policy and honors inheritance', () => {
  let engine = 'stopped'
  const resolver = new PolicyResolver(normalizeFlowRules(rules), {}, () => engine)
  const rows = resolver.overview(rules)
  assert.equal(rows[1].policy.hex, '#fbc02d')
  assert.equal(rows[2].applies, false)
  assert.equal(rows[2].policy.flash, true)
  assert.equal(resolver.resolve({ state: 'warn', path: 'notifications.propulsion.x' }).flash, undefined)
  engine = 'started'
  assert.equal(resolver.overview(rules)[2].applies, true)
})
for (const lang of ['en', 'de']) test('overview labels, muted rows and emergency bypass in ' + lang, () => {
  const messages = require('../public/translations/' + lang + '.json').messages
  const label = key => { const s = messages['overview.' + key]; assert.ok(s); return s }
  const rows = overviewRows(new PolicyResolver(normalizeFlowRules(rules)).overview(rules), {}, label)
  assert.equal(rows[0].cells[3], 'sirene.wav ∞')
  assert.equal(rows[0].cells[4], label('exempt'))
  assert.equal(rows[1].cells[1], label('missing'))
  assert.equal(rows[2].cells[3], label('off'))
  assert.deepEqual(rows[3].cells.slice(3), ['1bells.wav 1×', '21:00–09:00'])
  assert.ok(rows[4].cells[1].includes(label('unmet')))
})
