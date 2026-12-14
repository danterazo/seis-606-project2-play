# Pier Pressure — Gameplay Design (frontend component)

Owner: Chris. This is the level bible and the record of accepted gameplay decisions. Cross-references:
[`spec.md`](../specs/001-pier-pressure-expansion/spec.md), [`contract.md`](../specs/001-pier-pressure-expansion/contract.md), and
[`design-decisions.md`](../specs/001-pier-pressure-expansion/checklists/design-decisions.md).

## 1. What exists today (game 1.0.0)

- The v1 game (one level, "Sunset Boardwalk") keeps the same jump/speed envelope, tile semantics, and scoring in a data-driven engine. Ground braking
  is intentionally quicker so the rider can stop cleanly around the expansion's denser obstacle clusters.
- 4 worlds × 5 active levels + 1 pending wakeboarding slot = 21 authored level slots. Every active course has a stable, spot-specific line; the hidden
  wakeboarding slot is ready but not part of the four-world release until accepted.
- Level direction infrastructure can mirror a course right→left with `dir: -1`, but all active release levels currently run left→right for consistent
  controls.
- Themes: per-world palette, sky, water/snow/dirt floor, enemy and hazard skins, backdrop type, mid-layer plants, and per-level landmark silhouettes.
  Brand colors (pink/teal/sun/ink) are fixed.
- Flow: title → story → world map → level select → (world intro) → play → clear → next level / world-clear card → … → GOAT ending → Golden Goat skin
  unlocked (New Game+).
- World map: Practice Pier is the first peer row, marked with a play-shaped tutorial icon and `UNSCORED` status. `WORLD`, `CLEARED`, and `STATUS`
  headers make `0/5` progress and lock/star states readable at a glance.
- Input: keyboard, standard gamepad, touch pad.
- Keyboard players can use arrow keys with Z/X or WASD with K/J for jump/trick. Tricks are fast enough to chain in a quick jump; the control card
  separates a pressed/tapped `Jump` from a held `Jump Higher`, and a trick started too late still bails.
- Persistence: guest and account-isolated localStorage saves plus durable per-result offline queues. `api.js` implements accepted contract 0.10 with
  the deployed 1,000,000-point score ceiling.

## 2. Storyline

**Premise.** ROOK is a nobody from the pier with a borrowed board. The GOAT — Greatest Of All Time — is a legend nobody has met. The arc: _nobody
becomes the GOAT; you get built into one._ (Yes, that rhymes with a certain memoir title on purpose.)

| Beat        | Where                                                      | Text lives in                                   |
| ----------- | ---------------------------------------------------------- | ----------------------------------------------- |
| Intro       | first time pressing start                                  | `story.js → intro`                              |
| World intro | first time entering a world's level 1                      | `story.js → worldIntro[worldId]`                |
| World clear | after a world's boss                                       | `story.js → worldClear[worldId]`                |
| Finale      | clearing Virgin **with every other level already cleared** | `story.js → finale`, `engine.js → updateEnding` |
| Unlock      | end of finale                                              | `story.js → goatUnlock`                         |

**Golden Goat.** Cosmetic skin: gold palette + horns + beard + soft glow; same hitbox, same physics (keeps FR-003 honest). Toggle with **G** on the
world map once unlocked. Persisted in save data (`skin`, `goat`). Because the unlock can be _derived_ from "all levels cleared", the backend needs
**no new contract field** — the existing `get_my_results` RPC is enough to restore it on a new device.

Clearing Virgin before the other worlds shows the world-clear card plus "Clear every world to become the GOAT." so the player knows what's left.

## 3. Level bible

Directions: ▶ = runs left-to-right. Landmarks are the silhouettes drawn on the far parallax layer at the given fraction of the level (`worlds.js`).
"Draft" is reserved for future unfinished layouts; no current level slot uses it.

### World 1 · PIER (skateboarding) — `skateboarding-0N`

