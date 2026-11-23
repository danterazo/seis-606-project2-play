# Pier Pressure frontend — changelog

Versions are `PP.VERSION` in `js/core.js` and show on the title screen.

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
