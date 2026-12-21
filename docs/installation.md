# Raspberry Pi installation and rollback

Use the Signal K App Store for public versions. Back up the host manifests,
embedded Node-RED flow, plugin settings, installed package and sounds with a
UTC timestamp. Record the previous version and check available disk space.
Schedule restarts when other monitoring is available.

Before upgrading from 0.1.92, review each alarm and emergency sound branch.
A matching rule must supply a sound file. Verify the file exists and the
branch reaches Activate. Leave delays disconnected for immediate output.

After startup check Signal K readiness, the anchor alarm source, GPS data,
the selected flow, Rule Overview, quiet hours and audio diagnostics. Check
the standalone and embedded interfaces. Use a controlled maintenance window
for audible tests. To roll back, restore the matching package, manifests,
configuration and flow without overwriting unrelated changes.

## Local npm builds

Keep the verified archive under ~/.signalk/plugin-packages/ and use a relative
file dependency in the host manifest. Give every local build a unique version.
Check the active npm package-lock setting and keep existing lock entries in
sync. Verify the version and origin after other App Store updates. Explicitly
replace the local dependency when switching back to a public version.
