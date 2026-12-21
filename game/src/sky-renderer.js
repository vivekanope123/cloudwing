// Chase-view renderer: sea, islands, runways, cloud banks, rain shafts,
// gold rings and boss silhouettes, all projected from the pilot's heading.
// One warm late-afternoon palette across sky, sea and terrain.
'use strict';

CW.project = function (p, x, y, z) {
  const dx = x - p.x, dz = z - p.z;
  const sin = Math.sin(p.heading), cos = Math.cos(p.heading);
  const forward = dx * sin + dz * cos;
  const right = dx * cos - dz * sin;
  if (forward < 30) return null;
  const scale = 880 / forward;
  return {
    x: 640 + right * scale,
    y: 336 + p.pitch * 46 - (y - (p.y + 26)) * scale,
    scale, forward,
  };
};

function puffCluster(ctx, cx, cy, radius, seed, alpha, tint) {
  // Flat-bottomed cumulus: a soft shadow belly, then lit domes on top.
  // Deliberately low-contrast so banks read as vapour, never chrome.
  ctx.fillStyle = tint.replace('A', String(alpha * 0.55));
  ctx.beginPath();
  ctx.ellipse(cx, cy + radius * 0.16, radius * 1.18, radius * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  const blobs = 8;
  for (let i = 0; i < blobs; i++) {
    const f = i / (blobs - 1);
    const bx = cx + (f - 0.5) * radius * 1.9 + Math.sin(seed + i * 2.4) * radius * 0.08;
    const dome = Math.sin(f * Math.PI);
    const by = cy - dome * radius * 0.30 + ((i * 37 % 10) / 10 - 0.5) * radius * 0.10;
    const br = radius * (0.30 + dome * 0.26);
    const g = ctx.createRadialGradient(bx, by - br * 0.35, br * 0.15, bx, by, br);
    g.addColorStop(0, 'rgba(255,255,255,' + alpha + ')');
    g.addColorStop(0.75, tint.replace('A', String(alpha * 0.85)));
    g.addColorStop(1, tint.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(bx, by, br * 1.18, br * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  }
}
CW.puffCluster = puffCluster;

CW.drawSkyAndSea = function (ctx, p, t) {
  const horizon = 336 + p.pitch * 46;
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon + 60);
  skyGrad.addColorStop(0, '#4f97c4');
  skyGrad.addColorStop(0.55, '#8ec9e8');
  skyGrad.addColorStop(1, '#f6d9a8');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1280, horizon + 60);
  // Low sun, fixed in the west so the compass means something.
  const sunBearing = CW.wrapAngle(-1.35 - p.heading);
  if (Math.abs(sunBearing) < 1.1) {
    const sx = 640 + Math.tan(sunBearing) * 880, sy = horizon - 150;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
    glow.addColorStop(0, 'rgba(255,244,205,0.95)');
    glow.addColorStop(0.18, 'rgba(255,214,140,0.55)');
    glow.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, 190, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  }
  const seaGrad = ctx.createLinearGradient(0, horizon, 0, 720);
  seaGrad.addColorStop(0, '#5d9db8');
  seaGrad.addColorStop(0.35, '#2e7196');
  seaGrad.addColorStop(1, '#174e73');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, horizon, 1280, 720 - horizon);
  // Sun glitter and slow swell lines, drifting with the pilot.
  ctx.strokeStyle = 'rgba(255,240,200,0.20)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const yy = horizon + 14 + i * i * 0.62;
    if (yy > 724) break;
    const wob = Math.sin(t * 0.7 + i * 1.7 + p.z * 0.002) * 26;
    ctx.beginPath();
    ctx.moveTo(90 + (i * 173 % 340) + wob, yy);
    ctx.lineTo(300 + (i * 173 % 340) + wob, yy);
    ctx.moveTo(760 + (i * 211 % 360) - wob, yy + 5);
    ctx.lineTo(1010 + (i * 211 % 360) - wob, yy + 5);
    ctx.stroke();
  }
};

