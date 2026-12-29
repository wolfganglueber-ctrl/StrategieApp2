// Speicherstand im Browser (localStorage), robust gegen gesperrten Speicher.
const PREFIX = 'hexkrone.';

function get(key, fallback) {
  try {
    const v = localStorage.getItem(PREFIX + key);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}
function set(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false; // Speicher nicht verfügbar oder voll
  }
}
function del(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignorieren */
  }
}

export const store = {
  progress: () => get('progress', { stars: {} }),
  // Burgverteidigung: beste erreichte Welle je Schwierigkeit
  defenseBest: () => get('defenseBest', {}),
  setDefenseBest(diff, wave) {
    const b = get('defenseBest', {});
    if ((b[diff] || 0) < wave) { b[diff] = wave; set('defenseBest', b); }
  },
  // Bosskampf: schnellster Sieg (Runden) je Schwierigkeit
  bossBest: () => get('bossBest', {}),
  setBossBest(diff, turns) {
    const b = get('bossBest', {});
    if (!b[diff] || b[diff] > turns) { b[diff] = turns; set('bossBest', b); }
  },
  setStars(levelId, stars) {
    const p = store.progress();
    p.stars[levelId] = Math.max(p.stars[levelId] || 0, stars);
    set('progress', p);
  },
  settings: () => Object.assign({ speed: 1, sound: true, soundStyle: 'classic', ambience: 0.6, vibrate: true, confirmEnd: true, unlockAll: false, fog: false }, get('settings', {})),
  saveSettings: (s) => set('settings', s),
  lastSetup: () => get('setup', null),
  saveSetup: (s) => set('setup', s),
  savedGame: () => get('save', null),
  saveGame: (g) => set('save', g),
  clearGame: () => del('save'),
  // 10 feste Speicherplätze: { name, date, turn, state }
  SLOTS: 10,
  slot: (n) => get('slot.' + n, null),
  saveSlot: (n, data) => set('slot.' + n, data),
  clearSlot: (n) => del('slot.' + n),
};
