// Minigiochi "Pausa": ogni 5 livelli nuovi si sblocca una partita a uno dei due minigiochi (a rotazione, uno al giorno).
// Premi solo in monete (niente stelle: il regno non si sballa). Classifica della settimana sul percorso 16.
import { L } from './i18n.js';
import { CHARS } from './kingdom.js';

let X = null;
export const MINI_EVERY = 5;
const GAMES = ['trapano', 'memory', 'fuga', 'spina'];
const NAMES = () => ({ trapano: L`Il trapano di Gusta`, memory: L`Memory dei piloti`, fuga: L`Fuga dalla Forestale`, spina: L`Lo spillatore` });
const PLAY = () => ({ trapano: playTrapano, memory: playMemory, fuga: playFuga, spina: playSpina });
const WHO = { trapano: 'gusta', memory: 'gabbah', fuga: 'forestale', spina: 'purcello' };
const ICONS = { trapano: 'b_trapano', memory: 'c_gabbah', fuga: 'forestale', spina: 'b_spina11' };
const dayNo = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
// i giochi si alternano a ogni tappa (prima andavano a giorni: chi giocava a giorni alterni vedeva sempre lo stesso)
export const todayGame = () => GAMES[(((X && X.save.mini && X.save.mini.plays) || 0) + 1) % GAMES.length];
const weekNo = () => Math.floor((Date.now() / 86400000 + 3) / 7);   // settimane che iniziano il lunedì (come la squadra)

function st() {
  const s = X.save;
  if (!s.mini) s.mini = { ready: s.level > MINI_EVERY, best: {}, wk: weekNo(), pts: 0, plays: 0 };
  if (!s.mini.best) s.mini.best = {};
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
  stop(); practice = false;
  const m = st(), g = todayGame(), nm = NAMES();
  if (!m.intro) { m.intro = 1; X.persist(); }
  const talk = {
    trapano: L`Alt! Ogni <b>${MINI_EVERY} livelli</b> si passa dal mio banco. Prima di ripartire mi devi chiodare una gomma: è un attimo, e ti pago in monete.`,
    memory: L`Fermi tutti! Ogni <b>${MINI_EVERY} livelli</b> c'è la <b>tappa minigioco</b>. Prima di ripartire vediamo se ti ricordi le facce della squadra: ti pago in monete.`,
    fuga: L`Fermo lì! Moto senza targa sul sentiero: favorisca i documenti… Come sarebbe <b>che scappa</b>?!`,
    spina: L`Stasera al bancone ci sei tu! Ogni <b>${MINI_EVERY} livelli</b> si spilla: boccali pieni fino alla tacca, schiuma giusta e niente sprechi.`,
  }[g];
  const how = {
    trapano: L`Tocca <b>TRAPANA!</b> quando la lancetta è nel verde. 10 chiodi, 3 errori al massimo.`,
    memory: L`Gira le carte e trova le <b>8 coppie</b> di piloti in 60 secondi.`,
    fuga: L`Scappa nel bosco con la jeep alle spalle: tocca a <b>sinistra</b> o a <b>destra</b> per cambiare corsia, al <b>centro</b> per saltare i tronchi. Resisti <b>45 secondi</b>.`,
    spina: L`Tieni premuto <b>SPILLA</b> e lascia quando la birra arriva alla tacca. Se trabocca è un errore: tre e sei fuori.`,
  }[g];
  X.showCard(`<h2>${L`Tappa minigioco`}</h2>${X.speakerHTML(WHO[g], talk)}
    <div class="mini-today"><span style="background-image:${X.I(ICONS[g])}"></span><b>${nm[g]}<small>${how}</small></b></div>
    <p class="mini-tip">${L`Più punti fai, più monete vinci. Finita la tappa si riparte con i livelli.`}</p>
    <div class="row"><button id="mClose" class="btn btn-gray">${L`Dopo`}</button><button id="mGo" class="btn btn-play">${L`Gioca!`}</button></div>`,
  { mClose: X.hideCard, mGo: () => { X.sfx.click(); PLAY()[g](); } });
}

