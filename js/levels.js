// EDT Kingdom — livelli
import { L } from './i18n.js';
import { makeRng, ROWS, COLS } from './engine.js';
import { TUNED as TUNED0, HTUNED as HT0, ETUNED as ET0 } from './tuned.js';

// Layout (9 righe x 8 colonne):
// '.' normale   '#' casella vuota (fuori griglia)
// m/M fango (1/2 strati)   r/R sasso (1/2 colpi)   c/C cassa di birra (1/2 colpi)
// k tessera incatenata   t multa della Forestale (si allarga!)
const LY = (s) => s.trim().split('\n').map((x) => x.trim());

const HAND = {
  1: { moves: 20, colors: 5, tiles: [[0, 12]],
    intro: ['gabbah', L`Primo giro: metti in fila 3 birre uguali e sono tue. Tranquillo, è un giro easy.`] },
  2: { moves: 20, colors: 5, tiles: [[1, 14], [3, 10]], layout: LY(`
    ##....##
    #......#
    ........
    ........
    ........
    ........
    ........
    #......#
    ##....##`),
    intro: ['miti', L`Metti in fila 4 tessere e ti esce una <b>moto</b>: parte a manetta e si porta via tutta la riga.`] },
  3: { moves: 24, colors: 5, layout: LY(`
    ........
    ........
    ........
    ..mmmm..
    .mmmmmm.
    .mmmmmm.
    ..mmmm..
    ........
    ........`),
    intro: ['mirco', L`Qui è tutto fango. Fai i tris sopra le pozze per pulirle. Io vi guardo da qui... campa giù.`] },
  4: { moves: 25, colors: 5, layout: LY(`
    ........
    ........
    r..rr..r
    ........
    ........
    .r.rr.r.
    ........
    ........
    ........`),
    intro: ['purcello', L`Sassi in mezzo al sentiero! Fai i tris <b>accanto</b> ai sassi per spaccarli. E se ti pianti, arrivo io da dietro.`] },
  5: { moves: 24, colors: 5, boss: { hp: 150, every: 5 },
    intro: ['forestale', L`Alt! Forestale. Sentiero chiuso. Ogni 5 mosse vi tiro un sasso in mezzo ai piedi, e poi vi faccio pure la multa.`] },
  6: { moves: 26, colors: 5, layout: LY(`
    ........
    ........
    ........
    ........
    cc....cc
    ........
    ..cccc..
    ........
    ........`),
    intro: ['gabbah', L`Casse di birra in mezzo al sentiero! Si aprono come i sassi: fai i tris lì accanto. Peccato sprecarle.`] },
  7: { moves: 27, colors: 5, tiles: [[2, 12]], layout: LY(`
    ........
    ........
    .k....k.
    ..k..k..
    ...kk...
    ..k..k..
    .k....k.
    ........
    ........`),
    intro: ['renard', L`Qualcuno ha incatenato i pezzi del garage! Non si spostano, ma se li metti in un tris la catena salta.`] },
  8: { moves: 26, colors: 5, layout: LY(`
    ###..###
    ##....##
    #.mmmm.#
    .mMMMMm.
    .mMMMMm.
    .mMMMMm.
    #.mmmm.#
    ##....##
    ###..###`),
    intro: ['mirco', L`Fango profondo, quello col <b>2</b>: va pulito due volte. Io aspetto all'asciutto.`] },
  9: { moves: 26, colors: 5, layout: LY(`
    ........
    ........
    ........
    ...tt...
    ...tt...
    ........
    ........
    ........
    ........`),
    intro: ['forestale', L`Vi ho lasciato qualche <b>multa</b>. Se in un turno non ne togliete nessuna, se ne aggiunge un'altra. Buon divertimento!`] },
  10: { moves: 26, colors: 5, boss: { hp: 170, every: 5 }, layout: LY(`
    ........
    ........
    r......r
    ........
    ...rr...
    ........
    r......r
    ........
    ........`),
    intro: ['forestale', L`Libretto, assicurazione e patente. E quella gomma lì è omologata?`] },
  11: { moves: 26, colors: 5, layout: LY(`
    #mmmmmm#
    mm....mm
    m......m
    m......m
    m......m
    m......m
    m......m
    mm....mm
    #mmmmmm#`),
    intro: ['costa', L`Il fango ha circondato la mia bancarella! Pulisci tutto il bordo, che il pesce deve restare fresco.`] },
  12: { moves: 27, colors: 5, tiles: [[0, 18]], layout: LY(`
    ........
    ........
    CC....CC
    ........
    ...CC...
    ........
    cc....cc
    ........
    ........`),
    intro: ['gabbah', L`Casse doppie: ci vogliono due colpi. E intanto raccogli le birre, che stasera si festeggia.`] },
  13: { moves: 29, colors: 6, layout: LY(`
    ........
    .mmmmmm.
    .mkmmkm.
    .mmmmmm.
    ...kk...
    .mmmmmm.
    .mkmmkm.
    .mmmmmm.
    ........`),
    intro: ['purcello', L`Fango e catene insieme. Ce la fai da solo o ti serve la spinta?`] },
  14: { moves: 26, colors: 6, layout: LY(`
    ........
    .r....r.
    ........
    ..t..t..
    ........
    ..t..t..
    ........
    .r....r.
    ........`),
    intro: ['forestale', L`Multe e sassi, il mio menù preferito. Se lasciate correre, le multe si moltiplicano.`] },
  15: { moves: 27, colors: 6, boss: { hp: 190, every: 4 }, layout: LY(`
    ........
    ........
    ........
    cc....cc
    ........
    ..cccc..
    ........
    ........
    ........`),
    intro: ['forestale', L`Ho sequestrato le vostre casse di birra. E ora tiro sassi ogni 4 mosse!`] },
  16: { moves: 28, colors: 6, layout: LY(`
    ........
    .m....m.
    ........
    ..MMMM..
    ...MM...
    ..MMMM..
    ........
    ........
    mmmmmmmm`),
    intro: ['mirco', L`Questo è il sentiero dopo tre giorni di pioggia. Buona fortuna, io resto in tenda.`] },
  17: { moves: 24, colors: 6, tiles: [[4, 16], [5, 16]], layout: LY(`
    ###..###
    ##....##
    #......#
    ........
    ........
    ........
    #......#
    ##....##
    ###..###`),
    intro: ['renard', L`Mi servono gomme e stivali per il garage. Tante. Tranquillo, te li pago... prima o poi.`] },
  18: { moves: 30, colors: 6, layout: LY(`
    ........
    .CCCCCC.
    .C....C.
    .C.kk.C.
    .C.kk.C.
    .C....C.
    .CCCCCC.
    ........
    ........`),
    intro: ['gabbah', L`Il forte delle casse! Dentro ci sono i pezzi incatenati. Sfondalo e libera tutto.`] },
  19: { moves: 32, colors: 6, layout: LY(`
    ##mmmm##
    #m....m#
    .r.tt.r.
    ...kk...
    m.c..c.m
    ...kk...
    .r....r.
    #m....m#
    ##mmmm##`),
    intro: ['miti', L`Un po' di tutto: fango, sassi, casse, catene e pure una multa. Io riprendo, tu spacca.`] },
  20: { moves: 28, colors: 6, boss: { hp: 220, every: 4 }, layout: LY(`
    ........
    ........
    ........
    ..t..t..
    ........
    ........
    .r....r.
    ........
    ........`),
    intro: ['forestale', L`Ancora voi? Oggi ho il blocchetto nuovo, ancora da inaugurare. E pure le multe che si allargano!`] },
};