ROOK rides a concave wheeled street deck with a colored grip strip, visible trucks and small wheels. Ground sparks streak from the trucks during
grinds, while animated sunset, neon, and water reflections give the boardwalk the same motion-forward flair as World 2. All rendering remains over the
original flat collision surfaces.

| #   | Level            | Modeled on                   | Landmarks                              | Status                                                           |
| --- | ---------------- | ---------------------------- | -------------------------------------- | ---------------------------------------------------------------- |
| 1-1 | Sunset Boardwalk | the v1 pier                  | ferris wheel + coaster (×2)            | **authored (v1)**                                                |
| 1-2 | Venice Beach     | Venice Skatepark on the sand | lifeguard tower, bowl, pier            | **authored** — three "bowls" (deck dips), long boardwalk rail    |
| 1-3 | Embarcadero      | EMB, San Francisco           | Bay Bridge, Ferry Building clock tower | **authored** — plaza ledges, fountain and bridge gaps            |
| 1-4 | Love Park        | JFK Plaza, Philadelphia      | LOVE sign, City Hall tower             | **authored** — granite plaza, fountain line, symmetric transfers |
| 1-5 | Burnside (boss)  | Burnside Skatepark, Portland | Burnside Bridge, two bowls             | **authored** — bowls, pillars, rails, and tight bridge exits     |

### World 2 · WAVE (surfing) — `surfing-0N`

"If Mario levels were on a wave." A deep layered wave face, tall breaking barrel, continuous animated whitewater crest, metal rails on two submerged
end posts, connected lower wave-lip kickers, and a moving board wake sell the surfing motion while collision remains flat. Adjacent deck heights blend
through eased curves, true gaps end in rounded wave lips instead of hard rectangular seams, and checkpoint, finish, and buoy shafts continue below the
waterline behind the foreground wave. The rider uses a long pointed surfboard with its nose raised above the water and its tail washed over by
foreground foam. The board contact, wake, and ground-jelly rendering follow the animated crest while physics and hitboxes remain on the authored
tiles. The water has no concrete-like tile beams or lattice; hazards are buoys, the ground enemy is a jellyfish with a bell and submerged tentacles,
and the flyer is a pelican. The white breaking crest uses the exact same Bézier crown as the filled backdrop body, with restrained spray held close to
that cap so the top never floats above the tsunami. Across every world, rail support shafts continue to the bottom of the playfield behind the
foreground ground, pier, or water. Gaps reveal the full support while solid foreground hides the buried portion, and a rail endpoint blocked by
collision ejects the rider rather than trapping an infinite grind. Ground-supported block stacks repeat their matching sprite body downward, and the
Shred Shack wall continues below its facade, so neither structure ends in empty air. A `B` column extends only when its bottom tile directly meets
authored ground; isolated bridge, prize, and ledge blocks keep their intentional floating shape. Those renderer-only extensions remain behind
foreground terrain and water; collision surfaces and authored tiles stay unchanged. All grounded background landmarks share the same horizon baseline.
Bridge towers, tower legs, bowls, piers, signs, radar masts, cable supports, jetty blocks, and lake edges terminate at that line; helicopters and the
cliff-top fort remain intentionally elevated.

| #   | Level         | Modeled on                          | Dir | Landmarks                                      | Status                                                               |
| --- | ------------- | ----------------------------------- | --- | ---------------------------------------------- | -------------------------------------------------------------------- |
| 2-1 | Waimea Bay    | Waimea, North Shore Oʻahu           | ▶   | Jump Rock, lifeguard tower, green valley ridge | **authored** — big open sections, tall lips (size, not technicality) |
| 2-2 | Pipeline      | Banzai Pipeline                     | ▶   | tower, ridge                                   | **authored** — low barrel roof, tight exits, double lips             |
| 2-3 | The Wedge     | Newport Beach, CA                   | ▶   | the jetty, Balboa Pier                         | **authored** — short peak with one oversized launch                  |
| 2-4 | Mavericks     | Pillar Point, **Half Moon Bay**, CA | ▶   | Pillar Point cliff + radar dome                | **authored** — long drop-ins, two cliff shelves                      |
| 2-5 | Nazaré (boss) | Praia do Norte, Portugal            | ▶   | cliff, lighthouse (Forte de São Miguel), fort  | **authored** — three build-ups and major lips toward the fort        |

