// Primi livelli più accoglienti: per 1-30 cerca le mosse minime perché il simulatore vinca quasi sempre.  node tools/tuneonb.mjs [da] [a] [partite]
import { runLevel } from './sim.mjs';
import { getLevel } from '../js/levels.js';
const [a = 1, b = 30, games = 60] = process.argv.slice(2).map(Number);
const out = {};
for (let n = a; n <= b; n++) {
  const lv = getLevel(n, 0); if (lv.time) continue;
  const target = n <= 10 ? 0.97 : lv.hard ? 0.85 : 0.92;
  let m = lv.moves, rate = 0;
  for (let k = 0; k < 25; k++) {
    let w = 0; for (let g = 0; g < games; g++) if (runLevel(n, 0.15, 0, m).win) w++;
    rate = w / games; if (rate >= target) break; m++;
  }
  if (m !== lv.moves) out[n] = m;
  console.error(`L${n} ${lv.moves}→${m} ${Math.round(rate * 100)}%`);
}
console.log(JSON.stringify(out));