CW.drawIsland = function (ctx, p, island) {
  const base = CW.project(p, island.x, 0, island.z);
  if (!base || base.forward > 15000) return;
  const w = island.r * base.scale;
  if (w < 6) return;
  const shoreY = base.y;
  // Sand rim, green body, then a shaded summit cone.
  ctx.fillStyle = '#e6cf9a';
  ctx.beginPath(); ctx.ellipse(base.x, shoreY, w, w * 0.20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(23,78,115,0.35)'; // cliff shadow on the water
  ctx.beginPath(); ctx.ellipse(base.x, shoreY + w * 0.055, w * 0.97, w * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = island.hue;
  ctx.beginPath(); ctx.ellipse(base.x, shoreY - w * 0.045, w * 0.93, w * 0.185, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,210,0.28)'; // sunlit meadow shelf
  ctx.beginPath(); ctx.ellipse(base.x + w * 0.18, shoreY - w * 0.09, w * 0.55, w * 0.10, 0, 0, Math.PI * 2); ctx.fill();
  const summit = CW.project(p, island.x, island.peak, island.z);
  const peakY = summit ? summit.y : shoreY - w * 0.4;
  ctx.fillStyle = '#2c5f43';
  ctx.beginPath();
  ctx.moveTo(base.x - w * 0.52, shoreY - w * 0.05);
  ctx.lineTo(base.x, peakY);
  ctx.lineTo(base.x + w * 0.52, shoreY - w * 0.05);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,236,190,0.35)';
  ctx.beginPath();
  ctx.moveTo(base.x, peakY);
  ctx.lineTo(base.x + w * 0.52, shoreY - w * 0.05);
  ctx.lineTo(base.x + w * 0.10, shoreY - w * 0.05);
  ctx.closePath(); ctx.fill();
  // Pine speckle and a harbour of white houses when close enough to read.
  if (w > 90) {
    ctx.fillStyle = '#1e4a33';
    for (let i = 0; i < 34; i++) {
      const fx = ((i * 197) % 100) / 100 - 0.5, fz = ((i * 311) % 100) / 100 - 0.5;
      const tx = base.x + fx * w * 1.5;
      const ty = shoreY - w * 0.05 - (1 - Math.abs(fx) * 2) * (shoreY - peakY) * 0.55 + fz * w * 0.07;
      const th = Math.max(3, w * 0.035);
      ctx.beginPath();
      ctx.moveTo(tx, ty - th); ctx.lineTo(tx - th * 0.36, ty); ctx.lineTo(tx + th * 0.36, ty);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#fdf6e3';
    for (let i = 0; i < 7; i++) {
      const hx = base.x + (i - 3) * w * 0.11, hy = shoreY - w * 0.075;
      const hs = Math.max(3, w * 0.028);
      ctx.fillRect(hx, hy - hs, hs * 1.5, hs);
      ctx.fillStyle = '#b3543e';
      ctx.beginPath();
      ctx.moveTo(hx - 1, hy - hs); ctx.lineTo(hx + hs * 0.75, hy - hs * 1.7); ctx.lineTo(hx + hs * 1.5 + 1, hy - hs);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fdf6e3';
    }
  }
  if (island.runway !== null && w > 60) CW.drawRunway(ctx, p, island);
  if (base.forward < 5200 && w > 70) {
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(16,42,58,0.75)';
    ctx.fillText(island.name, base.x, shoreY + w * 0.20 + 16);
  }
};

CW.drawRunway = function (ctx, p, island) {
  const h = island.runway, len = 430, half = 52;
  const corners = [[-len, -half], [len, -half], [len, half], [-len, half]].map(([a, c]) => {
    const x = island.x + a * Math.sin(h) + c * Math.cos(h);
    const z = island.z + a * Math.cos(h) - c * Math.sin(h);
    return CW.project(p, x, CW.groundHeight(x, z) + 3, z);
  });
  if (corners.some(c => !c)) return;
  ctx.fillStyle = '#3a4149';
  ctx.beginPath();
  corners.forEach((c, i) => i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y));
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f4ecd2'; ctx.lineWidth = Math.max(1.5, corners[0].scale * 5);
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  const midA = { x: (corners[0].x + corners[3].x) / 2, y: (corners[0].y + corners[3].y) / 2 };
  const midB = { x: (corners[1].x + corners[2].x) / 2, y: (corners[1].y + corners[2].y) / 2 };
  ctx.moveTo(midA.x, midA.y); ctx.lineTo(midB.x, midB.y); ctx.stroke();
  ctx.setLineDash([]);
  // Threshold lamps so the strip reads from a long way out.
  ctx.fillStyle = '#ffd76a';
  for (const c of corners) { ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(2, c.scale * 7), 0, Math.PI * 2); ctx.fill(); }
};

