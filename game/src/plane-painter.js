// The aircraft herself: a brass-and-canvas fuselage with no fixed wing at
// all. Each wing is a living cluster of cloud whose span, plumpness and
// dripping follow that side's wing mass, so the HUD and the aeroplane
// always tell the same story.
'use strict';

function cloudWing(ctx, rootX, rootY, dir, mass, t, seed, wringing, charge) {
  const span = 40 + mass * 1.95;               // a full wing reaches ~235px
  const plump = 17 + mass * 0.40;
  const puffs = 8;
  // Grey-blue belly first, offset low: the wing has an underside, so it
  // reads as a cloud with volume, not a white sausage.
  for (let i = puffs - 1; i >= 0; i--) {
    const f = i / (puffs - 1);
    const cx = rootX + dir * (12 + f * span);
    const cy = rootY - Math.sin(f * Math.PI * 0.66) * 34 + f * 22
      + Math.sin(t * 2.1 + seed + i) * 2.4;
    const r = plump * (1 - f * 0.46) * (0.88 + 0.24 * ((i * 41 % 10) / 10));
    // A thunder-charged wing's belly glows amber-grey, storm-lit.
    ctx.fillStyle = wringing ? 'rgba(104,138,180,0.95)'
      : charge > 55 ? 'rgba(196,170,140,0.92)' : 'rgba(168,196,222,0.85)';
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.42, r * 1.16, r * 0.72, dir * -0.12, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = puffs - 1; i >= 0; i--) {
    const f = i / (puffs - 1);
    const cx = rootX + dir * (12 + f * span);
    const cy = rootY - Math.sin(f * Math.PI * 0.66) * 34 + f * 22
      + Math.sin(t * 2.1 + seed + i) * 2.4;
    const r = plump * (1 - f * 0.46) * (0.88 + 0.24 * ((i * 41 % 10) / 10));
    const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.45, r * 0.12, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,0.99)');
    g.addColorStop(0.72, wringing ? 'rgba(226,238,250,0.97)' : 'rgba(246,251,255,0.97)');
    g.addColorStop(1, 'rgba(214,232,246,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.22, r * 0.86, dir * -0.12, 0, Math.PI * 2); ctx.fill();
  }
  // WRINGING: the whole wing rains at once — a dense blue curtain
  // falling from every puff, thick enough to read at thumbnail size.
  if (wringing) {
    // Deep-blue, dense and long: the curtain must read at thumbnail
    // size against green island and orange flame alike.
    ctx.lineCap = 'round';
    for (let i = 0; i < 78; i++) {
      const f = ((i * 53) % 100) / 100;
      const dx = rootX + dir * (14 + f * span * 0.98);
      const top = rootY + 16 - Math.sin(f * Math.PI * 0.66) * 26 + f * 20;
      const fall = (i * 97 + Math.floor(t * 700)) % 235;
      ctx.strokeStyle = 'rgba(44,128,220,' + (0.98 - fall / 300) + ')';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(dx, top + fall);
      ctx.lineTo(dx - 6, top + fall + 38);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  // Stored thunder crackles between the puffs, brighter as charge
  // climbs past the strike threshold — the gauge, worn on the wing.
  if (charge > 16) {
    const arcs = Math.round(charge / 14);
    ctx.lineCap = 'round';
    for (let i = 0; i < arcs; i++) {
      const f = ((i * 61 + Math.floor(t * 9) * 29) % 90) / 100;
      const ax = rootX + dir * (24 + f * span * 0.9);
      const ay = rootY - Math.sin(f * Math.PI * 0.66) * 30 + f * 18;
      ctx.strokeStyle = 'rgba(255,205,80,' + (0.45 + charge / 160) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + dir * 16, ay + 9);
      ctx.lineTo(ax + dir * 9, ay + 17);
      ctx.lineTo(ax + dir * 27, ay + 27);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  // A dissolving wing rains itself away in plain sight.
  if (mass < 55) {
    ctx.strokeStyle = 'rgba(190,224,248,0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const drops = Math.round((55 - mass) * 0.55);
    for (let i = 0; i < drops; i++) {
      const f = ((i * 67) % 100) / 100;
      const dx = rootX + dir * (30 + f * span * 0.9);
      const dy = rootY + 16 + ((i * 91 + Math.floor(t * 300)) % 64);
      ctx.moveTo(dx, dy); ctx.lineTo(dx - 2, dy + 11);
    }
    ctx.stroke();
  }
  // Wingtip vapour curls when the wing is fat and happy.
  if (mass > 78) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const tipX = rootX + dir * (14 + span), tipY = rootY - 26;
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo(tipX + dir * 34, tipY + 16, tipX + dir * 58, tipY + 44);
    ctx.stroke();
  }
}

CW.drawAircraft = function (ctx, p, t) {
  const cx = 640, cy = 478 + Math.sin(t * 1.8) * 4;
  ctx.save();
  ctx.translate(cx, cy);
  let roll = p.bank * 0.55;
  if (p.rollTimer > 0) roll += p.rollDir * (1 - p.rollTimer / 0.85) * Math.PI * 2;
  if (p.shakeTimer > 0) roll += Math.sin(t * 55) * 0.03;
  ctx.rotate(roll);
  ctx.translate(-cx, -cy);

  // Tail feathers first, behind everything.
  ctx.fillStyle = '#a63d2e';
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy + 62); ctx.lineTo(cx - 86, cy + 96); ctx.lineTo(cx - 78, cy + 112); ctx.lineTo(cx - 10, cy + 86);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 16, cy + 62); ctx.lineTo(cx + 86, cy + 96); ctx.lineTo(cx + 78, cy + 112); ctx.lineTo(cx + 10, cy + 86);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c2503c';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 40); ctx.lineTo(cx - 13, cy + 104); ctx.lineTo(cx + 13, cy + 104);
  ctx.closePath(); ctx.fill();

  // The wings themselves — the whole point of the aeroplane.
  cloudWing(ctx, cx - 24, cy + 6, -1, p.wingL, t, 1.3, p.wringing, p.charge || 0);
  cloudWing(ctx, cx + 24, cy + 6, 1, p.wingR, t, 4.1, p.wringing, p.charge || 0);

  // Fuselage: teardrop body, brass spine, canvas belly shading.
  const body = ctx.createLinearGradient(cx - 44, cy, cx + 44, cy);
  body.addColorStop(0, '#7c4a26');
  body.addColorStop(0.38, '#c98d4b');
  body.addColorStop(0.62, '#e8b877');
  body.addColorStop(1, '#8a5527');
  ctx.fillStyle = body;
  ctx.beginPath();
  // Chase view: narrow nose far ahead, broad tail nearest the camera.
  ctx.moveTo(cx, cy - 96);
  ctx.bezierCurveTo(cx + 30, cy - 80, cx + 44, cy - 24, cx + 42, cy + 34);
  ctx.bezierCurveTo(cx + 40, cy + 74, cx + 22, cy + 96, cx, cy + 98);
  ctx.bezierCurveTo(cx - 22, cy + 96, cx - 40, cy + 74, cx - 42, cy + 34);
  ctx.bezierCurveTo(cx - 44, cy - 24, cx - 30, cy - 80, cx, cy - 96);
  ctx.fill();
  ctx.strokeStyle = 'rgba(84,48,18,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  // Riveted spine stripe and post-office roundel.
  ctx.strokeStyle = 'rgba(255,231,190,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy - 86); ctx.lineTo(cx, cy + 88); ctx.stroke();
  ctx.fillStyle = '#fdf3d8';
  ctx.beginPath(); ctx.arc(cx, cy + 52, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e7196';
  ctx.beginPath(); ctx.arc(cx, cy + 52, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdf3d8';
  ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('✉', cx, cy + 57);

  // Cockpit glass with the pilot's scarf streaming.
  const glass = ctx.createRadialGradient(cx - 8, cy - 52, 4, cx, cy - 40, 34);
  glass.addColorStop(0, 'rgba(220,244,255,0.95)');
  glass.addColorStop(1, 'rgba(70,130,170,0.9)');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(cx, cy - 40, 25, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(cx, cy - 46, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4226';
  ctx.beginPath(); ctx.arc(cx, cy - 52, 11.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c2503c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 8, cy - 34);
  ctx.quadraticCurveTo(cx + 34, cy - 18 + Math.sin(t * 7) * 5, cx + 52, cy + 6 + Math.sin(t * 7 + 1) * 7);
  ctx.stroke();
  ctx.lineCap = 'butt';

  // Propeller blur and spinner at the nose.
  const blur = 0.16 + p.throttle * 0.3;
  ctx.fillStyle = 'rgba(60,44,30,' + blur + ')';
  ctx.beginPath(); ctx.ellipse(cx, cy - 100, 76, 11, Math.sin(t * 40) * 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a2f22';
  ctx.beginPath(); ctx.arc(cx, cy - 98, 9, 0, Math.PI * 2); ctx.fill();

  // Struts where wings would bolt on, if wings were the bolting kind.
  ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 20, cy + 22); ctx.lineTo(cx - 58, cy + 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 20, cy + 22); ctx.lineTo(cx + 58, cy + 2); ctx.stroke();

  ctx.restore();
};
