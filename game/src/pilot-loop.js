// Pilot loop: keyboard and mouse in, route objectives judged, frames out.
// Also stages the four screenshot scenes and flies the demo autopilot, so
// every picture of this game is a real render of this same code.
'use strict';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const demo = params.has('demo');

const state = {
  screen: 'chart', // chart | flying | paused | debrief
  pilot: CW.newPilot(),
  bosses: CW.newBosses(),
  rings: CW.makeRings(),
  fires: CW.newFires(CW.ROUTES[0]),
  beacons: CW.newBeacons(),
  routeIndex: 0, skyIndex: 1,
  doneRoutes: new Set(),
  routeTitle: CW.ROUTES[0].title,
  objective: CW.ROUTES[0].brief,
  nextRing: 0, routeRingsStart: 0, routeTimer: 0,
  debriefTitle: '', debriefLine: '',
  audio: CW.AudioLoom(),
  keys: {}, mouse: { x: 640, y: 360, active: false },
  time: 0,
};
window.CW_STATE = state;

function routeBossName() {
  const route = CW.ROUTES[state.routeIndex];
  return route.kind === 'boss' ? CW.BOSSES[route.boss].name : null;
}

function startRoute(index) {
  state.routeIndex = index;
  const route = CW.ROUTES[index];
  state.pilot = CW.newPilot();
  state.bosses = CW.newBosses();
  state.rings = CW.makeRings();
  state.fires = CW.newFires(route);
  state.beacons = CW.newBeacons();
  state.nextRing = 0;
  state.routeRingsStart = 0;
  state.routeTimer = 0;
  state.routeTitle = route.title;
  state.objective = route.brief;
  // Boss and landing routes start within sight of their business.
  if (route.kind === 'boss') {
    const b = CW.BOSSES[route.boss];
    state.pilot.x = b.x - 700; state.pilot.z = b.z - 1500; state.pilot.y = b.y - 40;
    state.pilot.wingL = 72; state.pilot.wingR = 72;
  }
  if (route.kind === 'rescue') {
    // Start upwind of the burning village with half-grown wings: one
    // bank pass to fatten, then wring. The loop is the lesson.
    const fire = CW.FIRES[route.fire];
    state.pilot.x = fire.x - 950; state.pilot.z = fire.z - 1200;
    state.pilot.heading = Math.atan2(fire.x - state.pilot.x, fire.z - state.pilot.z);
    state.pilot.y = 340; state.pilot.wingL = 58; state.pilot.wingR = 58;
    state.pilot.charge = 48; // storm-charged: the dark beacon is in reach
  }
  if (route.kind === 'beacon') {
    // Start south-west of the rain shaft: brave it to charge, then G.
    const beacon = CW.BEACONS[route.beacon];
    state.pilot.x = beacon.x - 1750; state.pilot.z = beacon.z - 1150;
    state.pilot.heading = Math.atan2(beacon.x - state.pilot.x, beacon.z - state.pilot.z);
    state.pilot.y = 350; state.pilot.wingL = 64; state.pilot.wingR = 64;
    state.pilot.charge = 18;
  }
  if (route.kind === 'thunder') {
    const b = CW.BOSSES[route.boss];
    state.pilot.x = b.x - 650; state.pilot.z = b.z - 1350; state.pilot.y = b.y - 20;
    state.pilot.wingL = 78; state.pilot.wingR = 78; state.pilot.charge = 56;
  }
  if (route.kind === 'land' && route.island > 2) {
    const isle = CW.ISLANDS[route.island];
    state.pilot.x = isle.x - Math.sin(isle.runway || 0) * 2600;
    state.pilot.z = isle.z - Math.cos(isle.runway || 0) * 2600;
    state.pilot.heading = isle.runway || 0;
    state.pilot.y = 420; state.pilot.wingL = 66; state.pilot.wingR = 66;
  }
  state.screen = 'flying';
  CW.say(state.pilot, route.title.toUpperCase());
}

function finishRoute(won, title, line) {
  if (won) {
    state.doneRoutes.add(state.routeIndex);
    state.pilot.score += 400 + Math.round(state.pilot.fuel) * 2;
    state.audio.landed();
  }
  state.debriefTitle = title;
  state.debriefLine = line;
  state.screen = 'debrief';
}

