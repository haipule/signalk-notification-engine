'use strict'

const requestActor = require('./request-actor')

/**
 * Apply Signal K's path ACL in addition to the plugin router's coarse
 * readwrite role. Plugin routes call the in-process Notification API and must
 * not bypass a denied PUT permission on the authoritative notifications tree.
 */
function canPutNotifications(app, request) {
  const principal = request?.skPrincipal
  if (principal?.permissions === 'admin') return true
  const checkACL = app?.securityStrategy?.checkACL
  if (typeof checkACL !== 'function') return true
  const actor = principal?.identifier || requestActor(request)
  if (!actor || actor === 'authenticated-user-unavailable') return false
  return checkACL(actor, 'vessels.self', 'notifications.*', '', 'put') === true
}

module.exports = canPutNotifications
