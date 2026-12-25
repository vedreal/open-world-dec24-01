// save-progress.js — autosave to localStorage so the vale remembers you.
// No cookies, no network: progress lives only in this browser.

const SAVE_KEY = 'lantern-vale-save-v1';

export function saveProgress(state) {
  try {
    const data = {
      x: state.player.x, y: state.player.y, hp: state.player.hp, coins: state.coins,
      xp: state.xp, level: state.level, potions: state.potions, mission: state.mission,
      lanterns: state.lanterns, spritesDown: state.spritesDown, braziers: state.braziers,
      relics: state.relics, won: state.won, minutes: state.minutes,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) { /* storage unavailable: play on without saving */ }
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

export function clearProgress() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nothing to clear */ }
}

export function hasSave() { return loadProgress() !== null; }
