// terrain-render.js — pre-renders the vale's ground once (grass, fields, district
// earth, river, lake, roads, bridges, docks) and draws the pseudo-3D buildings,
// trees and tall landmarks that pull you across the horizon.

import { WORLD, DISTRICTS, LANDMARKS, ROADS, RIVER, BRIDGES, LAKE, seededRandom } from './world-data.js';

const SCALE = 0.5;
let ground = null;

export function buildGroundCanvas() {
  ground = document.createElement('canvas');
  ground.width = WORLD.width * SCALE; ground.height = WORLD.height * SCALE;
  const g = ground.getContext('2d');
  g.scale(SCALE, SCALE);
  const rnd = seededRandom(424242);
  const grad = g.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  grad.addColorStop(0, '#5d7d4a'); grad.addColorStop(0.5, '#6d8a52'); grad.addColorStop(1, '#57744e');
  g.fillStyle = grad; g.fillRect(0, 0, WORLD.width, WORLD.height);
  // meadow patches and crop fields
  for (let i = 0; i < 900; i++) {
    g.fillStyle = ['rgba(100,133,80,.4)', 'rgba(113,145,90,.4)', 'rgba(89,122,72,.4)', 'rgba(125,154,94,.36)'][(rnd() * 4) | 0];
    g.beginPath(); g.ellipse(rnd() * WORLD.width, rnd() * WORLD.height, 34 + rnd() * 110, 20 + rnd() * 64, rnd() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) {
    const x = 300 + rnd() * 4600, y = 300 + rnd() * 3200, w = 180 + rnd() * 260, h = 120 + rnd() * 180;
    if (DISTRICTS.some(d => Math.hypot(d.x - (x + w / 2), d.y - (y + h / 2)) < 680)) continue;
    g.fillStyle = ['#b39b58', '#a8a05a', '#96784e'][(rnd() * 3) | 0];
    g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(90,70,40,.35)'; g.lineWidth = 3;
    for (let r = 12; r < h; r += 18) { g.beginPath(); g.moveTo(x, y + r); g.lineTo(x + w, y + r); g.stroke(); }
  }
  // district earth
  for (const d of DISTRICTS) {
    const rg = g.createRadialGradient(d.x, d.y, 60, d.x, d.y, d.r);
    rg.addColorStop(0, d.ground); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill();
    for (let i = 0; i < 130; i++) {
      const a = rnd() * 7, dist = rnd() * d.r * 0.85;
      g.fillStyle = 'rgba(60,48,34,.10)';
      g.beginPath(); g.ellipse(d.x + Math.cos(a) * dist, d.y + Math.sin(a) * dist, 14 + rnd() * 30, 8 + rnd() * 16, rnd() * 3, 0, 7); g.fill();
    }
  }
  // lake and river
  const water = (path, width) => {
    g.strokeStyle = '#2e5f74'; g.lineWidth = width + 26; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); path.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.strokeStyle = '#3d7d99'; g.lineWidth = width;
    g.beginPath(); path.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.strokeStyle = 'rgba(190,230,240,.5)'; g.lineWidth = 5;
    g.beginPath(); path.forEach((p, i) => i ? g.lineTo(p[0] - 30, p[1]) : g.moveTo(p[0] - 30, p[1])); g.stroke();
  };
  g.fillStyle = '#2e5f74'; g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx + 22, LAKE.ry + 22, 0, 0, 7); g.fill();
  g.fillStyle = '#3d7d99'; g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(190,230,240,.35)';
  for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(LAKE.x + (rnd() - 0.5) * 700, LAKE.y + (rnd() - 0.5) * 440, 26 + rnd() * 50, 5, 0, 0, 7); g.fill(); }
  water(RIVER, 185);
  // harbour sea edge
  const sea = g.createLinearGradient(0, 3320, 0, WORLD.height);
  sea.addColorStop(0, '#4d94b5'); sea.addColorStop(1, '#2e5f74');
  g.fillStyle = '#c9b183'; g.fillRect(0, 3300, 1550, 34);
  g.fillStyle = sea; g.fillRect(0, 3334, 1550, 466);
  g.fillStyle = 'rgba(220,245,250,.5)';
  for (let i = 0; i < 46; i++) { g.beginPath(); g.ellipse(rnd() * 1500, 3360 + rnd() * 400, 30 + rnd() * 60, 5, 0, 0, 7); g.fill(); }
  // roads
  for (const road of ROADS) {
    g.strokeStyle = '#8a7350'; g.lineWidth = 58; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); road.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.strokeStyle = '#b39a6e'; g.lineWidth = 44;
    g.beginPath(); road.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.strokeStyle = 'rgba(255,240,200,.55)'; g.lineWidth = 4; g.setLineDash([26, 30]);
    g.beginPath(); road.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.setLineDash([]);
  }
  // bridges and docks
  for (const b of BRIDGES) {
    g.fillStyle = '#7a5a3a'; g.fillRect(b.x - 175, b.y - 42, 350, 84);
    g.fillStyle = '#96754c';
    for (let i = 0; i < 12; i++) g.fillRect(b.x - 168 + i * 29, b.y - 38, 22, 76);
    g.fillStyle = '#5d422a'; g.fillRect(b.x - 175, b.y - 48, 350, 10); g.fillRect(b.x - 175, b.y + 38, 350, 10);
  }
  g.fillStyle = '#7a5a3a';
  g.fillRect(520, 3260, 620, 46); g.fillRect(620, 3306, 44, 190); g.fillRect(980, 3306, 44, 190);
  g.fillStyle = '#96754c';
  for (let i = 0; i < 20; i++) g.fillRect(528 + i * 31, 3264, 24, 38);
  // plaza rings
  for (const [x, y, r] of [[2550, 1900, 240], [2650, 2950, 230], [4620, 2180, 300]]) {
    g.strokeStyle = 'rgba(240,220,180,.18)'; g.lineWidth = 7;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(120,95,60,.45)'; g.lineWidth = 4;
    g.beginPath(); g.arc(x, y, r * 0.66, 0, 7); g.stroke();
  }
  // mountain rim
  for (let i = 0; i < 90; i++) {
    const edge = i % 4;
    const x = edge === 0 ? rnd() * WORLD.width : edge === 1 ? rnd() * WORLD.width : edge === 2 ? rnd() * 200 : WORLD.width - rnd() * 200;
    const y = edge === 0 ? rnd() * 200 : edge === 1 ? WORLD.height - rnd() * 200 : rnd() * WORLD.height;
    if (y > 3250 && x < 1650) continue; // keep the harbour sea open
    const s = 62 + rnd() * 92;
    g.fillStyle = '#6b6f7d';
    g.beginPath(); g.moveTo(x - s, y + s * 0.6); g.lineTo(x, y - s); g.lineTo(x + s, y + s * 0.6); g.closePath(); g.fill();
    g.fillStyle = '#eef2f5';
    g.beginPath(); g.moveTo(x - s * 0.28, y - s * 0.55); g.lineTo(x, y - s); g.lineTo(x + s * 0.28, y - s * 0.55); g.lineTo(x, y - s * 0.4); g.closePath(); g.fill();
  }
  return ground;
}

