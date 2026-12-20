# CLOUDWING

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/vivekanope123/cloudwing/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/vivekanope123/cloudwing/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Your wings are weather.**

The little post plane of the Wet Archipelago has no fixed wing at all. Each
wing is a living cluster of cloud: punch through a bank and that side grows
fat and white; fly through rain and it dissolves in plain sight, dripping;
climb into clear sun and the sky drinks it slowly. Grow one side more than
the other and the aeroplane rolls toward the heavy wing until you shed the
excess, roll it dry, or go and grow the thin side back.

**12 post routes, 7 islands, 5 weather bosses, 5 runways, 3 skies.**

A complete flight game in static files: no build step, no network, no assets.
Open `game/index.html` in desktop Chrome, or run `node serve.ts` and visit the
address it prints. Every island, cloud and instrument is painted on canvas;
every sound is synthesised with WebAudio.

## The hook: wings you grow and lose

- **Grow** — cloud banks are the road. The side nearer a bank's heart grows
  faster, so banks are steering as well as lift.
- **Dissolve** — rain shafts eat both wings; high clear sun evaporates them.
  A thin wing visibly rains itself away off the wingtip.
- **Balance** — lopsided mass rolls the aircraft. Shed a wing (Z/X), barrel
  roll to wring both dry (Q/E), or hunt a bank to fatten the thin side.
- **Stall honestly** — lift needs speed *and* wing mass. Miss either and the
  nose drops, whatever the stick says. Dive, or find a cloud, fast.

## The archipelago

Seven islands from Puddlewick to the Dry Throne, five with runway strips
where fuel and hull are restored. Twelve post routes mix ring-threading,
wing-growing, high climbs, gentle landings and boss outflights. The chart
screen (M) is the map: every bank, rain shaft, runway and boss plotted,
with the route list and sky choice beside it.

Five weather bosses each aim one verb at your wings: the Rain Crow steals a
wingful, the Sun Shepherd evaporates whichever wing his beam touches, Hail
Aunt throws the sky at your hull, the Storm King gusts you off heading, and
Fogmother takes your eyes and leaves you the compass.

Three skies — Drizzle, Monsoon, Deluvian — scale evaporation, rain bite and
boss temper together.

## Flying her

| Keys | Does |
|---|---|
| W / S | throttle up / down |
| ← → or A / D | bank (mouse steers too) |
| ↑ / ↓ | climb / dive |
| Q / E | barrel roll — wrings the wings dry |
| Z / X | shed left / right wing |
| SPACE | brake |
| M / P / R | chart / pause / restart route |

Chase view over recognisable terrain, compass ribbon, speed and altitude
tapes, fuel and hull bars, and the two gauges that matter most: LEFT WING
and RIGHT WING, drawn as rows of little puffs.

## Layout

`game/src/` is split by job: `archipelago.js` (world data), `wing-physics.js`
(flight and wing mass), `weather-bosses.js` (boss verbs and rings),
`sky-renderer.js` (sea, islands, banks, shafts), `plane-painter.js` (the
aircraft and her cloud wings), `instruments.js` (HUD), `screens-chart.js`
(title, map, debrief), `audio-loom.js` (procedural sound), `pilot-loop.js`
(input, objectives, screenshot staging, demo autopilot).

`main.ts` hands the game in: it copies `game/` and `screenshots/` to
`/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
