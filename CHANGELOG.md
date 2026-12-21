# Changelog

## 0.1.97 — Changes since 0.1.92

**Upgrade check** — Verify explicit or inherited sound files for alarm and emergency before switching. Severity alone no longer selects a sound. Quiet hours exempt emergency audio. An explicitly wired delay still applies.

- Review and print rules in Signal K Admin or the standalone WebApp. Configure shared quiet hours and independent display and audio delays.

- Retry an unresolved audio failure from Diagnostics using the current rule, including after the source alert ends.

## 0.1.96

- Add optional continuous-match delays per visual or audio branch, with localized timing in the rule overview.

## 0.1.95 - Local candidate

- Open the notification centre inside Signal K Admin while preserving direct access.

- Add read-only Rule Overview with bilingual clipboard and print actions.
- Refresh the quiet hours indicator after each successful poll.

## 0.1.94 - Local build

- Require a matching wired sound file for local notification playback.
- Include quiet hours and exemption nodes in the reference flow.

## 0.1.93 - Local build

- Add per-rule quiet hours with ship time, emergency bypass, persistent
  shared controls in English and German and diagnostics for suppressed sounds.

## 0.1.92 - 2026-11-30

- Preserve Signal K 2.38 notification `location` metadata through snapshots, deltas, restart correlation, active records, persisted History, and localized table/detail presentation. Treat a location-only change or explicit `location: null` removal as an authoritative update.
- Cover Signal K 2.38 state transitions that reset acknowledgement and silence, proving one new visual/audio phase and one lifecycle/History update without duplicate playback.
- Require Signal K `put` ACL permission for `notifications.*` in addition to the plugin router readwrite role before write-access probing, runtime-notification mutation, or notification lifecycle actions.

- Keep asynchronous startup work cancelled after plugin shutdown so late
  history or snapshot completion cannot reactivate notification processing.
- Await external task process-group termination during shutdown, escalating
  from `SIGTERM` to `SIGKILL` within a bounded interval when necessary.

## 0.1.91 - 2026-10-18

- Add the Signal K AppStore `Notifications` category keyword.
- Serialize server-side notification snapshots, coalesce overlapping requests
  into one follow-up, and abort a stalled loopback Notification API request
  after fifteen seconds. A timed-out snapshot retains the last store state;
  notification deltas continue independently.
- Expose active/pending snapshot state, timeout and coalescing counters,
  maximum concurrency, and last-success timing in Diagnostics.

## 0.1.90 - 2026-10-16

- Keep Signal K's fixed severity order as the primary active-table ordering on
  every browser. Browser-local column choices now sort only within the same
  state, so a newer lower-severity notification cannot move above an older
  `emergency`, `alarm`, or `warn` notification.
- Credit the maintainer's design, review, validation, and responsibility for
  this project and disclose OpenAI Codex assistance in both READMEs.

## 0.1.89 - 2026-10-14

- Remove a `normal` notification from the active table after Signal K removes
  it from its addressable Notification API manager. Do not create a synthetic
  cleanup event; the already recorded final transition remains in local
  History.
- Require current managed-ID membership in addition to Signal K capability
  flags for both individual and global lifecycle actions.

## 0.1.88 - 2026-10-13

- Classify `notifications.environment.*` as the automatic display category
  `ENVIRONMENT`, shown as `UMWELT` in German. This changes no Signal K state,
  lifecycle, permissions, or Rule Builder behaviour.

## 0.1.87 - 2026-10-13

- Replace the long development-oriented README with a concise user entry point
  and five-minute Quick Start. Add `docs/user-guide.md` for complete setup,
  Rule Builder, Plugin Config, Notification Centre, audio-test, History,
  external-task, localization, Diagnostics, upgrade, troubleshooting, and
  rollback guidance.
- Document the safe first-install order: connect and deploy at least one valid
  branch before selecting the imported tab, preserving fail-closed rejection
  of an empty Rule Builder flow.

## 0.1.86 - 2026-10-13

