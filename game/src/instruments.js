// Instruments: compass ribbon, speed and altitude tapes, and the two
// wing-mass gauges that matter more than either. Brass on dark glass,
// lit like a cockpit at dusk, sparse enough to read at thumbnail size.
'use strict';

function plate(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(14,32,46,0.78)';
  ctx.strokeStyle = 'rgba(232,184,119,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill(); ctx.stroke();
}

CW.drawCompass = function (ctx, p) {
  plate(ctx, 440, 14, 400, 44);
  const deg = ((p.heading * 180 / Math.PI) % 360 + 360) % 360;
  ctx.textAlign = 'center';
  for (let d = -45; d <= 45; d += 15) {
    const shown = ((Math.round(deg / 15) * 15 + d) % 360 + 360) % 360;
    const x = 640 + (d - (deg % 15)) * 3.1;
    const label = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }[shown];
    ctx.fillStyle = label ? '#ffd76a' : 'rgba(220,238,250,0.7)';
    ctx.font = label ? '700 17px Georgia, serif' : '12px Georgia, serif';
    ctx.fillText(label || String(shown), x, 42);
  }
  ctx.fillStyle = '#ff8a5c';
  ctx.beginPath();
  ctx.moveTo(640, 58); ctx.lineTo(632, 46); ctx.lineTo(648, 46);
  ctx.closePath(); ctx.fill();
  ctx.font = '700 15px Georgia, serif'; ctx.fillStyle = '#fdf3d8';
  ctx.fillText('HDG ' + String(Math.round(deg)).padStart(3, '0') + '°', 640, 76);
};

function tape(ctx, x, value, unit, label, step, colour) {
  plate(ctx, x, 210, 86, 270);
  ctx.textAlign = 'center';
  ctx.font = '700 13px Georgia, serif'; ctx.fillStyle = '#e8b877';
  ctx.fillText(label, x + 43, 234);
  const base = Math.round(value / step) * step;
  for (let i = -4; i <= 4; i++) {
    const v = base + i * step;
    if (v < 0) continue;
    const y = 345 - (v - value) * (190 / (step * 4));
    if (y < 248 || y > 452) continue;
    ctx.font = i === 0 ? '700 17px Georgia, serif' : '14px Georgia, serif';
    ctx.fillStyle = i === 0 ? '#ffffff' : 'rgba(220,238,250,0.75)';
    ctx.fillText(String(v), x + 43, y + 5);
  }
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x + 8, 322, 70, 46, 7); ctx.fill();
  ctx.fillStyle = '#10222f';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(String(Math.round(value)), x + 43, 348);
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText(unit, x + 43, 362);
}

