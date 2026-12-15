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
    fuga: L`La moto va da sola tra colline e trampolini: tocca per <b>saltare</b> sassi e tronchi, tieni premuto per volare più lontano. Resisti <b>45 secondi</b>.`,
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
// 15/12 (sera): rifatta da capo come enduro vero. Moto con fisica: GAS e FRENO, colline, dossi e salti.
// In aria GAS alza il muso e FRENO lo abbassa: atterri dritto o cadi. La jeep della Forestale insegue sempre più veloce.
function playFuga() {
  stop(); alive = true;
  const DUR = 45, LIVES = 3;
  const sg = stage('fuga', {
    title: L`Fuga dalla Forestale`,
    hud: `<span id="fgTime">⏱ ${DUR}s</span><span id="fgLife">${'⛑️'.repeat(LIVES)}</span><span id="fgGap">🚙 —</span><span id="fgScore">0</span>`,
    scene: `<div class="fuga-run fg2" id="fgRun"><canvas id="fgCv"></canvas><b class="fg-msg" id="fgMsg"></b><i class="fg-turbo" id="fgTurbo"></i>
      <button class="fg-pad fg-gas fg-jump" id="fgJump">${L`SALTA!`}</button></div>`,
    intro: L`La moto va da sola su e giù per le colline. Tocca per <span class="g">SALTARE</span> sassi e tronchi: tieni premuto per saltare più lontano, tocca di nuovo in aria per il doppio salto.<small>Birre = turbo · salti lunghi e trampolini = punti · la jeep non deve prenderti per 45 secondi</small>`,
    demo: `<i class="dm-moto" style="background-image:${X.I('fx_moto')}"></i><i class="dm-rock" style="background-image:${X.I('o_sasso1')}"></i>`,
    onGo: () => { raf = requestAnimationFrame(tick); },
  });
  const run = document.getElementById('fgRun'), cv = document.getElementById('fgCv'), cx = cv.getContext('2d');
  const turboBar = document.getElementById('fgTurbo');
  const img = {};
  for (const n of ['fx_moto', 'mg_jeep', 'o_sasso1', 'o_sasso2', 'mg_tronco', 'mg_fango', 't0_birra', 'mg_fuga_loop']) {
    const im = new Image(); im.src = (X.I(n).match(/url\(['"]?(.*?)['"]?\)/) || [])[1]; img[n] = im;
  }
  // ---- comandi (15/12 sera): la moto va da sola; un tasto, SALTA. Tieni premuto = salto più lungo, in aria un secondo tocco = doppio salto ----
  let hold = false, jumps = 0;
  const gas = true, brake = false;
  const press = (on) => { if (on && !hold) jump(); hold = on; const bt = document.getElementById('fgJump'); if (bt) bt.classList.toggle('on', on); };
  const ptrs = new Set();
  sg.addEventListener('pointerdown', (e) => { if (e.target.closest('.mg-top') || document.getElementById('mgIntro')) return; e.preventDefault(); ptrs.add(e.pointerId); press(true); });
  const rel = (e) => { ptrs.delete(e.pointerId); if (!ptrs.size) press(false); };
  sg.addEventListener('pointerup', rel); sg.addEventListener('pointercancel', rel);
  const kd = (e) => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); press(true); } }, ku = (e) => { if (e.key === ' ' || e.key === 'ArrowUp') press(false); };
  addEventListener('keydown', kd); addEventListener('keyup', ku);

  // ---- terreno: punti ogni 40 unità, curve morbide, con dossi/rampe/salti che crescono con la distanza ----
  const SEG = 60, pts = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  let genX = pts.length, lastH = 0;
  const add = (...hs) => { for (const h of hs) { pts.push(h); lastH = h; genX += 1; } };
  const gen = (upto) => {
    while (genX * SEG < upto) {
      const lvl = Math.min(1, genX * SEG / 12000), r = Math.random(), L0 = lastH;
      if (r < 0.22 + lvl * 0.08) {                       // trampolino: rincorsa, labbro, atterraggio in discesa
        const k = 30 + Math.random() * 20 + lvl * 15, drop = 50 + Math.random() * 40 + lvl * 50;
        add(L0, L0 + k * 0.4, L0 + k, L0 + k - 20, L0 + k - drop * 0.6, L0 + k - drop, L0 + k - drop);
      } else if (r < 0.36 + lvl * 0.1) {                 // salto nel vuoto: un gradino giù
        const d = 45 + Math.random() * 40 + lvl * 40;
        add(L0, L0 + 6, L0 - d, L0 - d - 10, L0 - d - 10);
      } else if (r < 0.5 + lvl * 0.1) {                  // gobbe in fila
        const g = 18 + Math.random() * 14 + lvl * 10;
        add(L0 + g, L0, L0 + g, L0, L0 + g * 1.2, L0);
      } else {                                           // collina morbida (salite mai troppo ripide)
        let d = (Math.random() - 0.45) * (50 + lvl * 30);
        if (L0 > 200) d = -Math.abs(d); if (L0 < -200) d = Math.abs(d);
        add(L0 + d * 0.5, L0 + d);
      }
    }
  };
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const ground = (x) => {                     // Catmull-Rom
    const f = x / SEG, i = Math.floor(f), t = f - i;
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  };
  const slope = (x) => Math.atan2(ground(x + 2) - ground(x - 2), 4);

  // ---- oggetti: sassi, tronchi, fango, birre ----
  const things = [];
  let nextThing = 700;
  const place = (upto) => {
    while (nextThing < upto) {
      const x = nextThing, lvl = Math.min(1, x / 9000), r = Math.random();
      if (Math.abs(slope(x)) > 0.18 || Math.abs(slope(x + 60)) > 0.25 || Math.abs(slope(x - 60)) > 0.25) { nextThing += 30; continue; }   // solo su tratti piani, mai sui trampolini
      const k = r < 0.34 ? 'rock' : r < 0.52 ? 'log' : r < 0.68 ? 'mud' : 'beer';
      const air = k === 'beer' && Math.random() < 0.5;
      things.push({ k, x, y: air ? 70 + Math.random() * 60 : 0, im: k === 'rock' ? (Math.random() < 0.5 ? 'o_sasso1' : 'o_sasso2') : k === 'log' ? 'mg_tronco' : k === 'mud' ? 'mg_fango' : 't0_birra', done: false });
      nextThing += 190 + Math.random() * (320 - lvl * 150);
    }
  };
  const SZ = { rock: [34, 30], log: [70, 30], mud: [100, 22], beer: [30, 30] };

  // ---- stato ----
  const G = 900, ACC = 520, MAXV = 430, BRK = 700, ROT = 5.5;
  const b = { x: 300, y: 0, vx: 0, vy: 0, s: 60, ang: 0, av: 0, air: false, airT: 0, flips: 0, spin: 0 };
  let jx = 20, jv = 150, t0 = 0, last = 0, lives = LIVES, over = false, score = 0, beers = 0, beerRun = 0, turbo = 0, crashT = 0, cam = { x: 0, y: 0 }, mud = 0, best = 0, learn = true;
  gen(2000); place(2000);
  b.y = ground(b.x);
  const jump = () => {
    if (!alive || over || crashT > 0 || !t0) return;
    if (!b.air) { const a = slope(b.x); b.air = true; b.vx = b.s * Math.cos(a); b.vy = Math.max(0, b.s * Math.sin(a)) + 400; b.av = 0; b.airT = 0; b.spin = 0; b.y += 2; jumps = 1; X.sfx.swap(); }
    else if (jumps < 2) { b.vy = Math.max(b.vy, 0) + 330; jumps = 2; X.sfx.click(); }
  };
  const msg = (t) => { const mm = document.getElementById('fgMsg'); if (mm) { mm.textContent = t; mm.classList.remove('on'); void mm.offsetWidth; mm.classList.add('on'); } };
  const norm = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const crash = () => {
    lives -= 1; crashT = 1.1; b.y = Math.max(ground(b.x), Math.min(b.y, ground(b.x) + 10)); b.s = 0; b.vx = 0; b.vy = 0; b.av = 0; b.flips = 0; b.spin = 0;
    X.sfx.bad(); msg(lives > 0 ? L`Caduto!` : L`Preso!`); run.classList.remove('shake'); void run.offsetWidth; run.classList.add('shake');
  };
  const end = (escaped) => {
    over = true; removeEventListener('keydown', kd); removeEventListener('keyup', ku);
    if (!escaped) X.sfx.bad();
    const total = Math.round(score + (escaped ? 60 : 0) + (escaped && lives === LIVES ? 40 : 0));
    setTimeout(() => {
      if (!alive) return;
      const line = escaped
        ? (lives === LIVES ? L`Sparito nel bosco senza un graffio… Questo verbale lo scrivo contro ignoti.` : L`Mi è scappato anche stavolta! La prossima volta porto il quad.`)
        : L`Preso! Documenti, libretto e quella birra la sequestro io.`;
      finish('fuga', total, line);
    }, escaped ? 400 : 1000);
  };

  const step = (dt, el) => {
    const tb = turbo > 0;
    if (crashT > 0) { crashT -= dt; if (crashT <= 0) { b.air = false; b.y = ground(b.x); b.ang = slope(b.x); b.s = 40; } return; }
    if (!b.air) {
      const a = slope(b.x);
      let acc = (gas ? ACC * (tb ? 1.7 : 1) : 0) - (brake ? BRK : 0) - G * Math.sin(a) * 0.8 - b.s * 0.35;
      if (mud > 0) acc -= b.s * 2.2;
      b.s = Math.max(0, Math.min(tb ? MAXV * 1.4 : MAXV, b.s + acc * dt));
      const vx = b.s * Math.cos(a), vy = b.s * Math.sin(a);
      const nx = b.x + vx * dt, ballY = b.y + vy * dt - 0.5 * G * dt * dt;
      if (ground(nx) < ballY - 1.2 && b.s > 120) {          // il terreno scappa via sotto le ruote: si vola
        b.air = true; b.vx = vx; b.vy = vy; b.av = 0; b.airT = 0; b.spin = 0; b.x = nx; b.y = ballY;
      } else { b.x = nx; b.y = ground(nx); b.ang += (a - b.ang) * Math.min(1, dt * 18); }
    } else {
      b.vy -= G * dt * (hold && b.vy > 0 ? 0.5 : 1);   // tenendo premuto in salita si vola più lontano
      b.x += b.vx * dt; b.y += b.vy * dt; b.airT += dt;
      // in aria la moto si raddrizza da sola verso il terreno sotto
      const tgt = slope(b.x + b.vx * 0.15);
      const want = 3.5 * norm(tgt - b.ang) + (b.vy > 0 ? 0.6 : -0.3);
      b.av += (want - b.av) * Math.min(1, dt * 10); b.av = Math.max(-ROT, Math.min(ROT, b.av));
      const da = b.av * dt; b.ang += da; b.spin += da;
      if (Math.abs(b.spin) >= Math.PI * 2) { b.flips += 1; b.spin -= Math.sign(b.spin) * Math.PI * 2; msg(L`GIRO! +25`); score += 25; X.sfx.combo ? X.sfx.combo() : X.sfx.star(); }
      const gy = ground(b.x);
      if (b.y <= gy) {
        const a = slope(b.x), diff = Math.abs(norm(b.ang - a));
        b.y = gy;
        if (diff > 1.0) { crash(); return; }
        b.air = false; b.ang = a; jumps = 0;
        const along = b.vx * Math.cos(a) + b.vy * Math.sin(a);
        b.s = Math.max(30, along * (1 - diff * 0.6));
        const at = b.airT;
        if (at > 0.35) {
          const p = Math.round(at * 20);
          if (diff < 0.18) { score += p + 15; msg(L`Atterraggio perfetto! +${p + 15}`); b.s = Math.min(MAXV * 1.2, b.s + 60); X.sfx.star(); }
          else { score += p; msg(`+${p}`); X.sfx.swap(); }
        }
        b.ang = a;
      }
    }
    // oggetti
    for (const o of things) {
      if (o.done || Math.abs(o.x - b.x) > 80) continue;
      const [w, h] = SZ[o.k], oy = ground(o.x) + o.y;
      const dx = Math.abs(o.x - b.x), by = b.y + 14;
      if (o.k === 'beer') {
        if (dx < 28 && Math.abs(oy + h / 2 - by) < 34) { o.done = true; beers += 1; beerRun += 1; score += 5; X.sfx.pop(); msg('+5 🍺');
          if (beerRun >= 4) { beerRun = 0; turbo = 3.5; X.sfx.power(); msg(L`TURBO!`); } }
      } else if (o.k === 'mud') {
        if (dx < w / 2 && b.y - ground(b.x) < 6) { if (mud <= 0) { X.sfx.splash(); msg(L`Fango!`); } mud = 0.15; }
      } else if (dx < w / 2 && b.y - oy < h * 0.8) {
        o.done = true;
        if (turbo > 0) { o.smash = 1; X.sfx.crack(); msg(L`Spazzato!`); score += 5; continue; }
        o.smash = 1; X.sfx.crack(); crash(); msg(o.k === 'log' ? L`Tronco! Caduto` : L`Sasso! Caduto`);   // preso in pieno: si cade
      }
    }
    if (mud > 0) mud -= dt;
    if (turbo > 0) turbo -= dt;
    // jeep: sempre più veloce, rallenta un attimo dopo che cadi (così hai una possibilità)
    jv = 175 + el * 4;
    jx += jv * dt * (crashT > 0 ? 0.6 : 1);
    const lead = b.x - jx;
    if (lead < 60 && crashT <= 0) { lives = 0; msg(L`Preso!`); X.sfx.bad(); }
    if (b.x - jx > 560) jx = b.x - 560;       // la jeep non resta mai troppo indietro
    score += b.s * dt * 0.02;
    if (b.y < -2000) crash();
  };

  const draw = (el) => {
    const dpr = Math.min(2, devicePixelRatio || 1), W = run.clientWidth, H = run.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const S = Math.min(H / 520, W / 420) * dpr;   // scala del mondo
    const vw = cv.width / S, vh = cv.height / S;
    cam.x = b.x - vw * 0.24;   // si vede più strada davanti
    const ty = b.y + vh * 0.2; cam.y += (ty - cam.y) * 0.08;
    const sx = (x) => (x - cam.x) * S, sy = (y) => cv.height * 0.5 - (y - cam.y) * S;
    // cielo + sfondo con parallasse
    const bg = img.mg_fuga_loop;
    cx.fillStyle = '#8fd3ff'; cx.fillRect(0, 0, cv.width, cv.height);
    if (bg.complete && bg.naturalWidth) {
      // solo la parte alta dello sfondo (cielo, alberi, colline): la stradina disegnata in basso la copre il terreno vero
      const sh0 = bg.naturalHeight * 0.72, bh = cv.height * 0.9, bw = bh * bg.naturalWidth / sh0, off = -((cam.x * S * 0.2) % bw);
      for (let x = off - bw; x < cv.width; x += bw) cx.drawImage(bg, 0, 0, bg.naturalWidth, sh0, x, 0, bw, bh);
      cx.fillStyle = '#3f6f2c'; cx.fillRect(0, bh - 2, cv.width, cv.height - bh + 2);
    }
    // terreno
    const x0 = cam.x - 20, x1 = cam.x + vw + 20;
    gen(x1 + 400); place(x1 + 400);
    cx.beginPath(); cx.moveTo(sx(x0), cv.height);
    for (let x = x0; x <= x1; x += 6) cx.lineTo(sx(x), sy(ground(x)));
    cx.lineTo(sx(x1), cv.height); cx.closePath();
    const gr = cx.createLinearGradient(0, 0, 0, cv.height); gr.addColorStop(0, '#a5743f'); gr.addColorStop(1, '#5e3b1c');
    cx.fillStyle = gr; cx.fill();
    cx.beginPath(); for (let x = x0; x <= x1; x += 6) { const X2 = sx(x), Y2 = sy(ground(x)); x === x0 ? cx.moveTo(X2, Y2) : cx.lineTo(X2, Y2); }
    cx.lineWidth = 7 * S; cx.strokeStyle = '#4f8f3a'; cx.stroke(); cx.lineWidth = 2 * S; cx.strokeStyle = '#2f5d22'; cx.stroke();
    // oggetti
    for (const o of things) {
      if (o.x < x0 - 120 || o.x > x1 + 120) continue;
      if (o.done && !o.smash) continue;
      const [w, h] = SZ[o.k], im = img[o.im]; if (!im.complete) continue;
      const gy = ground(o.x) + o.y - (o.k === 'mud' ? 8 : 0);
      cx.save(); cx.translate(sx(o.x), sy(gy));
      if (o.smash) { o.smash += 0.05; cx.translate(o.smash * 60 * S, -o.smash * 80 * S); cx.rotate(o.smash * 4); cx.globalAlpha = Math.max(0, 1.6 - o.smash); if (o.smash > 1.6) { o.smash = 0; } }
      else if (o.k !== 'beer' && o.k !== 'mud') cx.rotate(-slope(o.x));
      if (o.k === 'beer') { cx.shadowColor = '#ffd34d'; cx.shadowBlur = 12 * S; cx.translate(0, -Math.sin(el * 5 + o.x) * 3 * S); }
      cx.drawImage(im, -w / 2 * S, -h * S, w * S, h * S); cx.restore();
    }
    // jeep
    const jm = img.mg_jeep;
    if (jm.complete) { const jw = 110, jh = 66, ja = slope(jx); cx.save(); cx.translate(sx(jx), sy(ground(jx))); cx.rotate(-ja); cx.drawImage(jm, -jw * 0.5 * S, (-jh + 6 + Math.abs(Math.sin(el * 12)) * -2) * S, jw * S, jh * S); cx.restore(); }
    // moto
    const mm = img.fx_moto;
    if (mm.complete) {
      const ms = 88;
      cx.save(); cx.translate(sx(b.x), sy(b.y)); cx.rotate(-b.ang + (crashT > 0 ? (1.1 - crashT) * 3 : 0));
      if (turbo > 0) { cx.shadowColor = '#ff8a00'; cx.shadowBlur = 16 * S; }
      if (crashT > 0) cx.globalAlpha = 0.7;
      cx.drawImage(mm, -ms * 0.55 * S, -ms * 0.86 * S, ms * S, ms * S); cx.restore();
    }
    // freccia: quanto è vicina la jeep
    const lead = b.x - jx;
    if (sx(jx) < 0) { cx.fillStyle = lead < 250 ? '#ff3b30' : '#ffd000'; cx.font = `bold ${18 * S}px sans-serif`; cx.fillText('◀ 🚙 ' + Math.round(lead / 10) + 'm', 8 * S, 60 * S); }
  };

  const tick = (t) => {
    if (!alive || !document.getElementById('fgCv')) { stop(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); return; }
    if (!t0) t0 = t;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (over) { draw((t - t0) / 1000); raf = requestAnimationFrame(tick); return; }
    const el = (t - t0) / 1000;
    const n = Math.ceil(dt / (1 / 120));
    for (let i = 0; i < n; i++) step(dt / n, el);
    if (learn && el > 9) learn = false;
    if (learn) { const nx = things.find((o) => !o.done && (o.k === 'rock' || o.k === 'log') && o.x > b.x && o.x - b.x < b.s * 0.45); hint(nx && !b.air ? L`SALTA ORA! Tocca!` : L`Tocca per saltare sassi e tronchi`, !!(nx && !b.air)); }
    else hint('');
    draw(el);
    turboBar.style.width = turbo > 0 ? Math.max(0, turbo / 3.5 * 100) + '%' : '0';
    const left = Math.max(0, DUR - el);
    document.getElementById('fgTime').textContent = '⏱ ' + Math.ceil(left) + 's';
    document.getElementById('fgLife').textContent = '⛑️'.repeat(Math.max(0, lives)) + '✖️'.repeat(LIVES - Math.max(0, lives));
    document.getElementById('fgGap').textContent = turbo > 0 ? '🔥 TURBO' : `🍺 ${beerRun}/4`;
    document.getElementById('fgScore').textContent = Math.round(score);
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
