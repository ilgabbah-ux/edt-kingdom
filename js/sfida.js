// Sfida EDT: 1 contro 1 alla Puzzle Fighter (idea di Pomarico).
// Cadono coppie di pezzi EDT: tocco = gira in senso orario, trascina = sposta, giù = sgancia.
// Tre o più pezzi uguali attaccati scoppiano e mandano MULTE all'avversario; le catene raddoppiano.
// La birra spazza via tutti i pezzi del tipo su cui atterra, la bomba pulisce il tuo schermo.
// Perde chi riempie lo schermo fino in cima.
import { L } from './i18n.js';

let X = null;
export function initSfida(deps) { X = deps; }

const COLS = 6, ROWS = 12;
const TYPES = ['t1_casco', 't2_maschera', 't3_chiave', 't4_gomma', 't5_stivale'];
const GB = 'g', BEER = 'b', BOMB = 'x';
// colore di fondo di ogni tipo, per riconoscerli al volo (casco rosso, maschera blu, chiave verde, gomma viola, stivale grigio)
const TCOL = [['#ff2b1c', '#9e0a00'], ['#1f8fff', '#0a3fa8'], ['#3fe01a', '#147a00'], ['#b23cff', '#4f0a9e'], ['#ffd000', '#c27400']];   // 28/11: colori pieni, stivale giallo
function tile(ctx, x, y, s, v, a = 1) {
  const [c1, c2] = TCOL[v], r = s * 0.22;
  ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, s, s, r) : ctx.rect(x, y, s, s); ctx.fill();
  ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.stroke(); ctx.lineWidth = Math.max(1, s * 0.035); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + s * 0.07, y + s * 0.07, s * 0.86, s * 0.86, r * 0.7) : ctx.rect(x + s * 0.07, y + s * 0.07, s * 0.86, s * 0.86); ctx.stroke(); ctx.globalAlpha = 1;
}
const OFF = [[-1, 0], [0, 1], [1, 0], [0, -1]];      // dove sta il secondo pezzo: sopra, destra, sotto, sinistra
const MULT = [1, 2, 4, 6, 8];                          // catene: la seconda raddoppia, poi sempre di più

