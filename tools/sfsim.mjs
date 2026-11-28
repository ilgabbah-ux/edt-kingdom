// Prova la Sfida EDT senza grafica: node tools/sfsim.mjs <livelloA|rnd> <livelloB> [partite]
import { Board, Bot } from '../js/sfida.js';
const [A, B, N = 40] = process.argv.slice(2);
class Rnd { constructor(b) { this.b = b; this.t = 0; } update(dt) { this.t -= dt; if (this.t > 0) return; this.t = 0.35; const k = Math.random(); if (k < 0.3) this.b.rotate(); else if (k < 0.6) this.b.move(Math.random() < 0.5 ? -1 : 1); else if (k < 0.75) this.b.drop(); } }
let wa = 0, tot = 0, sent = [0, 0];
for (let g = 0; g < N; g++) {
  const seed = (Math.random() * 1e9) | 0, a = new Board(seed, 'a'), b = new Board(seed, 'b');
  a.foe = b; b.foe = a; let dead = null;
  const ui = (who) => ({ sfx() {}, event(x, k, n) { if (k === 'dead') dead = dead || x; if (k === 'send') sent[x === a ? 0 : 1] += n; } });
  a.ui = ui(a); b.ui = ui(b);
  const pa = A === 'rnd' ? new Rnd(a) : new Bot(a, +A), pb = new Bot(b, +B);
  let t = 0; const dt = 1 / 60;
  while (!dead && t < 400) { t += dt; const fi = Math.max(0.13, 0.65 - t * 0.0075); a.update(dt, fi); pa.update(dt); b.update(dt, fi); pb.update(dt); }
  if (dead === b) wa++; tot += t;
}
console.log(`${A} contro Forestale ${B}: vince A ${Math.round(wa / N * 100)}% · durata media ${Math.round(tot / N)}s · multe mandate A ${Math.round(sent[0] / N)} B ${Math.round(sent[1] / N)}`);
