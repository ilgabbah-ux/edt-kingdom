// Minigiochi "Pausa": ogni 5 livelli nuovi si sblocca una partita a uno dei due minigiochi (a rotazione, uno al giorno).
// Premi solo in monete (niente stelle: il regno non si sballa). Classifica della settimana sul percorso 16.
import { L } from './i18n.js';
import { CHARS } from './kingdom.js';

let X = null;
export const MINI_EVERY = 5;
const GAMES = ['trapano', 'memory', 'fuga'];
const NAMES = () => ({ trapano: L`Il trapano di Gusta`, memory: L`Memory dei piloti`, fuga: L`Fuga dalla Forestale` });
const PLAY = () => ({ trapano: playTrapano, memory: playMemory, fuga: playFuga });
const WHO = { trapano: 'gusta', memory: 'gabbah', fuga: 'forestale' };
const ICONS = { trapano: 'b_trapano', memory: 'c_gabbah', fuga: 'forestale' };
const dayNo = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
// i giochi si alternano a ogni tappa (prima andavano a giorni: chi giocava a giorni alterni vedeva sempre lo stesso)
export const todayGame = () => GAMES[(((X && X.save.mini && X.save.mini.plays) || 0) + 1) % GAMES.length];
const weekNo = () => Math.floor((Date.now() / 86400000 + 3) / 7);   // settimane che iniziano il lunedì (come la squadra)

function st() {
  const s = X.save;
  if (!s.mini) s.mini = { ready: s.level > MINI_EVERY, best: {}, wk: weekNo(), pts: 0, plays: 0 };
  if (s.mini.wk !== weekNo()) { s.mini.wk = weekNo(); s.mini.pts = 0; }
  return s.mini;
}
export function initMini(deps) { X = deps; st(); }
export const miniReady = () => !!st().ready;
// chiamata quando si vince per la prima volta il livello n
export function miniOnWin(n) { if (n % MINI_EVERY === 0) { st().ready = true; st().intro = 0; X.persist(); } }
// la tappa va presentata da sola una volta, appena si torna sulla mappa
export const miniAuto = () => !!st().ready && !st().intro;
export const miniLeft = (level) => { const next = Math.ceil(level / MINI_EVERY) * MINI_EVERY; return Math.max(1, next - level + 1); };

