# Pier Pressure — Gameplay Design (frontend component)

Owner: Chris. This is the level bible and the list of gameplay decisions that still need the team.
Cross-references: `../specs/001-pier-pressure-expansion/spec.md`, `contract.md`,
`checklists/design-decisions.md`.

## 1. What exists today (v0.2.0-dev)

- The v1 game (one level, "Sunset Boardwalk") keeps the same jump/speed envelope, tile semantics,
  and scoring in a data-driven engine. Ground braking is intentionally quicker so the rider can
  stop cleanly around the expansion's denser obstacle clusters.
- 4 worlds × 5 active levels + 1 pending wakeboarding slot = 21 authored level slots. Every active
  course has a stable, spot-specific line; the hidden wakeboarding slot is ready but not part of the
  four-world release until accepted. The old procedural builders remain only as authoring aids.
- Level direction: a level can run right→left (`dir: -1`). Levels are always authored
  left→right and mirrored at build time, so authoring is one mental model.
- Themes: per-world palette, sky, water/snow/dirt floor, enemy and hazard skins, backdrop type,
  mid-layer plants, and per-level landmark silhouettes. Brand colors (pink/teal/sun/ink) are fixed.
- Flow: title → story → world map → level select → (world intro) → play → clear → next level /
  world-clear card → … → GOAT ending → Golden Goat skin unlocked (New Game+).
- Input: keyboard, standard gamepad, touch pad.
- Persistence: localStorage now; `api.js` speaks contract v0.3 and queues offline.

## 2. Storyline

**Premise.** ROOK is a nobody from the pier with a borrowed board. The GOAT — Greatest Of All
Time — is a legend nobody has met. The arc: *nobody becomes the GOAT; you get built into one.*
(Yes, that rhymes with a certain memoir title on purpose.)

| Beat | Where | Text lives in |
| --- | --- | --- |
| Intro | first time pressing start | `story.js → intro` |
| World intro | first time entering a world's level 1 | `story.js → worldIntro[worldId]` |
| World clear | after a world's boss | `story.js → worldClear[worldId]` |
| Finale | clearing Virgin **with every other level already cleared** | `story.js → finale`, `engine.js → updateEnding` |
| Unlock | end of finale | `story.js → goatUnlock` |

**Golden Goat.** Cosmetic skin: gold palette + horns + beard + soft glow; same hitbox, same
physics (keeps FR-003 honest). Toggle with **G** on the world map once unlocked. Persisted in
save data (`skin`, `goat`). Because the unlock can be *derived* from "all levels cleared", the
backend needs **no new contract field** — `GET /me/results` is enough to restore it on a new
device. Worth confirming with Dante.

Clearing Virgin before the other worlds shows the world-clear card plus "Clear every world to
become the GOAT." so the player knows what's left.

## 3. Level bible

Directions: ◀ = runs right-to-left. Landmarks are the silhouettes drawn on the far parallax
layer at the given fraction of the level (`worlds.js`). "Draft" is reserved for future unfinished
layouts; no current level slot uses it.

### World 1 · PIER (skateboarding) — `skateboarding-0N`
| # | Level | Modeled on | Landmarks | Status |
| --- | --- | --- | --- | --- |
| 1-1 | Sunset Boardwalk | the v1 pier | ferris wheel + coaster (×2) | **authored (v1)** |
| 1-2 | Venice Beach | Venice Skatepark on the sand | lifeguard tower, bowl, pier | **authored** — three "bowls" (deck dips), long boardwalk rail |
| 1-3 | Embarcadero | EMB, San Francisco | Bay Bridge, Ferry Building clock tower | **authored** — plaza ledges, fountain and bridge gaps |
| 1-4 | Love Park | JFK Plaza, Philadelphia | LOVE sign, City Hall tower | **authored** — granite plaza, fountain line, symmetric transfers |
| 1-5 | Burnside (boss) | Burnside Skatepark, Portland | Burnside Bridge, two bowls | **authored** — bowls, pillars, rails, and tight bridge exits |