// A burning village: layered flame teardrops, a smoke column leaning
// downwind, an orange glow on the shore, and steam where wrung rain
// lands. Sized by intensity so the fire reads from a long way out.
CW.drawFires = function (ctx, p, state, t) {
  for (const fire of state.fires || []) {
    if (!fire.lit && fire.steam <= 0) continue;
    const ground = CW.groundHeight(fire.x, fire.z);
    const at = CW.project(p, fire.x, ground, fire.z);
    if (!at || at.forward > 13000) continue;
    const s = Math.max(12, 270 * at.scale) * (0.45 + fire.intensity / 110);
    // Glow first, so the whole shore looks hot.
    const glow = ctx.createRadialGradient(at.x, at.y - s * 0.3, 4, at.x, at.y - s * 0.3, s * 2.1);
    glow.addColorStop(0, 'rgba(255,140,50,0.42)');
    glow.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(at.x, at.y - s * 0.3, s * 2.1, 0, Math.PI * 2); ctx.fill();
    // Smoke column: uneven grey billows rising, leaning and tearing
    // downwind — every puff a different size, never a clone stack.
    for (let i = 0; i < 11; i++) {
      const rise = ((t * (24 + (i % 4) * 7) + i * 41) % 260);
      const jitter = ((i * 53) % 10) / 10 - 0.5;
      const sx = at.x + rise * (0.22 + jitter * 0.16) + Math.sin(t * 1.1 + i * 2.7) * s * 0.11;
      const sy = at.y - s * 0.85 - rise * at.scale * (1.25 + jitter * 0.5);
      const sr = s * (0.10 + rise / 540) * (0.72 + ((i * 37) % 10) / 14);
      ctx.fillStyle = 'rgba(74,80,88,' + Math.max(0.05, 0.32 - rise / 780 + jitter * 0.08) + ')';
      ctx.beginPath();
      ctx.ellipse(sx, sy, sr * (1.15 + jitter * 0.5), sr * (0.78 - jitter * 0.25),
        jitter * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Flames: three nested flickering teardrops per hearth, five hearths.
    for (let h = 0; h < 5; h++) {
      const hx = at.x + (h - 2) * s * 0.52 + Math.sin(h * 7.3) * s * 0.07;
      const hy = at.y - Math.abs(h - 2) * s * 0.05;
      const fh = s * 1.18 * (1.05 - Math.abs(h - 2) * 0.17) * (1 + Math.sin(t * 11 + h * 2.4) * 0.16);
      const layers = [['#e6531d', 1], ['#f58a1f', 0.72], ['#ffd76a', 0.44], ['#fff3cf', 0.22]];
      for (const [colour, f] of layers) {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.moveTo(hx - s * 0.16 * f, hy);
        ctx.quadraticCurveTo(hx - s * 0.17 * f, hy - fh * 0.55 * f,
          hx + Math.sin(t * 13 + h) * s * 0.07, hy - fh * f);
        ctx.quadraticCurveTo(hx + s * 0.17 * f, hy - fh * 0.55 * f, hx + s * 0.16 * f, hy);
        ctx.closePath(); ctx.fill();
      }
    }
    // Steam where the rain is winning: a tall white column boiling
    // off the roofs toward the wings that made it — the lift she
    // rides home on, drawn reaching for her.
    if (fire.steam > 0) {
      const reach = fire.dousing ? 340 : 186;
      for (let i = 0; i < 12; i++) {
        const rise = ((t * 74 + i * 29) % reach);
        const sway = Math.sin(t * 1.7 + i * 2.1) * s * 0.10;
        ctx.fillStyle = 'rgba(250,252,255,' + Math.max(0.06, 0.52 - rise / (reach * 1.7)) + ')';
        ctx.beginPath();
        ctx.ellipse(at.x + (i % 4 - 1.5) * s * 0.34 + rise * 0.10 + sway,
          at.y - s * 0.45 - rise * at.scale * 1.5,
          s * (0.16 + rise / 460), s * (0.12 + rise / 900), sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (fire.lit && at.forward < 6500) {
      ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#a63d12';
      ctx.fillText('FIRE — ' + fire.name.toUpperCase() + ' ' + Math.round(fire.intensity) + '%',
        at.x, at.y - s * 1.85);
    }
  }
};

// Harbour life: two sailboats with wakes and a gull flock, so the sea
// is a place, not a backdrop. Fixed moorings, cheap projection.
CW.drawHarbour = function (ctx, p, t) {
  const boats = [[1150, 700, 0.8], [-1500, 2600, 2.4], [3300, 3100, 1.9]];
  for (const [bx, bz, heading] of boats) {
    const at = CW.project(p, bx + Math.sin(t * 0.05 + bx) * 120, 0, bz);
    if (!at || at.forward > 9000) continue;
    const s = Math.max(4, 120 * at.scale);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = Math.max(1, s * 0.05);
    ctx.beginPath(); ctx.moveTo(at.x - s * 0.2, at.y + s * 0.1);
    ctx.lineTo(at.x - s * 1.5, at.y + s * 0.34); ctx.stroke();
    ctx.fillStyle = '#7c4a26';
    ctx.beginPath();
    ctx.moveTo(at.x - s * 0.55, at.y); ctx.lineTo(at.x + s * 0.55, at.y);
    ctx.lineTo(at.x + s * 0.34, at.y + s * 0.2); ctx.lineTo(at.x - s * 0.34, at.y + s * 0.2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath();
    ctx.moveTo(at.x, at.y - s * 0.95); ctx.lineTo(at.x, at.y - s * 0.05);
    ctx.lineTo(at.x + s * 0.5 * Math.cos(heading), at.y - s * 0.05);
    ctx.closePath(); ctx.fill();
  }
  // Gulls: little white chevrons circling Puddlewick harbour.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const a = t * 0.24 + i * 0.9;
    const at = CW.project(p, Math.cos(a) * 700, 210 + Math.sin(t + i) * 26, 500 + Math.sin(a) * 700);
    if (!at || at.forward > 7000) continue;
    const w = Math.max(3, 26 * at.scale), flap = Math.sin(t * 9 + i * 2) * w * 0.4;
    ctx.beginPath();
    ctx.moveTo(at.x - w, at.y + flap); ctx.lineTo(at.x, at.y); ctx.lineTo(at.x + w, at.y + flap);
    ctx.stroke();
  }
  // Puddlewick lighthouse, beam sweeping the harbour.
  const lh = CW.project(p, -430, 96, 330);
  if (lh && lh.forward < 9000) {
    const s = Math.max(5, 130 * lh.scale);
    const beamA = t * 0.55;
    const beam = ctx.createLinearGradient(lh.x, lh.y - s, lh.x + Math.cos(beamA) * s * 7, lh.y - s + Math.sin(beamA) * s * 1.6);
    beam.addColorStop(0, 'rgba(255,240,190,0.5)');
    beam.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lh.x, lh.y - s);
    ctx.lineTo(lh.x + Math.cos(beamA) * s * 7, lh.y - s + Math.sin(beamA) * s * 1.6 - s * 0.55);
    ctx.lineTo(lh.x + Math.cos(beamA) * s * 7, lh.y - s + Math.sin(beamA) * s * 1.6 + s * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(lh.x - s * 0.16, lh.y - s, s * 0.32, s);
    ctx.fillStyle = '#c2503c';
    ctx.fillRect(lh.x - s * 0.16, lh.y - s * 0.72, s * 0.32, s * 0.2);
    ctx.fillRect(lh.x - s * 0.2, lh.y - s * 1.14, s * 0.4, s * 0.16);
  }
};

CW.drawWorld = function (ctx, p, state, t) {
  CW.drawSkyAndSea(ctx, p, t);
  const far = [...CW.ISLANDS].sort((a, b) =>
    Math.hypot(b.x - p.x, b.z - p.z) - Math.hypot(a.x - p.x, a.z - p.z));
  for (const island of far) CW.drawIsland(ctx, p, island);
  CW.drawHarbour(ctx, p, t);
  CW.drawFires(ctx, p, state, t);
  CW.drawBeacons(ctx, p, state, t);

  // Rain shafts: grey anvil, translucent curtain, falling streaks.
  for (const rain of CW.RAIN) {
    const top = CW.project(p, rain.x, 660, rain.z);
    const foot = CW.project(p, rain.x, 0, rain.z);
    if (!top || !foot || top.forward > 12000) continue;
    const w = rain.r * top.scale;
    const curtain = ctx.createLinearGradient(top.x - w * 0.8, 0, top.x + w * 0.8, 0);
    curtain.addColorStop(0, 'rgba(90,120,150,0)');
    curtain.addColorStop(0.25, 'rgba(90,120,150,0.22)');
    curtain.addColorStop(0.75, 'rgba(90,120,150,0.22)');
    curtain.addColorStop(1, 'rgba(90,120,150,0)');
    ctx.fillStyle = curtain;
    ctx.fillRect(top.x - w * 0.8, top.y, w * 1.6, foot.y - top.y);
    ctx.strokeStyle = 'rgba(220,238,250,0.5)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const rx = top.x - w * 0.75 + ((i * 137 + Math.floor(t * 260)) % Math.max(8, w * 1.5));
      const ry = top.y + ((i * 89 + Math.floor(t * 420)) % Math.max(8, foot.y - top.y));
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 15);
    }
    ctx.stroke();
    puffCluster(ctx, top.x, top.y, w * 0.52, rain.x * 0.01, 0.92, 'rgba(188,204,220,A)');
  }

  // Gold rings, the next one pulsing with a beacon.
  state.rings.forEach((ring, i) => {
    if (ring.taken) return;
    const at = CW.project(p, ring.x, ring.y, ring.z);
    if (!at || at.forward > 11000) return;
    const r = Math.max(7, ring.r * at.scale);
    const isNext = state.nextRing === i;
    ctx.strokeStyle = isNext ? '#ffcf4d' : 'rgba(255,190,80,0.55)';
    ctx.lineWidth = Math.max(2.5, r * 0.09);
    ctx.beginPath(); ctx.ellipse(at.x, at.y, r, r * 0.92, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,210,0.85)';
    ctx.lineWidth = Math.max(1, r * 0.03);
    ctx.beginPath(); ctx.ellipse(at.x, at.y, r * 0.9, r * 0.83, 0, 0, Math.PI * 2); ctx.stroke();
    if (isNext) {
      ctx.fillStyle = 'rgba(255,207,77,0.20)';
      ctx.fillRect(at.x - 3, at.y - r - 130, 6, 130);
      ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#7a5410';
      ctx.fillText('NEXT RING', at.x, at.y - r - 12);
    }
  });

  CW.drawBanks(ctx, p, t);
  CW.drawBosses(ctx, p, state, t); // bosses in front of banks, never buried
};

// Beacon towers on the shores: dark lamp and a ⚡ call while unlit,
// a sweeping beam once thunder has relit them. The strike target must
// read from a long way out, so the lamp flares as you close in.
CW.drawBeacons = function (ctx, p, state, t) {
  for (const beacon of state.beacons || []) {
    const ground = CW.groundHeight(beacon.x, beacon.z);
    const at = CW.project(p, beacon.x, ground, beacon.z);
    if (!at || at.forward > 13000) continue;
    const s = CW.clamp(150 * at.scale, 7, 130);
    const lampY = at.y - s;
    if (beacon.lit) {
      const beamA = t * 0.7 + beacon.index * 1.9;
      const beam = ctx.createLinearGradient(at.x, lampY,
        at.x + Math.cos(beamA) * s * 8, lampY + Math.sin(beamA) * s * 1.7);
      beam.addColorStop(0, 'rgba(255,240,190,0.55)');
      beam.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(at.x, lampY);
      ctx.lineTo(at.x + Math.cos(beamA) * s * 8, lampY + Math.sin(beamA) * s * 1.7 - s * 0.6);
      ctx.lineTo(at.x + Math.cos(beamA) * s * 8, lampY + Math.sin(beamA) * s * 1.7 + s * 0.6);
      ctx.closePath(); ctx.fill();
      const glow = ctx.createRadialGradient(at.x, lampY, 2, at.x, lampY, s * 0.85);
      glow.addColorStop(0, 'rgba(255,226,150,0.95)');
      glow.addColorStop(1, 'rgba(255,226,150,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(at.x, lampY, s * 0.85, 0, Math.PI * 2); ctx.fill();
    }
    if (beacon.flash > 0) {
      ctx.strokeStyle = 'rgba(255,215,106,' + Math.min(1, beacon.flash) + ')';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(at.x, lampY, s * (0.5 + (1.4 - beacon.flash) * 0.8), 0, Math.PI * 2); ctx.stroke();
    }
    // Tapered stone tower, red band, lamp room.
    ctx.fillStyle = '#e8ddc4';
    ctx.beginPath();
    ctx.moveTo(at.x - s * 0.20, at.y); ctx.lineTo(at.x - s * 0.12, lampY + s * 0.10);
    ctx.lineTo(at.x + s * 0.12, lampY + s * 0.10); ctx.lineTo(at.x + s * 0.20, at.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c2503c';
    ctx.fillRect(at.x - s * 0.165, at.y - s * 0.58, s * 0.33, s * 0.20);
    ctx.fillStyle = '#3a4149';
    ctx.fillRect(at.x - s * 0.17, lampY - s * 0.06, s * 0.34, s * 0.16);
    ctx.fillStyle = beacon.lit ? '#ffe9a8' : '#5a6672';
    ctx.beginPath(); ctx.arc(at.x, lampY + s * 0.02, Math.max(2.5, s * 0.11), 0, Math.PI * 2); ctx.fill();
    // Label only when it is news: lit, or dark with a strike ready.
    // A rescue in progress needs no thunder signage over the village.
    if (at.forward < 2100 && (beacon.lit || (p.charge || 0) >= 40)) {
      ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = beacon.lit ? '#7a5410' : '#8a5a10';
      ctx.fillText(beacon.lit ? '✦ ' + beacon.name.toUpperCase() + ' BEACON LIT'
        : '⚡ DARK BEACON — G TO STRIKE', at.x, lampY - s * 0.28);
    }
  }
};

// The bolt itself: a jagged, branching crack from wingtip to target,
// drawn over the aircraft so the verb can never hide behind her.
CW.drawBolt = function (ctx, p, t) {
  if (!p.bolt) return;
  const at = CW.project(p, p.bolt.x, p.bolt.y, p.bolt.z);
  if (!at) return;
  const mass = p.bolt.side > 0 ? p.wingR : p.wingL;
  const ox = 640 + p.bolt.side * (30 + (40 + mass * 1.95) * 0.88);
  const oy = 462;
  const alpha = Math.min(1, p.bolt.timer / 0.4);
  const segs = 10, pts = [];
  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    // Hard alternating zigzag, re-rolled fast: lightning, not string.
    const jag = i === 0 || i === segs ? 0
      : (i % 2 ? 1 : -1) * (16 + ((i * 37 + Math.floor(t * 18) * 13) % 20)) * Math.sin(f * Math.PI);
    pts.push([ox + (at.x - ox) * f + jag, oy + (at.y - oy) * f + jag * 0.3]);
  }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [width, style] of [[13, 'rgba(214,130,10,' + 0.55 * alpha + ')'],
      [7, 'rgba(255,190,50,' + 0.95 * alpha + ')'],
      [3.2, 'rgba(255,246,214,' + alpha + ')']]) {
    ctx.strokeStyle = style; ctx.lineWidth = width;
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  }
  // Two forked branches off the main crack.
  ctx.strokeStyle = 'rgba(255,205,80,' + 0.9 * alpha + ')'; ctx.lineWidth = 3.4;
  for (const [from, dx, dy] of [[3, -58, 74], [6, 66, 58]]) {
    const [bx, by] = pts[from];
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.lineTo(bx + dx * 0.55, by + dy * 0.5);
    ctx.lineTo(bx + dx, by + dy);
    ctx.stroke();
  }
  const burst = ctx.createRadialGradient(at.x, at.y, 2, at.x, at.y, 74);
  burst.addColorStop(0, 'rgba(255,244,205,' + 0.95 * alpha + ')');
  burst.addColorStop(0.35, 'rgba(255,200,80,' + 0.5 * alpha + ')');
  burst.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = burst;
  ctx.beginPath(); ctx.arc(at.x, at.y, 74, 0, Math.PI * 2); ctx.fill();
  ctx.lineCap = 'butt';
};

CW.drawBosses = function (ctx, p, state, t) {
  for (const boss of state.bosses) {
    const at = CW.project(p, boss.x, boss.y, boss.z);
    if (!at || at.forward > 9000) continue;
    const s = CW.clamp(240 * at.scale, 12, 150);
    const flap = Math.sin(t * 6 + boss.phase * 4) * s * 0.22;
    ctx.fillStyle = boss.colour;
    ctx.beginPath(); // body
    ctx.ellipse(at.x, at.y, s * 0.42, s * 0.20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); // wings
    ctx.moveTo(at.x - s * 0.1, at.y);
    ctx.quadraticCurveTo(at.x - s * 1.15, at.y - s * 0.55 - flap, at.x - s * 1.5, at.y - flap);
    ctx.quadraticCurveTo(at.x - s * 0.7, at.y + s * 0.18, at.x - s * 0.1, at.y + s * 0.12);
    ctx.moveTo(at.x + s * 0.1, at.y);
    ctx.quadraticCurveTo(at.x + s * 1.15, at.y - s * 0.55 - flap, at.x + s * 1.5, at.y - flap);
    ctx.quadraticCurveTo(at.x + s * 0.7, at.y + s * 0.18, at.x + s * 0.1, at.y + s * 0.12);
    ctx.fill();
    ctx.fillStyle = '#ffd76a'; // eyes
    ctx.beginPath(); ctx.arc(at.x - s * 0.14, at.y - s * 0.05, Math.max(1.6, s * 0.045), 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(at.x + s * 0.14, at.y - s * 0.05, Math.max(1.6, s * 0.045), 0, Math.PI * 2); ctx.fill();
    if (boss.flash > 0 && !(boss.stun > 0)) {
      ctx.strokeStyle = 'rgba(255,215,106,' + boss.flash * 0.8 + ')';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(at.x, at.y, s * 0.85, 0, Math.PI * 2); ctx.stroke();
    }
    if (boss.stun > 0) { // thunder-struck stars circling the crown
      ctx.fillStyle = '#ffd76a'; ctx.font = '700 ' + Math.max(13, s * 0.24) + 'px Georgia, serif';
      ctx.textAlign = 'center';
      for (let i = 0; i < 4; i++) {
        const a = t * 3.4 + i * Math.PI / 2;
        ctx.fillText('✦', at.x + Math.cos(a) * s * 0.55, at.y - s * 0.52 + Math.sin(a) * s * 0.14);
      }
    }
    if (at.forward < 2400) {
      ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(20,34,48,0.85)';
      ctx.fillText(boss.name, at.x, at.y - s * 0.95);
    }
  }

};

CW.drawBanks = function (ctx, p, t) {
  // Cloud banks: they are the road, so they sit over terrain and rings.
  const banks = [...CW.CLOUDS].sort((a, b) =>
    Math.hypot(b.x - p.x, b.z - p.z) - Math.hypot(a.x - p.x, a.z - p.z));
  for (const cloud of banks) {
    const at = CW.project(p, cloud.x, cloud.y, cloud.z);
    if (!at || at.forward > 13000) continue;
    const w = cloud.r * at.scale;
    if (w < 14) continue;
    const near = at.forward < 900;
    puffCluster(ctx, at.x, at.y, Math.min(w * 0.55, 300), cloud.x * 0.013 + cloud.z * 0.007,
      near ? 0.42 : 0.92, 'rgba(226,238,248,A)');
  }
};
