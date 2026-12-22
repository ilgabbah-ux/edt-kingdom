// Fuga dalla Forestale in 3D (22/12/2026). Si carica solo quando si gioca la Fuga: le regole stanno in mini.js,
// qui c'è solo il disegno. Tutto è costruito con forme semplici (low-poly), niente modelli da scaricare.
// Unità: metri. Avanti = -Z. Le distanze del gioco (z, corsie) si convertono con S.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, HemisphereLight, DirectionalLight, Group, Mesh,
  BoxGeometry, CylinderGeometry, SphereGeometry, IcosahedronGeometry, ConeGeometry, PlaneGeometry, CircleGeometry, TorusGeometry,
  BufferGeometry, BufferAttribute, MeshLambertMaterial, MeshBasicMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace,
  Sprite, SpriteMaterial, BackSide, CapsuleGeometry, Matrix4, InstancedMesh, Object3D,
} from 'three';

const S = 0.005;                 // 1 unità del gioco = 5 mm: corsia 3,3 m, strada 10 m
const HALF = 5.2;                // metà strada
const ROW = 1.5, ROWS = 120;     // la strada si ridisegna a righe di 1,5 m per 180 m
const rnd = (a, b) => a + Math.random() * (b - a);

// curve del sentiero (dolci, all'inizio dritto)
const pathX = (m) => { const k = Math.min(1, Math.max(0, (m - 40) / 120)); return k * (6 * Math.sin(m / 70) + 3 * Math.sin(m / 27 + 1.3)); };
const pathA = (m) => Math.atan2(pathX(m + 1) - pathX(m - 1), 2);   // direzione della strada

// ---- materiali e disegni fatti al volo ----
const lam = (c, o = {}) => new MeshLambertMaterial({ color: c, ...o });
const canvasTex = (w, h, fn, rep) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = RepeatWrapping; } t.anisotropy = 4; return t;
};
const dirtTex = () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#c19258'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = rnd(-28, 22); g.fillStyle = `rgba(${v > 0 ? '255,235,200' : '70,45,20'},${Math.abs(v) / 120})`; g.fillRect(Math.random() * w, Math.random() * h, rnd(1, 4), rnd(1, 4)); }
  for (const u of [0.17, 0.5, 0.83]) for (const d of [-0.045, 0.045]) {   // solchi delle ruote, uno per lato in ogni corsia
    g.fillStyle = 'rgba(95,62,30,.28)'; g.fillRect((u + d) * w - 7, 0, 14, h);
    g.fillStyle = 'rgba(95,62,30,.18)'; g.fillRect((u + d) * w - 12, 0, 24, h);
  }
  for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * h, r = rnd(1.5, 4); g.fillStyle = '#8d8478'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.4, 0, 7); g.fill(); }
}, true);
const grassTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#4f9a36'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { const v = Math.random(); g.strokeStyle = v < 0.5 ? 'rgba(40,100,25,.55)' : 'rgba(140,200,80,.45)'; g.lineWidth = 1.4; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y - rnd(3, 8)); g.stroke(); }
  for (let i = 0; i < 25; i++) { g.fillStyle = ['#f5f0a0', '#ffffff', '#f2b3d9'][i % 3]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1.6, 0, 7); g.fill(); }
}, true);
const puffTex = () => canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const backTex = () => canvasTex(128, 128, (g) => {   // schiena del pilota: maglia viola con la scritta EDT
  g.fillStyle = '#6b2fb3'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#4b1d86'; g.fillRect(0, 96, 128, 32);
  g.fillStyle = '#fff'; g.font = 'bold 46px Arial'; g.textAlign = 'center'; g.fillText('EDT', 64, 64); g.font = 'bold 22px Arial'; g.fillStyle = '#ffd34d'; g.fillText('GABBAH', 64, 92);
});

