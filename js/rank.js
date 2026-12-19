// Classifica EDT online. Usa la stessa app web (Google Apps Script + foglio) della classifica di EDT Giro Easy:
import { L } from './i18n.js';
// EDT Kingdom scrive nel "percorso" 19, che Giro Easy non usa. Stessi nomi protetti col codice del telefono,
// e su ilgabbah-ux.github.io nome e codice sono già quelli di Giro Easy.
// Punteggio = stelle, livello nel campo tempo (vince chi ha più stelle, a parità chi è più avanti): vedi MODE2 sotto.
// classifiche nel foglio "Kingdom" (gioco=kingdom), separate da quelle di Giro Easy (dal 10/11/2026)
const API = 'https://script.google.com/macros/s/AKfycbxb8Ky6HSkHLF01ZT-ku_oGIVbS9Fl2pFT427gk38hx_mCL_DQn81IqEl3OtTKykeY/exec';
export const MODE = 19;
// dal v68 Kingdom ha nome e codice suoi sul telefono: non tocca più quelli di Giro Easy (stesso sito)
const NICK_KEY = 'edt-kingdom-nick', CODE_KEY = 'edt-kingdom-code';

const ls = {
  get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* */ } },
};
// una volta sola: chi giocava già a Kingdom si porta dietro nome e codice usati finora (il server li ha copiati nel registro di Kingdom)
if (!ls.get(CODE_KEY) && ls.get('edtKingdom_v1') && ls.get('edt-giro-easy-code')) {
  ls.set(CODE_KEY, ls.get('edt-giro-easy-code'));
  if (!ls.get(NICK_KEY) && ls.get('edt-giro-easy-nick')) ls.set(NICK_KEY, ls.get('edt-giro-easy-nick'));
}
export function getCode() {
  let c = ls.get(CODE_KEY);
  if (!c) { c = Array.from({ length: 6 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join(''); ls.set(CODE_KEY, c); }
  return c;
}
export const getNick = () => ls.get(NICK_KEY);
export const cleanNick = (n) => String(n || '').replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
// nomi volgari o offensivi non ammessi (controlla anche numeri al posto delle lettere: c4zz0 ecc.)
const BAD_IN = ['cazz', 'merd', 'stronz', 'troia', 'puttan', 'vaffancul', 'fancul', 'minchi', 'coglion', 'porcodio', 'diocan', 'diobo', 'porcamadonn', 'madonnapu', 'froci', 'ricchion', 'negro', 'negri', 'nigg', 'hitler', 'nazist', 'fuck', 'shit', 'bitch', 'pussy', 'pompin', 'sborr', 'zoccol', 'bastard', 'mignott', 'culatton', 'fottut', 'scopat', 'cornut'];
const BAD_WORD = ['culo', 'figa', 'fica', 'dick', 'cock', 'ass', 'nazi', 'porco', 'porca', 'dio', 'cane', 'pene', 'tette', 'sesso', 'sex', 'porno', 'porn'];
export function badNick(n) {
  const low = String(n || '').toLowerCase().replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/5/g, 's').replace(/7/g, 't');
  const flat = low.replace(/[^a-zàèéìòù]/g, '');
  if (BAD_IN.some((w) => flat.includes(w))) return true;
  const words = low.split(/[^a-zàèéìòù]+/).filter(Boolean);
  return words.some((w) => BAD_WORD.includes(w)) || (words.includes('porco') && words.includes('dio'));
}
export const setNick = (n) => ls.set(NICK_KEY, cleanNick(n));
const dayISO = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

function jsonp(url, ms = 20000) {
  return new Promise((resolve, reject) => {
    const cb = '__edtk' + Math.random().toString(36).slice(2);
    const s = document.createElement('script');
    const done = (fn, v) => { clearTimeout(t); delete window[cb]; s.remove(); fn(v); };
    const t = setTimeout(() => done(reject, new Error('timeout')), ms);
    window[cb] = (data) => done(resolve, data);
    s.onerror = () => done(reject, new Error('script'));
    s.src = url + '&callback=' + cb;
    document.head.appendChild(s);
  });
}
// Il foglio Google risponde a "top" in 1-2 secondi, ma "add" (che scrive) ne impiega 7-15.
// Prima: fetch con 15 s di tempo e poi, se scadeva, la stessa richiesta rifatta via JSONP con altri 20 s:
// fino a 35 s di attesa e un doppio invio, e alla fine "Niente rete" anche col telefono online (15/12/2026).
// Ora: un tempo per tipo di richiesta e il JSONP solo se fetch fallisce subito (non quando è solo lento).
async function call(params, ms) {
  const url = API + '?' + new URLSearchParams({ minv: 0, act: String(MODE), grp: 'edt', day: dayISO(), gioco: 'kingdom', ...params }).toString();
  const wait = ms || (params.action === 'top' ? 12000 : 30000);
  let data;
  const t0 = Date.now();
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), wait);
    const r = await fetch(url, { signal: ctl.signal, redirect: 'follow' }); clearTimeout(t);
    data = await r.json();
  } catch (e) {
    const left = wait - (Date.now() - t0);
    if ((e && e.name === 'AbortError') || left < 3000) throw new Error('timeout');
    data = await jsonp(url, left);
  }
  if (!data || !data.ok) throw new Error('risposta');
  return data;
}
const real = (e) => !/^zz_/.test(e.n || '');
// Il punteggio tiene solo due cifre per il livello (massimo 99) e il server taglia il "pilota" a 20 caratteri:
// il livello vero si ricava dalle statistiche anonime 'g' (k1 + una cifra per ogni livello raggiunto).
const realLevel = (e) => Math.max(/^k1[0-9a-z]+$/.test(e.g || '') ? e.g.length - 2 : 0, e.s % 100);
// v107: classifica nuova sul percorso 20. Punteggio = solo stelle, livello vero nel campo "tempo" (t).
// Prima (percorso 19) stelle*100 + livello: il livello si fermava a 99 (Albø "liv 99" con oltre 380 livelli)
// e il foglio scarta i punteggi da 150 mila in su, così chi superava 1500 stelle restava fermo (Zappi a 149999 dal 22/11).
// Finché uno non manda le stelle dalla versione nuova si mostra ancora la sua riga vecchia.
export const MODE2 = 20;
const oldOf = (d) => ((d.boards && d.boards[MODE]) || []).filter(real).map((e) => ({ name: e.n, stars: Math.floor(e.s / 100), level: realLevel(e), rider: e.r || '' }));
const newOf = (d) => ((d.boards && d.boards[MODE2]) || []).filter(real).map((e) => ({ name: e.n, stars: +e.s || 0, level: +e.t || realLevel(e), rider: e.r || '' }));
const listOf = (d) => {
  const list = newOf(d), have = new Set(list.map((e) => String(e.name).toLowerCase()));
  oldOf(d).forEach((e) => { if (!have.has(String(e.name).toLowerCase())) list.push(e); });
  return list.sort((a, b) => b.stars - a.stars || b.level - a.level);
};

