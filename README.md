# Signal K Notification Engine

Notification Engine is a Signal K server plugin and companion WebApp that
collects active notifications in one centre and applies locally authored
presentation, history, audio, and bounded external-task rules. Rules are built
visually with ordinary nodes in the Node-RED instance embedded in Signal K.

Signal K and the plugin that raised a notification remain authoritative. The
engine never invents another alarm lifecycle and offers Silence, Acknowledge,
or Clear only when the current Signal K notification permits that action.

## Requirements

- Signal K Server 2.38.0 or newer is recommended, with its embedded Node-RED
  plugin enabled. Earlier versions may work but are not part of the currently
  validated deployment.
- Node-RED 4.x for the supplied reference flow
- `aplay` and a working ALSA playback device when server-side audio is used
- a Signal K user with write permission for notification actions and tests

**Upgrade to 0.1.97** — Check your sound branches before upgrading from 0.1.92. Local playback requires a matching explicit or inherited sound file connected to Activate. Check alarm and emergency rules individually. Open Rule Overview in Signal K Admin or the standalone WebApp to review delays, sounds and quiet hours. You can copy or print the overview. See [Quiet hours](docs/user-guide.md#quiet-hours) for the shared switch and `msg.payload.silenceTime` rules.

## Five-minute quick start

1. Install `signalk-notification-engine` in Signal K. Leave it disabled until
   the Rule Builder flow below has been deployed.
2. Open the Node-RED editor embedded in Signal K.
3. Import
   [`node-red/notification-engine-release-flow.json`](node-red/notification-engine-release-flow.json).
4. Keep the imported tab active. Connect the final wire from **Quick Start:
   show in table** to the supplied debug node named exactly `Activate`, then
   deploy.
5. In Signal K Plugin Config, open Notification Engine, enable the plugin, and
   select that tab under **Rule Builder Flow**. Verify the stable ID displayed
   below the selector, then save.
6. Open the Notification Engine WebApp and verify Diagnostics reports
   configuration `ready` and the generated Quick Start rule is listed.

Every active rule needs one uninterrupted wire from a notification-state node,
through its match and action nodes, to `Activate`. Importing the reference flow
does not activate any rule, sound, or external task.

## Screenshots

### Rule Builder in embedded Node-RED

![Notification Engine Rule Builder](screenshots/v0.1.92/rule-builder.png)

### Active Notification Centre

![Notification Engine active notification table](screenshots/v0.1.92/notification-centre.png)

### Notification History

![Notification Engine table notification history](screenshots/v0.1.92/history.png)

## Safety boundary

- Unknown notifications remain visible by default.
- `emergency` is never locally silenceable.
- Local audio suppression never changes a Signal K notification state.
- Acknowledge, Silence, and Clear require both current Signal K Notification
  API manager membership and the corresponding current capability.
- A `normal` record leaves the active table when Signal K removes its ID from
  that manager; its existing local History is retained without a synthetic
  cleanup event.
- Deleting History removes only the engine's local audit entry.
- External tasks never acknowledge, silence, clear, or normalize a
  notification.
- **Important:** Other installed plugins, flows, alarm applications, or scripts
  may produce additional audio for the same alarm. This can cause duplicate,
  overlapping, or independently controlled sounds. The operator must check for
  and prevent these interactions and leave only the intended audio path active
  for an alarm.

## Documentation

- [User guide](docs/user-guide.md) — configuration, rule authoring, operation,
  audio tests, History, Diagnostics, upgrades, troubleshooting, and rollback
- [Architecture](docs/architecture.md)
- [Notification API authority analysis](docs/notification-api-analysis.md)
- [Testing strategy](docs/testing.md)
- [End-to-end safety matrix](docs/e2e-safety-matrix.md)
- [Raspberry Pi installation and rollback](docs/installation.md)

## Development

This project was designed and developed by its maintainer with assistance from
OpenAI Codex.

AI-assisted contributions are reviewed and validated by the maintainer, who
remains responsible for the project's functionality, security, and
maintenance.

## Development checks

```sh
npm run check
npm test
npm pack --dry-run
```

## Delay in the Rule Builder (0.1.96)

Insert **⏱ Delay / Verzögerung** before a table, banner, overlay, style or sound assignment. Set the numeric Change property `payload.delaySeconds` to whole seconds (default 10, zero disables waiting, cumulative maximum 2147483). End the branch at Activate. For example, connect Warn directly to Show in table and separately through Delay to Sound File. The table appears immediately and sound starts only after ten uninterrupted seconds. The Delay template is disconnected by default. Keep History, Ignore and Execute on independent branches.

Each occurrence and matching rule tracks elapsed time separately. Repeated updates do not restart the wait. Clearing, loss of a condition or a state change cancels it. A new match starts from zero, including after a restart or changed configuration. Sequential waits add up. Complementary sound settings form one playback action and use the longest required wait. The rule view shows delays beside the affected outputs. Signal K state, permissions and audit history remain authoritative. Even Emergency can be delayed if explicitly wired. Keep critical alarms immediate unless the consequences are understood.


Diagnostics → Retry plays the current matching sound once, even during quiet hours, after confirmation. POST /audio-retry requires notification write permission. Only a successful player exit for the same unchanged failure and file clears that failure. History and source notifications remain intact.