Direction note: every active surf level runs right. Pipeline's tight barrel identity comes from its geometry and low foam roof rather than reversed
controls. The level card still prints an arrow.

### World 3 · PEAK (snowboarding) — `snowboarding-0N`

**Height-map terrain + slope — the first world-specific handling (decision 2026-11-09, Chris).** Snow and MTB levels are built on a continuous
height-map (`PP.Trail`), not tiles: the ground is a line of varying pitch sampled per pixel, the rider's feet follow it and he leans with it. Gravity
pulls him by the _actual gradient under him_ — `pull = theme.slope × gradient` (snow 0.14, MTB 0.10), top speed is capped at 3.6 px/frame, and bike
traction climbs at 0.17 px/frame², flat benches have no pull, and he can only edge uphill slowly. He sits still at the gate until the first input.
Drops are true vertical faces; gaps are absent ground. Authoring is sequential: `T.run(cols, rowsPerCol)`, `T.flat(n)`, `T.drop(rows)`, `T.gap(n)`,
`T.kick()`, with props and features placed relative to the cursor (see `core.js` → PP.Trail). Other worlds are unchanged. **This departs from the
draft spec's "identical handling in every world" (FR-003)** — flag it to Dante so the SpecKit rewrite records it as intended: _snowboarding levels
slide; all other worlds share handling._

**Vehicle.** A snowboard (`SKINS.snow.vehicle = 'snowboard'`): broad lifted nose and tail, two bindings, teal base stripe, foreground powder spray,
and drifting wind gusts when carving. Tricks renamed and re-animated on the same inputs and points — X = **Frontside 360** (rider and board spin
together), ↑+X = **Backflip** (rider and board rotate together), ↓+X = **Method** (board tweaks up, hand grabs). Bail sends the board tumbling.

**Trail levels** (same engine treatment as World 4): tall descending grids, vertical camera, named features. Snow vocabulary via the generator's
`names` map — Start Gate, Spine (ridgeline), Couloir (chute), Cliff Drop, Step-Down onto packed-snow blocks, Road Gap (canyon gap), Step-Up, Hip,
Finish. Every resort now alternates those set pieces with shorter wind lips, roller doubles, powder aprons, switchback jibs, and a visible final-third
challenge cluster; no trail leaves more than twenty columns between named or interactive features. Ground renders as layered snowpack with blue shadow
strata; hazards are orange snow fence; ground enemy marmot, flyer raven; snow falls in the backdrop. ROOK wears a winter kit here (teal shell, pink
beanie, goggles, white board) — `SKINS.snow`. Background vertical parallax is bounded on the tall snow and mountain-bike trails so the horizon,
complete pine silhouettes, and grounded mid-layer scenery remain onscreen throughout the longest descents while foreground terrain and the player
continue following the gameplay camera. Tall-course cameras may also travel one viewport above world y=0 so held jumps from the opening shelf keep the
full rider onscreen; flat skate and surf courses retain their original zero upper camera bound. Grounded vertical props share one foreground-occlusion
rule: rail posts, checkpoint/finish poles, hazard pipes, block or tire towers, and packed-snow or sandbag stacks continue below their authored tile to
the playfield bottom on the support layer. Snow, dirt, pier, or water foreground then covers the hidden portion, so props visibly emerge from the
current ground level without changing their collision or authored footprint. Intentionally floating blocks do not receive a support column.