// ultima classifica generale ricevuta, salvata sul telefono: si mostra subito mentre arriva quella nuova
const LIST_KEY = 'edt-kingdom-rklist', SENT_KEY = 'edt-kingdom-rksent2';
export function cachedTop() { try { const c = JSON.parse(ls.get(LIST_KEY) || 'null'); return c && Array.isArray(c.list) ? c : null; } catch { return null; } }
const keep = (list) => { ls.set(LIST_KEY, JSON.stringify({ t: Date.now(), list })); return list; };
// punteggio già arrivato al server: se non è cambiato non serve rimandarlo (l'invio è la parte lenta)
const sentKey = (stars, level) => stars + '|' + level + '|' + getNick();
export const needsSubmit = (stars, level) => stars > 0 && ls.get(SENT_KEY) !== sentKey(stars, level);
export async function top() { return keep(listOf(await call({ action: 'top' }))); }
// g = statistiche anonime dei livelli: 'k1' + una cifra (base 36) per livello = quante volte è stato perso
export async function submit(stars, level, rider = 'EDT Kingdom', g = '') {
  const name = getNick();
  if (!name || stars <= 0) return null;
  const d = await call({ action: 'add', act: String(MODE2), name, score: stars, mode: MODE2, rider, time: Math.max(1, Math.round(level)), win: 0, v: '1', k: getCode(), ...(g ? { g } : {}) });
  if (!d.taken) ls.set(SENT_KEY, sentKey(stars, level));
  return { taken: !!d.taken, list: keep(listOf(d)) };
}

