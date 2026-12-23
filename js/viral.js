// Enduro Drinking Kingdom — tutto quello che fa tornare a giocare e far giocare gli amici:
import { L } from './i18n.js';
// condivisione con immagine, sfida via link, album figurine, ruota della fortuna, forziere, gara del weekend.
import { CHARS } from './kingdom.js';

let X = {};   // contesto passato da game.js: save, persist, showCard, hideCard, I, SRC, sfx, toast, FX, beep, getNick, coinsUI, startLevel, fireworks
export function initViral(ctx) { X = ctx; if (!X.save.album) X.save.album = {}; if (!X.save.albumDone) X.save.albumDone = {}; }
const R = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------- link del gioco ----------------
export function gameURL(params = null) {
  let base = 'https://ilgabbah-ux.github.io/edt-kingdom/';
  try { if (/^https?:/.test(location.protocol) && /github\.io$/.test(location.hostname)) base = location.origin + location.pathname; } catch { /* */ }
  return params ? base + '?' + new URLSearchParams(params).toString() : base;
}

// ---------------- condividi il gioco con gli amici ----------------
export async function shareGame() {
  X.sfx.click();
  // si condivide il LINK (l'anteprima con l'immagine la crea WhatsApp/Telegram da sola), non un file jpg
  const lv = Math.max(1, (X.save.level || 1) - 1);
  const url = gameURL(), text = L`🏍️🍺 Sto giocando a Enduro Drinking Kingdom, il gioco dell'Enduro Drinking Team: sono al livello ${lv}! Gioca gratis dal telefono:`;
  try { if (navigator.share) { await navigator.share({ title: 'Enduro Drinking Kingdom', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); X.toast(L`Link copiato! Incollalo dove vuoi`, 1800); } catch { prompt(L`Copia questo link:`, url); }
}
// ---------------- immagine da condividere ----------------
function loadImg(n) { return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = X.SRC(n); }); }
function cover(ctx, im, W, H) { if (!im) return; const k = Math.max(W / im.width, H / im.height); const w = im.width * k, h = im.height * k; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
function contain(ctx, im, x, y, w, h) { if (!im) return; const k = Math.min(w / im.width, h / im.height); const ww = im.width * k, hh = im.height * k; ctx.drawImage(im, x + (w - ww) / 2, y + (h - hh) / 2, ww, hh); }
function outlined(ctx, txt, x, y, size, fill, stroke = '#0e1d3d', font = 'EDT Display') {
  ctx.font = `${size}px "${font}", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  while (size > 30 && ctx.measureText(txt).width > 960) { size -= 4; ctx.font = `${size}px "${font}", Impact, sans-serif`; }
  ctx.lineWidth = size * .22; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y);
  ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}
// opts: { bg, title, line1, stars (0-3), who, img (figurina), footer }
export async function makeCard(o) {
  try { await Promise.all([document.fonts.load('90px "EDT Display"'), document.fonts.load('800 40px "EDT Body"')]); } catch { /* */ }
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const [bg, logo, star, face, pic] = await Promise.all([loadImg(o.bg || 'map_bg'), loadImg('edt_title'), loadImg('u_stella'), loadImg(CHARS[o.who || 'gabbah'].img), o.img ? loadImg(o.img) : null]);
  cover(ctx, bg, W, H);
  let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(14,29,61,.75)'); g.addColorStop(.35, 'rgba(14,29,61,.15)'); g.addColorStop(.7, 'rgba(14,29,61,.35)'); g.addColorStop(1, 'rgba(8,16,36,.92)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // raggi dietro al centro
  ctx.save(); ctx.translate(W / 2, 900); ctx.globalAlpha = .18; ctx.fillStyle = '#ffe27a';
  for (let i = 0; i < 18; i++) { ctx.rotate(Math.PI / 9); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -1100); ctx.lineTo(60, -1100); ctx.fill(); }
  ctx.restore();
  contain(ctx, logo, 140, 60, 800, 360);
  outlined(ctx, o.title, W / 2, 520, o.title.length > 18 ? 74 : 92, '#ffd34d');
  if (o.line1) outlined(ctx, o.line1, W / 2, 610, 54, '#ffffff', '#0e1d3d', 'EDT Body');
  if (o.stars) for (let k = 0; k < 3; k++) { ctx.globalAlpha = k < o.stars ? 1 : .25; contain(ctx, star, W / 2 - 330 + k * 230, 650, 200, 200); ctx.globalAlpha = 1; }
  if (pic) {
    ctx.save(); ctx.translate(W / 2, 1180); ctx.rotate(-.05);
    ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.fillRect(-300, -380, 600, 760); ctx.shadowBlur = 0;
    ctx.drawImage(pic, -270, -350, 540, 640); ctx.restore();
  } else contain(ctx, face, 190, 880, 700, 760);
  // fascia in basso
  ctx.fillStyle = '#e8322a'; ctx.fillRect(0, 1640, W, 170);
  ctx.fillStyle = '#f2c94c'; ctx.fillRect(0, 1632, W, 10); ctx.fillRect(0, 1810, W, 10);
  outlined(ctx, o.footer || L`MI BATTI? 🍺`, W / 2, 1745, 86, '#ffffff', '#7d120d');
  ctx.font = '800 38px "EDT Body", sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.fillText('ilgabbah-ux.github.io/edt-kingdom', W / 2, 1885);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', .88));
}

export async function shareImage(opts, text, url) {
  X.toast(L`Preparo l'immagine…`, 900);
  const blob = await makeCard(opts);
  const file = blob && new File([blob], 'enduro-drinking-kingdom.jpg', { type: 'image/jpeg' });
  const full = `${text} ${url}`;
  try {
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: full }); return; }
    if (navigator.share) { await navigator.share({ text, url }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  // computer: scarica l'immagine e copia il testo
  if (blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'enduro-drinking-kingdom.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  try { await navigator.clipboard.writeText(full); X.toast(L`Immagine scaricata e link copiato!`, 1500); } catch { X.toast(L`Immagine scaricata!`, 1200); }
}

// ---------------- attestato di fine gioco ----------------
const diplomaStats = () => {
  const b = X.save.best || {}, lv = Object.keys(b).length, st = Object.values(b).reduce((x, y) => x + y, 0), tre = Object.values(b).filter((v) => v >= 3).length;
  return { lv, st, tre, max: X.MAX_LEVEL * 3 };
};
export function shareDiploma() {
  const nick = X.getNick() || L`Un pilota EDT`, d = diplomaStats();
  X.sfx.click();
  shareImage({ bg: 'st11_3', title: L`REGNO EDT CONQUISTATO!`, line1: L`${nick}: ${d.lv} livelli, ${d.st} ⭐`, stars: 3, who: 'gabbah', img: 'forestale_ko', footer: L`CHI MI BATTE? 🍺` },
    L`🏆 Ho conquistato tutto il regno di Enduro Drinking Kingdom: ${d.lv} livelli, dalla Valle fino al Gusta Ranch, con ${d.st} ⭐! Chi mi batte?`, gameURL());
}
export function openDiploma(first = false) {
  const nick = X.getNick() || L`Pilota EDT`, d = diplomaStats();
  X.showCard(`<div class="diploma">
      <div class="dpic" style="background-image:${X.I('st11_3')}"><span style="background-image:${X.I('forestale_ko')}"></span></div>
      <small>${L`ATTESTATO UFFICIALE EDT`}</small>
      <h2>${L`Regno conquistato!`}</h2>
      <p>${L`<b>${esc(nick)}</b> ha liberato la Valle, il Passo, la Cava, il Marocco, l'Oktoberfest, il bosco di Halloween, la baita di Natale, la piazza di Capodanno, la Dakar e il Gusta Ranch. La Forestale si arrende!`}</p>
      <div class="dstats"><div><b>${d.lv}</b><span>${L`livelli`}</span></div><div><b>${d.st}</b><span>⭐</span></div><div><b>${d.tre}</b><span>${L`con 3 ⭐`}</span></div></div>
      ${d.st < d.max ? `<p class="dhint">${L`Sfida finale: rigioca gli scenari dalla mappa e fai 3 stelle ovunque!`}</p>` : `<p class="dhint">${L`Tutto a 3 stelle: sei una leggenda dell'EDT!`}</p>`}
    </div>
    <div class="row"><button id="dLater" class="btn btn-gray">${first ? L`Grande!` : L`Chiudi`}</button><button id="dShare" class="btn btn-play">${L`📣 Condividi`}</button></div>`, {
    dLater: X.hideCard,
    dShare: () => { shareDiploma(); },
  });
}

// vittoria di un livello: immagine + link-sfida
export function shareWin(n, stars, bg, duel = null) {
  const nick = X.getNick() || L`Un amico`;
  const url = gameURL({ sfida: n, s: stars, da: nick, z: X.zone ? X.zone() : 0, ...(duel ? { seme: duel.seed, m: duel.left } : {}) });
  X.sfx.click();
  shareImage({ bg, title: L`LIVELLO ${n} SUPERATO!`, line1: L`${nick} ti sfida`, stars, who: R(['gabbah', 'miti', 'purcello', 'svetlana']), footer: L`MI BATTI? 🍺` },
    L`🏍️🍺 Ho fatto ${stars} ⭐ al livello ${n} di Enduro Drinking Kingdom! Mi batti?`, url);
}

// ---------------- sfida via link ----------------
export function readChallenge() {
  try {
    const q = new URLSearchParams(location.search);
    const n = parseInt(q.get('sfida'), 10);
    if (n > 0 && n <= X.MAX_LEVEL) {
      X.save.challenge = { n, s: Math.min(3, Math.max(1, parseInt(q.get('s'), 10) || 1)), da: String(q.get('da') || L`Un amico`).replace(/[<>"'`\\]/g, '').slice(0, 16) };
      const seed = parseInt(q.get('seme'), 10), m = parseInt(q.get('m'), 10);
      if (seed > 0) { X.save.challenge.seed = seed; X.save.challenge.m = m >= 0 ? m : 0; }
      const z = parseInt(q.get('z'), 10); if (z >= 0 && z <= 8) X.save.challenge.z = z;
      X.persist();
      history.replaceState(null, '', location.pathname);
    }
  } catch { /* */ }
}
export function offerChallenge() {
  const ch = X.save.challenge; if (!ch) return false;
  X.showCard(L`<h2>🏁 Sfida!</h2>${X.speakerHTML('gabbah', ch.seed ? L`<b>${esc(ch.da)}</b> ti sfida a duello sul <b>livello ${ch.n}</b>, con la <b>stessa identica griglia</b>: ha finito con <b>${ch.m} mosse avanzate</b>. Fai meglio?` : L`<b>${esc(ch.da)}</b> ti sfida: fai almeno <b>${ch.s} ${X.IC_S}</b> al <b>livello ${ch.n}</b>. Ce la fai?`)}
    <div class="chstars">${[1, 2, 3].map((k) => `<i class="ic ic-star${k <= ch.s ? ' on' : ''}"></i>`).join('')}</div>
    <div class="row"><button id="cLater" class="btn btn-gray">Dopo</button><button id="cGo" class="btn btn-play">Accetto!</button></div>`, {
    cLater: X.hideCard,
    cGo: () => { X.hideCard(); X.startLevel(ch.n, [], null, true); },
  });
  return true;
}
// a fine livello: com'è andata la sfida
export function challengeResult(n, stars, won, left = 0) {
  const ch = X.save.challenge;
  if (!ch || ch.n !== n) return '';
  if (ch.seed) {   // duello sulla stessa griglia: vince chi avanza più mosse
    const res = !won ? 'lose' : left > ch.m ? 'win' : left === ch.m ? 'tie' : 'lose';
    if (won) { X.save.challenge = null; X.persist(); }
    return `<div class="duel ${res}"><div><b>${L`Tu`}</b><span>${won ? left : '—'}</span></div><em>VS</em><div><b>${esc(ch.da)}</b><span>${ch.m}</span></div></div>
      <p class="chres${res === 'win' ? ' ok' : ''}">${res === 'win' ? L`🏆 Duello vinto contro <b>${esc(ch.da)}</b>!` : res === 'tie' ? L`🤝 Pareggio con <b>${esc(ch.da)}</b>!` : L`${esc(ch.da)} ha avanzato più mosse: rilancia la sfida!`}</p>`;
  }
  if (won && stars >= ch.s) { X.save.challenge = null; X.persist(); return L`<p class="chres ok">🏆 Sfida vinta contro <b>${esc(ch.da)}</b>!</p>`; }
  return L`<p class="chres">${esc(ch.da)} ne ha fatte <b>${ch.s} ${X.IC_S}</b>: riprova!</p>`;
}

