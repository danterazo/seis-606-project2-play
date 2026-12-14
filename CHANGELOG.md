# Pier Pressure frontend — changelog

Versions are `PP.VERSION` in `js/core.js` and show on the title screen.

## Unreleased

## 1.0.9 — 2026-12-13 · Separate music and sound effects

- Extracts procedural cues, Effects mute state, and first-input unlock into `js/sfx.js`.
- Keeps the engine focused on named cue calls and loads music and SFX independently before gameplay.

## 1.0.8 — 2026-12-13 · Personalize the HUD

- Shows the saved public nickname in the HUD, truncated to nine characters before the token label.
- Keeps `ROOK` for guests and empty names, and preserves `GOAT` while the Golden Goat skin is active.

## 1.0.7 — 2026-12-13 · Clarify jump terminology

- Removes the duplicate Ollie row and labels the single press action `Jump / Ollie`.
- Keeps holding the same input as `Jump Higher` and updates Practice Pier wording.

## 1.0.6 — 2026-12-13 · Clarify controller utility buttons

- Moves Golden Goat skin switching to Select and reserves Start for pause/resume.
- Keeps A jump, X/Y/B direct tricks, and hidden X+LB Christ Air; controller Music/Effects toggles remain omitted.

## 1.0.5 — 2026-12-13 · Direct gamepad tricks

- Maps A to jump, X to kickflip, Y to heelflip, and B to shove-it.
- Adds hidden X+LB for Christ Air, keeps B as Back in menus/paused play, and moves Golden Goat skin to RB.
- Removes controller shortcuts for Music and Effects; keyboard M/N and the visible buttons remain available.

## 1.0.4 — 2026-12-13 · Keep Practice Pier objectives recoverable

- Revives the Practice Pier stomp crab when the stomp objective becomes active, even if it was defeated earlier.
- Updates Practice Pier prompts to the current ↑/W jump and Z/J kickflip controls.
- Resumes an already-unlocked audio context after browser visibility returns, covering Chrome-family and Floorp suspension behavior.

## 1.0.3 — 2026-12-13 · Correct direct trick aliases

- Groups Z/X/C under the arrow-key controls and J/K/L under the WASD controls.
- Retains Z+C / J+L as the hidden Christ Air chords and leaves gamepad/touch directional tricks unchanged.

## 1.0.2 — 2026-12-13 · Direct trick controls

- Establishes direct keyboard trick controls while keeping jump on ↑/W and preserving gamepad/touch directional tricks.
- Adds the hidden Z+C / J+L Christ Air chord as an easier keyboard input; the original opposite-direction gesture remains available.

## 1.0.1 — 2026-12-13 · Keep music flowing through SFX

- Fades the level track during the death sting, then resumes it without restarting after the sting finishes.
- Ducks the soundtrack behind the Christ Air jingle and fades it back after the sequence.

## 1.0.0 — 2026-12-13 · Final course release

- Promotes the verified 0.8.x gameplay, rendering, account, persistence, and leaderboard stack to the final course release.
- Centers keyboard and gamepad control graphics beneath their column headings while keeping action labels left-aligned.
- Rebuilds spinning coins as stepped pixel sprites with a limited animation cadence to match the game's 16-bit rendering.
- Adds a distinct two-note jump chirp and stronger jump-pad launch sound, resumes suspended audio before playback, and includes a subtle clean-landing
  tick without changing jump physics, collision, scoring, or the 1.0.0 version.
- Gives Christ Air a descending 440/370/294/262 Hz PC-speaker sequence with 350/320/450/566 ms notes and 20 ms gaps, separate from ordinary trick
  feedback.
- Keeps local `.silence` limited to music while preserving sound effects for play feedback and explicitly enables both channels in production.
- Keeps anonymous leaderboard reads, wakeboarding, trusted landed-trick metrics, partner branding, and mobile orientation locking out of 1.0.0.

## 0.8.17 — 2026-12-13 · Ground vertical props behind terrain

- Renders rail posts, checkpoint and finish poles, supported pipes, block/tire towers, and packed-snow/sandbag towers from below the foreground ground
  to the playfield bottom, so only the portions emerging from the ground remain visible.
- Preserves intentional floating blocks and all collision, route, hitbox, control, jump, and scoring behavior.

