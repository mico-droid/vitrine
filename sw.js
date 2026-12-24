// Service worker da vitrine: só atua nas duas páginas da vitrine (/vitrine/ e /vitrine/apostilas/).
// Páginas de produto (/vitrine/venda/...) e tudo o mais passam direto pela rede, sem cache.
const C = 'vitrine-v1';
const PAGINAS = ['/vitrine/', '/vitrine/apostilas/'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['/vitrine/icon-192.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.mode !== 'navigate' || u.origin !== location.origin || !PAGINAS.includes(u.pathname)) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(u.pathname, cp)); } return res; })
    .catch(() => caches.match(u.pathname)));
});