- Remove the legacy configuration inject node from shipped prototype material.
  Document direct selection of the imported active Rule Builder tab in Signal K
  Plugin Config, including verification of its read-only stable ID. Shipped
  flows no longer require or describe a hidden configuration source.

## 0.1.85 - 2026-10-13

- Allow the explicitly selected active Rule Builder tab to operate without the
  legacy `Notification Engine config` inject node. A single legacy node remains
  temporarily compatible, duplicates remain invalid, and rule extraction still
  fails closed when the selected flow itself is missing, disabled, or invalid.

## 0.1.84 - 2026-10-13

- Enforce Signal K Plugin Config as the protected owner of host, maintenance,
  persistence, browser, diagnostics, and exact external-task authorization
  settings. The legacy Node-RED config node can temporarily contribute only
  its allowlisted presentation, sound, and history treatment fields.
- Discard obsolete Node-RED copies of classification rules, history states,
  notification tests, browser shortcuts, and state ordering from the effective
  configuration and checksum without mutating the embedded flow document.

## 0.1.83 - 2026-10-12

- Apply an explicit Rule Builder `display: banner` or `display: overlay`
  treatment even when the notification producer does not advertise a
  `visual` method. This local presentation choice remains independent of
  Signal K lifecycle permissions and audio treatment.

## 0.1.82 - 2026-10-12

- Carry Rule Builder `display`, `color`/`hex`, and `flash` fields through
  policy resolution to each matching WebApp notification. Preserve the
  existing visibility, history, sound, ignore, and external-task consumers.
- Keep unknown foreign notification states visible by default; only an
  explicit matching `visibleInTable: false` or `ignore: true` rule hides a
  notification locally. Refresh WebApp asset versions so browsers load the
  updated presentation code.

## 0.1.81 - 2026-10-12

- Use the fixed Signal K presentation order `emergency`, `alarm`, `warn`,
  `alert`, `normal`, `nominal`. Obsolete Node-RED `stateOrder` and
  `visibleStates` values are discarded and can no longer reorder or hide
  notifications; unknown foreign states remain visible after known states.

## 0.1.80 - 2026-10-12

- Scope Node-RED configuration and rule extraction exclusively to the active
  tab ID selected in Plugin Config. Missing, unknown, or disabled selections
  fail notification processing closed without name fallback or backup-based
  tab resurrection; all other Node-RED tabs are ignored.

## 0.1.79 - 2026-10-12

- Render Rule Builder flow selection as one named choice containing its real
  read-only stable ID field. Migrate the temporary flat 0.1.77/0.1.78 setting
  into this single-value representation.

## 0.1.78 - 2026-10-12

- Update the read-only stable Rule Builder tab ID immediately when the flow
  selection changes, without persisting a duplicate display-only setting.

## 0.1.77 - 2026-10-12

- Add the first staged Rule Builder flow-selection control to Signal K Plugin
  Config. It lists only active embedded Node-RED tabs by display name, stores
  the stable tab ID, and reports the saved ID as read-only help text. This
  migration release does not yet scope runtime extraction to the selection.

## 0.1.76 - 2026-10-12

- Make multiple Rule Builder `Activate` endpoints deterministic: independent
  endpoints and duplicate fan-out are supported, complementary same-scope
  branches merge recursively, and conflicting assignments fail the deploy
  instead of depending on Node-RED JSON order.

## 0.1.75 - 2026-10-12

- Persist the last completed Alarm Sound Test in its own atomic data file so
  its due date survives bounded History eviction, plugin updates, and Signal K
  restarts. Retained legacy History state is migrated once when available.

## 0.1.74 - 2026-10-12

- Ship a safe, importable `Notification Engine - Release Flow` reference tab
  for the embedded Signal K Node-RED editor. It documents every supported
  Rule Builder option in grouped English examples while leaving every final
  wire to `Activate` disconnected, so importing and deploying the tab does not
  add a rule, start audio, or authorize external execution.

## 0.1.73 - 2026-10-11

- Keep the configured in-centre banner visible independently of table
  visibility; `visibleInTable: true` no longer suppresses `display: banner`.

## 0.1.72 - 2026-10-11