// ---- modelli ----
// tanti pezzi -> un solo oggetto con i colori dentro: il telefono lo disegna in un colpo solo
const VC = new MeshLambertMaterial({ vertexColors: true });
function merge(parts) {
  const pos = [], nor = [], col = [], c = new Color();
  for (const { geo, color, m } of parts) {
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m);
    const P = g.attributes.position, N = g.attributes.normal; c.setHex(color);
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); const v = 0.93 + Math.random() * 0.1; col.push(c.r * v, c.g * v, c.b * v); }
  }
  const out = new BufferGeometry();
  out.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  out.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
  out.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  return out;
}
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => {
  const m = new Matrix4(), q = new Matrix4();
  m.makeTranslation(x, y, z); q.makeRotationY(ry); m.multiply(q); q.makeRotationX(rx); m.multiply(q); q.makeRotationZ(rz); m.multiply(q);
  q.makeScale(sx, sy, sz); m.multiply(q); return m;
};
const P = (geo, color, ...t) => ({ geo, color, m: M(...t) });
// sasso/chioma: sfera deformata con normali morbide
function blob(r, w, h, amt, seed) {
  const geo = new SphereGeometry(r, w, h), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x * 3.1 + seed) * Math.sin(y * 2.7 + seed * 1.7) * Math.sin(z * 3.3 + seed * 0.6) + 0.5 * Math.sin(x * 7 + y * 5 + seed);
    const k = 1 + n * amt; p.setXYZ(i, x * k, y * k, z * k);
  }
  geo.computeVertexNormals(); return geo;
}
function wheel(r = 0.36) {
  const p = new Group();
  p.add(new Mesh(merge([
    P(new TorusGeometry(r, 0.12, 10, 22), 0x1d1d1f, 0, 0, 0, 0, Math.PI / 2),
    P(new CylinderGeometry(0.09, 0.09, 0.22, 12), 0xb8bec4, 0, 0, 0, 0, 0, Math.PI / 2),
    P(new CylinderGeometry(r - 0.06, r - 0.06, 0.04, 20), 0x7d848b, 0, 0, 0, 0, 0, Math.PI / 2),
    ...[0, 1, 2, 3].map((i) => P(new BoxGeometry(0.03, r * 1.85, 0.03), 0xc9ced4, 0.03, 0, 0, i * Math.PI / 4)),
  ]), VC));
  return p;
}
function makeBike() {
  const g = new Group(), body = new Group(); g.add(body);
  const OR = 0xff6a1a, BK = 0x222226, GR = 0x9aa0a6, PU = 0x7b3fd0, DK = 0x4b1d86, CH = 0xd5dade;
  const parts = [
    P(new CapsuleGeometry(0.05, 0.8, 4, 8), GR, 0, 0.62, 0.42, Math.PI / 2 - 0.25),                 // forcellone
    P(new CapsuleGeometry(0.16, 0.38, 6, 12), OR, 0, 0.98, 0.12, Math.PI / 2, 0, 0, 1.1, 1, 1),   // fianchetti
    P(new SphereGeometry(0.26, 16, 12), OR, 0, 1.12, -0.3, 0, 0, 0, 0.85, 0.62, 1.05),            // serbatoio
    P(new CapsuleGeometry(0.11, 0.75, 4, 10), BK, 0, 1.2, 0.22, Math.PI / 2, 0, 0, 1.15, 1, 0.55),  // sella
    P(new CapsuleGeometry(0.1, 0.55, 4, 10), OR, 0, 1.13, 0.78, Math.PI / 2 + 0.25, 0, 0, 1.2, 1, 0.35), // parafango dietro
    P(new CapsuleGeometry(0.09, 0.38, 4, 10), OR, 0, 0.95, -0.98, Math.PI / 2 - 0.3, 0, 0, 1.1, 1, 0.4), // parafango davanti
    P(new BoxGeometry(0.34, 0.26, 0.04), 0xffffff, 0, 1.25, -0.88, -0.3),                          // tabella col numero
    P(new CylinderGeometry(0.03, 0.03, 0.85, 8), BK, 0, 1.42, -0.58, 0, 0, Math.PI / 2),            // manubrio
    ...[-1, 1].map((s) => P(new CapsuleGeometry(0.035, 0.18, 4, 8), BK, s * 0.4, 1.42, -0.58, 0, 0, Math.PI / 2)), // manopole
    ...[-1, 1].map((s) => P(new CylinderGeometry(0.04, 0.04, 0.95, 8), CH, s * 0.12, 0.9, -0.72, -0.35)),            // forcella
    P(new CylinderGeometry(0.07, 0.08, 0.65, 12), CH, 0.22, 0.95, 0.55, Math.PI / 2 - 0.25),        // scarico
    P(new CylinderGeometry(0.08, 0.06, 0.06, 12), 0x55595e, 0.22, 1.03, 0.87, Math.PI / 2 - 0.25),
    // pilota
    P(new CapsuleGeometry(0.22, 0.32, 6, 14), PU, 0, 1.72, 0.12, -0.38, 0, 0, 1.12, 1, 0.8),       // busto
    P(new SphereGeometry(0.26, 18, 14), PU, 0, 2.15, -0.1),                                        // casco
    P(new SphereGeometry(0.2, 14, 10), 0x2a2a30, 0, 2.12, -0.24, 0, 0, 0, 0.9, 0.65, 0.6),          // mentoniera/occhiali
    P(new BoxGeometry(0.34, 0.05, 0.2), 0xffd34d, 0, 2.3, -0.3, -0.35),                            // frontino
    P(new CapsuleGeometry(0.04, 0.25, 4, 8), DK, 0, 2.38, 0.0, Math.PI / 2),                        // cresta
    ...[-1, 1].flatMap((s) => [
      P(new CapsuleGeometry(0.075, 0.32, 4, 10), PU, s * 0.28, 1.72, -0.16, -1.05, 0, s * -0.25),    // braccio
      P(new CapsuleGeometry(0.065, 0.25, 4, 10), PU, s * 0.36, 1.5, -0.44, -1.4, 0, s * -0.1),      // avambraccio
      P(new SphereGeometry(0.07, 10, 8), BK, s * 0.4, 1.43, -0.58),                                 // guanto
      P(new CapsuleGeometry(0.1, 0.34, 4, 10), DK, s * 0.22, 1.2, 0.05, -1.0),                      // coscia
      P(new CapsuleGeometry(0.085, 0.32, 4, 10), BK, s * 0.25, 0.82, -0.02, 0.2),                   // stivale
      P(new BoxGeometry(0.12, 0.08, 0.28), BK, s * 0.25, 0.6, -0.08),
    ]),
  ];
  body.add(new Mesh(merge(parts), VC));
  // schiena con la scritta, un foglio appoggiato sul busto
  const backM = new Mesh(new PlaneGeometry(0.42, 0.42), new MeshLambertMaterial({ map: backTex(), transparent: true }));
  backM.position.set(0, 1.76, 0.33); backM.rotation.x = -0.38; body.add(backM);
  const lamp = new Mesh(new BoxGeometry(0.14, 0.08, 0.05), new MeshBasicMaterial({ color: 0xff2a2a })); lamp.position.set(0, 1.18, 1.08); body.add(lamp);
  const wr = wheel(), wf = wheel(); wr.position.set(0, 0.48, 0.78); wf.position.set(0, 0.48, -0.8); body.add(wr, wf);
  const flame = new Mesh(new ConeGeometry(0.1, 0.6, 10), new MeshBasicMaterial({ color: 0xffa020, transparent: true, opacity: 0.85 }));
  flame.rotation.x = -Math.PI / 2; flame.position.set(0.22, 1.05, 1.15); flame.visible = false; body.add(flame);
  const shadow = new Mesh(new CircleGeometry(0.9, 20), new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(0.55, 1.4, 1); shadow.position.y = 0.03;
  return { g, body, wr, wf, flame, shadow };
}
function makeJeep() {
  const g = new Group();
  const GN = 0x35622d, DG = 0x274a22, BK = 0x1d1d1f, GR = 0x9aa0a6;
  const parts = [
    P(new BoxGeometry(1.95, 0.75, 3.8, 2, 2, 4), GN, 0, 0.95, 0),
    P(new BoxGeometry(1.85, 0.8, 1.7), DG, 0, 1.72, 0.45),
    P(new BoxGeometry(1.7, 0.62, 0.05), 0x9fd3ef, 0, 1.74, -0.42),
    P(new SphereGeometry(0.2, 12, 10), 0xe0a77a, -0.4, 1.75, -0.1),
    P(new CylinderGeometry(0.28, 0.28, 0.08, 14), 0x5b4a2a, -0.4, 1.94, -0.1),
    P(new CylinderGeometry(0.15, 0.17, 0.14, 14), 0x5b4a2a, -0.4, 2.0, -0.1),
    P(new BoxGeometry(1.2, 0.45, 0.06), BK, 0, 1.0, -1.92),
    P(new BoxGeometry(2.1, 0.22, 0.25), GR, 0, 0.55, -2.0),
    ...[-1, 1].map((s) => P(new CapsuleGeometry(0.2, 3.0, 4, 8), DG, s * 1.02, 0.9, 0, Math.PI / 2, 0, 0, 0.7, 1, 0.5)), // parafanghi
    ...[-1, 1].flatMap((sx) => [-1, 1].flatMap((sz) => [P(new TorusGeometry(0.36, 0.14, 8, 18), BK, sx * 0.98, 0.48, sz * 1.25, 0, Math.PI / 2), P(new CylinderGeometry(0.22, 0.22, 0.3, 14), GR, sx * 0.98, 0.48, sz * 1.25, 0, 0, Math.PI / 2)])),
  ];
  g.add(new Mesh(merge(parts), VC));
  const head = new MeshBasicMaterial({ color: 0xfff2b0 });
  for (const s of [-1, 1]) { const h = new Mesh(new CylinderGeometry(0.17, 0.17, 0.08, 16), head); h.rotation.x = Math.PI / 2; h.position.set(s * 0.72, 1.05, -1.95); g.add(h); }
  const lb = new Mesh(new CapsuleGeometry(0.08, 0.35, 4, 8), new MeshBasicMaterial({ color: 0x2a6bff })); lb.rotation.z = Math.PI / 2; lb.position.set(-0.3, 2.2, 0.3);
  const lr = new Mesh(new CapsuleGeometry(0.08, 0.35, 4, 8), new MeshBasicMaterial({ color: 0xff2a2a })); lr.rotation.z = Math.PI / 2; lr.position.set(0.3, 2.2, 0.3);
  g.add(lb, lr);
  return { g, lb, lr };
}
function rockGeo() { const geo = blob(0.8, 16, 12, 0.22, Math.random() * 10); geo.scale(1, 0.72, 1); return geo; }
const TREES = [];
function treeGeo() {
  const cols = [0x2f7d2a, 0x3d9134, 0x2a7026, 0x4aa03a], parts = [P(new CylinderGeometry(0.2, 0.34, 2.8, 10), 0x6b4a2a, 0, 1.4, 0)];
  const n = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const r = rnd(1.1, 1.7); parts.push(P(blob(r, 12, 9, 0.12, Math.random() * 10), cols[Math.floor(Math.random() * cols.length)], rnd(-0.8, 0.8), 2.9 + i * 0.55 + rnd(-0.2, 0.3), rnd(-0.8, 0.8))); }
  return merge(parts);
}
function pineGeo() {
  const parts = [P(new CylinderGeometry(0.16, 0.26, 1.8, 10), 0x5b3d22, 0, 0.9, 0)];
  for (let i = 0; i < 4; i++) parts.push(P(new ConeGeometry(1.9 - i * 0.4, 1.9, 14), i % 2 ? 0x24622a : 0x2c7331, 0, 2.0 + i * 1.0, 0));
  return merge(parts);
}
function bushGeo() { return merge([P(blob(0.9, 10, 8, 0.15, Math.random() * 10), [0x3b8a2e, 0x4f9e3a, 0x2f7526][Math.floor(Math.random() * 3)], 0, 0.3, 0, 0, 0, 0, 1, 0.7, 1)]); }
function makeTree(i) {   // poche forme diverse, riusate: meno memoria
  if (!TREES.length) { for (let k = 0; k < 6; k++) TREES.push(treeGeo()); for (let k = 0; k < 3; k++) TREES.push(pineGeo()); for (let k = 0; k < 3; k++) TREES.push(bushGeo()); }
  return new Mesh(TREES[i % TREES.length], VC);
}

