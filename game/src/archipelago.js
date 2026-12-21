// CLOUDWING world data: the Wet Archipelago, its post routes, its weather
// bosses and the three skies you can fly them under. Pure data, no logic.
'use strict';
const CW = window.CW = window.CW || {};

// Seven islands. x/z are metres on the chart, r the shore radius, peak the
// summit height. Four carry a runway strip (heading in radians).
CW.ISLANDS = [
  { name: 'Puddlewick',   x: 0,     z: 0,     r: 620, peak: 130, hue: '#3e8e5a', runway: 0.4 },
  { name: 'Drizzle Cay',  x: 2600,  z: 1900,  r: 520, peak: 95,  hue: '#4a9a63', runway: null },
  { name: 'Cumulus Town', x: -2400, z: 3300,  r: 700, peak: 210, hue: '#357a52', runway: 2.2 },
  { name: 'Rainshadow',   x: 3900,  z: 4600,  r: 640, peak: 260, hue: '#2f6e4e', runway: 1.1 },
  { name: 'Fogmother',    x: -3600, z: 6200,  r: 580, peak: 170, hue: '#47855f', runway: null },
  { name: 'Hailstone',    x: 1500,  z: 7600,  r: 660, peak: 300, hue: '#2b6447', runway: 2.9 },
  { name: 'The Dry Throne', x: -900, z: 10200, r: 760, peak: 380, hue: '#25603f', runway: 0.0 },
];

// Cloud banks drift slowly east. Punching through one grows your wings;
// the side nearer the bank's heart grows faster, so banks are also steering.
CW.CLOUDS = [
  { x: 300,   z: 900,   y: 300, r: 420 }, { x: -900,  z: 1700,  y: 380, r: 500 },
  { x: 1500,  z: 2600,  y: 340, r: 460 }, { x: -1700, z: 4200,  y: 430, r: 560 },
  { x: 2900,  z: 3900,  y: 360, r: 440 }, { x: 600,   z: 5300,  y: 470, r: 600 },
  { x: -2800, z: 7000,  y: 400, r: 520 }, { x: 2300,  z: 6800,  y: 450, r: 540 },
  { x: -300,  z: 8500,  y: 520, r: 640 }, { x: 900,   z: 9600,  y: 480, r: 560 },
  { x: -1900, z: 9200,  y: 420, r: 480 }, { x: 3400,  z: 8800,  y: 500, r: 500 },
];

// Rain shafts hang under their own grey anvils and dissolve cloud-wings.
CW.RAIN = [
  { x: 1900, z: 1500, r: 380 }, { x: -600, z: 3000, r: 430 },
  { x: 3200, z: 5600, r: 470 }, { x: -2100, z: 8100, r: 440 },
  { x: 300,  z: 10900, r: 520 },
];

// Six village fires. A fat cloud wing is a water tank with lift: hold F
// to WRING both wings into rain over a fire and spend your lift to save
// the houses. x/z sit on the village shore of their island.
CW.FIRES = [
  { island: 1, name: 'Drizzle Cay',  x: 2780,  z: 1980 },
  { island: 0, name: 'Puddlewick',   x: -210,  z: 260 },
  { island: 2, name: 'Cumulus Town', x: -2180, z: 3520 },
  { island: 3, name: 'Rainshadow',   x: 4120,  z: 4780 },
  { island: 5, name: 'Hailstone',    x: 1720,  z: 7780 },
  { island: 6, name: 'The Dry Throne', x: -680, z: 10420 },
];

// Six dark beacons, one on every shore but Puddlewick (whose lighthouse
// still burns). Fat wings store thunder: charge them in banks and rain
// shafts, then press G to STRIKE — a bolt that relights a beacon, stuns
// a weather boss, or cracks harmlessly into the sea. x/z on the shore.
CW.BEACONS = [
  { island: 1, name: 'Drizzle Cay',   x: 2850,  z: 1500 },
  { island: 2, name: 'Cumulus Town',  x: -1750, z: 2950 },
  { island: 3, name: 'Rainshadow',    x: 4550,  z: 4300 },
  { island: 4, name: 'Fogmother',     x: -3050, z: 5850 },
  { island: 5, name: 'Hailstone',     x: 2150,  z: 7350 },
  { island: 6, name: 'The Dry Throne', x: -250, z: 9800 },
];

