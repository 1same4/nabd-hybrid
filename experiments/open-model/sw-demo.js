// Keeps the demo page, its small files and the transformers.js library on the device,
// so the page opens again with no internet. The model files themselves are cached by
// transformers.js in Cache Storage ("transformers-cache") on the first download.
const CACHE = 'nabd-open-model-demo-v1';
const LOCAL = ['./demo.html', './prompt.mjs', './grade.mjs', './clinic-fictional.json', './questions.json'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(LOCAL)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('nabd-open-model-demo-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isLocal = url.origin === self.location.origin;
  const isLibrary = url.hostname === 'cdn.jsdelivr.net';
  if (!isLocal && !isLibrary) return; // model files: left to transformers.js's own cache

  // Network first while online (gets fixes), cache when offline.
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: isLocal })),
  );
});
