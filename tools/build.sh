#!/bin/sh
# Crea game.min.js (un solo file, caricamento più veloce) e aggiorna la cache del service worker
set -e
cd "$(dirname "$0")/.."
npx -y esbuild@0.24.0 js/game.js --bundle --format=iife --minify --target=es2017 --outfile=game.min.js
# la Fuga in 3D: file a parte (con three.js dentro), caricato solo quando si gioca la Fuga
T=/tmp/three/package/build/three.module.js
[ -f "$T" ] || (mkdir -p /tmp/three && cd /tmp/three && npm pack three@0.188.0 --silent >/dev/null && tar -xzf three-0.188.0.tgz)
npx -y esbuild@0.24.0 js/fuga3d.js --bundle --format=esm --minify --target=es2019 --alias:three=$T --outfile=fuga3d.min.js
V=$(date +%s)
{
  echo "const CACHE = 'edtk-$V';"
  # all'installazione solo il guscio del gioco (pochi KB): le immagini le carica la pagina e restano in una cache che non si svuota a ogni aggiornamento
  echo "const FILES = ['./', 'index.html', 'style.css?v=129', 'game.min.js?v=129', 'manifest.json', 'icon2-192.png'];"
  echo "const ART = 'edtk-art';"
  # impronta di ogni file: a ogni aggiornamento si riscarica solo quello che è cambiato davvero
  printf "const HASH = {"
  sep=""; for f in img/*.webp fonts/*.woff2 audio/*.mp3 icon2-512.png icon2-mask.png; do printf "%s'%s':'%s'" "$sep" "$f" "$(md5sum "$f" | cut -c1-8)"; sep=","; done
  echo "};"
  # in sottofondo (solo quando la pagina dice che il gioco è pronto): immagini, poi storia, poi voci; le canzoni a rotazione si salvano solo quando suonano
  printf "const LATE = ["
  sep=""; for f in img/*.webp fonts/*.woff2 audio/*.mp3; do case "$f" in img/st*|audio/*) continue;; esac; printf "%s'%s'" "$sep" "$f"; sep=", "; done
  for f in img/st*.webp audio/*.mp3; do case "$f" in audio/m_s_*|audio/e_*) continue;; esac; printf ", '%s'" "$f"; done
  echo "];"
cat <<'JS'
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== ART && k !== 'edtk-meta').map((k) => caches.delete(k))))
    .then(() => caches.open(ART)).then(async (c) => {   // via i file tolti o cambiati
      for (const r of await c.keys()) { const p = new URL(r.url).pathname.replace(/^.*?\/(img|fonts|audio)\//, '$1/'); const h = HASH[p]; if (!h || r.headers.get('x-h') !== h) await c.delete(r); }
    }).then(() => self.clients.claim()));
});
const key = (p) => new Request(p, { headers: { 'x-h': HASH[p] || '' } });
const rel = (u) => new URL(u).pathname.replace(/^.*?\/(img|fonts|audio|icon2-)/, '$1');
async function putArt(p, res) { if (!res || !res.ok || !HASH[p]) return; const c = await caches.open(ART); await c.put(key(p), res); }
// la pagina avvisa quando il gioco è pronto: solo allora si scarica il resto, un file alla volta, per giocare anche senza campo
let busy = false;
self.addEventListener('message', (e) => {
  if (!e.data || e.data.t !== 'idle' || busy) return; busy = true;
  e.waitUntil(caches.open(ART).then(async (c) => {
    for (const f of LATE) { if (e.data.light && f.startsWith('audio/')) break; try { if (!(await c.match(f, { ignoreVary: true }))) await putArt(f, await fetch(f)); } catch (err) { /* riprova la prossima volta */ } }
  }).finally(() => { busy = false; }));
});
// pallino sull'icona quando c'è la ruota del giorno da girare (Android, app installata)
self.addEventListener('periodicsync', (e) => {
  if (e.tag !== 'edt-badge') return;
  e.waitUntil(caches.open('edtk-meta').then((c) => c.match('daily-last')).then((r) => (r ? r.text() : '')).then((last) => {
    const d = new Date(), today = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (last !== today && self.navigator.setAppBadge) return self.navigator.setAppBadge(1);
  }).catch(() => {}));
});
// rete prima per pagina e codice (così gli aggiornamenti arrivano subito), cache prima per immagini, font e audio
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/radio-edt/')) return;   // la diretta di Radio EDT non passa dalla cache del gioco
  if (/\.(webp|png|woff2|mp3)$/.test(url.pathname) && HASH[rel(url.href)]) {
    const p = rel(url.href);
    e.respondWith(caches.open(ART).then((c) => c.match(p)).then((r) => r || fetch(e.request).then((res) => { if (res.ok && res.status === 200) { const cp = res.clone(); e.waitUntil(putArt(p, cp)); } return res; })));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((res) => { if (res.ok && res.status === 200) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); } return res; }).catch(() => caches.match(e.request)));
});
JS
} > sw.js
echo "build ok"