export function drawGround(ctx, cam) {
  if (!ground) buildGroundCanvas();
  const x0 = Math.max(0, cam.x - cam.vw / 2), y0 = Math.max(0, cam.y - cam.vh / 2);
  const x1 = Math.min(WORLD.width, cam.x + cam.vw / 2), y1 = Math.min(WORLD.height, cam.y + cam.vh / 2);
  ctx.drawImage(ground, x0 * SCALE, y0 * SCALE, (x1 - x0) * SCALE, (y1 - y0) * SCALE, x0, y0, x1 - x0, y1 - y0);
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), gg = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
  return `rgb(${r | 0},${gg | 0},${b | 0})`;
}

export function drawBuilding(ctx, b, time) {
  const { x, y, w, d, h } = b;
  ctx.fillStyle = 'rgba(30,25,40,.28)';
  ctx.beginPath(); ctx.ellipse(x + 14, y + 10, w * 0.62, d * 0.4, 0, 0, 7); ctx.fill();
  // front wall, side wall, roof — a little extruded house
  ctx.fillStyle = b.wall; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = shade(b.wall, 0.78);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - h); ctx.lineTo(x + w / 2 + d * 0.34, y - h - d * 0.3);
  ctx.lineTo(x + w / 2 + d * 0.34, y - d * 0.3); ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = b.roof;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 9, y - h); ctx.lineTo(x, y - h - d * 0.62);
  ctx.lineTo(x + w / 2 + 9, y - h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(b.roof, 0.8);
  ctx.beginPath(); ctx.moveTo(x, y - h - d * 0.62); ctx.lineTo(x + w / 2 + d * 0.34 + 9, y - h - d * 0.3);
  ctx.lineTo(x + w / 2 + 9, y - h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,30,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - h - d * 0.62); ctx.lineTo(x + d * 0.34, y - h - d * 0.92); ctx.stroke();
  ctx.fillStyle = '#8d6a55'; ctx.fillRect(x + w * 0.24, y - h - d * 0.52, 13, 30);
  ctx.fillStyle = 'rgba(240,240,245,.5)';
  ctx.beginPath(); ctx.arc(x + w * 0.24 + 7 + Math.sin(time + b.seed) * 3, y - h - d * 0.52 - 12, 7, 0, 7); ctx.fill();
  // door and lit windows
  ctx.fillStyle = '#5d422a'; ctx.fillRect(x - 11, y - 38, 22, 38);
  const rnd = seededRandom(b.seed | 0);
  const cols = Math.max(2, (w / 34) | 0), rows = Math.max(1, (h / 44) | 0);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const wx = x - w / 2 + 14 + i * ((w - 28) / Math.max(1, cols - 1 || 1));
    const wy = y - h + 16 + j * 42;
    const flicker = 0.82 + 0.18 * Math.sin(time * 2.2 + b.seed + i * 3 + j * 7);
    ctx.fillStyle = rnd() < b.lit ? `rgba(255,196,92,${flicker})` : 'rgba(52,64,86,.85)';
    ctx.fillRect(wx - 7, wy, 14, 19);
    ctx.strokeStyle = 'rgba(70,50,35,.7)'; ctx.lineWidth = 1.5; ctx.strokeRect(wx - 7, wy, 14, 19);
  }
}

