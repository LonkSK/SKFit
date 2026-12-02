const CACHE = 'skfit-v21';
const SUPABASE_HOST = 'lndhlbcqmyglckulqpik.supabase.co';

const FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icon-180.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    // кэшируем поштучно: один отсутствующий файл не ломает остальные
    await Promise.all(FILES.map(f => c.add(f).catch(() => {})));
  }));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // запросы к базе данных — всегда напрямую в сеть, без кэша и перехвата
  if (url.hostname === SUPABASE_HOST) return;

  e.respondWith(
    (async () => {
      try {
        const resp = await fetch(e.request);
        if (resp && (resp.status === 200 || resp.type === 'opaque')) {
          const clone = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return resp;
      } catch (err) {
        const cached = await caches.match(e.request);
        if (cached) return cached;
        throw err;
      }
    })()
  );
});