// ---------------- album figurine ----------------
export const PAGES = [
  { id: 'piloti', name: L`I piloti EDT`, prize: 300, items: [
    ['gabbah', L`Il Gabbah`, 'c_gabbah', 3], ['miti', 'Miti', 'c_miti', 2], ['mirco', 'Mirco', 'c_mirco', 1], ['purcello', 'Purcello', 'c_purcello', 1],
    ['costa', 'Costa', 'c_costa', 1], ['renard', 'Renard', 'c_renard', 1], ['svetlana', 'Svetlana', 'c_svetlana', 2], ['statua', L`La statua d'oro`, 'b_statua', 3]] },
  { id: 'forestale', name: L`La Forestale`, prize: 250, items: [
    ['fo1', L`La Forestale`, 'forestale', 1], ['fo2', L`Forestale col colbacco`, 'forestale2', 2], ['fo3', L`Forestale del cantiere`, 'forestale3', 2],
    ['multa', L`La multa`, 'o_multa', 1], ['nastro', L`Cantiere chiuso`, 'o_nastro', 1], ['catena', L`Catene da neve`, 'o_catena', 1]] },
  { id: 'momenti', name: L`Momenti EDT`, prize: 400, items: [
    ['m1', L`All'alba nella valle`, 'st1_1', 1], ['m2', L`La bandiera`, 'st1_3', 1], ['m3', L`Tranquilli, è un giro easy`, 'st1_5', 2], ['m4', L`Mirco gela`, 'st2_3', 1],
    ['m5', L`La valanga`, 'st3_1', 2], ['m6', L`La ruspa di Purcello`, 'st3_4', 1], ['m7', L`Svetlana in concerto`, 'st4_1', 2], ['m8', L`Foto di gruppo`, 'st4_3', 3]] },
  { id: 'giro1', name: L`Giro Easy 1`, prize: 300, items: [
    ['g_max', 'Max', 'c_max', 1], ['g_angelo', 'Angelo', 'c_angelo', 1], ['g_gusta', 'Gusta', 'c_gusta', 1], ['g_ciprian', 'Ciprian', 'c_ciprian', 1],
    ['g_daniel', 'Daniel', 'c_daniel', 1], ['g_linus', 'Linus', 'c_linus', 2], ['g_albertone', 'Albertone', 'c_albertone', 1], ['g_andrea', 'Andrea', 'c_andrea', 2]] },
  { id: 'giro2', name: L`Giro Easy 2`, prize: 350, items: [
    ['g_claudio', 'Claudio', 'c_claudio', 1], ['g_luigi', 'Luigi', 'c_luigi', 1], ['g_siro', 'Siro', 'c_siro', 1], ['g_erika', 'Erika', 'c_erika', 2],
    ['g_maggie', 'Maggie', 'c_maggie', 2], ['g_albo', 'Albo', 'c_albo', 1], ['g_sergio', 'Sergio', 'c_sergio', 2], ['g_paletta', 'Paletta', 'c_paletta', 1]] },
  { id: 'marocco', name: L`Marocco`, prize: 450, items: [
    ['g_brizio', 'Brizio', 'c_brizio', 2], ['g_alex', 'Alex', 'c_alex', 2], ['g_guccio', 'Guccio', 'c_guccio', 3], ['fo4', L`La Forestale in vacanza`, 'forestale4', 2],
    ['mm1', L`Partenza per il Marocco`, 'st5_1', 1], ['mm2', L`Il deserto`, 'st5_2', 1], ['mm3', L`La Kasbah`, 'b_kasbah', 2], ['mm4', L`Festa nell'oasi`, 'st5_5', 3]] },
  { id: 'okt', name: L`Oktoberfest`, prize: 500, items: [
    ['ok1', L`Lederhosen addosso`, 'st6_1', 1], ['ok2', L`Il conto della Forestale`, 'st6_2', 1], ['ok3', L`Svetlana sui tavoli`, 'st6_3', 2], ['ok4', L`Prosit finale`, 'st6_4', 3],
    ['fo5', L`La Forestale all'Oktoberfest`, 'forestale5', 2], ['ok5', L`Il tendone EDT`, 'b_tendone', 1], ['ok6', L`Birreria reale`, 'b_birreria', 2], ['ok7', L`Boccale pieno`, 'o_boccale3', 1]] },
  { id: 'hallo', name: L`Halloween`, prize: 550, items: [
    ['hw1', L`Strada sbagliata`, 'st7_1', 1], ['hw2', L`Mirco e i fantasmi`, 'st7_2', 1], ['hw3', L`Svetlana strega`, 'st7_4', 2], ['hw4', L`All'alba`, 'st7_5', 3],
    ['fo6', L`La Forestale vampira`, 'forestale6', 2], ['hw5', L`Il castello dell'EDT`, 'b_castello', 2], ['hw6', L`Salto della luna`, 'b_rampa', 1], ['hw7', L`Zucca`, 'o_zucca', 1]] },
  { id: 'natale', name: L`Natale in baita`, prize: 600, items: [
    ['xm1', L`Verso la baita`, 'st8_1', 1], ['xm2', L`Mirco nella neve`, 'st8_2', 1], ['xm3', L`Brindisi col vin brulè`, 'st8_4', 2], ['xm4', L`Buon Natale EDT`, 'st8_5', 3],
    ['fo7', L`La Forestale Babbo Natale`, 'forestale7', 2], ['xm5', L`La baita dell'EDT`, 'b_baita', 2], ['xm6', L`La slitta a motore`, 'b_slitta', 1], ['xm7', L`Pupazzo di neve`, 'o_pupazzo2', 1]] },
  { id: 'capodanno', name: L`Capodanno`, prize: 650, items: [
    ['ny1', L`Arrivo in piazza`, 'st9_1', 1], ['ny2', L`Lenticchie di Costa`, 'st9_2', 1], ['ny3', L`Conto alla rovescia`, 'st9_4', 2], ['ny4', L`Mezzanotte`, 'st9_5', 3],
    ['fo8', L`La Forestale vigile`, 'forestale8', 2], ['ny5', L`La torre dell'orologio`, 'b_orologio', 2], ['ny6', L`Pista da ballo`, 'b_ballo', 1], ['ny7', L`Fuochi d'artificio`, 'o_botti2', 1]] },
  { id: 'dakar', name: L`La Dakar`, prize: 700, items: [
    ['dk1', L`La partenza`, 'st10_1', 1], ['dk2', L`Il salto di Miti`, 'st10_2', 1], ['dk3', L`Notte al bivacco`, 'st10_4', 2], ['dk4', L`Il podio sul Lago Rosa`, 'st10_5', 3],
    ['fo9', L`La Forestale commissario`, 'forestale9', 2], ['dk5', L`Il camion della Dakar`, 'b_camion9', 2], ['dk6', L`Bivacco dei cammelli`, 'b_cammello', 1], ['dk7', L`La Forestale si arrende`, 'forestale_ko', 3]] },
  { id: 'gusta', name: L`Il Gusta Ranch`, prize: 750, items: [
    ['gr1', L`Arrivo al Ranch`, 'st11_1', 1], ['gr2', L`La revisione`, 'st11_2', 1], ['gr3', L`Banco del trapano`, 'b_trapano', 1], ['gr4', L`Festa in officina`, 'st11_3', 3],
    ['fo10', L`La Forestale ispettore`, 'forestale10', 2], ['gr5', L`La Bestia Nera`, 'b_bestia', 2], ['gr6', L`Il Tempio del Gusta Ranch`, 'b_tempio', 2], ['gr7', L`Gomme chiodate`, 'o_chiodata2', 1]] },
  { id: 'fest', name: L`Il Mirco e Gabbah Fest`, prize: 750, items: [
    ['mf1', L`Si apre il Fest`, 'st12_1', 1], ['mf2', L`Il fonometro`, 'st12_2', 1], ['mf3', L`Il palco del Fest`, 'b_palco11', 1], ['mf4', L`La Forestale balla`, 'st12_3', 3],
    ['fo11', L`La Forestale del fonometro`, 'forestale11', 2], ['mf5', L`La torta dei compleanni`, 'b_torta11', 2], ['mf6', L`Il trono dei festeggiati`, 'b_trono11', 2], ['mf7', L`Salamella alla griglia`, 'tz10_b', 1]] },
  { id: 'sard', name: L`Sardegna on the road`, prize: 750, items: [
    ['sa1', L`Sbarco all'alba`, 'st13_1', 1], ['sa2', L`Il polpo di Costa`, 'st13_2', 1], ['sa3', L`Il nuraghe`, 'b_nuraghe12', 1], ['sa4', L`Tramonto col porceddu`, 'st13_5', 3],
    ['fo12', L`La Forestale del demanio`, 'forestale12', 2], ['sa5', L`Sterrato tra i nuraghi`, 'st13_3', 2], ['sa6', L`La Villa EDT sul mare`, 'b_villa12', 2], ['sa7', L`Fetta d'anguria`, 'tz11_a', 1]] },
  { id: 'battle', name: L`EDT Battle`, prize: 800, items: [
    ['eb1', L`Si apre la Battle`, 'st14_1', 1], ['eb2', L`Sergione contro Renard`, 'st14_2', 1], ['eb3', L`Il ring delle rime`, 'b_ring13', 1], ['eb4', L`Il campione`, 'st14_5', 3],
    ['fo13', L`La Forestale giudice`, 'forestale13', 2], ['eb5', L`Costa e la trota`, 'st14_3', 2], ['eb6', L`La cintura d'oro`, 'b_cintura13', 2], ['eb7', L`Il microfono`, 'tz12_m', 1]] },
  { id: 'frattura', name: L`Frattura Easy`, prize: 800, items: [
    ['fe1', L`Il salto di Mirco`, 'st15_1', 1], ['fe2', L`Ripreso in 4K`, 'st15_2', 1], ['fe3', L`La T7 sola in garage`, 'b_t7_14', 1], ['fe4', L`Dimesso!`, 'st15_5', 3],
    ['fo14', L`La Forestale caposala`, 'forestale14', 2], ['fe5', L`Camomilla alla spina`, 'st15_4', 2], ['fe6', L`Il bar della camomilla`, 'b_camomilla14', 2], ['fe7', L`La tazza di camomilla`, 'tz13_t', 1]] },
  { id: 'corsica', name: L`Corsica selvaggia`, prize: 800, items: [
    ['cor1', L`Sbarco a Bastia`, 'st16_1', 1], ['cor2', L`La mucca sulla strada`, 'st16_2', 1], ['cor3', L`La torre genovese`, 'b_torre15', 1], ['cor4', L`Festa sui bastioni`, 'st16_5', 3],
    ['cor5', L`La Forestale gendarme`, 'forestale15', 2], ['cor6', L`Il sentiero dei pastori`, 'st16_3', 2], ['cor7', L`La cittadella sul mare`, 'b_cittadella15', 2], ['cor8', L`Il formaggio fresco`, 'tz14_b', 1]] },
  { id: 'carnevale', name: L`Carnevale EDT`, prize: 800, items: [
    ['car1', L`Si apre il Carnevale`, 'st17_1', 1], ['car2', L`La battaglia delle arance`, 'st17_3', 1], ['car3', L`Il carro dell'EDT`, 'b_carro16', 1], ['car4', L`Il Re del Carnevale`, 'st17_5', 3],
    ['car5', L`La Forestale in maschera`, 'forestale16', 2], ['car6', L`Costumi per tutti`, 'st17_2', 2], ['car7', L`Il trono del Re`, 'b_trono16', 2], ['car8', L`La chiacchiera`, 'tz15_c', 1]] },
  { id: 'farwest', name: L`Far West`, prize: 800, items: [
    ['far1', L`Il cappello in soffitta`, 'st18_1', 1], ['far2', L`Nel canyon`, 'st18_2', 1], ['far3', L`Il saloon`, 'b_saloon17', 1], ['far4', L`Il rodeo in moto`, 'st18_5', 3],
    ['far5', L`La Forestale sceriffo`, 'forestale17', 2], ['far6', L`In volata col treno`, 'st18_3', 2], ['far7', L`L'arena del rodeo`, 'b_rodeo17', 2], ['far8', L`Il teschio di mucca`, 'tz16_t', 1]] },
  { id: 'sagra', name: L`Sagra di paese`, prize: 800, items: [
    ['sag1', L`Si apre la sagra`, 'st19_1', 1], ['sag2', L`La salsiccia gigante`, 'st19_2', 1], ['sag3', L`La griglia`, 'b_griglia18', 1], ['sag4', L`Il liscio in balera`, 'st19_5', 3],
    ['sag5', L`La Forestale della Pro Loco`, 'forestale18', 2], ['sag6', L`L'albero della cuccagna`, 'st19_3', 2], ['sag7', L`La piazza del campanile`, 'b_campanile18', 2], ['sag8', L`Gli gnocchi`, 'tz17_g', 1]] },
  { id: 'hardenduro', name: L`Hard Enduro`, prize: 800, items: [
    ['har1', L`Il volantino della gara`, 'st20_1', 1], ['har2', L`Sepolti nel fango`, 'st20_2', 1], ['har3', L`La salita impossibile`, 'b_salita19', 1], ['har4', L`Il podio del fango`, 'st20_5', 3],
    ['har5', L`La Forestale commissario`, 'forestale19', 2], ['har6', L`Turbo Purcello`, 'st20_3', 2], ['har7', L`Il ponte di tronchi`, 'b_ponte19', 2], ['har8', L`La borraccia`, 'tz18_b', 1]] },
  { id: 'islanda', name: L`Islanda`, prize: 800, items: [
    ['isl1', L`Benvenuti in Islanda`, 'st21_1', 1], ['isl2', L`Più pecore che persone`, 'st21_2', 1], ['isl3', L`Il geyser`, 'b_geyser20', 1], ['isl4', L`L'aurora boreale`, 'st21_5', 3],
    ['isl5', L`La Forestale islandese`, 'forestale20', 2], ['isl6', L`Doccia gratis`, 'st21_3', 2], ['isl7', L`Il campo dell'aurora`, 'b_aurora20', 2], ['isl8', L`La pecora islandese`, 'tz19_s', 1]] },
  { id: 'luna', name: L`Luna EDT`, prize: 800, items: [
    ['lun1', L`Il decollo`, 'st22_1', 1], ['lun2', L`Salti a gravità zero`, 'st22_2', 1], ['lun3', L`La birreria a gravità zero`, 'b_birreria21', 1], ['lun4', L`La bandiera EDT sulla Luna`, 'st22_5', 3],
    ['lun5', L`La Forestale spaziale`, 'forestale21', 2], ['lun6', L`La Terra dal cratere`, 'st22_3', 2], ['lun7', L`La bandiera EDT`, 'b_bandiera21', 2], ['lun8', L`L'alieno`, 'tz20_a', 1]] },
  // @@MONDI-ALBUM
];
const RAR = { 1: [L`Comune`, 10], 2: [L`Rara`, 4], 3: ['D\'oro', 1] };
const ALL = PAGES.flatMap((p) => p.items.map(([id, name, img, r]) => ({ id, name, img, r, page: p })));
export const ALBUM_PRIZE = 2000;
export const albumCount = () => ALL.filter((s) => X.save.album[s.id]).length;
export const albumTotal = () => ALL.length;
// pesca una figurina (le d'oro sono rare); restituisce { s, dup }
// pagine dell'album di ogni scenario: le figurine che vinci sono quelle dello scenario in cui giochi
const ZONE_PAGES = [['piloti', 'giro1'], ['forestale', 'momenti'], ['giro2', 'momenti'], ['marocco'], ['okt'], ['hallo'], ['natale'], ['capodanno'], ['dakar'], ['gusta'], ['fest'], ['sard'], ['battle'], ['frattura'], ['corsica'], ['carnevale'], ['farwest'], ['sagra'], ['hardenduro'], ['islanda'], ['luna']];
export const zonePage = () => Math.max(0, PAGES.findIndex((p) => p.id === (ZONE_PAGES[X.zone ? X.zone() : 0] || ['piloti'])[0]));
export function drawSticker() {
  const zp = ZONE_PAGES[X.zone ? X.zone() : 0] || ZONE_PAGES[0];
  let src = ALL.filter((s) => zp.includes(s.page.id));
  // se le hai già tutte, ogni tanto ne arriva una di un'altra pagina
  if (src.every((s) => X.save.album[s.id]) && Math.random() < 0.5) src = ALL;
  const pool = src.flatMap((s) => Array(RAR[s.r][1]).fill(s));
  const s = R(pool);
  const dup = !!X.save.album[s.id];
  X.save.album[s.id] = (X.save.album[s.id] || 0) + 1;
  if (dup) X.save.coins += 15;
  X.persist();
  return { s, dup };
}
// figurina comune: si mostra dentro la scheda di vittoria, senza un'altra finestra da chiudere.
// Rare, epiche e pagine completate hanno ancora la loro finestra con la figurina che si gira.
const pageDone = (res) => { const page = res.s.page; return page.items.every(([id]) => X.save.album[id]) && !X.save.albumDone[page.id]; };
export const stickerNeedsPopup = (res) => !!res && (res.s.r > 1 || pageDone(res));
export function stickerInline(res) {
  const { s, dup } = res, page = s.page, have = page.items.filter(([id]) => X.save.album[id]).length;
  return `<div class="stkinline r${s.r}"><i style="background-image:${X.I(s.img)}"></i><div><b>${dup ? L`Doppione: ${s.name}` : L`Nuova figurina: ${s.name}`}</b><small>${dup ? L`+15 monete` : `${page.name} ${have}/${page.items.length}`}</small></div></div>`;
}
// figurina che si gira, poi eventuale premio della pagina completa
export function revealSticker(res) {
  return new Promise((done) => {
    const { s, dup } = res;
    const page = s.page, have = page.items.filter(([id]) => X.save.album[id]).length;
    const complete = have === page.items.length && !X.save.albumDone[page.id];
    X.showCard(L`<h2>${dup ? L`Doppione!` : L`Nuova figurina!`}</h2>
      <div class="stk-flip r${s.r}"><div class="stk-back"></div><div class="stk-front"><i style="background-image:${X.I(s.img)}"></i><b>${s.name}</b><small>${RAR[s.r][0]}</small></div></div>
      <p>${dup ? L`Ce l'avevi già: diventa <b>+15 monete</b>.` : `Pagina <b>${page.name}</b>: ${have}/${page.items.length}`}</p>
      <div class="row"><button id="cAlb" class="btn btn-gray">Album</button><button id="cOk" class="btn btn-play">Ok!</button></div>`, {
      cAlb: () => { X.hideCard(); openAlbum(PAGES.indexOf(page)); done(); },
      cOk: () => { X.hideCard(); if (complete) pageComplete(page).then(done); else done(); },
    });
    X.beep(660, .1, 'triangle', .1); setTimeout(() => { X.sfx.coin(); if (s.r > 1) X.fireworks(s.r === 3 ? 1600 : 700); }, 700);
  });
}
function pageComplete(page) {
  X.save.albumDone[page.id] = 1; X.save.coins += page.prize; X.save.inv.grappa = (X.save.inv.grappa || 0) + 1; X.persist();
  return new Promise((done) => {
    X.fireworks(2400);
    X.showCard(L`<h2>Pagina completa!</h2><p>Hai tutta la pagina <b>${page.name}</b>!</p><p><b>+${page.prize} monete</b> e una <b>Grappa</b> per il prossimo livello.</p>
      <div class="row"><button id="cSh" class="btn btn-gray">📣 Condividi</button><button id="cOk" class="btn btn-play">Grande!</button></div>`, {
      cSh: () => shareImage({ title: L`PAGINA COMPLETA!`, line1: page.name, img: page.items[page.items.length - 1][2], who: 'gabbah', footer: L`TU A CHE PUNTO SEI?` }, L`📒 Ho completato la pagina "${page.name}" dell'album di Enduro Drinking Kingdom!`, gameURL()),
      cOk: () => { X.hideCard(); X.coinsUI(); if (albumCount() >= albumTotal() && !X.save.albumAll) albumComplete().then(done); else done(); },
    });
  });
}
// album completo: premio grosso una volta sola
function albumComplete() {
  X.save.albumAll = 1; X.save.coins += ALBUM_PRIZE; X.save.inv.grappa = (X.save.inv.grappa || 0) + 3;
  if (!X.save.frames.includes('arcobaleno')) X.save.frames.push('arcobaleno');
  X.persist();
  return new Promise((done) => {
    X.fireworks(3500);
    X.showCard(L`<h2>ALBUM COMPLETO!</h2><p>Hai tutte le <b>${albumTotal()}</b> figurine EDT. Sei una leggenda!</p>
      <p><b>+${ALBUM_PRIZE} monete</b>, <b>3 Grappe</b> e la <b>cornice arcobaleno</b> per il tuo pilota.</p>
      <div class="row"><button id="cSh" class="btn btn-gray">📣 Condividi</button><button id="cOk" class="btn btn-play">Grande!</button></div>`, {
      cSh: () => shareImage({ title: L`ALBUM COMPLETO!`, line1: L`Tutte le figurine EDT`, img: 'b_statua', who: 'gabbah', footer: L`TU QUANTE NE HAI?` }, L`📒 Ho completato TUTTO l'album di Enduro Drinking Kingdom!`, gameURL()),
      cOk: () => { X.hideCard(); X.coinsUI(); done(); },
    });
  });
}
export function openAlbum(pi = 0) {
  const p = PAGES[pi];
  const tabs = PAGES.map((pp, i) => `<button class="gtab${i === pi ? ' on' : ''}" data-p="${i}">${pp.name}${X.save.albumDone[pp.id] ? ' ✓' : ''}</button>`).join('');
  const grid = p.items.map(([id, name, img, r]) => X.save.album[id]
    ? `<div class="stk r${r}"><i style="background-image:${X.I(img)}"></i><b>${name}</b>${X.save.album[id] > 1 ? `<em>x${X.save.album[id]}</em>` : ''}</div>`
    : `<div class="stk empty r${r}"><i class="sil" style="background-image:${X.I(img)}"></i><b>?</b></div>`).join('');
  const have = p.items.filter(([id]) => X.save.album[id]).length;
  X.showCard(L`<h2>Album EDT</h2><div class="gtabs">${tabs}</div>
    <p class="small">${have}/${p.items.length} figurine · completa la pagina: <b>+${p.prize} monete</b> · le trovi vincendo i livelli</p>
    <p class="small albtot">Album intero: <b>${albumCount()}/${albumTotal()}</b> · completalo tutto: <b>+${ALBUM_PRIZE} monete</b>, <b>3 Grappe</b> e la <b>cornice arcobaleno</b>${X.save.albumAll ? ' ✓' : ''}</p>
    <div class="stkgrid">${grid}</div>
    <div class="row"><button id="cClose" class="btn btn-play">Chiudi</button></div>`, { cClose: X.hideCard });
  document.querySelectorAll('.gtab[data-p]').forEach((b) => { b.onclick = () => { X.sfx.click(); openAlbum(+b.dataset.p); }; });
}

