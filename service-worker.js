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
  './timer.js',
  './barcode-scanner.js',
  './data-transfer.js',
  './exercise-editor.js',
  './navigation.js',
  './gestures.js',
  './calendar.js',
  './workout-preview.js',
  './statistics.js',
  './modal.js',
  './programs.js',
  './cloud-sync.js',
  './training-actions.js',
  './views.js',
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
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2',
  'https://unpkg.com/@supabase/supabase-js@2.119.2/dist/umd/supabase.js'
];

// Точные хосты CDN: includes('jsdelivr') пропускал бы и evil-jsdelivr.com
const CDN_HOSTS = ['cdn.jsdelivr.net', 'unpkg.com'];
const CDN_FALLBACKS = {
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2':
    'https://unpkg.com/@supabase/supabase-js@2.119.2/dist/umd/supabase.js'
};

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
    const cachedFallback = async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      // Для навигации — хотя бы index.html из кэша.
      if (req.mode === 'navigate') {
        const index = await caches.match('index.html');
        if (index) return index;
      }
      return null;
    };

    try {
      // Сеть в приоритете; cache: 'reload' обходит HTTP-кэш GitHub Pages.
      // CDN-скрипты запрашиваем в режиме cors, чтобы можно было кэшировать ответ.
      const fetchOptions = {
        cache: sameOrigin ? 'reload' : 'default',
        ...(isCdn ? { mode: 'cors' } : {})
      };
      const fallbackUrl = CDN_FALLBACKS[req.url];
      let fresh = null;
      try {
        fresh = await fetch(req, fetchOptions);
      } catch (primaryError) {
        if (!fallbackUrl) throw primaryError;
        console.warn('primary CDN unavailable, trying fallback:', req.url);
        fresh = await fetch(fallbackUrl, { mode: 'cors' });
      }

      // Если CDN вернул ошибку HTTP, пробуем резервный источник и сохраняем
      // его ответ под исходным URL, чтобы HTML менять не пришлось.
      if ((!fresh || (!fresh.ok && fresh.type !== 'opaque')) && fallbackUrl) {
        try {
          const backup = await fetch(fallbackUrl, { mode: 'cors' });
          if (backup && backup.ok) fresh = backup;
        } catch (fallbackError) {
          console.warn('fallback CDN unavailable:', fallbackUrl, fallbackError);
        }
      }

      // Не заменяем рабочую копию ошибочным ответом сервера (404/5xx):
      // если есть предыдущая версия ресурса, продолжаем отдавать её.
      if (!fresh || (!fresh.ok && fresh.type !== 'opaque')) {
        return (await cachedFallback()) || fresh;
      }

      // Сохраняем успешный ответ до завершения обработчика fetch.
      try {
        const cache = await caches.open(CACHE);
        await cache.put(req, fresh.clone());
      } catch (cacheError) {
        console.warn('cache update skipped:', req.url, cacheError);
      }
      return fresh;
    } catch (err) {
      // При сетевом сбое используем последнюю сохранённую копию.
      const cached = await cachedFallback();
      if (cached) return cached;
      throw err;
    }
  })());
});