| #   | Level          | Modeled on                              | Landmarks                                                          | Status                                                             |
| --- | -------------- | --------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| 3-1 | Heavenly       | High Roller Park, South Lake Tahoe      | lake (Ridge Run view), peak, gondola, lake, lodge tower            | **authored** — the park level; see line map                        |
| 3-2 | Olympic Valley | Palisades Tahoe (formerly Squaw Valley) | Granite Chief peak, the Palisades cliff, peak, tram, village tower | **authored** — Granite Chief → the Palisades → KT-22; see line map |
| 3-3 | Vail           | Back Bowls                              | two peaks, Vail Village clock tower                                | **authored** — switchback bowl, rail, glades, fences, road gap     |
| 3-4 | Jackson Hole   | Rendezvous Mountain / Corbet's          | red tram, Tetons, cliff, village clock tower                       | **authored** — see line map                                        |
| 3-5 | Alaska (boss)  | Chugach Range                           | heli (start + LZ), spines                                          | **authored** — heli drop, no checkpoint                            |

**Heavenly line map (3-1), 197 × 38, Sky Express → California Lodge.** The snow world's park level: jumps, jibs, a pipe and tire stacks on a moderate
descent, then the steep exit. Rails return here because it is a terrain park; the other snow levels are freeride.

```
col   0-6   Sky Express          summit shelf and Lake Tahoe view
col   6-18  Ridge Run            moderate descent into the park
col  18-31  High Roller Park     tire stacks and jib entrance
col  31-36  55-FOOTER            kicker, gap, coin arc                           (300)
col  41-47  65-FOOTER            kicker, gap, coin arc, raven                    (400)
col  53-64  Down Rail · Flat Box jib line
col  65-74  The Pipe             smooth halfpipe transitions
col  80-98  Soldiers Park        terraced rails and tire stack
col 101-106 SOLDIERS BOOTER      kicker, 4-tile gap                              (350)
col 114-127 Jackpot Rail         the long line
col 127-157 Gunbarrel            steep bumps and chute
col 159-163 GUNBARREL HIP        3-tile gap                                      (250)
col 174-181 California Lodge     flag 181, Shred Shack 186
```

Checkpoint at col 127, leaving the Soldiers terraces.

