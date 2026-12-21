'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
test('admin panel uses shared React and preserves the standalone route', async () => {
  const pkg = require('../package.json')
  assert.ok(pkg.keywords.includes('signalk-embeddable-webapp'))
  const window = {}
  vm.runInNewContext(require('node:fs').readFileSync(require.resolve('../public/remoteEntry.js'), 'utf8'), { window })
  const container = window[pkg.name.replaceAll('-', '_')]
  container.init({ react: { '19': { get: async () => () => ({ createElement: (tag, props) => ({ tag, props }) }) } } })
  const factory = await container.get('./AppPanel')
  const frame = factory().default()
  assert.equal(frame.tag, 'iframe')
  assert.equal(frame.props.src, '/' + pkg.name + '/')
  await assert.rejects(container.get('./Unknown'))
})