// ---------------- ruota della fortuna (premio del giorno) ----------------
const WHEEL = [
  { t: '50', coins: 50, w: 6, c: '#2f5fa8' }, { t: L`Moto`, p: 'mH', w: 4, c: '#e8322a' }, { t: '100', coins: 100, w: 4, c: '#ffffff' },
  { t: L`Figurina`, stk: 1, w: 4, c: '#ffd34d' }, { t: '25', coins: 25, w: 6, c: '#2f5fa8' }, { t: L`Tanica`, p: 'bomb', w: 3, c: '#e8322a' },
  { t: '200', coins: 200, w: 2, c: '#ffffff' }, { t: L`Grappa`, p: 'grappa', w: 1, c: '#ffd34d' },
];
const P_NAME = { mH: L`Moto`, bomb: L`Tanica`, grappa: L`Grappa` };
export function spinWheel(streak, onDone) {
  const n = WHEEL.length, seg = 360 / n;
  const grad = WHEEL.map((s, i) => `${s.c} ${i * seg}deg ${(i + 1) * seg}deg`).join(',');
  const labels = WHEEL.map((s, i) => `<span style="transform:rotate(${i * seg + seg / 2}deg)"><b style="color:${s.c === '#ffffff' || s.c === '#ffd34d' ? '#1b3566' : '#fff'}">${s.p ? `<i style="background-image:${X.I({ mH: 'p_moto', bomb: 'p_tanica', grappa: 'p_grappa' }[s.p])}"></i>` : s.stk ? '📒' : `${s.t}<i class="ic ic-coin"></i>`}</b></span>`).join('');
  const spins = streak >= 7 ? 2 : 1;
  X.showCard(L`<h2>Ruota del Giro Easy</h2><p>${streak > 1 ? L`Sei tornato <b>${streak} giorni di fila</b>!` : L`Torna ogni giorno a girarla!`}${spins > 1 ? L` Oggi giri <b>due volte</b>!` : ''}</p>
    <div class="wheelbox"><div class="wptr"></div><div class="wheel" id="wheel" style="background:conic-gradient(${grad})">${labels}<div class="whub"></div></div></div>
    <div class="row"><button id="cSpin" class="btn btn-play">GIRA!</button></div>`, { cSpin: () => go(spins) });
  let rot = 0, busy = false;
  function go(left) {
    if (busy) return; busy = true;
    const btn = document.getElementById('cSpin'); if (btn) btn.disabled = true;
    const pool = WHEEL.flatMap((s, i) => Array(s.w).fill(i));
    const idx = R(pool);
    const target = 360 * 6 + (360 - (idx * seg + seg / 2)) + (Math.random() - .5) * seg * .6;
    rot += target - (rot % 360);
    const w = document.getElementById('wheel');
    w.style.transition = 'transform 4.2s cubic-bezier(.12,.75,.15,1)'; w.style.transform = `rotate(${rot}deg)`;
    let tick = 0; const ti = setInterval(() => { X.beep(900 - tick * 12, .02, 'square', .03); if (++tick > 40) clearInterval(ti); }, 95);
    setTimeout(() => {
      const s = WHEEL[idx];
      let msg;
      if (s.coins) { X.save.coins += s.coins; msg = L`+${s.coins} monete`; }
      if (s.p) { X.save.inv[s.p] = (X.save.inv[s.p] || 0) + 1; msg = `+1 ${P_NAME[s.p]}`; }
      X.persist(); X.coinsUI(); X.sfx.coin(); X.fireworks(800);
      if (s.stk) { X.hideCard(); revealSticker(drawSticker()).then(() => (left > 1 ? spinWheel(1, onDone) : onDone && onDone())); return; }
      X.FX.banner(msg, s.p ? L`la trovi a inizio livello` : '', '#ffd34d');
      busy = false;
      if (left > 1) { const b = document.getElementById('cSpin'); if (b) { b.disabled = false; b.textContent = L`GIRA ANCORA!`; b.onclick = () => go(left - 1); } }
      else { const b = document.getElementById('cSpin'); if (b) { b.disabled = false; b.textContent = L`Ritira!`; b.onclick = () => { X.hideCard(); onDone && onDone(); }; } }
    }, 4400);
  }
}

