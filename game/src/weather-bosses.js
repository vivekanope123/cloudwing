// The five weather bosses. Each one aims a single verb at your wings:
// steal, dry, hail, gust, blind. They circle their home sky and only
// bother a pilot who comes within reach — or who is flying their route.
'use strict';

CW.newBosses = function () {
  return CW.BOSSES.map((b, i) => ({
    ...b, homeX: b.x, homeZ: b.z, phase: i * 1.7, cooldown: 4 + i,
    mood: 'circling', flash: 0,
  }));
};

CW.stepBosses = function (bosses, p, dt, sky, routeBoss) {
  const events = [];
  for (const b of bosses) {
    b.phase += dt * 0.24;
    const active = routeBoss === b.name;
    const orbit = active ? 260 : 520;
    b.x = b.homeX + Math.sin(b.phase) * orbit;
    b.z = b.homeZ + Math.cos(b.phase * 0.9) * orbit;
    b.y += Math.sin(b.phase * 2.3) * dt * 14;
    b.y = CW.clamp(b.y, 240, 760);
    if (b.flash > 0) b.flash -= dt;
    if (b.cooldown > 0) b.cooldown -= dt;

    const dist = Math.hypot(p.x - b.x, p.z - b.z);
    const reach = active ? 950 : 620;
    b.mood = dist < reach ? 'hunting' : 'circling';
    if (dist >= reach || b.cooldown > 0 || p.crashed || p.landed) continue;

    const temper = sky.bossTemper;
    b.cooldown = (active ? 5.2 : 8.5) / temper;
    b.flash = 0.7;
    if (b.verb === 'steal') {
      const side = p.wingL > p.wingR ? 'wingL' : 'wingR';
      p[side] = CW.clamp(p[side] - 16 * temper, 0, 100);
      events.push({ boss: b, text: 'THE RAIN CROW TORE A WINGFUL AWAY' });
    } else if (b.verb === 'dry') {
      const side = p.x < b.x ? 'wingL' : 'wingR';
      p[side] = CW.clamp(p[side] - 20 * temper, 0, 100);
      events.push({ boss: b, text: 'SUNBEAM — ONE WING EVAPORATING' });
    } else if (b.verb === 'hail') {
      p.hull = Math.max(0, p.hull - 7 * temper);
      p.wingL = CW.clamp(p.wingL - 5, 0, 100);
      p.wingR = CW.clamp(p.wingR - 5, 0, 100);
      p.shakeTimer = 0.5;
      events.push({ boss: b, text: 'HAIL AUNT IS THROWING THE SKY' });
    } else if (b.verb === 'gust') {
      p.heading += (Math.random() < 0.5 ? -1 : 1) * 0.34 * temper;
      p.vy += 9;
      p.shakeTimer = 0.6;
      events.push({ boss: b, text: 'STORM KING GUST — HOLD HER STEADY' });
    } else if (b.verb === 'blind') {
      p.fogTimer = 4.5;
      events.push({ boss: b, text: 'FOGMOTHER HAS YOUR EYES — FLY THE COMPASS' });
    }
  }
  if (p.fogTimer > 0) p.fogTimer -= dt;
  return events;
};

// Rings are laid along the road from Puddlewick to the Dry Throne, some
// deliberately inside rain shafts so a route is a wing-management problem.
CW.makeRings = function () {
  const spots = [
    [350, 1200, 320], [1200, 2100, 380], [1900, 1500, 330], [900, 3300, 460],
    [-500, 4300, 420], [-600, 3000, 350], [1500, 5100, 500], [3200, 5600, 400],
    [300, 6500, 540], [-1400, 7400, 470], [600, 8400, 560], [-300, 9500, 520],
  ];
  return spots.map(([x, z, y], i) => ({ x, z, y, r: 95, taken: false, order: i }));
};

CW.stepRings = function (rings, p) {
  for (const ring of rings) {
    if (ring.taken) continue;
    const d = Math.hypot(p.x - ring.x, p.z - ring.z);
    if (d < ring.r && Math.abs(p.y - ring.y) < 95) {
      ring.taken = true;
      p.ringsThreaded += 1;
      p.combo += 1; p.comboTimer = 9;
      const gained = 120 + p.combo * 40 + Math.round((p.wingL + p.wingR) / 4);
      p.score += gained;
      CW.say(p, 'RING THREADED +' + gained + (p.combo > 1 ? '  COMBO x' + p.combo : ''));
      return ring;
    }
  }
  return null;
};

// Village fires. One burns on a rescue route; on any other route a fire
// kindles after half a minute, so the wring verb is never far away.
// Intensity 0..100: it spreads on its own, your wrung rain knocks it
// down, and at 100 the village is lost. Dousing pays by the second and
// a saved village pays properly.
CW.newFires = function (route) {
  return CW.FIRES.map((f, i) => ({
    ...f, index: i,
    lit: !!(route && route.kind === 'rescue' && route.fire === i),
    intensity: route && route.kind === 'rescue' && route.fire === i ? 58 : 0,
    steam: 0, saved: false, lost: false, kindleAt: 26 + i * 17,
  }));
};

CW.stepFires = function (fires, p, dt, sky, routeTimer) {
  const events = [];
  for (const fire of fires) {
    if (fire.steam > 0) fire.steam -= dt;
    if (!fire.lit && !fire.saved && !fire.lost && routeTimer > fire.kindleAt) {
      fire.lit = true; fire.intensity = 34;
      events.push({ text: 'FIRE AT ' + fire.name.toUpperCase() + ' — GROW WINGS, WRING RAIN (F)' });
    }
    if (!fire.lit) continue;
    fire.intensity += dt * 0.62 * sky.bossTemper; // the fire spreads
    const dist = Math.hypot(p.x - fire.x, p.z - fire.z);
    fire.dousing = !!(p.wringing && dist < 430 && p.y < 560);
    if (fire.dousing) {
      const bite = 30 * dt * (0.5 + (p.wingL + p.wingR) / 160);
      fire.intensity -= bite;
      fire.steam = 0.7;
      p.score += Math.round(bite * 6);
      if (fire.intensity <= 0) {
        fire.lit = false; fire.saved = true; fire.intensity = 0;
        p.firesDoused += 1;
        p.score += 650;
        events.push({ text: fire.name.toUpperCase() + ' SAVED — THE VILLAGE CHEERS +650', doused: true });
      }
    } else if (fire.intensity >= 100) {
      fire.lit = false; fire.lost = true; fire.intensity = 100;
      events.push({ text: fire.name.toUpperCase() + ' BURNED WHILE YOU WATCHED' });
    }
  }
  return events;
};