// ---- gara del weekend: percorso 18 (libero in Giro Easy). Punteggio = id del weekend * 1000 + punti del weekend,
// così il weekend nuovo supera sempre il vecchio; i punti si leggono con s % 1000, il weekend con s / 1000.
// Il server scarta i punteggi sopra 150-160 mila (CAP nel foglio): le classifiche settimanali contano le settimane
// da WK0 in poi, così il numero resta piccolo e la settimana più recente vale sempre di più (il server tiene il migliore).
// Prima (fino alla v79) si usava il numero intero della settimana (circa 2969 × 1000) e nessun punteggio veniva salvato.
const WK0 = 2960, WKK = 1000;
const wkEnc = (w, n) => (w - WK0) * WKK + Math.max(0, Math.min(WKK - 1, Math.round(n)));
const wkDec = (s) => ({ w: Math.floor(s / WKK) + WK0, n: s % WKK });
export const WE_MODE = 18;
const weOf = (d) => ((d.boards && d.boards[WE_MODE]) || []).filter(real).map((e) => ({ name: e.n, id: wkDec(e.s).w, pts: wkDec(e.s).n, rider: e.r || '' }));
export async function weTop() { return weOf(await call({ action: 'top', act: String(WE_MODE) })); }
export async function weSubmit(id, pts, rider = L`EDT Kingdom weekend`) {
  const name = getNick();
  if (!name || pts <= 0) return null;
  const d = await call({ action: 'add', act: String(WE_MODE), name, score: wkEnc(id, pts), mode: WE_MODE, rider, time: 0, win: 0, v: '1', k: getCode() });
  return { taken: !!d.taken, list: weOf(d) };
}

// ---- minigiochi: percorso 16. Punteggio = settimana (da WK0) * 1000 + punti fatti nei minigiochi in quella settimana (max 999).
export const MINI_MODE = 16;
const miniOf = (d) => ((d.boards && d.boards[MINI_MODE]) || []).filter(real).map((e) => ({ name: e.n, w: wkDec(e.s).w, pts: wkDec(e.s).n, rider: e.r || '' }));
export async function miniTop() { return miniOf(await call({ action: 'top', act: String(MINI_MODE) })); }
export async function miniSubmit(w, pts, rider = 'EDT Kingdom mini') {
  const name = getNick();
  if (!name || pts <= 0) return null;
  const d = await call({ action: 'add', act: String(MINI_MODE), name, score: wkEnc(w, pts), mode: MINI_MODE, rider, time: 0, win: 0, v: '1', k: getCode() });
  return { taken: !!d.taken, list: miniOf(d) };
}

// ---- Sfida EDT online: percorso 15 del foglio Kingdom. Punteggio = vittorie online totali.
export const DUEL_MODE = 15;
const duelOf = (d) => ((d.boards && d.boards[DUEL_MODE]) || []).filter(real).map((e) => ({ name: e.n, wins: e.s, rider: e.r || '' }));
export async function duelTop() { return duelOf(await call({ action: 'top', act: String(DUEL_MODE) })); }
export async function duelSubmit(wins, rider = 'EDT Kingdom sfida') {
  const name = getNick();
  if (!name || wins <= 0) return null;
  const d = await call({ action: 'add', act: String(DUEL_MODE), name, score: Math.min(99999, wins), mode: DUEL_MODE, rider, time: 0, win: 0, v: '1', k: getCode() });
  return { taken: !!d.taken, list: duelOf(d) };
}

// ---- forziere di squadra EDT: percorso 17 (libero in Giro Easy). Punteggio = settimana * 10000 + vittorie della settimana.
export const TEAM_MODE = 17;
const teamOf = (d) => ((d.boards && d.boards[TEAM_MODE]) || []).filter(real).map((e) => ({ name: e.n, w: wkDec(e.s).w, wins: wkDec(e.s).n, rider: e.r || '' }));
export async function teamTop() { return teamOf(await call({ action: 'top', act: String(TEAM_MODE) })); }
export async function teamSubmit(w, wins, rider = 'EDT Kingdom team') {
  const name = getNick();
  if (!name || wins <= 0) return null;
  const d = await call({ action: 'add', act: String(TEAM_MODE), name, score: wkEnc(w, wins), mode: TEAM_MODE, rider, time: 0, win: 0, v: '1', k: getCode() });
  return { taken: !!d.taken, list: teamOf(d) };
}

