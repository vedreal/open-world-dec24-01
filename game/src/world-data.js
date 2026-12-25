// world-data.js — the whole of Lantern Vale as data: districts, landmarks, roads, river,
// buildings, trees, NPCs, enemies, carts and collectibles. The minimap and the full map
// are drawn from this same data, so the map always matches the world you walk.

export const WORLD = { width: 5200, height: 3800, name: 'Lantern Vale' };

export const DISTRICTS = [
  { id: 'oldtown', name: 'Old Town', x: 2550, y: 1850, r: 620, ground: '#8a7a5c', banner: 'Old Town — the clock still ticks' },
  { id: 'market', name: 'Lantern Market', x: 2650, y: 2950, r: 560, ground: '#97795a', banner: 'Lantern Market — trade never sleeps' },
  { id: 'harbour', name: 'Ember Harbour', x: 750, y: 3050, r: 600, ground: '#7d7466', banner: 'Ember Harbour — salt, tar and gulls' },
  { id: 'pinewood', name: 'Pinewood Hills', x: 850, y: 850, r: 680, ground: '#4d6b45', banner: 'Pinewood Hills — mind the mist' },
  { id: 'quarry', name: 'Crystal Quarry', x: 4350, y: 800, r: 620, ground: '#6d6478', banner: 'Crystal Quarry — the hill hums' },
  { id: 'temple', name: 'Sun Temple', x: 4500, y: 2100, r: 600, ground: '#a08b5e', banner: 'Sun Temple — where the crown sank' },
  { id: 'mistfen', name: 'Mistfen', x: 4250, y: 3200, r: 580, ground: '#54655a', banner: 'Mistfen — sprites nest in the reeds' },
];

export const LANDMARKS = [
  { id: 'clocktower', name: 'Clock Tower', kind: 'clocktower', x: 2550, y: 1620, tall: 210 },
  { id: 'lighthouse', name: 'Ember Lighthouse', kind: 'lighthouse', x: 430, y: 3350, tall: 230 },
  { id: 'windmill', name: 'Pinewood Windmill', kind: 'windmill', x: 1050, y: 620, tall: 190 },
  { id: 'temple', name: 'Sun Temple', kind: 'temple', x: 4620, y: 1980, tall: 200 },
  { id: 'crystal', name: 'Great Crystal', kind: 'crystal', x: 4450, y: 700, tall: 170 },
  { id: 'fountain', name: 'Market Fountain', kind: 'fountain', x: 2650, y: 2950, tall: 60 },
  { id: 'ruin', name: 'Drowned Ruin', kind: 'ruin', x: 4400, y: 3300, tall: 110 },
  { id: 'gate', name: 'Vale Gate', kind: 'gate', x: 2550, y: 3350, tall: 120 },
];

// Roads join every district; the river forces you over one of two bridges.
export const ROADS = [
  [[2550, 1850], [2650, 2400], [2650, 2950], [2550, 3350]],
  [[2650, 2950], [2000, 2980], [1400, 3000], [750, 3050]],
  [[2550, 1850], [2000, 1880], [1400, 1750], [850, 1200], [850, 850]],
  [[2550, 1850], [3200, 1650], [3850, 1200], [4350, 800]],
  [[2550, 1850], [3400, 1950], [4050, 2050], [4500, 2100]],
  [[2650, 2950], [3400, 3050], [3950, 3150], [4250, 3200]],
  [[4500, 2100], [4400, 2700], [4250, 3200]],
  [[4350, 800], [4500, 1450], [4500, 2100]],
];

export const RIVER = [[1750, -60], [1680, 500], [1820, 1100], [1720, 1700], [1860, 2300], [1760, 2900], [1880, 3450], [1800, 3900]];
export const BRIDGES = [{ x: 1760, y: 1870 }, { x: 1820, y: 2960 }];
export const LAKE = { x: 1150, y: 2450, rx: 430, ry: 300 };

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const ROOFS = ['#b5523c', '#c96f3f', '#8c4a56', '#a65a3a', '#7d5a8c', '#4f7d7a', '#c98a3d'];
const WALLS = ['#e8d9b8', '#dfc9a3', '#e5cfc0', '#d9e2c8', '#f0e3c8', '#e3d3e8'];