function rngOf(seed) {                                  // stessi pezzi per tutti e due i giocatori
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------------- il campo di un giocatore ----------------
class Board {
  constructor(seed, name) {
    this.g = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.rng = rngOf(seed); this.name = name;
    this.pend = 0; this.dead = false; this.pairs = 0;
    this.queue = [this.makePair(), this.makePair()];
    this.cur = null; this.state = 'wait'; this.tm = 0.4; this.fallT = 0;
    this.flash = null; this.chain = 0; this.foe = null; this.ui = null; this.shake = 0;
  }
  makePair() {
    const r = this.rng, n = this.pairs++;
    const a = Math.floor(r() * TYPES.length);
    let b = Math.floor(r() * TYPES.length);
    const s = r();
    if (n >= 4 && s < 0.1) b = BEER;                    // circa una ogni 10 coppie
    else if (n >= 10 && s < 0.135) b = BOMB;            // la bomba è più rara
    return { a, b };
  }
  free(r, c) { return c >= 0 && c < COLS && r < ROWS && (r < 0 || !this.g[r][c]); }
  fits(p) { const [dr, dc] = OFF[p.o]; return this.free(p.r, p.c) && this.free(p.r + dr, p.c + dc); }
  spawn() {
    const p = this.queue.shift(); this.queue.push(this.makePair());
    this.cur = { r: 0, c: 2, o: 0, a: p.a, b: p.b }; this.pid = (this.pid || 0) + 1;
    if (this.g[0][2]) { this.cur = null; this.dead = true; return false; }
    this.state = 'fall'; this.fallT = 0;
    return true;
  }
  move(d) { if (!this.cur || this.state !== 'fall') return false; const p = { ...this.cur, c: this.cur.c + d }; if (!this.fits(p)) return false; this.cur = p; return true; }
  rotate() {
    if (!this.cur || this.state !== 'fall') return false;
    const o = (this.cur.o + 1) % 4;
    for (const k of [0, -OFF[o][1], 1, -1]) {           // se sbatte contro il muro si sposta di uno
      const p = { ...this.cur, o, c: this.cur.c + k };
      if (this.fits(p)) { this.cur = p; return true; }
    }
    // in fondo o incastrato: scambia i due pezzi (come girarli di 180°)
    this.cur = { ...this.cur, a: this.cur.b, b: this.cur.a }; return true;
  }
  ghost() { if (!this.cur) return null; const p = { ...this.cur }; while (this.fits({ ...p, r: p.r + 1 })) p.r++; return p; }
  drop() { if (!this.cur || this.state !== 'fall') return; this.cur = this.ghost(); this.lock(); }
  lock() {
    const p = this.cur; this.cur = null;
    const [dr, dc] = OFF[p.o];
    this.g[p.r][p.c] = p.a;
    const r2 = p.r + dr, c2 = p.c + dc;
    if (r2 >= 0) this.g[r2][c2] = p.b;
    else if (!this.g[0][c2]) this.g[0][c2] = p.b;      // girato in alto appena nato
    this.gravity();
    this.state = 'resolve'; this.chain = 0; this.tm = 0.05; this.flash = null; this.specials = true;
    this.ui && this.ui.sfx('land');
  }
  gravity() {
    for (let c = 0; c < COLS; c++) {
      let w = ROWS - 1;
      for (let r = ROWS - 1; r >= 0; r--) if (this.g[r][c] != null) { const v = this.g[r][c]; this.g[r][c] = null; this.g[w--][c] = v; }
    }
  }
  // un passo della risoluzione: speciali, poi gruppi da 3+, poi multe in arrivo
  resolveStep() {
    if (this.flash) {                                   // fine lampeggio: tolgo i pezzi
      for (const [r, c] of this.flash.cells) this.g[r][c] = null;
      const f = this.flash; this.flash = null; this.gravity();
      if (f.send) this.send(f.send);
      this.tm = 0.12; return;
    }
    if (this.specials) {
      this.specials = false;
      const cells = new Set(); let beer = 0, bomb = 0;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const v = this.g[r][c];
        if (v === BOMB) { bomb++; for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) if (this.g[rr][cc] != null) cells.add(rr * COLS + cc); }
        else if (v === BEER) {
          beer++; cells.add(r * COLS + c);
          const under = r + 1 < ROWS ? this.g[r + 1][c] : null;
          if (under != null && under !== BEER && under !== BOMB) for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) if (this.g[rr][cc] === under) cells.add(rr * COLS + cc);
        }
      }
      if (cells.size) {
        const n = cells.size - beer - bomb;
        this.flash = { cells: [...cells].map((k) => [Math.floor(k / COLS), k % COLS]), t: 0, send: bomb ? Math.floor(n / 3) : Math.floor(n / 2), kind: bomb ? 'bomb' : 'beer' };
        this.tm = 0.5; this.ui && this.ui.event(this, bomb ? 'bomb' : 'beer', n); return;
      }
    }
    // gruppi di 3 o più uguali attaccati
    const seen = new Set(), clear = new Set(); let base = 0, groups = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const v = this.g[r][c]; if (typeof v !== 'number' || seen.has(r * COLS + c)) continue;
      const grp = [], st = [[r, c]]; seen.add(r * COLS + c);
      while (st.length) {
        const [y, x] = st.pop(); grp.push([y, x]);
        for (const [dy, dx] of OFF) { const yy = y + dy, xx = x + dx; if (yy < 0 || yy >= ROWS || xx < 0 || xx >= COLS) continue; const k = yy * COLS + xx; if (!seen.has(k) && this.g[yy][xx] === v) { seen.add(k); st.push([yy, xx]); } }
      }
      if (grp.length >= 3) {
        groups++; base += grp.length - 1;   // tris = 2 multe, poker = 3…
        for (const [y, x] of grp) {
          clear.add(y * COLS + x);
          for (const [dy, dx] of OFF) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < ROWS && xx >= 0 && xx < COLS && this.g[yy][xx] === GB) clear.add(yy * COLS + xx); }   // le multe vicine si rompono
        }
      }
    }
    if (groups) {
      const send = base * MULT[Math.min(this.chain, MULT.length - 1)];
      this.chain++;
      this.flash = { cells: [...clear].map((k) => [Math.floor(k / COLS), k % COLS]), t: 0, send, kind: 'match' };
      this.tm = 0.36; this.ui && this.ui.event(this, 'match', this.chain); return;
    }
    // fine catena: arrivano le multe in attesa
    if (this.pend > 0) {
      const n = Math.min(this.pend, COLS * 2); this.pend -= n;
      const st = Math.floor(Math.random() * COLS);
      for (let i = 0; i < n; i++) { const c = (st + i) % COLS; if (!this.g[0][c]) this.g[0][c] = GB; this.gravity(); }
      this.ui && this.ui.event(this, 'garbage', n);
      this.tm = 0.25; this.state = 'wait'; return;
    }
    this.state = 'wait'; this.tm = 0.08;
  }
  send(n) {
    if (n <= 0) return;
    const cancel = Math.min(this.pend, n); this.pend -= cancel; n -= cancel;   // prima pago le mie multe
    if (n > 0) { if (this.sendHook) this.sendHook(n); else if (this.foe) this.foe.pend += n; this.ui && this.ui.event(this, 'send', n); }
  }
  update(dt, fallInt) {
    if (this.dead) return;
    if (this.flash) this.flash.t += dt;
    if (this.state === 'fall') {
      this.fallT += dt;
      if (this.fallT >= fallInt) {
        this.fallT = 0;
        const p = { ...this.cur, r: this.cur.r + 1 };
        if (this.fits(p)) this.cur = p; else this.lock();
      }
      return;
    }
    this.tm -= dt;
    if (this.tm > 0) return;
    if (this.state === 'resolve') this.resolveStep();
    else if (this.state === 'wait') { if (!this.spawn()) this.ui && this.ui.event(this, 'dead'); }
  }
  // stato compatto per l'online: 72 caselle | pezzo in caduta | multe in arrivo
  snap() {
    const e = (v) => (v == null ? '.' : String(v));
    const c = this.cur ? [this.cur.r, this.cur.c, this.cur.o, e(this.cur.a), e(this.cur.b)].join(',') : '';
    return this.g.map((row) => row.map(e).join('')).join('') + '|' + c + '|' + this.pend;
  }
  load(str) {
    const d = (ch) => (ch === '.' ? null : /\d/.test(ch) ? +ch : ch);
    const [g, c, p] = String(str).split('|');
    if (!g || g.length !== ROWS * COLS) return;
    for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) this.g[r][k] = d(g[r * COLS + k]);
    if (c) { const [r, cc, o, a, b] = c.split(','); this.cur = { r: +r, c: +cc, o: +o, a: d(a), b: d(b) }; } else this.cur = null;
    this.pend = +p || 0;
  }
  height() { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (this.g[r][c] != null) return ROWS - r; return 0; }
}