export function drawTree(ctx, t, time) {
  const sway = Math.sin(time * 0.9 + t.x * 0.01) * 2.4;
  ctx.fillStyle = 'rgba(30,40,30,.3)';
  ctx.beginPath(); ctx.ellipse(t.x + 8, t.y + 6, 26 * t.s, 11 * t.s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5d422a'; ctx.fillRect(t.x - 4 * t.s, t.y - 26 * t.s, 8 * t.s, 28 * t.s);
  if (t.pine) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#2f5d3a', '#386b42', '#427a4a'][i];
      const wdt = (46 - i * 11) * t.s, top = t.y - (52 + i * 30) * t.s;
      ctx.beginPath(); ctx.moveTo(t.x - wdt / 2 + sway * i * 0.4, top + 40 * t.s);
      ctx.lineTo(t.x + sway * (i + 1) * 0.5, top); ctx.lineTo(t.x + wdt / 2 + sway * i * 0.4, top + 40 * t.s);
      ctx.closePath(); ctx.fill();
    }
  } else {
    const cols = t.hue < 0.25 ? ['#c96f3f', '#d98a4a', '#b5523c'] : ['#4d7d42', '#5d8f4c', '#6da356'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.arc(t.x + sway + (i - 1) * 12 * t.s, t.y - (42 + (i % 2) * 13) * t.s, (21 - i * 2.5) * t.s, 0, 7); ctx.fill();
    }
  }
}