- Render `display: banner` as a persistent strip in the Notification Centre;
  only `display: overlay` uses the viewport attention layer.
- Calm an acknowledged active emergency by removing its overlay while keeping
  the authoritative emergency visible in the table and leaving audio under its
  independent lifecycle and Silence controls.
- Probe the Signal K readwrite boundary without mutation so a read-only browser
  sees otherwise applicable actions disabled with a clear permission reason
  before attempting them.

## 0.1.71 - 2026-10-11

- Resolve the local History decision once per occurrence and preserve it
  through terminal transitions and exact restart correlation. A retained
  occurrence keeps its final `normal` event; a suppressed occurrence no longer
  creates an isolated terminal History fragment when its active-state rule
  stops matching.

## 0.1.70 - 2026-10-10

- Hide the completed Plugin Config maintenance record from the active centre
  after its exact-id clear, while preserving Signal K 2.33.0's authoritative
  retained `normal` projection and the local audit history.

## 0.1.69 - 2026-10-10

- Make Signal K Plugin Config authoritative for the one-shot Test Notification
  so an obsolete disabled Node-RED field cannot suppress the request.
- Follow current Signal K `canAcknowledge` authority for visible `normal` and
  `nominal` notifications instead of applying an additional local state ban.
- Replace the Diagnostics JSON wall with localized Overview, Browser,
  Server/Node-RED, Critical Inputs, Audio, External Tasks, History, and
  Localization sections; retain complete raw data under Advanced and flag a
  browser/server version mismatch as reload required.

## 0.1.68 - 2026-10-10

- Place the Sound Test file, one-shot Sound Test, and scheduled Alarm Sound
  Test together beside the audio configuration.
- Remove the four superseded Plugin Config history-cleanup fields; selected
  local occurrences remain deletable in Notification Centre History.
- Keep a Plugin Config test notification visible for its requested lifetime,
  clear only its owned Signal K id, and reset the one-shot request only after
  successful cleanup.

## 0.1.67 - 2026-10-09

- Clarify in the package and Signal K plugin descriptions that Node-RED nodes
  are used to visually create and represent notification rules.
- Show global acknowledge and silence controls only for eligible notifications
  visible in the current table, and submit only those exact IDs for the bulk
  action so hidden resolved records are not changed accidentally.

## 0.1.66 - 2026-10-09

- Add bounded external-task delivery for connected Rule Builder
  `payload.execute` branches. Exact per-file Plugin Config grants, direct
  no-shell spawn, once-per-occurrence restart persistence, concurrency,
  timeout/process-group termination, bounded output, local audit and
  Diagnostics keep task results separate from Signal K notification state.
- Ship the updated Notification Engine application icon.

## 0.1.65 - 2026-10-08

- Record every notification resolved as visible in the active table by
  default. Explicit `history: true` and `history: false` policy overrides keep
  precedence, including for deliberately hidden notifications.

## 0.1.64 - 2026-10-08

- Start authoritative Signal K polling independently of localization loading.
  Slow locale requests can no longer make an otherwise healthy first refresh
  appear disconnected during Android Chrome renderer replacement.

## 0.1.63 - 2026-10-08

- Do not paint the disconnected banner while the first authoritative refresh
  is still in progress. Its success clears the provisional offline state; its
  failure remains responsible for applying the stale lock.

## 0.1.62 - 2026-10-08

- Apply the normal fifteen-second server freshness boundary to confirmed
  browser-offline signals. Slow Android Chrome renderer replacement no longer
  reports a disconnect merely because its network transition exceeds two
  seconds.

## 0.1.61 - 2026-10-08

- Prevent an outgoing WebApp document from flashing the disconnected banner
  when Chrome aborts its final poll during pull-to-refresh navigation.

## 0.1.60 - 2026-10-08

- Debounce Chrome's native offline event for two seconds so a transient
  pull-to-refresh signal cannot flash the red stale banner. Sustained browser
  offline state still locks actions promptly.

## 0.1.59 - 2026-10-08

