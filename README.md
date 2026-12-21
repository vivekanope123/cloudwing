# CLOUDWING

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/vivekanope123/cloudwing/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/vivekanope123/cloudwing/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Wring your cloud wings into rain.**

Six villages in the Wet Archipelago are burning, and the only fire brigade
is a little post plane whose wings are living cloud. Grow them fat in the
banks, carry that weather over the flames, and hold **F** to **wring both
wings into a rain curtain** — the fire dies in steam, your gauges fall with
every second, and you limp home on whatever wing you have left. Arrive
fat, leave barely flying.

Wring low and the rescue partly pays for itself: rain on hot roofs boils
straight back up, and the **steam column lifts her** while some of it
re-condenses on the wings. Wring high and careless, and you simply spend
lift you cannot spare. The height of the wring is the skill.

The wings are weather the rest of the time, too. Punch through a bank and
that side grows fat and white; fly through rain and it dissolves in plain
sight, dripping; climb into clear sun and the sky drinks it slowly. Grow
one side more than the other and she rolls toward the heavy wing until
you shed the excess, roll it dry, or go and grow the thin side back.

**16 routes, 7 islands, 6 village fires, 6 dark beacons, 5 weather
bosses, 5 runways, 3 skies.**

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
  roll to shake both dry (Q/E), or hunt a bank to fatten the thin side.
- **Wring** — hold F and both wings rain at once. Over a burning village
  that rain is the only fire brigade the archipelago has: intensity falls,
  steam rises, score ticks — and your lift drains with every second, so
  the rescue is a budget, not a button. Fires spread while you dawdle;
  at 100% the village is lost.
- **Ride the steam** — wringing low over the flames, the steam column
  lifts her and re-condenses on both wings, refunding part of the drain.
  The debrief counts your seconds of steam ridden. Height is a dial:
  low is sustained, high is spent.
- **Strike** — fat wings also store a little thunder (banks slowly, rain
  shafts fast); at 40 charge, G relights a dark beacon or stuns a boss.
  A side verb for dark shores — the rain is the job.
- **Stall honestly** — lift needs speed *and* wing mass. Miss either and the
  nose drops, whatever the stick says. Dive, or find a cloud, fast.

## The archipelago

Seven islands from Puddlewick to the Dry Throne, five with runway strips
where fuel and hull are restored, a lighthouse sweeping Puddlewick harbour,
six dark beacons waiting for thunder, sailboats and gulls on the water.
Sixteen routes mix ring-threading, wing-growing, fire rescues, beacon
relightings, high climbs, gentle landings, boss outflights and one
thunder strike; on any route a village fire can kindle and call you away.
The chart screen (M) is the map: every bank, rain shaft, runway, boss,
fire and beacon plotted, with the route list and sky choice beside it.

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
| F (hold) | **wring both wings into rain** — douse village fires |
| G | **strike thunder** — relight beacons, stun bosses (needs ⚡ 40) |
| Q / E | barrel roll — shakes the wings dry |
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