// ---------------- la Forestale: valuta tutte le mosse e le esegue a velocità umana ----------------
function simScore(g0, p) {
  const g = g0.map((row) => row.slice());
  const dc = OFF[p.o][1];
  const order = p.o === 2 ? [[p.c, p.b], [p.c, p.a]] : [[p.c, p.a], [p.c + dc, p.b]];   // si posa prima il pezzo più in basso
  const put = [];
  for (const [c, v] of order) {
    let r = -1; while (r + 1 < ROWS && g[r + 1][c] == null) r++;
    if (r < 0) return -1e9;
    g[r][c] = v; put.push([r, c, v]);
  }
  let score = 0;
  for (const [r, c, v] of put) {
    if (v === BEER) { const u = r + 1 < ROWS ? g[r + 1][c] : null; if (u != null) { let n = 0; for (const row of g) for (const x of row) if (x === u) n++; score += n * 9; } continue; }
    if (v === BOMB) { let n = 0; for (const row of g) for (const x of row) if (x != null) n++; score += n * 3 + (n > 30 ? 120 : 0); continue; }
    for (const [y, x] of OFF.map(([a, b]) => [r + a, c + b])) if (y >= 0 && y < ROWS && x >= 0 && x < COLS && g[y][x] === v) score += 7;
  }
  // gruppi completi dopo la posa
  let chainN = 0;
  for (let it = 0; it < 4; it++) {
    const seen = new Set(), clr = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const v = g[r][c]; if (typeof v !== 'number' || seen.has(r * COLS + c)) continue;
      const grp = [], st = [[r, c]]; seen.add(r * COLS + c);
      while (st.length) { const [y, x] = st.pop(); grp.push([y, x]); for (const [a, b] of OFF) { const yy = y + a, xx = x + b; if (yy >= 0 && yy < ROWS && xx >= 0 && xx < COLS && !seen.has(yy * COLS + xx) && g[yy][xx] === v) { seen.add(yy * COLS + xx); st.push([yy, xx]); } } }
      if (grp.length >= 3) clr.push(...grp);
    }
    if (!clr.length) break;
    chainN++; score += clr.length * 14 * chainN;
    for (const [r, c] of clr) g[r][c] = null;
    for (let c = 0; c < COLS; c++) { let w = ROWS - 1; for (let r = ROWS - 1; r >= 0; r--) if (g[r][c] != null) { const v = g[r][c]; g[r][c] = null; g[w--][c] = v; } }
  }
  let h = 0; for (let c = 0; c < COLS; c++) { let r = 0; while (r < ROWS && g[r][c] == null) r++; h = Math.max(h, ROWS - r); if (c === 2) score -= (ROWS - r) > 8 ? 60 : 0; }
  return score - h * 3 - (h > 8 ? 40 : 0);
}
class Bot {
  constructor(board, lv) {
    this.b = board; this.lv = lv; this.plan = null; this.t = 0; this.seen = null;
    this.step = Math.max(0.1, 0.48 - lv * 0.038);      // secondi tra una mossa e l'altra
    this.err = Math.max(0.04, 0.6 - lv * 0.056);        // probabilità di sbagliare scelta
  }
  think() {
    const b = this.b, p = b.cur, opts = [];
    for (let o = 0; o < 4; o++) for (let c = 0; c < COLS; c++) {
      const [, dc] = OFF[o]; if (c + dc < 0 || c + dc >= COLS) continue;
      opts.push({ o, c, s: simScore(b.g, { ...p, o, c }) + Math.random() * 4 });
    }
    opts.sort((x, y) => y.s - x.s);
    this.plan = Math.random() < this.err ? opts[Math.floor(Math.random() * Math.min(5, opts.length))] : opts[0];
    this.t = 0.25 + this.step;
  }
  update(dt) {
    const b = this.b;
    if (b.dead || b.state !== 'fall' || !b.cur) { this.seen = null; return; }
    if (this.seen !== b.pid) { this.seen = b.pid; this.think(); }
    this.t -= dt; if (this.t > 0) return;
    this.t = this.step;
    const p = this.plan;
    if (b.cur.o !== p.o) { b.rotate(); if (b.cur.o !== p.o && b.cur.c === p.c) p.o = b.cur.o; }
    else if (b.cur.c < p.c) { if (!b.move(1)) p.c = b.cur.c; }
    else if (b.cur.c > p.c) { if (!b.move(-1)) p.c = b.cur.c; }
    else { b.drop(); }
  }
}

// ---------------- grafica ----------------
const IMG = {};
function img(n) {
  if (!IMG[n]) { const i = new Image(); i.src = X.src(n); IMG[n] = i; }
  return IMG[n];
}
const cellImg = (v) => (v === GB ? img(X.has('mg_multablocco') ? 'mg_multablocco' : 'o_multa') : v === BEER ? img('t0_birra') : v === BOMB ? img(X.has('mg_bomba') ? 'mg_bomba' : 'p_tanica') : img(TYPES[v]));

function draw(cv, b, big) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, cs = W / COLS, now = performance.now() / 1000;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(10,8,30,.62)'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 1;
  for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * cs, 0); ctx.lineTo(c * cs, H); ctx.stroke(); }
  // zona di pericolo: le due righe in alto
  if (b.height() >= ROWS - 3) { ctx.fillStyle = `rgba(255,40,40,${0.18 + 0.12 * Math.sin(now * 8)})`; ctx.fillRect(0, 0, W, cs * 2); }
  const fl = b.flash, flSet = fl ? new Set(fl.cells.map(([r, c]) => r * COLS + c)) : null;
  const put = (v, r, c, a = 1, s = 1) => {
    if (r < 0) return;
    const im = cellImg(v), pad = cs * (v === GB ? 0.01 : 0.04), sz = (cs - pad * 2) * s;
    const x = c * cs + (cs - sz) / 2, y = r * cs + (cs - sz) / 2;
    if (typeof v === 'number') { tile(ctx, x, y, sz, v, a); const k = sz * 0.16; ctx.globalAlpha = a; if (im.complete && im.naturalWidth) ctx.drawImage(im, x + k, y + k, sz - 2 * k, sz - 2 * k); ctx.globalAlpha = 1; return; }
    ctx.globalAlpha = a;
    if (v === BEER || v === BOMB) { ctx.fillStyle = v === BEER ? 'rgba(255,210,60,.45)' : 'rgba(255,80,40,.45)'; ctx.beginPath(); ctx.arc(c * cs + cs / 2, r * cs + cs / 2, cs * (0.46 + 0.05 * Math.sin(now * 9)), 0, 7); ctx.fill(); }
    if (im.complete && im.naturalWidth) ctx.drawImage(im, x, y, sz, sz);
    ctx.globalAlpha = 1;
  };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const v = b.g[r][c]; if (v == null) continue;
    if (flSet && flSet.has(r * COLS + c)) { const k = fl.t * 4; put(v, r, c, Math.abs(Math.cos(fl.t * 22)), 1 + Math.min(0.35, k * 0.3)); }
    else put(v, r, c);
  }
  if (b.cur) {
    const [dr, dc] = OFF[b.cur.o];
    if (big) { const gp = b.ghost(); if (gp) { put(b.cur.a, gp.r, gp.c, 0.25); put(b.cur.b, gp.r + dr, gp.c + dc, 0.25); } }
    put(b.cur.a, b.cur.r, b.cur.c); put(b.cur.b, b.cur.r + dr, b.cur.c + dc);
  }
}

// ---------------- la partita ----------------
let game = null;
function st() { const s = X.save; if (!s.sfida) s.sfida = { lv: 1, w: 0, l: 0, best: 1 }; return s.sfida; }

