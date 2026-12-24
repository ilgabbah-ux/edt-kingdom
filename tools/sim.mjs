// Simulatore senza grafica: un giocatore "goloso" prova tutte le mosse e sceglie la migliore.
// Serve per bilanciare il numero di mosse dei livelli.  Uso: node tools/sim.mjs [daLivello] [aLivello] [partite]
import { Board, ROWS, COLS } from '../js/engine.js';
import { clone, play, candidates, progress, dropDepth } from '../js/consiglio.js';
import { getLevel } from '../js/levels.js';

const powers = (b) => b.grid.flat().filter((t) => t && t.power).length;

export function runLevel(n, skill = 1, z, movesOverride) {
  const lv = getLevel(n, z ?? undefined);
  if (movesOverride) lv.moves = movesOverride;
  const ov = (process.env.EDT_MOVES || '').split(':'); if (+ov[0] === n) lv.moves = +ov[1];
  const st = { board: new Board(lv), goals: lv.goals.map((g) => ({ ...g, done: 0 })), ticketCleared: false };
  let moves = lv.time ? Math.round(lv.time / 4.5) : lv.moves, bossCount = lv.boss ? lv.boss.every : 0;
  let turn = 0;
  const topUp = () => { const gl = st.goals.find((g) => g.type === 'drop'); if (!gl) return; const b = st.board; let need = gl.n - gl.done - b.dropCount(); for (let c = 0; c < COLS && need > 0 && b.dropCount() < 2; c++) { const cc = (c * 5 + turn) % COLS; let r = 0; while (r < ROWS && b.hole[r][cc]) r++; const t = b.grid[r] && b.grid[r][cc]; if (!t || t.rock || t.chain || t.power || t.drop) continue; t.drop = true; t.color = -1; need--; } };
  topUp();
  let shuffles = 0;
  while (moves > 0) {
    const cands = candidates(st.board);
    if (!cands.length) { if (++shuffles > 40) break; st.board.shuffle(); continue; }
    let best = null, bestScore = -1;
    const pool = skill >= 1 ? cands : cands.filter(() => Math.random() < skill);
    for (const [a, bc] of (pool.length ? pool : cands)) {
      const sim = { board: clone(st.board), goals: st.goals.map((g) => ({ ...g })), ticketCleared: false };
      if (!play(sim, a, bc)) continue;
      const sc = progress(sim.goals) * 100 + powers(sim.board) * 1.5 + dropDepth(sim.board) * 2 + Math.random() * 0.5;
      if (sc > bestScore) { bestScore = sc; best = [a, bc]; }
    }
    st.ticketCleared = false;
    play(st, ...best);
    moves--;
    if (st.goals.every((g) => g.done >= g.n)) return { win: true, left: moves };
    const mg = st.goals.find((g) => g.type === 'multa');
    if (mg && !st.ticketCleared && st.board.ticketCount() > 0 && st.board.spreadTicket()) mg.n++;
    if (lv.boss && --bossCount <= 0) {
      bossCount = lv.boss.every;
      const cand = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const t = st.board.grid[r][c]; if (t && !t.rock && !t.power) cand.push(t); }
      const k = Math.min(6, 2 + Math.floor((n / 5 - 1) / 2));
      for (let i = 0; i < k && cand.length; i++) { const t = cand.splice(Math.floor(Math.random() * cand.length), 1)[0]; t.rock = 1; t.color = -1; }
    }
    turn++;
    topUp();
    if (turn % 3 === 0) { const b = st.board; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const t = b.grid[r][c]; if (t && t.kind === 'velox') { const cand = b.veloxTargets(r, c); if (cand.length) { const [vr, vc] = cand[Math.floor(Math.random() * cand.length)]; b.grid[vr][vc].chain = true; } } } }
    if (!st.board.hasMoves()) { if (++shuffles > 40) break; st.board.shuffle(); }
  }
  return { win: false, left: 0, prog: progress(st.goals) / st.goals.length };
}

if (process.argv[1] && process.argv[1].endsWith('sim.mjs')) {
const [from = 1, to = 20, games = 12, skill = 1] = process.argv.slice(2).map(Number);
for (let n = from; n <= to; n++) {
  let wins = 0, left = 0, prog = 0;
  for (let g = 0; g < games; g++) { const r = runLevel(n, skill); if (r.win) { wins++; left += r.left; } else prog += r.prog; }
  const lv = getLevel(n);
  const ov2 = (process.env.EDT_MOVES || '').split(':'); if (+ov2[0] === n) lv.moves = +ov2[1];
  console.log(`L${n}\tmosse ${lv.moves}\tvinte ${wins}/${games}\tmosse avanzate ${wins ? (left / wins).toFixed(1) : '-'}\tprogresso perse ${games - wins ? (prog / (games - wins) * 100).toFixed(0) + '%' : '-'}\t${lv.goals.map((g) => g.type + g.n).join(' ')}`);
}
}
