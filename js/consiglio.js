// Consiglio sulla mossa: prova davvero ogni mossa possibile su una copia della griglia (niente DOM qui) e sceglie quella che avvicina di più agli obiettivi.
// Le stesse regole servono a tools/sim.mjs per bilanciare i livelli.
import { Board, ROWS, COLS, key, unkey, inside } from './engine.js';

export function clone(b) {
  const n = Object.create(Board.prototype);
  n.rng = Math.random; n.colors = b.colors;
  n.grid = b.grid.map((row) => row.map((t) => (t ? { ...t } : null)));
  n.mud = b.mud.map((r) => r.slice()); n.gem = b.gem.map((r) => r.slice()); n.hole = b.hole; n.ticket = b.ticket.map((r) => r.slice());
  return n;
}

function credit(st, type, color = -1) {
  for (const gl of st.goals) {
    if (gl.done >= gl.n) continue;
    if (gl.type === type && (type !== 'tile' || gl.t === color)) gl.done++;
    if (gl.type === 'boss' && type !== 'boss') gl.done = Math.min(gl.n, gl.done + (type === 'tile' || type === 'mud' ? 1 : 2));
  }
}

function doClear(st, clear, matched, created, pre = []) {
  const b = st.board;
  const protect = new Set(created.map((x) => x.at));
  const trig = new Set(pre);
  let changed = true;
  while (changed) {
    changed = false;
    for (const k of [...clear]) {
      if (protect.has(k) || trig.has(k)) continue;
      const [r, c] = unkey(k); const t = b.grid[r][c];
      if (!t || !t.power) continue;
      trig.add(k);
      b.blast(t.power, r, c, st.goals).forEach((x) => clear.add(x));
      changed = true;
    }
  }
  const rockHits = new Set();
  for (const k of clear) { const [r, c] = unkey(k); if (b.grid[r][c]?.rock) rockHits.add(k); }
  for (const k of matched) {
    const [r, c] = unkey(k);
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const rr = r + dr, cc = c + dc;
      if (inside(rr, cc) && b.grid[rr][cc]?.rock) rockHits.add(key(rr, cc));
    }
  }
  for (const k of rockHits) {
    const [r, c] = unkey(k); const t = b.grid[r][c];
    t.rock--;
    if (t.rock <= 0) { b.grid[r][c] = null; credit(st, t.kind === 'crate' ? 'crate' : t.kind === 'velox' ? 'velox' : t.kind === 'gomme' ? 'gomme' : t.kind === 'mug' ? 'mug' : 'rock');
      if (t.kind === 'mug') for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if (inside(rr, cc) && b.grid[rr][cc] && !b.grid[rr][cc].rock) clear.add(key(rr, cc)); }
    } else credit(st, 'boss');
  }
  for (const k of clear) {
    const [r, c] = unkey(k); const t = b.grid[r][c];
    if (b.ticket[r][c]) { b.ticket[r][c] = 0; st.ticketCleared = true; credit(st, 'multa'); }
    if (!t || t.rock > 0) continue;
    if (rockHits.has(k)) continue;
    if (t.drop) continue;
    if (t.chain) { t.chain = false; credit(st, 'chain'); { const ty = b.scrape(r, c); if (ty) credit(st, ty); } continue; }
    if (protect.has(k)) credit(st, 'tile', t.color);
    else { if (t.color >= 0) credit(st, 'tile', t.color); else credit(st, 'boss'); b.grid[r][c] = null; }
    { const ty = b.scrape(r, c); if (ty) credit(st, ty); }
  }
  for (const cr of created) { const [r, c] = unkey(cr.at); const t = b.grid[r][c]; if (t) { t.power = cr.power; t.color = -1; } }
}

function resolve(st, pending = [], swapCells = []) {
  for (let step = 0; step < 40; step++) {
    const groups = st.board.findMatches(swapCells); swapCells = [];
    if (!groups.length && !pending.length) break;
    const clear = new Set(), matched = new Set(), created = [], pre = [];
    for (const g of groups) { g.cells.forEach((k) => { clear.add(k); matched.add(k); }); if (g.power) created.push({ at: g.at, power: g.power }); }
    for (const p of pending) { p.cells.forEach((k) => clear.add(k)); (p.pre || []).forEach((k) => pre.push(k)); }
    pending = [];
    doClear(st, clear, matched, created, pre);
    st.board.gravity();
    for (let g = 0; g < 4; g++) { const ds = st.board.collectDrops(); if (!ds.length) break; for (const [r, c] of ds) { st.board.grid[r][c] = null; credit(st, 'drop'); } st.board.gravity(); }
  }
}

