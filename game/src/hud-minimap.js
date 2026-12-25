// hud-minimap.js — everything the player reads: health/stamina bars, quest panel,
// compass, dotted route to the objective, the corner minimap and the full world
// map (M), drawn from the same world data as the terrain so map matches world.

import { WORLD, DISTRICTS, LANDMARKS, ROADS, RIVER, LAKE } from './world-data.js';
import { currentMission, missionProgressText, missionTarget } from './missions-quests.js';

export const VIEW = { w: 1280, h: 720 };

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(22,18,36,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,.55)'; ctx.lineWidth = 2; ctx.stroke();
}

function bar(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = 'rgba(10,8,20,.8)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 17, 8); ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0.01) { ctx.beginPath(); ctx.roundRect(x + 2, y + 2, (w - 4) * Math.min(1, frac), 13, 6); ctx.fill(); }
  ctx.fillStyle = '#fff3da'; ctx.font = 'bold 12.5px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(label, x + 9, y + 13.5);
}

export function drawRouteDots(ctx, from, to, time) {
  const dist = Math.hypot(to[0] - from.x, to[1] - from.y);
  const steps = Math.min(46, Math.max(4, (dist / 95) | 0));
  for (let i = 1; i <= steps; i++) {
    const t = i / (steps + 1);
    const bend = Math.sin(t * Math.PI) * Math.min(190, dist * 0.14);
    const px = from.x + (to[0] - from.x) * t;
    const py = from.y + (to[1] - from.y) * t - bend * 0.35;
    const pulse = 8 + Math.sin(time * 4 - i * 0.7) * 2.2;
    ctx.fillStyle = 'rgba(255,210,62,.97)';
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(px, py, pulse, 0, 7); ctx.fill(); ctx.stroke();
  }
  // objective beacon
  const bob = Math.sin(time * 3) * 7;
  ctx.strokeStyle = 'rgba(255,210,62,.85)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(to[0], to[1], 44 + Math.sin(time * 3) * 6, 17, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.moveTo(to[0], to[1] - 118 + bob); ctx.lineTo(to[0] + 19, to[1] - 82 + bob);
  ctx.lineTo(to[0] - 19, to[1] - 82 + bob); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,10,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
}

