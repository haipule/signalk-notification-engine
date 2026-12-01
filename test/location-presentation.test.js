'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

test('presents Signal K 2.38 physical location in table and details', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8')
  const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8')

  assert.match(html, /data-i18n="table\.location"/)
  assert.match(html, /id="detail-location"/)
  assert.match(html, /class="location"/)
  assert.match(app, /notification\.location \|\| t\('detail\.notAvailable'\)/)
})
