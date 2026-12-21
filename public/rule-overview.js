'use strict'

function overviewRows(rows, visuals, label) {
  const states = ['emergency', 'alarm', 'warn', 'alert', 'nominal', 'normal']
  const result = []
  const names = { 'navigation.anchor': 'anchor', 'propulsion.*': 'engine', 'system.devices.*.connection': 'device' }
  const ops = { eq: '=', neq: '≠', '>=': '≥', '<=': '≤' }
  for (const state of new Set([...states, ...rows.map(r => r.match.state)])) {
    const group = rows.filter(r => r.match.state === state)
    if (!group.length) result.push({ cells: [state, label('missing'), '–', label('off'), '–'] })
    for (const { match, policy: p, applies } of group) {
      const path = (match.path || '').replace(/^notifications\./, '')
      const scope = [Object.hasOwn(names, path) ? label(names[path]) + ' (' + path + ')' : path || label('general')]
      for (const c of match.conditions || []) scope.push(c.path + ' ' + (ops[c.operator] || c.operator) + ' ' + JSON.stringify(c.value))
      if (match.conditions?.length) scope.push(label(applies ? 'met' : 'unmet'))
      const base = visuals[state] || {}
      const display = p.display || base.display || 'table'
      const color = p.hex || p.color || base.color
      const visual = [p.visible ? label('table') : label('hidden')]
      if (display !== 'table') visual.push(label(display))
      if (color) visual.push(color)
      if (p.flash ?? base.flash) visual.push(label('flash'))
      const sound = p.soundConfig
      const audible = sound?.file && sound.active !== false && !['normal', 'nominal'].includes(state)
      let audio = label('off')
      if (audible) {
        audio = sound.file.split(/[\\/]/).pop() + ' ' + (sound.count === 0 ? '∞' : (sound.count ?? 1) + '×')
        if (sound.pauseSeconds && sound.count !== 1) audio += ' · ' + sound.pauseSeconds + ' s'
      }
      for (const [field, seconds] of Object.entries(p.delays || {})) {
        const suffix = ' · ⏱ ' + label('delay') + ' ' + seconds + ' s'
        if (field === 'sound') audio += suffix
        else if (field === 'visible') visual[0] += suffix
        else if (field === 'display' && display !== 'table') visual[1] += suffix
        else if (field === 'flash' && p.flash) visual[visual.length - 1] += suffix
        else visual.push((field === 'display' ? label('table') : field) + suffix)
      }
      const q = p.silenceTime
      const windowText = state === 'emergency' || q === false ? label('exempt') : q ? q.start + '–' + q.end : '–'
      result.push({ color, cells: [state, scope.join(' · '), visual.join(', '), audio, windowText] })
    }
  }
  return result
}

if (typeof module !== 'undefined') module.exports = { overviewRows }
if (typeof window !== 'undefined') window.createRuleOverview = function (t, version) {
  const get = id => document.getElementById('overview' + id)
  const dialog = get('')
  const table = get('-table')
  const label = key => t('overview.' + key)
  let last, snapshot, ready, visuals, quiet
  const panel = {
    dialog,
    update(ok, rules, status) {
      ready = ok && Array.isArray(panel.rows) && !!status
      visuals = rules
      quiet = status
      get('-open').disabled = !ready
      if (!ready && dialog.open) dialog.close()
      if (dialog.open) render()
    }
  }
  function render() {
    const headers = ['state', 'scope', 'display', 'sound'].map(label).concat(t('quiet.label'))
    const rows = overviewRows(panel.rows, visuals, label)
    const info = ['Notification Engine ' + version, new Intl.DateTimeFormat(document.documentElement.lang).format(new Date()), t('quiet.label') + ' ' + t(quiet.enabled ? 'quiet.on' : 'quiet.off'),
      label('time') + ' ' + (quiet.shipTime || '–'), label('count') + ' ' + panel.rows.length,
      label('muted') + ' ' + quiet.suppressedCount].join(' · ')
    const key = JSON.stringify([headers, rows, info])
    if (key === last) return
    last = key
    get('-info').textContent = info
    get('-result').textContent = ''
    table.replaceChildren()
    const head = table.createTHead().insertRow()
    for (const name of headers) {
      const th = document.createElement('th')
      th.textContent = name
      head.append(th)
    }
    const body = table.createTBody()
    for (const row of rows) {
      const tr = body.insertRow()
      row.cells.forEach((value, i) => {
        const cell = tr.insertCell()
        cell.textContent = value
        if (i === 2 && /^#[\da-f]{6}$/i.test(row.color)) cell.style.borderLeft = '6px solid ' + row.color
      })
    }
    snapshot = [info, headers.join('\t'), ...rows.map(r => r.cells.join('\t'))].join('\n')
  }
  get('-open').onclick = () => {
    if (!ready || document.querySelector('.visual-overlay')) return
    last = null
    render()
    dialog.showModal()
  }
  get('-close').onclick = () => dialog.close()
  get('-print').onclick = () => window.print()
  get('-copy').onclick = async () => {
    const html = get('-info').outerHTML + table.outerHTML
    const text = snapshot
    let copied = false
    try {
      if (navigator.clipboard?.write && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([html], { type: 'text/html' })
        })])
        copied = true
      }
    } catch {}
    // The onboard HTTP origin may lack the secure-context Clipboard API.
    if (!copied) {
      const copy = event => {
        event.clipboardData.setData('text/plain', text)
        event.clipboardData.setData('text/html', html)
        event.preventDefault()
      }
      document.addEventListener('copy', copy)
      try { copied = document.execCommand('copy') } catch {}
      finally { document.removeEventListener('copy', copy) }
    }
    get('-result').textContent = label(copied ? 'copied' : 'failed')
  }
  return panel
}