function judgeRoute(dt) {
  const p = state.pilot, route = CW.ROUTES[state.routeIndex];
  state.routeTimer += dt;
  if (p.crashed) {
    state.audio.splash();
    finishRoute(false, 'SORTIE OVER', p.crashReason || 'The weather won this one.');
    return;
  }
  if (p.hull <= 0) { finishRoute(false, 'AIRFRAME SPENT', 'Hail and hard landings wrote her off.'); return; }
  const threaded = p.ringsThreaded - state.routeRingsStart;
  if (route.kind === 'grow') {
    state.objective = 'Grow both wings past ' + route.need +
      '  (now ' + Math.round(p.wingL) + ' / ' + Math.round(p.wingR) + ')';
    if (p.wingL >= route.need && p.wingR >= route.need)
      finishRoute(true, 'WINGS GROWN', 'Two fat white wings, borrowed from a bank. Beautiful.');
  } else if (route.kind === 'rings') {
    state.objective = 'Thread rings: ' + threaded + ' of ' + route.need + ' — refill wings between them';
    if (threaded >= route.need)
      finishRoute(true, 'POST DELIVERED', 'Every ring threaded, parcel dry, wings still on.');
  } else if (route.kind === 'climb') {
    state.objective = 'Climb to ' + route.need + ' m  (now ' + Math.round(p.y) + ' m — sun is drinking)';
    if (p.y >= route.need)
      finishRoute(true, 'HIGH PARCEL', 'Thin air, fat wings, parcel delivered to the sky itself.');
  } else if (route.kind === 'land') {
    const isle = CW.ISLANDS[route.island];
    const dist = Math.round(Math.hypot(p.x - isle.x, p.z - isle.z));
    state.objective = isle.runway === null
      ? 'Put her down gently near ' + isle.name + ' — ' + dist + ' m'
      : 'Land on the ' + isle.name + ' strip — ' + dist + ' m, slow and level';
    if (p.landed && p.landedAt === isle)
      finishRoute(true, 'DOWN AND DRY', 'A landing the harbourmaster applauded, quietly.');
    if (isle.runway === null && p.y < CW.groundHeight(p.x, p.z) + 26 && dist < isle.r && p.speed < 55)
      finishRoute(true, 'DOWN AND DRY', 'No strip, no fuss: a meadow, a parcel, applause.');
  } else if (route.kind === 'rescue') {
    const fire = state.fires[route.fire];
    const dist = Math.round(Math.hypot(p.x - fire.x, p.z - fire.z));
    state.objective = fire.saved
      ? fire.name + ' saved — steam over the rooftops'
      : 'Save ' + fire.name + ': fire ' + Math.round(fire.intensity) + '% · ' + dist +
        ' m — grow fat wings, hold F over the flames to wring rain';
    if (fire.saved)
      finishRoute(true, 'VILLAGE SAVED', 'You spent your own wings as rain. The harbourmaster wept, quietly.');
    else if (fire.lost)
      finishRoute(false, 'TOO LATE', fire.name + ' burned. Next time arrive fatter and wring sooner.');
  } else if (route.kind === 'boss') {
    const boss = CW.BOSSES[route.boss];
    state.objective = 'Outfly ' + boss.name + ' for 45 s — ' +
      Math.max(0, Math.ceil(45 - state.routeTimer)) + ' s, keep your wings';
    if (state.routeTimer >= 45 && (p.wingL + p.wingR) / 2 > 25)
      finishRoute(true, 'OUTFLOWN', boss.name + ' went home to sulk in its own weather.');
    else if (state.routeTimer >= 45)
      finishRoute(false, 'WINGLESS', 'You survived, but the sky kept your wings as payment.');
  } else if (route.kind === 'beacon') {
    const beacon = state.beacons[route.beacon];
    const dist = Math.round(Math.hypot(p.x - beacon.x, p.z - beacon.z));
    state.objective = 'Relight the ' + beacon.name + ' beacon: ' + dist +
      ' m · ⚡ charge ' + Math.round(p.charge) + '/40 — shafts charge fast, G strikes';
    if (beacon.lit)
      finishRoute(true, 'BEACON RELIT', 'Your own thunder, posted into the lamp. The harbour can see home again.');
  } else if (route.kind === 'thunder') {
    state.objective = 'Strike a weather boss with thunder: ⚡ charge ' +
      Math.round(p.charge) + '/40 — fatten in banks, press G in reach';
    if (p.bossStrikes >= 1)
      finishRoute(true, 'THUNDER POSTED', 'The sky answered. Somewhere below, a boss is still seeing stars.');
  }
  // Keep the beacon on the nearest unthreaded ring.
  let best = -1, bestDist = 1e12;
  state.rings.forEach((ring, i) => {
    if (ring.taken) return;
    const d = Math.hypot(p.x - ring.x, p.z - ring.z);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  state.nextRing = best;
}

function readInput() {
  const k = state.keys;
  const input = {
    throttleUp: !!(k['KeyW'] || k['ShiftLeft']),
    throttleDown: !!(k['KeyS'] || k['ControlLeft']),
    bankLeft: !!(k['KeyA'] || k['ArrowLeft']),
    bankRight: !!(k['KeyD'] || k['ArrowRight']),
    climb: !!k['ArrowUp'], dive: !!k['ArrowDown'],
    brake: !!k['Space'], shedL: !!k['KeyZ'], shedR: !!k['KeyX'],
    wring: !!k['KeyF'], strike: !!k['KeyG'],
  };
  if (state.mouse.active && state.screen === 'flying') {
    if (state.mouse.x < 560) input.bankLeft = true;
    if (state.mouse.x > 720) input.bankRight = true;
    if (state.mouse.y < 300) input.climb = true;
    if (state.mouse.y > 470) input.dive = true;
  }
  return input;
}

// Demo autopilot: chase the next ring, detour through banks when thin,
// and when a village burns, fatten up then wring rain over the flames.
function autopilot() {
  const p = state.pilot;
  let target = state.rings[state.nextRing] || { x: 0, z: 3000, y: 380 };
  let wring = false;
  const fire = state.fires.find(f => f.lit);
  if (fire && (p.wingL + p.wingR) / 2 >= 52) {
    target = { x: fire.x, z: fire.z, y: 330 };
    wring = Math.hypot(p.x - fire.x, p.z - fire.z) < 400 && p.y < 540;
  } else if ((p.wingL + p.wingR) / 2 < 52) {
    let best = null, bd = 1e12;
    for (const c of CW.CLOUDS) {
      const d = Math.hypot(c.x - p.x, c.z - p.z);
      if (d < bd) { bd = d; best = c; }
    }
    if (best) target = best;
  }
  // Thunder: when charged and a dark beacon is in reach, strike it —
  // the demo relights Drizzle Cay on its way to the fire.
  let strike = false;
  if (p.charge >= 40 && p.strikeCd <= 0) {
    for (const beacon of state.beacons) {
      if (!beacon.lit && Math.hypot(p.x - beacon.x, p.z - beacon.z) < 1050) strike = true;
    }
  }
  const want = Math.atan2(target.x - p.x, target.z - p.z);
  const err = CW.wrapAngle(want - p.heading);
  return {
    throttleUp: p.throttle < 0.8, throttleDown: false,
    bankLeft: err < -0.08, bankRight: err > 0.08,
    climb: p.y < target.y - 25, dive: p.y > target.y + 60,
    brake: false, shedL: p.wingL - p.wingR > 26, shedR: p.wingR - p.wingL > 26,
    wring, strike,
  };
}

function step(dt) {
  state.time += dt;
  // Banks drift east, slowly, so yesterday's road is not today's.
  for (const cloud of CW.CLOUDS) {
    cloud.x += dt * 6;
    if (cloud.x > 5200) cloud.x = -5200;
  }
  if (state.screen !== 'flying') { state.audio.update(state.pilot, false); return; }
  const p = state.pilot;
  const input = demo ? autopilot() : readInput();
  const beforeL = p.wingL, beforeR = p.wingR;
  CW.stepFlight(p, input, dt, CW.SKIES[state.skyIndex]);
  if ((beforeL < 80 && p.wingL >= 80) || (beforeR < 80 && p.wingR >= 80)) state.audio.grown();
  const events = CW.stepBosses(state.bosses, p, dt, CW.SKIES[state.skyIndex], routeBossName());
  for (const e of events) { CW.say(p, e.text); state.audio.boss(); }
  const ring = CW.stepRings(state.rings, p);
  if (ring) state.audio.ring(p.combo);
  const fireEvents = CW.stepFires(state.fires, p, dt, CW.SKIES[state.skyIndex], state.routeTimer);
  for (const e of fireEvents) { CW.say(p, e.text); if (e.doused) state.audio.doused(); else state.audio.boss(); }
  for (const e of CW.stepThunder(state, input, dt)) {
    CW.say(p, e.text);
    if (e.struck) state.audio.thunder();
  }
  judgeRoute(dt);
  state.audio.update(p, true);
}

function render() {
  const p = state.pilot;
  if (state.screen === 'chart') { CW.drawChart(ctx, state, state.time); return; }
  ctx.save();
  if (p.shakeTimer > 0) ctx.translate(Math.sin(state.time * 47) * 4, Math.cos(state.time * 53) * 3);
  CW.drawWorld(ctx, p, state, state.time);
  CW.drawAircraft(ctx, p, state.time);
  CW.drawBolt(ctx, p, state.time);
  // Inside a bank the world whites out at the edges — you are the cloud.
  if (p.inCloud) {
    const veil = ctx.createRadialGradient(640, 400, 240, 640, 400, 820);
    veil.addColorStop(0, 'rgba(255,255,255,0)');
    veil.addColorStop(1, 'rgba(255,255,255,0.78)');
    ctx.fillStyle = veil; ctx.fillRect(0, 0, 1280, 720);
  }
  ctx.restore();
  CW.drawInstruments(ctx, p, state);
  if (state.screen === 'paused') CW.drawPause(ctx);
  if (state.screen === 'debrief') CW.drawDebrief(ctx, state);
}

// Screenshot staging: honest scenes, posed once, physics held still.
function stageShot(name) {
  const p = state.pilot;
  state.screen = 'flying';
  if (name === 'wing') {
    // Cover: the new verb happening — both fat cloud wings WRUNG into a
    // rain curtain over Drizzle Cay's burning village, steam rising
    // where the water lands, gauges still fat enough to fly home.
    const fire = CW.FIRES[0];
    // Offset left of the approach line so the burning village sits
    // right of the fuselage, under the right wing's rain, uncovered.
    Object.assign(p, { x: fire.x - 1142, z: fire.z - 1043, y: 330, heading: 0.70, speed: 58,
      throttle: 0.55, bank: -0.14, pitch: 0.1, wingL: 88, wingR: 84, fuel: 74, hull: 96,
      score: 1740, inCloud: false, wringing: true, charge: 63,
      bolt: { x: CW.BEACONS[0].x, y: 120, z: CW.BEACONS[0].z, timer: 0.55, side: 1, kind: 'beacon' },
      message: 'RAIN AND THUNDER OVER DRIZZLE CAY', messageTimer: 9 });
    state.routeIndex = 1; state.routeTitle = CW.ROUTES[1].title;
    state.objective = 'Save Drizzle Cay: fire 62% — F wrings rain · G strikes thunder';
    state.fires = CW.newFires(CW.ROUTES[1]);
    state.fires[0].intensity = 62; state.fires[0].steam = 0.7; state.fires[0].dousing = true;
    state.beacons = CW.newBeacons();
    state.beacons[0].lit = true; state.beacons[0].flash = 1.2; // struck alight, this instant
    state.nextRing = -1;
    for (const ring of state.rings) ring.taken = true; // cover is fire, not rings
    for (const boss of state.bosses) { boss.x = -9000; boss.z = -9000; }
  } else if (name === 'runway') {
    const isle = CW.ISLANDS[2];
    // Offset from the strip centreline so the runway reads beside the nose.
    Object.assign(p, { x: isle.x - Math.sin(isle.runway) * 1650 + Math.cos(isle.runway) * 560,
      z: isle.z - Math.cos(isle.runway) * 1650 - Math.sin(isle.runway) * 560,
      y: 265, heading: isle.runway - 0.18, speed: 52, throttle: 0.34, bank: 0.08, pitch: -0.3,
      wingL: 58, wingR: 61, fuel: 31, hull: 88, score: 1680, charge: 34,
      message: '', messageTimer: 0 });
    state.routeIndex = 4; state.routeTitle = CW.ROUTES[4].title;
    state.objective = 'Land on the Cumulus Town strip — 1500 m, slow and level';
    state.nextRing = -1;
    state.beacons = CW.newBeacons();
    state.beacons[1].lit = true; // relit on an earlier sortie, beam sweeping
    for (const boss of state.bosses) { boss.x = -9000; boss.z = -9000; }
    state.rings.forEach((ring, i) => { if (i < 9) ring.taken = true; });
  } else if (name === 'chart') {
    state.screen = 'chart'; state.routeIndex = 2;
    state.doneRoutes = new Set([0, 1]);
    Object.assign(p, { x: 900, z: 2400, heading: 0.5 });
  } else if (name === 'storm') {
    const boss = CW.BOSSES[3];
    Object.assign(p, { x: boss.x - 1300, z: boss.z - 1900, y: 505, heading: 0.35, speed: 88,
      throttle: 0.86, bank: 0.38, pitch: 0.1, wingL: 84, wingR: 79, fuel: 57, hull: 76,
      score: 2610, charge: 41,
      bolt: { x: boss.x - 500, y: 560, z: boss.z - 700, timer: 0.55, side: 1, kind: 'boss' },
      message: '⚡ THUNDER STRIKE — STORM KING STUNNED', messageTimer: 9 });
    state.routeIndex = 15; state.routeTitle = CW.ROUTES[15].title;
    state.objective = 'Strike a weather boss with thunder: ⚡ charge 41/40 — G in reach';
    const king = state.bosses[3];
    king.x = boss.x - 500; king.z = boss.z - 700; king.y = 560; king.flash = 0.9; king.stun = 5;
    state.nextRing = -1;
    for (const ring of state.rings) ring.taken = true; // boss scene, no ring clutter
  }
}

window.addEventListener('keydown', e => {
  state.keys[e.code] = true;
  state.audio.unlock();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  const p = state.pilot;
  if (state.screen === 'chart') {
    if (e.code === 'ArrowDown') state.routeIndex = (state.routeIndex + 1) % CW.ROUTES.length;
    if (e.code === 'ArrowUp') state.routeIndex = (state.routeIndex + CW.ROUTES.length - 1) % CW.ROUTES.length;
    if (e.code === 'ArrowRight') state.skyIndex = (state.skyIndex + 1) % CW.SKIES.length;
    if (e.code === 'ArrowLeft') state.skyIndex = (state.skyIndex + CW.SKIES.length - 1) % CW.SKIES.length;
    if (e.code === 'Enter') startRoute(state.routeIndex);
  } else if (state.screen === 'flying') {
    if (e.code === 'KeyQ') CW.barrelRoll(p, -1);
    if (e.code === 'KeyE') CW.barrelRoll(p, 1);
    if (e.code === 'KeyP') state.screen = 'paused';
    if (e.code === 'KeyM') state.screen = 'chart';
    if (e.code === 'KeyR') startRoute(state.routeIndex);
  } else if (state.screen === 'paused') {
    if (e.code === 'KeyP' || e.code === 'Enter') state.screen = 'flying';
    if (e.code === 'KeyM') state.screen = 'chart';
  } else if (state.screen === 'debrief') {
    if (e.code === 'Enter') state.screen = 'chart';
    if (e.code === 'KeyR') startRoute(state.routeIndex);
  }
});
window.addEventListener('keyup', e => { state.keys[e.code] = false; });
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  state.mouse.x = (e.clientX - rect.left) * 1280 / rect.width;
  state.mouse.y = (e.clientY - rect.top) * 720 / rect.height;
  state.mouse.active = true;
});
canvas.addEventListener('mousedown', () => {
  state.audio.unlock();
  if (state.screen === 'chart') startRoute(state.routeIndex);
});

if (shot) stageShot(shot);
else if (demo) startRoute(1);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) step(dt); else state.time += dt;
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