- Keep the last authoritative WebApp snapshot through one transient or
  navigation-aborted poll. The red stale banner now waits for the existing
  freshness deadline, while a native browser offline event still locks actions
  immediately.

## 0.1.58 - 2026-10-08

- Show `Silence all` only while at least one Signal K-permitted notification
  has unfinished local audio work, and show `Acknowledge all` only while at
  least one notification can still be acknowledged.
- Remove the redundant manual data refresh control; the WebApp retains its
  five-second polling and reconnect refresh.
- Move the Node-RED builder menu beside the selected-notifications heading.

## 0.1.57 - 2026-10-08

- Version the WebApp stylesheet URL so browsers cannot retain display rules
  from an older installed package after an upgrade.

## 0.1.56 - 2026-10-08

- Ensure controls marked `hidden`, including the occurrence-delete action in
  combined history, cannot be made visible by component display styles.
- Rename the WebApp and related configuration wording from Alarm Centre to the
  more accurate Notification Centre (`Benachrichtigungszentrale` in German).

## 0.1.55 - 2026-10-08

- Define combined table history by the events that qualify under the current
  table rules. Once one event qualifies, show its complete retained occurrence,
  including the authoritative return to `normal`.

## 0.1.54 - 2026-10-08

- Make `Show more` extend the combined table-history view as well as an
  individual notification history.

## 0.1.53 - 2026-10-08

- Sort the combined table history explicitly by audit timestamp so events from
  retained occurrences remain newest-first after full server reconstruction.

## 0.1.52 - 2026-10-08

- Expand table-scoped History across every retained occurrence matching each
  currently visible notification's path and producer. This keeps a Hoekens
  warning visible after a full Signal K restart assigns a new producer ID and
  local occurrence.

## 0.1.51 - 2026-10-08

- Make the global History control show the current occurrence history of every
  notification presently visible in the main table. The view no longer hides
  `warn`, `alert`, or older-than-24-hour events merely because they are not
  `alarm` or `emergency`; per-notification history and persisted audit data are
  unchanged.

## 0.1.50 - 2026-10-07

- Add read-only restart-correlation diagnostics that report exact matches,
  candidate field mismatches, and removals during asynchronous startup
  reconstruction without changing notification or audio decisions.

## 0.1.49 - 2026-10-07

- Preserve a local notification occurrence across a plugin restart only when
  its authoritative ID, path, source, state, content, creation time and status
  are exactly unchanged.
- Restore completed finite playback for that exact occurrence so a settings
  save does not replay an unchanged alarm; changed notifications, interrupted
  playback and loop playback still start or resume for safety.
- Persist restart correlation atomically and expose its write health through
  read-only Diagnostics without changing Signal K notification authority.

## 0.1.48 - 2026-10-07

- Remove known obsolete Node-RED-owned fields from persisted Signal K plugin
  options after a successful validated Node-RED startup, while retaining every
  operational host, persistence, diagnostic, and maintenance-test setting.
- Apply the complete authoritative Node-RED configuration during initial
  startup as well as runtime deploys, preventing stale plugin-option
  duplicates from blocking strict Plugin Config validation.

## 0.1.47 - 2026-10-07

- Use authoritative inactive `navigation.anchor.state` input (`off` or the
  value removal emitted by Hoekens 2.13.1) to end only the
  Notification Engine's local anchor occurrence, without changing or clearing
  the producer-owned Signal K notification.
- Remove the obsolete built-in Hoekens `normal`/`Off` lifecycle rule while
  retaining the custom lifecycle-rules file for other producer-specific cases.

## 0.1.46 - 2026-10-07

- Add a configurable 0-to-30-day Alarm Sound Test interval; zero disables its
  WebApp controls and server-side start action.
- Rename the separate Plugin Config playback action to `Sound Test` and clarify
  that it checks the audio connection without completing the scheduled,
  operator-confirmed Alarm Sound Test.

## 0.1.45 - 2026-10-07

- Add an explicit `Alarm heard` confirmation to the alarm sound test and audit
  positive human feedback separately from technical playback success.
- Keep `Sound not heard` as the failure path and treat a feedback timeout as
  technical success without claiming human audibility.

