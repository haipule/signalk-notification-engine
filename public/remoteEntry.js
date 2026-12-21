'use strict'

// Signal K loads this container in the admin page. Keep the existing app's
// CSS, keyboard handlers and polling lifecycle isolated inside its own frame.
;(function register(host) {
  let shared
  host.signalk_notification_engine = {
    init(scope) { shared = scope },
    async get(name) {
      if (name !== './AppPanel') throw new Error('Unsupported panel ' + name)
      const entries = Object.entries(shared?.react || {})
        .sort(([a], [b]) => b.localeCompare(a, 'en', { numeric: true }))
      const provider = entries.find(([, entry]) => entry.loaded) || entries[0]
      if (!provider) throw new Error('Signal K did not provide React')
      const module = (await provider[1].get())()
      const React = module.default || module
      function AppPanel() {
        return React.createElement('iframe', {
          src: '/signalk-notification-engine/',
          title: 'Notification Engine',
          style: { display: 'block', width: '100%', height: '100%', border: 0 }
        })
      }
      return () => ({ default: AppPanel })
    }
  }
})(window)