let raf = 0, timer = 0, alive = false;
function stop() { alive = false; cancelAnimationFrame(raf); clearInterval(timer); raf = 0; timer = 0; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------- tappa obbligata: presentazione ----------------
export function openMiniStage() {
  stop();
  const m = st(), g = todayGame(), nm = NAMES();
  if (!m.intro) { m.intro = 1; X.persist(); }
  const talk = {
    trapano: L`Alt! Ogni <b>${MINI_EVERY} livelli</b> si passa dal mio banco. Prima di ripartire mi devi chiodare una gomma: è un attimo, e ti pago in monete.`,
    memory: L`Fermi tutti! Ogni <b>${MINI_EVERY} livelli</b> c'è la <b>tappa minigioco</b>. Prima di ripartire vediamo se ti ricordi le facce della squadra: ti pago in monete.`,
    fuga: L`Fermo lì! Moto senza targa sul sentiero: favorisca i documenti… Come sarebbe <b>che scappa</b>?!`,
  }[g];
  const how = {
    trapano: L`Tocca <b>TRAPANA!</b> quando la lancetta è nel verde. 10 chiodi, 3 errori al massimo.`,
    memory: L`Gira le carte e trova le <b>8 coppie</b> di piloti in 60 secondi.`,
    fuga: L`Tocca lo schermo per <b>saltare</b> i sassi e prendere le birre. Resisti <b>30 secondi</b> senza farti prendere.`,
  }[g];
  X.showCard(`<h2>${L`Tappa minigioco`}</h2>${X.speakerHTML(WHO[g], talk)}
    <div class="mini-today"><span style="background-image:${X.I(ICONS[g])}"></span><b>${nm[g]}<small>${how}</small></b></div>
    <p class="mini-tip">${L`Più punti fai, più monete vinci. Finita la tappa si riparte con i livelli.`}</p>
    <div class="row"><button id="mClose" class="btn btn-gray">${L`Dopo`}</button><button id="mGo" class="btn btn-play">${L`Gioca!`}</button></div>`,
  { mClose: X.hideCard, mGo: () => { X.sfx.click(); PLAY()[g](); } });
}

// ---------------- scheda dei minigiochi ----------------
export function openMiniHub() {
  stop();
  const m = st(), g = todayGame(), nm = NAMES();
  const ready = m.ready;
  const info = ready
    ? L`<p>C'è una <b>tappa minigioco</b> da giocare: oggi tocca a <b>${nm[g]}</b>. Più punti fai, più monete porti a casa.</p>`
    : L`<p>La tappa minigioco arriva <b>ogni ${MINI_EVERY} livelli</b> nuovi. Ti mancano <b>${miniLeft(X.save.level)}</b> livelli.</p>`;
  X.showCard(`<h2>${L`Minigiochi`}</h2>${info}
    <div class="mini-today"><span style="background-image:${X.I(ICONS[g])}"></span><b>${nm[g]}<small>${L`record`}: ${m.best[g] || 0} · ${L`questa settimana`}: ${m.pts || 0} ${L`punti`}</small></b></div>
    <div class="mini-rank" id="miniRank"><p class="rkload">${L`Chiedo la classifica della settimana…`}</p></div>
    <div class="row"><button id="mClose" class="btn btn-gray">${L`Chiudi`}</button>${ready ? `<button id="mGo" class="btn btn-play">${L`Gioca!`}</button>` : ''}</div>`,
  { mClose: X.hideCard, mGo: () => { X.sfx.click(); PLAY()[g](); } });
  loadRank();
}
async function loadRank() {
  const box = () => document.getElementById('miniRank');
  let list;
  try { list = await X.RANK.miniTop(); } catch { if (box()) box().innerHTML = `<p class="rkload">${L`Niente rete: la classifica torna quando sei online.`}</p>`; return; }
  if (!box()) return;
  const w = weekNo(), me = (X.RANK.getNick() || '').toLowerCase();
  const rows = list.filter((e) => e.w === w).sort((a, b) => b.pts - a.pts).slice(0, 5);
  box().innerHTML = rows.length
    ? `<small class="mini-rk-h">${L`Classifica della settimana`}</small>` + rows.map((e, i) => `<div class="rk${String(e.name).toLowerCase() === me ? ' me' : ''}"><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><b>${esc(e.name)}</b><span class="st">${e.pts}</span></div>`).join('')
    : `<p class="rkload">${L`Questa settimana non ha ancora giocato nessuno: il primo posto è libero!`}</p>`;
}

// ---------------- fine partita: premio ----------------
function finish(game, score, line) {
  stop();
  const m = st(), nm = NAMES();
  const record = score > (m.best[game] || 0);
  if (record) m.best[game] = score;
  const coins = 20 + Math.round(score / 2) + (record && m.plays > 0 ? 25 : 0);
  m.ready = false; m.plays = (m.plays || 0) + 1; m.pts = (m.pts || 0) + score;
  X.save.coins += coins; X.persist(); X.coinsUI();
  X.sfx.win(); setTimeout(() => X.sfx.coin(), 500);
  if (X.RANK.getNick()) X.RANK.miniSubmit(weekNo(), m.pts, X.riderTag()).catch(() => {});
  X.showCard(`<h2>${nm[game]}</h2>${X.speakerHTML(WHO[game], line)}
    <div class="mini-res"><b>${score}</b><small>${L`punti`}${record ? ' · ' + L`nuovo record!` : ''}</small></div>
    <p>${L`Premio`}: <b>+${coins}</b> ${L`monete`}. ${L`Tappa superata: si riparte! La prossima arriva tra ${MINI_EVERY} livelli.`}</p>
    <div class="row"><button id="mOk" class="btn btn-play">${L`Avanti`}</button></div>`, { mOk: () => { X.hideCard(); X.refreshHome(); } });
}

// ---------------- 1) Il trapano di Gusta: ferma la barra nel verde ----------------
function playTrapano() {
  stop(); alive = true;
  const TOT = 10, MAXERR = 3;
  let done = 0, err = 0, score = 0, pos = 0, dir = 1, last = 0, lock = false;
  X.showCard(`<h2>${L`Il trapano di Gusta`}</h2>
    <p class="mini-tip">${L`Tocca <b>TRAPANA!</b> quando la lancetta è nel verde. Al centro vale di più. Tre errori e la gomma è da buttare.`}</p>
    <div class="trap-scene" style="background-image:${X.I('mg_banco')}"><div class="trap-tyre" style="background-image:${X.I('o_chiodata1')}"><div id="trStuds"></div></div></div>
    <div class="trap-bar"><i id="trZone"></i><i id="trCore"></i><em id="trPin"></em></div>
    <div class="trap-info"><span id="trDone">0/${TOT}</span><span id="trErr">${'🔩'.repeat(MAXERR)}</span><span id="trScore">0</span></div>
    <div class="row"><button id="trGo" class="btn btn-play">${L`TRAPANA!`}</button></div>`, {});
  const zone = document.getElementById('trZone'), core = document.getElementById('trCore'), pin = document.getElementById('trPin');
  const zw = () => Math.max(13, 30 - done * 1.8);            // larghezza del verde in %
  const speed = () => 62 + done * 9;                           // % al secondo
  let zc = 50;
  const place = () => { zc = 22 + Math.random() * 56; const w = zw(); zone.style.left = (zc - w / 2) + '%'; zone.style.width = w + '%'; core.style.left = (zc - w / 6) + '%'; core.style.width = (w / 3) + '%'; };
  place();
  const studs = document.getElementById('trStuds');
  const tick = (t) => {
    if (!alive || !document.getElementById('trPin')) { stop(); return; }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (!lock) { pos += dir * speed() * dt; if (pos >= 100) { pos = 100; dir = -1; } if (pos <= 0) { pos = 0; dir = 1; } pin.style.left = pos + '%'; }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const hit = () => {
    if (lock || !alive) return;
    const w = zw(), d = Math.abs(pos - zc);
    lock = true;
    if (d <= w / 2) {
      const perfect = d <= w / 6;
      done += 1; score += perfect ? 15 : 10;
      X.sfx.hammer(); if (perfect) X.sfx.star();
      const a = (done - 1) / TOT * Math.PI * 2 - Math.PI / 2;
      const s = document.createElement('i'); s.style.left = (50 + Math.cos(a) * 34) + '%'; s.style.top = (50 + Math.sin(a) * 34) + '%'; if (perfect) s.className = 'gold'; studs.appendChild(s);
      pin.classList.add('ok');
    } else { err += 1; X.sfx.bad(); pin.classList.add('ko'); }
    document.getElementById('trDone').textContent = `${done}/${TOT}`;
    document.getElementById('trErr').textContent = '🔩'.repeat(MAXERR - err) + '✖️'.repeat(err);
    document.getElementById('trScore').textContent = score;
    setTimeout(() => {
      if (!alive) return;
      pin.classList.remove('ok', 'ko');
      if (done >= TOT || err >= MAXERR) {
        const line = done >= TOT ? (err === 0 ? L`Dieci chiodi su dieci! Questa gomma morde anche il ghiaccio.` : L`Gomma chiodata! Più ignorante è la modifica, meglio va.`) : L`Tre buchi storti… questa gomma la usiamo come fioriera.`;
        finish('trapano', score, line); return;
      }
      place(); lock = false;
    }, 420);
  };
  const b = document.getElementById('trGo'); b.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); hit(); };
}

