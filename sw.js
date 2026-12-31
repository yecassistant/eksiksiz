const DEPO = 'rontgen-47b4d74e97';
const DOSYALAR = ['./', 'analiz.js', 'anlati.js', 'app.js', 'font/display-ext.woff2', 'font/display.woff2', 'font/text-ext.woff2', 'font/text.woff2', 'ikon-192.png', 'ikon-512.png', 'isci.js', 'kur.js', 'lib/docx.js', 'lib/pdfmake.js', 'lib/pdfyazi.js', 'manifest.webmanifest', 'oku.js', 'ornek.js', 'profil.js', 'rapor.js', 'sor.js', 'stil.css'];

self.addEventListener('install', e => e.waitUntil(caches.open(DEPO).then(d => d.addAll(DOSYALAR.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('rontgen-') && k !== DEPO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const eski = await caches.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' ? await caches.match('./') : null);
    const yeni = fetch(e.request, { cache: 'no-cache' }).then(y => { if (y.ok) { const k = y.clone(); caches.open(DEPO).then(d => d.put(e.request, k)); } return y; });
    if (!eski) return yeni;
    yeni.catch(() => {});
    return Promise.race([yeni.then(y => y.ok ? y : eski).catch(() => eski), new Promise(r => setTimeout(() => r(eski), 4000))]);
  })());
});
