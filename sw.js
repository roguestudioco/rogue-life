// The page comes from the network when there is one, so updates arrive on the next open. Offline uses the last copy.
const C = 'the-standard-shell-v1';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// Other apps share this address, so only this app's old caches are removed.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('the-standard-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  const key = page ? './' : e.request;
  const net = () => fetch(e.request, page ? { cache: 'no-cache' } : {}).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, copy))); }
    return r;
  });
  const saved = () => caches.open(C).then(c => c.match(key));
  e.respondWith(page
    ? Promise.race([net(), new Promise((_, no) => setTimeout(no, 4000))]).catch(async () => (await saved()) || net())
    : saved().then(r => r || net()));
});
