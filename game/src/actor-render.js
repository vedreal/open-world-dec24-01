// actor-render.js — the people and creatures of Lantern Vale: the hero with her
// lantern and sword, named townsfolk, mist sprites, the Umbra Warden boss,
// ember carts you can drive, and the glowing things worth collecting.

export function drawShadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(25,22,38,.32)';
  ctx.beginPath(); ctx.ellipse(x + 4, y + 4, rx, rx * 0.36, 0, 0, 7); ctx.fill();
}

export function drawHero(ctx, p, time) {
  const bob = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 4 : Math.sin(time * 2) * 1.2;
  const swing = p.swingT > 0 ? (0.22 - p.swingT) / 0.22 : 0;
  drawShadow(ctx, p.x, p.y, 22);
  // cloak
  ctx.fillStyle = '#2f6b6b';
  ctx.beginPath();
  ctx.moveTo(p.x - 17, p.y - 6 - bob); ctx.quadraticCurveTo(p.x - 22, p.y - 46 - bob, p.x, p.y - 58 - bob);
  ctx.quadraticCurveTo(p.x + 22, p.y - 46 - bob, p.x + 17, p.y - 6 - bob);
  ctx.quadraticCurveTo(p.x, p.y + 2, p.x - 17, p.y - 6 - bob); ctx.fill();
  ctx.fillStyle = '#3d8585';
  ctx.beginPath(); ctx.ellipse(p.x, p.y - 40 - bob, 13, 19, 0, 0, 7); ctx.fill();
  // belt and scarf
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(p.x - 13, p.y - 26 - bob, 26, 6);
  ctx.fillStyle = '#e8b84b'; ctx.fillRect(p.x - 12, p.y - 56 - bob, 24, 7);
  // head and hair
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(p.x, p.y - 66 - bob, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b3a24';
  ctx.beginPath(); ctx.arc(p.x, p.y - 71 - bob, 13.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(p.x - 14, p.y - 72 - bob, 6, 24); ctx.fillRect(p.x + 8, p.y - 72 - bob, 6, 24);
  ctx.fillStyle = '#33304a';
  const look = p.facing;
  ctx.beginPath(); ctx.arc(p.x - 4.5 + look * 2, p.y - 65 - bob, 1.9, 0, 7); ctx.arc(p.x + 4.5 + look * 2, p.y - 65 - bob, 1.9, 0, 7); ctx.fill();
  // lantern in left hand, warm glow
  const lx = p.x - 24, ly = p.y - 30 - bob + Math.sin(time * 3) * 2;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
  glow.addColorStop(0, 'rgba(255,214,120,.75)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 66, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3a28'; ctx.fillRect(lx - 7, ly - 10, 14, 18);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(lx - 4.5, ly - 7, 9, 12);
  // sword in right hand; arcs when swinging
  const baseA = p.facing >= 0 ? -0.5 : Math.PI + 0.5;
  const a = swing > 0 ? baseA + (p.facing >= 0 ? 1 : -1) * (swing * 2.4 - 1.1) : baseA + Math.sin(time * 2) * 0.06;
  const hx = p.x + 18, hy = p.y - 34 - bob;
  if (swing > 0) {
    ctx.strokeStyle = 'rgba(220,240,255,.65)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(p.x, p.y - 36 - bob, 52, a - 0.9, a + 0.25, p.facing < 0); ctx.stroke();
  }
  ctx.strokeStyle = '#dfe8f2'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * 42, hy + Math.sin(a) * 42); ctx.stroke();
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(hx - Math.cos(a) * 8, hy - Math.sin(a) * 8); ctx.lineTo(hx, hy); ctx.stroke();
  if (p.hurtT > 0) {
    ctx.strokeStyle = 'rgba(255,90,80,.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y - 38 - bob, 30, 0, 7); ctx.stroke();
  }
}

export function drawNpc(ctx, n, time) {
  const bob = n.moving ? Math.abs(Math.sin(n.walkPhase)) * 3 : Math.sin(time * 1.8 + n.x) * 1;
  drawShadow(ctx, n.x, n.y, 18);
  ctx.fillStyle = n.color;
  ctx.beginPath();
  ctx.moveTo(n.x - 15, n.y - 4 - bob); ctx.quadraticCurveTo(n.x - 18, n.y - 42 - bob, n.x, n.y - 52 - bob);
  ctx.quadraticCurveTo(n.x + 18, n.y - 42 - bob, n.x + 15, n.y - 4 - bob);
  ctx.quadraticCurveTo(n.x, n.y + 2, n.x - 15, n.y - 4 - bob); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(n.x, n.y - 60 - bob, 11.5, 0, 7); ctx.fill();
  ctx.fillStyle = n.hat || '#5d422a';
  ctx.beginPath(); ctx.ellipse(n.x, n.y - 68 - bob, 16, 5.5, 0, 0, 7); ctx.fill();
  ctx.fillRect(n.x - 9, n.y - 80 - bob, 18, 13);
  ctx.fillStyle = '#33304a';
  ctx.beginPath(); ctx.arc(n.x - 4, n.y - 59 - bob, 1.7, 0, 7); ctx.arc(n.x + 4, n.y - 59 - bob, 1.7, 0, 7); ctx.fill();
  // name plate
  ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
  const w = ctx.measureText(n.name).width + 16;
  ctx.fillStyle = 'rgba(24,20,38,.72)';
  ctx.beginPath(); ctx.roundRect(n.x - w / 2, n.y - 108 - bob, w, 21, 9); ctx.fill();
  ctx.fillStyle = '#ffe9bd'; ctx.fillText(n.name, n.x, n.y - 93 - bob);
  if (n.questMark) {
    ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 30px Georgia';
    ctx.fillText('!', n.x, n.y - 116 - bob + Math.sin(time * 4) * 3);
  }
}

export function drawMistSprite(ctx, e, time) {
  const hover = Math.sin(time * 3 + e.seed) * 6;
  drawShadow(ctx, e.x, e.y + 16, 20);
  const flash = e.hurtT > 0;
  ctx.fillStyle = flash ? '#ffffff' : 'rgba(74,64,110,.92)';
  ctx.beginPath();
  ctx.arc(e.x, e.y - 34 + hover, 24, Math.PI, 0);
  for (let i = 0; i < 4; i++) {
    const wx = e.x - 24 + i * 16;
    ctx.quadraticCurveTo(wx + 8, e.y - 4 + hover + Math.sin(time * 6 + i + e.seed) * 5, wx + 16, e.y - 14 + hover);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = flash ? '#c94f4f' : '#ffd23e';
  ctx.beginPath(); ctx.arc(e.x - 8, e.y - 38 + hover, 3.6, 0, 7); ctx.arc(e.x + 8, e.y - 38 + hover, 3.6, 0, 7); ctx.fill();
  ctx.strokeStyle = flash ? '#c94f4f' : '#2c2648'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(e.x, e.y - 24 + hover, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  // little horns
  ctx.fillStyle = flash ? '#fff' : '#5a4d8c';
  ctx.beginPath(); ctx.moveTo(e.x - 18, e.y - 50 + hover); ctx.lineTo(e.x - 26, e.y - 70 + hover); ctx.lineTo(e.x - 8, e.y - 56 + hover); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(e.x + 18, e.y - 50 + hover); ctx.lineTo(e.x + 26, e.y - 70 + hover); ctx.lineTo(e.x + 8, e.y - 56 + hover); ctx.closePath(); ctx.fill();
  if (e.hp < e.maxHp) {
    ctx.fillStyle = 'rgba(20,16,32,.75)'; ctx.fillRect(e.x - 24, e.y - 88 + hover, 48, 7);
    ctx.fillStyle = '#e85d5d'; ctx.fillRect(e.x - 23, e.y - 87 + hover, 46 * Math.max(0, e.hp / e.maxHp), 5);
  }
}

export function drawUmbraWarden(ctx, b, time) {
  const hover = Math.sin(time * 1.6) * 8;
  drawShadow(ctx, b.x, b.y + 30, 56);
  const flash = b.hurtT > 0;
  ctx.fillStyle = flash ? '#e8e2f5' : 'rgba(40,32,68,.96)';
  ctx.beginPath();
  ctx.arc(b.x, b.y - 92 + hover, 62, Math.PI, 0);
  for (let i = 0; i < 6; i++) {
    const wx = b.x - 62 + i * 25;
    ctx.quadraticCurveTo(wx + 12, b.y - 6 + hover + Math.sin(time * 4 + i) * 8, wx + 25, b.y - 30 + hover);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(b.x - 20, b.y - 104 + hover, 7, 0, 7); ctx.arc(b.x + 20, b.y - 104 + hover, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#1c1730';
  ctx.beginPath(); ctx.arc(b.x - 20, b.y - 104 + hover, 3, 0, 7); ctx.arc(b.x + 20, b.y - 104 + hover, 3, 0, 7); ctx.fill();
  // crown of shadow spikes
  ctx.fillStyle = flash ? '#fff' : '#241d44';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(b.x + i * 24 - 10, b.y - 142 + hover);
    ctx.lineTo(b.x + i * 24, b.y - 196 - (2 - Math.abs(i)) * 16 + hover);
    ctx.lineTo(b.x + i * 24 + 10, b.y - 142 + hover); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#9fd8e8';
  ctx.beginPath(); ctx.arc(b.x, b.y - 72 + hover, 13 + Math.sin(time * 3) * 2, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(160,225,245,.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(b.x, b.y - 72 + hover, 22, 0, 7); ctx.stroke();
  if (b.slamT > 0) {
    ctx.strokeStyle = 'rgba(255,120,90,.8)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(b.x, b.y + 24, 130 * (1 - b.slamT), 44 * (1 - b.slamT), 0, 0, 7); ctx.stroke();
  }
}

export function drawEmberCart(ctx, c, time, occupied) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle);
  ctx.fillStyle = 'rgba(25,22,38,.34)';
  ctx.beginPath(); ctx.ellipse(6, 16, 62, 24, 0, 0, 7); ctx.fill();
  // bed and rails
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(-54, -26, 108, 52);
  ctx.fillStyle = '#a8743f'; ctx.fillRect(-54, -26, 108, 10); ctx.fillRect(-54, 16, 108, 10);
  ctx.fillStyle = '#6b4525';
  for (let i = 0; i < 5; i++) ctx.fillRect(-50 + i * 24, -26, 5, 52);
  // cargo: ember lanterns
  for (const [dx, dy] of [[-34, -8], [-12, 8], [10, -10], [30, 6]]) {
    const glow = ctx.createRadialGradient(dx, dy, 1, dx, dy, 30);
    glow.addColorStop(0, 'rgba(255,190,90,.9)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(dx, dy, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a3a28'; ctx.fillRect(dx - 6, dy - 8, 12, 15);
    ctx.fillStyle = '#ffcf7a'; ctx.fillRect(dx - 3.5, dy - 5, 7, 9);
  }
  // striped canopy over the front bench, cargo lanterns behind
  ctx.strokeStyle = '#5d422a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(18, -24); ctx.lineTo(18, -58); ctx.moveTo(52, -24); ctx.lineTo(52, -58); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#f2ead8' : '#c96f3f';
    ctx.beginPath();
    ctx.moveTo(12 + i * 12, -56);
    ctx.quadraticCurveTo(18 + i * 12, -76, 24 + i * 12, -56);
    ctx.lineTo(24 + i * 12, -48); ctx.lineTo(12 + i * 12, -48);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#6b4525'; ctx.fillRect(16, -30, 38, 12);
  // wheels
  for (const [dx, dy] of [[-38, 30], [38, 30], [-38, -30], [38, -30]]) {
    ctx.fillStyle = '#4a3320'; ctx.beginPath(); ctx.arc(dx, dy, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(dx, dy, 9, 0, 7); ctx.stroke();
    const a = c.wheel + dx;
    ctx.beginPath(); ctx.moveTo(dx - Math.cos(a) * 12, dy - Math.sin(a) * 12);
    ctx.lineTo(dx + Math.cos(a) * 12, dy + Math.sin(a) * 12); ctx.stroke();
  }
  ctx.restore();
  if (!occupied) {
    ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(24,20,38,.72)';
    ctx.beginPath(); ctx.roundRect(c.x - 52, c.y - 122, 104, 22, 10); ctx.fill();
    ctx.fillStyle = '#ffe9bd'; ctx.fillText('Ember Cart [E]', c.x, c.y - 107);
  }
}

export function drawSunLantern(ctx, x, y, time, taken) {
  if (taken) return;
  const bob = Math.sin(time * 2.6 + x * 0.05) * 5;
  const glow = ctx.createRadialGradient(x, y - 26 + bob, 2, x, y - 26 + bob, 58);
  glow.addColorStop(0, 'rgba(255,220,130,.95)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 26 + bob, 58, 0, 7); ctx.fill();
  drawShadow(ctx, x, y, 14);
  ctx.fillStyle = '#4a3a28'; ctx.fillRect(x - 11, y - 44 + bob, 22, 30);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 7, y - 39 + bob, 14, 20);
  ctx.fillStyle = '#c96f3f';
  ctx.beginPath(); ctx.moveTo(x - 14, y - 44 + bob); ctx.lineTo(x, y - 58 + bob); ctx.lineTo(x + 14, y - 44 + bob); ctx.closePath(); ctx.fill();
}

export function drawBrazier(ctx, x, y, lit, time) {
  drawShadow(ctx, x, y, 26);
  ctx.fillStyle = '#5a5248';
  ctx.beginPath(); ctx.moveTo(x - 26, y - 34); ctx.lineTo(x + 26, y - 34); ctx.lineTo(x + 13, y); ctx.lineTo(x - 13, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a7062'; ctx.beginPath(); ctx.ellipse(x, y - 34, 28, 9, 0, 0, 7); ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(x, y - 62, 2, x, y - 62, 84);
    glow.addColorStop(0, 'rgba(255,200,100,.9)'); glow.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 62, 84, 0, 7); ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#e86a2f', '#f29a3d', '#ffd23e'][i];
      const h = 44 - i * 11 + Math.sin(time * 7 + i * 2 + x) * 6;
      ctx.beginPath();
      ctx.moveTo(x - 15 + i * 5, y - 36);
      ctx.quadraticCurveTo(x - 4 + i * 3, y - 36 - h * 0.6, x + Math.sin(time * 5 + i) * 4, y - 36 - h);
      ctx.quadraticCurveTo(x + 8 - i * 3, y - 36 - h * 0.6, x + 15 - i * 5, y - 36);
      ctx.closePath(); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#3a342c'; ctx.beginPath(); ctx.ellipse(x, y - 36, 20, 6, 0, 0, 7); ctx.fill();
    ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9bd';
    ctx.fillText('Brazier [E]', x, y - 58);
  }
}

export function drawRelic(ctx, x, y, time, taken) {
  if (taken) return;
  const bob = Math.sin(time * 2 + x) * 4;
  const glow = ctx.createRadialGradient(x, y - 22 + bob, 1, x, y - 22 + bob, 44);
  glow.addColorStop(0, 'rgba(170,240,255,.9)'); glow.addColorStop(1, 'rgba(170,240,255,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 22 + bob, 44, 0, 7); ctx.fill();
  ctx.fillStyle = '#9fd8e8';
  ctx.beginPath(); ctx.moveTo(x, y - 44 + bob); ctx.lineTo(x + 13, y - 22 + bob);
  ctx.lineTo(x, y - 2 + bob); ctx.lineTo(x - 13, y - 22 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  ctx.beginPath(); ctx.moveTo(x, y - 44 + bob); ctx.lineTo(x + 6, y - 22 + bob); ctx.lineTo(x, y - 2 + bob); ctx.closePath(); ctx.fill();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