## 0.8.16 — 2026-12-13 · Keep early trail jumps in frame

- Gives tall trail levels one viewport of upward camera headroom so held jumps from the opening shelves remain fully visible.
- Preserves the zero-upper-bound camera behavior of flat skateboarding and surfing courses.

- Keeps every slope level's flag-to-shop run-out clear by skipping non-coin props placed at or after the flag, preventing the automatic clear ride
  from becoming blocked.

## 0.8.15 — 2026-12-13 · Clarify basic jumping

- Adds a `Jump` control row that tells keyboard and gamepad players to press or tap for a normal jump.
- Keeps `Jump Higher` directly below it with the existing hold instruction and title-cases every action-column label for consistent scanning.

## 0.8.14 — 2026-12-13 · Keep tall-course scenery in view

- Bounds background vertical parallax on snow and mountain-bike descents so the shared horizon and complete pine silhouettes remain visible instead of
  drifting through the top edge.
- Preserves foreground camera tracking, terrain collision, hitboxes, routes, controls, physics, scoring, and player-facing effects.

## 0.8.13 — 2026-12-13 · Restrict structure depth to grounded blocks

- Extends block visuals downward only when the bottom `B` tile directly meets the authored ground tile beneath it.
- Keeps isolated prize/bridge/ledge blocks at their authored floating size while retaining hidden depth for grounded stair and stack columns plus the
  Shred Shack.

## 0.8.12 — 2026-12-13 · Connect the breaking crest

- Reuses the exact surf backdrop body curve for the white foam cap, so the crest no longer follows a detached parallel path above the wave.
- Keeps small spray flecks close to the connected crest and preserves the animated barrel, layered face, foreground collision surface, routes,
  controls, and scoring.

## 0.8.11 — 2026-12-13 · Settle surfers and jellies into the wave

- Moves the rendered surfboard and wake with the animated whitewater crest while leaving airborne movement, collision geometry, physics, and hitboxes
  unchanged.
- Replaces the World 2 ground-enemy's generic crab silhouette with a recognizable jellyfish bell and tentacles, then covers the tentacle tips with
  foam at the live waterline.
- Keeps surf rail contact aligned to the animated metal rail and preserves pelican, scoring, stomp, bail, and route behavior.

## 0.8.10 — 2026-12-12 · Anchor background landmarks

- Extends grounded landmark silhouettes to one shared horizon baseline so bridges, towers, bowls, piers, signs, radar masts, jetty blocks, and lake
  edges no longer appear to float above the waterline.
- Keeps helicopters and the fort placed above or on a separate cliff silhouette, preserving their intentional depth cues.
- Adds renderer regression coverage for every grounded landmark type without changing physics, collision, controls, routes, or scoring.

## 0.8.9 — 2026-12-12 · Ground block and shop visuals

- Extends the matching sprite body below the bottom-most block in every visible stair or stack so no authored block structure ends above the scene.
- Continues the Shred Shack wall below its nominal facade while keeping the extension behind ground, terrain, and animated whitewater foreground.
- Preserves block collision geometry, player handling, authored positions, routes, controls, scoring, and every solid foreground surface.

## 0.8.8 — 2026-12-12 · Count level time in seconds

- Changes level timers from one display unit per 24 frames to one second per 60 active simulation frames, so the HUD value is a true remaining-second
  count.
- Resets regular levels to 120 seconds and bosses to 160 seconds to preserve the prior real-time allowance, with the hurry warning still arriving with
  40 seconds left.
- Preserves paused-time behavior, timer-expiry wipeouts, respawn timing, and the remaining-time clear bonus.

## 0.8.7 — 2026-12-12 · End blocked rail exploits

- Draws rail support shafts all the way to the viewport bottom, then lets deck, pier, or water foreground cover them so supports remain visible
  through gaps without floating.
- Ejects a rider from a rail when a solid endpoint blocks forward motion, preventing zero-speed infinite grinds and unbounded per-frame grind scoring.
- Audits all active level rail endpoints and preserves normal moving grinds while covering every currently blocked endpoint in regression tests.

## 0.8.6 — 2026-12-12 · Anchor surf structures to the water