## 0.1.44 - 2026-10-05

- Add GitHub repository, issue, homepage, author, and packaged MIT license
  metadata for the planned `haipule/signalk-notification-engine` release.
- Add independent GitHub Actions checks on Node.js 20, 22, and 24 for syntax,
  unit tests, and package contents.

## 0.1.43 - 2026-10-05

- Complete the component-boundary refactor with a plugin runtime coordinator
  for lifecycle tokens, mandatory initial Node-RED configuration, deploy
  reloads, latched fail-closed suspension, and controlled recovery.

## 0.1.42 - 2026-10-05

- Extract local playback policy, silence rollback, repeat/retry scheduling,
  playback deduplication, circuit interaction, watchdog handling, and audio
  diagnostics into a separately tested audio controller.

## 0.1.41 - 2026-10-05

- Resolve the Signal K plugin data directory when the history service is
  configured at plugin start, so persisted audit entries remain available when
  the server does not expose that directory during early plugin construction.

## 0.1.40 - 2026-10-05

- Extract local audit recording policy, persistence lifecycle, startup
  retention/pruning, WebApp deletion, diagnostics, and flush handling into a
  separately tested history service without affecting Signal K notifications.

## 0.1.39 - 2026-10-05

- Extract notification snapshot reconstruction, producer-source enrichment,
  delta subscription, diagnostics timing, and periodic reconciliation into a
  separately tested read-only snapshot service.

## 0.1.38 - 2026-10-05

- Extract Signal K readonly and readwrite HTTP route registration into a
  separately tested transport adapter while retaining the existing domain,
  permission, action, audio, and persistence authority boundaries.

## 0.1.37 - 2026-10-05

- Extract presentation, sound, palette, shortcut, and history-rule
  normalization from the plugin entrypoint into a separately tested
  configuration service without changing Signal K or Node-RED authority.

## 0.1.36 - 2026-10-04

- Add read-only critical-input freshness diagnostics with configurable Signal K
  path, expected source, stale threshold, observed timestamp, age, and state.
- Monitor `navigation.position` from `android_udp.gps` with a 15-second default
  stale threshold without changing notifications or alarm processing.

## 0.1.35 - 2026-10-04

- Reject an explicitly empty or whitespace-only sound path while audio is
  active. Deliberate suppression remains available through
  `payload.sound.active: false` without changing Signal K notification state.

## 0.1.34 - 2026-10-04

- Add English and German WebApp catalogs, automatic browser-language
  selection, a persistent per-browser language button, localized dates and
  plurals, and English fallback for missing translations.
- Load optional user locale JSON files from persistent plugin data with strict
  validation. Invalid localization falls back to English and never affects
  notification processing or Node-RED configuration readiness.

## 0.1.33 - 2026-10-04

- Make English the canonical language for every built-in Alarm Centre audio
  self-test label, status, audit statement and prototype validation message.
- Refresh the WebApp asset version so existing clients load the English UI.

## 0.1.32 - 2026-10-04

- Canonicalize playback signatures to the absolute file path used by the
  player. Relative and absolute spellings of the same sound no longer cause a
  replay after configuration recovery.

## 0.1.31 - 2026-10-04

- Expose the playback-signature registry in read-only Diagnostics so recovery
  can be verified without inferring internal state from an audible result.

## 0.1.30 - 2026-10-04

- Preserve completed finite playback signatures across a fail-closed Node-RED
  configuration suspension. Recovery no longer replays an unchanged active
  notification, while interrupted loops/repeats and genuinely changed sound
  configurations remain eligible to start under the recovered valid rules.

## 0.1.29 - 2026-10-04

- Increase the Alarm Centre notification request deadline from six to twelve
  seconds and the stale threshold from eight to fifteen seconds. This avoids
  false offline indications when a healthy Pi snapshot occasionally takes
  longer than six seconds, while browser offline events still disable actions
  immediately.

## 0.1.28 - 2026-10-01

