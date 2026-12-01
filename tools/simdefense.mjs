// Burgverteidigung: der Verteidiger wird von der KI gespielt (Stufe 5 = „geschickter Spieler“), misst Siegquote und Welle je Schwierigkeit.
// Aufruf: node tools/simdefense.mjs [spiele=20] [stufen=0,1,2] [verteidiger-KI=5]
import { applyAction } from '../js/game.js';
import { planAction } from '../js/ai.js';
import { mulberry32 } from '../js/rng.js';
import { createDefenseGame, DEFENSE, DEFENSE_DIFFS } from '../js/defense.js';

const games = +(process.argv[2] || 20);
const diffs = (process.argv[3] || '0,1,2').split(',').map(Number);
const defAi = +(process.argv[4] || 5);

for (const diff of diffs) {
  let wins = 0, waveSum = 0, turnSum = 0;
  const lost = [];
  const t0 = Date.now();
  for (let g = 0; g < games; g++) {
    const s = createDefenseGame({ seed: 5000 + g * 97, diff });
    s.players[0].ai = defAi;
    const rng = mulberry32(g * 13 + diff + 1);
    let n = 0;
    while (!s.over && s.turn <= DEFENSE.waves * DEFENSE.every + 30) {
      const a = s.current === 0 && s.defense.choices ? { type: 'card', idx: Math.floor(rng() * 3) } : planAction(s, rng);
      if (!applyAction(s, a)) throw new Error('ungültige Aktion ' + JSON.stringify(a));
      if (++n > 60000) break;
    }
    const won = s.over?.winner === 0;
    if (won) wins++;
    else lost.push(s.defense.wave);
    waveSum += won ? DEFENSE.waves : Math.max(0, s.defense.wave - 1);
    turnSum += s.turn;
  }
  console.log(`${DEFENSE_DIFFS[diff].name}: ${wins}/${games} gewonnen (${Math.round((100 * wins) / games)} %), Ø Welle ${(waveSum / games).toFixed(1)}, Ø Runde ${(turnSum / games).toFixed(0)}, verloren in Welle ${lost.sort((a, b) => a - b).join(',') || '–'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