// ---- statistiche dei livelli (anonime: si sommano i dati di tutti, senza nomi)
export async function levelStats() {
  const d = await call({ action: 'top' });
  // una riga per pilota: quella della classifica nuova (percorso 20) se c'è, se no la vecchia
  const by = {};
  for (const m of [MODE, MODE2]) ((d.boards && d.boards[m]) || []).filter(real).forEach((e) => { if (/^k1/i.test(e.g || '')) by[String(e.n).toLowerCase()] = e.g; });
  const rows = Object.values(by);
  const out = {};
  for (const g of rows) for (let i = 2; i < g.length; i++) { const v = parseInt(g[i], 36) || 0; const n = i - 1; out[n] = out[n] || { lost: 0, who: 0 }; out[n].lost += v; if (v) out[n].who++; }
  return { players: rows.length, lv: out };
}

// ---- salvataggio nel cloud (stessa app web: foglio "Salvataggi"). Nome + codice pilota proteggono i progressi.
// Se l'app web non è ancora aggiornata risponde senza "cloud": il gioco lo capisce e non mostra la funzione.
export async function cloudSave(data, lv) {
  const name = getNick(); if (!name) return { err: 'noname' };
  const d = await call({ action: 'cloudsave', name, k: getCode(), data, lv: String(lv || 0) });
  return d.cloud ? d : { unsupported: true };
}
export async function cloudLoad(name, code) {
  const d = await call({ action: 'cloudload', name: cleanNick(name), k: String(code || '').trim().toLowerCase() });
  return d.cloud ? d : { unsupported: true };
}
export const setCode = (c) => ls.set(CODE_KEY, c);

// ---- classifica del Giro infinito: percorso 8 (tolto da Giro Easy nella v59; le righe vecchie hanno versione < 60
// e restano fuori grazie a minv=60). Punteggio = livelli del Giro infinito superati.
export const INF_MODE = 8;
const infOf = (d) => ((d.boards && d.boards[INF_MODE]) || []).filter(real).map((e) => ({ name: e.n, lv: e.s, rider: e.r || '' }));
export async function infTop() { return infOf(await call({ action: 'top', act: String(INF_MODE), minv: 60 })); }
export async function infSubmit(lv, rider = 'EDT Kingdom') {
  const name = getNick();
  if (!name || lv <= 0) return null;
  const d = await call({ action: 'add', act: String(INF_MODE), minv: 60, name, score: Math.min(99999, lv), mode: INF_MODE, rider, time: 0, win: 0, v: '61', k: getCode() });
  return { taken: !!d.taken, list: infOf(d) };
}

// ---- livello del giorno: percorso 14. Punteggio = giorno (da DAY0) * 100 + punti del giorno (max 99):
// il server tiene il migliore, e il giorno nuovo vale sempre più del vecchio; si mostrano solo quelli di oggi.
export const DAILY_MODE = 14, DAY0 = 20789;   // 2/12/2026
const dayEnc = (d, p) => (d - DAY0) * 100 + Math.max(0, Math.min(99, Math.round(p)));
const dailyOf = (d) => ((d.boards && d.boards[DAILY_MODE]) || []).filter(real).map((e) => ({ name: e.n, day: Math.floor(e.s / 100) + DAY0, pts: e.s % 100, rider: e.r || '' }));
export async function dailyTop() { return dailyOf(await call({ action: 'top', act: String(DAILY_MODE) })); }
export async function dailySubmit(day, pts, rider = 'EDT Kingdom oggi') {
  const name = getNick();
  if (!name || pts <= 0) return null;
  const d = await call({ action: 'add', act: String(DAILY_MODE), name, score: dayEnc(day, pts), mode: DAILY_MODE, rider, time: 0, win: 0, v: '1', k: getCode() });
  return { taken: !!d.taken, list: dailyOf(d) };
}