Research behind 3-1: High Roller is Heavenly's expert park on the California side between Sky Express and Canyon Express (a show for the Sky chair),
with a 55-ft and a 65-ft jump, tire stacks to clear or tap, and rails/boxes/jibs above and below the halfpipe (the pipe returned after a five-year
hiatus, built in nine days — the South Shore's only pipe). Siblings: Groove (skate-park layout), Ante Up (jib line of old water pipe and scrap),
Player's Park (triple jump line), High Roller Nightlife (lit night park, DJs, Jackpot Rail Jams with $1,000 purses). The South Shore Soldiers camp
(March spring break, founded by Tahoe pro Jimmy Halopoff with Heavenly coach Ed McClain and Rob Crosby) ran a private, terraced terrain park and pipe
inside High Roller, with pro guests, daily video analysis, and a tongue-in-cheek enlisted/boot-camp voice — "soldiers" who party at night and progress
by day. Sources: Snowboarder, Snowboard Magazine, Tahoe Daily Tribune, Newschoolers, Nevada Appeal, Vail Resorts news (2005–09); OnTheSnow and
snow-online resort guides; skiheavenly.com.

_Story-card hook for 3-1:_ the Soldiers voice suits the game's register — ROOK "enlists" for a week at the camp. Worth writing the World 3 intro
around it.

**Olympic Valley line map (3-2), 154 × 44, Granite Chief → the village.** Three acts.

```
col   0-6   Granite Chief Peak   bootpack summit
col   6-20  The Attic            stepped rollers
col  20-22  GRANITE CHIEF CLIFFS 3-row drop                                      (200)
col  28-32  GRANITE STEP-DOWN    kicker, gap, snow-block landing                  (300)
col  40-52  Siberia Ridge        spine
col  54-56  EXTRA CHUTE          5-row air                                       (400)
col  60-72  Main Chute           steep slot
col  73-75  THE CHIMNEY          narrow mandatory air                            (600)
col  79-87  KT-22 · Rock Garden  boulders, checkpoint 80
col  87-95  CHUTE 75             steep chute
col  95-100 THE FINGERS          gap, coin arc                                   (350)
col 108-121 Moseley's / Mountain Run
col 126-138 Olympic Valley       final rollers, flag 138, Shred Shack 143
```

Research: Granite Chief is the resort's highest, most remote expert terrain (2,746 m), hike-to peak, glades, cliffs and small hits, the Attic; the
Palisades are the hike-to cliff band above Siberia Express — Extra Chute, Main Chute, National, the Chimney — mandatory air, "when in doubt, air it
out," the public training ground of freeskiing and the zone the resort renamed itself after; KT-22 ("the Mothership") rises from the base with Chute
75, the Fingers, Moseley's/West Face, Rock Garden, Eagle's Nest, and funnels to Mountain Run; the 1960 Olympics gave the valley its name. Naming: the
resort retired "Squaw Valley" in 2021 (the word is a slur); the level is titled Olympic Valley with the former name in the place line for history.
Sources: Freeskier, Palisades Tahoe blog, OnTheSnow, evo, Yardbarker, SnowStash, The Avant Ski, Unofficial Networks.

**Jackson Hole line map (3-4), 173 × 38, summit → Teton Village:**

```
col   0-6   Tram Dock            summit shelf
col   6-17  Rendezvous Bowl      two rollers into Corbet's
col  18-20  CORNICE AIR          6-row mandatory drop                            (500)
col  33-37  STEP-DOWN            snow-block landing                              (350)
col  45-58  Spine / CLIFF DROP   exposed line and 4-row drop                     (300)
col  70-77  ROAD GAP             6-tile gap, checkpoint 77                       (600)
col  85-106 The Hobacks          three long fall-line rollers
col 106-109 STEP-UP              2-tile gap                                      (250)
col 117-127 Spine / Couloir     steep transition
col 135-139 HIP                 3-tile gap                                       (250)
col 152-157 Teton Village       rolling run-out, flag 157, Shred Shack 162
```

Checkpoint at the Road Gap landing (col 85).

**Alaska line map (3-5, boss), 211 × 44, heli drop → LZ. No checkpoint: one line, top to bottom.**

```
col   0-8   Heli Drop            player starts four tiles in the air
col   8-20  Spine Wall           knife-edge descent
col  20-37  Flutes / STEP-DOWN   steep chute and snow-block landing              (400)
col  45-61  Spine / Cliff Drop   5-row air                                       (350)
col  71-78  SLUFF GAP            6-tile gap                                      (600)
col  96-118 Flutes / Spine       technical descent
col 118-126 BERGSCHRUND GAP      7-tile gap                                      (800)
col 142-145 STEP-UP              2-tile gap                                      (300)
col 153-170 Couloir / Hip        steep exit and 3-tile gap                       (250)
col 178-182 Run-Out Drop         one-row drop                                    (100)
col 189-195 LZ                   flag 195, Shred Shack 200, heli waiting
```

Timer 160 s. Lose all lives and you restart from the heli — that is the boss.

### World 4 · TRAIL (mountain biking) — `mountain-biking-0N`

**These are trail levels, not platformer levels.** The grid is tall (34–38 rows instead of 15), the camera scrolls vertically, and the terrain
descends from a summit to a finish corral. No floating blocks, no prize boxes, no rails: the line _is_ the level. Coins mark the arc over a gap or a
short optional line. Each course alternates long exposure with a berm double, pump chicane, wind-lip, rocky traverse, exposed shelf, or recovery
roller so the final third never becomes an empty descent. Named features fire a callout and combo points when cleared airborne (`L.feature`), or a
callout when entered (`L.zone`). Ground renders as sandstone strata with cliff faces; drop landings get a sandbag wall (`S` tile). Physics is
unchanged — only the shape of the dirt.

Freeride vocabulary shared by authored trail levels:

| Feature       | Shape in tiles                                        | Points       | Real-world reference                                                                     |
| ------------- | ----------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------- |
| Start Hut     | flat summit shelf                                     | —            | Riders start from a standing start at the hut on top                                     |
| Ridgeline     | 2-thick slab with air on both sides                   | —            | Exposed spines; a Rampage staple                                                         |
| Chute         | one row down per column                               | —            | Steep entrance/exit chutes (2017's was the steepest ever built)                          |
| Flat Drop     | run off a 3–5-row ledge                               | 100 + 50/row | Natural drops dug into the ledges                                                        |
| Step-Down     | kicker → 3-tile gap → land 4–6 rows lower on sandbags | 300–400      | The Goblin Drop lands on a wall of sandbags                                              |
| Canyon Gap    | kicker → 5–7-tile gap → land 2 rows lower             | 500–800      | The 72–74 ft canyon gap (McGarry's 2013 flip)                                            |
| Step-Up       | kicker → 2-tile gap → land 3 rows higher              | 250–300      | Step-ups dug to link benches                                                             |
| Hip           | kicker → 3-tile gap → same-height landing             | 250          | Hips/transfers between lines                                                             |
| The Sender    | 7-row flat drop to a dug landing                      | 600          | Homage to the big drop tower (2010 360, 2013 flip); dirt-only now, like the 2023 rebuild |
| Finish Corral | flat run-out, flag, shop                              | —            | The finish area at the base of the venue                                                 |

Why these shapes: a kicker launch (vy −8.0) carries roughly nine tiles at full speed over a landing two rows lower, so a 7-tile canyon gap needs
commitment but is fair; a run-off drop is always safe (no fall damage), so the exposure is about where you land, not whether you survive — which is
exactly how Rampage judging works (line difficulty, tricks, fluidity, amplitude).

| #   | Level                   | Modeled on                  | Landmarks                             | Status                                            |
| --- | ----------------------- | --------------------------- | ------------------------------------- | ------------------------------------------------- |
| 4-1 | Whistler                | Whistler Bike Park, BC      | gondola, peak                         | **authored** — rhythmic rollers, berms, tabletops |
| 4-2 | Moab                    | Slickrock, UT               | sandstone arch, mesa                  | **authored** — slab drops, step-ups, canyon line  |
| 4-3 | Fort William            | Nevis Range, Scotland       | Ben Nevis, gondola                    | **authored** — steep rock/race descent            |
| 4-4 | Leogang                 | Saalfelden Leogang, Austria | peak, gondola                         | **authored** — repeated hips, tables, hero sender |
| 4-5 | **Virgin** (final boss) | Rampage site, Virgin, UT    | mesa, heli, cliff, judges tower, mesa | **authored** — see line map                       |

**Virgin line map (4-5), summit → base, 193 columns × 38 rows, daylight `virgin` theme:**

```
col   0-8   Start Hut            flat summit
col   8-20  Ridgeline            exposed sandstone line
col  20-36  Entrance Chute / Step-Down  steep entry and 3-tile gap                 (400)
col  58-63  THE SENDER           7-row flat drop                                 (600)
col  84-92  CANYON GAP           7-tile gap, coin arc, hawk                       (800)
col 116-119 STEP-UP              2-tile gap, higher landing                       (300)
col 129-141 Ridgeline / Chute    second spine and steep slot
col 152-156 HIP                  3-tile gap                                       (250)
col 169-171 Run-Out Drop         one-row drop                                     (100)
col 178-192 Finish Corral        flag 177, Shred Shack 182
```

Checkpoint sits at the canyon-gap landing (col 92). Boss timer is 160 s.

Research notes behind this: the venue is a fall-line descent on sandstone ridges outside Virgin, UT; riders and their dig crews build their own lines
with hand tools and 75 sandbags each, no wooden features since the mid-2010s; venues rotate (2024 on the 2018/19 site, the steepest; 2025 on the
2016/17/21 site with the Goblin Drop and Kyle Strait's chute; 2026 back at the original 2001–04 site). Sources in the style-notes section below.

#### World 4 style notes (research, 2026-11-09)

Reference points: Cam Zink's brand site (zink.bike), launch coverage of Zink Bikes, Sensus / R.A.D. Trails coverage, and Red Bull Rampage reporting.
Sources at the bottom of this section.

**Vehicle.** In World 4 ROOK rides a mountain bike (`SKINS.mtb.vehicle = 'bike'`): two spoked wheels that spin with speed, frame, saddle, bars,
visible rear shock/front-fork detail, and animated desert dust behind the tires. The three air tricks keep their inputs and points but are renamed and
re-animated — X = **Tailwhip** (bike whips round the head tube), ↑+X = **Backflip** (rider and bike rotate together), ↓+X = **Bar Spin**. A bail sends
the bike tumbling away. Hitbox and physics are unchanged (spec FR-003); it is all in the renderer.

**Palette — the kit.** Sampled from a freeride race kit: black jersey with a white chest band and red sleeve accents; white pants with a
black-and-white lightning-bolt band at the hip; black flat-brim cap; dark shades; white shoes on a gum sole. Implemented as `PP.KIT_MTB` (themes.js)
and `SKINS.mtb` (render.js); applied automatically in World 4 via `theme.playerSkin`. Palette and silhouette only — no names, logos or likeness.

**Palette — the place.** Virgin by daylight is hard blue sky, puffy white cumulus, rust/terracotta sandstone mesas with flat tops, pale tan dust with
tire ruts, sage and juniper, dark lava-capped ridgelines in the distance. Implemented as the `virgin` theme (per-level override on 4-5): blue banded
sky, white clouds, no sunset sun, red-rock far layer, sage/juniper mid layer, dust streaks. The rest of World 4 keeps the desert-dusk palette so the
finale reads as a change of light.

**Brand register (zink.bike).** Dark, industrial product photography; distressed two-color wordmark (white + coral); bikes named Vacay (150 mm) and
Zader (190 mm); "Dream Builder" configurator with a _Tahoe_ preset; colorways Olive, Latte, Alpine White; custom graphics kits; copy is first-person,
confident, anti-homogenization ("everyone else just changed their stickers"). Takeaways for us: distressed/stencil type for World 4 titles, olive +
coral as secondary accents on blocks/hazards, and a "graphics kit" mindset — the kicker and crate faces can carry a sticker-style pattern.

**Culture notes.** Reno / Carson City / Tahoe home dirt (Tyrolean trail, Northstar jump park, Sun Valley dirt jumps, the "Sandbox" compound); dig-crew
ethos from Sensus R.A.D. Trails ("leave the sport a better place than we found it"); Milepost 35 camp at Mt. Hood; Rampage judging = line difficulty,
tricks & style, fluidity/control, size. For level design that argues for: Whistler as the flow/berm level, a Tahoe-flavored dirt-jump section
somewhere in World 4, a "dig" motif (shovels, rakes, sandbags as props), and a boss that rewards _size_ (height bonus at the flag already scales
100→5000).

**Social-media read (from coverage, not the feed itself).** Short vertical clips, deadpan narration to camera at the dig site ("big task and
undertaking"), build-day vlogs, rider-POV sends, product drops. A title-card style with lower-third captions would suit World 4's story cards.

Sources: zink.bike (home, The Company); MBAction, Singletracks, The Loam Wolf (Zink Bikes launch, Dec 2024); Pinkbike (R.A.D. Trails launch); Tahoe
Quarterly (Fall 2024); Marin Museum of Bicycling / MTB Hall of Fame bio; Red Bull Rampage 2025 coverage (Red Bull, Bikerumor, 3mpg).

#### Shipping to a partner site

See `EMBED.md`. Short version: static host + `<iframe src="…?embed=1">` on a Shopify page, `config.js` for the backend URL and a "Presented by" line;
partner-supplied assets only; exact Supabase OAuth redirect origins; team sign-off on scope/IP first.

### World 5 · LAKE (wakeboarding) — PENDING

`spec.md` FR-001 lists five worlds; the storyline Dante OK'd by text (2026-11-07) has four. Kept as one authored cable-park line (`wakeboarding-01`,
Orlando) hidden behind `PP.FLAGS.showPendingWorlds`. It is playable but excluded from release selection/results while pending. Deciding is a one-line
world-visibility change in `worlds.js` plus a spec edit.

## 4. Authoring a level

```js
// js/levels/<world>.js
PP.LEVELS["surfing-02"] = () => {
  const L = PP.Level(236); // width in 16px tiles
  L.ground(0, 235); // full floor
  L.row(6, 10, 9, "o"); // coins
  L.set(13, 9, "?"); // prize block
  L.row(31, 40, 10, "="); // rail
  L.kicker(21).hole(23, 27); // lip over a channel
  L.crab(17).gull(38, 7); // ground enemy / flyer (skinned per world)
  L.stairs(205, 8); // final staircase
  return L.finish(220, 101, 225).start(3); // flag col, checkpoint col, shop col
};
```

Always author left→right. Mirroring support remains available for future experiments with `dir: -1`, but active release courses keep `dir: 1`. Keep
gaps ≤ 6 for a full-speed normal jump, and never exceed 7 tiles with a correctly placed kicker. Leave ≥ 7 clear columns between the top of the final
stairs and the flag (the clear sequence walks the player to the shop). Do not reuse another level's full geometry; give the course its own named
feature sequence and recovery rhythm. Then omit `draft: true` from the manifest entry.

Authored courses must preserve recovery space, and any deliberately close objects need to read as one challenge rather than accidental clutter.

`index.html` loads `core.js`, `themes.js`, the world builder files, then `worlds.js`. A builder adds an id-to-function entry in `PP.LEVELS`; the world
manifest owns the stable `PP.WORLDS` id, name, direction, draft state, and landmarks. `PP.buildLevel(world, level)` looks up the builder by id, calls
it to get the authored left-to-right layout, runs it through `PP.finishLevel`, and attaches the runtime metadata/theme. `finishLevel` mirrors the
grid, entities, terrain height map, features, start/checkpoint/flag/shop, and all directional column data for `dir: -1`.

Keep `dir` as the single source of truth. Do not pre-mirror a level builder, enemy, or landmark. The renderer mirrors landmark artwork as well as
landmark position, aligns ambient drift and background vehicles with the level direction, and faces airborne enemies toward their current velocity.
This keeps a left-breaking wave authored exactly like a right-breaking level while the entire runtime scene travels consistently.

## 5. Accepted gameplay decisions

These map to [`design-decisions.md`](../specs/001-pier-pressure-expansion/checklists/design-decisions.md) and the implemented baseline.

1. **Camera.** The MVP uses camera-follow side-scrolling. The level timer supplies pressure without forcing movement.
2. **Wipeouts.** Fatal collisions, falls, and expiry consume a life, clear the unbanked combo, and respawn at the checkpoint or start.
3. **Attempts.** Loading a level starts an attempt; respawns continue it; clear, game over, or leaving ends it. Quit/reload submits nothing.
4. **No-retry star.** A zero-wipeout clear earns the star, and a later clean run can earn it independently of the best score.
5. **Score authority.** The frontend computes results, the backend validates the contract, and gameplay anti-cheat is out of scope.
6. **Retention.** The backend retains one best per player and level, permanent stars, and minimal idempotency receipts—not run history.
7. **Difficulty.** The MVP has one difficulty. Bosses are longer and denser, with 160-second timers instead of 120.
8. **Identifiers.** Active worlds use the stable manifest IDs and `<worldId>-NN` level IDs. Wakeboarding remains reserved.
9. **Input target.** Current stable desktop Chrome, Edge, and Firefox on Windows, macOS, or Linux with keyboard or a Standard Gamepad are required;
   touch is optional.

## 6. Release follow-up

- Partner skin + graphics-kit props for World 4 once assets/permission exist (see EMBED.md §3).
- Complete the 1.0.0 hosted synthetic OAuth/save/reload/Global-GOAT browser verification.
- Mobile: touch pad works but the screen is small; consider landscape lock.