// ---------------- forziere ogni 3 vittorie di fila ----------------
export function chestTick(won) {
  X.save.winRow = won ? (X.save.winRow || 0) + 1 : 0;
  X.persist();
  return won && X.save.winRow >= 3;
}
export function openChest() {
  X.save.winRow = 0;
  const p = R(['mH', 'bomb', 'grappa', 'mH', 'bomb']);
  X.save.coins += 150; X.save.inv[p] = (X.save.inv[p] || 0) + 1; X.persist();
  const st = drawSticker(), pop = stickerNeedsPopup(st);
  return new Promise((done) => {
    X.showCard(L`<h2>Forziere EDT!</h2><p>3 vittorie di fila!</p><div class="chest" id="chest"><i class="lid"></i><i class="box"></i></div>
      <p id="chestTxt" style="opacity:0"><b>+150 monete</b> · <b>+1 ${P_NAME[p]}</b> · <b>+1 figurina</b></p>${pop ? '' : `<div id="chestStk" style="opacity:0">${stickerInline(st)}</div>`}
      <div class="row"><button id="cOk" class="btn btn-play">Apri!</button></div>`, {
      cOk: () => {
        const ch = document.getElementById('chest');
        if (!ch.classList.contains('open')) {
          ch.classList.add('open'); X.sfx.build(); X.fireworks(1400);
          document.getElementById('chestTxt').style.opacity = 1; const cs = document.getElementById('chestStk'); if (cs) cs.style.opacity = 1;
          document.getElementById('cOk').textContent = L`Prendi!`;
          return;
        }
        X.hideCard(); X.coinsUI(); if (pop) revealSticker(st).then(done); else done();
      },
    });
  });
}