### World 2 · WAVE (surfing) — `surfing-0N`
"If Mario levels were on a wave." Floor = whitewater, rails = foam lines, kickers = the lip,
hazards = buoys, ground enemy = jellyfish, flyer = pelican.
| # | Level | Modeled on | Dir | Landmarks | Status |
| --- | --- | --- | --- | --- | --- |
| 2-1 | Waimea Bay | Waimea, North Shore Oʻahu | ◀ | Jump Rock, lifeguard tower, green valley ridge | **authored** — big open sections, tall lips (size, not technicality) |
| 2-2 | Pipeline | Banzai Pipeline | ◀ | tower, ridge | **authored** — low barrel roof, tight exits, double lips |
| 2-3 | The Wedge | Newport Beach, CA | ▶ | the jetty, Balboa Pier | **authored** — short peak with one oversized launch |
| 2-4 | Mavericks | Pillar Point, **Half Moon Bay**, CA | ▶ | Pillar Point cliff + radar dome | **authored** — long drop-ins, two cliff shelves |
| 2-5 | Nazaré (boss) | Praia do Norte, Portugal | ▶ | cliff, lighthouse (Forte de São Miguel), fort | **authored** — three build-ups and major lips toward the fort |

Direction note: Waimea and Pipeline are lefts (your call, and correct). The Wedge and Mavericks
are ridden mostly as rights, so they run ▶. Nazaré is an A-frame peak; I made the boss run ▶
toward the lighthouse. Change `dir` in `worlds.js` if you want otherwise.

### World 3 · PEAK (snowboarding) — `snowboarding-0N`
**Height-map terrain + slope — the first world-specific handling (decision 2026-11-09, Chris).**
Snow and MTB levels are built on a continuous height-map (`PP.Trail`), not tiles: the ground is a
line of varying pitch sampled per pixel, the rider's feet follow it and he leans with it. Gravity
pulls him by the *actual gradient under him* — `pull = theme.slope × gradient` (snow 0.14, MTB
0.12; a 1:2 pitch pulls 0.07 px/frame²), top speed rises with steepness (3.1 flat → 4.0 at 45°),
flat benches have no pull, and he can only edge uphill slowly. He sits still at the gate until the
first input. Drops are true vertical faces; gaps are absent ground. Authoring is sequential:
`T.run(cols, rowsPerCol)`, `T.flat(n)`, `T.drop(rows)`, `T.gap(n)`, `T.kick()`, with props and
features placed relative to the cursor (see `core.js` → PP.Trail). Other worlds are unchanged. **This departs from the
draft spec's "identical handling in every world" (FR-003)** — flag it to Dante so the SpecKit
rewrite records it as intended: *snowboarding levels slide; all other worlds share handling.*

**Vehicle.** A snowboard (`SKINS.snow.vehicle = 'snowboard'`): lifted nose and tail, two bindings,
teal base stripe, spray off the tail when carving. Tricks renamed and re-animated on the same
inputs and points — X = **Frontside 360** (rider and board spin together), ↑+X = **Backflip** (rider and
board rotate together), ↓+X = **Method** (board tweaks up, hand grabs). Bail sends the board tumbling.

**Trail levels** (same engine treatment as World 4): tall descending grids, vertical camera,
named features. Snow vocabulary via the generator's `names` map — Start Gate, Spine (ridgeline),
Couloir (chute), Cliff Drop, Step-Down onto packed-snow blocks, Road Gap (canyon gap), Step-Up,
Hip, Finish. Ground renders as layered snowpack with blue shadow strata; hazards are orange snow
fence; ground enemy marmot, flyer raven; snow falls in the backdrop. ROOK wears a winter kit here
(teal shell, pink beanie, goggles, white board) — `SKINS.snow`.
| # | Level | Modeled on | Landmarks | Status |
| --- | --- | --- | --- | --- |
| 3-1 | Heavenly | High Roller Park, South Lake Tahoe | lake (Ridge Run view), peak, gondola, lake, lodge tower | **authored** — the park level; see line map |
| 3-2 | Olympic Valley | Palisades Tahoe (formerly Squaw Valley) | Granite Chief peak, the Palisades cliff, peak, tram, village tower | **authored** — Granite Chief → the Palisades → KT-22; see line map |
| 3-3 | Vail | Back Bowls | two peaks, Vail Village clock tower | **authored** — broad open bowls, glades, fences, road gap |
| 3-4 | Jackson Hole | Rendezvous Mountain / Corbet's | red tram, Tetons, cliff, village clock tower | **authored** — see line map |
| 3-5 | Alaska (boss) | Chugach Range | heli (start + LZ), spines | **authored** — heli drop, no checkpoint |

