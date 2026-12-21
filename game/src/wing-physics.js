// Flight model: a propeller fuselage whose only wings are weather.
// Wing mass (0..100 per side) is lift, roll authority and the whole game:
// banks grow it, rain and sun spend it, lopsided mass rolls the aircraft.
'use strict';

CW.clamp = (v, lo, hi) => v < lo ? lo : (v > hi ? hi : v);
CW.wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

CW.newPilot = function () {
  return {
    x: 0, z: -900, y: 260, heading: 0.12, speed: 62, vy: 0,
    bank: 0, pitch: 0, throttle: 0.62,
    wingL: 46, wingR: 46, fuel: 100, hull: 100,
    airborne: true, landed: false, crashed: false,
    rollTimer: 0, rollDir: 1, shakeTimer: 0,
    score: 0, ringsThreaded: 0, combo: 0, comboTimer: 0,
    firesDoused: 0, wringing: false,
    charge: 0, beaconsLit: 0, bossStrikes: 0, strikes: 0,
    bolt: null, strikeCd: 0,
    wet: 0, sunburn: 0, message: '', messageTimer: 0,
  };
};

CW.say = function (p, text) { p.message = text; p.messageTimer = 3.2; };

// Where is the pilot relative to every bank and shaft this frame?
CW.weatherAt = function (p) {
  let inCloud = null, cloudSide = 0, inRain = false;
  for (const c of CW.CLOUDS) {
    const dx = c.x - p.x, dz = c.z - p.z, dy = c.y - p.y;
    if (dx * dx + dz * dz < c.r * c.r && Math.abs(dy) < 190) {
      inCloud = c;
      // Lateral offset of the bank's heart: + means it sits to starboard.
      cloudSide = dx * Math.cos(p.heading) - dz * Math.sin(p.heading);
    }
  }
  for (const r of CW.RAIN) {
    const dx = r.x - p.x, dz = r.z - p.z;
    if (dx * dx + dz * dz < r.r * r.r && p.y < 640) inRain = true;
  }
  return { inCloud, cloudSide, inRain };
};

CW.stepFlight = function (p, input, dt, sky) {
  if (p.crashed) return;
  const avgWing = (p.wingL + p.wingR) / 2;
  const lopsided = (p.wingR - p.wingL) / 100; // + heavy starboard

  // Throttle and speed: climbing bleeds knots, diving buys them back.
  if (input.throttleUp) p.throttle = CW.clamp(p.throttle + dt * 0.55, 0, 1);
  if (input.throttleDown) p.throttle = CW.clamp(p.throttle - dt * 0.55, 0, 1);
  const cruise = 34 + p.throttle * 78 - Math.max(0, avgWing - 70) * 0.22;
  p.speed += (cruise - p.speed) * dt * 0.5 - p.vy * dt * 0.16;
  if (input.brake) p.speed -= dt * 26;
  p.speed = CW.clamp(p.speed, 12, 148);

  // Bank: the pilot asks, the lopsided wings vote too.
  const askedBank = (input.bankRight ? 0.85 : 0) - (input.bankLeft ? 0.85 : 0);
  p.bank += (askedBank + lopsided * 0.9 - p.bank) * Math.min(1, dt * 3.2);
  p.heading += p.bank * dt * (0.55 + p.speed / 260);

  // Pitch and climb. Lift needs both speed and wing mass; miss either and
  // the nose drops no matter what the stick says.
  const askedPitch = (input.climb ? 1 : 0) - (input.dive ? 1 : 0);
  p.pitch += (askedPitch - p.pitch) * Math.min(1, dt * 3.6);
  const lift = CW.clamp((avgWing - 18) / 55, 0, 1.15) * CW.clamp((p.speed - 30) / 45, 0, 1.1);
  const stallSink = lift < 0.45 ? (0.45 - lift) * 46 : 0;
  p.vy += ((p.pitch * 17 * lift - stallSink) - p.vy) * Math.min(1, dt * 2.4);
  p.stalling = lift < 0.45 && p.airborne;

  p.x += Math.sin(p.heading) * p.speed * dt;
  p.z += Math.cos(p.heading) * p.speed * dt;
  p.y += p.vy * dt;
  p.fuel = Math.max(0, p.fuel - dt * (0.35 + p.throttle * 0.85));
  if (p.fuel <= 0) p.throttle = Math.max(0, p.throttle - dt * 0.4);

  // The weather edits the wings.
  const wx = CW.weatherAt(p);
  p.inCloud = !!wx.inCloud; p.inRain = wx.inRain;
  if (wx.inCloud) {
    const grow = 17 * dt, lean = CW.clamp(wx.cloudSide / 420, -1, 1) * 9 * dt;
    const beforeL = p.wingL, beforeR = p.wingR;
    p.wingL = CW.clamp(p.wingL + grow - lean, 0, 100);
    p.wingR = CW.clamp(p.wingR + grow + lean, 0, 100);
    if (beforeL < 80 && p.wingL >= 80) CW.say(p, 'LEFT WING GROWN');
    if (beforeR < 80 && p.wingR >= 80) CW.say(p, 'RIGHT WING GROWN');
    p.wet = Math.min(1, p.wet + dt * 1.6);
    // Fat wings in a bank crackle: thunder gathers where the mass is.
    p.charge = CW.clamp(p.charge + CW.clamp((avgWing - 55) / 3, 0, 14) * dt, 0, 100);
  } else {
    p.wet = Math.max(0, p.wet - dt * 0.5);
    // Clear high sun drinks the wings slowly; low grey air spares them.
    const sun = CW.clamp((p.y - 380) / 520, 0, 1) * sky.evap;
    p.sunburn = sun;
    p.wingL = CW.clamp(p.wingL - sun * 2.1 * dt, 0, 100);
    p.wingR = CW.clamp(p.wingR - sun * 2.1 * dt, 0, 100);
  }
  if (wx.inRain) {
    const bite = sky.rainBite * dt;
    p.wingL = CW.clamp(p.wingL - bite, 0, 100);
    p.wingR = CW.clamp(p.wingR - bite, 0, 100);
    p.wet = 1;
    // Rain shafts dissolve the wings but charge them fast — the storm
    // pays in thunder what it takes in lift.
    p.charge = CW.clamp(p.charge + 30 * dt, 0, 100);
    if (avgWing > 30 && (p.wingL + p.wingR) / 2 <= 30) CW.say(p, 'RAIN IS EATING YOUR WINGS');
  }
  if (!wx.inCloud && !wx.inRain && p.y > 520)
    p.charge = Math.max(0, p.charge - 1.4 * dt); // clear sun leaks charge
  if (p.charge >= 40 && (p.chargeWas || 0) < 40 && p.airborne)
    CW.say(p, '⚡ THUNDER READY — G TO STRIKE');
  p.chargeWas = p.charge;
  if (p.strikeCd > 0) p.strikeCd -= dt;
  if (p.bolt) { p.bolt.timer -= dt; if (p.bolt.timer <= 0) p.bolt = null; }

  // Shed a wing on purpose: the only cure for a lopsided sky.
  if (input.shedL) p.wingL = CW.clamp(p.wingL - 34 * dt, 0, 100);
  if (input.shedR) p.wingR = CW.clamp(p.wingR - 34 * dt, 0, 100);

  // WRING (F): squeeze both wings into a rain column under the aircraft.
  // Lift becomes water — fat wings douse fires, thin wings stall. The
  // trade is the whole rescue game: arrive fat, leave barely flying.
  p.wringing = !!(input.wring && p.airborne && (p.wingL + p.wingR) / 2 > 16);
  if (p.wringing) {
    p.wingL = CW.clamp(p.wingL - 12.5 * dt, 0, 100);
    p.wingR = CW.clamp(p.wingR - 12.5 * dt, 0, 100);
    p.wet = 1;
    p.speed = Math.max(24, p.speed - dt * 7); // rain drag
  }
  if (p.rollTimer > 0) p.rollTimer -= dt;
  if (p.shakeTimer > 0) p.shakeTimer -= dt;
  if (p.comboTimer > 0) { p.comboTimer -= dt; if (p.comboTimer <= 0) p.combo = 0; }
  if (p.messageTimer > 0) p.messageTimer -= dt;

  CW.touchGround(p, dt);
};

