'use strict'

const fs = require('node:fs')
const path = require('node:path')
const hm = /^(?:[01]\d|2[0-3]):[0-5]\d$/

/** Validate a local audio window or an explicit exemption, without editing a rule. */
function validateWindow(value) {
  if (value === undefined || value === false) return
  if (!value || typeof value !== 'object' || Object.keys(value).length !== 2 ||
      ![value.start, value.end].every(v => typeof v === 'string' && hm.test(v)) ||
      value.start === value.end) throw new Error('silenceTime requires distinct HH:mm start and end, or false')
}

/** Compute ship time from server UTC. A timed-out offset alone must never mute audio. */
function shipTime(read, now) {
  if (!Number.isFinite(now) || now < Date.UTC(2020, 0, 1)) return null
  const leaf = read('environment.time.timezoneOffset')
  const region = read('environment.time.timezoneRegion')
  const offset = leaf?.value
  if (typeof region?.value === 'string' && Number.isInteger(offset)) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: region.value, hourCycle: 'h23', hour: '2-digit', minute: '2-digit'
    }).format(now)
    const candidate = new Date(now + (Math.trunc(offset / 100) * 60 + offset % 100) * 60000)
    if (!Number.isFinite(candidate.getTime()) || parts !== candidate.toISOString().slice(11, 16)) return null
  }
  if (Number.isInteger(offset) && Math.abs(offset) <= 1400 && Math.abs(offset % 100) < 60) {
    const minutes = Math.trunc(offset / 100) * 60 + offset % 100
    return new Date(now + minutes * 60000).toISOString().slice(11, 16)
  }
  // Ship's Time publishes on change. Accept its expired region only when the
  // host independently confirms the same zone and offset, including DST.
  const date = new Date(now)
  const east = -date.getTimezoneOffset()
  const localOffset = Math.trunc(east / 60) * 100 + east % 60
  if (offset == null && leaf?.state?.timedOut && region?.state?.timedOut &&
      leaf.$source === 'signalk-ships-time.timezone' && region.$source === leaf.$source &&
      region.state.lastValue?.value === Intl.DateTimeFormat().resolvedOptions().timeZone &&
      leaf.state.lastValue?.value === localOffset) return date.toTimeString().slice(0, 5)
  return null
}

/** Persist the shared switch outside the package. Never write Signal K notification state. */
class QuietHours {
  constructor(read, log, now = Date.now) {
    this.read = read
    this.log = log
    this.now = now
    this.enabled = false
  }

  /** Restore a strictly boolean setting. Missing or corrupt state permits audio. */
  load(directory) {
    this.file = directory && path.join(directory, 'silence-time.json')
    this.enabled = false
    if (!this.file) return
    try {
      const data = JSON.parse(fs.readFileSync(this.file, 'utf8'))
      if (data.version !== 1 || typeof data.enabled !== 'boolean') throw new Error('Invalid setting')
      this.enabled = data.enabled
    } catch (error) {
      if (error.code !== 'ENOENT') this.log('Cannot restore quiet hours. Scheduled muting is off.')
    }
  }

  /** Commit the last choice atomically before exposing it to clients. */
  set(enabled) {
    if (typeof enabled !== 'boolean' || !this.file) throw new Error('Invalid quiet hours setting or storage unavailable')
    const tmp = this.file + '.' + process.pid + '.tmp'
    fs.writeFileSync(tmp, JSON.stringify({ version: 1, enabled }), { mode: 0o600 })
    fs.renameSync(tmp, this.file)
    this.enabled = enabled
  }

  /** Obtain a minute of ship time, failing open on unavailable data. */
  time() {
    try { return shipTime(this.read, this.now()) } catch { return null }
  }

  /** Test [start,end) across midnight. Emergency always bypasses the schedule. */
  muted(state, window, time = this.time()) {
    if (!this.enabled || !window || !time || state === 'emergency') return false
    const { start, end } = window
    return start < end ? time >= start && time < end : time >= start || time < end
  }
}

module.exports = { QuietHours, validateWindow, shipTime }