- Connects each World 2 kicker to the moving whitewater crest with a lower, same-position wave lip instead of a detached ramp silhouette.
- Draws surf rails as distinct metal grind surfaces held by two end posts that visibly enter the water.
- Extends checkpoint, finish flag, and buoy-pipe shafts below the waterline while keeping them behind the foreground wave, including across gaps;
  checkpoint pennants remain layered in front of grind rails.
- Preserves every surf collision, kicker launch, rail hitbox, course position, and route.

## 0.8.5 — 2026-12-12 · Add game favicon

- Adds a pixel-art Pier Pressure board-and-wave favicon so local and hosted pages render with a branded tab icon instead of requesting a missing
  `favicon.ico`.
- Cache-busts every local game script with the authoritative release version so refreshed tabs cannot combine a new page shell with stale physics or
  rendering code.
- Makes `?level=practice-00` launch the local Practice Pier course consistently with every other stable QA level URL.

## 0.8.4 — 2026-12-12 · Reward hidden Christ Air

- Raises the intentionally hidden Christ Air's base combo entry from 300 to 500 points to reward its opposite-direction gesture and longer committed
  animation.
- Keeps Christ Air's stretched rider and name popup clamped to the visible screen area while the trail worlds scroll vertically.
- Adds source comments that explain the hidden-input omission from player-facing controls while preserving the move's normal combo, landing, bail,
  hitbox, and progress behavior.

## 0.8.3 — 2026-12-12 · Hidden Christ Air