const BOSS_LINES = [
  L`Marmitta aperta in zona protetta? Questa la scrivo in stampatello.`,
  L`Vi ho visto dal binocolo. Anche quando nascondevate la birra.`,
  L`Qui i cinghiali dormono. Spegnete quei motori o arrivano i sassi!`,
  L`Libretto, assicurazione e patente. E quella gomma lì è omologata?`,
];

// obiettivi calcolati dal disegno della griglia
function goalsFrom(layout = [], tiles = []) {
  const all = layout.join('');
  const cnt = (re) => (all.match(re) || []).length;
  const goals = tiles.map(([t, n]) => ({ type: 'tile', t, n }));
  const mud = cnt(/m/g) + cnt(/M/g) * 2;
  if (mud) goals.push({ type: 'mud', n: mud });
  const rock = cnt(/r/g) + cnt(/R/g);
  if (rock) goals.push({ type: 'rock', n: rock });
  const crate = cnt(/[cC]/g);
  if (crate) goals.push({ type: 'crate', n: crate });
  const chain = cnt(/k/g);
  if (chain) goals.push({ type: 'chain', n: chain });
  const multa = cnt(/t/g);
  if (multa) goals.push({ type: 'multa', n: multa });
  const velox = cnt(/v/g);
  if (velox) goals.push({ type: 'velox', n: velox });
  const gomme = cnt(/g/g);
  if (gomme) goals.push({ type: 'gomme', n: gomme });
  const gem = cnt(/x/g);
  if (gem) goals.push({ type: 'gem', n: gem });
  const mug = cnt(/b/g);
  if (mug) goals.push({ type: 'mug', n: mug });
  return goals;
}