// ---- scena (una sola, riusata a ogni partita) ----
let R = null;
function build() {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  renderer.setClearColor(0x9fd6f5);
  const scene = new Scene();
  scene.fog = new Fog(0xcfe9f2, 55, 175);
  scene.add(new HemisphereLight(0xdff3ff, 0x4a7a2a, 1.6));
  const sun = new DirectionalLight(0xfff1d6, 2.2); sun.position.set(-30, 50, 20); scene.add(sun); scene.add(sun.target);
  // cielo a sfumatura e nuvole
  const skyGeo = new SphereGeometry(400, 16, 12), cols = [], sp = skyGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) { const t = Math.max(0, sp.getY(i) / 400); const c = new Color(0xcfe9f2).lerp(new Color(0x5fb4ec), Math.pow(t, 0.6)); cols.push(c.r, c.g, c.b); }
  skyGeo.setAttribute('color', new BufferAttribute(new Float32Array(cols), 3));
  const sky = new Mesh(skyGeo, new MeshBasicMaterial({ vertexColors: true, side: BackSide, fog: false, depthWrite: false })); scene.add(sky);
  const clouds = new Group(); scene.add(clouds);
  const cm = new MeshLambertMaterial({ color: 0xffffff, emissive: 0x888888, fog: false });
  for (let i = 0; i < 9; i++) { const c = new Group(); for (let j = 0; j < 4; j++) { const p = new Mesh(new SphereGeometry(rnd(5, 9), 10, 7), cm); p.position.set(j * 7 + rnd(-2, 2), rnd(-1, 2), rnd(-2, 2)); p.scale.y = 0.6; c.add(p); } c.position.set(rnd(-160, 160), rnd(55, 90), -rnd(150, 300)); clouds.add(c); }
  // colline in fondo
  const hills = new Group(); scene.add(hills);
  for (let i = 0; i < 14; i++) { const h = new Mesh(new SphereGeometry(rnd(30, 55), 18, 10), new MeshLambertMaterial({ color: [0x5f9a4a, 0x6aa653, 0x4f8a42][i % 3], fog: false })); h.scale.y = rnd(0.35, 0.6); h.position.set(rnd(-260, 260), -6, -rnd(230, 290)); hills.add(h); }
  // prato
  const gt = grassTex(); gt.repeat.set(70, 70);
  const ground = new Mesh(new PlaneGeometry(500, 500), new MeshLambertMaterial({ map: gt })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; scene.add(ground);
  // strada (striscia che si ricalcola) + bordo
  const ribbon = (half, y, mat) => {
    const geo = new BufferGeometry(), pos = new Float32Array(ROWS * 2 * 3), uv = new Float32Array(ROWS * 2 * 2), idx = [];
    for (let i = 0; i < ROWS - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    geo.setAttribute('position', new BufferAttribute(pos, 3)); geo.setAttribute('uv', new BufferAttribute(uv, 2)); geo.setIndex(idx);
    const m = new Mesh(geo, mat); m.frustumCulled = false; scene.add(m); return { geo, pos, uv, half, y };
  };
  const dt = dirtTex();
  const road = ribbon(HALF, 0.02, new MeshLambertMaterial({ map: dt }));
  const verge = ribbon(HALF + 1.1, 0.0, new MeshLambertMaterial({ color: 0x7a5a32 }));
  // alberi
  const trees = [];
  for (let i = 0; i < 140; i++) { const t = makeTree(i); scene.add(t); trees.push({ o: t, m: 0, side: 1, off: 0 }); }
  const NP = 70, posts = new InstancedMesh(merge([P(new CylinderGeometry(0.09, 0.11, 1.1, 8), 0x7a5230, 0, 0.55, 0), P(new ConeGeometry(0.1, 0.16, 8), 0x8a6240, 0, 1.18, 0), P(new BoxGeometry(0.05, 0.12, 0.3), 0xf2f2f2, 0, 0.85, 0)]), VC, NP);
  posts.frustumCulled = false; scene.add(posts);
  const NT = 160, tufts = new InstancedMesh(merge([0, 1, 2, 3, 4].map((i) => P(new ConeGeometry(0.05, rnd(0.35, 0.6), 4), i % 2 ? 0x4f9e3a : 0x6db44a, rnd(-0.15, 0.15), 0.2, rnd(-0.15, 0.15), rnd(-0.3, 0.3), 0, rnd(-0.3, 0.3))).concat([P(new SphereGeometry(0.12, 8, 6), 0x8d8478, 0.35, 0.04, 0, 0, 0, 0, 1, 0.6, 1)])), VC, NT);
  tufts.frustumCulled = false; scene.add(tufts);
  const tuftSeed = Array.from({ length: NT }, () => [Math.random() < 0.5 ? -1 : 1, rnd(0.2, 1.6), rnd(0.7, 1.4), rnd(0, 6)]);
  const bike = makeBike(); scene.add(bike.g); scene.add(bike.shadow);
  const jeep = makeJeep(); scene.add(jeep.g);
  // oggetti
  const rockGeos = [rockGeo(), rockGeo(), rockGeo()], rockMat = lam(0x8f8a82);
  const logGeo = new CylinderGeometry(0.42, 0.42, HALF * 2 + 0.6, 18), logMats = [lam(0x6b4423), lam(0xd9b07a), lam(0xd9b07a)];
  const mudGeo = new CircleGeometry(1.5, 28), mudMat = new MeshLambertMaterial({ color: 0x4a2f17 });
  const beerMat = lam(0xf2a516, { emissive: 0x7a4300, transparent: true, opacity: 0.92 }), foamMat = lam(0xfffbf0, { emissive: 0x333333 });
  const blobMat = new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false });
  const make = (k) => {
    const g = new Group();
    if (k === 'rock') { const m = new Mesh(rockGeos[Math.floor(Math.random() * 3)], rockMat); const s = rnd(1.0, 1.3); m.scale.set(s, s, s); m.rotation.y = rnd(0, 6); m.position.y = 0.3; g.add(m); const p = new Mesh(rockGeos[0], rockMat); p.scale.setScalar(0.3); p.position.set(rnd(0.7, 1.1) * (Math.random() < 0.5 ? -1 : 1), 0.08, rnd(-0.5, 0.5)); g.add(p); }
    else if (k === 'log') { const m = new Mesh(logGeo, logMats); m.rotation.z = Math.PI / 2; m.position.y = 0.42; g.add(m); for (const x of [-2.5, 1.8]) { const b = new Mesh(new CylinderGeometry(0.1, 0.12, 0.6, 5), logMats[0]); b.position.set(x, 0.85, 0); b.rotation.z = 0.6; g.add(b); } }
    else if (k === 'mud') { const m = new Mesh(mudGeo, mudMat); m.rotation.x = -Math.PI / 2; m.scale.set(1, 0.65, 1); m.position.y = 0.035; g.add(m); for (let i = 0; i < 3; i++) { const d = new Mesh(new CircleGeometry(rnd(0.25, 0.45), 8), lam(0x3a2410)); d.rotation.x = -Math.PI / 2; d.position.set(rnd(-1, 1), 0.04, rnd(-0.5, 0.5)); g.add(d); } }
    else { const m = new Mesh(new CylinderGeometry(0.24, 0.2, 0.55, 10), beerMat); g.add(m); const f = new Mesh(new CylinderGeometry(0.27, 0.27, 0.14, 10), foamMat); f.position.y = 0.32; g.add(f); const h = new Mesh(new TorusGeometry(0.13, 0.04, 5, 8), beerMat); h.position.x = 0.27; g.add(h); g.userData.beer = true; }
    if (k !== 'mud') { const b = new Mesh(new CircleGeometry(k === 'log' ? 1 : 0.9, 12), blobMat); b.rotation.x = -Math.PI / 2; b.position.y = 0.03; if (k === 'log') b.scale.set(HALF * 1.1, 0.6, 1); if (k === 'beer') b.position.y = -0.97; g.add(b); }
    scene.add(g); return g;
  };
  // polvere
  const pt = puffTex(), dust = [];
  for (let i = 0; i < 26; i++) { const s = new Sprite(new SpriteMaterial({ map: pt, color: 0xd8b98a, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); dust.push({ s, t: 1 }); }
  const cam = new PerspectiveCamera(68, 1, 0.1, 600);
  const mir = new PerspectiveCamera(28, 2.3, 1.2, 60);
  return { posts, NP, tufts, NT, tuftSeed, tmp: new Object3D(), renderer, scene, sky, clouds, hills, ground, gt, road, verge, dt, trees, bike, jeep, make, dust, cam, mir, sun, meshes: new Map(), last: 0, camX: 0, frame: null };
}

const fillRibbon = (rb, m0) => {
  const { pos, uv, half, y } = rb;
  for (let i = 0; i < ROWS; i++) {
    const m = m0 + i * ROW, x = pathX(m), w = half / Math.cos(pathA(m)), j = i * 6, k = i * 4;   // la strada curva poco: basta spostarla di lato
    pos[j] = x - w; pos[j + 1] = y; pos[j + 2] = -m;
    pos[j + 3] = x + w; pos[j + 4] = y; pos[j + 5] = -m;
    uv[k] = 0; uv[k + 1] = m / 7; uv[k + 2] = 1; uv[k + 3] = m / 7;
  }
  rb.geo.attributes.position.needsUpdate = true; rb.geo.attributes.uv.needsUpdate = true; rb.geo.computeBoundingSphere();
};

function placeTree(t, m) {
  t.m = m; t.side = Math.random() < 0.5 ? -1 : 1; t.off = HALF + 1.8 + Math.pow(Math.random(), 1.6) * 20;
  const s = rnd(0.8, 1.5); t.o.scale.setScalar(s); t.o.rotation.y = rnd(0, 6);
  t.o.position.set(pathX(m) + t.side * t.off, 0, -m);
}

export function create(host) {
  if (!R) R = build();
  const r = R, el = r.renderer.domElement;
  el.className = 'fg3d'; host.prepend(el);
  if (!r.frame) { r.frame = document.createElement('i'); r.frame.className = 'fg3-mirror'; }
  host.appendChild(r.frame);
  // nuova partita: via gli oggetti vecchi, alberi lungo i primi metri
  for (const g of r.meshes.values()) r.scene.remove(g); r.meshes.clear();
  let m = 0; for (const t of r.trees) { m += rnd(0.8, 2.6); placeTree(t, m - 10); }
  r.last = 0; r.camX = 0; r.dist = 0;
  return {
    render: (s) => render(host, s),
    dispose: () => { el.remove(); if (r.frame) r.frame.remove(); },
  };
}

function render(host, s) {
  const r = R, { renderer, scene, cam, mir, bike, jeep } = r;
  const W = host.clientWidth, H = host.clientHeight;
  if (r.w !== W || r.h !== H) { r.w = W; r.h = H; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  const dt = r.last ? Math.min(0.05, s.el - r.last) : 0; r.last = s.el;
  if (dt > 0) { r.ft = (r.ft || 0.016) * 0.95 + dt * 0.05; r.fn = (r.fn || 0) + 1; if (r.fn > 90 && r.ft > 0.024 && renderer.getPixelRatio() > 0.8) { renderer.setPixelRatio(Math.max(0.75, renderer.getPixelRatio() - 0.25)); r.w = 0; r.fn = 0; } }
  const Zr = (s.camZ + s.PLAYZ) * S;           // metri percorsi dalla moto
  const camM = Zr - 5.6;
  // strada e prato
  const m0 = Math.floor((camM - 8) / ROW) * ROW;
  fillRibbon(r.road, m0); fillRibbon(r.verge, m0);
  r.ground.position.set(pathX(Zr), -0.05, -Zr); r.gt.offset.set(pathX(Zr) / 500 * 70, Zr / 500 * 70);
  r.sky.position.set(cam.position.x, 0, cam.position.z); r.clouds.position.set(cam.position.x * 0.9, 0, -Zr); r.hills.position.set(cam.position.x * 0.85, 0, -Zr);
  r.sun.position.set(cam.position.x - 30, 50, -Zr + 20); r.sun.target.position.set(cam.position.x, 0, -Zr - 20);
  // alberi che si riciclano
  let far = 0; for (const t of r.trees) far = Math.max(far, t.m);
  for (const t of r.trees) if (t.m < camM - 8) { far += rnd(0.8, 2.6); placeTree(t, far); }
  // paletti ogni 5 m sui due lati, ciuffi d'erba sul bordo
  { const o = r.tmp, step = 5, b0 = Math.floor((camM - 4) / step) * step;
    for (let i = 0; i < r.NP; i++) { const m = b0 + Math.floor(i / 2) * step, sd = i % 2 ? 1 : -1; o.position.set(pathX(m) + sd * (HALF + 0.9) / Math.cos(pathA(m)), 0, -m); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); r.posts.setMatrixAt(i, o.matrix); }
    r.posts.instanceMatrix.needsUpdate = true;
    const ts = 1.1, c0 = Math.floor((camM - 4) / ts);
    for (let i = 0; i < r.NT; i++) { const n = c0 + i, m = n * ts, q = r.tuftSeed[((n % r.NT) + r.NT) % r.NT]; o.position.set(pathX(m) + q[0] * (HALF + q[1] - 0.6) / Math.cos(pathA(m)), 0, -m); o.rotation.set(0, q[3], 0); o.scale.setScalar(q[2]); o.updateMatrix(); r.tufts.setMatrixAt(i, o.matrix); }
    r.tufts.instanceMatrix.needsUpdate = true; }
  // moto
  const rx = pathX(Zr) + s.px * S, ry = s.jy * S;
  bike.g.position.set(rx, ry, -Zr);
  bike.g.rotation.y = -pathA(Zr);
  bike.body.rotation.z = -s.tilt * 1.3;
  bike.body.rotation.x = s.jy > 0 ? Math.min(0.25, s.jy / 1500) : 0;
  const spin = (s.speed * S * dt) / 0.48; bike.wr.rotation.x -= spin; bike.wf.rotation.x -= spin;
  bike.g.visible = !(s.hitT > 0 && Math.floor(s.el * 14) % 2);
  bike.flame.visible = s.turbo > 0; if (s.turbo > 0) bike.flame.scale.set(1, 0.7 + Math.random() * 0.8, 1);
  bike.shadow.position.set(rx, 0.03, -Zr); bike.shadow.scale.set(0.55 * (1 - Math.min(0.5, ry / 4)), 1.4 * (1 - Math.min(0.5, ry / 4)), 1);
  // oggetti del gioco
  const seen = new Set();
  for (const o of s.things) {
    const om = o.z * S;
    if (om < Zr - 8 || om > Zr + 170) continue;
    if (o.done && !o.smash && !(r.meshes.get(o) && r.meshes.get(o).userData.fly)) continue;
    let g = r.meshes.get(o);
    if (!g) { g = r.make(o.k); r.meshes.set(o, g); }
    seen.add(o);
    const lx = o.k === 'log' ? 0 : o.lane * (2000 / 3) * S;
    let x = pathX(om) + lx, y = 0;
    if (g.userData.beer) { y = 1.0 + Math.sin(s.el * 5 + om) * 0.12; g.rotation.y += dt * 3; }
    if (o.smash) { g.userData.fly = (g.userData.fly || 0); o.smash = 0; g.userData.fly = 0.001; }
    if (g.userData.fly) { g.userData.fly += dt; const f = g.userData.fly; x += f * 6 * (o.lane || (Math.random() < 0.5 ? -1 : 1)); y += f * 5 - f * f * 6; g.rotation.x += dt * 8; g.rotation.z += dt * 5; if (f > 0.9) { g.visible = false; } }
    g.position.set(x, y, -om); if (o.k !== 'beer') g.rotation.y = g.userData.fly ? g.rotation.y : -pathA(om);
    if (o.k === 'beer' && o.done) g.visible = false;
  }
  for (const [o, g] of r.meshes) if (!seen.has(o)) { scene.remove(g); r.meshes.delete(o); }
  // polvere dalla ruota dietro
  if (s.jy <= 0 && !s.over) for (let n = 0; n < 2; n++) { const d = r.dust.find((q) => q.t >= 1); if (d) { d.t = 0; d.s.visible = true; d.s.material.color.setHex(s.slow > 0 ? 0x5a3a1a : 0xd8b98a); d.s.position.set(rx + rnd(-0.25, 0.25), 0.25, -Zr + 1.0); d.vx = rnd(-0.6, 0.6); } }
  for (const d of r.dust) { if (d.t >= 1) continue; d.t += dt * 1.4; d.s.position.x += d.vx * dt; d.s.position.y += dt * 0.9; d.s.position.z -= dt * s.speed * S * 0.35; const k = 0.25 + d.t * 1.1; d.s.scale.set(k, k, 1); d.s.material.opacity = (1 - d.t) * 0.35; if (d.t >= 1) d.s.visible = false; }
  // la jeep dietro: a ogni botta più vicina
  const near = Math.min(1, (s.LIVES - s.lives) / s.LIVES);
  const want = s.over && s.lives <= 0 ? 3.5 : 15 - near * 9;
  r.dist = r.dist ? r.dist + (want - r.dist) * Math.min(1, dt * 1.5) : want;
  const jm = Zr - r.dist;
  jeep.g.position.set(pathX(jm) + Math.sin(s.el * 0.9) * 1.4, Math.abs(Math.sin(s.el * 9)) * 0.05, -jm); jeep.g.rotation.y = -pathA(jm);
  const blink = Math.floor(s.el * 6) % 2; jeep.lb.material.color.setHex(blink ? 0x2a6bff : 0x0a1a40); jeep.lr.material.color.setHex(blink ? 0x400a0a : 0xff2a2a);
  // telecamera dietro alla moto
  const tx = pathX(camM) * 0.25 + rx * 0.75;
  r.camX += (tx - r.camX) * Math.min(1, dt * 6 || 1);
  const sh = (s.shake || 0) * 0.012;
  cam.position.set(r.camX + rnd(-sh, sh), 2.8 + ry * 0.35 + rnd(-sh, sh), -camM);
  const lm = Zr + 12; cam.lookAt(pathX(lm) + (rx - pathX(Zr)) * 0.65, 0.1 + ry * 0.2, -lm);
  const fov = 68 + Math.max(0, Math.min(10, (s.speed - 4500) / 250)) + (s.turbo > 0 ? 8 : 0); if (Math.abs(cam.fov - fov) > 0.1) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); }
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.render(scene, cam);
  // specchietto: guarda dietro la moto
  const mw = Math.round(W * 0.46), mh = Math.round(mw / 2.3), mx = Math.round((W - mw) / 2), my = 10;
  const fr = r.frame; if (fr.dataset.k !== `${mw}x${mh}`) { fr.dataset.k = `${mw}x${mh}`; Object.assign(fr.style, { left: mx - 5 + 'px', top: my - 5 + 'px', width: mw + 'px', height: mh + 'px' }); }
  mir.position.set(rx, 1.9, -Zr + 0.6); mir.lookAt(pathX(Zr - 20), 0.6, -(Zr - 20));
  renderer.setScissorTest(true); renderer.setScissor(mx, H - my - mh, mw, mh); renderer.setViewport(mx, H - my - mh, mw, mh);
  bike.g.visible = false; renderer.render(scene, mir); bike.g.visible = true;
  renderer.setScissorTest(false);
}
