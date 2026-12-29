// SKFit service worker: прекэш при установке + стратегия "сеть первая".
// Все файлы приложения заранее складываются в кэш при установке worker'а,
// поэтому офлайн всегда есть полный комплект: HTML, стили, скрипт, иконки.
// Обновления подхватываются сразу: при каждом онлайн-запросе приоритет у сети.

const CACHE = 'skfit-runtime-v27';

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
const EXERCISE_MEDIA_PRECACHE = [
  './assets/exercises/arnold-press.gif',
  './assets/exercises/barbell-curl.gif',
  './assets/exercises/barbell-pendlay-row.gif',
  './assets/exercises/barbell-row.gif',
  './assets/exercises/barbell-shoulder-press.gif',
  './assets/exercises/barbell-wrist-curl.gif',
  './assets/exercises/bench-press-flat.gif',
  './assets/exercises/bench-press-incline.gif',
  './assets/exercises/bent-over-reverse-fly.gif',
  './assets/exercises/bulgarian-split-squat.gif',
  './assets/exercises/cable-crossover.gif',
  './assets/exercises/cable-curl.gif',
  './assets/exercises/cable-lateral-raise.gif',
  './assets/exercises/cable-one-arm-pulldown.gif',
  './assets/exercises/calf-raise.gif',
  './assets/exercises/captains-chair-leg-raise.gif',
  './assets/exercises/chest-dips.gif',
  './assets/exercises/chest-press-machine.gif',
  './assets/exercises/chin-up.gif',
  './assets/exercises/close-grip-bench-press.gif',
  './assets/exercises/concentration-curl.gif',
  './assets/exercises/crunches.gif',
  './assets/exercises/deadlift.gif',
  './assets/exercises/decline-dumbbell-press.gif',
  './assets/exercises/dumbbell-bench-press.gif',
  './assets/exercises/dumbbell-curl.gif',
  './assets/exercises/dumbbell-fly.gif',
  './assets/exercises/dumbbell-row.gif',
  './assets/exercises/dumbbell-shoulder-press.gif',
  './assets/exercises/elliptical.gif',
  './assets/exercises/exercise-bike.gif',
  './assets/exercises/ez-bar-curl-standing.gif',
  './assets/exercises/face-pull.gif',
  './assets/exercises/french-press.gif',
  './assets/exercises/full-crunch-machine.gif',
  './assets/exercises/front-raise.gif',
  './assets/exercises/glute-bridge.gif',
  './assets/exercises/hack-squats-machine.gif',
  './assets/exercises/hip-abduction-machine.gif',
  './assets/exercises/hip-adduction-machine.gif',
  './assets/exercises/horizontal-leg-press.gif',
  './assets/exercises/leg-press-calf-raise.gif',
  './assets/exercises/lever-seated-calf-raise.gif',
  './assets/exercises/pendulum-squat.gif',
  './assets/exercises/seated-leg-curl.gif',
  './assets/exercises/single-leg-extension.gif',
  './assets/exercises/single-leg-press.gif',
  './assets/exercises/hammer-curl.gif',
  './assets/exercises/hanging-leg-raise.gif',
  './assets/exercises/hyperextension.gif',
  './assets/exercises/incline-chest-fly-machine.gif',
  './assets/exercises/incline-chest-press-machine.gif',
  './assets/exercises/incline-dumbbell-curl.gif',
  './assets/exercises/incline-dumbbell-fly.gif',
  './assets/exercises/incline-dumbbell-hammer-row.gif',
  './assets/exercises/incline-dumbbell-press.gif',
  './assets/exercises/inverted-row.gif',
  './assets/exercises/jump-rope.gif',
  './assets/exercises/kneeling-high-pulley-row.gif',
  './assets/exercises/lat-pulldown.gif',
  './assets/exercises/lateral-raise.gif',
  './assets/exercises/leg-curl.gif',
  './assets/exercises/leg-extension.gif',
  './assets/exercises/leg-press.gif',
  './assets/exercises/lever-high-row.gif',
  './assets/exercises/lever-pullover.gif',
  './assets/exercises/low-cable-crossover.gif',
  './assets/exercises/lunges.gif',
  './assets/exercises/lying-cable-fly.gif',
  './assets/exercises/one-arm-cable-pushdown.gif',
  './assets/exercises/one-arm-cable-row.gif',
  './assets/exercises/overhead-cable-triceps-extension.gif',
  './assets/exercises/overhead-triceps-extension.gif',
  './assets/exercises/pec-deck.gif',
  './assets/exercises/plank.gif',
  './assets/exercises/plate-loaded-seated-row.gif',
  './assets/exercises/preacher-curl.gif',
  './assets/exercises/pull-ups.gif',
  './assets/exercises/push-up.gif',
  './assets/exercises/reverse-curl.gif',
  './assets/exercises/romanian-deadlift.gif',
  './assets/exercises/rope-pushdown.gif',
  './assets/exercises/rowing-machine.gif',
  './assets/exercises/running.gif',
  './assets/exercises/seated-cable-row.gif',
  './assets/exercises/shoulder-press-machine.gif',
  './assets/exercises/shrugs.gif',
  './assets/exercises/single-arm-cable-chest-press.gif',
  './assets/exercises/single-arm-cable-fly.gif',
  './assets/exercises/smith-machine-bench-press.gif',
  './assets/exercises/smith-machine-incline-bench-press.gif',
  './assets/exercises/smith-machine-squat.gif',
  './assets/exercises/squat.gif',
  './assets/exercises/straight-arm-pulldown.gif',
  './assets/exercises/t-bar-row.gif',
  './assets/exercises/triceps-extension-machine.gif',
  './assets/exercises/triceps-kickback.gif',
  './assets/exercises/triceps-pushdown.gif',
  './assets/exercises/ez-bar-upright-row.gif',
  './assets/exercises/weighted-round-arm.gif',
  './assets/exercises/cable-shoulder-press.gif',
  './assets/exercises/cable-external-shoulder-rotation.gif',
  './assets/exercises/seated-dumbbell-front-raise.gif',
  './assets/exercises/lateral-raise-machine.gif',
  './assets/exercises/two-arm-cable-lateral-raise.gif',
  './assets/exercises/leaning-cable-lateral-raise.gif',
  './assets/exercises/dumbbell-scaption.gif',
  './assets/exercises/dumbbell-seated-bent-over-rear-delt-row.gif',
  './assets/exercises/bent-arm-lateral-raise.gif',
  './assets/exercises/seated-zottman-curl.gif',
  './assets/exercises/cable-single-arm-hammer-curl.gif',
  './assets/exercises/high-cable-single-arm-bicep-curl.gif',
  './assets/exercises/prone-incline-biceps-curl.gif',
  './assets/exercises/cable-preacher-curl.gif',
  './assets/exercises/cable-kneeling-biceps-curl.gif',
  './assets/exercises/cable-incline-biceps-curl.gif',
  './assets/exercises/barbell-drag-curl.gif',
  './assets/exercises/lever-biceps-curl.gif',
  './assets/exercises/lying-cable-curl.gif',
  './assets/exercises/one-arm-lying-triceps-extension.gif',
  './assets/exercises/dumbbell-incline-two-arm-extension.gif',
  './assets/exercises/cable-one-arm-overhead-triceps-extension.gif',
  './assets/exercises/one-arm-reverse-push-down.gif',
  './assets/exercises/seated-one-arm-dumbbell-triceps-extension.gif',
  './assets/exercises/dumbbell-skull-crusher.gif',
  './assets/exercises/v-bar-pushdown.gif',
  './assets/exercises/lever-triceps-dip.gif',
  './assets/exercises/close-grip-dumbbell-press.gif',
  './assets/exercises/cable-crossover-triceps-extension.gif'
];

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

    // Все GIF упражнений загружаются заранее и сохраняются постоянно.
    // Ограничиваем параллелизм, чтобы не перегружать соединение и CDN.
    for (let i = 0; i < EXERCISE_MEDIA_PRECACHE.length; i += 4) {
      const batch = EXERCISE_MEDIA_PRECACHE.slice(i, i + 4);
      await Promise.all(batch.map(async (url) => {
        try {
          const existing = await cache.match(url);
          if (!existing) await cache.add(url);
        } catch (e) {
          console.warn('exercise image precache failed:', url, e);
        }
      }));
    }
    // Активируем новую версию после попытки подготовить все миниатюры.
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

  // Миниатюры упражнений отдаём прямо из постоянного Cache Storage:
  // после первой предзагрузки не ждём сеть при повторных открытиях приложения.
  const isExerciseGif = sameOrigin && url.pathname.includes('/assets/exercises/') && /\.gif$/i.test(url.pathname);
  if (isExerciseGif) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req);
      if (cached) return cached;
      const response = await fetch(req);
      if (response && response.ok) {
        try { await cache.put(req, response.clone()); } catch (e) {}
      }
      return response;
    })());
    return;
  }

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