// 15/12: allenamento, si gioca quando si vuole (dalla scheda Minigiochi o con il link ?go=fuga) senza toccare la tappa
let practice = false;
export function tryMini(g) { if (!PLAY()[g]) return false; stop(); X.hideCard(); X.sfx.click(); practice = true; PLAY()[g](); return true; }
export const MINI_GAMES = GAMES;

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
    <small class="mini-rk-h">${L`Allenati (senza premi)`}</small>
    <div class="mini-try">${GAMES.map((k) => `<button id="mTry_${k}" style="background-image:${X.I(ICONS[k])}"><b>${nm[k]}</b></button>`).join('')}</div>
    <div class="row"><button id="mClose" class="btn btn-gray">${L`Chiudi`}</button>${ready ? `<button id="mGo" class="btn btn-play">${L`Gioca!`}</button>` : ''}</div>`,
  { mClose: X.hideCard, mGo: () => { X.sfx.click(); practice = false; PLAY()[g](); }, ...Object.fromEntries(GAMES.map((k) => ['mTry_' + k, () => tryMini(k)])) });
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
  stop(); closeStage();
  const m = st(), nm = NAMES();
  if (practice) {   // allenamento: solo il punteggio, niente monete, record, classifica o tappa
    practice = false; X.sfx.win();
    X.showCard(`<h2>${nm[game]}</h2>${X.speakerHTML(WHO[game], line)}
      <div class="mini-res"><b>${score}</b><small>${L`punti`} · ${L`allenamento`}</small></div>
      <div class="row"><button id="mOk" class="btn btn-gray">${L`Chiudi`}</button><button id="mAg" class="btn btn-play">${L`Rigioca`}</button></div>`,
    { mOk: X.hideCard, mAg: () => tryMini(game) });
    return;
  }
  const record = score > (m.best[game] || 0);
  if (record) m.best[game] = score;
  const coins = 20 + Math.round(score / 3) +   // 28/11: punteggi più alti coi combo, premio un po' più basso
    (record && m.plays > 0 ? 25 : 0);
  m.gp = m.gp || {}; m.gp[game] = (m.gp[game] || 0) + 1;
  m.ready = false; m.plays = (m.plays || 0) + 1; m.pts = (m.pts || 0) + score;
  X.save.coins += coins; X.persist(); X.coinsUI();
  X.sfx.win(); setTimeout(() => X.sfx.coin(), 500);
  if (X.RANK.getNick()) X.RANK.miniSubmit(weekNo(), m.pts, X.riderTag()).catch(() => {});
  X.showCard(`<h2>${nm[game]}</h2>${X.speakerHTML(WHO[game], line)}
    <div class="mini-res"><b>${score}</b><small>${L`punti`}${record ? ' · ' + L`nuovo record!` : ''}</small></div>
    <p>${L`Premio`}: <b>+${coins}</b> ${L`monete`}. ${L`Tappa superata: si riparte! La prossima arriva tra ${MINI_EVERY} livelli.`}</p>
    <div class="row"><button id="mOk" class="btn btn-play">${L`Avanti`}</button></div>`, { mOk: () => { X.hideCard(); X.refreshHome(); } });
}

// 29/11: i minigiochi girano a schermo intero, con una prova guidata prima di partire
function closeStage() { const o = document.getElementById('mgStage'); if (o) o.remove(); }
function stage(g, { title, hud, scene, btn, intro, demo, onGo }) {
  X.hideCard(); closeStage();
  const el = document.createElement('div'); el.id = 'mgStage'; el.className = 'mg-stage mg-' + g;
  el.innerHTML = `<div class="mg-top"><b>${title}</b><div class="trap-info">${hud}</div></div>
    <div class="mg-body">${scene}</div>
    <p class="mg-hint" id="mgHint"></p>
    ${btn ? `<button class="btn btn-play mg-act" id="${btn[0]}">${btn[1]}</button>` : ''}
    <div class="mg-intro" id="mgIntro"><div class="mg-demo mg-demo-${g}">${demo}</div><b>${intro}</b><span>👆 ${L`Tocca per iniziare`}</span></div>`;
  document.body.appendChild(el);
  const go = el.querySelector('#mgIntro');
  go.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); X.sfx.click(); go.remove(); onGo(); };
  return el;
}
const hint = (t, on = false) => { const h = document.getElementById('mgHint'); if (h) { h.innerHTML = t; h.classList.toggle('on', on); } };

// combo condiviso: scritta grande che sale
function pop(boxId, text, cls = '') {
  const box = document.getElementById(boxId); if (!box) return;
  const b = document.createElement('b'); b.className = 'mini-pop ' + cls; b.textContent = text; box.appendChild(b);
  setTimeout(() => b.remove(), 900);
}

// ---------------- 1) Il trapano di Gusta: la gomma gira, ferma la lancetta nel verde ----------------
function playTrapano() {
  stop(); alive = true;
  const TOT = 10, MAXERR = 3;
  let done = 0, err = 0, score = 0, pos = 0, dir = 1, last = 0, lock = false, rot = 0, combo = 0, gold = false;
  const sg = stage('trapano', {
    title: L`Il trapano di Gusta`,
    hud: `<span id="trDone">🔩 0/${TOT}</span><span id="trErr">${'❤️'.repeat(MAXERR)}</span><span id="trScore">0</span>`,
    scene: `<div class="trap-scene" id="trScene" style="background-image:${X.I('mg_banco')}"><i class="trap-bit"></i><div class="trap-tyre" id="trTyre" style="background-image:${X.I('o_chiodata1')}"><div id="trStuds"></div></div></div>
      <div class="trap-bar"><i id="trZone"></i><i id="trCore"></i><em id="trPin"></em></div>`,
    btn: ['trGo', L`TRAPANA!`],
    intro: L`Tocca lo schermo quando la lancetta bianca è nel <span class="g">VERDE</span>: il chiodo entra nella gomma.<small>Giallo = più punti · 3 errori e la gomma è da buttare</small>`,
    demo: '<div class="dm-bar"><i></i><em></em></div>',
    onGo: () => { raf = requestAnimationFrame(tick); },
  });
  const zone = document.getElementById('trZone'), core = document.getElementById('trCore'), pin = document.getElementById('trPin');
  const tyre = document.getElementById('trTyre'), studs = document.getElementById('trStuds');
  const zw = () => Math.max(11, 30 - done * 2);                // larghezza del verde in %: si stringe
  const speed = () => (done < 2 ? 42 : 52 + done * 11);       // % al secondo: i primi due chiodi sono lenti, poi accelera
  let zc = 50;
  const place = () => {
    zc = 18 + Math.random() * 64; const w = zw();
    gold = done >= 2 && Math.random() < 0.22;                  // ogni tanto il centro è dorato
    zone.style.left = (zc - w / 2) + '%'; zone.style.width = w + '%';
    core.style.left = (zc - w / 6) + '%'; core.style.width = (w / 3) + '%'; core.classList.toggle('gold', gold);
    if (done >= 6) dir = Math.random() < 0.5 ? -1 : 1;         // verso la fine cambia anche verso
  };
  place();
  const tick = (t) => {
    if (!alive || !document.getElementById('trPin')) { stop(); return; }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    rot = (rot + dt * (40 + done * 6)) % 360; tyre.style.transform = `rotate(${rot}deg)`;
    if (!lock) { pos += dir * speed() * dt; if (pos >= 100) { pos = 100; dir = -1; } if (pos <= 0) { pos = 0; dir = 1; } pin.style.left = pos + '%'; }
    const inG = !lock && Math.abs(pos - zc) <= zw() / 2;
    sg.classList.toggle('now', inG && done < 3);              // all'inizio il gioco ti dice quando toccare
    if (done < 3) hint(inG ? L`ORA! Tocca!` : L`Aspetta che la lancetta entri nel verde…`, inG);
    else hint('');
    raf = requestAnimationFrame(tick);
  };
  const hit = () => {
    if (lock || !alive) return;
    const w = zw(), d = Math.abs(pos - zc);
    lock = true;
    if (d <= w / 2) {
      const perfect = d <= w / 6;
      combo += 1; done += 1;
      const mult = combo >= 5 ? 2 : combo >= 3 ? 1.5 : 1;
      const base = perfect ? (gold ? 30 : 15) : 10, got = Math.round(base * mult);
      score += got;
      X.sfx.hammer(); if (perfect) X.sfx.star(); if (combo >= 3) X.sfx.combo(combo - 2);
      // il chiodo si pianta in alto, dove c'è la punta del trapano, e poi gira con la gomma
      const a = (-90 - rot) * Math.PI / 180;
      const st = document.createElement('i'); st.style.left = (50 + Math.cos(a) * 34) + '%'; st.style.top = (50 + Math.sin(a) * 34) + '%';
      if (perfect) st.className = gold ? 'gold big' : 'gold'; studs.appendChild(st);
      pin.classList.add('ok');
      pop('trScene', `+${got}${mult > 1 ? ` · COMBO x${mult}` : ''}`, perfect && gold ? 'gold' : '');
    } else { err += 1; combo = 0; X.sfx.bad(); pin.classList.add('ko'); pop('trScene', L`Storto!`, 'ko'); }
    document.getElementById('trDone').textContent = `🔩 ${done}/${TOT}`;
    document.getElementById('trErr').textContent = '❤️'.repeat(MAXERR - err) + '🖤'.repeat(err);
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
  sg.onpointerdown = (e) => { if (e.target.closest('.mg-top')) return; e.preventDefault(); hit(); };   // si tocca ovunque
}

// ---------------- 2) Memory dei piloti: carte che si girano, la voce del pilota, combo ----------------
const VOICED = ['alex', 'angelo', 'costa', 'erika', 'forestale', 'gabbah', 'giacu', 'gusta', 'maggie', 'mirco', 'miti', 'purcello', 'renard', 'svetlana'];
function playMemory() {
  stop(); alive = true;
  const m = st(), n = Math.min(2, (m.gp && m.gp.memory) || 0);
  const PAIRS = [6, 8, 10][n], TIME = [45, 60, 75][n];        // la griglia cresce partita dopo partita
  const pool = Object.keys(CHARS).filter((k) => !/^forestale/.test(k) && CHARS[k] && CHARS[k].img && /^c_/.test(CHARS[k].img));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  pool.sort((a, b) => (VOICED.includes(b) ? 1 : 0) - (VOICED.includes(a) ? 1 : 0));   // prima chi ha la voce
  const ids = pool.slice(0, PAIRS), deck = [...ids, ...ids];
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  let open = [], found = 0, left = TIME, busy = false, started = false, combo = 0, bonus = 0;
  stage('memory', {
    title: L`Memory dei piloti`,
    hud: `<span id="mmFound">👥 0/${PAIRS}</span><span id="mmName"></span><span id="mmTime">⏱ ${TIME}</span>`,
    scene: `<div class="mem-grid${PAIRS > 8 ? ' big' : ''}" id="mmGrid">${deck.map((id, i) => `<button class="mem-card" data-i="${i}"><span class="mem-in"><span class="mem-back"></span><span class="mem-face" style="background-image:${X.I(CHARS[id].img)}"></span></span></button>`).join('')}</div>`,
    btn: null,
    intro: L`Tocca <span class="g">due carte</span>: se è lo stesso pilota restano girate. Trova tutte le <span class="g">${PAIRS} coppie</span> prima che finisca il tempo.<small>Coppie di fila senza sbagliare fanno combo · ogni secondo avanzato vale un punto</small>`,
    demo: `<div class="dm-cards"><i></i><i style="background-image:${X.I('c_gabbah')}"></i><i style="background-image:${X.I('c_gabbah')}"></i><i></i></div>`,
    onGo: () => { fit(); hint(L`Tocca una carta per girarla`); },
  });
  // carte grandi quanto lo schermo permette (4 colonne)
  const fit = () => {
    const g = document.getElementById('mmGrid'); if (!g) return;
    const rows = Math.ceil(deck.length / 4), gap = 8;
    const cw = Math.floor(Math.min((g.clientWidth - gap * 3) / 4, (g.clientHeight - gap * (rows - 1)) / rows));
    g.style.gridTemplateColumns = `repeat(4, ${cw}px)`; g.style.gridAutoRows = cw + 'px';
  };
  fit();
  const end = () => {
    const complete = found >= PAIRS, score = found * 10 + bonus + (complete ? left : 0);
    finish('memory', score, complete ? L`Li conosci tutti! Con una memoria così la Forestale non ti frega più.` : L`Tempo scaduto! Hai bevuto troppo per ricordarti le facce.`);
  };
  const start = () => { if (started) return; started = true; timer = setInterval(() => { if (!alive || !document.getElementById('mmTime')) { stop(); return; } left -= 1; const tt = document.getElementById('mmTime'); tt.textContent = '⏱ ' + left; tt.classList.toggle('hurry', left <= 10); if (left <= 0) end(); }, 1000); };
  document.querySelectorAll('.mem-card').forEach((c) => {
    c.onpointerdown = (e) => {
      e.preventDefault(); e.stopPropagation();
      if (busy || !alive || c.classList.contains('up') || c.classList.contains('ok')) return;
      start(); X.sfx.swap(); c.classList.add('up'); open.push(c);
      if (open.length < 2) { if (found < 2) hint(L`Ora trova la carta con lo stesso pilota`); return; }
      const [a, b] = open, ia = deck[+a.dataset.i], ib = deck[+b.dataset.i];
      if (ia === ib) {
        open = []; found += 1; combo += 1;
        const extra = combo >= 2 ? Math.min(15, (combo - 1) * 5) : 0; bonus += extra;
        setTimeout(() => { a.classList.add('ok'); b.classList.add('ok'); }, 250);
        X.sfx.star(); if (combo >= 2) X.sfx.combo(combo - 1);
        if (VOICED.includes(ia) && X.voice) X.voice(ia, -1, 0);   // il pilota dice la sua
        document.getElementById('mmFound').textContent = `👥 ${found}/${PAIRS}`;
        hint(found < 2 ? L`Coppia! Continua così` : '', found < 2);
        document.getElementById('mmName').textContent = CHARS[ia].name || '';
        if (extra) pop('mmGrid', `COMBO +${extra}`);
        if (found >= PAIRS) setTimeout(() => { if (alive) end(); }, 900);
      } else {
        busy = true; combo = 0; X.sfx.bad();
        if (found < 2) hint(L`Diverse: ricordati dove sono e riprova`);
        setTimeout(() => { a.classList.remove('up'); b.classList.remove('up'); open = []; busy = false; }, 700);
      }
    };
  });
}

// ---------------- 3) Fuga dalla Forestale ----------------
// 22/12: rifatta da zero. Fuga vista da dietro lungo il sentiero nel bosco: curve, saliscendi, tre corsie.
// Destra/sinistra per schivare sassi e fango, SALTA per i tronchi messi di traverso, birre = turbo.
// La jeep della Forestale è alle spalle: a ogni botta si avvicina, alla terza ti prende.
const F3V = 116;   // da alzare insieme a ?v= quando cambia js/fuga3d.js
let f3p = null;
const load3d = () => f3p || (f3p = (() => { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return Promise.reject(new Error('no webgl')); return new Function('u', 'return import(u)')(new URL('fuga3d.min.js?v=' + F3V, location.href).href); })().catch((e) => { f3p = null; throw e; }));
function playFuga() {
  stop(); alive = true;
  const DUR = 45, LIVES = 3;
  const sg = stage('fuga', {
    title: L`Fuga dalla Forestale`,
    hud: `<span id="fgTime">⏱ ${DUR}s</span><span id="fgLife">${'⛑️'.repeat(LIVES)}</span><span id="fgGap">🍺 0/4</span><span id="fgScore">0</span>`,
    scene: `<div class="fuga-run fg3" id="fgRun"><canvas id="fgCv"></canvas><b class="fg-msg" id="fgMsg"></b><i class="fg-turbo" id="fgTurbo"></i><b class="fg-kmh" id="fgKmh"></b>
      <div class="fg-ctl"><span>◀</span><span>${L`SALTA`}</span><span>▶</span></div></div>`,
    intro: L`Scappa nel bosco! Tocca a <span class="g">SINISTRA</span> o a <span class="g">DESTRA</span> per cambiare corsia, tocca al <span class="g">CENTRO</span> per saltare. Quando arriva un tronco salti toccando dove vuoi.<small>Sassi e tronchi = botta · fango = rallenti · 4 birre = turbo · resisti 45 secondi</small>`,
    demo: `<i class="dm-moto" style="background-image:${X.I('fx_moto')}"></i><i class="dm-rock" style="background-image:${X.I('o_sasso1')}"></i>`,
    onGo: () => { raf = requestAnimationFrame(tick); },
  });
  const run = document.getElementById('fgRun'), cv = document.getElementById('fgCv'), cx = cv.getContext('2d');
  const turboBar = document.getElementById('fgTurbo');
  const img = {};
  const FALL = { fg_rider: 'fx_moto', fg_jeepf: 'mg_jeep', fg_bg: 'mg_fuga_loop', fg_tree: 'b_albero' };   // se manca un disegno nuovo usa quello vecchio
  const src = (n) => (X.I(n).match(/url\(['"]?(.*?)['"]?\)/) || [])[1];
  for (const n of ['fg_rider', 'fg_jeepf', 'fg_bg', 'fg_tree', 'o_sasso1', 'o_sasso2', 'mg_tronco', 'mg_fango', 't0_birra']) {
    const im = new Image(); if (FALL[n]) im.onerror = () => { im.onerror = null; im.src = src(FALL[n]); }; im.src = src(n); img[n] = im;
  }
  const ok = (im) => im && im.complete && im.naturalWidth;
  // 22/12: il disegno in 3D vero si carica a parte mentre leggi le istruzioni; se il telefono non ce la fa resta quello piatto
  let r3 = null;
  load3d().then((m) => { if (alive && document.getElementById('fgRun') === run) { r3 = m.create(run); cv.style.display = 'none'; } }).catch((e) => console.warn('fuga3d', e));

  // ---- strada: segmenti lunghi SEGL, ognuno con curva e altezza ----
  const SEGL = 200, ROADW = 2000, CAMH = 1000, D = 0.84, DRAW = 140, LANE = ROADW / 3;
  const segs = [];
  let genCurve = 0, genHill = 0, secLeft = 0, secCurve = 0, secHill = 0, lastY = 0;
  const addSeg = () => {
    if (secLeft <= 0) { secLeft = 25 + Math.floor(Math.random() * 40); secCurve = segs.length < 40 ? 0 : (Math.random() - 0.5) * 5; secHill = segs.length < 40 ? 0 : (Math.random() - 0.5) * 30; }
    secLeft--; genCurve += (secCurve - genCurve) * 0.05; genHill += (secHill - genHill) * 0.05;
    lastY += genHill;
    lastY *= 0.995;
    segs.push({ curve: genCurve, y: lastY });
  };
  const seg = (z) => { const i = Math.floor(z / SEGL); while (segs.length <= i + DRAW + 2) addSeg(); return segs[Math.max(0, i)]; };
  const hAt = (z) => { const i = Math.floor(z / SEGL), t = z / SEGL - i; seg(z); const a = segs[i] || segs[0], b2 = segs[i + 1] || a; return a.y + (b2.y - a.y) * t; };

  // ---- oggetti ----
  const things = [];
  let nextZ = 12000, lastZ = 0, lastLog = false;   // i primi secondi senza ostacoli, per capire i comandi
  const SPR = { rock: [600, 520], log: [ROADW * 1.05, 380], mud: [620, 190], beer: [300, 300], tree: [1500, 2200] };
  const spawnUpTo = (zMax, el) => {
    while (nextZ < zMax) {
      const lvl = Math.min(1, el / 40), r = Math.random();
      const vRef = 4500 + el * 70;                              // distanze a tempo: con la moto più veloce gli ostacoli non si accavallano
      const isLog = el > 6 && r < 0.16 + lvl * 0.06;
      if (isLog && lastLog) { nextZ += vRef * 0.5; lastLog = false; continue; }
      if (isLog) { if (nextZ - lastZ < vRef * 1.0) nextZ = lastZ + vRef * 1.0; things.push({ k: 'log', z: nextZ, lane: 0 }); }
      else {
        const n = el < 12 || r < 0.55 ? 1 : 2;                         // uno o due ostacoli affiancati: c'è sempre una corsia libera
        const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
        for (let i = 0; i < n; i++) things.push({ k: Math.random() < 0.3 ? 'mud' : 'rock', z: nextZ, lane: lanes[i], im: Math.random() < 0.5 ? 'o_sasso1' : 'o_sasso2' });
        if (Math.random() < 0.55) things.push({ k: 'beer', z: nextZ + 900, lane: lanes[2] });
      }
      lastZ = nextZ; lastLog = isLog;
      nextZ += vRef * ((el < 10 ? 1.3 : Math.max(0.6, 1.0 - lvl * 0.35)) + Math.random() * 0.35 + (isLog ? 0.5 : 0));
    }
  };
  const trees = []; let treeZ = 0;
  const treesUpTo = (zMax) => { while (treeZ < zMax) { trees.push({ z: treeZ, side: Math.random() < 0.5 ? -1 : 1, off: 1.3 + Math.random() * 1.4 }); if (Math.random() < 0.5) trees.push({ z: treeZ + 200, side: trees[trees.length - 1].side * -1, off: 1.3 + Math.random() * 1.4 }); treeZ += 500 + Math.random() * 700; } };

  // ---- stato ----
  let camZ = 0, speed = 0, px = 0, lane = 0, jy = 0, jvy = 0, t0 = 0, last = 0, lives = LIVES, over = false, score = 0, beers = 0, beerRun = 0;
  let turbo = 0, slow = 0, hitT = 0, shake = 0, tilt = 0, learn = true, nextTree = 0;
  const PLAYZ = 980;
  const msg = (t) => { const mm = document.getElementById('fgMsg'); if (mm) { mm.textContent = t; mm.classList.remove('on'); void mm.offsetWidth; mm.classList.add('on'); } };
  const move = (d) => { if (!alive || over || !t0) return; if (logNear()) { jump(); return; } const nl = Math.max(-1, Math.min(1, lane + d)); if (nl !== lane) { lane = nl; X.sfx.click(); } };
  const jump = () => { if (!alive || over || !t0) return; if (jy <= 0.1) { jvy = 1750; jy = 45; X.sfx.swap(); } else wantJump = 0.3; };   // stacca subito da terra; se sei ancora in aria salta appena atterri
  const logNear = () => things.some((o) => !o.done && o.k === 'log' && o.z > camZ + PLAYZ - 160 && o.z < camZ + PLAYZ + speed * 0.75);
  // comandi: tocco a sinistra/centro/destra
  let wantJump = 0;
  // 22/12: si reagisce appena il dito tocca (prima solo quando lo alzavi: i salti partivano tardi)
  sg.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.mg-top') || document.getElementById('mgIntro')) return; e.preventDefault();
    const f = e.clientX / innerWidth; if (f < 0.35) move(-1); else if (f > 0.65) move(1); else jump();
  });
  const kd = (e) => { if (e.key === 'ArrowLeft') move(-1); else if (e.key === 'ArrowRight') move(1); else if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } };
  addEventListener('keydown', kd);
  const end = (escaped) => {
    over = true; removeEventListener('keydown', kd);
    if (!escaped) X.sfx.bad();
    const total = Math.round(score + (escaped ? 60 : 0) + (escaped && lives === LIVES ? 40 : 0));
    setTimeout(() => {
      if (!alive) return;
      const line = escaped
        ? (lives === LIVES ? L`Sparito nel bosco senza un graffio… Questo verbale lo scrivo contro ignoti.` : L`Mi è scappato anche stavolta! La prossima volta porto il quad.`)
        : L`Preso! Documenti, libretto e quella birra la sequestro io.`;
      finish('fuga', total, line);
    }, escaped ? 400 : 1200);
  };
  const hit = (k) => {
    if (turbo > 0) { score += 5; X.sfx.crack(); msg(L`Spazzato!`); return; }
    if (hitT > 0) return;
    lives -= 1; hitT = 1.2; speed *= 0.45; shake = 16; X.sfx.bad(); X.sfx.crack();
    msg(lives > 0 ? (k === 'log' ? L`Tronco! Salta!` : L`Botta!`) : L`Preso!`);
  };

  const update = (dt, el) => {
    const top = (4500 + el * 70) * (turbo > 0 ? 1.45 : 1) * (slow > 0 ? 0.55 : 1);
    speed += (top - speed) * Math.min(1, dt * (speed < top ? 1.2 : 3));
    camZ += speed * dt;
    px += (lane * LANE - px) * Math.min(1, dt * 12);
    tilt += ((lane * LANE - px) / LANE * 0.35 - tilt) * Math.min(1, dt * 10);
    if (wantJump > 0) { wantJump -= dt; if (jy <= 0) { wantJump = 0; jump(); } }
    if (jy > 0 || jvy > 0) { jvy -= 3600 * dt; jy = Math.max(0, jy + jvy * dt); if (jy === 0) { jvy = 0; } }
    if (turbo > 0) turbo -= dt; if (slow > 0) slow -= dt; if (hitT > 0) hitT -= dt;
    spawnUpTo(camZ + DRAW * SEGL, el);
    const pz = camZ + PLAYZ;
    for (const o of things) {
      if (o.done) continue;
      if (o.z < pz - 300) { o.done = true; if (o.k === 'log' || o.k === 'rock') { score += 3; if (learn && o.k === 'log') learn = false; } continue; }
      if (Math.abs(o.z - pz) > 160) continue;
      const near = o.k === 'log' || Math.abs(o.lane * LANE - px) < LANE * (o.k === 'beer' ? 0.6 : 0.45);
      if (!near) continue;
      if (o.k === 'beer') { o.done = true; beers++; beerRun++; score += 5; X.sfx.pop(); msg('+5 🍺'); if (beerRun >= 4) { beerRun = 0; turbo = 4; X.sfx.power(); msg(L`TURBO!`); } }
      else if (o.k === 'mud') { if (jy < 60) { o.done = true; slow = 0.9; shake = 6; X.sfx.splash(); msg(L`Fango!`); } }
      else if (jy < (o.k === 'log' ? 40 : 200)) { o.done = true; o.smash = 0.01; hit(o.k); }
    }
    score += speed * dt * 0.0007;
    shake *= Math.pow(0.02, dt);
  };

  const draw = (el) => {
    const dpr = Math.min(2, devicePixelRatio || 1), W0 = run.clientWidth, H0 = run.clientHeight;
    if (cv.width !== Math.round(W0 * dpr) || cv.height !== Math.round(H0 * dpr)) { cv.width = Math.round(W0 * dpr); cv.height = Math.round(H0 * dpr); }
    const W = cv.width, H = cv.height, HOR = H * 0.4;
    const shx = (Math.random() - 0.5) * shake * dpr, shy = (Math.random() - 0.5) * shake * dpr;
    cx.save(); cx.translate(shx, shy);
    // sfondo: cielo e bosco in fondo, scorre un po' nelle curve
    const bg = img.fg_bg; const s0 = seg(camZ + PLAYZ);
    cx.fillStyle = '#8fd3ff'; cx.fillRect(-20, -20, W + 40, H + 40);
    bgOff -= s0.curve * speed * 0.000004 * W;
    if (ok(bg)) { const bh = HOR * 1.25, bw = bh * bg.naturalWidth / (bg.naturalHeight * 0.55); const off = (bgOff % bw + bw) % bw; for (let x = off - bw; x < W; x += bw) cx.drawImage(bg, 0, 0, bg.naturalWidth, bg.naturalHeight * 0.55, x, HOR - bh + 6 * dpr, bw, bh); }
    { const gg = cx.createLinearGradient(0, HOR - 14 * dpr, 0, HOR + 30 * dpr); gg.addColorStop(0, 'rgba(79,150,52,0)'); gg.addColorStop(0.35, '#4f9634'); gg.addColorStop(1, '#4f9634'); cx.fillStyle = gg; cx.fillRect(-20, HOR - 14 * dpr, W + 40, H); }
    // strada dal più vicino al più lontano, ritagliando dietro i dossi
    const baseI = Math.floor(camZ / SEGL), camY = hAt(camZ + PLAYZ) + CAMH;
    let x = 0, dx = 0, maxY = H;
    const pts = [];
    const pOff = camZ % SEGL;
    for (let n = 0; n < DRAW; n++) {
      const sgm = seg((baseI + n) * SEGL);
      const z = n * SEGL - pOff;
      if (z < 30) { x += dx; dx += sgm.curve; continue; }
      const sc = D / (z / 1000) / 1000;
      const X0 = W / 2 + sc * (x - px * 0.6) * W / 2;
      const Y0 = HOR + sc * (camY - sgm.y) * H / 2;
      const RW = sc * ROADW * W / 2;
      pts.push({ X: X0, Y: Y0, RW, sc, n, z, clip: maxY });
      if (Y0 < maxY) maxY = Y0;
      x += dx; dx += sgm.curve;
    }
    for (let i = pts.length - 1; i > 0; i--) {
      const a = pts[i], b2 = pts[i - 1];
      if (b2.Y <= a.Y) continue;    // nascosto da un dosso
      const stripe = Math.floor((baseI + a.n) / 3) % 2;
      cx.fillStyle = stripe ? '#5aa53c' : '#4f9634'; cx.fillRect(0, a.Y, W, b2.Y - a.Y + 1);
      const quad = (w1, w2, col) => { cx.fillStyle = col; cx.beginPath(); cx.moveTo(a.X - w1, a.Y); cx.lineTo(a.X + w1, a.Y); cx.lineTo(b2.X + w2, b2.Y); cx.lineTo(b2.X - w2, b2.Y); cx.closePath(); cx.fill(); };
      quad(a.RW * 1.12, b2.RW * 1.12, stripe ? '#7a5a2e' : '#6a4c24');
      quad(a.RW, b2.RW, stripe ? '#c59858' : '#be9052');
      if (stripe) for (const f of [-1 / 3, 1 / 3]) { cx.fillStyle = 'rgba(120,85,45,.55)'; cx.beginPath(); const w1 = a.RW * 0.025, w2 = b2.RW * 0.025; cx.moveTo(a.X + a.RW * f * 2 - w1, a.Y); cx.lineTo(a.X + a.RW * f * 2 + w1, a.Y); cx.lineTo(b2.X + b2.RW * f * 2 + w2, b2.Y); cx.lineTo(b2.X + b2.RW * f * 2 - w2, b2.Y); cx.fill(); }
    }
    // sprite (alberi + oggetti) dal più lontano al più vicino
    const sprites = [];
    const at = (z) => { const i = Math.floor((z - camZ + pOff) / SEGL); return pts.find((q) => q.n === i); };
    treesUpTo(camZ + DRAW * SEGL);
    while (nextTree < trees.length && trees[nextTree].z < camZ - 500) nextTree++;
    for (let i = nextTree; i < trees.length && trees[i].z < camZ + DRAW * SEGL; i++) { const t = trees[i]; sprites.push({ z: t.z, k: 'tree', xw: t.side * t.off * ROADW }); }
    for (const o of things) { if ((o.done && !o.smash) || o.z < camZ + 100 || o.z > camZ + DRAW * SEGL) continue; sprites.push({ z: o.z, k: o.k, xw: o.lane * LANE * (o.k === 'log' ? 0 : 1), o }); }
    sprites.sort((a, b2) => b2.z - a.z);
    for (const s of sprites) {
      const p = at(s.z); if (!p) continue;
      const im = s.k === 'tree' ? img.fg_tree : s.k === 'rock' ? img[s.o.im] : s.k === 'log' ? img.mg_tronco : s.k === 'mud' ? img.mg_fango : img.t0_birra;
      if (s.k !== 'rock' && !ok(im)) continue;
      const [ww, hh] = SPR[s.k];
      const w = p.sc * ww * W / 2, h = s.k === 'tree' && ok(im) ? w * im.naturalHeight / im.naturalWidth : p.sc * hh * W / 2;
      let X2 = p.X + p.sc * s.xw * W / 2, Y2 = p.Y;
      if (s.k === 'beer') Y2 -= p.sc * 250 * W / 2 + Math.sin(el * 6 + s.z) * 4 * dpr;
      if (Y2 - h > p.clip && s.k !== 'tree') continue;
      cx.save();
      if (s.o && s.o.smash) { s.o.smash += 0.04; cx.globalAlpha = Math.max(0, 1 - s.o.smash); X2 += s.o.smash * 200 * (s.o.lane || 1); Y2 -= s.o.smash * 160; if (s.o.smash > 1) s.o.smash = 0; }
      if (s.k === 'beer') { cx.shadowColor = '#ffd34d'; cx.shadowBlur = 14 * dpr; }
      if (s.k === 'rock') rock(X2, Y2, w, h, s.o.seed || (s.o.seed = 1 + Math.random() * 999)); else cx.drawImage(im, X2 - w / 2, Y2 - h, w, h);
      cx.restore();
    }
    // la moto, vista da dietro
    const rm = img.fg_rider;
    if (ok(rm)) {
      const rw = W * 0.25, rh = rw * rm.naturalHeight / rm.naturalWidth;
      const pp = pts.find((q) => q.z >= PLAYZ - SEGL) || pts[0];
      const baseY = HOR + D / PLAYZ * CAMH * H / 2 + rh * 0.04;   // la strada sotto la moto è sempre alla stessa altezza: niente tremolio
      let rx = W / 2; { const k = pts.findIndex((q) => q.z >= PLAYZ); const q1 = pts[k], q0 = pts[k - 1]; if (q1 && q0) { const f = (PLAYZ - q0.z) / (q1.z - q0.z); rx = q0.X + (q1.X - q0.X) * f + D / PLAYZ * px * W / 2; } else if (q1) rx = q1.X + D / PLAYZ * px * W / 2; }
      const bob = 0;
      // ombra
      cx.fillStyle = 'rgba(0,0,0,.28)'; cx.beginPath(); cx.ellipse(rx, baseY - 4 * dpr, rw * 0.22 * (1 - Math.min(0.5, jy / 600)), rw * 0.05, 0, 0, 7); cx.fill();
      const lift = jy * D / PLAYZ * H / 2;
      cx.save(); cx.translate(rx, baseY - lift + bob); cx.rotate(tilt);
      if (turbo > 0) { cx.shadowColor = '#ff8a00'; cx.shadowBlur = 24 * dpr; }
      if (hitT > 0 && Math.floor(el * 14) % 2) cx.globalAlpha = 0.45;
      cx.drawImage(rm, -rw / 2, -rh, rw, rh); cx.restore();
      // polvere dalla ruota
      if (jy <= 0 && Math.random() < 0.7) dust.push({ x: rx + (Math.random() - 0.5) * rw * 0.2, y: baseY - 6 * dpr, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.5, t: 0, col: slow > 0 ? '90,58,26' : '216,185,138' });
    }
    for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.t += 1 / 40; if (d.t > 1) { dust.splice(i, 1); continue; } d.x += d.vx * dpr; d.y += (d.vy + 2.5) * dpr; cx.fillStyle = `rgba(${d.col},${(1 - d.t) * 0.55})`; cx.beginPath(); cx.arc(d.x, d.y, (5 + d.t * 18) * dpr, 0, 7); cx.fill(); }
    if (turbo > 0) { cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.lineWidth = 3 * dpr; cx.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + el; const r0 = W * 0.25 + ((el * 2 + i * 0.37) % 1) * W * 0.5; cx.moveTo(W / 2 + Math.cos(a) * r0, HOR + Math.sin(a) * r0 * 0.6); cx.lineTo(W / 2 + Math.cos(a) * (r0 + 50 * dpr), HOR + Math.sin(a) * (r0 + 50 * dpr) * 0.6); } cx.stroke(); }
    // lo specchietto: la jeep della Forestale che ti insegue, più botte prendi più è vicina
    const jm = img.fg_jeepf;
    if (ok(jm)) {
      const near = Math.min(1, (LIVES - lives) / LIVES + (over && lives <= 0 ? 0.4 : 0));
      const mw = W * 0.46, mh = mw * 0.42, mx = W / 2 - mw / 2, my = 8 * dpr;
      cx.save();
      cx.beginPath(); cx.ellipse(W / 2, my + mh / 2, mw / 2 + 6 * dpr, mh / 2 + 6 * dpr, 0, 0, 7); cx.fillStyle = '#1d1d1f'; cx.fill();
      cx.beginPath(); cx.ellipse(W / 2, my + mh / 2, mw / 2, mh / 2, 0, 0, 7); cx.clip();
      const sk = cx.createLinearGradient(0, my, 0, my + mh); sk.addColorStop(0, '#9fdcff'); sk.addColorStop(0.45, '#d8f1ff'); sk.addColorStop(0.46, '#5aa53c'); sk.addColorStop(1, '#4f9634');
      cx.fillStyle = sk; cx.fillRect(mx, my, mw, mh);
      cx.fillStyle = '#c59858'; cx.beginPath(); cx.moveTo(W / 2 - mw * 0.04, my + mh * 0.46); cx.lineTo(W / 2 + mw * 0.04, my + mh * 0.46); cx.lineTo(W / 2 + mw * 0.45, my + mh); cx.lineTo(W / 2 - mw * 0.45, my + mh); cx.fill();
      const jw = mw * (0.32 + near * 0.5), jh = jw * jm.naturalHeight / jm.naturalWidth;
      const jx = W / 2 - jw / 2 + Math.sin(el * 1.3) * mw * 0.08, jyy = my + mh * (0.5 + near * 0.25) - jh * 0.45 + Math.abs(Math.sin(el * 11)) * 2 * dpr;
      cx.drawImage(jm, jx, jyy, jw, jh);
      if (near > 0.5 && Math.floor(el * 4) % 2) { cx.fillStyle = 'rgba(40,120,255,.25)'; cx.fillRect(mx, my, mw, mh); }
      const gl = cx.createLinearGradient(mx, my, mx + mw, my + mh); gl.addColorStop(0, 'rgba(255,255,255,.35)'); gl.addColorStop(0.3, 'rgba(255,255,255,0)'); cx.fillStyle = gl; cx.fillRect(mx, my, mw, mh);
      cx.restore();
    }
    cx.restore();
  };
  let bgOff = 0, ctlOff = false, ryS = 0; const dust = [];
  // un sasso vero: forma irregolare grigia con luce in alto a sinistra
  const rock = (x, y, w, h, sd) => {
    const r = (k) => { const v = Math.sin(sd * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    cx.fillStyle = 'rgba(0,0,0,.3)'; cx.beginPath(); cx.ellipse(x, y - h * 0.02, w * 0.55, h * 0.1, 0, 0, 7); cx.fill();
    cx.beginPath();
    const N = 9;
    for (let i = 0; i <= N; i++) { const a = Math.PI + i / N * Math.PI; const rr = 0.78 + r(i % N) * 0.3; const px2 = x + Math.cos(a) * w * 0.5 * rr, py2 = y - Math.max(0, -Math.sin(a)) * h * rr - h * 0.04; i ? cx.lineTo(px2, py2) : cx.moveTo(px2, py2); }
    cx.closePath();
    const g = cx.createLinearGradient(x - w * 0.4, y - h, x + w * 0.3, y);
    g.addColorStop(0, '#c9c4bb'); g.addColorStop(0.45, '#8f8a82'); g.addColorStop(1, '#55514c');
    cx.fillStyle = g; cx.fill(); cx.lineWidth = Math.max(1, w * 0.025); cx.strokeStyle = '#3d3a36'; cx.stroke();
    cx.strokeStyle = 'rgba(40,38,35,.55)'; cx.lineWidth = Math.max(1, w * 0.018); cx.beginPath(); cx.moveTo(x - w * 0.1, y - h * 0.75); cx.lineTo(x + w * 0.02, y - h * 0.45); cx.lineTo(x - w * 0.06, y - h * 0.2); cx.stroke();
    cx.fillStyle = 'rgba(255,255,255,.35)'; cx.beginPath(); cx.ellipse(x - w * 0.18, y - h * 0.72, w * 0.12, h * 0.07, -0.4, 0, 7); cx.fill();
  };

  const tick = (t) => {
    if (!alive || !document.getElementById('fgCv')) { stop(); removeEventListener('keydown', kd); if (r3) { r3.dispose(); r3 = null; } return; }
    if (!t0) t0 = t;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    const el = (t - t0) / 1000;
    if (!over) update(dt, el);
    if (r3) { try { r3.render({ camZ, PLAYZ, px, jy, tilt, speed, things, lives, LIVES, over, turbo, slow, hitT, shake, el }); } catch (err) { console.warn('fuga3d', err); r3.dispose(); r3 = null; cv.style.display = ''; } } else draw(el);
    if (over) { raf = requestAnimationFrame(tick); return; }
    if (!learn && el > 8 && !ctlOff) { ctlOff = true; const ce = sg.querySelector('.fg-ctl'); if (ce) ce.style.opacity = '0'; hint('', false); }
    if (learn) { const nx = things.filter((o) => !o.done && o.z > camZ + PLAYZ && o.z < camZ + PLAYZ + speed * 0.6 && (o.k === 'log' || (o.k !== 'beer' && Math.abs(o.lane * LANE - px) < LANE * 0.55))).sort((a, b2) => a.z - b2.z)[0]; hint(nx ? (nx.k === 'log' ? L`TRONCO! Tocca per SALTARE` : L`Ostacolo! Cambia corsia`) : L`Sinistra / destra per schivare, centro per saltare`, !!nx); }
    else hint('');
    if (el > 14) learn = false;
    turboBar.style.width = turbo > 0 ? Math.max(0, turbo / 4 * 100) + '%' : '0';
    const left = Math.max(0, DUR - el);
    document.getElementById('fgTime').textContent = '⏱ ' + Math.ceil(left) + 's';
    document.getElementById('fgLife').textContent = '⛑️'.repeat(Math.max(0, lives)) + '✖️'.repeat(LIVES - Math.max(0, lives));
    document.getElementById('fgGap').textContent = turbo > 0 ? '🔥 TURBO' : `🍺 ${beerRun}/4`;
    document.getElementById('fgScore').textContent = Math.round(score);
    { const k = document.getElementById('fgKmh'); if (k) k.textContent = Math.round(speed * 0.018) + ' km/h'; }
    if (lives <= 0) { end(false); raf = requestAnimationFrame(tick); return; }
    if (left <= 0) { end(true); raf = requestAnimationFrame(tick); return; }
    raf = requestAnimationFrame(tick);
  };
}

// ---------------- 4) Lo spillatore: tieni premuto e fermati alla tacca ----------------
function playSpina() {
  stop(); alive = true;
  const TOT = 8, MAXERR = 3;
  let done = 0, err = 0, score = 0, level = 0, foam = 0, pouring = false, last = 0, lock = false, combo = 0;
  let band = [70, 82];
  const sg = stage('spina', {
    title: L`Lo spillatore`,
    hud: `<span id="spDone">🍺 0/${TOT}</span><span id="spErr">${'❤️'.repeat(MAXERR)}</span><span id="spScore">0</span>`,
    scene: `<div class="spina-scene" id="spScene" style="background-image:${X.I('mg_pub')}">
      <i class="sp-tap" style="background-image:${X.I('mg_spina')}"></i><i class="sp-flow" id="spFlow"></i>
      <div class="sp-glass" id="spGlass"><i class="sp-band" id="spBand"><b>${L`QUI`}</b></i><i class="sp-beer" id="spBeer"></i><i class="sp-foam" id="spFoam"></i><i class="sp-handle"></i></div>
    </div>`,
    btn: ['spGo', L`TIENI PREMUTO`],
    intro: L`<span class="g">Tieni premuto</span> lo schermo: la birra scende. <span class="g">Lascia</span> quando la schiuma arriva nella fascia verde.<small>Se trabocca è un errore · 3 errori e sei fuori</small>`,
    demo: '<div class="dm-glass"><i></i><em></em></div>',
    onGo: () => { raf = requestAnimationFrame(tick); },
  });
  const beer = document.getElementById('spBeer'), foamEl = document.getElementById('spFoam'), bandEl = document.getElementById('spBand');
  const glass = document.getElementById('spGlass'), flow = document.getElementById('spFlow');
  const rate = () => (done < 2 ? 22 : 26 + done * 7);         // % al secondo: i primi due boccali piano, poi sempre più veloce
  const foamK = () => 0.18 + Math.random() * 0.04 + done * 0.012;
  let fk = foamK();
  const newGlass = () => {
    level = 0; foam = 0; fk = foamK();
    const w = Math.max(7, 13 - done);                          // la fascia si stringe
    const lo = 62 + Math.random() * (88 - w - 62); band = [lo, lo + w];
    bandEl.style.bottom = band[0] + '%'; bandEl.style.height = w + '%';
    glass.classList.remove('slide', 'over', 'good'); void glass.offsetWidth; glass.classList.add('slide');
    draw();
  };
  const draw = () => { beer.style.height = Math.min(100, level) + '%'; foamEl.style.bottom = Math.min(100, level) + '%'; foamEl.style.height = Math.max(0, Math.min(100 - level, foam) + (level + foam > 100 ? 6 : 0)) + '%'; };
  newGlass();
  const tick = (t) => {
    if (!alive || !document.getElementById('spGlass')) { stop(); return; }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (pouring && !lock) {
      const add = rate() * dt; level += add * (1 - fk); foam += add * fk;
      if (level + foam > 102) { serve(true); }
      draw();
    }
    flow.classList.toggle('on', pouring && !lock);
    const top = level + foam, inB = top >= band[0] && top <= band[1];
    sg.classList.toggle('now', pouring && inB && done < 3);
    if (done < 3 && !lock) hint(!pouring ? L`Tieni premuto lo schermo per spillare` : inB ? L`ORA! Lascia!` : L`Tieni… lascia quando arriva al verde`, pouring && inB);
    else if (!lock) hint('');
    const b = document.getElementById('spGo'); if (b) b.textContent = pouring ? L`…LASCIA NEL VERDE` : L`TIENI PREMUTO`;
    raf = requestAnimationFrame(tick);
  };
  function serve(overflow = false) {
    if (lock) return; lock = true; pouring = false;
    const top = level + foam, mid = (band[0] + band[1]) / 2;
    let line;
    if (overflow || top > 100) { err += 1; combo = 0; X.sfx.splash(); glass.classList.add('over'); line = L`Trabocca!`; }
    else if (top >= band[0] && top <= band[1]) {
      const perfect = Math.abs(top - mid) <= (band[1] - band[0]) / 4;
      combo += 1; const mult = combo >= 4 ? 2 : combo >= 2 ? 1.5 : 1;
      const got = Math.round((perfect ? 20 : 12) * mult); score += got; done += 1;
      X.sfx.pop(4); if (perfect) X.sfx.star(); if (combo >= 2) X.sfx.combo(combo - 1);
      glass.classList.add('good'); line = `+${got}${mult > 1 ? ` · COMBO x${mult}` : ''}`;
    } else if (top < band[0]) { combo = 0; done += 1; score += 2; X.sfx.bad(); line = L`Mezza vuota…`; }
    else { err += 1; combo = 0; X.sfx.bad(); line = L`Troppa schiuma!`; }
    pop('spScene', line, glass.classList.contains('good') ? '' : 'ko');
    document.getElementById('spDone').textContent = `🍺 ${done}/${TOT}`;
    document.getElementById('spErr').textContent = '❤️'.repeat(MAXERR - err) + '🖤'.repeat(err);
    document.getElementById('spScore').textContent = score;
    setTimeout(() => {
      if (!alive) return;
      if (done >= TOT || err >= MAXERR) {
        const ln = done >= TOT ? (err === 0 ? L`Otto boccali perfetti! Ti assumo al bancone del Fest.` : L`Spillate decenti. La schiuma la pulisci tu, però.`) : L`Mezzo bancone allagato… torna a fare il pilota, va'.`;
        finish('spina', score, ln); return;
      }
      lock = false; newGlass();
    }, 750);
  }
  sg.onpointerdown = (e) => { if (e.target.closest('.mg-top') || e.target.closest('#mgIntro')) return; e.preventDefault(); if (lock || !alive) return; pouring = true; X.sfx.click(); };   // si tiene premuto ovunque
  const up = (e) => { if (e) e.preventDefault(); if (pouring && !lock && level + foam > 2) serve(); else pouring = false; };
  sg.onpointerup = up; sg.onpointercancel = up;
}