// difficoltà a onde (come in Royal Match): un livello "Difficile" ogni 10 e un "Super difficile" per regno,
// con meno mosse e premi più grossi; i 2 livelli dopo sono più facili per rifiatare
const HARD = new Set([17, 27, 37, 47, 56, 66, 79, 87, 98, 108, 117, 127, 137, 147, 157, 168, 177, 187, 198, 207, 217, 229, 237, 247, 257, 267, 277, 287, 297, 307, 317, 327, 337, 347, 357, 367, 377, 387, 397, 407, 417]);
const SUPER = new Set([43, 73, 103, 133, 163, 193, 223, 253, 283, 313, 343, 373, 403]);
// 28/11: dall'Oktoberfest in poi un livello difficile ogni 5 (anche quelli che finiscono per 2)
for (let n = 122; n <= 420; n += 10) if (!SUPER.has(n)) HARD.add(n);
// dal 421: difficili a ogni ...7 e ...2, super difficili a ogni ...13 di ogni mondo (come nei mondi prima)
for (let n = 421; n <= 900; n++) { if (n % 30 === 13) SUPER.add(n); else if (n % 10 === 7 || n % 10 === 2) HARD.add(n); }
export const isHard = (n) => (n > MAX_LEVEL ? n % 10 === 7 || n % 30 === 13 : HARD.has(n) || SUPER.has(n));
export const isSuper = (n) => (n > MAX_LEVEL ? n % 30 === 13 : SUPER.has(n));
export const hardKind = (n) => (SUPER.has(n) ? 2 : HARD.has(n) ? 1 : 0);
export const isBreather = (n) => !hardKind(n) && n % 5 !== 0 && (hardKind(n - 1) > 0 || (n <= 120 && hardKind(n - 2) > 0));   // dal 121 un solo livello di respiro dopo un difficile
// scenario "naturale" di un livello (1-30 Valle, 31-60 Passo, ...)
export const natZone = (n) => (n > MAX_LEVEL ? ((n - MAX_LEVEL - 1) % 300) % 9 : n > 420 ? 14 + Math.floor((n - 421) / 30) : n > 390 ? 13 : n > 360 ? 12 : n > 330 ? 11 : n > 300 ? 10 : n > 270 ? 9 : n > 240 ? 8 : n > 210 ? 7 : n > 180 ? 6 : n > 150 ? 5 : n > 120 ? 4 : n > 90 ? 3 : n > 60 ? 2 : n > 30 ? 1 : 0);
// z = scenario in cui si gioca: se è diverso da quello naturale il livello viene costruito con gli ostacoli di quello scenario,
// con la difficoltà del numero di livello e le mosse tarate col simulatore (TUNED)
// ---------- GIRO INFINITO: dopo il 300 i livelli continuano per sempre ----------
// ogni livello prende lo schema di un livello avanzato (151-270) e lo ricostruisce in uno scenario che ruota fra i 9 regni,
// con la sua onda di difficoltà (Difficile ogni 10, Super difficile ogni 30, boss ogni 10) e una salita lenta delle mosse
export const isEndless = (n) => n > MAX_LEVEL;
export const endlessZone = (n) => ((n - MAX_LEVEL - 1) % ENDLESS_CYCLE) % 9;
const endlessKind = (n) => (n % 30 === 13 ? 2 : n % 10 === 7 ? 1 : 0);
// i primi 300 sono tarati col simulatore (ETUNED, tools/tuneendless.mjs); poi il ciclo ricomincia con una mossa in meno ogni giro (fino a -4)
export const ENDLESS_CYCLE = 300;
function endlessLevel(n, z) {
  const kk = n - MAX_LEVEL - 1, k = kk % ENDLESS_CYCLE, lap = Math.floor(kk / ENDLESS_CYCLE), n0 = MAX_LEVEL + 1 + k;
  let base;
  if (n0 % 10 === 0) base = 155 + 5 * ((Math.floor(k / 10) * 7) % 24);   // boss: uno dei livelli-boss avanzati
  else {
    base = 151 + ((k * 47) % 120);
    for (let g = 0; g < 40; g++) {
      if (base % 5 && !hardKind(base) && !isBreather(base) && !getLevel(base, z).drops) break;   // niente boss, difficili o livelli a caduta come base
      base = base >= 270 ? 151 : base + 1;
    }
  }
  const lv = getLevel(base, z);
  lv.n = n; lv.endless = true; lv.base = base; delete lv.intro;
  const hk = endlessKind(n0), bre = !hk && n0 % 10 !== 0 && (endlessKind(n0 - 1) || endlessKind(n0 - 2));
  if (!lv.time) {
    if (ETUNED[271 + k]) lv.moves = ETUNED[271 + k];   // la tabella è nata quando il Giro infinito partiva dal 271
    if (!lv.time && !lv.boss && !lv.drops && !lv.hard) lv.moves = Math.max(10, Math.round(lv.moves * diffK(n)));
    else if (!lv.boss && hk) lv.moves = Math.max(12, Math.round(lv.moves * (hk === 2 ? 0.8 : 0.88)));
    lv.moves = Math.max(10, lv.moves - Math.min(4, lap));
  } else if (!lv.boss) lv.time = Math.max(60, lv.time - Math.min(30, lap * 10));
  lv.hard = hk > 0; lv.superHard = hk === 2; lv.breather = !!bre; lv.zone = z;
  return lv;
}
// 28/11 il Gabbah: «troppo facile». Mosse tarate col simulatore (vince 8-9 volte su 10) e poi tolte un po' alla volta:
// niente fino al Marocco (90), poi sempre meno fino a -18% al 330 e nel Giro infinito. I livelli a caduta restano com'erano (già al limite).
export const diffK = (n) => (n <= 90 ? 1 : n > MAX_LEVEL ? 0.86 : Math.max(0.82, 1 - 0.18 * (n - 90) / 240));
// 2/12: i nuovi giocatori si fermavano tra il 5 e il 15 → mosse tarate perché il simulatore vinca 9-10 volte su 10 (massimo +35%)
const ONB = {7: 20, 8: 25, 9: 18, 10: 19, 11: 31, 13: 34, 14: 36, 15: 25, 16: 41, 17: 22, 19: 51, 20: 38, 21: 19, 22: 27, 23: 17, 24: 42, 25: 30, 26: 29, 27: 22, 30: 31};
export function getLevel(n, z = natZone(n)) {
  if (n > MAX_LEVEL) return endlessLevel(n, z);
  const zn = natZone(n);
  let lv0;
  if (z === zn) { lv0 = baseLevel(n); if (BALANCE[n]) lv0.moves = BALANCE[n]; }
  else { lv0 = themedLevel(n, z); if (!lv0.time) lv0.moves = Math.round(lv0.moves * 1.2) + 2; }   // non ancora tarato: un po' di margine
  addTreasure(lv0, n, z);
  if (!lv0.time && TUNED[z] && TUNED[z][n]) lv0.moves = TUNED[z][n];   // mosse tarate col simulatore
  const hk = hardKind(n);
  if (!lv0.time && !lv0.boss) {
    if (hk) lv0.moves = (HTUNED[z] && HTUNED[z][n]) || Math.max(12, Math.round(lv0.moves * (hk === 2 ? 0.78 : 0.87)));
    else if (isBreather(n)) lv0.moves = Math.min(60, Math.ceil(lv0.moves * 1.15) + 1);
  }
  if (!lv0.time && !lv0.boss && !hk && !isBreather(n) && !lv0.drops) lv0.moves = Math.max(10, Math.round(lv0.moves * diffK(n)));
  if (z === zn && ONB[n] && !lv0.time) lv0.moves = ONB[n];   // primi livelli: più mosse, chi comincia non deve fermarsi subito (tools/tuneonb.mjs)
  lv0.hard = hk > 0; lv0.superHard = hk === 2; lv0.breather = isBreather(n);
  lv0.zone = z;
  return lv0;
}
// tesori sepolti: in circa un livello su 6 (dal 21 in poi) alcune caselle nascondono un forziere da dissotterrare
function addTreasure(lv, n, z) {
  if (n < 21 || lv.boss || lv.time || lv.drops || !lv.layout) return;
  const h = (n * 2654435761 + z * 40503) >>> 0;
  if (h % 6 !== 2) return;
  const rng = makeRng(h);
  const G = lv.layout.map((r) => r.split(''));
  const want = 6 + Math.min(4, Math.floor(n / 40));
  let placed = 0;
  for (let g = 0; g < 300 && placed < want; g++) {
    const r = 1 + Math.floor(rng() * (ROWS - 2)), c = Math.floor(rng() * (COLS / 2)), c2 = COLS - 1 - c;
    if (G[r][c] !== '.' && G[r][c] !== 'm') continue;
    G[r][c] = 'x'; placed++;
    if (G[r][c2] === '.' || G[r][c2] === 'm') { G[r][c2] = 'x'; placed++; }
  }
  lv.layout = G.map((r) => r.join(''));
  const all = lv.layout.join('');
  lv.goals = lv.goals.filter((g) => g.type !== 'mud');
  const mud = (all.match(/m/g) || []).length + (all.match(/M/g) || []).length * 2;
  if (mud) lv.goals.push({ type: 'mud', n: mud });
  lv.goals.unshift({ type: 'gem', n: (all.match(/x/g) || []).length });
  lv.goals = lv.goals.slice(0, 3);
  lv.moves += 3;
}
let TUNED = TUNED0 || {};
let HTUNED = HT0 || {};
let ETUNED = ET0 || {};
export function setTuned(t) { TUNED = t || {}; }
function themedLevel(n, z) {
  const rng = makeRng(n * 7919 + 13 + z * 104729);
  const tier = Math.floor((n - 1) / 5);
  const nn = z * 30 + ((n - 1) % 30) + 1;   // il livello "gemello" dentro lo scenario, per i tipi di ostacolo
  if (n % 5 === 0) {
    const lv = bossLevel(n, rng, tier, z);
    return lv;
  }
  const lv = z >= 6 ? partyLevel(nn, rng, tier, z) : z === 5 ? halloLevel(nn, rng, tier) : z === 4 ? oktoberLevel(nn, rng, tier) : z === 3 ? moroccoLevel(nn, rng, tier) : plainLevel(nn, rng, tier, z);
  lv.n = n;
  return lv;
}

