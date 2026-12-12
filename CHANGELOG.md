# Pier Pressure frontend — changelog

Versions are `PP.VERSION` in `js/core.js` and show on the title screen.

## Unreleased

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
- Makes the first Sound-button click unlock audio without immediately muting it; later clicks retain the normal sound toggle.
- Makes the tracked empty `.silence` marker start both development previews and published Pages builds with sound effects and music muted.
- Shortens ground braking and adds recovery gaps between generated obstacle chunks so tight level sections are easier to line up.
- Replaces every generated active layout with a spot-specific authored course, adds route/uniqueness coverage for all 21 slots, and keeps the pending
  wakeboarding course hidden from normal selection.

## 0.5.0 — 2026-11-24 · Music
- Procedural chiptune soundtrack in `js/music.js` (FR-019). No audio files: tracker-style scores rendered live through Web Audio with pulse/triangle/saw voices and noise drums, the same technique as the v1 sound effects.
- One theme per world: *Boardwalk Bounce* (skate), *Pipeline Pull* (surf), *Powder Line* (snow), *Rampage* (MTB), plus a title theme and *Golden* for the Goat ending.
- Each level is a variant of its world's theme: key, tempo and layers grow from level 1 to the boss; the full arrangement kicks in while a combo is building; tempo lifts 10% in the last 60 seconds and resets on leaving the level. Menus preview the hovered world's theme; the death sting plays alone.
- `N` toggles music only (saved on the device). Mute-all follows the existing Sound button / `M` state, so music and effects stay in sync. Keys typed in form fields (nickname) are ignored. Starts on the first key, click, tap, gamepad button or stick; pauses with the game; rebases its clock after a background tab.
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
