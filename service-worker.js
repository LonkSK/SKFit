// SKFit service worker: прекэш при установке + стратегия "сеть первая".
// Все файлы приложения заранее складываются в кэш при установке worker'а,
// поэтому офлайн всегда есть полный комплект: HTML, стили, скрипт, иконки.
// Обновления подхватываются сразу: при каждом онлайн-запросе приоритет у сети.

const CACHE = 'skfit-runtime-v2';

// Критические файлы кэшируются атомарно: новый worker не активируется,
// если не смог получить полный комплект приложения. Старый worker и его кэш
// продолжают работать до успешной установки новой версии.
const CORE_PRECACHE = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './exercises.js',
  './manifest.json'
];

// Иконки и CDN — необязательные ресурсы: их отсутствие не должно блокировать
// обновление приложения. Supabase остаётся закреплённой на точной версии.
const OPTIONAL_PRECACHE = [
  './icon-192.png',
  './icon-512.png',
  './icon-180.png',
  './icon-512-maskable.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2'
];

// Точные хосты CDN: includes('jsdelivr') пропускал бы и evil-jsdelivr.com
const CDN_HOSTS = ['cdn.jsdelivr.net', 'unpkg.com'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // addAll завершится ошибкой, если хотя бы один обязательный файл недоступен.
    // В таком случае install отменится, а текущий worker останется активным.
    await cache.addAll(CORE_PRECACHE);
    await Promise.all(OPTIONAL_PRECACHE.map(async (url) => {
      try { await cache.add(url); }
      catch (e) { console.warn('optional precache skip:', url, e); }
    }));
    // Активируем новую версию только после подготовки обязательных ресурсов.
    self.skipWaiting();
  })());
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
  const isCdn = CDN_HOSTS.includes(url.hostname);
  // запросы к API Supabase НЕ кэшируем — там живые данные и авторизация
  if (!sameOrigin && !isCdn) return;

  event.respondWith((async () => {
    try {
      // 1. пробуем сеть — она всегда в приоритете; cache: 'reload'
      // обходит 10-минутный HTTP-кэш GitHub Pages, правки подхватываются сразу.
      // CDN-скрипты запрашиваем в режиме cors: скриптовые запросы идут no-cors,
      // у opaque-ответа ok === false, и на лету они никогда не кэшировались
      const fresh = await fetch(req, {
        cache: sameOrigin ? 'reload' : 'default',
        ...(isCdn ? { mode: 'cors' } : {})
      });
      if (fresh && (fresh.ok || fresh.type === 'opaque')) {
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