// mosse calibrate con il simulatore (tools/tune.mjs)
const BALANCE = {1: 20, 2: 20, 3: 20, 4: 16, 5: 18, 6: 16, 7: 16, 8: 18, 9: 16, 10: 16, 11: 26, 12: 19, 13: 29, 14: 26, 15: 24, 16: 30, 17: 20, 18: 34, 19: 39, 20: 28, 21: 16, 22: 26, 23: 16, 24: 30, 25: 26, 26: 23, 27: 19, 28: 36, 29: 16, 30: 28, 31: 34, 32: 20, 33: 28, 34: 29, 35: 30, 36: 28, 37: 25, 38: 23, 39: 15, 40: 30, 41: 15, 42: 27, 43: 29, 44: 29, 45: 35, 46: 31, 47: 21, 48: 36, 49: 26, 50: 33, 51: 17, 52: 23, 53: 22, 54: 21, 55: 36, 56: 21, 57: 15, 58: 29, 59: 15, 60: 37, 61: 25, 62: 26, 63: 28, 64: 23, 65: 34, 66: 21, 67: 34, 68: 35, 69: 25, 70: 37, 71: 15, 72: 20, 73: 30, 74: 28, 75: 36, 76: 24, 77: 15, 78: 15, 79: 19, 80: 38, 81: 31, 82: 15, 83: 25, 84: 40, 85: 40, 86: 33, 87: 30, 88: 22, 89: 40, 90: 42};  // ritoccate (ott. 2026) dove i giocatori normali perdevano troppo