export function generateBuildings() {
  const rnd = seededRandom(20261224);
  const out = [];
  const clusters = [
    { cx: 2550, cy: 1900, n: 34, spread: 520 }, { cx: 2650, cy: 2950, n: 20, spread: 450 },
    { cx: 800, cy: 3000, n: 22, spread: 450 }, { cx: 850, cy: 900, n: 12, spread: 420 },
    { cx: 4250, cy: 900, n: 10, spread: 380 }, { cx: 4200, cy: 3150, n: 8, spread: 360 },
  ];
  for (const c of clusters) {
    for (let i = 0; i < c.n; i++) {
      const a = rnd() * Math.PI * 2, d = 130 + rnd() * c.spread;
      const x = c.cx + Math.cos(a) * d, y = c.cy + Math.sin(a) * d * 0.78;
      if (out.some(b => Math.hypot(b.x - x, b.y - y) < 138)) continue;
      if (LANDMARKS.some(l => Math.hypot(l.x - x, l.y - y) < 300)) continue;
      if ([[2550,1900],[2650,2950],[4620,2180],[820,3080]].some(([px,py]) => Math.hypot(px-x,py-y) < 330)) continue;
      if (ROADS.some(road => road.some(([rx,ry]) => Math.hypot(rx-x,ry-y) < 150))) continue;
      if (isWater(x, y)) continue;
      out.push({
        x, y, w: 72 + rnd() * 48, d: 58 + rnd() * 36, h: 44 + rnd() * 66,
        roof: ROOFS[(rnd() * ROOFS.length) | 0], wall: WALLS[(rnd() * WALLS.length) | 0],
        lit: 0.35 + rnd() * 0.6, seed: rnd() * 1000,
      });
    }
  }
  return out;
}

export function generateTrees() {
  const rnd = seededRandom(777001);
  const out = [];
  for (let i = 0; i < 520; i++) {
    const x = 120 + rnd() * (WORLD.width - 240), y = 120 + rnd() * (WORLD.height - 240);
    const pine = Math.hypot(x - 850, y - 850) < 900 || rnd() < 0.3;
    if (DISTRICTS.some(d => Math.hypot(d.x - x, d.y - y) < 300) && rnd() < 0.75) continue;
    if (Math.abs(x - riverXAt(y)) < 150) continue;
    if (isWater(x, y)) continue;
    if (y > 3300 && x < 1600) continue;
    out.push({ x, y, s: 0.8 + rnd() * 0.9, pine, hue: rnd() });
  }
  return out;
}

export function riverXAt(y) {
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [x1, y1] = RIVER[i], [x2, y2] = RIVER[i + 1];
    if (y >= y1 && y <= y2) return x1 + (x2 - x1) * ((y - y1) / (y2 - y1));
  }
  return 1800;
}

export function isWater(x, y) {
  if (Math.abs(x - riverXAt(y)) < 96 && !BRIDGES.some(b => Math.hypot(b.x - x, b.y - y) < 150)) return true;
  const dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  return dx * dx + dy * dy < 1;
}

export const NPC_DEFS = [
  { name: 'Elder Mira', x: 2480, y: 1980, color: '#7d5a8c', home: [2480, 1980],
    lines: ['The Sunken Crown sleeps under the Sun Temple, child.', 'Light the braziers and the vale will remember dawn.'] },
  { name: 'Bram the Smith', x: 2720, y: 2050, color: '#8c4a2f', home: [2720, 2050],
    lines: ['A sharp blade and a full belly. That is my whole philosophy.', 'Mist sprites hate lantern light. And swords. Mostly swords.'] },
  { name: 'Sella', x: 2580, y: 2820, color: '#c96f3f', home: [2580, 2820],
    lines: ['Five sun lanterns blew loose in the market last night!', 'Bring them back and I will bake you a sky-berry pie.'] },
  { name: 'Captain Rho', x: 820, y: 3150, color: '#33566b', home: [820, 3150],
    lines: ['The ember cart rolls faster than any horse I own.', 'Press E by a cart and the whole vale is an hour wide.'] },
  { name: 'Wren', x: 950, y: 980, color: '#4f7d4a', home: [950, 980],
    lines: ['I hid three relics in the pines. Or was it four?', 'The windmill sees everything. Ask it nicely.'] },
  { name: 'Odo', x: 4300, y: 980, color: '#5a6b8c', home: [4300, 980],
    lines: ['The Great Crystal hums when the crown stirs.', 'Take the crystal heart, but watch the sprite guards.'] },
  { name: 'Fen', x: 4150, y: 3080, color: '#54655a', home: [4150, 3080],
    lines: ['Sprites nest in the reeds east of here.', 'Dash through them with Space, then strike.'] },
];

export const CART_DEFS = [
  { x: 2780, y: 3020, angle: -0.4 }, { x: 900, y: 2980, angle: 0.2 },
  { x: 2420, y: 2120, angle: 1.2 }, { x: 4080, y: 1980, angle: 3.0 },
];

export const LANTERN_SPOTS = [[2380, 2780], [2920, 2830], [2500, 3180], [2860, 3140], [2650, 2720]];
export const BRAZIER_SPOTS = [[4380, 2220], [4620, 2280], [4860, 2220]];
export const RELIC_SPOTS = [[620, 620], [1250, 1150], [3650, 650], [4800, 3050], [3300, 3450]];
export const SPRITE_SPOTS = [
  [4350, 3120], [4480, 3260], [4180, 3350], [4550, 3080], [4300, 900], [4550, 760],
  [1400, 1500], [2050, 2350], [3600, 1750], [3100, 2600],
];
export const BOSS_SPOT = { x: 4620, y: 2130 };
export const CRYSTAL_HEART = { x: 4450, y: 790 };