export function openSfida() {
  const s = st();
  X.showCard(`<h2>${L`Sfida EDT`}</h2>${X.speakerHTML('forestale', L`Allora, smanettone: tu e io, uno contro uno. Ogni tris che fai mi arriva una <b>multa</b> in testa… e io te le restituisco tutte!`)}
    <details class="sf-how"><summary>${L`Come si gioca`}</summary>
      <p>${L`Cadono <b>due pezzi alla volta</b>. <b>Tocca</b> il campo per girarli, <b>trascina</b> per spostarli, <b>tira giù</b> per sganciarli.`}</p>
      <p>${L`<b>3 o più uguali</b> attaccati scoppiano e mandano multe all'avversario. Le <b>catene</b> le raddoppiano. Le multe si rompono facendo un tris lì vicino.`}</p>
      <p><span class="sf-ic" style="background-image:${X.I('t0_birra')}"></span>${L`<b>Birra</b>: spazza via tutti i pezzi del tipo su cui la appoggi.`}</p>
      <p><span class="sf-ic" style="background-image:${X.I(X.has('mg_bomba') ? 'mg_bomba' : 'p_tanica')}"></span>${L`<b>Bomba</b>: pulisce tutto il tuo schermo.`}</p>
      <p>${L`Perde chi arriva in cima.`}</p>
    </details>
    <div class="sf-lv">${L`Forestale livello`} <b>${s.lv}</b> · ${L`vinte`} ${s.w} · ${L`perse`} ${s.l}</div>
    <div class="sf-online"><button id="sfSearch" class="btn sf-friend">${L`🔎 Cerca avversario`}</button><button id="sfFriend" class="btn sf-friend">${L`🥊 Sfida un amico`}</button></div>
    <div class="mini-rank" id="sfRank"><p class="rkload">${L`Chiedo la classifica della Sfida online…`}</p></div>
    <div class="row"><button id="sfClose" class="btn btn-gray">${L`Dopo`}</button><button id="sfGo" class="btn btn-play">${L`Sfida la Forestale`}</button></div>`,
  { sfClose: X.hideCard, sfGo: () => { X.sfx.click(); X.hideCard(); start(); }, sfFriend: () => { X.sfx.click(); createChallenge(); }, sfSearch: () => { X.sfx.click(); searchOpponent(); } });
  loadDuelRank();
}

function start(on = null) {
  stopGame();
  const s = st(), seed = on ? on.seed : (Math.random() * 1e9) | 0;
  const cpu = on && on.cpu ? on.cpu : null; if (cpu) on = null;   // pilota EDT guidato dal computer: si gioca come contro la Forestale
  const me = new Board(seed, myName()), op = new Board(seed, cpu ? cpu.name : on ? on.foe : L`La Forestale`);
  me.foe = op; op.foe = me;
  const bot = on ? null : new Bot(op, cpu ? cpu.lv : s.lv);
  if (on) netStart(me, op);
  const el = document.createElement('div'); el.id = 'sfida';
  el.style.backgroundImage = X.has('mg_arena') ? X.I('mg_arena') : X.I('map11_bg');
  el.innerHTML = `<div class="sf-top"><button class="sf-x" id="sfQuit">✕</button>
      <div class="sf-who me"><b>${esc(me.name)}</b><small id="sfPm"></small></div><b class="sf-vs">VS</b>
      <div class="sf-who op">${on ? `<b>${esc(op.name)} <i>online</i></b>` : cpu ? `<span style="background-image:${X.I('c_' + cpu.id)}"></span><b>${esc(cpu.short)} <i>${L`computer`}</i></b>` : `<span style="background-image:${X.I('forestale')}"></span><b>${L`Forestale`} <i>Lv ${s.lv}</i></b>`}<small id="sfPo"></small></div></div>
    <div class="sf-field">
      <div class="sf-b me" id="sfBm"><canvas id="sfCm"></canvas><div class="sf-fx" id="sfFm"></div></div>
      <div class="sf-side">
        <div class="sf-b op" id="sfBo"><canvas id="sfCo"></canvas><div class="sf-fx" id="sfFo"></div></div></div>
    </div>
    <div class="sf-count" id="sfCount">3</div><div class="sf-hint" id="sfHint">${L`Tocca = gira · Trascina = sposta · Giù = sgancia`}<small>${L`Puoi toccare ovunque sullo schermo`}</small></div>`;
  document.body.appendChild(el);
  const cm = el.querySelector('#sfCm'), co = el.querySelector('#sfCo');
  // misure: il mio campo grande, quello della Forestale piccolo a destra
  const vw = Math.min(innerWidth, 560), vh = innerHeight;
  const cs = Math.floor(Math.min((vw - 26) / 8.2, (vh - 90) / ROWS));   // 28/11: niente pulsanti né anteprima, campo più grande
  const cso = Math.floor(cs * 0.37);
  const dpr = Math.min(2, devicePixelRatio || 1);
  const setup = (cv, c) => { cv.width = c * COLS * dpr; cv.height = c * ROWS * dpr; cv.style.width = c * COLS + 'px'; cv.style.height = c * ROWS + 'px'; };
  setup(cm, cs); setup(co, cso);
  [...TYPES, 't0_birra', 'o_multa', 'mg_multablocco', 'mg_bomba', 'p_tanica'].forEach((n) => (X.has(n) || TYPES.includes(n) || n === 't0_birra' || n === 'o_multa' || n === 'p_tanica') && img(n));

  const fxBox = (b) => el.querySelector(b === me ? '#sfFm' : '#sfFo');
  const popTxt = (b, text, cls = '') => { const box = fxBox(b); if (!box) return; const t = document.createElement('b'); t.className = 'sf-pop ' + cls; t.textContent = text; box.appendChild(t); setTimeout(() => t.remove(), 1000); };
  const ui = {
    sfx: (k) => { if (k === 'land') X.sfx.swap(); },
    event: (b, k, n) => {
      const mine = b === me;
      if (k === 'match') { if (mine) X.sfx.combo(n - 1); else X.sfx.pop(2); if (n >= 2) popTxt(b, L`CATENA ×${n}!`, 'chain'); }
      else if (k === 'beer') { X.sfx.splash(); popTxt(b, L`BIRRA! −${n}`, 'beer'); }
      else if (k === 'bomb') { X.sfx.boom(); popTxt(b, L`BOMBA!`, 'bomb'); b.shake = 0.4; }
      else if (k === 'send') popTxt(b, L`+${n} multe!`, 'send');
      else if (k === 'garbage') { if (mine) X.sfx.ticket(); b.shake = 0.25; }
      else if (k === 'dead') { if (b === me && net) netPut('f' + net.role, 1); end(b !== me); }
    },
  };
  me.ui = ui; op.ui = ui;

  // controlli: tocco, trascinamento, tasti, pulsanti
  const act = (k) => {
    if (!game || game.pause) return;
    if (k === 'l') me.move(-1) && X.sfx.click();
    else if (k === 'r') me.move(1) && X.sfx.click();
    else if (k === 't') me.rotate() && X.sfx.click();
    else if (k === 'd') me.drop();
  };
  let tp = null;
  const bm = el;   // si comanda toccando ovunque (tranne la barra in alto)
  bm.onpointerdown = (e) => { if (e.target.closest('.sf-top')) return; e.preventDefault(); tp = { x: e.clientX, y: e.clientY, t: performance.now(), mv: 0, done: false, drag: false }; try { bm.setPointerCapture(e.pointerId); } catch {} };
  bm.onpointermove = (e) => {
    if (!tp || tp.done) return;
    const dx = e.clientX - tp.x, dy = e.clientY - tp.y;
    const want = Math.round(dx / (cs * 0.85));
    while (tp.mv < want) { if (me.move(1)) X.sfx.click(); tp.mv++; tp.drag = true; }
    while (tp.mv > want) { if (me.move(-1)) X.sfx.click(); tp.mv--; tp.drag = true; }
    if (dy > cs * 1.6 && dy > Math.abs(dx) * 1.5) { tp.done = true; me.drop(); }
  };
  bm.onpointerup = (e) => {
    if (!tp) return;
    const d = Math.hypot(e.clientX - tp.x, e.clientY - tp.y);
    if (!tp.done && !tp.drag && d < 14 && performance.now() - tp.t < 400) act('t');
    tp = null;
  };
  const onKey = (e) => {
    const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 't', ' ': 't', ArrowDown: 'd' }[e.key];
    if (k) { e.preventDefault(); act(k); }
  };
  addEventListener('keydown', onKey);
  el.querySelector('#sfQuit').onclick = () => { X.sfx.click(); if (game && !game.over) { if (net) netPut('f' + net.role, 1); end(false, true); } };

  game = { me, op, bot, on, cpu, el, el0: 0, last: 0, raf: 0, onKey, count: 3, pause: true, over: false };
  const pm = el.querySelector('#sfPm'), po = el.querySelector('#sfPo'), cnt = el.querySelector('#sfCount');
  const pendTxt = (b) => (b.pend ? '🧾×' + b.pend : '');
  X.sfx.whistle();
  const loop = (t) => {
    if (!game || game.el !== el) return;
    const dt = game.last ? Math.min(0.05, (t - game.last) / 1000) : 0; game.last = t;
    if (game.count > 0) {
      game.count -= dt; const n = Math.ceil(game.count);
      cnt.textContent = n > 0 ? n : L`VIA!`;
      if (game.count <= 0) { game.pause = false; setTimeout(() => { cnt.remove(); const h = el.querySelector('#sfHint'); if (h) h.remove(); }, 500); }
    } else if (!game.over && !document.hidden) {
      game.el0 += dt;
      const fallInt = Math.max(0.16, 0.85 - game.el0 * 0.0055);   // 28/11: più calma, il massimo arriva dopo circa 2 minuti
      me.update(dt, fallInt); if (bot) { bot.update(dt); op.update(dt, fallInt); }
    }
    for (const [b, cv] of [[me, cm], [op, co]]) {
      if (b.shake > 0) { b.shake -= dt; cv.style.transform = `translate(${(Math.random() - 0.5) * 8}px,${(Math.random() - 0.5) * 6}px)`; } else cv.style.transform = '';
    }
    draw(cm, me, true); draw(co, op, false);
    pm.textContent = pendTxt(me); po.textContent = pendTxt(op);
    if (net) netTick(t);
    game.raf = requestAnimationFrame(loop);
  };
  game.raf = requestAnimationFrame(loop);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function stopGame() {
  if (!game) return;
  cancelAnimationFrame(game.raf); removeEventListener('keydown', game.onKey);
  game.el.remove(); game = null;
}
function end(win, quit = false, gone = false) {
  if (!game || game.over) return;
  game.over = true;
  if (game.on) return endOnline(win, quit, gone);
  if (game.cpu) return endCpu(win, quit);
  const s = st(), lv = s.lv;
  let coins;
  if (win) { coins = 30 + lv * 10; s.w++; s.lv = Math.min(10, lv + 1); s.best = Math.max(s.best || 1, s.lv); X.sfx.win(); }
  else { coins = quit ? 0 : 10; s.l++; X.sfx.lose(); }
  X.save.coins += coins; X.persist(); X.coinsUI();
  const line = win
    ? (lv >= 10 ? L`Basta, mi arrendo! Sei il campione della Sfida EDT… ma la prossima volta porto i rinforzi.` : L`Non è possibile! Mi hai sommerso di multe… La prossima volta non sarò così buona: livello ${lv + 1}!`)
    : (quit ? L`Scappi già? Lo sapevo, voi motociclisti scappate sempre.` : L`Verbale chiuso! Schermo pieno, partita finita. Ritenta, se hai il coraggio.`);
  setTimeout(() => {
    stopGame();
    X.showCard(`<h2>${win ? L`Hai vinto!` : L`Hai perso`}</h2>${X.speakerHTML('forestale', line)}
      ${coins ? `<p>${L`Premio`}: <b>+${coins}</b> ${L`monete`}.</p>` : ''}
      <div class="row"><button id="sfOut" class="btn btn-gray">${L`Basta così`}</button><button id="sfAgain" class="btn btn-play">${L`Rivincita`}</button></div>`,
    { sfOut: () => { X.hideCard(); X.refreshHome(); }, sfAgain: () => { X.sfx.click(); X.hideCard(); start(); } });
  }, quit ? 0 : 1400);
}

// partita contro un pilota EDT guidato dal computer (quando in coda non arriva nessuno): premio come la Forestale, niente classifica online
const CPU = [['mirco', 'Mirco'], ['costa', 'Costa'], ['purcello', 'Purcello'], ['svetlana', 'Svetlana'], ['renard', 'Renard'], ['miti', 'Miti']];
function cpuFoe() {
  const [id, short] = CPU[Math.floor(Math.random() * CPU.length)], s = st();
  return { id, short, name: short + ' (CPU)', lv: Math.max(2, Math.min(8, (s.best || 1) + Math.floor(Math.random() * 3) - 1)) };
}
function endCpu(win, quit) {
  const cpu = game.cpu, s = st();
  const coins = win ? 30 + cpu.lv * 10 : quit ? 0 : 10;
  if (win) { s.w++; X.sfx.win(); } else { s.l++; X.sfx.lose(); }
  X.save.coins += coins; X.persist(); X.coinsUI();
  const line = win ? L`Va bene, va bene… hai vinto tu. Ma era solo il riscaldamento!` : quit ? L`Già finito? Il giro easy non era poi così easy.` : L`Schermo pieno! Te l'avevo detto che era un giro easy.`;
  setTimeout(() => {
    stopGame();
    X.showCard(`<h2>${win ? L`Hai vinto!` : L`Hai perso`}</h2>${X.speakerHTML(cpu.id, line)}
      ${coins ? `<p>${L`Premio`}: <b>+${coins}</b> ${L`monete`}.</p>` : ''}
      <p class="mini-tip">${L`Era un pilota guidato dal computer: le partite contro il computer non contano nella classifica online.`}</p>
      <div class="row"><button id="sfOut" class="btn btn-gray">${L`Basta così`}</button><button id="sfAgain" class="btn btn-play">${L`Cerca ancora`}</button></div>`,
    { sfOut: () => { X.hideCard(); X.refreshHome(); }, sfAgain: () => { X.sfx.click(); X.hideCard(); searchOpponent(); } });
  }, quit ? 0 : 1400);
}

// ---------------- online 1 contro 1 (Firebase Realtime Database, progetto edt-kingdom) ----------------
// Ogni sfida è /sfide/<id>: t, seed, a {n}, b {n}; durante la partita sa/sb (campo), ga/gb (multe mandate in totale),
// fa/fb (ha perso o è uscito), r (id della rivincita). Lettura dal vivo con EventSource, scrittura con fetch.
const DB = 'https://edt-kingdom-default-rtdb.europe-west1.firebasedatabase.app/sfide/';
let net = null;          // { id, role, foe, es, m (copia dei dati), sent, recv, last, lastPut, seen }
const myName = () => (X.nick() || L`Pilota`).slice(0, 18);
const newId = () => Array.from({ length: 8 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join('');
const req = (path, method, val) => fetch(DB + path + '.json', { method, body: val === undefined ? undefined : JSON.stringify(val) }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
function netPut(k, v) { if (net) req(net.id + '/' + k, 'PUT', v).catch(() => {}); }
function listen(id, onChange) {
  const es = new EventSource(DB + id + '.json'), box = { m: {} };
  const set = (path, data, merge) => {
    const keys = path.split('/').filter(Boolean);
    if (!keys.length) { box.m = merge ? { ...box.m, ...data } : (data || {}); return; }
    let o = box.m; for (const k of keys.slice(0, -1)) o = o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {};
    const last = keys[keys.length - 1];
    if (merge) o[last] = { ...(o[last] || {}), ...data }; else if (data === null) delete o[last]; else o[last] = data;
  };
  for (const ev of ['put', 'patch']) es.addEventListener(ev, (e) => { try { const d = JSON.parse(e.data); set(d.path, d.data, ev === 'patch'); onChange(box.m); } catch { /* */ } });
  return es;
}
const closeNet = () => { if (net && net.es) net.es.close(); net = null; };
const linkOf = (id) => location.origin + location.pathname + '?duello=' + id;

async function createChallenge(prevId = null, foe = null) {
  closeNet();
  const id = newId(), seed = (Math.random() * 1e9) | 0;
  try { await req(id, 'PUT', { t: Date.now(), seed, a: { n: myName() } }); } catch { X.showCard(`<h2>${L`Sfida EDT`}</h2><p>${L`Niente rete: per sfidare un amico serve internet.`}</p><div class="row"><button id="sfOk" class="btn btn-play">Ok</button></div>`, { sfOk: X.hideCard }); return; }
  if (prevId) req(prevId + '/r', 'PUT', id).catch(() => {});
  const url = linkOf(id), msg = L`🥊 ${myName()} ti sfida a EDT Kingdom! Apri il link e accetta, si gioca subito uno contro uno: ${url}`;
  net = { id, role: 'a', seed, es: null };
  net.es = listen(id, (m) => { if (m.b && m.b.n && net && net.id === id && !game) { X.hideCard(); start({ seed, foe: String(m.b.n).slice(0, 18) }); } });
  const cancel = () => { X.sfx.click(); req(id, 'DELETE').catch(() => {}); closeNet(); X.hideCard(); };
  X.showCard(`<h2>${foe ? L`Rivincita` : L`Sfida un amico`}</h2>
    <p>${foe ? L`Aspetto che <b>${esc(foe)}</b> accetti la rivincita…` : L`Manda il link a un amico: appena lo apre e accetta, si parte.`}</p>
    ${foe ? '' : `<div class="sf-link">${esc(url)}</div>
    <div class="row"><a class="btn sf-wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp</a>${navigator.share ? `<button id="sfShare" class="btn btn-play">${L`Condividi`}</button>` : `<button id="sfCopy" class="btn btn-play">${L`Copia link`}</button>`}</div>`}
    <p class="sf-wait"><i></i>${L`In attesa dell'avversario…`}</p>
    <div class="row"><button id="sfCancel" class="btn btn-gray">${L`Annulla`}</button></div>`,
  { sfCancel: cancel, sfShare: () => navigator.share({ text: msg }).catch(() => {}), sfCopy: () => { try { navigator.clipboard.writeText(url); } catch { /* */ } X.sfx.click(); } });
}

// chi apre il link della sfida
export function readLink() {
  let id = null;
  try { id = new URLSearchParams(location.search).get('duello'); } catch { /* */ }
  if (!id || !/^[a-z0-9]{6,12}$/.test(id)) return false;
  try { history.replaceState(null, '', location.pathname); } catch { /* */ }
  joinChallenge(id);
  return true;
}
async function joinChallenge(id, direct = false) {
  let d = null;
  try { d = await req(id, 'GET'); } catch { /* */ }
  const ok = (t) => direct === 'cerca' ? searchOpponent() : X.showCard(`<h2>${L`Sfida EDT`}</h2><p>${t}</p><div class="row"><button id="sfOk" class="btn btn-play">Ok</button></div>`, { sfOk: X.hideCard });
  if (!d || !d.a) return ok(L`Questa sfida non c'è più: chiedi all'amico di mandarne un'altra.`);
  if (d.b) return ok(L`Questa sfida è già cominciata con qualcun altro.`);
  if (Date.now() - (d.t || 0) > 2 * 3600e3) return ok(L`Questa sfida è scaduta: chiedi all'amico di mandarne un'altra.`);
  const foe = String(d.a.n || L`Pilota`).slice(0, 18);
  const accept = async () => {
    X.sfx.click();
    const k = newId();
    try {
      await req(id + '/b', 'PUT', { n: myName(), k });
      await new Promise((r) => setTimeout(r, 500));
      const b = await req(id + '/b', 'GET');
      if (!b || b.k !== k) { if (direct === 'cerca') return searchOpponent(); return ok(L`Questa sfida è già cominciata con qualcun altro.`); }
    } catch { return ok(L`Niente rete: per sfidare un amico serve internet.`); }
    closeNet();
    net = { id, role: 'b', seed: d.seed, es: null };
    net.es = listen(id, onNet);
    X.hideCard(); start({ seed: d.seed, foe });
  };
  if (direct) return accept();
  X.showCard(`<h2>${L`Sfida EDT`}</h2>${X.speakerHTML('gabbah', L`<b>${esc(foe)}</b> ti sfida uno contro uno! Cadono due pezzi alla volta: <b>tocca</b> per girarli, <b>trascina</b> per spostarli, <b>tira giù</b> per sganciarli. Tre uguali attaccati scoppiano e gli mandano multe. Perde chi arriva in cima.`)}
    <div class="row"><button id="sfNo" class="btn btn-gray">${L`No grazie`}</button><button id="sfYes" class="btn btn-play">${L`Accetta!`}</button></div>`,
  { sfNo: X.hideCard, sfYes: accept });
}
function netStart(me, op) {
  Object.assign(net, { me, op, sent: 0, recv: 0, last: performance.now(), lastPut: 0, seen: '', rematch: null });
  if (net.role === 'a') { net.es.close(); net.es = listen(net.id, onNet); }
  me.sendHook = (n) => { net.sent += n; netPut('g' + net.role, net.sent); };
}
function onNet(m) {
  if (!net) return;
  const f = net.role === 'a' ? 'b' : 'a';
  net.m = m;
  if (m.r && !net.rematch && (!game || game.over)) { net.rematch = m.r; showRematch(); }
  if (!game || game.on == null) return;
  if (m['s' + f] && net.op) { net.op.load(m['s' + f]); net.last = performance.now(); }
  const g = +m['g' + f] || 0;
  if (g > net.recv && net.me) { net.me.pend += g - net.recv; net.recv = g; }
  if (m['f' + f] && !game.over) end(true);
}
function netTick(t) {
  if (!net || !game || game.pause) return;
  const sn = net.me.snap();
  if (sn !== net.seen && t - net.lastPut > 140) { net.seen = sn; net.lastPut = t; netPut('s' + net.role, sn); }
  if (!game.over && t - net.last > 25000) end(true, false, true);   // l'altro è sparito
}
let endCard = null;
function endOnline(win, quit, gone) {
  const s = st();
  const coins = win ? (gone ? 20 : 60) : quit ? 0 : 15;
  if (win) s.ow = (s.ow || 0) + 1; else s.ol = (s.ol || 0) + 1;
  if (win && X.nick()) X.RANK.duelSubmit(s.ow, X.riderTag()).catch(() => {});
  X.save.coins += coins; X.persist(); X.coinsUI();
  if (win) X.sfx.win(); else X.sfx.lose();
  const foe = game.op.name, id = net && net.id;
  if (net && net.role === 'a') setTimeout(() => { if (!net || net.id !== id) req(id, 'DELETE').catch(() => {}); }, 120000);
  const text = win ? (gone ? L`<b>${esc(foe)}</b> è sparito: vittoria a tavolino.` : L`Hai sommerso <b>${esc(foe)}</b> di multe!`)
    : (quit ? L`Ti sei ritirato.` : L`<b>${esc(foe)}</b> ti ha riempito lo schermo.`);
  endCard = () => X.showCard(`<h2>${win ? L`Hai vinto!` : L`Hai perso`}</h2><p>${text}</p>
      ${coins ? `<p>${L`Premio`}: <b>+${coins}</b> ${L`monete`}.</p>` : ''}
      <p class="sf-lv">${L`Online`}: ${L`vinte`} ${s.ow || 0} · ${L`perse`} ${s.ol || 0}</p>
      <div class="row"><button id="sfOut" class="btn btn-gray">${L`Basta così`}</button>${gone ? '' : `<button id="sfAgain" class="btn btn-play">${L`Rivincita`}</button>`}</div>`,
  { sfOut: () => { closeNet(); X.hideCard(); X.refreshHome(); }, sfAgain: () => { X.sfx.click(); const prev = net && net.id; createChallenge(prev, foe); } });
  setTimeout(() => { stopGame(); endCard(); if (net && net.rematch) showRematch(); }, quit ? 0 : 1400);
}
function showRematch() {
  if (game || !net || !net.rematch) return;
  const id = net.rematch, foe = net.op ? net.op.name : '';
  X.showCard(`<h2>${L`Rivincita`}</h2><p>${L`<b>${esc(foe)}</b> vuole la rivincita!`}</p>
    <div class="row"><button id="sfNo" class="btn btn-gray">${L`No grazie`}</button><button id="sfYes" class="btn btn-play">${L`Accetta!`}</button></div>`,
  { sfNo: () => { closeNet(); X.hideCard(); X.refreshHome(); }, sfYes: () => { closeNet(); joinChallenge(id, true); } });
}

// classifica delle vittorie online (foglio Kingdom, percorso 15)
async function loadDuelRank() {
  const box = () => document.getElementById('sfRank');
  let list;
  try { list = await X.RANK.duelTop(); } catch { if (box()) box().innerHTML = `<p class="rkload">${L`Niente rete: la classifica torna quando sei online.`}</p>`; return; }
  if (!box()) return;
  const me = (X.nick() || '').toLowerCase(), rows = list.sort((a, b) => b.wins - a.wins).slice(0, 5);
  box().innerHTML = rows.length
    ? `<small class="mini-rk-h">${L`Classifica Sfida online · vittorie`}</small>` + rows.map((e, i) => `<div class="rk${String(e.name).toLowerCase() === me ? ' me' : ''}"><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="nm">${esc(e.name)}</span><b>${e.wins}</b></div>`).join('')
    : `<p class="rkload">${L`Nessuno ha ancora vinto una Sfida online: il primo posto è libero!`}</p>`;
}

// avversario a caso: chi cerca si mette in /cerca/<id> con la sua sfida; chi arriva dopo la prende
const CERCA = 'https://edt-kingdom-default-rtdb.europe-west1.firebasedatabase.app/cerca/';
const creq = (path, method, val) => fetch(CERCA + path + '.json', { method, body: val === undefined ? undefined : JSON.stringify(val) }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
let seek = null;
function stopSeek(del = true) { if (!seek) return; clearInterval(seek.iv); if (del) { creq(seek.id, 'DELETE').catch(() => {}); } seek = null; }
async function freshList() {
  const all = (await req2()) || {}, now = Date.now(), out = [];
  for (const [id, v] of Object.entries(all)) {
    if (!v || now - (v.t || 0) > 30000) { creq(id, 'DELETE').catch(() => {}); continue; }   // pulizia di chi non cerca più
    out.push({ id, ...v });
  }
  return out;
}
const req2 = () => fetch(CERCA.slice(0, -1) + '.json').then((r) => r.json());
async function searchOpponent() {
  stopSeek(); closeNet();
  const noNet = () => X.showCard(`<h2>${L`Sfida EDT`}</h2><p>${L`Niente rete: per sfidare un amico serve internet.`}</p><div class="row"><button id="sfOk" class="btn btn-play">Ok</button></div>`, { sfOk: X.hideCard });
  let list;
  try { list = await freshList(); } catch { return noNet(); }
  const other = list.filter((e) => e.s).sort((a, b) => a.t - b.t)[0];
  if (other) { creq(other.id, 'DELETE').catch(() => {}); return joinChallenge(other.s, 'cerca'); }
  // nessuno: mi metto in coda con una sfida mia
  const id = newId(), seed = (Math.random() * 1e9) | 0;
  try { await req(id, 'PUT', { t: Date.now(), seed, a: { n: myName() } }); await creq(id, 'PUT', { t: Date.now(), s: id, n: myName() }); } catch { return noNet(); }
  net = { id, role: 'a', seed, es: null };
  net.es = listen(id, (m) => { if (net) net.m = m; if (m.b && m.b.n && net && net.id === id && !game) { stopSeek(); X.hideCard(); start({ seed, foe: String(m.b.n).slice(0, 18) }); } });
  const t0 = Date.now();
  seek = { id, iv: setInterval(async () => {
    if (!seek || seek.id !== id) return;
    creq(id + '/t', 'PUT', Date.now()).catch(() => {});
    try {   // se anche un altro è in coda, quello con l'id più piccolo aspetta e l'altro lo raggiunge
      const l = await freshList(), o = l.find((e) => e.id !== id && e.s && e.id < id);
      if (o && seek && seek.id === id && !(net && net.m && net.m.b)) { stopSeek(); req(id, 'DELETE').catch(() => {}); closeNet(); creq(o.id, 'DELETE').catch(() => {}); return joinChallenge(o.s, 'cerca'); }
    } catch { /* */ }
    const el = document.getElementById('sfSecs'); if (el) el.textContent = Math.round((Date.now() - t0) / 1000);
    if (Date.now() - t0 > 17000 && seek && seek.id === id && !(net && net.m && net.m.b) && !game) {   // nessuno in giro: parte un pilota EDT guidato dal computer
      stopSeek(); req(id, 'DELETE').catch(() => {}); closeNet();
      const cpu = cpuFoe();
      X.showCard(`<h2>${L`Nessuno online`}</h2>${X.speakerHTML(cpu.id, L`Non c'è nessuno in giro adesso… ti sfido io! Sono guidato dal computer, ma non farò sconti.`)}
        <div class="row"><button id="sfCancel" class="btn btn-gray">${L`No grazie`}</button><button id="sfCpu" class="btn btn-play">${L`Si parte!`}</button></div>`,
      { sfCancel: () => { X.sfx.click(); X.hideCard(); }, sfCpu: () => { X.sfx.click(); X.hideCard(); start({ seed: (Math.random() * 1e9) | 0, cpu }); } });
    }
  }, 4000) };
  const cancel = () => { X.sfx.click(); stopSeek(); req(id, 'DELETE').catch(() => {}); closeNet(); X.hideCard(); };
  X.showCard(`<h2>${L`Cerca avversario`}</h2>
    <p>${L`Cerco qualcuno che vuole fare una Sfida adesso… appena arriva si parte.`}</p>
    <p class="sf-wait"><i></i>${L`In attesa dell'avversario…`} <small><span id="sfSecs">0</span> s</small></p>
    <p class="mini-tip">${L`Se entro 20 secondi non arriva nessuno, ti sfida un pilota EDT guidato dal computer.`}</p>
    <div class="row"><button id="sfCancel" class="btn btn-gray">${L`Annulla`}</button><button id="sfBot" class="btn btn-play">${L`Gioca con la Forestale`}</button></div>`,
  { sfCancel: cancel, sfBot: () => { cancel(); start(); } });
}
export { Board, Bot };   // per tools/sfsim.mjs
