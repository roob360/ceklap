// Cache cangkang aplikasi; data tidak pernah lewat cache SW (nanti antrean IndexedDB).
const V = 'ceklap-v16';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'api.js', 'foto.js', 'pengaturan.js', 'manifest.json', 'icon.svg', 'pdf.js', 'aset/image1.png', 'aset/image2.png', 'aset/image3.png', 'lib/jspdf.umd.min.js', 'lib/pdf.min.js', 'lib/pdf.worker.min.js', 'lib/xlsx.full.min.js', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) { const salin = r.clone(); caches.open(V).then(c => c.put(e.request, salin)); } return r; })
    .catch(() => caches.match(e.request)));
});