// ---------------- gara del weekend ----------------
// il weekend va da venerdì a domenica; id = numero del venerdì (giorni dal 1970 / 7)
export function weekendInfo(d = new Date()) {
  const day = d.getDay();
  const active = day === 5 || day === 6 || day === 0;
  const fri = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((day + 2) % 7));
  const id = Math.floor(Date.UTC(fri.getFullYear(), fri.getMonth(), fri.getDate()) / 864e5 / 7);
  return { active, id: active ? id : id, last: active ? id - 1 : id, next: active ? null : new Date(fri.getTime() + 7 * 864e5) };
}
export function weekendPoints(gain) {
  const w = weekendInfo();
  if (!w.active) return 0;
  if (!X.save.we || X.save.we.id !== w.id) X.save.we = { id: w.id, pts: 0 };
  X.save.we.pts += gain;
  X.persist();
  return X.save.we.pts;
}

// ---------------- trasferire i progressi su un altro telefono / iPad ----------------
const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function pack(obj) {
  const txt = new TextEncoder().encode(JSON.stringify(obj));
  if (window.CompressionStream) {
    const cs = new Blob([txt]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return 'z' + b64u(new Uint8Array(await new Response(cs).arrayBuffer()));
  }
  return 'j' + b64u(txt);
}
async function unpack(s) {
  const raw = unb64u(s.slice(1));
  if (s[0] === 'z') { const ds = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return JSON.parse(await new Response(ds).text()); }
  return JSON.parse(new TextDecoder().decode(raw));
}
export async function shareProgress() {
  const keep = { ...X.save }; delete keep.run; delete keep.challenge;
  const code = await pack({ v: 1, save: keep, nick: X.getNick(), code: X.getCode() });
  const url = gameURL({ salva: code });
  const text = L`Apri questo link sull'altro telefono o iPad per portarti dietro i progressi di Enduro Drinking Kingdom:`;
  try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); X.toast(L`Link copiato! Incollalo sull'altro dispositivo`, 1800); } catch { prompt(L`Copia questo link:`, url); }
}
// progressi impacchettati per il salvataggio nel cloud
export async function packSave() { const keep = { ...X.save }; delete keep.run; delete keep.challenge; return pack({ v: 1, save: keep }); }
export async function unpackSave(code) { const d = await unpack(code); return d && d.save; }
// link dei progressi pronto in anticipo (per copiarlo con un tocco anche su Safari)
export async function progressLink() {
  const keep = { ...X.save }; delete keep.run; delete keep.challenge;
  return gameURL({ salva: await pack({ v: 1, save: keep, nick: X.getNick(), code: X.getCode() }) });
}
export async function readProgressLink(fromText = null, onNo = null) {
  let code = null;
  if (fromText) { const m = String(fromText).match(/[?&]salva=([\w-]+)/) || String(fromText).trim().match(/^([zj][\w-]{20,})$/); code = m && m[1]; if (!code) { X.toast(L`Non trovo i progressi in quello che hai incollato`, 1800); return false; } }
  else try { code = new URLSearchParams(location.search).get('salva'); } catch { /* */ }
  if (!code) return false;
  if (!fromText) try { history.replaceState(null, '', location.pathname); } catch { /* */ }
  let data;
  try { data = await unpack(code); } catch { X.toast(L`Link dei progressi non valido`, 1500); return false; }
  if (!data || !data.save) return false;
  const s = data.save;
  X.showCard(L`<h2>Progressi trovati</h2><p>Livello <b>${Math.min(s.level || 1, X.MAX_LEVEL)}</b> · <b>${s.coins || 0}</b> monete${data.nick ? L` · nome <b>${esc(data.nick)}</b>` : ''}.</p>
    <p>Li carico su questo dispositivo? Quelli che ci sono adesso (livello <b>${X.save.level || 1}</b>) vengono sostituiti.</p>
    <div class="row"><button id="cNo" class="btn btn-gray">No</button><button id="cYes" class="btn btn-play">Sì, caricali</button></div>`, {
    cNo: () => { X.hideCard(); if (onNo) onNo(); },
    cYes: () => { if (fromText) s.appBonus = s.appBonus || 0; X.replaceSave(s, data.nick, data.code); },
  });
  return true;
}

