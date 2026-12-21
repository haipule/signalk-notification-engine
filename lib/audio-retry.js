'use strict'

const path = require('node:path')

/** Test only the current server-selected sound for one persisted failure. */
module.exports = function createAudioRetry(system, player, resolve, ready, base, timeout = 30000) {
  let busy = false
  const key = 'notification-engine-diagnostic-retry'
  function fileFor(failure) {
    if (!failure || !ready() || failure.occurrenceId === 'notification-engine-audio-self-test') return null
    // Omit the occurrence ID so previewing cannot start or reset delay timers.
    const policy = resolve({ ...failure, occurrenceId: undefined })
    const sound = policy.soundConfig
    return policy.audio !== 'off' && sound?.active !== false && sound?.file
      ? path.resolve(base, sound.file) : null
  }

  return {
    diagnostics() {
      const snapshot = system.toJSON()
      for (const failure of snapshot.failures) failure.retryFile = fileFor(failure)
      return snapshot
    },
    async run({ occurrenceId, failedAt, retryFile } = {}) {
      const failure = system.failures.get(occurrenceId)
      const file = fileFor(failure)
      if (!file || file !== retryFile || failedAt !== failure.failedAt || busy || player.activeProcessCount()) return false
      busy = true
      try {
        const played = await new Promise(resolvePlay => {
          const timer = setTimeout(() => {
            resolvePlay(false)
            player.stopKey(key)
          }, timeout)
          try {
            player.play(file, key, result => {
              clearTimeout(timer)
              resolvePlay(result.ok && result.code === 0)
            })
          } catch {
            clearTimeout(timer)
            resolvePlay(false)
          }
        })
        return played && system.failures.get(occurrenceId) === failure &&
          fileFor(failure) === file && system.recordSuccess(failure)
      } finally {
        busy = false
      }
    }
  }
}
