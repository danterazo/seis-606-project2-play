# Pier Pressure frontend — changelog

Versions are `PP.VERSION` in `js/core.js` and show on the title screen.

## Unreleased

- Keeps every slope level's flag-to-shop run-out clear: the level builder now skips any solid tile placed past the flag. In 0.6.0 a bin two columns past the Virgin, Utah flag stopped the automatic ride to the shop, so the rider stuck and the clear was never saved (0.7's Virgin rewrite already moved it). Two regression tests win every level and check the ride reaches the shop.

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
- Breaks up World 3 and 4's repetitive downhill stretches with named rollers, switchbacks, wind lips, powder gullies, rock shelves, and final-third skill lines.
- Caps authored trail dead space at twenty columns and requires multiple grade reversals in every snow and MTB course.
- Keeps all zero-wipeout routes, gap limits, kicker spacing, uphill momentum, controls, and collision behavior intact.
## 0.7.15 — 2026-12-12 · Fresh-tab click freeze
- Starts the render loop immediately instead of waiting for a web-font request that can remain pending in a fresh tab.
- Keeps a queued first click, key press, or gamepad edge until authentication readiness instead of clearing it during startup.

## 0.7.14 — 2026-12-12 · Input and guest leaderboard clarity
- Keeps canvas clicks on menu/continue/resume paths so clicking an active run no longer pauses it as an accidental Start press.
- Starts music only from keyboard, gamepad, touch-control, or explicit Music-button input; merely clicking the game canvas no longer unlocks audio.
- Explains the unauthenticated leaderboard state instead of issuing a failing public request while hosted anonymous access remains pending.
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
- Renames and simplifies the control cards, moves Select / Continue into App Controls, and reserves Esc/P for pause while Backspace/B handles back and quit.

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
## 0.7.2 — 2026-12-11 · Public leaderboard
- Lets guests view Global GOAT, world, and per-level standings without signing in.
- Keeps score submission, nickname editing, personal bests, and account queues authenticated-only.
- Adds a proposed contract 0.12 migration granting anonymous EXECUTE only on the two leaderboard RPCs.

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
- Makes world progression explicit: later worlds stay locked until the prior world is clear, and the boss-clear card selects and labels the next world.
- Makes Waimea Bay run right, shows direction arrows on cards, and renders the surfing deck as rolling whitewater without changing collision physics.
- Keeps P/Esc pause visible at launch and in the page controls. Adds a visible Music on/off button, persists its choice, and lets enabling music clear an active sound mute.
- Lowers kicker launch height to match the authored coin arcs, restores gap coins above World 3 pits, marks two low pit coins as intentional easter eggs, smooths Heavenly's pipe, and removes the Mavericks radar-box artifact.
- Compacts snow and MTB finish padding, adds a more technical Vail line and varied village exits, and gives bikes faster, steadier uphill traction.
- Limits client results and the proposed contract 0.11 backend guard to 1,000,000 points; a higher forged safe integer is rejected before queueing or insertion.
- Updates the pinned Supabase CLI from 3.2.0 to 3.6.0.

## 0.6.0 — 2026-12-08 · Playtest fixes and Practice Pier
Fixes from the four-tester playtest (plan: playtest feedback doc).
- **Practice Pier** (FR-020): an optional 8-step tutorial level outside the four worlds. Offered once after the first title screen and always
  reachable with X on the world map. Prompts show keyboard or gamepad wording, and each step waits for you to do it. No lives or timer.
  A practice clear is local only: never submitted and never queued.
- **Pause:** Esc, P, Start and Select all pause and resume. X quits to the map from pause (Esc no longer quits by accident). The pause
  screen shows the world's controls card, including "hold back to brake" on slope worlds.
- **Sign-in and sign-out switch accounts in place.** No page refresh; the game returns to the title with a notice, and unsent scores are
  flushed (bounded to 3 s) before sign-out. Contract history row 0.10-proposed.
