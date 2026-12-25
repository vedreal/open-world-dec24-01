// missions-quests.js — the eight-mission story of the Sunken Crown, in order.
// Each mission names its objective marker, its task text for the HUD, and its reward.

export const MISSIONS = [
  { id: 'elder', title: 'The Elder\'s Warning', task: 'Speak with Elder Mira in Old Town',
    target: [2480, 1980], reward: 20, hint: 'Follow the golden route dots.' },
  { id: 'lanterns', title: 'Five Loose Lanterns', task: 'Gather the 5 sun lanterns in Lantern Market',
    target: [2650, 2950], reward: 40, hint: 'Lanterns glow gold between the stalls.' },
  { id: 'cart', title: 'The Ember Cart Run', task: 'Drive an ember cart to Ember Harbour dock',
    target: [760, 3180], reward: 50, hint: 'Press E beside a cart. The south bridge is fastest.' },
  { id: 'sprites', title: 'Mist over Mistfen', task: 'Defeat 4 mist sprites in Mistfen',
    target: [4380, 3180], reward: 60, hint: 'Click or press F to swing. Space dashes.' },
  { id: 'crystal', title: 'The Crystal Heart', task: 'Take the crystal heart from the Great Crystal',
    target: [4450, 790], reward: 70, hint: 'Sprite guards watch the quarry. Bring a potion (Q).' },
  { id: 'braziers', title: 'Light the Braziers', task: 'Light the 3 braziers of the Sun Temple',
    target: [4620, 2240], reward: 80, hint: 'Walk to each brazier and press E.' },
  { id: 'warden', title: 'The Umbra Warden', task: 'Defeat the Umbra Warden at the Sun Temple',
    target: [4620, 2130], reward: 150, hint: 'Dash through its slam, strike while it recovers.' },
  { id: 'dawn', title: 'Dawn over the Vale', task: 'Return to the Clock Tower and ring in the dawn',
    target: [2550, 1760], reward: 200, hint: 'The whole vale is watching. Ride home.' },
];

export function currentMission(state) {
  return MISSIONS[Math.min(state.mission, MISSIONS.length - 1)];
}

// The marker tracks the nearest remaining objective, not just the district.
export function missionTarget(state) {
  const m = currentMission(state);
  const nearest = items => {
    let best = null, bestD = 1e18;
    for (const it of items) {
      const d = Math.hypot(it.x - state.player.x, it.y - state.player.y);
      if (d < bestD) { bestD = d; best = it; }
    }
    return best ? [best.x, best.y] : m.target;
  };
  if (m.id === 'lanterns' && state.lanternItems) return nearest(state.lanternItems.filter(l => !l.taken));
  if (m.id === 'braziers' && state.brazierItems) return nearest(state.brazierItems.filter(b => !b.lit));
  return m.target;
}

export function missionProgressText(state) {
  const m = currentMission(state);
  if (m.id === 'lanterns') return `${state.lanterns} / 5 lanterns`;
  if (m.id === 'sprites') return `${state.spritesDown} / 4 sprites`;
  if (m.id === 'braziers') return `${state.braziers} / 3 braziers lit`;
  if (m.id === 'warden') return state.bossHp > 0 ? `Warden ${Math.ceil(state.bossHp)} HP` : 'Warden fallen';
  return '';
}

export function advanceMission(state, say) {
  const done = currentMission(state);
  state.coins += done.reward;
  state.xp += 30;
  say(`Quest complete: ${done.title}  (+${done.reward} coins)`);
  state.mission += 1;
  if (state.mission >= MISSIONS.length) { state.won = true; return null; }
  const next = currentMission(state);
  say(`New quest: ${next.title}`);
  return next;
}