// Sixteen routes. kind: rings | land | grow | climb | boss | rescue |
// beacon | thunder.
CW.ROUTES = [
  { title: 'First Wings',      kind: 'grow',  need: 80,  brief: 'Grow both wings past 80 in the bank ahead.' },
  { title: 'Drizzle Cay Fire', kind: 'rescue', fire: 0,  brief: 'The village is burning. Grow fat wings, then hold F to wring rain on the fire.' },
  { title: 'The Dark Beacon',  kind: 'beacon', beacon: 0, brief: 'Charge thunder in the rain shaft, then press G to strike the Drizzle Cay beacon alight.' },
  { title: 'Puddlewick Post',  kind: 'rings', need: 3,   brief: 'Thread three gold rings toward Drizzle Cay.' },
  { title: 'Wet Landing',      kind: 'land',  island: 2, brief: 'Land at Cumulus Town, gently, wings and all.' },
  { title: 'The Rain Crow',    kind: 'boss',  boss: 0,   brief: 'Outfly the Rain Crow. It eats wings.' },
  { title: 'High Parcel',      kind: 'climb', need: 900, brief: 'Climb to 900 m before the sun drinks you.' },
  { title: 'Rainshadow Run',   kind: 'rings', need: 5,   brief: 'Five rings, two of them inside rain.' },
  { title: 'Sun Shepherd',     kind: 'boss',  boss: 1,   brief: 'His sunbeam evaporates whichever wing it touches.' },
  { title: 'Fogmother Mail',   kind: 'land',  island: 4, brief: 'Find Fogmother by compass and put her down.' },
  { title: 'Hail Aunt',        kind: 'boss',  boss: 2,   brief: 'She throws the sky at you. Keep moving.' },
  { title: 'Storm King',       kind: 'boss',  boss: 3,   brief: 'Ride his gusts through his own ring.' },
  { title: 'The Long Wet',     kind: 'rings', need: 7,   brief: 'Seven rings the length of the archipelago.' },
  { title: 'Rainshadow Burning', kind: 'rescue', fire: 3, brief: 'Rainshadow village is alight and the shafts are far. Carry the rain yourself.' },
  { title: 'Dry Throne',       kind: 'land',  island: 6, brief: 'Land on the Dry Throne with wings still on.' },
  { title: 'Thunder Post',     kind: 'thunder', boss: 0, brief: 'Charge your wings crackling, then press G and strike a weather boss with thunder.' },
];

// Five weather bosses, each with one verb aimed at your wings.
CW.BOSSES = [
  { name: 'THE RAIN CROW',  verb: 'steal',   x: 2100,  z: 3000,  y: 380, colour: '#26303c' },
  { name: 'SUN SHEPHERD',   verb: 'dry',     x: -1500, z: 5000,  y: 620, colour: '#d99a2b' },
  { name: 'HAIL AUNT',      verb: 'hail',    x: 1500,  z: 7600,  y: 520, colour: '#7fa8c9' },
  { name: 'STORM KING',     verb: 'gust',    x: -300,  z: 8500,  y: 560, colour: '#3c4a6b' },
  { name: 'FOGMOTHER',      verb: 'blind',   x: -3600, z: 6200,  y: 340, colour: '#9db4b8' },
];

// Three skies: evaporation, rain bite and boss temper scale together.
CW.SKIES = [
  { name: 'DRIZZLE',  evap: 0.55, rainBite: 7,  bossTemper: 0.7, note: 'forgiving weather' },
  { name: 'MONSOON',  evap: 1.0,  rainBite: 11, bossTemper: 1.0, note: 'the honest sky' },
  { name: 'DELUVIAN', evap: 1.6,  rainBite: 16, bossTemper: 1.45, note: 'the sky is thirsty' },
];

CW.COUNTS = {
  islands: CW.ISLANDS.length,
  runways: CW.ISLANDS.filter(i => i.runway !== null).length,
  clouds: CW.CLOUDS.length,
  routes: CW.ROUTES.length,
  fires: CW.FIRES.length,
  beacons: CW.BEACONS.length,
  bosses: CW.BOSSES.length,
  skies: CW.SKIES.length,
};
window.CLOUDWING_COUNTS = CW.COUNTS;