CW.barrelRoll = function (p, dir) {
  if (p.rollTimer > 0 || !p.airborne) return false;
  p.rollTimer = 0.85; p.rollDir = dir;
  // A roll wrings the wings out: a little mass off both, rain shaken loose.
  p.wingL = CW.clamp(p.wingL - 4, 0, 100);
  p.wingR = CW.clamp(p.wingR - 4, 0, 100);
  p.wet = Math.max(0, p.wet - 0.6);
  return true;
};

CW.groundHeight = function (x, z) {
  let h = 0;
  for (const i of CW.ISLANDS) {
    const d = Math.hypot(x - i.x, z - i.z);
    if (d < i.r) h = Math.max(h, i.peak * Math.pow(1 - d / i.r, 1.6) + 6);
  }
  return h;
};

CW.touchGround = function (p, dt) {
  const ground = CW.groundHeight(p.x, p.z);
  if (p.y > ground + 4) { p.airborne = true; p.landed = false; return; }
  // On a runway strip, slow and level, it is a landing; anything else bites.
  let onStrip = null;
  for (const i of CW.ISLANDS) {
    if (i.runway === null) continue;
    const dx = p.x - i.x, dz = p.z - i.z;
    const along = dx * Math.sin(i.runway) + dz * Math.cos(i.runway);
    const across = dx * Math.cos(i.runway) - dz * Math.sin(i.runway);
    if (Math.abs(along) < 430 && Math.abs(across) < 55) onStrip = i;
  }
  const gentle = p.vy > -9 && p.speed < 96 && Math.abs(p.bank) < 0.5;
  if (onStrip && gentle && ground > 2) {
    if (!p.landed) CW.say(p, 'DOWN AT ' + onStrip.name.toUpperCase() + ' — FUEL AND PATCHES');
    p.landed = true; p.airborne = false; p.y = ground + 4; p.vy = 0;
    p.speed = Math.max(0, p.speed - dt * 30);
    p.fuel = Math.min(100, p.fuel + dt * 26);
    p.hull = Math.min(100, p.hull + dt * 14);
    p.landedAt = onStrip;
  } else if (p.airborne) {
    p.crashed = true; p.airborne = false;
    p.crashReason = ground <= 2 ? 'You ditched in the sea, wingless and apologetic.'
      : 'The island arrived faster than the landing did.';
  }
};