export function drawLandmark(ctx, l, time) {
  const { x, y } = l;
  ctx.fillStyle = 'rgba(30,25,40,.3)';
  ctx.beginPath(); ctx.ellipse(x + 16, y + 12, 84, 30, 0, 0, 7); ctx.fill();
  if (l.kind === 'clocktower') {
    ctx.fillStyle = '#e8d9b8'; ctx.fillRect(x - 42, y - 210, 84, 210);
    ctx.fillStyle = '#d9c49c'; ctx.fillRect(x + 42, y - 210, 26, 210);
    ctx.fillStyle = '#8c4a56';
    ctx.beginPath(); ctx.moveTo(x - 56, y - 210); ctx.lineTo(x, y - 292); ctx.lineTo(x + 56, y - 210); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6dd'; ctx.beginPath(); ctx.arc(x, y - 168, 31, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5d422a'; ctx.lineWidth = 4; ctx.stroke();
    const a = time * 0.12;
    ctx.strokeStyle = '#33304a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y - 168); ctx.lineTo(x + Math.sin(a) * 20, y - 168 - Math.cos(a) * 20); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 168); ctx.lineTo(x + Math.sin(a * 6) * 26, y - 168 - Math.cos(a * 6) * 26); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 13, y - 52, 26, 52);
    ctx.fillStyle = '#c96f3f'; ctx.beginPath(); ctx.moveTo(x, y - 292); ctx.lineTo(x + 40, y - 280 + Math.sin(time * 3) * 3); ctx.lineTo(x, y - 268); ctx.closePath(); ctx.fill();
  } else if (l.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f2ead8' : '#b5523c'; ctx.fillRect(x - 34 + i * 2, y - 46 - i * 38, 68 - i * 4, 38); }
    ctx.fillStyle = '#33304a'; ctx.fillRect(x - 26, y - 262, 52, 30);
    const glow = ctx.createRadialGradient(x, y - 247, 4, x, y - 247, 90);
    glow.addColorStop(0, 'rgba(255,230,150,.95)'); glow.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 247, 90, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,180,.30)';
    const ba = Math.sin(time * 0.5) * 0.7;
    ctx.beginPath(); ctx.moveTo(x, y - 247); ctx.lineTo(x + Math.cos(ba) * 430, y - 247 + Math.sin(ba) * 430 - 60);
    ctx.lineTo(x + Math.cos(ba) * 430, y - 247 + Math.sin(ba) * 430 + 60); ctx.closePath(); ctx.fill();
  } else if (l.kind === 'windmill') {
    ctx.fillStyle = '#e5cfc0';
    ctx.beginPath(); ctx.moveTo(x - 46, y); ctx.lineTo(x - 26, y - 170); ctx.lineTo(x + 26, y - 170); ctx.lineTo(x + 46, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7d5a8c';
    ctx.beginPath(); ctx.moveTo(x - 36, y - 170); ctx.lineTo(x, y - 216); ctx.lineTo(x + 36, y - 170); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(x, y - 150); ctx.rotate(time * 0.45);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#f0e3c8'; ctx.fillRect(-7, -118, 26, 112);
      ctx.strokeStyle = '#8a7350'; ctx.lineWidth = 3; ctx.strokeRect(-7, -118, 26, 112);
    }
    ctx.restore();
    ctx.fillStyle = '#5d422a'; ctx.beginPath(); ctx.arc(x, y - 150, 11, 0, 7); ctx.fill();
  } else if (l.kind === 'temple') {
    const steps = [[300, 46], [240, 92], [180, 138], [120, 184]];
    steps.forEach(([w, h], i) => {
      ctx.fillStyle = ['#bfa87c', '#c9b183', '#d6bf92', '#e3cfa2'][i];
      ctx.fillRect(x - w / 2, y - h, w, 46);
      ctx.fillStyle = 'rgba(90,70,40,.35)'; ctx.fillRect(x - w / 2, y - h, w, 6);
    });
    ctx.fillStyle = '#8c4a2f'; ctx.fillRect(x - 34, y - 268, 68, 86);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(x, y - 292, 30 + Math.sin(time * 2) * 2, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,90,.7)'; ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + time * 0.15;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 40, y - 292 + Math.sin(a) * 40);
      ctx.lineTo(x + Math.cos(a) * 58, y - 292 + Math.sin(a) * 58); ctx.stroke();
    }
    for (const dx of [-150, -100, 100, 150]) {
      ctx.fillStyle = '#e3cfa2'; ctx.fillRect(x + dx - 11, y - 120, 22, 120);
      ctx.fillStyle = '#b5523c'; ctx.fillRect(x + dx - 15, y - 134, 30, 14);
    }
  } else if (l.kind === 'crystal') {
    const shards = [[0, 190, 44, '#9fd8e8'], [-56, 120, 30, '#7fb8d8'], [58, 138, 34, '#b8e8f2'], [-24, 84, 22, '#c8f0f8']];
    for (const [dx, h, w, col] of shards) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(x + dx - w / 2, y); ctx.lineTo(x + dx, y - h); ctx.lineTo(x + dx + w / 2, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.moveTo(x + dx - w / 6, y); ctx.lineTo(x + dx, y - h); ctx.lineTo(x + dx + w / 5, y); ctx.closePath(); ctx.fill();
    }
    const glow = ctx.createRadialGradient(x, y - 90, 6, x, y - 90, 150);
    glow.addColorStop(0, 'rgba(160,225,245,.5)'); glow.addColorStop(1, 'rgba(160,225,245,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 90, 150, 0, 7); ctx.fill();
  } else if (l.kind === 'fountain') {
    ctx.fillStyle = '#9aa5b5'; ctx.beginPath(); ctx.ellipse(x, y, 86, 40, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4d94b5'; ctx.beginPath(); ctx.ellipse(x, y - 6, 72, 31, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b8c2d2'; ctx.fillRect(x - 9, y - 74, 18, 70);
    ctx.strokeStyle = 'rgba(200,238,250,.85)'; ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(x, y - 76);
      ctx.quadraticCurveTo(x + Math.cos(a) * 44, y - 108, x + Math.cos(a) * 62, y - 12 + Math.sin(time * 4 + i) * 3); ctx.stroke();
    }
  } else if (l.kind === 'ruin') {
    ctx.fillStyle = '#8d97a3';
    for (const [dx, h] of [[-90, 96], [-30, 140], [40, 74], [96, 118]]) {
      ctx.fillRect(x + dx - 15, y - h, 30, h);
      ctx.fillRect(x + dx - 21, y - h - 12, 42, 12);
    }
    ctx.fillRect(x - 112, y - 156, 224, 16);
    ctx.fillStyle = 'rgba(84,120,90,.8)';
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(x - 90 + i * 26, y - 8, 13, 0, 7); ctx.fill(); }
  } else if (l.kind === 'gate') {
    ctx.fillStyle = '#c9b183'; ctx.fillRect(x - 110, y - 130, 34, 130); ctx.fillRect(x + 76, y - 130, 34, 130);
    ctx.fillStyle = '#b5523c'; ctx.fillRect(x - 126, y - 156, 252, 30);
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 24px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('LANTERN VALE', x, y - 134);
  }
}

