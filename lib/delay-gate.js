'use strict'

/** Track continuous local matches independently of producer timestamps.
 * Never writes a notification. Expiry requests a fresh policy evaluation.
 */
class DelayGate {
  constructor(wake, clock = () => performance.now()) {
    this.wake = wake
    this.clock = clock
    this.entries = new Map()
  }

  /** Discard one occurrence or all pending work on shutdown/reconfiguration. */
  reset(id) {
    if (id === undefined) {
      for (const key of this.entries.keys()) this.reset(key)
      return
    }
    clearTimeout(this.entries.get(id)?.timer)
    this.entries.delete(id)
  }

  /** A dropped condition loses its start time, even if another branch stays active. */
  apply(n, matching, policy) {
    const id = n.occurrenceId
    if (!id) return policy
    const active = matching.filter(rule => rule.delays)
    let entry = this.entries.get(id)
    if (entry && (entry.state !== n.state || entry.path !== n.path || !active.length)) {
      this.reset(id)
      entry = null
    }
    if (!active.length || n.localLifecycleEnded || n.freshOccurrencePending) return policy
    if (!entry) {
      entry = { state: n.state, path: n.path, since: new Map() }
      this.entries.set(id, entry)
    }
    const now = this.clock()
    entry.since = new Map(active.map(rule => [rule, entry.since.get(rule) ?? now]))
    let wait = Infinity
    for (const [field, seconds] of Object.entries(policy.delays || {})) {
      const owner = matching.find(rule => rule[field] != null)
      const remaining = entry.since.get(owner) + seconds * 1000 - now
      if (!(remaining > 0)) continue
      wait = Math.min(wait, remaining)
      if (field === 'sound') Object.assign(policy, { audio: 'off', sound: null, soundConfig: null })
      else if (field === 'visible') policy.visible = !policy.visible
      else if (field === 'display') policy.display = 'table'
      else if (field === 'flash') policy.flash = false
      else delete policy[field]
    }
    // A UI read at the deadline must not cancel the pending audio wake-up.
    if (Number.isFinite(wait) && (!entry.timer || now + wait < entry.deadline)) {
      clearTimeout(entry.timer)
      entry.deadline = now + wait
      entry.timer = setTimeout(() => {
        entry.timer = null
        if (this.entries.get(id) === entry) this.wake(id)
      }, Math.ceil(wait))
      entry.timer.unref?.()
    }
    return policy
  }
}

module.exports = DelayGate