// ---------------- eventi a data (Halloween, Natale, Oktoberfest) ----------------
// durante l'evento alcune tessere portano un simbolo: toglile per riempire la barra e ritirare i premi
export const EVENTS = [
  { id: 'halloween', name: L`Halloween EDT`, item: L`zucche`, one: L`zucca`, img: 'e_zucca', from: [10, 20], to: [11, 5], color: '#ff7a1a', who: 'gabbah',
    intro: L`Dolcetto o multetto? Nei livelli spuntano le <b>zucche col casco</b>: toglile e vinci i premi di Halloween!` },
  { id: 'natale', name: L`Natale EDT`, item: L`regali`, one: L`regalo`, img: 'e_regalo', from: [12, 8], to: [1, 6], color: '#2f8fd3', who: 'svetlana',
    intro: L`Babbo Natale ha perso i regali sul sentiero! Raccoglili nei livelli e vinci i premi di Natale.` },
  { id: 'oktoberfest', name: L`Oktoberfest EDT`, item: L`brezel`, one: L`brezel`, img: 'e_brezel', from: [9, 18], to: [10, 6], color: '#3d8bff', who: 'purcello',
    intro: L`O'zapft is! Nei livelli trovi i <b>brezel</b>: raccoglili e vinci i premi dell'Oktoberfest.` },
];
export const EV_STEPS = [
  { n: 10, coins: 100 }, { n: 25, p: 'mH' }, { n: 45, coins: 200, stk: 1 }, { n: 70, p: 'bomb' }, { n: 100, coins: 400, p: 'grappa', stk: 1 },
];
const inRange = (d, [m1, d1], [m2, d2]) => {
  const v = (d.getMonth() + 1) * 100 + d.getDate(), a = m1 * 100 + d1, b = m2 * 100 + d2;
  return a <= b ? v >= a && v <= b : v >= a || v <= b;
};
export function currentEvent(d = new Date()) {
  try { const f = new URLSearchParams(location.search).get('evento'); if (f) return EVENTS.find((e) => e.id === f) || null; } catch { /* */ }
  return EVENTS.find((e) => inRange(d, e.from, e.to)) || null;
}
function evState(ev) {
  const yr = new Date().getFullYear() - (ev.id === 'natale' && new Date().getMonth() === 0 ? 1 : 0);
  const id = ev.id + yr;
  if (!X.save.ev || X.save.ev.id !== id) { X.save.ev = { id, n: 0, got: 0 }; X.persist(); }
  return X.save.ev;
}
export function eventProgress() { const ev = currentEvent(); return ev ? { ev, st: evState(ev) } : null; }
// +n oggetti dell'evento; restituisce i premi appena sbloccati
export function eventGain(n = 1) {
  const ev = currentEvent(); if (!ev) return [];
  const st = evState(ev); st.n += n;
  const out = [];
  while (st.got < EV_STEPS.length && st.n >= EV_STEPS[st.got].n) {
    const r = EV_STEPS[st.got]; st.got++;
    if (r.coins) X.save.coins += r.coins;
    if (r.p) X.save.inv[r.p] = (X.save.inv[r.p] || 0) + 1;
    out.push(r);
  }
  X.persist();
  return out;
}
const rewardTxt = (r) => [r.coins ? L`+${r.coins} monete` : '', r.p ? `+1 ${P_NAME[r.p]}` : '', r.stk ? L`+1 figurina` : ''].filter(Boolean).join(' · ');
export function eventRewardsPopup(list) {
  if (!list.length) return Promise.resolve();
  const ev = currentEvent();
  const stk = list.some((r) => r.stk);
  return new Promise((done) => {
    X.fireworks(1400);
    X.showCard(L`<h2>${ev.name}</h2><div class="evbig" style="background-image:${X.I(ev.img)}"></div><p>Premio sbloccato!</p><p><b>${list.map(rewardTxt).join('<br>')}</b></p>
      <div class="row"><button id="cOk" class="btn btn-play">Grande!</button></div>`, { cOk: () => { X.hideCard(); X.coinsUI(); if (stk) revealSticker(drawSticker()).then(done); else done(); } });
  });
}
export function openEvent() {
  const p = eventProgress(); if (!p) return;
  const { ev, st } = p;
  const max = EV_STEPS[EV_STEPS.length - 1].n;
  const marks = EV_STEPS.map((r, i) => `<div class="evm${i < st.got ? ' got' : ''}" style="left:${r.n / max * 100}%"><i></i><small>${r.n}</small></div>`).join('');
  const list = EV_STEPS.map((r, i) => `<div class="evr${i < st.got ? ' got' : ''}"><b>${r.n}</b><span>${rewardTxt(r)}</span><i>${i < st.got ? '✓' : ''}</i></div>`).join('');
  const end = new Date(new Date().getFullYear() + (ev.to[0] < ev.from[0] && new Date().getMonth() + 1 >= ev.from[0] ? 1 : 0), ev.to[0] - 1, ev.to[1], 23, 59);
  const days = Math.max(0, Math.ceil((end - new Date()) / 864e5));
  X.showCard(L`<h2>${ev.name}</h2>${X.speakerHTML(ev.who, ev.intro)}
    <div class="evbar"><div class="evfill" style="width:${Math.min(100, st.n / max * 100)}%;background:${ev.color}"></div>${marks}</div>
    <p class="evcount"><span class="evico" style="background-image:${X.I(ev.img)}"></span> <b>${st.n}</b> ${ev.item} · finisce tra <b>${days} ${days === 1 ? L`giorno` : L`giorni`}</b></p>
    <div class="evlist">${list}</div>
    <div class="row"><button id="cClose" class="btn btn-gray">Chiudi</button><button id="cGo" class="btn btn-play">Gioca!</button></div>`, { cClose: X.hideCard, cGo: () => { X.hideCard(); document.getElementById('btnPlay').click(); } });
}

// ---------------- il tuo pilota: personaggio e colore del casco (si vede in classifica) ----------------
export const PILOTS = ['gabbah', 'miti', 'mirco', 'purcello', 'costa', 'renard', 'svetlana', 'max', 'angelo', 'gusta', 'ciprian', 'daniel', 'linus', 'albertone', 'andrea', 'claudio', 'luigi', 'siro', 'erika', 'maggie', 'albo', 'sergio', 'paletta', 'brizio', 'alex', 'guccio'];
export const HELMETS = ['#e8322a', '#2f5fa8', '#ffd34d', '#4fd25f', '#ff4fa3', '#8a4fff', '#ff7a1a', '#ffffff'];
export function me() { if (!X.save.me) X.save.me = { who: 'gabbah', col: 1 }; return X.save.me; }
// cornici del pilota (si comprano nel Negozio)
export const FRAMES = [
  { id: 'oro', name: L`Cornice d'oro`, cost: 400 }, { id: 'fuoco', name: L`Cornice di fuoco`, cost: 700 },
  { id: 'birra', name: L`Cornice della birra`, cost: 900 }, { id: 'arcobaleno', name: L`Cornice arcobaleno`, cost: 1200 }];
// skin del pilota: cappelli disegnati apposta (img/h_*.webp), si comprano nel Negozio e si vedono in classifica (v103)
export const HATS = [
  { id: 'babbo', name: L`Cappello di Babbo Natale`, cost: 1500 }, { id: 'cowboy', name: L`Cappello da cowboy`, cost: 2000 },
  { id: 'alpino', name: L`Cappello alpino`, cost: 2500 }, { id: 'sombrero', name: L`Sombrero`, cost: 3000 },
  { id: 'birra', name: L`Casco della birra`, cost: 4000 }, { id: 'mago', name: L`Cappello da mago`, cost: 5000 },
  { id: 'vichingo', name: L`Elmo vichingo`, cost: 6000 }, { id: 'corona', name: L`Corona del re`, cost: 10000 }];