export function drawMarketStall(ctx, s, time) {
  ctx.fillStyle = 'rgba(30,25,40,.28)';
  ctx.beginPath(); ctx.ellipse(s.x + 8, s.y + 8, 52, 20, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a6a45'; ctx.fillRect(s.x - 46, s.y - 34, 92, 36);
  const cols = ['#c94f4f', '#e8b84b', '#4f8c6b', '#7d5a8c', '#4f7d9c'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = cols[(i + s.seed) % 5];
    ctx.beginPath(); ctx.arc(s.x - 32 + i * 16, s.y - 40, 9, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f2ead8' : s.awning;
    const flap = Math.sin(time * 2 + i + s.seed) * 1.6;
    ctx.beginPath();
    ctx.moveTo(s.x - 60 + i * 20, s.y - 62 + flap);
    ctx.lineTo(s.x - 50 + i * 20, s.y - 94);
    ctx.lineTo(s.x - 30 + i * 20, s.y - 94);
    ctx.lineTo(s.x - 40 + i * 20, s.y - 62 + flap);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(90,60,35,.55)'; ctx.fillRect(s.x - 60, s.y - 64, 120, 4);
  ctx.strokeStyle = '#5d422a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(s.x - 52, s.y - 64); ctx.lineTo(s.x - 52, s.y); ctx.moveTo(s.x + 52, s.y - 64); ctx.lineTo(s.x + 52, s.y); ctx.stroke();
}

export function drawBoat(ctx, b, time) {
  const bob = Math.sin(time * 1.4 + b.seed) * 3;
  ctx.save(); ctx.translate(b.x, b.y + bob); ctx.rotate(b.angle);
  ctx.fillStyle = 'rgba(20,40,55,.35)';
  ctx.beginPath(); ctx.ellipse(4, 12, 74, 20, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a4a30';
  ctx.beginPath(); ctx.moveTo(-72, 0); ctx.lineTo(72, 0); ctx.lineTo(48, 26); ctx.lineTo(-48, 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96754c'; ctx.fillRect(-60, -6, 120, 8);
  ctx.strokeStyle = '#5d422a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -104); ctx.stroke();
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.moveTo(3, -100); ctx.lineTo(3, -14); ctx.lineTo(52, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath(); ctx.moveTo(-3, -96); ctx.lineTo(-3, -20); ctx.lineTo(-38, -20); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export const MARKET_STALLS = [
  [2400, 2860], [2520, 3060], [2820, 3060], [2900, 2880], [2380, 3020], [2780, 2740], [2480, 2740], [2920, 3020],
].map(([x, y], i) => ({ x, y, seed: i, awning: ['#c94f4f', '#4f8c6b', '#e8b84b', '#7d5a8c'][i % 4] }));

export const BOATS = [
  { x: 650, y: 3420, angle: 0.15, seed: 1 }, { x: 1010, y: 3440, angle: -0.1, seed: 4 },
  { x: 1150, y: 2520, angle: 0.5, seed: 7 }, { x: 380, y: 3220, angle: 1.2, seed: 9 },
];

export function visibleLandmarks(cam) {
  return LANDMARKS.filter(l => Math.abs(l.x - cam.x) < cam.vw / 2 + 360 && Math.abs(l.y - cam.y) < cam.vh / 2 + 420);
}