- **Terrain obstacles:** crates, hazards and gulls on trail levels are now placed on the finished ground. Before, ones placed behind or
  ahead of the build cursor could sink to the bottom row (34 found). Heavenly, Soldiers Park, Vail, Moab and Virgin spacing adjusted so no
  obstacle sits right before a kicker.
- **Slope handling:** top speed on steep downhill capped at 3.6 (was 4.0); uphill slowdown eases in instead of stopping dead; the camera
  looks further ahead at speed.
- **Feedback:** stomping or bumping an enemy shows a +100/+150 popup; the HUD star count no longer runs off-screen at 5 stars; a locked
  level says which level to clear first.
- **Text:** surfing intro says some waves run left; world intros mention practice and braking; the how-to panel sits above the account panel.
- Tests: headless harness waits for the title timer (removes a flaky race); new tests for pause, popups, locked levels, account switch,
  buried obstacles, kicker spacing, the Practice Pier route and first-launch offer.

Also in 0.6.0 (deployed earlier under Unreleased):
- Mirrors landmark artwork and directional ambient motion with left-running levels, and faces flying enemies toward their velocity.
- Creates the ignored local guest config from the tracked example before `make run`, eliminating expected `/config.js` 404s.
- Makes the first Effects-button click toggle sound effects immediately, without changing music.
- Makes the tracked empty `.silence` marker start both development previews and published Pages builds with sound effects and music muted.
- Shortens ground braking and adds recovery gaps between generated obstacle chunks so tight level sections are easier to line up.
- Replaces every generated active layout with a spot-specific authored course, adds route/uniqueness coverage for all 21 slots, and keeps the pending
  wakeboarding course hidden from normal selection.

## 0.5.0 — 2026-11-24 · Music
- Procedural chiptune soundtrack in `js/music.js` (FR-019). No audio files: tracker-style scores rendered live through Web Audio with pulse/triangle/saw voices and noise drums, the same technique as the v1 sound effects.
- One theme per world: *Boardwalk Bounce* (skate), *Pipeline Pull* (surf), *Powder Line* (snow), *Rampage* (MTB), plus a title theme and *Golden* for the Goat ending.
- Each level is a variant of its world's theme: key, tempo and layers grow from level 1 to the boss; the full arrangement kicks in while a combo is building; tempo lifts 10% in the last 60 seconds and resets on leaving the level. Menus preview the hovered world's theme; the death sting plays alone.
- `N` toggles music only (saved on the device). The `M` / Effects control changes sound effects without changing the music preference. Keys typed in form fields (nickname) are ignored. Starts on the first key, click, tap, gamepad button or stick; pauses with the game; rebases its clock after a background tab.
- Self-wiring drop-in: `music.js` plus one `<script>` tag. No changes to `engine.js`, `input.js`, physics, scoring, results or the account/backend code.

## 0.4.0 — 2026-11-23 · Accounts and GOAT standings
- Aligns the account adapter to contract v0.9-proposed with Supabase GitHub sign-in and account-isolated offline queues.
- Adds a personal progress view, public nickname editing, and an authenticated Global GOAT leaderboard shown first after sync.
- Global GOAT sums one personal best per active level; clean stars, then levels cleared, break equal-score ties. World and per-level boards remain available.
- Raw landed-trick totals remain out of scope until the shared contract has a trusted result field for them.
- No gameplay or level physics changes.

## 0.3.0 — 2026-11-11 · Spec alignment
Matches `specs/001-pier-pressure-expansion/spec.md` (aligned draft) and `contract.md` v0.4.
- Contract v0.4 error semantics: `409` = exact duplicate already accepted → treated as saved; `422`/`400`/`403` = rejected, never shown as saved, dropped from the retry queue; `401`/`503`/network = kept in the queue and retried with the same `submissionId`.
- Reserved worlds are never submitted: `PP.API.isActiveWorld()` blocks `wakeboarding-*` results (FR-006).
- Clear screen distinguishes *saved* / *device-only* / *will retry* / *rejected*.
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
