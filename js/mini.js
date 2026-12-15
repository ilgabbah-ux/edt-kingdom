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
    fuga: L`Tocca per <b>saltare</b> (anche due volte in aria) sassi, tronchi e fango. Quattro birre danno il turbo. Resisti <b>30 secondi</b>.`,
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

// ---------------- 3) Fuga dalla Forestale: la jeep insegue, sassi, tronchi, fango, turbo ----------------
function playFuga() {
  stop(); alive = true;
  const DUR = 30, LIVES = 3;
  const sg = stage('fuga', {
    title: L`Fuga dalla Forestale`,
    hud: `<span id="fgTime">⏱ ${DUR}s</span><span id="fgLife">${'⛑️'.repeat(LIVES)}</span><span id="fgBeer">🍺 0/4</span><span id="fgScore">0</span>`,
    scene: `<div class="fuga-run" id="fgRun" style="background-image:${X.I('mg_fuga_loop')}"><div class="fg-ground" id="fgGround"></div>
      <i class="fg-cop" id="fgCop" style="background-image:${X.I('mg_jeep')}"></i>
      <i class="fg-moto" id="fgMoto" style="background-image:${X.I('fx_moto')}"></i>
      <div id="fgThings"></div><b class="fg-msg" id="fgMsg"></b><i class="fg-turbo" id="fgTurbo"></i></div>`,
    btn: ['fgJump', L`SALTA!`],
    intro: L`Tocca lo schermo per <span class="g">SALTARE</span> sassi, tronchi e fango. Tocca di nuovo in aria per il salto doppio.<small>Prendi le birre: 4 birre = turbo · resisti 30 secondi</small>`,
    demo: `<i class="dm-moto" style="background-image:${X.I('fx_moto')}"></i><i class="dm-rock" style="background-image:${X.I('o_sasso1')}"></i>`,
    onGo: () => { raf = requestAnimationFrame(tick); },
  });
  const run = document.getElementById('fgRun'), moto = document.getElementById('fgMoto'), cop = document.getElementById('fgCop');
  const things = document.getElementById('fgThings'), ground = document.getElementById('fgGround'), turboBar = document.getElementById('fgTurbo');
  const W = () => run.clientWidth, H = () => run.clientHeight;
  const GY = 0.2;
  // 15/12: rifatta la guida. Gli ostacoli escono a distanza (non a tempo), così non finiscono mai uno sopra l'altro
  // e tra uno e l'altro c'è sempre lo spazio per atterrare e risaltare; salto più pronto (un tocco appena prima di
  // atterrare vale), botte che si vedono (il sasso vola via, la moto rimbalza) e zone di contatto giuste.
  const JV = 780, GR = 2500, JV2 = 660;                        // salto: ~0,62 s in aria, doppio salto più basso
  let y = 0, vy = 0, jumps = 0, t0 = 0, last = 0, lives = LIVES, beers = 0, beerRun = 0, hits = 0, inv = 0, turbo = 0, turboPts = 0;
  let gap = 0, nextBeer = 1.2, scroll = 0, bgx = 0, over = false, learn = 0, K = 1, buf = 0, started = false;
  const list = [];
  const speed = (el) => (300 + Math.min(el, 30) * 8) * (turbo > 0 ? 1.35 : 1);
  const IMG = { rock: () => (Math.random() < 0.5 ? 'o_sasso1' : 'o_sasso2'), log: () => 'mg_tronco', mud: () => 'mg_fango', beer: () => 't0_birra' };
  const SIZE = { rock: [1, 1], log: [2.1, 1], mud: [2.6, 0.78], beer: [0.9, 0.9] };
  // zona di contatto dentro il disegno: [sinistra, destra, altezza] in frazioni della figura
  const BOX = { rock: [0.16, 0.84, 0.72], log: [0.1, 0.9, 0.62], mud: [0.12, 0.88, 0.3], beer: [0, 1, 1] };
  const spawn = (kind, x, y0 = 0) => {
    const e = document.createElement('i'); e.className = 'fg-' + kind; e.style.backgroundImage = X.I(IMG[kind]()); things.appendChild(e);
    const o = { e, kind, x, y: y0, done: false }; list.push(o); return o;
  };
  const doJump = () => {
    if (y <= 0.5) { vy = JV * K; jumps = 1; buf = 0; X.sfx.swap(); return true; }
    if (jumps === 1) { vy = JV2 * K; jumps = 2; buf = 0; X.sfx.click(); moto.classList.add('flip'); setTimeout(() => moto.classList.remove('flip'), 420); return true; }
    return false;
  };
  const jump = () => { if (!alive || over || !started) return; if (!doJump()) buf = 0.14; };   // tocco un attimo prima di atterrare: salta appena tocca terra
  const msg = (t) => { const mm = document.getElementById('fgMsg'); if (mm) { mm.textContent = t; mm.classList.remove('on'); void mm.offsetWidth; mm.classList.add('on'); } };
  const pts = (el) => Math.round(el * 3 + turboPts) + beers * 5;
  const end = (escaped) => {
    over = true;
    const el = Math.min(DUR, (last - t0) / 1000);
    const score = pts(el) + (escaped ? 20 : 0) + (escaped && hits === 0 ? 10 : 0);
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
    if (!t0) { t0 = t; started = true; }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (over) return;
    const el = (t - t0) / 1000, w = W(), h = H(), gy = h * GY;
    const base = Math.min(62, h * 0.11, w * 0.15);
    K = base / 44;
    const mx = w * 0.3, ms = Math.min(120, h * 0.22, w * 0.3);
    const air = 2 * JV / GR;                                    // secondi in aria con un salto
    // i primi due ostacoli: va piano e dice quando saltare
    const lead = (o) => o.x - (mx + ms * 0.9);
    const near = learn < 2 && list.find((o) => !o.done && o.kind !== 'beer' && lead(o) < speed(el) * K * 0.5 * air * 0.55 && lead(o) > -base);
    if (near && y <= 0.5) hint(L`SALTA ORA! Tocca!`, true); else if (learn < 2) hint(L`Tocca per saltare quando arriva un ostacolo`); else hint('');
    const slow = learn < 2 ? 0.5 : 1;
    const sp = speed(el) * K * slow;
    // salto
    if (buf > 0) { buf -= dt; if (y <= 0.5 && buf > 0) doJump(); }
    vy -= GR * K * dt; y = Math.max(0, y + vy * dt);
    if (y === 0 && vy < 0) { vy = 0; jumps = 0; }
    moto.style.width = moto.style.height = ms + 'px';
    moto.style.left = mx + 'px'; moto.style.bottom = (gy - ms * 0.14 + y) + 'px';
    moto.classList.toggle('air', y > 0); moto.classList.toggle('blink', inv > 0 && turbo <= 0); moto.classList.toggle('turbo', turbo > 0);
    // sfondo che scorre piano (parallasse), terreno veloce
    scroll = (scroll + sp * dt) % 64; ground.style.backgroundPositionX = (-scroll) + 'px';
    bgx -= sp * dt * 0.3; run.style.backgroundPositionX = bgx + 'px';
    // la jeep della Forestale: più botte prendi, più si avvicina
    const cw = Math.min(190, h * 0.36, w * 0.4), ch = cw * 0.6;
    cop.style.width = cw + 'px'; cop.style.height = ch + 'px';
    cop.style.left = (-cw * 0.6 + hits * (mx - cw * 0.45) / LIVES + (turbo > 0 ? -cw * 0.3 : 0)) + 'px';
    cop.style.bottom = (gy - ch * 0.1 + Math.abs(Math.sin(el * 11)) * 3) + 'px';
    // ostacoli: escono a distanza. Spazio minimo = un salto intero + margine, che si stringe col tempo
    gap -= sp * dt;
    if (gap <= 0 && el < DUR - 1.5) {
      const r = Math.random(); const k = el > 9 && r < 0.3 ? 'mud' : el > 5 && r < 0.6 ? 'log' : 'rock';
      const sw = base * SIZE[k][0];
      spawn(k, w + 20);
      const jumpLen = sp / slow * air;                          // quanta strada fa un salto alla velocità piena
      const extra = Math.max(0.12, 0.7 - el * 0.022) + Math.random() * Math.max(0.3, 0.8 - el * 0.016);   // all'inizio larghi, poi sempre più fitti
      gap = sw + jumpLen * 1.1 + sp / slow * extra;
      // ogni tanto una birra in alto proprio sopra l'ostacolo: la prendi saltando
      if (Math.random() < 0.3) { const bw = base * SIZE.beer[0]; spawn('beer', w + 20 + sw / 2 - bw / 2, base * (1.4 + Math.random() * 0.6)); nextBeer = 1.2; }
    }
    nextBeer -= dt;
    if (nextBeer <= 0 && el < DUR - 1.5) {
      // birra bassa (si prende andando dritti) solo se lì davanti non c'è un ostacolo
      const bx = w + 20, bw = base * SIZE.beer[0];
      if (!list.some((o) => !o.done && o.kind !== 'beer' && o.x < bx + bw + base && o.x + base * SIZE[o.kind][0] > bx - base)) { spawn('beer', bx, base * 0.25); nextBeer = 2.2 + Math.random() * 1.6; }
      else nextBeer = 0.15;
    }
    if (inv > 0) inv -= dt;
    if (turbo > 0) { turbo -= dt; turboPts += dt * 4; turboBar.style.width = Math.max(0, turbo / 3 * 100) + '%'; } else turboBar.style.width = '0';
    // moto: contatto sulle ruote e sul corpo, non sulla polvere dietro
    const ax = mx + ms * 0.36, aw = ms * 0.54, ay = gy + y + ms * 0.04, ah = ms * 0.5;
    for (const o of list) {
      if (o.done) continue;
      o.x -= sp * dt;
      const sw = base * SIZE[o.kind][0], sh = base * SIZE[o.kind][1];
      o.e.style.width = sw + 'px'; o.e.style.height = sh + 'px';
      o.e.style.left = o.x + 'px'; o.e.style.bottom = (gy + o.y - (o.kind === 'mud' ? sh * 0.35 : 0)) + 'px';
      if (o.x < -sw - 20) { o.done = true; o.e.remove(); if (o.kind !== 'beer') learn++; continue; }
      if (o.hit) continue;
      const bb = BOX[o.kind];
      const bx = o.x + sw * bb[0], bw = sw * (bb[1] - bb[0]), by = gy + o.y, bh = sh * bb[2];
      if (ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by) {
        if (o.kind === 'beer') {
          o.done = true; o.e.remove(); beers += 1; beerRun += 1; X.sfx.pop(); msg('+5 🍺');
          if (beerRun >= 4) { beerRun = 0; turbo = 3; inv = 3; X.sfx.power(); msg(L`TURBO!`); }
        } else if (turbo > 0) { o.hit = true; o.e.classList.add('smash'); X.sfx.crack(); msg(L`Spazzato!`); turboPts += 3; }
        else if (inv <= 0) {
          o.hit = true; hits += 1; lives -= 1; inv = 1.2; X.sfx.bad(); learn++;
          if (o.kind === 'mud') { X.sfx.splash(); o.e.classList.add('splat'); } else o.e.classList.add('smash');   // il sasso/tronco vola via: la moto non ci resta dentro
          if (y < 1) { vy = 420 * K; jumps = 2; }               // piccolo rimbalzo
          msg(o.kind === 'mud' ? L`Nel fango!` : o.kind === 'log' ? L`Tronco!` : L`Botta!`);
          run.classList.remove('shake'); void run.offsetWidth; run.classList.add('shake');
        }
      }
    }
    const left = Math.max(0, DUR - el);
    document.getElementById('fgTime').textContent = '⏱ ' + Math.ceil(left) + 's';
    document.getElementById('fgLife').textContent = '⛑️'.repeat(Math.max(0, lives)) + '✖️'.repeat(LIVES - Math.max(0, lives));
    document.getElementById('fgBeer').textContent = turbo > 0 ? '🔥 TURBO' : `🍺 ${beerRun}/4`;
    document.getElementById('fgScore').textContent = pts(el);
    if (lives <= 0) { end(false); return; }
    if (left <= 0) { end(true); return; }
    raf = requestAnimationFrame(tick);
  };
  sg.onpointerdown = (e) => { if (e.target.closest('.mg-top')) return; e.preventDefault(); jump(); };   // si tocca ovunque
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