function wingGauge(ctx, x, mass, label, flip) {
  plate(ctx, x, 612, 238, 84);
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.font = '700 14px Georgia, serif'; ctx.fillStyle = '#e8b877';
  ctx.fillText(label, flip ? x + 222 : x + 16, 638);
  ctx.font = '700 26px Georgia, serif';
  ctx.fillStyle = mass < 30 ? '#ff8a5c' : '#ffffff';
  ctx.fillText(Math.round(mass) + '', flip ? x + 222 : x + 16, 670);
  // Bar of little puffs beside the number, never on top of it.
  const puffs = 10, lit = Math.round(mass / 10);
  for (let i = 0; i < puffs; i++) {
    const order = flip ? puffs - 1 - i : i;
    const px = flip ? x + 26 + order * 15 : x + 82 + order * 15, py = 660;
    ctx.fillStyle = i < lit ? (mass < 30 ? '#ffb08a' : '#ffffff') : 'rgba(160,190,215,0.30)';
    ctx.beginPath();
    ctx.arc(px, py, 8.5, 0, Math.PI * 2);
    ctx.arc(px + 7, py + 2, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.font = '11px Georgia, serif'; ctx.fillStyle = 'rgba(220,238,250,0.8)';
  ctx.fillText(flip ? 'X shed · F rain · G thunder' : 'Z shed · F rain · G thunder', x + 119, 688);
}

CW.drawInstruments = function (ctx, p, state) {
  CW.drawCompass(ctx, p);
  tape(ctx, 18, p.speed * 1.94, 'KNOTS', 'SPEED', 20, '#ffd76a');
  tape(ctx, 1176, p.y, 'METRES', 'ALTITUDE', 100, '#9fd8f0');
  wingGauge(ctx, 128, p.wingL, '◀ LEFT WING', false);
  wingGauge(ctx, 914, p.wingR, 'RIGHT WING ▶', true);

  // Fuel, hull and stored thunder as three slim brass bars.
  plate(ctx, 470, 86, 340, 56);
  ctx.textAlign = 'left'; ctx.font = '700 12px Georgia, serif';
  ctx.fillStyle = '#e8b877'; ctx.fillText('FUEL', 484, 102);
  ctx.fillText('HULL', 484, 116);
  ctx.fillStyle = (p.charge || 0) >= 40 ? '#ffd76a' : '#e8b877';
  ctx.fillText('⚡ STORM', 484, 132);
  ctx.fillStyle = 'rgba(160,190,215,0.35)';
  ctx.fillRect(552, 94, 120, 8); ctx.fillRect(552, 108, 120, 8); ctx.fillRect(552, 124, 120, 8);
  ctx.fillStyle = p.fuel < 22 ? '#ff8a5c' : '#ffd76a';
  ctx.fillRect(552, 94, 120 * p.fuel / 100, 8);
  ctx.fillStyle = p.hull < 30 ? '#ff8a5c' : '#8fd0a0';
  ctx.fillRect(552, 108, 120 * p.hull / 100, 8);
  // Thunder bar with the strike threshold ticked at 40.
  ctx.fillStyle = (p.charge || 0) >= 40 ? '#ffcf4d' : '#c9a24d';
  ctx.fillRect(552, 124, 120 * (p.charge || 0) / 100, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(552 + 120 * 0.4 - 1, 122, 2, 12);
  ctx.fillStyle = '#fdf3d8'; ctx.font = '700 14px Georgia, serif';
  ctx.fillText('SCORE ' + p.score, 688, 112);

  // Objective banner: route name and the one thing to do next.
  plate(ctx, 390, 646, 500, 58);
  ctx.textAlign = 'center';
  ctx.font = '700 17px Georgia, serif'; ctx.fillStyle = '#ffd76a';
  ctx.fillText(state.routeTitle.toUpperCase(), 640, 670);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#eaf4fb';
  ctx.fillText(state.objective, 640, 692);

  if (p.messageTimer > 0 && p.message) {
    ctx.font = '700 30px Georgia, serif';
    ctx.fillStyle = 'rgba(16,42,58,0.55)';
    const w = ctx.measureText(p.message).width + 44;
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 150, w, 48, 12); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(p.message, 640, 183);
  }
  if (p.wringing && !(p.messageTimer > 0 && p.message)) {
    ctx.font = '700 22px Georgia, serif'; ctx.fillStyle = '#9fd8f0';
    ctx.fillText('WRINGING — RAIN FROM YOUR WINGS', 640, 232);
  } else if (p.stalling) {
    ctx.font = '700 24px Georgia, serif'; ctx.fillStyle = '#ff8a5c';
    ctx.fillText('STALL — DIVE OR FIND A CLOUD', 640, 232);
  } else if (p.inRain) {
    ctx.font = '700 20px Georgia, serif'; ctx.fillStyle = '#bfe0f4';
    ctx.fillText('☂ RAIN — WINGS DISSOLVING', 640, 232);
  } else if (p.inCloud) {
    ctx.font = '700 20px Georgia, serif'; ctx.fillStyle = '#ffffff';
    ctx.fillText('☁ IN THE BANK — WINGS GROWING', 640, 232);
  }
  if (p.fogTimer > 0) {
    const fog = ctx.createRadialGradient(640, 360, 120, 640, 360, 760);
    fog.addColorStop(0, 'rgba(226,236,238,0.25)');
    fog.addColorStop(1, 'rgba(226,236,238,0.88)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, 1280, 720);
  }
};