const BOSS_LINES3 = [
  L`Cantiere chiuso! Caschetto, giubbino arancione e un blocchetto nuovo di zecca.`,
  L`In cava si va a passo d'uomo. Voi andate a passo di moto: multa!`,
  L`Ho chiamato anche i rinforzi. Sono io, con un altro cappello.`,
  L`Qui ogni sasso è sotto sequestro. E presto anche voi.`,
];
const BOSS_LINES2 = [
  L`Quassù comanda la Forestale d'alta quota. Gomme da neve? Senza, è multa!`,
  L`Ho le ciaspole, il fischietto e un blocchetto nuovo. Fate i bravi.`,
  L`Il ghiaccio è dalla mia parte. Vediamo quanto scivolate.`,
  L`Al Passo i limiti li decido io. E sono bassissimi.`,
];
const BOSS_LINES4 = [
  L`Sono in vacanza, ma il blocchetto me lo porto sempre dietro.`,
  L`Nel deserto il limite è 30 all'ora. Anche per i cammelli.`,
  L`Ho messo autovelox dietro ogni duna. Sorridete!`,
  L`Mio cugino al Passo vi saluta. E vi fa la multa.`,
];
// zona 4, il Marocco: sabbia (k), acqua che si allarga (t), autovelox (v), gomme (g), fusti da portare giù (d), livelli a tempo
function moroccoLevel(n, rng, tier) {
  const colors = 6;
  const pick = ['sand', 'velox', 'drop', 'time', 'gomme', 'water', 'velox+sand', 'drop+sand', 'gomme+mud', 'dune+sand', 'spice+mud', 'velox+gomme'];
  const FIRST = { 91: 'sand', 92: 'velox', 93: 'drop', 94: 'time', 96: 'gomme', 97: 'water' };   // ogni novità da sola, la prima volta
  const kind = FIRST[n] || pick[(n * 5 + Math.floor(rng() * 3)) % pick.length];
  if (kind === 'time') {
    const a = Math.floor(rng() * colors), b2 = (a + 1 + Math.floor(rng() * (colors - 1))) % colors;
    const layout = thin(makeLayout(rng, tier, rng() < .5 ? 'mud' : 'chain', rng() < .4), rng, 10);
    const goals = [{ type: 'tile', t: a, n: 22 + Math.min(tier, 6) }, { type: 'tile', t: b2, n: 22 + Math.min(tier, 6) }, ...goalsFrom(layout)];
    return { n, moves: 999, time: 105 + goals.length * 10, colors, goals, layout };
  }
  const base = [kind.includes('sand') ? 'chain' : '', kind.includes('water') ? 'multa' : '', kind.includes('mud') ? 'mud' : '', kind.includes('dune') ? 'rock' : '', kind.includes('spice') ? 'crate' : ''].filter(Boolean).join('+');
  const G = makeLayout(rng, tier, base || 'none', rng() < 0.45).map((r) => r.split(''));
  const free = (r, c) => G[r][c] === '.';
  const sym = (r, c, ch) => { if (free(r, c)) G[r][c] = ch; if (free(r, 7 - c)) G[r][7 - c] = ch; };
  if (kind.includes('velox')) for (let i = 0, g = 0; i < 2 + (tier > 20 ? 1 : 0) && g < 80; g++) { const r = 2 + Math.floor(rng() * 5), c = Math.floor(rng() * 4); if (free(r, c)) { sym(r, c, 'v'); i++; } }
  if (kind.includes('gomme')) for (let i = 0, g = 0; i < 2 && g < 80; g++) { const r = 2 + Math.floor(rng() * 5), c = 1 + Math.floor(rng() * 3); if (free(r, c)) { sym(r, c, 'g'); i++; } }
  let drops = 0;
  if (kind.includes('drop')) {
    for (const c of [2, 5]) { for (let r = 0; r < 2; r++) if (G[r][c] === '#') G[r][c] = '.'; G[0][c] = 'd'; }
    openForDrops(G);   // il fondo deve essere aperto
    drops = 4 + Math.min(2, Math.floor((n - 90) / 10));
  }
  let layout = G.map((r) => r.join(''));
  layout = thin(layout, rng, 18);
  const goals = goalsFrom(layout);
  if (drops) goals.unshift({ type: 'drop', n: drops });
  // pesi ritarati col simulatore (ott. 2026): i fusti sono duri, autovelox/gomme/acqua erano troppo facili
  const weight = goals.reduce((s2, g) => s2 + (g.type === 'drop' ? g.n * 3.6 : g.type === 'mud' ? g.n / 5 : g.type === 'multa' ? 0 : g.type === 'velox' ? g.n * 1.0 : g.type === 'gomme' ? g.n * 0.5 : g.n / 3), 0);
  const moves = Math.round(17 + weight * 0.9 + 3);
  return { n, moves: Math.min(moves, drops ? 44 : 38), colors, goals, layout, drops };
}
// Oktoberfest (121+): festoni (k), conti da pagare (t), boccali da riempire (b), fusti (d), livelli a tempo
function oktoberLevel(n, rng, tier) {
  const colors = 6;
  const pick = ['mug', 'garland', 'mug+mud', 'bill', 'drop', 'time', 'mug+garland', 'crate+bill', 'drop+garland', 'mug', 'time', 'mug+crate'];
  const FIRST = { 121: 'garland', 122: 'mug', 123: 'bill' };
  const kind = FIRST[n] || pick[(n * 7 + Math.floor(rng() * 3)) % pick.length];
  if (kind === 'time') {
    const a = Math.floor(rng() * colors), b2 = (a + 2) % colors;
    const layout = thin(makeLayout(rng, tier, rng() < .5 ? 'mud' : 'chain', rng() < .4), rng, 10);
    const goals = [{ type: 'tile', t: a, n: 24 + Math.min(tier, 6) }, { type: 'tile', t: b2, n: 24 + Math.min(tier, 6) }, ...goalsFrom(layout)];
    return { n, moves: 999, time: 105 + goals.length * 10, colors, goals, layout };
  }
  const base = kind.includes('garland') ? 'chain' : kind.includes('bill') ? 'multa' : kind.includes('mud') ? 'mud' : kind.includes('crate') ? 'crate' : '';
  const G = makeLayout(rng, tier, base || 'none', rng() < 0.45).map((r) => r.split(''));
  const free = (r, c) => G[r][c] === '.';
  const sym = (r, c, ch) => { if (free(r, c)) G[r][c] = ch; if (free(r, 7 - c)) G[r][7 - c] = ch; };
  if (kind.includes('mug')) for (let i = 0, g = 0; i < 2 + (tier > 26 ? 1 : 0) && g < 80; g++) { const r = 2 + Math.floor(rng() * 5), c = Math.floor(rng() * 4); if (free(r, c)) { sym(r, c, 'b'); i++; } }
  let drops = 0;
  if (kind.includes('drop')) {
    for (const c of [2, 5]) { for (let r = 0; r < 2; r++) if (G[r][c] === '#') G[r][c] = '.'; G[0][c] = 'd'; }
    openForDrops(G);
    drops = 4 + Math.min(2, Math.floor((n - 120) / 10));
  }
  let layout = thin(G.map((r) => r.join('')), rng, 18);
  const goals = goalsFrom(layout);
  if (drops) goals.unshift({ type: 'drop', n: drops });
  const weight = goals.reduce((s2, g) => s2 + (g.type === 'drop' ? g.n * 3.6 : g.type === 'mud' ? g.n / 5 : g.type === 'multa' ? 0 : g.type === 'mug' ? g.n * 1.2 : g.n / 3), 0);
  const moves = Math.round(18 + weight * 0.9 + 3);
  return { n, moves: Math.min(moves, drops ? 44 : 38), colors, goals, layout, drops };
}
const BOSS_LINES5 = [
  L`Ozapft is! E anche la multa è servita.`,
  L`Lederhosen, piuma sul cappello e blocchetto nuovo. Prost!`,
  L`Qui si canta, si beve e si paga. Soprattutto si paga.`,
  L`Il tendone è mio. Voi state fuori, in fila, a pagare.`,
];
// Halloween nel bosco (151+): ragnatele (k), pozioni che si allargano (t), zucche (r), bare (c), fango, fusti, livelli a tempo
function halloLevel(n, rng, tier) {
  const colors = 6;
  const pick = ['web', 'pumpkin', 'potion', 'web+mud', 'coffin+potion', 'drop', 'time', 'pumpkin+web', 'coffin', 'drop+web', 'mud+pumpkin', 'time', 'coffin+web'];
  const FIRST = { 151: 'web', 152: 'pumpkin', 153: 'potion', 154: 'coffin' };
  const kind = FIRST[n] || pick[(n * 11 + Math.floor(rng() * 3)) % pick.length];
  if (kind === 'time') {
    const a = Math.floor(rng() * colors), b2 = (a + 3) % colors;
    const layout = thin(makeLayout(rng, tier, rng() < .5 ? 'mud' : 'chain', rng() < .4), rng, 10);
    const goals = [{ type: 'tile', t: a, n: 25 + Math.min(tier, 6) }, { type: 'tile', t: b2, n: 25 + Math.min(tier, 6) }, ...goalsFrom(layout)];
    return { n, moves: 999, time: 105 + goals.length * 10, colors, goals, layout };
  }
  const base = [kind.includes('web') ? 'chain' : '', kind.includes('potion') ? 'multa' : '', kind.includes('mud') ? 'mud' : '', kind.includes('pumpkin') ? 'rock' : '', kind.includes('coffin') ? 'crate' : ''].filter(Boolean).join('+') || 'none';
  const G = makeLayout(rng, tier, base, rng() < 0.45).map((r) => r.split(''));
  let drops = 0;
  if (kind.includes('drop')) {
    for (const c of [2, 5]) { for (let r = 0; r < 2; r++) if (G[r][c] === '#') G[r][c] = '.'; G[0][c] = 'd'; }
    openForDrops(G);
    drops = 4 + Math.min(2, Math.floor((n - 150) / 10));
  }
  let layout = thin(G.map((r) => r.join('')), rng, 18);
  const goals = goalsFrom(layout);
  if (drops) goals.unshift({ type: 'drop', n: drops });
  const weight = goals.reduce((s2, g) => s2 + (g.type === 'drop' ? g.n * 3.6 : g.type === 'mud' ? g.n / 5 : g.type === 'multa' ? 0 : g.n / 3), 0);
  const moves = Math.round(18 + weight * 0.9 + 3);
  return { n, moves: Math.min(moves, drops ? 44 : 38), colors, goals, layout, drops };
}
const BOSS_LINES6 = [
  L`Benvenuti nel mio bosco… la multa ve la firmo a mezzanotte!`,
  L`Dolcetto o scherzetto? Per voi solo scherzetto: multa!`,
  L`Ho dormito tutto il giorno nella bara. Adesso sono pieno di energia.`,
  L`I fantasmi lavorano per me. Anche loro hanno il blocchetto.`,
];
const BOSS_LINES7 = [
  L`Ho ho ho! Quest'anno sotto l'albero trovate… la multa!`,
  L`Ho controllato la lista due volte: siete tutti nella lista dei cattivi.`,
  L`Niente renne, niente moto: sulla neve si va a piedi. Multa!`,
  L`Il carbone ve lo porto io, altro che la Befana.`,
];
const BOSS_LINES8 = [
  L`Botti senza permesso? Multa! Spumante in strada? Multa!`,
  L`Stanotte il fischietto non me lo toglie nessuno. Prrrrr!`,
  L`Il conto alla rovescia lo faccio io: dieci, nove… multa!`,
  L`Anno nuovo, blocchetto nuovo. Ed è già pieno di nomi vostri.`,
];
const BOSS_LINES9 = [
  L`Commissario di gara! Roadbook sbagliato? Penalità… e multa!`,
  L`Nel deserto il limite è trenta all'ora. Anche per i camion.`,
  L`Waypoint saltato? Un'ora di penalità e la multa in arabo.`,
  L`La tempesta di sabbia l'ho ordinata io. Buona navigazione!`,
];
const BOSS_LINES15 = [
  L`Moto sul sentiero dei pastori? Verbale!`,
  L`Qui le mucche hanno la precedenza. Anche su di voi.`,
  L`Il passaporto della moto, prego.`,
  L`Niente sgommate sul granito rosso!`,
  L`Bienvenue in Corsica… e benvenuto verbale!`,
  L`Il maquis è protetto. Il vostro scarico no.`,
];
const BOSS_LINES16 = [
  L`Maschera senza permesso? Verbale!`,
  L`Coriandoli sulla carreggiata: inquinamento!`,
  L`Il carro supera i limiti di altezza.`,
  L`A Carnevale ogni scherzo vale… tranne i vostri.`,
  L`Arance in volo senza assicurazione!`,
  L`Sotto la maschera c'è sempre la Forestale!`,
];
const BOSS_LINES17 = [
  L`In questa città lo sceriffo sono io. Verbale!`,
  L`Moto senza ferri di cavallo? Multa!`,
  L`Niente polvere davanti al saloon!`,
  L`C'è una taglia sulle vostre marmitte.`,
  L`Questa città è troppo piccola per tutti e due.`,
  L`Mani in alto e libretto della moto!`,
];
const BOSS_LINES18 = [
  L`Moto davanti al tendone? Verbale!`,
  L`Il biglietto della lotteria è obbligatorio.`,
  L`Chi fuma la griglia senza permesso? Multa!`,
  L`Il liscio si balla senza casco!`,
  L`Una salsiccia a testa, non dieci!`,
  L`Il prosciutto della cuccagna non si tocca!`,
];
const BOSS_LINES19 = [
  L`Commissario di percorso! Tempo massimo superato!`,
  L`Taglio di percorso? Penalità!`,
  L`Bandiera rossa: tutti fermi!`,
  L`Spingere la moto dell'altro è vietato. Forse.`,
  L`Il fango non è una scusa.`,
  L`Chi non arriva in cima non arriva al traguardo!`,
];
const BOSS_LINES20 = [
  L`Fuoristrada vietato sul muschio!`,
  L`Qui il muschio ci mette cent'anni a ricrescere. Verbale!`,
  L`Niente sgommate vicino al geyser!`,
  L`Le pecore hanno la precedenza.`,
  L`Il vulcano dorme. Non svegliatelo col vostro scarico.`,
  L`Brrr… e pure il verbale è gelato.`,
];
const BOSS_LINES21 = [
  L`Polizia Spaziale! Verbale intergalattico!`,
  L`Moto senza targa sulla Luna? Multa!`,
  L`Niente impennate a gravità zero!`,
  L`Il cratere è area protetta.`,
  L`Anche nello spazio c'è il limite di velocità.`,
  L`Houston, abbiamo un problema: voi.`,
];
// @@MONDI-BOSS
const BOSS_LINES14 = [
  L`Birra in corsia? Si beve solo camomilla!`,
  L`Orario delle visite finito. Anche per le moto.`,
  L`Stampelle senza targa: verbale!`,
  L`Gesso firmato con il pennarello indelebile? Vandalismo!`,
  L`Il paziente deve riposare. Niente impennate in corridoio.`,
  L`Benvenuti in reparto… e benvenuti i verbali!`,
];
const BOSS_LINES13 = [
  L`Rime senza autorizzazione! Zero punti!`,
  L`Volume oltre il limite: vi sequestro le casse.`,
  L`Quella rima non è in rima. Squalificati!`,
  L`Il microfono d'oro lo tengo io. Per controllo.`,
  L`Fischi al giudice? Verbale con dedica.`,
  L`Benvenuti alla Battle… e benvenuti i verbali!`,
];
const BOSS_LINES12 = [
  L`Moto sulla sabbia? Questa è area protetta!`,
  L`Sabbia nello zaino? Sono tre chili di verbale.`,
  L`Tenda fuori dal campeggio: verbale con vista mare.`,
  L`Il porceddu senza ricevuta lo sequestro io. Per assaggiarlo.`,
  L`Infradito sulla moto? Non a norma!`,
  L`Benvenuti in Sardegna… e benvenuti i verbali!`,
];
const BOSS_LINES11 = [
  L`Schiamazzi notturni! Il fonometro dice novanta decibel.`,
  L`Musica dopo mezzanotte? Verbale con dedica.`,
  L`Salamelle senza licenza: le sequestro. Tutte. Per controllo.`,
  L`Quella torta ha più candeline del consentito.`,
  L`Il palco non ha il permesso. E nemmeno il DJ.`,
  L`Buon compleanno… e tanti verbali!`,
];
const BOSS_LINES10 = [
  L`Revisione! Libretto, targa e bollino blu. Subito!`,
  L`Quella marmitta non è omologata. E nemmeno il meccanico.`,
  L`Gomme chiodate a luglio? Multa. E anche ad agosto.`,
  L`Qui dentro non c'è un solo bullone a norma.`,
];
// Natale (181+), Capodanno (211+), Dakar (241+), Gusta Ranch (271+): stessi meccanismi, ostacoli a tema (catena, multa che si allarga, blocchi, casse, pozze, fusti, a tempo)
function partyLevel(n, rng, tier, z) {
  const colors = 6, base0 = (z - 6) * 30 + 180;
  const pick = z >= 8
    ? ['chain', 'rock', 'multa', 'velox+chain', 'crate+multa', 'drop', 'time', 'gomme+mud', 'rock+chain', 'drop+chain', 'velox+mud', 'crate', 'time', 'rock+multa']
    : ['chain', 'rock', 'multa', 'chain+mud', 'crate+multa', 'drop', 'time', 'rock+chain', 'crate', 'drop+chain', 'mud+rock', 'time', 'crate+chain'];
  const FIRST = { [base0 + 1]: 'chain', [base0 + 2]: 'rock', [base0 + 3]: 'multa', [base0 + 4]: 'crate' };
  const kind = FIRST[n] || pick[(n * (z + 5) + Math.floor(rng() * 3)) % pick.length];
  if (kind === 'time') {
    const a = Math.floor(rng() * colors), b2 = (a + 1 + (z % 3)) % colors;
    const layout = thin(makeLayout(rng, tier, rng() < .5 ? 'mud' : 'chain', rng() < .4), rng, 10);
    const goals = [{ type: 'tile', t: a, n: 25 + Math.min(tier, 6) }, { type: 'tile', t: b2, n: 25 + Math.min(tier, 6) }, ...goalsFrom(layout)];
    return { n, moves: 999, time: 105 + goals.length * 10, colors, goals, layout };
  }
  const base = ['chain', 'multa', 'mud', 'rock', 'crate'].filter((k) => kind.includes(k)).join('+') || 'none';
  const G = makeLayout(rng, tier, base, rng() < 0.45).map((r) => r.split(''));
  const free = (r, c) => G[r][c] === '.';
  const sym = (r, c, ch) => { if (free(r, c)) G[r][c] = ch; if (free(r, 7 - c)) G[r][7 - c] = ch; };
  if (kind.includes('velox')) for (let i = 0, g = 0; i < 2 && g < 80; g++) { const r = 2 + Math.floor(rng() * 5), c = Math.floor(rng() * 4); if (free(r, c)) { sym(r, c, 'v'); i++; } }
  if (kind.includes('gomme')) for (let i = 0, g = 0; i < 2 && g < 80; g++) { const r = 2 + Math.floor(rng() * 5), c = 1 + Math.floor(rng() * 3); if (free(r, c)) { sym(r, c, 'g'); i++; } }
  let drops = 0;
  if (kind.includes('drop')) {
    for (const c of [2, 5]) { for (let r = 0; r < 2; r++) if (G[r][c] === '#') G[r][c] = '.'; G[0][c] = 'd'; }
    openForDrops(G);
    drops = 4 + Math.min(2, Math.floor(((n - 1) % 30) / 10));
    if (z >= 10) drops = Math.min(drops, kind.includes('chain') ? 4 : 5);   // Fest: col simulatore 6 cadute (e cavi) davano 0-6% di vittorie anche con 60 mosse
  }
  let layout = thin(G.map((r) => r.join('')), rng, 18);
  const goals = goalsFrom(layout);
  if (drops) goals.unshift({ type: 'drop', n: drops });
  const weight = goals.reduce((s2, g) => s2 + (g.type === 'drop' ? g.n * 3.6 : g.type === 'mud' ? g.n / 5 : g.type === 'multa' ? 0 : g.type === 'velox' ? g.n * 1.0 : g.type === 'gomme' ? g.n * 0.5 : g.n / 3), 0);
  const moves = Math.round(18 + weight * 0.9 + 3);
  return { n, moves: Math.min(moves, drops ? 44 : 38), colors, goals, layout, drops };
}
function baseLevel(n) {
  if (HAND[n]) {
    const h = HAND[n];
    const lv = { n, moves: h.moves, colors: h.colors, layout: h.layout, boss: h.boss };
    lv.goals = h.boss ? [{ type: 'boss', n: h.boss.hp }] : goalsFrom(h.layout, h.tiles);
    if (h.boss) { const extra = goalsFrom(h.layout).filter((g) => g.type === 'multa'); lv.goals.push(...extra); }
    lv.intro = { who: h.intro[0], text: h.intro[1] };
    return lv;
  }
  const rng = makeRng(n * 7919 + 13);
  const tier = Math.floor((n - 1) / 5);
  const isBoss = n % 5 === 0;
  const colors = 6;
  if (n > 180 && !isBoss) return partyLevel(n, rng, tier, natZone(n));
  if (n > 150 && !isBoss) return halloLevel(n, rng, tier);
  if (n > 120 && !isBoss) return oktoberLevel(n, rng, tier);
  if (n > 90 && !isBoss) return moroccoLevel(n, rng, tier);
  if (isBoss) return bossLevel(n, rng, tier, natZone(n));
  return plainLevel(n, rng, tier, natZone(n));
}
function bossLevel(n, rng, tier, z) {
  const colors = 6;
  const hp = Math.min(220 + (tier - 3) * 15, 430);   // oltre il livello ~110 la pazienza della Forestale non cresce più
  const layout = makeLayout(rng, tier, z >= 6 ? (rng() < 0.5 ? (z >= 8 ? 'rock' : 'crate') : 'chain') : z === 5 ? (rng() < 0.5 ? 'rock' : 'chain') : z === 4 ? (rng() < 0.5 ? 'crate' : 'chain') : z === 3 ? (rng() < 0.5 ? 'gomme' : 'chain') : rng() < 0.5 ? 'rock' : 'crate', false);
  const LINES = [BOSS_LINES, BOSS_LINES2, BOSS_LINES3, BOSS_LINES4, BOSS_LINES5, BOSS_LINES6, BOSS_LINES7, BOSS_LINES8, BOSS_LINES9, BOSS_LINES10, BOSS_LINES11, BOSS_LINES12, BOSS_LINES13, BOSS_LINES14, BOSS_LINES15, BOSS_LINES16, BOSS_LINES17, BOSS_LINES18, BOSS_LINES19, BOSS_LINES20, BOSS_LINES21/* @@MONDI-BL */][Math.min(z, 13 + 1 + 6 /* @@MONDI-NZ */)];
  return {
    n, moves: n > 90 ? 42 : 28, colors, boss: { hp, every: 4 },
    goals: [{ type: 'boss', n: hp }], layout,
    intro: { who: ['forestale', 'forestale2', 'forestale3', 'forestale4', 'forestale5', 'forestale6', 'forestale7', 'forestale8', 'forestale9', 'forestale10', 'forestale11', 'forestale12', 'forestale13', 'forestale14', 'forestale15', 'forestale16', 'forestale17', 'forestale18', 'forestale19', 'forestale20', 'forestale21'/* @@MONDI-FO */][Math.min(z, 13 + 1 + 6 /* @@MONDI-NZ2 */)], text: LINES[tier % LINES.length] },
  };
}
function plainLevel(n, rng, tier, z) {
  const colors = 6;
  // al Passo (31+) il ghiaccio (k) è l'ostacolo di casa
  const kinds = z >= 2
    ? ['chain', 'rock', 'crate', 'mud+chain', 'crate+multa', 'tile+crate', 'rock', 'chain', 'mud+rock', 'multa']
    : z === 1
    ? ['chain', 'mud+chain', 'chain', 'rock', 'tile+crate', 'mud+chain', 'multa', 'chain', 'crate+multa', 'tile+mud']
    : ['mud', 'rock', 'crate', 'chain', 'multa', 'mud+rock', 'mud+chain', 'crate+multa', 'tile+mud', 'tile+crate'];
  const kind = kinds[Math.floor(rng() * kinds.length)];
  const layout = thin(makeLayout(rng, tier, kind, rng() < 0.5), rng, z >= 1 ? 17 : 18 + Math.min(tier, 6));
  const tiles = kind.includes('tile') ? [[Math.floor(rng() * colors), 16 + Math.min(tier, 6) * 2]] : [];
  const goals = goalsFrom(layout, tiles);
  const weight = goals.reduce((s, g) => s + (g.type === 'tile' ? g.n / 6 : g.type === 'mud' ? g.n / 5 : g.type === 'multa' ? 3 : g.n / 3), 0);
  const moves = Math.round(20 + weight * 0.9 + Math.min(tier, 4));
  return { n, moves: Math.min(moves, 34), colors, goals, layout };
}