- Add optional `payload.sound.pauseSeconds` for a zero-to-five-second delay
  between complete finite or looping sound plays. Missing or zero keeps the
  existing no-delay behaviour.
- Reject a deployed rule when `pauseSeconds` is not an integer from zero
  through five instead of coercing or clamping it.

## 0.1.27 - 2026-10-01

- Start the next finite or looping audio process only after the previous
  child-process close event has fully unwound. Exact playback counts no longer
  depend on a re-entrant player start.
- Track and unit-test finite playback progress independently from the
  completed-signature registry.

## 0.1.26 - 2026-09-30

- Replace the internal sound mode/repeat-count pair with one canonical
  playback `count`: `0` loops, `1` plays once, and `2` through `99` play the
  exact finite count.
- Continue reading the existing Node-RED and Plugin Config
  `mode`/`repeatCount` fields during migration, and reject conflicting mixed
  definitions instead of guessing.

## 0.1.25 - 2026-09-30

- Retain a completed `once` or finite `repeat` sound signature for the active
  notification occurrence. Snapshot and condition refreshes no longer replay
  an unchanged finite sound; lifecycle end, Silence, or a changed sound
  configuration still permits the appropriate later playback.

## 0.1.24 - 2026-09-30

- Preserve `payload.sound.active: false` from an activated Node-RED rule branch
  through policy normalization, so a specific inactive sound rule suppresses
  inherited state audio instead of silently re-enabling it.
- Validate the sound activation flag and regression-test extraction,
  normalization, and inherited-state suppression.

## 0.1.23 - 2026-09-30

- Label the selected-notification action buttons as well as showing their
  pictograms, require explicit confirmation before requesting an authoritative
  Signal K Clear, and hide the selected-history delete action after success.
- Document the current Raspberry Pi package, backup, health-timer, deployment,
  verification, and recoverable rollback sequence.

## Development series 0.1.4-0.1.22

- Fix the audible self-test failure latch: `Sound not heard` now uses a
  distinct internal failure origin, so the recursion guard for the published
  audio-system notification no longer suppresses the visual warning.

- Add authenticated, bounded runtime test slots for safe simultaneous audio
  and lifecycle validation without restarting Signal K or using real anchor,
  bilge, or GPS alarms. Slots are restricted to a fixed plugin namespace,
  auto-expire, and cannot update or clear foreign notification ids.
  Treat Signal K's expected `not found` response after a transition to
  `normal` as successful idempotent slot cleanup.

- Document the deployed audio ownership boundary: the retained embedded
  Node-RED `Audio Alarms` legacy tab is disabled, both legacy scripts are
  stopped, and Notification Engine is the only active rule-based audio path.

- Expand read-only audio diagnostics with active-process and last-result
  metadata: lifecycle key, player, device, file, PID, start/end timestamps,
  duration, exit code, and signal.

- Show audible-test maintenance due state as a round `7` to `0` day counter in
  the main action row. At zero it flashes; opening it shows a dedicated process
  window with the explicit start action, live 15-second feedback countdown, and
  technical details. Restore the last terminal result from persistent history
  after a plugin restart.

- Add an authenticated, bounded audible operator self-test to the WebApp. It
  records actor, device, file, player result, and explicit counter-feedback;
  after a technically successful playback it keeps `Sound not heard` available
  for 15 seconds and reports only `technically played - no counter-report`,
  never that a person heard the tone. A reported or technical failure latches
  the visual audio-system notification until a later technical success receives
  no counter-report for the complete feedback window.

- Add a persistent, visual-only
  `notifications.system.notificationEngine.audio` alarm for technical player
  failures. It is hard-excluded from audio and operator lifecycle actions and
  returns to normal only after successful playback of every exact lifecycle
  that previously failed.

- Add a persistent per-notification-lifecycle audio circuit breaker. Five
  consecutive technical playback failures stop normal retries, permit at most
  one globally serialized probe every five minutes or after passive watchdog
  recovery, and expose state transitions through Diagnostics and local audit
  history without changing the authoritative Signal K notification. Startup
  reconstruction removes persisted breakers whose lifecycle is no longer
  active instead of leaving stale diagnostic state.