// formato: EDTK|pilota|casco|cornice|cappello (le versioni vecchie leggono solo i primi tre/quattro pezzi)
export const riderTag = () => `EDTK|${me().who}|${me().col}${me().fr || me().hat ? '|' + (me().fr || '') : ''}${me().hat ? '|' + me().hat : ''}`;
export function parseRider(r) { const m = /^EDTK\|(\w+)\|(\d+)(?:\|(\w*))?(?:\|(\w+))?/.exec(r || ''); return m && CHARS[m[1]] ? { who: m[1], col: +m[2], fr: m[3] || '', hat: HATS.some((h) => h.id === m[4]) ? m[4] : '' } : null; }
export function avatarHTML(p, size = 34) {
  if (!p) return `<span class="rkav" style="width:${size}px;height:${size}px"></span>`;
  return `<span class="rkav${p.fr ? ' fr-' + p.fr : ''}${p.hat ? ' hat' : ''}" style="width:${size}px;height:${size}px;background-image:${X.I(CHARS[p.who].img)};box-shadow:0 0 0 3px ${HELMETS[p.col] || HELMETS[1]}${p.hat ? `;--hat:${X.I('h_' + p.hat)}` : ''}"></span>`;
}
export function openPilot(onDone) {
  const m = me();
  const faces = PILOTS.map((w) => `<button class="pilot${w === m.who ? ' on' : ''}" data-w="${w}" style="background-image:${X.I(CHARS[w].img)}"></button>`).join('');
  const cols = HELMETS.map((c, i) => `<button class="hcol${i === m.col ? ' on' : ''}" data-c="${i}" style="background:${c}"></button>`).join('');
  X.showCard(L`<h2>Il tuo pilota</h2><p>Scegli chi sei e il colore del casco: ti vedono così in classifica.</p>
    <div class="pilotprev">${avatarHTML(m, 86)}<b>${X.getNick() || L`Tu`}</b></div>
    <div class="pilots">${faces}</div><div class="hcols">${cols}</div>
    ${(X.save.frames || []).length ? `<div class="hcols frs"><button class="frb${!m.fr ? ' on' : ''}" data-f="">${L`Nessuna`}</button>${X.save.frames.map((f) => `<button class="frb${m.fr === f ? ' on' : ''}" data-f="${f}"><span class="rkav fr-${f}"></span></button>`).join('')}</div>` : `<p class="small">${L`Cornici speciali per il tuo pilota nel <b>Negozio</b> (tocca le monete).`}</p>`}
    ${(X.save.hats || []).length ? `<div class="hcols frs"><button class="hatb frb${!m.hat ? ' on' : ''}" data-h="">${L`Nessuno`}</button>${X.save.hats.map((h) => `<button class="hatb frb${m.hat === h ? ' on' : ''}" data-h="${h}"><span class="hati" style="background-image:${X.I('h_' + h)}"></span></button>`).join('')}</div>` : ''}
    <div class="row"><button id="cOk" class="btn btn-play">Fatto</button></div>`, { cOk: () => { X.hideCard(); onDone && onDone(); } });
  document.querySelectorAll('.pilot').forEach((b) => { b.onclick = () => { m.who = b.dataset.w; X.persist(); X.sfx.click(); openPilot(onDone); }; });
  document.querySelectorAll('.hcol').forEach((b) => { b.onclick = () => { m.col = +b.dataset.c; X.persist(); X.sfx.click(); openPilot(onDone); }; });
  document.querySelectorAll('.hatb').forEach((b) => { b.onclick = () => { m.hat = b.dataset.h; X.persist(); X.sfx.click(); openPilot(onDone); }; });
  document.querySelectorAll('.frb').forEach((b) => { b.onclick = () => { m.fr = b.dataset.f; X.persist(); X.sfx.click(); openPilot(onDone); }; });
}