export function play(st, a, bc) {
  const b = st.board;
  if (!bc) { resolve(st, [{ cells: new Set([key(...a)]) }]); return true; }
  const ta = b.get(...a), tb = b.get(...bc);
  if (!b.isSwappable(ta) || !b.isSwappable(tb)) return false;
  b.swap(a, bc);
  const ka = key(...bc), kb = key(...a);
  if (ta.power && tb.power) {
    const res = b.comboBlast(ta.power, tb.power, bc[0], bc[1], st.goals);
    if (res.convert) { for (const k of res.convert.cells) { const [r, c] = unkey(k); const t = b.grid[r][c]; t.power = res.convert.power; t.color = -1; } resolve(st, [{ cells: new Set([ka, kb, ...res.convert.cells]), pre: [ka, kb] }]); }
    else { res.cells.add(ka); res.cells.add(kb); resolve(st, [{ cells: res.cells, pre: [ka, kb] }]); }
  } else if (ta.power || tb.power) {
    const [pt, pk, other] = ta.power ? [ta, ka, tb] : [tb, kb, ta];
    if (pt.power === 'grappa') resolve(st, [{ cells: new Set([pk, ...b.cellsOfColor(other.color)]), pre: [pk] }], [a, bc]);
    else resolve(st, [{ cells: new Set([pk]) }], [a, bc]);
  } else if (b.findMatches([a, bc]).length) resolve(st, [], [a, bc]);
  else { b.swap(a, bc); return false; }
  return true;
}

export const progress = (goals) => goals.reduce((s, g) => s + Math.min(g.done, g.n) / g.n, 0);
// i fusti vanno fatti scendere: conta quanto sono in basso
export const dropDepth = (b) => { let d = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (b.grid[r][c]?.drop) d += r; return d; };

export function candidates(b) {
  const out = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = b.grid[r][c];
    if (t && t.power) out.push([[r, c], null]);
    if (c + 1 < COLS && b.wouldMatch([r, c], [r, c + 1])) out.push([[r, c], [r, c + 1]]);
    if (r + 1 < ROWS && b.wouldMatch([r, c], [r + 1, c])) out.push([[r, c], [r + 1, c]]);
  }
  return out;
}

const PW = { grappa: 5, bomb: 3, mH: 2, mV: 2, drone: 2 };   // quanto vale un potenziamento lasciato in griglia
// Le tessere che cadono dall'alto sono a caso (non si sbircia quelle vere): ogni mossa si prova più volte e si fa la media.
// Sui telefoni lenti ci si ferma dopo `ms` millesimi: almeno un giro completo c'è sempre.
export function bestHint(board, goals, rounds = 4, ms = 80) {
  const tries = candidates(board).map((mv) => ({ mv, sc: mv[1] ? 0 : 1 }));   // a parità, meglio i due tocchi: si capiscono di più
  // un fusto raccolto vale come uno sceso fino in fondo (9 righe), se no conviene non raccoglierlo mai
  const drop = goals.find((g) => g.type === 'drop' && g.done < g.n);
  const last = drop && goals.reduce((s, g) => s + Math.max(0, g.n - g.done), 0) === 1;   // manca solo l'ultimo fusto: conta farlo scendere, non tenere da parte potenziamenti
  const rowW = last ? 12 : 5, powW = last ? 0.3 : 1;
  const t0 = performance.now();
  for (let i = 0; i < rounds && (i === 0 || performance.now() - t0 < ms * i / (i + 1)); i++) {
    for (const t of tries) {
      const sim = { board: clone(board), goals: goals.map((g) => ({ ...g })), ticketCleared: false };
      play(sim, ...t.mv);
      t.sc += progress(sim.goals) * 100 + (drop ? (dropDepth(sim.board) + 9 * sim.goals.find((g) => g.type === 'drop').done) * rowW : 0);
      for (const row of sim.board.grid) for (const x of row) if (x && x.power) t.sc += PW[x.power] * powW;
    }
  }
  return tries.length ? tries.reduce((a, b) => (b.sc > a.sc ? b : a)).mv : null;
}