- Add a silent, periodic audio watchdog that checks the configured player and
  ALSA playback PCM without opening the device or producing a test tone, and
  expose its limitations and current result through Diagnostics.

- Add a read-only Diagnostics API and WebApp panel for client polls, server
  snapshots and deltas, Node-RED configuration, audio processes/results, and
  local-history persistence health.

- Sort the Notification table column by dot-delimited Signal K path segments so
  notifications from the same path hierarchy remain grouped within each state.

- Preserve a recovered producer source when later Signal K notification-handler
  deltas project the same notification as `self.notificationhandler`, and read
  the underlying data-path source immediately when processing such a delta.

- Bound Alarm Centre API polls to six seconds, react immediately to browser
  offline events, serialize refreshes, and keep all notification actions
  disabled until a complete notifications-and-history refresh succeeds.
- Keep the disconnected/stale warning fixed above alarm overlays, make disabled
  actions visually unmistakable, and mark the view stale within eight seconds
  even when the browser does not emit an `offline` event.
- Do not let the snapshot-age watchdog report a false stale state while a
  timeout-bounded refresh is already in progress on a slow tablet.
- Base connectivity and action availability on the authoritative current
  notification snapshot; a slow local-history response no longer makes the
  live alarm view falsely appear offline.

- Compose matching notification policies property by property so specific
  sound rules inherit general visibility and history behaviour.
- Preserve the final authoritative normal/cleared transition for occurrences
  that already entered local history.
- Treat audio-player exit status as authoritative, ignore harmless stderr on a
  zero exit, and back off failed loop playback exponentially up to 60 seconds.
- Fail closed after an invalid runtime Node-RED configuration: stop audio and
  rule-dependent processing, expose a latched error, reject actions, and retry
  only after a later deploy.
- Mark a disconnected Alarm Centre view as stale/offline and disable local and
  global notification actions until connectivity returns.

- Reject unknown Node-RED notification states while canonicalizing supported
  states, and remove the invalid `Info` rule from the deployed builder flow.
- Do not manufacture parent notifications from nested Signal K paths ending in
  `.state`.
- Require every configured policy match field and condition to match, and fall
  back to the next applicable general rule when a specific condition is not
  satisfied.

- Make `visibleInTable` the default opt-in for local history, with explicit
  `history: true/false` overrides; remove forced emergency/alarm retention.

- Normalize Signal K notification sources from label, `$source`, type, and
  string representations so the centre does not incorrectly show `Unknown
  source`.

- Interpret Node-RED notification rules from `msg.payload` independent of the
  producing node type; preserve path/condition branches and prefer longer
  satisfied condition chains.
- Keep new notifications at the top of the centre by default and allow
  user-selected A–Z/Z–A sorting for table columns.
- Keep notification hierarchy authoritative, including INFO; status and state
  are not user-sortable and text sorting only applies within each hierarchy level.
- Reuse the existing Node-RED Rule Builder tab when opening it from the WebApp.
- Add declarative Signal K conditions to Node-RED notification rules.
- Prioritize path-specific rules and apply conditions to alarm and warn presentation.

- Keep unclassified `notifications.environment.*` notifications in `OTHER`
  instead of assuming they are weather; explicit path rules can still assign a
  category.

- Categories are now display-only metadata; Node-RED builder rules and
  presentation policies no longer assign or match them.

- Version 0.1.4: keep unclassified `notifications.environment.*`
  notifications in `OTHER` instead of assuming they are weather.

- Add configurable color and sound palettes for notification presentation.
- Add state-based standard sound mapping and specific sound overrides.
- Simplify the main action bar and rename the active notification section to
  Selected notifications.
- Start a new local notification lifecycle after configured producer-specific
  end markers such as Hoekens `normal`/`Off`.
- Keep table visibility controlled by Notification Engine Rule Builder, with emergency and alarm always visible; mark acknowledged states green.
- Update the Node-RED administration link.
- Back up the last valid internal Node-RED notification flow and recover it
  automatically when a deploy removes or corrupts the Notification Engine
  configuration.