**Heavenly line map (3-1), 230 × 38, Sky Express → California Lodge.** The snow world's park
level: jumps, jibs, a pipe and tire stacks on a moderate descent, then the steep exit. Rails return
here because it is a terrain park; the other snow levels are freeride.
```
col   0-7   Sky Express          summit (row 5), Lake Tahoe on the far layer
col  8-19   Ridge Run            four rollers
col  20-30  High Roller Park     tire stacks to tap or clear (B blocks, black rubber in this world)
col  31-36  55-FOOTER            kicker, 4-tile gap, land 1 lower, coin arc             (300)
col  41-47  65-FOOTER            kicker, 5-tile gap, land 1 lower, coin arc, raven     (400)
col  53-64  Down Rail · Flat Box jib line (rails two rows above the snow)
col  66-74  The Pipe             2-row trough: drop in, ride it, pop out
col  81-98  Soldiers Park        three terraces, one row down each: rail · tire stack · rail
col 104-109 SOLDIERS BOOTER      kicker, 4-tile gap                                     (350)
col 117-127 Jackpot Rail         the long one
col 131-157 Gunbarrel            6-row chute, four bumps, 7-row chute                   → row 30
col 161-165 GUNBARREL HIP        3-tile gap                                             (250)
col 165-229 California Lodge     flag 214, Shred Shack 219
```
Checkpoint at col 99, leaving the Soldiers terraces.

Research behind 3-1: High Roller is Heavenly's expert park on the California side between Sky
Express and Canyon Express (a show for the Sky chair), with a 55-ft and a 65-ft jump, tire stacks
to clear or tap, and rails/boxes/jibs above and below the halfpipe (the pipe returned after a
five-year hiatus, built in nine days — the South Shore's only pipe). Siblings: Groove (skate-park
layout), Ante Up (jib line of old water pipe and scrap), Player's Park (triple jump line), High
Roller Nightlife (lit night park, DJs, Jackpot Rail Jams with $1,000 purses). The South Shore
Soldiers camp (March spring break, founded by Tahoe pro Jimmy Halopoff with Heavenly coach Ed
McClain and Rob Crosby) ran a private, terraced terrain park and pipe inside High Roller, with pro
guests, daily video analysis, and a tongue-in-cheek enlisted/boot-camp voice — "soldiers" who
party at night and progress by day. Sources: Snowboarder, Snowboard Magazine, Tahoe Daily
Tribune, Newschoolers, Nevada Appeal, Vail Resorts news (2005–09); OnTheSnow and
snow-online resort guides; skiheavenly.com.

*Story-card hook for 3-1:* the Soldiers voice suits the game's register — ROOK "enlists" for a
week at the camp. Worth writing the World 3 intro around it.

**Olympic Valley line map (3-2), 220 × 44, Granite Chief → the village.** Three acts.
```
col   0-7   Granite Chief Peak   bootpack summit (row 4)
col   8-16  The Attic            three rollers
col  17-21  GRANITE CHIEF CLIFFS 3-row drop                                            (200)
col  33-37  GRANITE STEP-DOWN    kicker, 3-tile gap, land 4 lower on snow blocks       (300)
col  45-56  Siberia Ridge        spine above the Siberia chair
col  57-61  THE PALISADES · EXTRA CHUTE   5-row mandatory air                          (400)
col  67-72  Main Chute           6-row chute
col  78-85  THE CHIMNEY          6-row mandatory air into a two-tile slot, then 3 more (600)
col  86-93  KT-22 · Rock Garden  boulders on the bench                 ← checkpoint (col 86)
col  94-96  Chute 75             the elevator shaft, 3 rows
col 101-106 THE FINGERS          kicker, 4-tile gap, coin arc                          (350)
col 114-117 Moseley's            roller
col 125-126 MOUNTAIN RUN         1-row drop                                            (100)
col 126-219 Olympic Valley       flag 204, Shred Shack 209
```
Research: Granite Chief is the resort's highest, most remote expert terrain (2,746 m), hike-to peak,
glades, cliffs and small hits, the Attic; the Palisades are the hike-to cliff band above Siberia
Express — Extra Chute, Main Chute, National, the Chimney — mandatory air, "when in doubt, air it
out," the public training ground of freeskiing and the zone the resort renamed itself after; KT-22
("the Mothership") rises from the base with Chute 75, the Fingers, Moseley's/West Face, Rock
Garden, Eagle's Nest, and funnels to Mountain Run; the 1960 Olympics gave the valley its name.
Naming: the resort retired "Squaw Valley" in 2021 (the word is a slur); the level is titled
Olympic Valley with the former name in the place line for history. Sources: Freeskier, Palisades
Tahoe blog, OnTheSnow, evo, Yardbarker, SnowStash, The Avant Ski, Unofficial Networks.