// ---------------- 2) Memory dei piloti: trova le coppie prima che scada il tempo ----------------
function playMemory() {
  stop(); alive = true;
  const PAIRS = 8, TIME = 60;
  const pool = Object.keys(CHARS).filter((k) => !/^forestale/.test(k) && CHARS[k] && CHARS[k].img && /^c_/.test(CHARS[k].img));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const ids = pool.slice(0, PAIRS), deck = [...ids, ...ids];
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  let open = [], found = 0, left = TIME, busy = false, started = false;
  X.showCard(`<h2>${L`Memory dei piloti`}</h2>
    <p class="mini-tip">${L`Trova le <b>${PAIRS} coppie</b> di piloti prima che scada il tempo. Ogni secondo che avanza vale un punto.`}</p>
    <div class="mem-info"><span id="mmFound">0/${PAIRS}</span><span id="mmName"></span><span id="mmTime">${TIME}</span></div>
    <div class="mem-grid">${deck.map((id, i) => `<button class="mem-card" data-i="${i}"><i style="background-image:${X.I(CHARS[id].img)}"></i></button>`).join('')}</div>`, {});
  const end = () => {
    const complete = found >= PAIRS, score = found * 10 + (complete ? left : 0);
    finish('memory', score, complete ? L`Li conosci tutti! Con una memoria così la Forestale non ti frega più.` : L`Tempo scaduto! Hai bevuto troppo per ricordarti le facce.`);
  };
  const start = () => { if (started) return; started = true; timer = setInterval(() => { if (!alive || !document.getElementById('mmTime')) { stop(); return; } left -= 1; document.getElementById('mmTime').textContent = left; if (left <= 0) end(); }, 1000); };
  document.querySelectorAll('.mem-card').forEach((c) => {
    c.onpointerdown = (e) => {
      e.preventDefault(); e.stopPropagation();
      if (busy || !alive || c.classList.contains('up') || c.classList.contains('ok')) return;
      start(); X.sfx.swap(); c.classList.add('up'); open.push(c);
      if (open.length < 2) return;
      const [a, b] = open, ia = deck[+a.dataset.i], ib = deck[+b.dataset.i];
      if (ia === ib) {
        a.classList.add('ok'); b.classList.add('ok'); open = []; found += 1; X.sfx.star();
        document.getElementById('mmFound').textContent = `${found}/${PAIRS}`;
        document.getElementById('mmName').textContent = CHARS[ia].name || '';
        if (found >= PAIRS) setTimeout(() => { if (alive) end(); }, 500);
      } else {
        busy = true; X.sfx.bad();
        setTimeout(() => { a.classList.remove('up'); b.classList.remove('up'); open = []; busy = false; }, 650);
      }
    };
  });
}