// livelli coi fusti: sotto la prima casella di ogni colonna niente buchi, altrimenti un fusto resta bloccato a metà
function openForDrops(G) {
  for (let c = 0; c < G[0].length; c++) { let seen = false; for (let r = 0; r < G.length; r++) { if (G[r][c] !== '#') seen = true; else if (seen) G[r][c] = '.'; } }
}
// toglie ostacoli finché il livello non è troppo lungo da completare
function thin(layout, rng, maxWeight) {
  const G = layout.map((r) => r.split(''));
  const w = { m: 1 / 5, M: 2 / 5, r: 1 / 3, R: 1 / 3, c: 1 / 3, C: 1 / 3, k: 1 / 3, t: 0.5, v: 0.6, g: 0.5 };
  const weight = () => G.flat().reduce((s, ch) => s + (w[ch] || 0), 0) * 3.3;
  let guard = 0;
  while (weight() > maxWeight && guard++ < 200) {
    const cells = [];
    G.forEach((row, r) => row.forEach((ch, c) => { if (w[ch]) cells.push([r, c]); }));
    const [r, c] = cells[Math.floor(rng() * cells.length)];
    const ch = G[r][c];
    const c2 = 7 - c;
    const down = ch === 'M' ? 'm' : ch === 'R' ? 'r' : ch === 'C' ? 'c' : '.';
    if (ch === 'v' && cells.filter(([a, b]) => G[a][b] === 'v').length <= 2) break;   // almeno un paio di autovelox restano
    G[r][c] = down; if (G[r][c2] === ch) G[r][c2] = down;
  }
  return G.map((r) => r.join(''));
}

