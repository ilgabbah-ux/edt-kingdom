// Controllo difficoltà: node tools/evaldiff.mjs <fattore|auto> <livelli,...> [zona] [partite]
import { runLevel } from './sim.mjs';
import { getLevel, natZone } from '../js/levels.js';
const [fs, ls, zs, games = 24] = process.argv.slice(2);
for (const n of ls.split(',').map(Number)) {
  const z = zs === undefined || zs === 'nat' ? natZone(n) : +zs;
  const lv = getLevel(n, z); if (lv.time) { console.log(n, 'a tempo'); continue; }
  const f = fs === 'auto' ? 1 : +fs;
  const moves = Math.max(10, Math.round(lv.moves * f));
  let wins = 0, left = 0;
  for (let g = 0; g < +games; g++) { const r = runLevel(n, 0.15, z, moves); if (r.win) { wins++; left += r.left; } }
  console.log(`L${n} z${z} mosse ${lv.moves}→${moves}  vince ${Math.round(wins / games * 100)}%  avanza ${wins ? (left / wins).toFixed(1) : '-'}${lv.hard ? ' (difficile)' : ''}${lv.breather ? ' (respiro)' : ''}`);
}