**Jackson Hole line map (3-4), 200 × 38, summit → Teton Village:**
```
col   0-7   Tram Dock            summit shelf (row 4), red tram overhead
col  8-13   Rendezvous Bowl      two rollers
col 14-19   approach → CORNICE AIR   6-row mandatory drop into a 2-tile slot        (500)
col 22-27   Corbet's Couloir     6 more rows, one per column
col 28-35   bench, fence, marmot → kicker
col 36-38   STEP-DOWN            land 4 rows lower on snow blocks                    (350)
col 48-58   Spine
col 59-63   CLIFF DROP           4 rows                                              (300)
col 73-84   bench, marmot → kicker
col 79-84   ROAD GAP             6 tiles over the cat track, land 2 lower, coin arc  (600)
col 97-108  The Hobacks          three long rollers (fall line)
col 116-118 STEP-UP              3 rows                                              (250)
col 129-139 Spine
col 140-143 Couloir              4 rows
col 148-150 HIP                  3 tiles                                             (250)
col 151-199 Teton Village        finish, flag 184, Shred Shack 189
```
Checkpoint at the Road Gap landing (col 85).

**Alaska line map (3-5, boss), 210 × 44, heli drop → LZ. No checkpoint: one line, top to bottom.**
```
col   0-9   Heli Drop            player spawns 4 tiles in the air and falls onto the summit
col  10-21  Spine Wall           knife-edge over void
col  22-29  Flutes               8-row chute
col  35-39  STEP-DOWN            5 rows onto snow blocks                             (400)
col  47-58  Spine
col  59-63  CLIFF DROP           5 rows                                              (350)
col  74-81  SLUFF GAP            6 tiles, land 2 lower                               (600)
col  93-100 bench, two fences
col 101-106 Flutes               6 rows
col 107-118 Spine
col 122-130 BERGSCHRUND GAP      7 tiles, land 2 lower — the biggest gap in the game (800)
col 147-150 STEP-UP              3 rows                                              (300)
col 159-167 Couloir              9 rows
col 171-175 HIP                  3 tiles                                             (250)
col 183-186 Glacier Run-out      1-row drop                                          (100)
col 186-209 LZ                   flag 194, Shred Shack 199, heli waiting
```
Timer 400 s. Lose all lives and you restart from the heli — that is the boss.

### World 4 · TRAIL (mountain biking) — `mountain-biking-0N`
**These are trail levels, not platformer levels.** The grid is tall (34–38 rows instead of 15),
the camera scrolls vertically, and the terrain descends from a summit to a finish corral. No
floating blocks, no prize boxes, no rails: the line *is* the level. Coins only mark the arc over
a gap. Named features fire a callout and combo points when cleared airborne (`L.feature`), or a
callout when entered (`L.zone`). Ground renders as sandstone strata with cliff faces; drop
landings get a sandbag wall (`S` tile). Physics is unchanged — only the shape of the dirt.

Freeride vocabulary shared by authored trail levels and the old `PP.draftTrail` authoring aid:

| Feature | Shape in tiles | Points | Real-world reference |
| --- | --- | --- | --- |
| Start Hut | flat summit shelf | — | Riders start from a standing start at the hut on top |
| Ridgeline | 2-thick slab with air on both sides | — | Exposed spines; a Rampage staple |
| Chute | one row down per column | — | Steep entrance/exit chutes (2017's was the steepest ever built) |
| Flat Drop | run off a 3–5-row ledge | 100 + 50/row | Natural drops dug into the ledges |
| Step-Down | kicker → 3-tile gap → land 4–6 rows lower on sandbags | 300–400 | The Goblin Drop lands on a wall of sandbags |
| Canyon Gap | kicker → 5–7-tile gap → land 2 rows lower | 500–800 | The 72–74 ft canyon gap (McGarry's 2013 flip) |
| Step-Up | kicker → 2-tile gap → land 3 rows higher | 250–300 | Step-ups dug to link benches |
| Hip | kicker → 3-tile gap → same-height landing | 250 | Hips/transfers between lines |
| The Sender | 7-row flat drop to a dug landing | 600 | Homage to the big drop tower (2010 360, 2013 flip); dirt-only now, like the 2023 rebuild |
| Finish Corral | flat run-out, flag, shop | — | The finish area at the base of the venue |

Why these shapes: a kicker launch (vy −8.6) carries ~10 tiles at full speed over a landing two
rows lower, so a 7-tile canyon gap needs commitment but is fair; a run-off drop is always safe
(no fall damage), so the exposure is about where you land, not whether you survive — which is
exactly how Rampage judging works (line difficulty, tricks, fluidity, amplitude).

| # | Level | Modeled on | Landmarks | Status |
| --- | --- | --- | --- | --- |
| 4-1 | Whistler | Whistler Bike Park, BC | gondola, peak | **authored** — rhythmic rollers, berms, tabletops |
| 4-2 | Moab | Slickrock, UT | sandstone arch, mesa | **authored** — slab drops, step-ups, canyon line |
| 4-3 | Fort William | Nevis Range, Scotland | Ben Nevis, gondola | **authored** — steep rock/race descent |
| 4-4 | Leogang | Saalfelden Leogang, Austria | peak, gondola | **authored** — repeated hips, tables, hero sender |
| 4-5 | **Virgin** (final boss) | Rampage site, Virgin, UT | mesa, heli, cliff, judges tower, mesa | **authored** — see line map |

**Virgin line map (4-5), summit → base, 200 columns × 38 rows, daylight `virgin` theme:**

```
col   0-7   Start Hut          flat summit (row 4)
col  8-19   Ridgeline          knife-edge slab, hawk overhead
col 20-26   Entrance Chute     7 rows of steep stairs
col 27-34   bench + boulder → kicker
col 35-37   STEP-DOWN          3-tile gap, land 6 rows lower on a sandbag wall   (400)
col 47-58   bench, rattler, rollers (two 1-row steps)
col 59-62   THE SENDER         7-row flat drop to a dug landing                   (600)
col 73-84   bench, boulder, rattler → kicker
col 85-91   CANYON GAP         7 tiles, landing 2 rows lower, coin arc, hawk    (800)
col 92-116  bench, two rattlers → kicker
col 117-118 STEP-UP            2-tile gap, land 3 rows higher                   (300)
col 129-140 Ridgeline          second spine, rattler
col 141-147 Chute              7 rows
col 148-154 HIP                3-tile gap, same height                          (250)
col 165-169 Run-Out Drop       1 row                                            (100)
col 169-199 Finish Corral      flag at 184, Shred Shack at 189
```
Checkpoint sits at the canyon-gap landing (col 92). Boss timer is 400 s.

Research notes behind this: the venue is a fall-line descent on sandstone ridges outside
Virgin, UT; riders and their dig crews build their own lines with hand tools and 75 sandbags
each, no wooden features since the mid-2010s; venues rotate (2024 on the 2018/19 site, the
steepest; 2025 on the 2016/17/21 site with the Goblin Drop and Kyle Strait's chute; 2026 back
at the original 2001–04 site). Sources in the style-notes section below.

#### World 4 style notes (research, 2026-11-09)

Reference points: Cam Zink's brand site (zink.bike), launch coverage of Zink Bikes, Sensus /
R.A.D. Trails coverage, and Red Bull Rampage reporting. Sources at the bottom of this section.

**Vehicle.** In World 4 ROOK rides a mountain bike (`SKINS.mtb.vehicle = 'bike'`): two spoked
wheels that spin with speed, frame, saddle, bars he holds. The three air tricks keep their inputs
and points but are renamed and re-animated — X = **Tailwhip** (bike whips round the head tube),
↑+X = **Backflip** (rider and bike rotate together), ↓+X = **Bar Spin**. A bail sends the bike
tumbling away. Hitbox and physics are unchanged (spec FR-003); it is all in the renderer.

**Palette — the kit.** Sampled from a freeride race kit: black jersey with a white chest band and
red sleeve accents; white pants with a black-and-white lightning-bolt band at the hip; black
flat-brim cap; dark shades; white shoes on a gum sole. Implemented as `PP.KIT_MTB` (themes.js) and
`SKINS.mtb` (render.js); applied automatically in World 4 via `theme.playerSkin`. Palette and
silhouette only — no names, logos or likeness.

**Palette — the place.** Virgin by daylight is hard blue sky, puffy white cumulus, rust/terracotta
sandstone mesas with flat tops, pale tan dust with tire ruts, sage and juniper, dark lava-capped
ridgelines in the distance. Implemented as the `virgin` theme (per-level override on 4-5): blue
banded sky, white clouds, no sunset sun, red-rock far layer, sage/juniper mid layer, dust streaks.
The rest of World 4 keeps the desert-dusk palette so the finale reads as a change of light.

**Brand register (zink.bike).** Dark, industrial product photography; distressed two-color
wordmark (white + coral); bikes named Vacay (150 mm) and Zader (190 mm); "Dream Builder"
configurator with a *Tahoe* preset; colorways Olive, Latte, Alpine White; custom graphics kits;
copy is first-person, confident, anti-homogenization ("everyone else just changed their
stickers"). Takeaways for us: distressed/stencil type for World 4 titles, olive + coral as
secondary accents on blocks/hazards, and a "graphics kit" mindset — the kicker and crate faces
can carry a sticker-style pattern.

**Culture notes.** Reno / Carson City / Tahoe home dirt (Tyrolean trail, Northstar jump park,
Sun Valley dirt jumps, the "Sandbox" compound); dig-crew ethos from Sensus R.A.D. Trails ("leave
the sport a better place than we found it"); Milepost 35 camp at Mt. Hood; Rampage judging =
line difficulty, tricks & style, fluidity/control, size. For level design that argues for:
Whistler as the flow/berm level, a Tahoe-flavored dirt-jump section somewhere in World 4, a
"dig" motif (shovels, rakes, sandbags as props), and a boss that rewards *size* (height bonus
at the flag already scales 100→5000).

**Social-media read (from coverage, not the feed itself).** Short vertical clips, deadpan
narration to camera at the dig site ("big task and undertaking"), build-day vlogs, rider-POV
sends, product drops. A title-card style with lower-third captions would suit World 4's story
cards.

Sources: zink.bike (home, The Company); MBAction, Singletracks, The Loam Wolf (Zink Bikes launch,
Dec 2024); Pinkbike (R.A.D. Trails launch); Tahoe Quarterly (Fall 2024); Marin Museum of
Bicycling / MTB Hall of Fame bio; Red Bull Rampage 2025 coverage (Red Bull, Bikerumor, 3mpg).

#### Shipping to a partner site
See `EMBED.md`. Short version: static host + `<iframe src="…?embed=1">` on a Shopify page,
`config.js` for the backend URL and a "Presented by" line; partner-supplied assets only; CORS on
the backend; team sign-off on scope/IP first.

### World 5 · LAKE (wakeboarding) — PENDING
`spec.md` FR-001 lists five worlds; the storyline Dante OK'd by text (2026-11-07) has four.
Kept as one authored cable-park line (`wakeboarding-01`, Orlando) hidden behind
`PP.FLAGS.showPendingWorlds`. It is playable but excluded from release selection/results while
pending. Deciding is a one-line world-visibility change in `worlds.js` plus a spec edit.

## 4. Authoring a level

```js
// js/levels/<world>.js
PP.LEVELS['surfing-02'] = () => {
  const L = PP.Level(236);          // width in 16px tiles
  L.ground(0, 235);                 // full floor
  L.row(6, 10, 9, 'o');             // coins
  L.set(13, 9, '?');                // prize block
  L.row(31, 40, 10, '=');           // rail
  L.kicker(21).hole(23, 27);        // lip over a channel
  L.crab(17).gull(38, 7);           // ground enemy / flyer (skinned per world)
  L.stairs(205, 8);                 // final staircase
  return L.finish(220, 101, 225).start(3);   // flag col, checkpoint col, shop col
};
```
Always author left→right; set `dir: -1` in `worlds.js` and the engine mirrors it. Keep gaps ≤ 6 for
a full-speed normal jump, and never exceed 7 tiles with a correctly placed kicker. Leave ≥ 7 clear
columns between the top of the final
stairs and the flag (the clear sequence walks the player to the shop). Do not reuse another level's
full geometry; give the course its own named feature sequence and recovery rhythm. Then omit
`draft: true` from the manifest entry.

The legacy procedural platformer aid leaves three empty columns between chunks. Authored courses
must preserve comparable recovery space, and any deliberately close objects need to read as one
challenge rather than accidental clutter.

`index.html` loads `core.js`, `themes.js`, the world builder files, then `worlds.js`. A builder
adds an id-to-function entry in `PP.LEVELS`; the world manifest owns the stable `PP.WORLDS` id,
name, direction, draft state, and landmarks. `PP.buildLevel(world, level)` looks up the builder by
id, calls it to get the authored left-to-right layout, runs it through `PP.finishLevel`, and
attaches the runtime metadata/theme. `finishLevel` mirrors the grid, entities, terrain height map,
features, start/checkpoint/flag/shop, and all directional column data for `dir: -1`.

Keep `dir` as the single source of truth. Do not pre-mirror a level builder, enemy, or landmark.
The renderer mirrors landmark artwork as well as landmark position, aligns ambient drift and
background vehicles with the level direction, and faces airborne enemies toward their current
velocity. This keeps a left-breaking wave authored exactly like a right-breaking level while the
entire runtime scene travels consistently.

## 5. Open gameplay decisions (my recommendations, for the team discussion)

These map to `checklists/design-decisions.md`. The engine has hooks for all of them but
commits to none.

1. **Auto-scroll (spec FR-004).** v1 is camera-follow, not auto-scroll. Dante wrote the spec
   from memory. *Recommend:* keep camera-follow for the MVP (it's what makes rails and
   combos readable); re-word FR-004 to "side-scrolling". If we want pressure, the level timer
   already provides it.
2. **Collision → restart level (spec FR-008) vs v1 lives + checkpoints.** *Recommend:* keep
   lives/checkpoints for playability; define "collision" = a wipeout (death). Penalty = the
   combo you lose + checkpoint restart. Score cannot go negative (floor 0).
3. **Attempt boundaries.** *Recommend:* attempt starts on level load, ends on flag or game
   over; a respawn continues the same attempt (so it *does* disqualify the star); a quit or
   reload abandons it (nothing submitted).
4. **No-retry star.** Already implemented as "zero wipeouts in the attempt that cleared the
   level"; a later clean run can earn it. Awarded and persisted at level clear (phase 3), same
   moment the result is submitted.
5. **Score/star authority.** Frontend computes and submits; backend stores. No anti-cheat.
6. **Retention / leaderboard.** Frontend shows personal best per level and a class-wide,
   all-time, per-level board ranked by score, ties by earlier `completedAt`. Backend decides
   whether to keep every run.
7. **Difficulty.** One difficulty in the MVP; bosses are harder by design (longer, denser,
   400 s timer vs 300 s).
8. **Identifiers.** `worldId` ∈ {skateboarding, surfing, snowboarding, mountain-biking,
   wakeboarding}; `levelId` = `<worldId>-NN`. Matches the contract's synthetic fixture.
9. **Input target.** Chrome/Edge/Firefox desktop + any Standard-Gamepad controller (Xbox,
   PS, Switch Pro all map to it). Touch is a bonus, not a requirement.

## 6. Known gaps / next work

- Partner skin + graphics-kit props for World 4 once assets/permission exist (see EMBED.md §3).
- Nazaré mid-level direction flip (needs a `segments` concept; not trivial, boss-only).
- Account flow UI (sign-in button, name on the HUD) once Dante picks the provider.
- Leaderboard and "my results" screens — `api.js` already has the calls.
- Sound: per-world ambience; the v1 chip SFX are shared.
- Mobile: touch pad works but the screen is small; consider landscape lock.
