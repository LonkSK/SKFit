// SKFit service worker: сетевая стратегия "сеть первая" + автообновление.
// Версии кэша больше не нужны: файлы обновляются из сети при каждом открытии,
// офлайн используется сохранённая копия.

const CACHE = 'skfit-runtime';

self.addEventListener('install', () => {
  // новый service worker вступает в силу сразу, без ожидания закрытия вкладок
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // вычищаем старые кэши со старыми версиями (skfit-v22, v23, ...)
    const names = await caches.keys();
    await Promise.all(names
      .filter(n => n.startsWith('skfit') && n !== CACHE)
      .map(n => caches.delete(n)));
    // новый SW сразу берёт управление всеми вкладками
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return; // POST-запросы (вход, синхронизация) не трогаем

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isCdn = url.hostname.includes('jsdelivr') || url.hostname.includes('unpkg');
  // запросы к API Supabase НЕ кэшируем — там живые данные и авторизация
  if (!sameOrigin && !isCdn) return;

  event.respondWith((async () => {
    try {
      // 1. пробуем сеть — она всегда в приоритете; cache: 'reload'
      // обходит 10-минутный HTTP-кэш GitHub Pages, правки подхватываются сразу
      const fresh = await fetch(req, { cache: sameOrigin ? 'reload' : 'default' });
      if (fresh && fresh.ok) {
        const cache = await caches.open(CACHE);
        cache.put(req, fresh.clone());
      }
      return fresh;
    } catch (err) {
      // 2. сеть недоступна — отдаём сохранённую копию
      const cached = await caches.match(req);
      if (cached) return cached;
      // 3. для навигации — хотя бы index.html из кэша
      if (req.mode === 'navigate') {
        const index = await caches.match('index.html');
        if (index) return index;
      }
      throw err;
    }
  })());
});
