'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { AudioSystemNotification } = require('../lib/audio-system-notification')
const retry = require('../lib/audio-retry')

function setup() {
  const system = new AudioSystemNotification({ publish: () => {} })
  const snapshot = { failures: ['a', 'b'].map(occurrenceId => ({ occurrenceId, failedAt: 'then', error: 'old.wav' })) }
  system.restore(snapshot)
  const player = { activeProcessCount: () => 0, play(file, key, done) { this.done = done }, stopKey() {} }
  const api = retry(system, player, () => ({ soundConfig: { file: 'fixed.wav' } }), () => true, '.', 100)
  return { system, player, api, snapshot, body: api.diagnostics().failures[0] }
}

test('retry uses current sound after restore and only clears the selected failure', async () => {
  const { system, player, api, body } = setup()
  assert.match(body.retryFile, /fixed.wav$/)
  assert.equal(await api.run({ ...body, retryFile: 'other.wav' }), false)
  const result = api.run(body)
  assert.equal(await api.run(body), false)
  player.done({ ok: true, code: 0 })
  assert.equal(await result, true)
  assert.deepEqual(system.snapshot().failures.map(f => f.occurrenceId), ['b'])
})

test('failed playback and superseded attempts leave failures intact', async () => {
  const { system, player, api, snapshot, body } = setup()
  const failed = api.run(body)
  player.done({ ok: false, code: 1 })
  assert.equal(await failed, false)
  const stale = api.run(body)
  system.restore(snapshot)
  player.done({ ok: true, code: 0 })
  assert.equal(await stale, false)
  assert.equal(system.failures.size, 2)
})