- Adds a hidden, [classic-inspired](https://youtu.be/GUVQHD6j9S0?si=S9epNZCOa-X8GcxC&t=59) opposite-direction gesture that launches Christ Air while
  airborne without exposing its command in the page, pause, or tutorial controls.
- Renders the rider in a stretched, screen-safe pose while holding the active skateboard, surfboard, snowboard, or mountain bike in one hand, with a
  more recognizable bike silhouette, restrained world-specific motion trails, normal combo scoring, and late-landing bail behavior.
- Preserves jump handling, collision geometry, vehicle hitboxes, progress, and every documented control while giving each successful special a
  300-point combo entry.

## 0.8.2 — 2026-12-12 · Smooth surf transitions

- Blends adjacent World 2 deck heights into one eased whitewater path instead of rendering separate rectangular water blocks.
- Rounds the ends of true gaps into curved wave lips while keeping every whitewater band, highlight, collision tile, and authored route aligned.

## 0.8.0 — 2026-12-12 · Visual world polish

- Replaces World 2's tile-like water with a continuous animated whitewater deck, a deep layered wave face, a tall breaking barrel, foam rails,
  wave-lip kickers, and a moving rider wake.
- Gives World 2 a pointed, angled surfboard whose raised nose sits above the wave while foreground foam covers its tail.
- Matches that presentation quality in the other active worlds with a wheeled concave skateboard, grind sparks, sunset/neon motion, a shaped
  snowboard, bindings, powder, wind, a suspended mountain bike, and desert dust.
- Shows the authoritative version in a subtle badge beneath the page logo and moves input-device information into the page footer.
- Preserves collision geometry, controls, course layouts, routes, and gameplay physics across all visual changes.

## 0.7.24 — 2026-12-12 · Practice Pier crab retry

- Restores the Practice Pier stomp crab at its authored station after it leaves the camera while the player is retrying the tutorial.
- Keeps stomped/dead enemies gone and preserves normal off-screen enemy cleanup outside Practice Pier.

## 0.7.23 — 2026-12-12 · Clickable world map rows

- Hit-tests world-map canvas clicks so clicking Practice Pier selects and launches the tutorial instead of opening World 1.
- Maps numbered world rows to their matching world before submission and cache-busts the input script so refreshed VS Code tabs use the new behavior.

## 0.7.22 — 2026-12-12 · World map table clarity

- Makes Practice Pier a peer selectable row with a play-shaped tutorial icon instead of a question-mark header.
- Adds explicit `WORLD`, `CLEARED`, and `STATUS` columns so progress and lock/star state are understandable at a glance.

## 0.7.21 — 2026-12-12 · VS Code canvas clicks

- Uses the standard click event for canvas menu, offer, and resume actions so a fresh VS Code integrated-browser tab can advance.
- Preserves the guard against pausing active play accidentally and keeps canvas/menu clicks from unlocking music.

## 0.7.20 — 2026-12-12 · Late-world level rhythm

- Breaks up World 3 and 4's repetitive downhill stretches with named rollers, switchbacks, wind lips, powder gullies, rock shelves, and final-third
  skill lines.
- Caps authored trail dead space at twenty columns and requires multiple grade reversals in every snow and MTB course.
- Keeps all zero-wipeout routes, gap limits, kicker spacing, uphill momentum, controls, and collision behavior intact.

## 0.7.15 — 2026-12-12 · Fresh-tab click freeze

- Starts the render loop immediately instead of waiting for a web-font request that can remain pending in a fresh tab.
- Keeps a queued first click, key press, or gamepad edge until authentication readiness instead of clearing it during startup.

## 0.7.14 — 2026-12-12 · Input and guest leaderboard clarity

- Keeps canvas clicks on menu/continue/resume paths so clicking an active run no longer pauses it as an accidental Start press.
- Starts music only from keyboard, gamepad, touch-control, or explicit Music-button input; merely clicking the game canvas no longer unlocks audio.
- Explains that standings require sign-in instead of issuing an unauthenticated leaderboard request.
- Retains pause-only Backspace/B quitting.

## 0.7.12 — 2026-12-12 · Direct Practice Pier entry

- Removes the first-run intro-story freeze; a fresh title click opens the Practice Pier offer directly.

## 0.7.11 — 2026-12-12 · Fresh Practice flow

- Shows the intro continue prompt as soon as input is accepted, avoiding the fresh-page Practice Pier freeze appearance.

## 0.7.10 — 2026-12-11 · Local audio defaults

- Shows Effects and Music as off immediately when the ignored local `.silence` marker is present.
- Cache-busts audio scripts to ensure refreshed local pages use the updated visible toggle state.
- Keeps the Effects and Music toggles independent, labels the SFX control clearly, and makes the first Effects-button click toggle immediately.
- Makes Practice Pier a selectable world-map row directly above World 1 instead of a hidden X-key action.
- Restricts `.silence` to the ignored local preview marker; production builds always start audio enabled.
- Renames and simplifies the control cards, moves Select / Continue into App Controls, and reserves Esc/P for pause while Backspace/B handles back and
  quit.

## 0.7.9 — 2026-12-11 · Complete controller mappings

- Groups keyboard gameplay and app controls into contrasting panels.
- Adds controller equivalents for sound (LB), music (RB), and skin switching (Y), while retaining B/Start/Select navigation.

## 0.7.8 — 2026-12-11 · D-pad icon polish

- Uses full D-pad cross SVGs with highlighted directional arrows in the gamepad control column.

## 0.7.7 — 2026-12-11 · Gamepad icon polish

- Replaces CSS gamepad chips with self-authored SVG A/X/d-pad/Start controls and removes the redundant control-summary note.

## 0.7.6 — 2026-12-11 · Control table polish

- Adds a gamepad column with colored Xbox-style button icons to the control table.
- Splits Heelflip and Pop Shove-It into separate rows and removes Space from ollie controls.

## 0.7.5 — 2026-12-11 · Control layout clarity

- Replaces the mixed keyboard list with an arrow-native versus WASD/alternate control table.

## 0.7.4 — 2026-12-11 · Version badge alignment

- Places the page version directly beneath the trailing `URE` in `PRESSURE` and removes duplicate footer build metadata.

## 0.7.3 — 2026-12-11 · Aligned version badges

- Places a teal `vX.Y.Z` badge to the right of the Pier Pressure page logo.
- Restores the build number in the in-game title screen while retaining the subtle page footer metadata.

## 0.7.2 — 2026-12-11 · Leaderboard preparation

- Adds Global GOAT, world, and per-level standings for signed-in players while preparing for a later anonymous-read proposal.
- Keeps score submission, nickname editing, personal bests, and account queues authenticated-only.
- Does not include the anonymous-read proposal in game 1.0.0.

## 0.7.1 — 2026-12-11 · Subtle build label

- Moves the build number and input-device indicator out of the game canvas into a dim page footer.

## 0.7.0 — 2026-12-11 · Playtest release

- Promotes the completed playtest feedback work to release 0.7.0.
- Keeps the frontend game version separate from the backend contract version; contract 0.10/0.11 does not imply game 0.9.
- Targets game 1.0.0 as the final release after review and publication verification.

## 0.6.5 — 2026-12-11 · Lock status clarity

- Adds a lock icon beside every locked world and level while preserving the unlock requirement text.

## 0.6.4 — 2026-12-11 · Control guide clarity

- Groups controls into Gameplay, Game/App, and Gamepad sections.
- Gives Esc, P, M, N, and G separate rows and individual keycap graphics.

## 0.6.3 — 2026-12-11 · Consistent surf direction

- Makes every active surfing level run left-to-right, preserving variety through course geometry and wave visuals instead of reversing controls.
- Updates surfing copy, the level bible, specification, and direction regression coverage to match the consistent course flow.

## 0.6.2 — 2026-12-11 · Release metadata

- Makes `pyproject.toml` the authoritative release version and keeps the title-screen `PP.VERSION` synchronized with it.
- Adds a regression check so future frontend releases cannot increment only one version source.

## 0.6.1 — 2026-12-11 · Playtest follow-up

- Makes world progression explicit: later worlds stay locked until the prior world is clear, and the boss-clear card selects and labels the next
  world.
- Makes Waimea Bay run right, shows direction arrows on cards, and renders the surfing deck as rolling whitewater without changing collision physics.
- Keeps P/Esc pause visible at launch and in the page controls. Adds a visible Music on/off button, persists its choice, and lets enabling music clear
  an active sound mute.
- Lowers kicker launch height to match the authored coin arcs, restores gap coins above World 3 pits, marks two low pit coins as intentional easter
  eggs, smooths Heavenly's pipe, and removes the Mavericks radar-box artifact.
- Compacts snow and MTB finish padding, adds a more technical Vail line and varied village exits, and gives bikes faster, steadier uphill traction.
- Limits client results and the backend guard to 1,000,000 points; a higher forged safe integer is rejected before queueing or insertion.
- Updates the pinned Supabase CLI from 3.2.0 to 3.6.0.

## 0.6.0 — 2026-12-08 · Playtest fixes and Practice Pier

Fixes from the four-tester playtest (plan: playtest feedback doc).

- **Practice Pier** (FR-020): an optional 8-step tutorial level outside the four worlds. Offered once after the first title screen and always
  reachable with X on the world map. Prompts show keyboard or gamepad wording, and each step waits for you to do it. No lives or timer. A practice
  clear is local only: never submitted and never queued.
- **Pause:** Esc, P, Start and Select all pause and resume. X quits to the map from pause (Esc no longer quits by accident). The pause screen shows
  the world's controls card, including "hold back to brake" on slope worlds.
- **Sign-in and sign-out switch accounts in place.** No page refresh; the game returns to the title with a notice, and unsent scores are flushed
  (bounded to 3 s) before sign-out. Contract 0.10 records the behavior.
- **Terrain obstacles:** crates, hazards and gulls on trail levels are now placed on the finished ground. Before, ones placed behind or ahead of the
  build cursor could sink to the bottom row (34 found). Heavenly, Soldiers Park, Vail, Moab and Virgin spacing adjusted so no obstacle sits right
  before a kicker.
- **Slope handling:** top speed on steep downhill capped at 3.6 (was 4.0); uphill slowdown eases in instead of stopping dead; the camera looks further
  ahead at speed.
- **Feedback:** stomping or bumping an enemy shows a +100/+150 popup; the HUD star count no longer runs off-screen at 5 stars; a locked level says
  which level to clear first.
- **Text:** surfing intro says some waves run left; world intros mention practice and braking; the how-to panel sits above the account panel.
- Tests: headless harness waits for the title timer (removes a flaky race); new tests for pause, popups, locked levels, account switch, buried
  obstacles, kicker spacing, the Practice Pier route and first-launch offer.

Also in 0.6.0 (deployed earlier under Unreleased):

- Mirrors landmark artwork and directional ambient motion with left-running levels, and faces flying enemies toward their velocity.
- Creates the ignored local guest config from the tracked example before `make run`, eliminating expected `/config.js` 404s.
- Makes the first Effects-button click toggle sound effects immediately, without changing music.
- Makes the tracked empty `.silence` marker start both development previews and published Pages builds with sound effects and music muted.
- Shortens ground braking and adds recovery gaps between generated obstacle chunks so tight level sections are easier to line up.
- Replaces every generated active layout with a spot-specific authored course, adds route/uniqueness coverage for all 21 slots, and keeps the pending
  wakeboarding course hidden from normal selection.

## 0.5.0 — 2026-11-24 · Music

- Procedural chiptune soundtrack in `js/music.js` (FR-019). No audio files: tracker-style scores rendered live through Web Audio with
  pulse/triangle/saw voices and noise drums, the same technique as the v1 sound effects.
- One theme per world: _Boardwalk Bounce_ (skate), _Pipeline Pull_ (surf), _Powder Line_ (snow), _Rampage_ (MTB), plus a title theme and _Golden_ for
  the Goat ending.
- Each level is a variant of its world's theme: key, tempo and layers grow from level 1 to the boss; the full arrangement kicks in while a combo is
  building; tempo lifts 10% in the last 60 seconds and resets on leaving the level. Menus preview the hovered world's theme; the death sting plays
  alone.
- `N` toggles music only (saved on the device). The `M` / Effects control changes sound effects without changing the music preference. Keys typed in
  form fields (nickname) are ignored. Starts on the first key, click, tap, gamepad button or stick; pauses with the game; rebases its clock after a
  background tab.
- Self-wiring drop-in: `music.js` plus one `<script>` tag. No changes to `engine.js`, `input.js`, physics, scoring, results or the account/backend
  code.

## 0.4.0 — 2026-11-23 · Accounts and GOAT standings

- Aligns the account adapter to contract 0.9 with Supabase GitHub sign-in and account-isolated offline queues.
- Adds a personal progress view, public nickname editing, and an authenticated Global GOAT leaderboard shown first after sync.
- Global GOAT sums one personal best per active level; clean stars, then levels cleared, break equal-score ties. World and per-level boards remain
  available.
- Raw landed-trick totals remain out of scope until the shared contract has a trusted result field for them.
- No gameplay or level physics changes.

## 0.3.0 — 2026-11-11 · Spec alignment

Matches `specs/001-pier-pressure-expansion/spec.md` (aligned draft) and `contract.md` v0.4.

- Contract v0.4 error semantics: `409` = exact duplicate already accepted → treated as saved; `422`/`400`/`403` = rejected, never shown as saved,
  dropped from the retry queue; `401`/`503`/network = kept in the queue and retried with the same `submissionId`.
- Reserved worlds are never submitted: `PP.API.isActiveWorld()` blocks `wakeboarding-*` results (FR-006).
- Clear screen distinguishes _saved_ / _device-only_ / _will retry_ / _rejected_.
- No gameplay changes from 0.2.0.

## 0.2.0 — 2026-11-09 · Four-world build (accepted frontend baseline)

- v1 engine ported into modules; 4 active worlds × 5 levels; wakeboarding reserved and hidden (`PP.FLAGS.showPendingWorlds`).
- Height-map terrain with slope physics for snowboarding and mountain biking; v1 flat handling for skateboarding and surfing (FR-003).
- Vehicles: skateboard · surfboard (v1 shape) · snowboard · mountain bike, with per-world trick names.
- Hand-authored: Pier 1-1, Venice, Waimea (runs left), Heavenly, Olympic Valley, Jackson Hole, Alaska, Virgin. Others procedural and marked `DRAFT`.
- Attempts, wipeouts (collision / fall / timeout), lives, checkpoints, no-retry star, per-level best + star in localStorage.
- Result submission adapter with offline queue; results labelled device-only until a backend accepts them.
- Keyboard, standard gamepad, optional touch pad. URL test switches (`?level=`, `?unlock=1`, `?skipstory=1`, `?goat=1`).
- ROOK → GOAT storyline; Golden Goat cosmetic skin after clearing all four worlds.
- Embed mode and `config.js` for partner hosting (see `EMBED.md`).

## 0.1.0 — 2026-11-07 · v1 prototype

- Single level (Sunset Boardwalk), 16-bit render pass.