// ---------------- 3) Fuga dalla Forestale: salta i sassi, prendi le birre, non farti prendere ----------------
function playFuga() {
  stop(); alive = true;
  const DUR = 30, LIVES = 3;
  X.showCard(`<h2>${L`Fuga dalla Forestale`}</h2>
    <p class="mini-tip">${L`Tocca la pista per <b>saltare</b>. I sassi ti rallentano e la Forestale si avvicina: tre botte e ti prende.`}</p>
    <div class="fuga-run" id="fgRun" style="background-image:${X.I('mg_fuga')}"><div class="fg-ground" id="fgGround"></div>
      <i class="fg-cop" id="fgCop" style="background-image:${X.I('forestale')}"></i>
      <i class="fg-moto" id="fgMoto" style="background-image:${X.I('fx_moto')}"></i>
      <div id="fgThings"></div><b class="fg-msg" id="fgMsg"></b></div>
    <div class="trap-info"><span id="fgTime">${DUR}s</span><span id="fgLife">${'⛑️'.repeat(LIVES)}</span><span id="fgScore">0</span></div>
    <div class="row"><button id="fgJump" class="btn btn-play">${L`SALTA!`}</button></div>`, {});
  const run = document.getElementById('fgRun'), moto = document.getElementById('fgMoto'), cop = document.getElementById('fgCop');
  const things = document.getElementById('fgThings'), ground = document.getElementById('fgGround');
  const W = () => run.clientWidth, H = () => run.clientHeight;
  const GY = 0.2;                       // altezza del terreno, frazione dell'altezza
  let y = 0, vy = 0, t0 = 0, last = 0, lives = LIVES, beers = 0, hits = 0, inv = 0, nextObs = 1.2, nextBeer = 2.2, scroll = 0, over = false;
  const list = [];
  const speed = (el) => 300 + el * 7;  // px al secondo, sale col tempo
  const spawn = (kind) => {
    const e = document.createElement('i');
    e.className = 'fg-' + kind;
    e.style.backgroundImage = X.I(kind === 'rock' ? (Math.random() < 0.5 ? 'o_sasso1' : 'o_sasso2') : 't0_birra');
    things.appendChild(e);
    list.push({ e, kind, x: W() + 30, y: kind === 'beer' ? 70 + Math.random() * 40 : 0, done: false });
  };
  const jump = () => { if (!alive || over) return; if (y <= 0.5) { vy = 720; X.sfx.swap(); } };
  const msg = (t) => { const m = document.getElementById('fgMsg'); if (m) { m.textContent = t; m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); } };
  const end = (escaped) => {
    over = true;
    const el = Math.min(DUR, (last - t0) / 1000);
    const score = Math.round(el * 3) + beers * 5 + (escaped ? 20 : 0) + (escaped && hits === 0 ? 10 : 0);
    if (!escaped) { X.sfx.bad(); moto.classList.add('caught'); }
    setTimeout(() => {
      if (!alive) return;
      const line = escaped
        ? (hits === 0 ? L`Sparito nel bosco senza un graffio… Questo verbale lo scrivo contro ignoti.` : L`Mi è scappato anche stavolta! La prossima volta porto il quad.`)
        : L`Preso! Documenti, libretto e quella birra la sequestro io.`;
      finish('fuga', score, line);
    }, escaped ? 300 : 900);
  };
  const tick = (t) => {
    if (!alive || !document.getElementById('fgRun')) { stop(); return; }
    if (!t0) t0 = t;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (over) return;
    const el = (t - t0) / 1000, sp = speed(el), w = W(), h = H(), gy = h * GY;
    // salto
    vy -= 2000 * dt; y = Math.max(0, y + vy * dt); if (y === 0 && vy < 0) vy = 0;
    const mx = w * 0.34, ms = Math.min(78, h * 0.42);
    moto.style.width = moto.style.height = ms + 'px';
    moto.style.left = mx + 'px'; moto.style.bottom = (gy - ms * 0.12 + y) + 'px';
    moto.classList.toggle('air', y > 0); moto.classList.toggle('blink', inv > 0);
    // terreno che scorre
    scroll = (scroll + sp * dt) % 64; ground.style.backgroundPositionX = (-scroll) + 'px';
    // la Forestale si avvicina a ogni botta
    const cs = Math.min(84, h * 0.46);
    cop.style.width = cop.style.height = cs + 'px';
    cop.style.left = (-cs * 0.35 + hits * (mx - cs * 0.35) / LIVES) + 'px'; cop.style.bottom = (gy - cs * 0.1 + Math.abs(Math.sin(el * 9)) * 4) + 'px';
    // nuovi sassi e birre
    nextObs -= dt; nextBeer -= dt;
    if (nextObs <= 0 && el < DUR - 1) { spawn('rock'); nextObs = Math.max(0.65, 1.5 - el * 0.025) + Math.random() * 0.7; }
    if (nextBeer <= 0 && el < DUR - 1) { spawn('beer'); nextBeer = 1.6 + Math.random() * 1.6; }
    if (inv > 0) inv -= dt;
    const rs = Math.min(44, h * 0.24), bs = Math.min(40, h * 0.22);
    for (const o of list) {
      if (o.done) continue;
      o.x -= sp * dt;
      const s = o.kind === 'rock' ? rs : bs;
      o.e.style.width = o.e.style.height = s + 'px';
      o.e.style.left = o.x + 'px'; o.e.style.bottom = (gy + o.y) + 'px';
      if (o.x < -60) { o.done = true; o.e.remove(); continue; }
      // urto: scatole un po' più strette delle immagini
      const ax = mx + ms * 0.2, aw = ms * 0.6, ay = gy + y, ah = ms * 0.6;
      const bx = o.x + s * 0.15, bw = s * 0.7, by = gy + o.y, bh = s * 0.75;
      if (ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by) {
        o.done = true; o.e.remove();
        if (o.kind === 'beer') { beers += 1; X.sfx.pop(); msg('+5 🍺'); }
        else if (inv <= 0) { hits += 1; lives -= 1; inv = 1.1; X.sfx.bad(); msg(L`Botta!`); run.classList.remove('shake'); void run.offsetWidth; run.classList.add('shake'); }
      }
    }
    const left = Math.max(0, DUR - el);
    document.getElementById('fgTime').textContent = Math.ceil(left) + 's';
    document.getElementById('fgLife').textContent = '⛑️'.repeat(Math.max(0, lives)) + '✖️'.repeat(LIVES - Math.max(0, lives));
    document.getElementById('fgScore').textContent = Math.round(el * 3) + beers * 5;
    if (lives <= 0) { end(false); return; }
    if (left <= 0) { end(true); return; }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const tap = (e) => { e.preventDefault(); e.stopPropagation(); jump(); };
  document.getElementById('fgJump').onpointerdown = tap;
  run.onpointerdown = tap;
}