// ---------------- video della vittoria (6 secondi, verticale) per TikTok / Reels ----------------
export async function makeVideo(o) {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw new Error('nosupport');
  const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  const mime = types.find((t) => MediaRecorder.isTypeSupported(t));
  if (!mime) throw new Error('nosupport');
  try { await Promise.all([document.fonts.load('90px "EDT Display"'), document.fonts.load('800 40px "EDT Body"')]); } catch { /* */ }
  const W = 720, H = 1280, c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const [bg, logo, star, face] = await Promise.all([loadImg(o.bg || 'map_bg'), loadImg('edt_title'), loadImg('u_stella'), loadImg(CHARS[o.who || 'gabbah'].img)]);
  // clip della combo migliore: la griglia di quel momento che esplode a onda
  const hl = o.hl && o.hl.grid ? o.hl : null, HLms = hl ? 3000 : 0;
  const hlImgs = {};
  if (hl) await Promise.all([...new Set(hl.grid.flat().filter(Boolean))].map((u) => new Promise((res) => { const im = new Image(); im.onload = () => { hlImgs[u] = im; res(); }; im.onerror = () => res(); im.src = u; })));
  const hlCells = hl ? new Map(hl.cells.map((k) => { const r = Math.floor(k / 8), cc = k % 8; return [r * 100 + cc, Math.hypot(r - hl.r, cc - hl.c)]; })) : null;
  const hlParts = [];
  const drawHL = (k) => {
    const cs = 82, bx = (W - cs * 8) / 2, by = 330;
    const z = 1 + Math.max(0, k - 0.5) * 0.05;
    ctx.drawImage(bg, -W * 0.1, 0, W * 1.2, H);
    ctx.fillStyle = 'rgba(8,16,36,.55)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, by + cs * 4.5); ctx.scale(z, z); ctx.translate(-W / 2, -(by + cs * 4.5));
    if (k > 0.9 && k < 1.6) { const sh = (1.6 - k) * 18; ctx.translate((Math.random() - .5) * sh, (Math.random() - .5) * sh); }
    ctx.fillStyle = '#ffd34d'; ctx.fillRect(bx - 12, by - 12, cs * 8 + 24, cs * 9 + 24);
    ctx.fillStyle = '#1d3a73'; ctx.fillRect(bx - 6, by - 6, cs * 8 + 12, cs * 9 + 12);
    for (let r = 0; r < 9; r++) for (let cc = 0; cc < 8; cc++) {
      const x = bx + cc * cs, y = by + r * cs;
      ctx.fillStyle = (r + cc) % 2 ? '#25488a' : '#2b5299'; ctx.fillRect(x + 2, y + 2, cs - 4, cs - 4);
      const u = hl.grid[r] && hl.grid[r][cc]; const im = u && hlImgs[u]; if (!im) continue;
      const d = hlCells.get(r * 100 + cc), tHit = d === undefined ? 99 : 0.9 + d * 0.07;
      if (k < tHit) { const wob = k > tHit - 0.25 ? 1 + Math.sin(k * 60) * 0.06 : 1; const s3 = cs * 0.9 * wob; ctx.drawImage(im, x + (cs - s3) / 2, y + (cs - s3) / 2, s3, s3); }
      else if (k < tHit + 0.05) { for (let i = 0; i < 6; i++) hlParts.push({ x: x + cs / 2, y: y + cs / 2, vx: (Math.random() - .5) * 22, vy: (Math.random() - .7) * 22, l: 1, c: ['#ffd34d', '#fff', '#ff8a2a'][i % 3] }); }
      if (k >= tHit && k < tHit + 0.3) { ctx.globalAlpha = 1 - (k - tHit) / 0.3; ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(x + cs / 2, y + cs / 2, cs * (0.4 + (k - tHit) * 2), 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
    for (const p of hlParts) { p.x += p.vx; p.y += p.vy; p.vy += .9; p.l -= 1 / 25; ctx.globalAlpha = Math.max(0, p.l); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 9, 9); }
    ctx.globalAlpha = 1;
    ctx.restore();
    for (let i = hlParts.length - 1; i >= 0; i--) if (hlParts[i].l <= 0) hlParts.splice(i, 1);
    contain(ctx, logo, 160, 40, 400, 180);
    const ts = pop((k - 0.6) / 0.45);
    if (ts > 0) { ctx.save(); ctx.translate(W / 2, 1150); ctx.scale(ts, ts); ctx.rotate(-0.05); outlined(ctx, String(hl.title).toUpperCase().slice(0, 22), 0, 0, 62, '#ffd34d'); ctx.restore(); }
    if (k > 0.2) outlined(ctx, L`LIVELLO ${o.n || ''}`, W / 2, 280, 40, '#fff', '#0e1d3d', 'EDT Body');
  };
  const stream = c.captureStream(30);
  // audio: fanfara di vittoria
  let actx = null;
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const dest = actx.createMediaStreamDestination();
    const buf = await fetch((window.__V && window.__V.j_win) || 'audio/j_win.mp3').then((r) => r.arrayBuffer()).then((a) => actx.decodeAudioData(a));
    const src = actx.createBufferSource(); src.buffer = buf; src.connect(dest); src.start(actx.currentTime + 0.3);
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  } catch { /* video senza audio */ }
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4e6 });
  const chunks = []; rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const parts = [];
  const DUR = 6000, t0 = performance.now();
  const ease0 = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const pop = (x) => { x = Math.min(1, Math.max(0, x)); return x < .6 ? ease(x / .6) * 1.15 : 1.15 - (x - .6) / .4 * .15; };
  rec.start(100);
  await new Promise((res) => {
    const frame = (now) => {
      if (hl && now - t0 < HLms) { drawHL((now - t0) / 1000); requestAnimationFrame(frame); return; }
      const t = now - t0 - HLms, k = t / 1000;
      const z = 1.08 + k * 0.03;
      const bw = W * z, bh = bw * (bg ? bg.height / bg.width : 1);
      ctx.drawImage(bg, (W - bw) / 2, (H - Math.max(bh, H * z)) / 2, bw, Math.max(bh, H * z));
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(14,29,61,.7)'); g.addColorStop(.45, 'rgba(14,29,61,.15)'); g.addColorStop(1, 'rgba(8,16,36,.9)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // raggi
      ctx.save(); ctx.translate(W / 2, 600); ctx.rotate(k * .25); ctx.globalAlpha = .16; ctx.fillStyle = '#ffe27a';
      for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-45, -900); ctx.lineTo(45, -900); ctx.fill(); }
      ctx.restore();
      // logo che cade
      const ly = -260 + ease(k / .6) * 300;
      contain(ctx, logo, 110, ly, 500, 230);
      // titolo
      const ts = pop((k - .6) / .5);
      if (ts > 0) { ctx.save(); ctx.translate(W / 2, 360); ctx.scale(ts, ts); outlined(ctx, o.title, 0, 0, 64, '#ffd34d'); ctx.restore(); }
      if (k > 1.1 && o.line1) { ctx.globalAlpha = Math.min(1, (k - 1.1) * 3); outlined(ctx, o.line1, W / 2, 425, 38, '#fff', '#0e1d3d', 'EDT Body'); ctx.globalAlpha = 1; }
      // stelle una alla volta con scintille
      for (let s2 = 0; s2 < 3; s2++) {
        const st = k - 1.4 - s2 * .35; const sc = pop(st / .4);
        const sx = W / 2 - 200 + s2 * 200, sy = 540;
        if (s2 < o.stars && sc > 0) {
          ctx.save(); ctx.translate(sx, sy); ctx.scale(sc, sc); ctx.rotate((1 - Math.min(1, st / .4)) * -1.2); contain(ctx, star, -80, -80, 160, 160); ctx.restore();
          if (st > 0 && st < .25 && parts.length < 300) for (let i = 0; i < 14; i++) parts.push({ x: sx, y: sy, vx: (Math.random() - .5) * 18, vy: (Math.random() - .7) * 18, l: 1, c: ['#ffd34d', '#fff', '#e8322a', '#2f5fa8'][i % 4] });
        } else { ctx.globalAlpha = .25; contain(ctx, star, sx - 70, sy - 70, 140, 140); ctx.globalAlpha = 1; }
      }
      // personaggio che entra
      const fx = W - ease((k - 2.2) / .6) * 560 - 40;
      if (k > 2.2) contain(ctx, face, fx - 180, 660, 560, 500);
      // coriandoli
      if (k > 2.4 && parts.length < 300) parts.push({ x: Math.random() * W, y: -10, vx: (Math.random() - .5) * 3, vy: 4 + Math.random() * 4, l: 2.5, c: ['#ffd34d', '#fff', '#e8322a', '#2f5fa8'][Math.floor(Math.random() * 4)], r: 1 });
      for (const p of parts) { p.x += p.vx; p.y += p.vy; if (!p.r) p.vy += .6; p.l -= 1 / 30; ctx.globalAlpha = Math.max(0, Math.min(1, p.l)); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.r ? 10 : 7, p.r ? 6 : 7); }
      ctx.globalAlpha = 1;
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].l <= 0 || parts[i].y > H) parts.splice(i, 1);
      // fascia finale
      if (k > 3.4) {
        const fy = H - ease((k - 3.4) / .4) * 210;
        ctx.fillStyle = '#f2c94c'; ctx.fillRect(0, fy - 6, W, 6);
        ctx.fillStyle = '#e8322a'; ctx.fillRect(0, fy, W, 130);
        outlined(ctx, o.footer || L`MI BATTI? 🍺`, W / 2, fy + 88, 62, '#fff', '#7d120d');
        ctx.fillStyle = '#0e1d3d'; ctx.fillRect(0, fy + 130, W, 80);
        ctx.font = '800 28px "EDT Body", sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('ilgabbah-ux.github.io/edt-kingdom', W / 2, fy + 180);
      }
      if (t < DUR) requestAnimationFrame(frame); else res();
    };
    requestAnimationFrame(frame);
  });
  await new Promise((res) => { rec.onstop = res; rec.stop(); });
  try { actx && actx.close(); } catch { /* */ }
  return new Blob(chunks, { type: mime.split(';')[0] });
}
export async function shareVideo(n, stars, bg, hl = null) {
  X.toast(hl ? L`Preparo la clip della tua combo… (9 secondi)` : L`Preparo il video… (6 secondi)`, 2500);
  let blob;
  try { blob = await makeVideo({ bg, title: L`LIVELLO ${n} SUPERATO!`, line1: L`${X.getNick() || L`Io`} ti sfida`, stars, who: me().who, hl, n }); } catch { X.toast(L`Questo telefono non sa registrare il video: uso l'immagine`, 1800); shareWin(n, stars, bg); return; }
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
  const file = new File([blob], L`enduro-drinking-kingdom-livello-${n}.${ext}`, { type: blob.type });
  const url = gameURL({ sfida: n, s: stars, da: X.getNick() || L`Un amico` });
  const text = L`🏍️🍺 Livello ${n} di Enduro Drinking Kingdom con ${stars} ⭐! Mi batti?`;
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `${text} ${url}` }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  try { await navigator.clipboard.writeText(`${text} ${url}`); } catch { /* */ }
  X.toast(L`Video salvato! Caricalo su TikTok o Reels`, 1800);
}

// ---------------- regali tra amici (via link, senza server) ----------------
const GIFTS = { mH: [L`una Moto`, 'p_moto'], bomb: [L`una Tanica`, 'p_tanica'], grappa: [L`una Grappa`, 'p_grappa'] };
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const canGiftToday = () => (X.save.giftSent || 0) !== today();
export async function shareGift() {
  if (!canGiftToday()) { X.toast(L`Oggi hai già regalato: torna domani!`, 1500); return; }
  const g = R(['mH', 'mH', 'bomb', 'grappa']);
  const nick = X.getNick() || L`Un amico`;
  const code = btoa(unescape(encodeURIComponent(JSON.stringify({ d: nick.slice(0, 16), g, t: today(), id: Math.random().toString(36).slice(2, 9) })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const url = gameURL({ regalo: code });
  const text = L`🎁 Ti ho regalato ${GIFTS[g][0]} in Enduro Drinking Kingdom! Aprilo qui e ricambia:`;
  X.save.giftSent = today(); X.persist();
  try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') { X.save.giftSent = 0; X.persist(); return; } }
  try { await navigator.clipboard.writeText(text + ' ' + url); X.toast(L`Link del regalo copiato! Mandalo a un amico`, 1800); } catch { prompt(L`Copia questo link:`, url); }
}
export function readGift() {
  let code = null;
  try { code = new URLSearchParams(location.search).get('regalo'); } catch { /* */ }
  if (!code) return false;
  try { history.replaceState(null, '', location.pathname); } catch { /* */ }
  let g;
  try { g = JSON.parse(decodeURIComponent(escape(atob(code.replace(/-/g, '+').replace(/_/g, '/'))))); } catch { return false; }
  if (!g || !GIFTS[g.g] || !g.id) return false;
  const got = X.save.giftsGot || (X.save.giftsGot = { day: 0, n: 0, ids: [] });
  if (got.day !== today()) { got.day = today(); got.n = 0; }
  const from = String(g.d || L`Un amico`).replace(/[<>"'`\\]/g, '').slice(0, 16);
  if (got.ids.includes(g.id)) { X.toast(L`Questo regalo l'hai già aperto`, 1500); return false; }
  if (got.n >= 3) { X.toast(L`Oggi hai già aperto 3 regali: riprova domani!`, 1800); return false; }
  got.ids = [...got.ids.slice(-40), g.id]; got.n++;
  X.save.inv[g.g] = (X.save.inv[g.g] || 0) + 1; X.persist();
  X.showCard(L`<h2>🎁 Un regalo!</h2><div class="giftbox" style="background-image:${X.I(GIFTS[g.g][1])}"></div>
    <p><b>${esc(from)}</b> ti ha regalato <b>${GIFTS[g.g][0]}</b>: la trovi prima di ogni livello, nei "Parti con un aiuto?".</p>
    <div class="row"><button id="cLater" class="btn btn-gray">Grazie!</button><button id="cBack" class="btn btn-share">🎁 Ricambia</button></div>`, {
    cLater: X.hideCard, cBack: () => { X.hideCard(); shareGift(); },
  });
  return true;
}