export function drawHud(ctx, state, time) {
  const p = state.player;
  // vitals panel, top-left
  panel(ctx, 18, 16, 318, 118);
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(`Wren of the Vale  ·  Lv ${state.level}`, 36, 46);
  bar(ctx, 36, 58, 282, p.hp / p.maxHp, '#e85d5d', `Health ${Math.ceil(p.hp)} / ${p.maxHp}`);
  bar(ctx, 36, 82, 282, p.stamina / 100, '#7fc46b', state.driving ? 'Driving the ember cart' : 'Stamina (Shift sprint)');
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 16px Georgia';
  ctx.fillText(`Coins ${state.coins}   Potions ${state.potions} [Q]   Relics ${state.relics}/5`, 36, 124);

  // quest panel, top-centre
  const m = currentMission(state);
  const progress = missionProgressText(state);
  panel(ctx, 392, 16, 496, progress ? 104 : 84);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 15px Georgia';
  ctx.fillText(`QUEST ${Math.min(state.mission + 1, 8)} / 8 — ${m.title.toUpperCase()}`, 640, 42);
  ctx.fillStyle = '#fff6e3'; ctx.font = 'bold 21px Georgia';
  ctx.fillText(m.task, 640, 70);
  if (progress) {
    ctx.fillStyle = '#aee6a0'; ctx.font = 'bold 17px Georgia';
    ctx.fillText(progress, 640, 96);
  }

  // clock and district, top-right under minimap handled in drawMinimap
  const hh = Math.floor(state.minutes / 60) % 24, mm = Math.floor(state.minutes % 60);
  panel(ctx, 1058, 192, 204, 52);
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`${state.districtName}`, 1160, 216);
  ctx.font = '15px Georgia'; ctx.fillStyle = '#cfc4e8';
  ctx.fillText(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}  ·  M = map`, 1160, 237);

  // controls strip, bottom-left
  panel(ctx, 18, 652, 560, 52, 0.66);
  ctx.fillStyle = '#e8ddc4'; ctx.font = '15.5px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('WASD move · Shift sprint · Space dash · E talk / cart · Click/F sword · Wheel zoom', 34, 685);

  // distance to objective, bottom-centre
  const tgt = missionTarget(state);
  const dist = Math.round(Math.hypot(tgt[0] - p.x, tgt[1] - p.y) / 10);
  panel(ctx, 560, 652, 220, 52, 0.66);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`Objective ${dist} m`, 670, 685);

  if (state.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, state.bannerT);
    ctx.fillStyle = 'rgba(22,18,36,.72)';
    ctx.beginPath(); ctx.roundRect(415, 134, 450, 48, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,120,.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 23px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(state.banner, 640, 166);
    ctx.globalAlpha = 1;
  }
  if (state.toastT > 0) {
    ctx.globalAlpha = Math.min(1, state.toastT);
    panel(ctx, 340, 560, 600, 54, 0.85);
    ctx.fillStyle = '#fff6e3'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(state.toast, 640, 595);
    ctx.globalAlpha = 1;
  }
  if (state.dialogue) {
    panel(ctx, 350, 548, 580, 84, 0.9);
    ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'left';
    ctx.fillText(state.dialogue.name, 378, 576);
    ctx.fillStyle = '#fff6e3'; ctx.font = '17.5px Georgia';
    wrapText(ctx, state.dialogue.text, 378, 600, 524, 22);
  }
  if (state.bossActive && state.bossHp > 0) {
    panel(ctx, 390, 128, 500, 46, 0.85);
    ctx.fillStyle = '#ffb3a0'; ctx.font = 'bold 16px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('THE UMBRA WARDEN', 640, 149);
    bar(ctx, 410, 156, 460, state.bossHp / 220, '#b552c9', '');
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  ctx.fillText(line, x, yy);
}

function drawWorldOnMap(ctx, ox, oy, scale, state, labels) {
  ctx.save(); ctx.translate(ox, oy); ctx.scale(scale, scale);
  ctx.fillStyle = '#5d7d4a'; ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.ground; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#3d7d99';
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#3d7d99'; ctx.lineWidth = 185; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); RIVER.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  ctx.strokeStyle = '#c9ab77'; ctx.lineWidth = 52;
  for (const road of ROADS) {
    ctx.beginPath(); road.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  }
  // route to objective
  const m = currentMission(state);
  const tgt = missionTarget(state);
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 26; ctx.setLineDash([70, 55]);
  ctx.beginPath(); ctx.moveTo(state.player.x, state.player.y); ctx.lineTo(tgt[0], tgt[1]); ctx.stroke();
  ctx.setLineDash([]);
  for (const l of LANDMARKS) {
    ctx.fillStyle = '#fff3da'; ctx.strokeStyle = '#5d422a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(l.x, l.y, 42, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8c4a2f'; ctx.beginPath(); ctx.arc(l.x, l.y, 18, 0, 7); ctx.fill();
  }
  // objective star
  ctx.fillStyle = '#ffd23e'; ctx.strokeStyle = '#7a5200'; ctx.lineWidth = 7;
  star(ctx, tgt[0], tgt[1], 78, 34); ctx.fill(); ctx.stroke();
  // player arrow
  ctx.save(); ctx.translate(state.player.x, state.player.y); ctx.rotate(state.player.angle || 0);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#20303a'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(74, 0); ctx.lineTo(-46, -40); ctx.lineTo(-24, 0); ctx.lineTo(-46, 40); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
  if (labels) {
    ctx.textAlign = 'center';
    for (const d of DISTRICTS) {
      const lx = ox + d.x * scale, ly = oy + (d.y - d.r * 0.55) * scale;
      ctx.font = 'bold 21px Georgia';
      const w = ctx.measureText(d.name).width + 20;
      ctx.fillStyle = 'rgba(22,18,36,.78)';
      ctx.beginPath(); ctx.roundRect(lx - w / 2, ly - 17, w, 30, 9); ctx.fill();
      ctx.fillStyle = '#ffe9bd'; ctx.fillText(d.name, lx, ly + 5);
    }
    ctx.font = 'bold 14px Georgia'; ctx.fillStyle = '#fff6e3';
    for (const l of LANDMARKS) ctx.fillText(l.name, ox + l.x * scale, oy + (l.y + 105) * scale);
  }
}

function star(ctx, x, y, r1, r2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? r2 : r1, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}

export function drawMinimap(ctx, state) {
  const x = 1058, y = 16, w = 204, h = Math.round(w * WORLD.height / WORLD.width);
  panel(ctx, x - 6, y - 6, w + 12, h + 12, 0.85);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  drawWorldOnMap(ctx, x, y, w / WORLD.width, state, false);
  ctx.restore();
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('LANTERN VALE', x + 8, y + 20);
}

export function drawFullMap(ctx, state, time) {
  ctx.fillStyle = 'rgba(16,12,28,.96)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 110, 30, 1060, 660, 0.97);
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('Map of Lantern Vale', 640, 80);
  const scale = 740 / WORLD.width;
  const ox = 180, oy = 98;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(ox, oy, WORLD.width * scale, WORLD.height * scale, 12); ctx.clip();
  drawWorldOnMap(ctx, ox, oy, scale, state, true);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,205,120,.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(ox, oy, WORLD.width * scale, WORLD.height * scale, 12); ctx.stroke();
  // legend
  ctx.textAlign = 'left'; ctx.font = 'bold 17px Georgia';
  const lx = 1108;
  ctx.fillStyle = '#ffd23e'; ctx.fillText('★ objective', lx - 24, 170);
  ctx.fillStyle = '#ffffff'; ctx.fillText('➤ you', lx - 24, 202);
  ctx.fillStyle = '#ffe9bd'; ctx.fillText('● landmark', lx - 24, 234);
  ctx.fillStyle = '#c9ab77'; ctx.fillText('— road', lx - 24, 266);
  ctx.fillStyle = '#7fc4dd'; ctx.fillText('— river', lx - 24, 298);
  const m = currentMission(state);
  ctx.fillStyle = '#fff6e3'; ctx.font = '16px Georgia';
  wrapText(ctx, `Quest: ${m.task}. ${m.hint}`, lx - 24, 350, 64 + 40, 22);
  ctx.textAlign = 'center'; ctx.fillStyle = '#cfc4e8'; ctx.font = 'bold 17px Georgia';
  ctx.fillText('Press M to close the map', 640, 664);
}

export function drawTitleScreen(ctx, state, time, hasSaveGame) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#2a2145'); g.addColorStop(0.55, '#57406b'); g.addColorStop(1, '#c96f3f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // distant vale silhouette: hills, clock tower, temple, windmill
  ctx.fillStyle = '#3a2f57';
  ctx.beginPath(); ctx.moveTo(0, 560);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 520 - Math.sin(x * 0.008) * 70 - Math.cos(x * 0.003) * 40);
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241d3d'; ctx.fillRect(0, 610, 1280, 110);
  ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(640, 468, 54, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,138,.35)'; ctx.beginPath(); ctx.arc(640, 468, 92, 0, 7); ctx.fill();
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = `rgba(255,244,214,${0.35 + 0.6 * Math.abs(Math.sin(time + i * 2.7))})`;
    ctx.fillRect((i * 173) % 1280, (i * 97) % 330, 2.6, 2.6);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 30px Georgia';
  ctx.fillText('✦  AN OPEN WORLD ADVENTURE  ✦', 640, 118);
  ctx.fillStyle = '#fff6e3'; ctx.font = 'bold 96px Georgia';
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  ctx.fillText('Lantern Vale', 640, 222);
  ctx.font = 'italic bold 40px Georgia'; ctx.fillStyle = '#ffd98a';
  ctx.fillText('The Sunken Crown', 640, 278);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#f2e7d2'; ctx.font = '21px Georgia';
  ctx.fillText('Seven districts. One river, two bridges. A crown that sank, and a dawn to bring back.', 640, 330);
  panel(ctx, 440, 372, 400, hasSaveGame ? 150 : 96, 0.88);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 27px Georgia';
  ctx.fillText('▶  Click or press Enter to play', 640, 420);
  if (hasSaveGame) {
    ctx.fillStyle = '#aee6a0'; ctx.font = 'bold 20px Georgia';
    ctx.fillText('Saved vale found — you will continue your quest', 640, 458);
    ctx.fillStyle = '#cfc4e8'; ctx.font = '16px Georgia';
    ctx.fillText('Press R on this screen for a fresh start', 640, 488);
  }
  ctx.fillStyle = '#e8ddc4'; ctx.font = '17px Georgia';
  ctx.fillText('WASD move · Shift sprint · Space dash · E talk / drive cart · Click sword · M map · Q potion', 640, 586);
  ctx.fillText('Cross the vale on foot or by ember cart. Finish all 8 quests to ring in the dawn.', 640, 616);
}

export function drawEndingScreen(ctx, state, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#7fb8d8'); g.addColorStop(0.5, '#f2c98a'); g.addColorStop(1, '#e88a5a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#fff3c9'; ctx.beginPath(); ctx.arc(640, 430, 86, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,243,201,.4)'; ctx.beginPath(); ctx.arc(640, 430, 140, 0, 7); ctx.fill();
  ctx.fillStyle = '#4d6b45';
  ctx.beginPath(); ctx.moveTo(0, 600);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 570 - Math.sin(x * 0.007 + 2) * 46);
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3a2f1d'; ctx.font = 'bold 74px Georgia';
  ctx.fillText('Dawn over Lantern Vale', 640, 170);
  ctx.font = '24px Georgia'; ctx.fillStyle = '#5d422a';
  ctx.fillText('The braziers burn, the Warden is gone, and the Sunken Crown glitters in the river light.', 640, 222);
  panel(ctx, 415, 268, 450, 168, 0.9);
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 23px Georgia';
  ctx.fillText(`Quests complete  8 / 8`, 640, 312);
  ctx.fillText(`Coins ${state.coins} · Relics ${state.relics} / 5 · Level ${state.level}`, 640, 350);
  ctx.fillText(`Vale time ${Math.floor(state.minutes / 60)}h ${Math.floor(state.minutes % 60)}m`, 640, 388);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 21px Georgia';
  ctx.fillText('Thank you for playing. Press Enter to keep exploring.', 640, 472);
}
