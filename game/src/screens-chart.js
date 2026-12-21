// Screens: the title-and-chart table where routes and skies are chosen,
// the pause card, and the debrief that ends a sortie well or wetly.
// The chart is the game's map: every island, bank, shaft and boss on it.
'use strict';

function chartPoint(x, z) {
  // World metres to chart pixels: north (big z) up.
  return { x: 120 + (x + 5200) * 0.052, y: 664 - (z + 1600) * 0.0395 };
}

CW.drawChart = function (ctx, state, t) {
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#7db8d8'); bg.addColorStop(1, '#2e7196');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  // Parchment chart panel.
  ctx.fillStyle = '#f3e5c3';
  ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(56, 120, 640, 556, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(138,106,59,0.35)'; ctx.lineWidth = 1;
  for (let gx = 96; gx < 690; gx += 52) { ctx.beginPath(); ctx.moveTo(gx, 132); ctx.lineTo(gx, 664); ctx.stroke(); }
  for (let gy = 160; gy < 670; gy += 46) { ctx.beginPath(); ctx.moveTo(68, gy); ctx.lineTo(684, gy); ctx.stroke(); }
  ctx.fillStyle = '#5d4520'; ctx.textAlign = 'left';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('THE WET ARCHIPELAGO — POST CHART', 84, 152);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('☁ banks grow · ☂ shafts charge', 84, 172);
  ctx.fillText('▲ fires · ⚡ beacons · ✦ bosses', 84, 190);

  for (const rain of CW.RAIN) {
    const at = chartPoint(rain.x, rain.z);
    ctx.fillStyle = 'rgba(90,120,150,0.45)';
    ctx.beginPath(); ctx.ellipse(at.x, at.y, rain.r * 0.052, rain.r * 0.046, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33566e'; ctx.font = '15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('☂', at.x, at.y + 5);
  }
  for (const cloud of CW.CLOUDS) {
    const at = chartPoint(cloud.x, cloud.z);
    CW.puffCluster(ctx, at.x, at.y, cloud.r * 0.05, cloud.x * 0.01, 0.9, 'rgba(255,255,255,A)');
  }
  for (const island of CW.ISLANDS) {
    const at = chartPoint(island.x, island.z);
    const r = island.r * 0.052;
    ctx.fillStyle = '#e6cf9a';
    ctx.beginPath(); ctx.ellipse(at.x, at.y, r, r * 0.82, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = island.hue;
    ctx.beginPath(); ctx.ellipse(at.x, at.y, r * 0.86, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c5f43';
    ctx.beginPath();
    ctx.moveTo(at.x - r * 0.4, at.y + r * 0.3); ctx.lineTo(at.x, at.y - r * 0.55); ctx.lineTo(at.x + r * 0.4, at.y + r * 0.3);
    ctx.closePath(); ctx.fill();
    if (island.runway !== null) {
      ctx.strokeStyle = '#3a4149'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(at.x - Math.sin(island.runway) * r * 0.7, at.y + Math.cos(island.runway) * r * 0.7);
      ctx.lineTo(at.x + Math.sin(island.runway) * r * 0.7, at.y - Math.cos(island.runway) * r * 0.7);
      ctx.stroke();
    }
    ctx.fillStyle = '#3d2f16'; ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(island.name, at.x, at.y + r + 15);
  }
  for (const fire of CW.FIRES) {
    const at = chartPoint(fire.x, fire.z);
    ctx.fillStyle = '#e6531d'; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('▲', at.x, at.y + 2);
    ctx.fillStyle = '#ffd76a'; ctx.font = '700 10px Georgia, serif';
    ctx.fillText('▲', at.x, at.y + 1);
  }
  for (const boss of CW.BOSSES) {
    const at = chartPoint(boss.x, boss.z);
    ctx.fillStyle = boss.colour; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('✦', at.x, at.y - 8);
  }
  for (const beacon of CW.BEACONS) {
    const at = chartPoint(beacon.x, beacon.z);
    ctx.fillStyle = '#8a5a10'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('⚡', at.x, at.y + 4);
  }
  // The little aeroplane that is you, wings and all, on the chart.
  const me = chartPoint(state.pilot.x, state.pilot.z);
  ctx.save(); ctx.translate(me.x, me.y); ctx.rotate(state.pilot.heading);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(-13, 0, 13, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(13, 0, 13, 6, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a63d2e';
  ctx.beginPath(); ctx.ellipse(0, 0, 5, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Title block and route list on the right.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText('CLOUDWING', 736, 96);
  ctx.font = 'italic 21px Georgia, serif'; ctx.fillStyle = '#fdf3d8';
  ctx.fillText('Grow cloud wings in the banks, then', 740, 128);
  ctx.fillText('wring them into rain over burning villages.', 740, 154);
  ctx.font = '700 16px Georgia, serif'; ctx.fillStyle = '#ffd76a';
  ctx.fillText('POST ROUTES  (↑↓ choose · ENTER fly)', 740, 192);
  CW.ROUTES.forEach((route, i) => {
    const y = 212 + i * 21.5;
    const chosen = i === state.routeIndex;
    if (chosen) {
      ctx.fillStyle = 'rgba(16,42,58,0.72)';
      ctx.beginPath(); ctx.roundRect(730, y - 17, 500, 24, 7); ctx.fill();
    }
    ctx.font = (chosen ? '700 ' : '') + '15px Georgia, serif';
    ctx.fillStyle = state.doneRoutes.has(i) ? '#9fd8a8' : (chosen ? '#ffffff' : 'rgba(234,244,251,0.88)');
    ctx.fillText((state.doneRoutes.has(i) ? '✓ ' : '· ') + (i + 1) + '. ' + route.title, 744, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(253,243,216,0.85)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(route.kind.toUpperCase(), 1216, y);
    ctx.textAlign = 'left';
  });
  const sky = CW.SKIES[state.skyIndex];
  ctx.font = '700 17px Georgia, serif'; ctx.fillStyle = '#ffd76a';
  ctx.fillText('SKY: ' + sky.name + ' — ' + sky.note + '   (←→ change)', 740, 556);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#eaf4fb';
  const c = CW.COUNTS;
  const lines = [
    'W/S throttle · ←→/A,D bank · ↑↓ climb & dive',
    'F WRING rain · G STRIKE thunder · Q/E roll · Z/X shed',
    'Mouse steers too. M chart · P pause · R restart',
    c.routes + ' routes · ' + c.islands + ' islands · ' + c.fires + ' fires · ' +
      c.beacons + ' dark beacons · ' + c.bosses + ' bosses',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 740, 584 + i * 23));
  if (Math.sin(t * 2.4) > -0.2) {
    ctx.font = '700 19px Georgia, serif'; ctx.fillStyle = '#ffffff';
    ctx.fillText('ENTER — TAKE OFF WITH BORROWED WINGS', 740, 706);
  }
};

CW.drawDebrief = function (ctx, state) {
  ctx.fillStyle = 'rgba(10,28,42,0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#f3e5c3';
  ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(340, 150, 600, 420, 16); ctx.fill(); ctx.stroke();
  const p = state.pilot;
  ctx.textAlign = 'center'; ctx.fillStyle = '#3d2f16';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText(state.debriefTitle, 640, 224);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText(state.debriefLine, 640, 262);
  ctx.font = '18px Georgia, serif';
  const rows = [
    ['Route', CW.ROUTES[state.routeIndex].title],
    ['Score', String(p.score)],
    ['Rings threaded', String(p.ringsThreaded)],
    ['Fires doused', String(p.firesDoused)],
    ['Steam ridden', Math.round(p.steamRidden || 0) + ' s'],
    ['Beacons relit', String(p.beaconsLit || 0) + ' of ' + CW.BEACONS.length],
    ['Wings remaining', Math.round(p.wingL) + ' / ' + Math.round(p.wingR)],
    ['Fuel · Hull', Math.round(p.fuel) + ' · ' + Math.round(p.hull)],
    ['Routes delivered', state.doneRoutes.size + ' of ' + CW.ROUTES.length],
  ];
  rows.forEach(([k, v], i) => {
    ctx.textAlign = 'left'; ctx.fillText(k, 440, 294 + i * 27);
    ctx.textAlign = 'right'; ctx.font = '700 18px Georgia, serif';
    ctx.fillText(v, 840, 294 + i * 27);
    ctx.font = '18px Georgia, serif';
  });
  ctx.textAlign = 'center'; ctx.font = '700 18px Georgia, serif'; ctx.fillStyle = '#7a5410';
  ctx.fillText('ENTER chart · R fly it again', 640, 550);
};

CW.drawPause = function (ctx) {
  ctx.fillStyle = 'rgba(10,28,42,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('HOLDING PATTERN', 640, 330);
  ctx.font = '19px Georgia, serif'; ctx.fillStyle = '#fdf3d8';
  ctx.fillText('P resume · M chart · the clouds wait for no one, except now', 640, 372);
};