function makeLayout(rng, tier, kind, holes) {
  const G = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
  if (holes) {
    const cut = 1 + Math.floor(rng() * 2);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = Math.min(r, ROWS - 1 - r) + Math.min(c, COLS - 1 - c);
      if (d < cut) G[r][c] = '#';
    }
  }
  const free = (r, c) => G[r][c] === '.';
  const sym = (r, c, ch) => { if (free(r, c)) G[r][c] = ch; const c2 = COLS - 1 - c; if (free(r, c2)) G[r][c2] = ch; };
  if (kind.includes('mud')) {
    const sh = ['blob', 'stripes', 'frame', 'checker'][Math.floor(rng() * 4)];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!free(r, c)) continue;
      const cr = r - 4, cc = c - 3.5;
      let on = false;
      if (sh === 'blob') on = cr * cr / 9 + cc * cc / 8 < 1.0;
      if (sh === 'stripes') on = r % 4 === 1;
      if (sh === 'frame') on = r === 1 || r === ROWS - 2 || c === 0 || c === COLS - 1;
      if (sh === 'checker') on = (r + c) % 2 === 0 && r > 2 && r < ROWS - 2;
      if (on) G[r][c] = rng() < Math.min(0.3, 0.08 + tier * 0.03) ? 'M' : 'm';
    }
  }
  const scatter = (ch, n) => {
    for (let i = 0, g = 0; i < n && g < 200; g++) {
      const r = 1 + Math.floor(rng() * (ROWS - 2)), c = Math.floor(rng() * (COLS / 2));
      if (!free(r, c)) continue;
      sym(r, c, ch); i += 2;
    }
  };
  if (kind.includes('rock')) scatter(rng() < 0.4 ? 'R' : 'r', 6 + Math.min(tier, 3));
  if (kind.includes('crate')) scatter(rng() < 0.45 ? 'C' : 'c', 6 + Math.min(tier, 3));
  if (kind.includes('chain')) scatter('k', 6 + Math.min(tier, 4));
  if (kind.includes('gem')) scatter('x', 6 + Math.min(tier, 4));   // tesori sepolti
  if (kind.includes('multa')) { G[4][3] = G[4][4] = 't'; if (tier > 5) G[2][3] = G[2][4] = 't'; }
  return G.map((row) => row.join(''));
}

export const MAX_LEVEL = 630;
