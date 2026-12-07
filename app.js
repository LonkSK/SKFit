// ============ STATE & TEMPLATES ============
const STORAGE_KEY = 'skfit_v1';

// Библиотека упражнений (списки, медиа, описания) вынесена в exercises.js —
// он подключается в index.html ПЕРЕД этим файлом.


// ============ UTILS ============
const $ = (sel, root = document) => root.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ============ ВИБРООТКЛИК ============
// Виброотклик в духе таптиков iOS. На Android работает нативная Vibration API;
// на iPhone Safari её нет (Apple не открывает вибрацию веб-страницам) —
// там функция тихо ничего не делает, приложение продолжает работать.
// Переключатель — в настройках: ключ '0' означает «выключено»
const HAPTIC_KEY = 'skfit_haptic_v1';
function isHapticOn() {
  try { return localStorage.getItem(HAPTIC_KEY) !== '0'; } catch (e) { return true; }
}
function setHapticOn(v) {
  try {
    if (v) localStorage.removeItem(HAPTIC_KEY); // по умолчанию включена — ключ не храним
    else localStorage.setItem(HAPTIC_KEY, '0');
  } catch (e) {}
}
function toggleHaptic() {
  const next = !isHapticOn();
  setHapticOn(next);
  const sw = document.getElementById('haptic-switch');
  if (sw) sw.classList.toggle('on', next);
  if (next) haptic(20); // тик-подтверждение: сразу понятно, что вибрация включилась
}
const haptic = (pattern = 10) => {
  try {
    if (!isHapticOn()) return;
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (e) {}
};

const MONTHS_RU = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];

// Локальная дата в формате ISO (YYYY-MM-DD). toISOString() даёт UTC:
// в UTC+7 тренировка, созданная с полуночи до 07:00, уходила на вчерашний день
function localIsoDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  const days = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
  return `${days[d.getDay()]}, ${d.getDate()} ${MONTHS_RU[d.getMonth()]} ${d.getFullYear()}`;
}

function formatShortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return `${d.getDate()} ${MONTHS_RU[d.getMonth()]}`;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// Идентификаторы записей попадают в HTML-атрибуты и inline-обработчики.
// Разрешаем только формат, который генерирует приложение (и UUID-подобные ID):
// это исключает внедрение HTML/JS через импорт или повреждённые облачные данные.
function isSafeRecordId(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(value);
}

// ============ ПЛАВНОЕ УДАЛЕНИЕ СТРОК ============
// Строка уезжает влево за красную панель, затем схлопывается по высоте,
// остальные строки плавно подтягиваются вверх. Работает для всех свайп-списков.
(function () {
  const s = document.createElement('style');
  s.id = 'swipe-remove-anim';
  s.textContent = `
    .swipe-container { transition: height .26s cubic-bezier(0.2,0.8,0.2,1), margin-bottom .26s cubic-bezier(0.2,0.8,0.2,1), opacity .24s ease; }
    .swipe-container.removing { pointer-events: none; }
    .swipe-container.removing .swipe-content {
      transform: translateX(-110%) !important;
      opacity: 0;
      transition: transform .2s cubic-bezier(0.4,0,1,1), opacity .2s ease;
    }
    .swipe-container.removing .delete-action { opacity: 0; transition: opacity .2s ease; }
    .swipe-container.removing::before, .swipe-container.removing::after { opacity: 0; }
    /* во время перетаскивания пальцем плавность отключена — плашка следует за пальцем 1:1 */
    .swipe-content.dragging { transition: none !important; }
  `;
  document.head.appendChild(s);
})();

function animateRemove(container, after) {
  if (!container || !container.classList) { after(); return; }
  container.style.height = container.offsetHeight + 'px';
  container.style.overflow = 'hidden';
  container.classList.add('removing');
  setTimeout(() => {
    container.style.height = '0px';
    container.style.marginBottom = '0px';
    container.style.opacity = '0';
  }, 210);
  setTimeout(after, 470);
}

// ============ ДИАЛОГ ПОДТВЕРЖДЕНИЯ (вместо нативного confirm) ============
// Нативный confirm() блокирует страницу: свайпнутая плашка «замерзает»
// открытой, пока окно не закрыто. Свой диалог ничего не блокирует — строка
// успевает спокойно отъехать на место. Вид — как у системного алерта iOS.
function showConfirm(message, { okLabel = 'OK', cancelLabel = 'Отмена', danger = false } = {}) {
  return new Promise(resolve => {
    const ov = document.createElement('div');
    ov.className = 'ios-confirm-overlay';
    ov.innerHTML = `
      <div class="ios-confirm" role="alertdialog" aria-live="assertive">
        <div class="ios-confirm-msg">${escapeHtml(message)}</div>
        <div class="ios-confirm-actions">
          <button type="button" class="ios-confirm-cancel">${escapeHtml(cancelLabel)}</button>
          <button type="button" class="ios-confirm-ok${danger ? ' danger' : ''}">${escapeHtml(okLabel)}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    // Двойной rAF: класс навешивается после вставки в DOM — иначе браузер
    // может склеить появление и переход, и анимация не проиграется
    requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('open')));
    const done = v => {
      ov.classList.remove('open');
      setTimeout(() => ov.remove(), 200);
      resolve(v);
    };
    ov.querySelector('.ios-confirm-cancel').addEventListener('click', () => done(false));
    ov.querySelector('.ios-confirm-ok').addEventListener('click', () => done(true));
    ov.addEventListener('click', e => { if (e.target === ov) done(false); });
  });
}

// Строка под подтверждением спокойно закрывается: снимаем классы свайпа
// и драга — дальше работает штатный transition у .swipe-content
function closeSwipeRow(container) {
  if (!container) return;
  const content = container.querySelector('.swipe-content');
  if (content) { content.classList.remove('swiped'); content.classList.remove('swiped-rep'); content.style.transform = ''; }
  container.classList.remove('drag-rep'); container.classList.remove('drag-del');
}

// ============ AUTH + STORAGE (Supabase) ============
const SUPABASE_URL = 'https://lndhlbcqmyglckulqpik.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_D5O2wazuuM4F1OwjOpbKaA_Ne0G62K5';
const MIGRATION_ID = 'default';
const MIGRATION_MARKER = 'skfit_migrated_v1';

let sb = null;
try {
  if (typeof supabase !== 'undefined') {
    sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch (e) { console.error('supabase init error', e); }

let currentUser = null;
let authReady = false;
let cloudSyncTimer = null;
// Ревизия локальных данных: успешная отправка снимает dirty только для того
// снимка, который действительно был отправлен в облако.
let localRevision = 0;
// Защита от устаревших ответов после смены аккаунта и параллельных sync.
let authGeneration = 0;
let syncPromise = null;
let syncQueued = false;
// Все записи в облако сериализованы даже при выходе и повторном входе
// в аккаунт: старый запрос не сможет завершиться позже нового и затереть его.
let cloudPushQueue = Promise.resolve();
// Снимок последней сохранённой версии: persistLocal сверяет с ним
// и ставит метку updatedAt только реально изменившимся тренировкам
let localShadow = null;

// ============ САНИТАЙЗЕР ДАННЫХ ============
// Приводит список тренировок к жёсткой схеме: отбрасывает битые записи,
// чинит типы. Применяется к любому входу извне: импорт JSON, облако,
// старые версии кэша — иначе одна кривая запись роняет рендер навсегда
function sanitizeTrainings(list) {
  return (Array.isArray(list) ? list : [])
    .filter(t => t && isSafeRecordId(t.id) && typeof t.date === 'string')
    .map(t => ({
      id: t.id,
      createdAt: typeof t.createdAt === 'string' ? t.createdAt : null,
      // Сохраняем метку версии для разрешения конфликтов между кэшем и облаком.
      updatedAt: typeof t.updatedAt === 'string' ? t.updatedAt : null,
      // Правка 18: место в программе (неделя и слот A/B) — без проброса
      // прогресс недель стирался бы при каждом перезапуске и синхронизации
      planRef: sanitizePlanRef(t.planRef),
      title: formatTitle(typeof t.title === 'string' ? t.title : ''),
      date: /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : localIsoDate(),
      bodyWeight: Number.isFinite(parseFloat(t.bodyWeight)) ? +t.bodyWeight : null,
      exercises: (Array.isArray(t.exercises) ? t.exercises : [])
        .filter(e => e && typeof e.name === 'string')
        .map(e => ({
          id: isSafeRecordId(e.id) ? e.id : uid(),
          name: e.name,
          sets: (Array.isArray(e.sets) ? e.sets : []).map(s => ({
            id: s && typeof s === 'object' && isSafeRecordId(s.id) ? s.id : uid(),
            weight: s && Number.isFinite(parseFloat(s.weight)) ? +s.weight : null,
            reps: s && Number.isInteger(parseInt(s.reps, 10)) ? parseInt(s.reps, 10) : null,
            distance: s && Number.isFinite(parseFloat(s.distance)) ? +s.distance : null,
            notes: s && typeof s.notes === 'string' && s.notes.trim() ? s.notes.trim() : null
          }))
        }))
    }));
}

// Кэш в localStorage — свой на каждый аккаунт
function cacheKey() { return currentUser ? `skfit_v1_${currentUser.id}` : STORAGE_KEY; }

// «Грязный» флаг: есть изменения, которые ещё не дошли до облака.
// Живёт в localStorage — переживает перезапуск приложения и офлайн-сессии
function dirtyKey() { return currentUser ? `skfit_dirty_${currentUser.id}` : STORAGE_KEY + '_dirty'; }
function markDirty() { try { localStorage.setItem(dirtyKey(), '1'); } catch (e) {} }
function clearDirty() { try { localStorage.removeItem(dirtyKey()); } catch (e) {} }
function isDirty() { try { return localStorage.getItem(dirtyKey()) === '1'; } catch (e) { return false; } }

function normalizeTitles() {
  let changed = false;
  state.trainings.forEach(t => {
    const formatted = formatTitle(t.title);
    if (formatted !== t.title) { t.title = formatted; changed = true; }
  });
  if (changed) persistLocal();
}

async function initAuth() {
  if (!sb) { authReady = true; render(); return; }
  try {
    const { data } = await sb.auth.getSession();
    if (data && data.session && data.session.user) {
      currentUser = data.session.user;
      authGeneration++;
      localRevision++;
      loadLocal();
      render();
      syncFromCloud();
    }
  } catch (e) { console.error('auth check error', e); }
  authReady = true;
  render();
}

function loadLocal() {
  localShadow = null;
  try {
    const raw = localStorage.getItem(cacheKey());
    if (raw) {
      const parsed = JSON.parse(raw);
      state.trainings = sanitizeTrainings(parsed.trainings);
      state.tombstones = Array.isArray(parsed.tombstones) ? parsed.tombstones : [];
      normalizeTombstones();
      pruneTombstones();
      normalizeTitles();
    }
  } catch (e) { console.error('load error', e); }
  // Снимок = то, что сейчас на диске: следующий persist отметит только реальные правки
  if (!localShadow) {
    localShadow = JSON.parse(JSON.stringify({ trainings: state.trainings, tombstones: state.tombstones || [], version: 1 }));
  }
}

// Локальный кэш: работает мгновенно и офлайн
function persistLocal() {
  try {
    // Помечаем изменившиеся с прошлой записи тренировки: метка нужна,
    // чтобы при слиянии облака и кэша выбрать свежую версию
    if (localShadow) {
      const prev = new Map(localShadow.trainings.map(t => [t.id, JSON.stringify(t)]));
      for (const t of state.trainings) {
        if (prev.get(t.id) === JSON.stringify(t)) continue;
        t.updatedAt = new Date().toISOString();
      }
    }
    const blob = { trainings: state.trainings, tombstones: state.tombstones || [], version: 1 };
    const str = JSON.stringify(blob);
    localStorage.setItem(cacheKey(), str);
    localShadow = JSON.parse(str);
  } catch (e) {
    console.error('save error', e);
    // Квота localStorage исчерпана: данные живут только в памяти.
    // Молча терять их нельзя — предупреждаем и сразу пробуем выгрузить в облако
    if (!persistLocal._warned) {
      persistLocal._warned = true;
      alert('Не удалось сохранить данные локально (нет места в хранилище). Включите интернет — данные уйдут в облако.');
    }
    try { pushToCloud(); } catch (_) {}
  }
}

// persist вызывается из всех мест изменения данных
function persist() {
  localRevision++;
  persistLocal();
  markDirty(); // снимается только после отправки актуальной ревизии
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(pushToCloud, 1500);
}

// Слияние двух массивов тренировок по id: без конфликтов — просто объединение,
// при конфликте (id есть в обоих) побеждает версия с более поздним updatedAt
function newerTraining(a, b) {
  const ta = a.updatedAt || '', tb = b.updatedAt || '';
  if (ta === tb) return a; // меток нет или равны — считаем локальную свежей
  return ta > tb ? a : b;
}
function mergeTrainings(local, cloud, tomb) {
  const byId = new Map();
  for (const t of (cloud || [])) if (!tomb.has(t.id)) byId.set(t.id, t);
  for (const t of (local || [])) {
    if (tomb.has(t.id)) continue;
    const c = byId.get(t.id);
    if (!c) byId.set(t.id, t);
    else byId.set(t.id, newerTraining(t, c));
  }
  return [...byId.values()];
}

// Tombstones — постоянная история удалений аккаунта. Без ID устройств
// нельзя безопасно подтвердить получение удаления каждой установкой,
// поэтому не удаляем их по TTL, пока аккаунт активен.
const ACCOUNT_INACTIVITY_TTL = 180 * 24 * 3600 * 1000;

function normalizeTombstones() {
  const seen = new Map();
  for (const raw of (state.tombstones || [])) {
    const id = typeof raw === 'string' ? raw : raw && raw.id;
    if (typeof id !== 'string' || !id) continue;
    const parsedAt = raw && typeof raw === 'object' && raw.at
      ? new Date(raw.at).getTime() : Date.now();
    const at = Number.isFinite(parsedAt) ? parsedAt : Date.now();
    if (!seen.has(id) || seen.get(id) < at) seen.set(id, at);
  }
  state.tombstones = [...seen].map(([id, at]) => ({ id, at: new Date(at).toISOString() }));
}
function tombIds() { return new Set((state.tombstones || []).map(t => t.id)); }
function addTombstone(id) {
  if (!state.tombstones.some(t => t.id === id)) state.tombstones.push({ id, at: new Date().toISOString() });
}
// Сохранено как совместимый вызов для старых участков приложения.
// Автоматическая очистка tombstones отключена: она могла воскресить удалённые записи.
function pruneTombstones() {
  normalizeTombstones();
}

function tombstoneMissing(newList) {
  if (!state.tombstones) state.tombstones = [];
  const keep = new Set((newList || []).map(t => t.id));
  for (const t of state.trainings) if (!keep.has(t.id)) addTombstone(t.id);
  normalizeTombstones();
}

async function performSyncFromCloud(runGeneration) {
  const user = currentUser;
  if (!sb || !user) return;
  try {
    const { data, error } = await sb.from('user_state')
      .select('data, updated_at').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    // Ответ старого запроса нельзя применять к другому аккаунту.
    if (runGeneration !== authGeneration || !currentUser || currentUser.id !== user.id) return;

    if (data && data.data && Array.isArray(data.data.trainings)) {
      const cloudTrainings = sanitizeTrainings(data.data.trainings);
      const cloudTomb = Array.isArray(data.data.tombstones) ? data.data.tombstones : [];
      const lastSyncRaw = data.data.lastSyncAt || data.updated_at;
      const lastSyncAt = lastSyncRaw ? new Date(lastSyncRaw).getTime() : Date.now();
      const accountWasInactive = Number.isFinite(lastSyncAt) &&
        Date.now() - lastSyncAt > ACCOUNT_INACTIVITY_TTL;

      if (accountWasInactive) {
        // После долгого отсутствия облако — единственный источник истины.
        // Старый локальный кэш не объединяем: иначе удалённые тренировки
        // могли бы вернуться из офлайн-копии.
        state.trainings = cloudTrainings;
        state.tombstones = cloudTomb;
        normalizeTombstones();
        localRevision++;
        localShadow = JSON.parse(JSON.stringify({
          trainings: state.trainings, tombstones: state.tombstones, version: 1
        }));
        persistLocal();
      } else {
        // Слияние tombstones: сохраняем все удаления из облака и локального кэша.
        const mergedTomb = new Map((state.tombstones || []).map(t => [t.id, t]));
        for (const raw of cloudTomb) {
          const id = typeof raw === 'string' ? raw : raw && raw.id;
          if (!id) continue;
          const parsedAt = raw && typeof raw === 'object' && raw.at
            ? new Date(raw.at).getTime() : Date.now();
          const at = Number.isFinite(parsedAt) ? new Date(parsedAt).toISOString() : new Date().toISOString();
          const prevT = mergedTomb.get(id);
          if (!prevT || new Date(at) > new Date(prevT.at)) mergedTomb.set(id, { id, at });
        }
        state.tombstones = [...mergedTomb.values()];
        normalizeTombstones();

        // Если пользователь менял данные во время fetch, в state уже находится
        // актуальная локальная версия — объединяем именно её, а не старый снимок.
        state.trainings = mergeTrainings(state.trainings, cloudTrainings, tombIds());
        normalizeTitles();
        localShadow = JSON.parse(JSON.stringify({
          trainings: state.trainings, tombstones: state.tombstones, version: 1
        }));
        persistLocal();
      }

      if (data.data.gymPass && !getGymPass()) saveGymPass(data.data.gymPass);
      // Даже при отсутствии изменений обновляем lastSyncAt. Push сам проверяет
      // ревизию и не снимет dirty, если пользователь изменил данные в полёте.
      await pushToCloud();
    } else if (state.trainings.length || (state.tombstones || []).length) {
      await pushToCloud();
    } else {
      await migrateFromShared(runGeneration);
      if (runGeneration === authGeneration && currentUser && currentUser.id === user.id) {
        await pushToCloud();
      }
    }
    if (runGeneration !== authGeneration || !currentUser || currentUser.id !== user.id) return;
    render();
  } catch (e) {
    console.error('cloud sync error', e);
    // Ошибка сети не очищает dirty: повторим синхронизацию при online/visibility.
  }
}

function syncFromCloud() {
  if (!sb || !currentUser) return Promise.resolve(false);
  if (syncPromise) {
    syncQueued = true;
    return syncPromise;
  }
  syncPromise = (async () => {
    do {
      syncQueued = false;
      const runGeneration = authGeneration;
      await performSyncFromCloud(runGeneration);
    } while (syncQueued && currentUser);
  })().finally(() => {
    syncPromise = null;
    // Если другой аккаунт вошёл в момент завершения старого запроса,
    // не теряем поставленный им запрос на синхронизацию.
    if (syncQueued && currentUser) {
      syncQueued = false;
      syncFromCloud();
    }
  });
  return syncPromise;
}

// Одноразовая миграция: переносим общие данные из старой таблицы app_state в аккаунт
async function migrateFromShared(expectedGeneration = authGeneration) {
  if (!sb || !currentUser) return;
  const user = currentUser;
  if (localStorage.getItem(MIGRATION_MARKER)) return;
  try {
    const { data, error } = await sb.from('app_state')
      .select('data').eq('id', MIGRATION_ID).maybeSingle();
    if (expectedGeneration !== authGeneration || !currentUser || currentUser.id !== user.id) return;
    // Сетевой сбой — метку НЕ ставим: миграцию попробуем в следующий раз.
    // Осознанный ответ пользователя или пустой ответ — больше не спрашиваем
    if (error) { console.error('migration fetch error', error); return; }
    if (!data || !data.data || !Array.isArray(data.data.trainings) || !data.data.trainings.length) {
      localStorage.setItem(MIGRATION_MARKER, '1');
      return;
    }
    const ok = await showConfirm(`Найдены общие данные (${data.data.trainings.length} тренировок). Перенести их в этот аккаунт?`);
    if (!ok || expectedGeneration !== authGeneration || !currentUser || currentUser.id !== user.id) return;
    localStorage.setItem(MIGRATION_MARKER, '1');
    state.trainings = sanitizeTrainings(data.data.trainings);
    normalizeTitles();
    persistLocal();
    await pushToCloud();
    render();
  } catch (e) { console.error('migration error', e); }
}

async function pushToCloud() {
  if (!sb || !currentUser) return false;
  const user = currentUser;
  const generation = authGeneration;

  // Запросы записи выполняются строго по очереди. Если аккаунт сменился,
  // задача проверит сессию перед записью и не применит чужой снимок.
  const task = async () => {
    if (generation !== authGeneration || !currentUser || currentUser.id !== user.id) return false;

    const revision = localRevision;
    const snapshot = JSON.parse(JSON.stringify({
      trainings: state.trainings,
      tombstones: state.tombstones || [],
      gymPass: getGymPass()
    }));

    try {
      const now = new Date().toISOString();
      const { error } = await sb.from('user_state').upsert({
        user_id: user.id,
        email: user.email || null,
        data: {
          trainings: snapshot.trainings,
          tombstones: snapshot.tombstones,
          gymPass: snapshot.gymPass,
          lastSyncAt: now,
          version: 1
        },
        updated_at: now
      });
      if (error) throw error;

      if (generation === authGeneration && currentUser && currentUser.id === user.id) {
        if (localRevision === revision) clearDirty();
        else markDirty();
      }
      return true;
    } catch (e) {
      console.error('cloud push error', e);
      return false;
    } finally {
      if (generation === authGeneration && currentUser && currentUser.id === user.id &&
          localRevision !== revision) {
        markDirty();
        clearTimeout(cloudSyncTimer);
        cloudSyncTimer = setTimeout(pushToCloud, 0);
      }
    }
  };

  const queued = cloudPushQueue.catch(() => false).then(task);
  cloudPushQueue = queued;
  return await queued;
}
async function signUp() {
  if (!sb) return alert('Библиотека Supabase не загрузилась');
  const email = $('#auth-email').value.trim();
  const password = $('#auth-password').value;
  if (!email || !password) return alert('Заполните почту и пароль');
  if (password.length < 6) return alert('Пароль — минимум 6 символов');
  const { error } = await sb.auth.signUp({ email, password });
  if (error) return alert('Ошибка регистрации: ' + error.message);
  // если подтверждение почты выключено, сессия уже создана — входим сразу
  await signIn();
}

async function signIn() {
  if (!sb) return alert('Библиотека Supabase не загрузилась');
  const email = $('#auth-email').value.trim();
  const password = $('#auth-password').value;
  if (!email || !password) return alert('Заполните почту и пароль');
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return alert('Ошибка входа: ' + error.message);
  const { data } = await sb.auth.getSession();
  currentUser = data.session.user;
  authGeneration++;
  localRevision++;
  state.trainings = [];
  navHistory.length = 0;
  state.view = 'home';
  loadLocal();
  render();
  syncFromCloud();
}

async function signOut() {
  if (!sb) return;
  // Инвалидируем запросы до await: старый ответ не должен примениться,
  // пока Supabase завершает выход из аккаунта.
  authGeneration++;
  clearTimeout(cloudSyncTimer);
  currentUser = null;
  try { await sb.auth.signOut(); } catch (e) { console.error('signout error', e); }
  state.trainings = [];
  navHistory.length = 0;
  state.view = 'home';
  closeModal();
  render();
}

// ============ DATA HELPERS ============
function getCurrentTraining() { return state.trainings.find(t => t.id === state.currentTrainingId); }
function getCurrentExercise() {
  const t = getCurrentTraining();
  return t ? t.exercises.find(e => e.id === state.currentExerciseId) : null;
}
function allExerciseNames() {
  const s = new Set();
  for (const t of state.trainings) for (const e of t.exercises) s.add(e.name);
  return [...s].sort();
}
function getPreviousSetsForExercise(name, excludeTrainingId) {
  const list = [...state.trainings]
    .filter(t => t.id !== excludeTrainingId && t.exercises.some(e => e.name === name))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  for (const t of list) {
    const ex = t.exercises.find(e => e.name === name);
    if (ex && ex.sets.length) return { date: t.date, sets: ex.sets, trainingId: t.id };
  }
  return null;
}

function setText(s) {
  if (s.distance) return `${s.distance} м`;
  if (s.weight && s.reps) return `${s.weight} кг × ${s.reps}`;
  if (s.reps) return `${s.reps} раз`;
  return '—';
}
function summarySets(sets) {
  const items = sets.slice(0, 3).map(setText);
  return items.join(', ') + (sets.length > 3 ? '…' : '');
}

// ============ STATS & GROUPING ============
function getWeightDynamics() {
  const sorted = state.trainings
    .filter(t => t.bodyWeight)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const last5 = sorted.slice(-5);
  if (last5.length === 0) return { historyHtml: '<span class="weight-empty">Нет данных</span>', diffHtml: '—' };

  const historyHtml = last5
    .map(t => `<span class="weight-point"><span class="weight-point-value">${t.bodyWeight.toFixed(1)}</span><span class="weight-point-date">${formatShortDate(t.date)}</span></span>`)
    .join('<span class="weight-arrow">→</span>');

  const diff = last5.length >= 2 ? last5[last5.length - 1].bodyWeight - last5[0].bodyWeight : 0;

  let diffHtml = '—';
  if (diff > 0) diffHtml = `<span class="trend-up">↑ +${diff.toFixed(1)} кг</span>`;
  else if (diff < 0) diffHtml = `<span class="trend-down">↓ ${Math.abs(diff).toFixed(1)} кг</span>`;

  return { historyHtml, diffHtml };
}

function getLatestPR() {
  const maxWeights = {};
  let latestPR = null;

  const sorted = [...state.trainings].sort((a, b) => new Date(a.date) - new Date(b.date));

  for (const t of sorted) {
    for (const ex of t.exercises) {
      let hasPR = false;
      let bestInWorkout = 0;
      for (const s of ex.sets) {
        if (s.weight) {
          if (!maxWeights[ex.name] || s.weight > maxWeights[ex.name]) {
            maxWeights[ex.name] = s.weight;
            hasPR = true;
          }
          if (s.weight > bestInWorkout) bestInWorkout = s.weight;
        }
      }
      if (hasPR) {
        latestPR = { name: ex.name, weight: bestInWorkout, date: t.date };
      }
    }
  }
  return latestPR;
}

// Сборка содержимого одного месяца (шапка, дни недели, сетка) —
// нужна и для текущей панели, и для соседних, которые ждут за краями
function buildCalendarTrainingIndex() {
  const index = new Map();
  for (const t of state.trainings) {
    const [year, month, day] = t.date.split('-').map(Number);
    if (!Number.isInteger(year) || !Number.isInteger(month) ||
        !Number.isInteger(day) || month < 1 || month > 12 || day < 1 || day > 31) continue;
    const key = `${year}-${month - 1}`;
    if (!index.has(key)) index.set(key, {});
    index.get(key)[day] = t.id;
  }
  return index;
}

function calPanelHtml(year, month, trainingIndex) {
  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const now = new Date();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
  const todayDay = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const activeDates = trainingIndex.get(`${year}-${month}`) || {}; // day -> trainingId
  let html = '<div class="heatmap-grid">';
  const firstDay = new Date(year, month, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  // Пустые клетки сетки заполняются днями соседних месяцев, приглушённо
  // (как в системном календаре iOS): начало закрывает предыдущий месяц,
  // хвост — следующий. Если в приглушённый день есть тренировка, ячейка
  // подсвечена и тап по ней листает карусель на тот месяц и открывает превью
  const monthInfo = (delta) => {
    const d = new Date(year, month + delta, 1);
    const y2 = d.getFullYear(), m2 = d.getMonth();
    const days = new Date(y2, m2 + 1, 0).getDate();
    const active = trainingIndex.get(`${y2}-${m2}`) || {};
    const isNow = now.getFullYear() === y2 && now.getMonth() === m2;
    return { days, active, isNow };
  };
  const prevM = monthInfo(-1), nextM = monthInfo(1);
  const dimCell = (day, info, delta) => {
    const tid = info.active[day];
    let cls = 'heatmap-cell dim';
    if (tid) cls += ' active';
    if (info.isNow && day === todayDay) cls += ' today';
    const onClick = tid ? ` onclick="calOpenAdjacent(${delta}, '${tid}')"` : '';
    return `<div class="${cls}"${onClick}>${day}</div>`;
  };
  for (let i = 0; i < offset; i++) html += dimCell(prevM.days - offset + 1 + i, prevM, -1);
  for (let day = 1; day <= daysInMonth; day++) {
    const isActive = activeDates[day];
    const isToday = isCurrentMonth && day === todayDay;
    let cls = 'heatmap-cell';
    if (isActive) cls += ' active';
    if (isToday) cls += ' today';
    const onClick = isActive ? ` onclick="openWorkoutPreview('${isActive}')"` : '';
    html += `<div class="${cls}"${onClick}>${day}</div>`;
  }
  // Добивка до полных 42 ячеек (6 недель): все месяцы рендерятся
  // одной высоты, поэтому виджет не прыгает при перелистывании
  const fill = 42 - offset - daysInMonth;
  for (let i = 0; i < fill; i++) html += dimCell(i + 1, nextM, 1);
  html += '</div>';
  return `
    <div class="calendar-header">
      <div class="calendar-title">${monthNames[month]} ${year}</div>
      <button class="calendar-today-btn" style="visibility:${isCurrentMonth ? 'hidden' : 'visible'}" onclick="goToTodayMonth()">Сегодня</button>
    </div>
    <div class="calendar-weekdays">
      <div>Пн</div><div>Вт</div><div>Ср</div><div>Чт</div><div>Пт</div><div>Сб</div><div>Вс</div>
    </div>
    ${html}`;
}

// Тап по приглушённому дню соседнего месяца: сдвигаем месяц, перестраиваем
// карточку календаря (без сброса прокрутки) и открываем превью тренировки.
// Страховка от случайного тапа после драга живёт внутри openWorkoutPreview
function calOpenAdjacent(delta, workoutId) {
  const d = new Date(state.calendarDate);
  d.setMonth(d.getMonth() + delta);
  state.calendarDate = d;
  const card = document.getElementById('calendar-card');
  if (card) card.outerHTML = getHeatmap();
  openWorkoutPreview(workoutId);
}

function getHeatmap() {
  const d = state.calendarDate;
  const y = d.getFullYear(), m = d.getMonth();
  const p = new Date(y, m - 1, 1), n = new Date(y, m + 1, 1); // соседи — переход через год считается сам
  const trainingIndex = buildCalendarTrainingIndex();
  return `
    <div class="heatmap-card" id="calendar-card">
      <div id="cal-viewport">
        <div class="cal-panel cal-prev cal-side">${calPanelHtml(p.getFullYear(), p.getMonth(), trainingIndex)}</div>
        <div class="cal-panel cal-current">${calPanelHtml(y, m, trainingIndex)}</div>
        <div class="cal-panel cal-next cal-side">${calPanelHtml(n.getFullYear(), n.getMonth(), trainingIndex)}</div>
      </div>
    </div>`;
}

// Программный «прокат» карусели без пальца — для кнопки «Сегодня»
let calAnimating = false;

function snapToMonth(delta) {
  if (calAnimating || calDrag) return;
  const card = document.getElementById('calendar-card');
  if (!card) {
    const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta);
    state.calendarDate = dd; render(); return;
  }
  calAnimating = true;
  const dir = delta > 0 ? 1 : -1;
  const cur = card.querySelector('.cal-current');
  const w = cur.parentElement.clientWidth || 300;
  cur.style.transition = 'transform .22s ease-in, opacity .22s ease-in';
  cur.style.transform = `translateX(${-dir * w}px)`;
  cur.style.opacity = '0';
  setTimeout(() => {
    const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta);
    state.calendarDate = dd;
    const c2 = document.getElementById('calendar-card');
    if (c2) {
      c2.outerHTML = getHeatmap(); // прокрутка страницы не сбрасывается
      const nc = document.getElementById('calendar-card').querySelector('.cal-current');
      nc.style.transition = 'none';
      nc.style.transform = `translateX(${dir * w}px)`;
      void nc.offsetHeight; // фиксируем стартовую позицию, иначе переход не сработает
      nc.style.transition = 'transform .3s cubic-bezier(0.32, 0.72, 0, 1)';
      nc.style.transform = 'translateX(0)';
    }
    calAnimating = false;
  }, 230);
}

function goToTodayMonth() {
  // Направление листалки — по тому, насколько далеко мы от текущего месяца
  const d = new Date(state.calendarDate);
  const now = new Date();
  const diff = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
  if (diff === 0) return;
  snapToMonth(diff);
}

function renderTrainingList(sorted) {
  const grouped = {};
  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  sorted.forEach(t => {
    const d = new Date(t.date + 'T12:00:00');
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(t);
  });

  let listHtml = '';
  for (const [month, trainings] of Object.entries(grouped)) {
    listHtml += `<div class="month-header">${month}</div>`;
    listHtml += trainings.map(t => {
      return `
        <div class="swipe-container" data-training-id="${t.id}">
          <button class="repeat-action" onclick="event.stopPropagation(); repeatTraining('${t.id}', this.closest('.swipe-container'))">Повторить</button>
          <button class="delete-action" onclick="event.stopPropagation(); deleteTraining('${t.id}', this.closest('.swipe-container'))">Удалить</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'openTraining', '${t.id}')">
            <div class="list-item-main">
              <div class="list-item-title">${escapeHtml(t.title)}</div>
              <div class="list-item-sub">${formatShortDate(t.date)}${t.bodyWeight ? ` · ${t.bodyWeight} кг` : ''} · ${t.exercises.length} упр.</div>
            </div>
            <div class="chevron">›</div>
          </div>
        </div>
      `;
    }).join('');
  }
  return listHtml;
}

// ============ RENDER ============
function viewAuth() {
  return `
    <style>
      #auth-email:focus, #auth-password:focus { border-color:#2f81f7 !important; background:#1e1e20 !important; }
      html, body { overscroll-behavior: none; }
    </style>
    <div style="position:fixed;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:24px">
      <div style="width:100%;max-width:340px">
        <h1 style="text-align:center;margin-bottom:6px">SKFit</h1>
        <p class="muted" style="text-align:center;margin-bottom:28px">Войдите, чтобы синхронизировать тренировки между устройствами</p>
        <label style="display:block;font-size:13px;color:#9a9a9a;margin:0 0 6px 2px">Почта</label>
        <input id="auth-email" type="email" inputmode="email" autocapitalize="none" autocomplete="username" placeholder="name@yandex.ru" style="display:block;width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;color:#f5f5f5;background:#1c1c1e;border:1px solid #333;border-radius:10px;outline:none;margin-bottom:14px">
        <label style="display:block;font-size:13px;color:#9a9a9a;margin:0 0 6px 2px">Пароль</label>
        <input id="auth-password" type="password" autocomplete="current-password" placeholder="••••••••" style="display:block;width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;color:#f5f5f5;background:#1c1c1e;border:1px solid #333;border-radius:10px;outline:none">
        <button class="primary" style="width:100%;display:block;margin-top:20px;margin-bottom:0" onclick="signIn()">Войти</button>
        <button class="secondary" style="width:100%;display:block;margin-top:6px;margin-bottom:0" onclick="signUp()">Создать аккаунт</button>
      </div>
    </div>
  `;
}

function render() {
  const app = $('#app');
  if (!authReady) { app.innerHTML = '<p class="muted" style="padding:24px">Загрузка…</p>'; return; }
  if (!currentUser) { document.body.style.overflow = 'hidden'; app.innerHTML = viewAuth(); return; }
  document.body.style.overflow = '';
  if (state.view === 'home') app.innerHTML = viewHome();
  else if (state.view === 'all') app.innerHTML = viewAllTrainings();
  else if (state.view === 'training') app.innerHTML = viewTraining();
  else if (state.view === 'exercise') app.innerHTML = viewExercise();
  else if (state.view === 'progress') app.innerHTML = viewProgress();
  else if (state.view === 'programs') app.innerHTML = viewPrograms();
  else if (state.view === 'programs_list') app.innerHTML = viewProgramsList();
  else if (state.view === 'program_detail') { const html = viewProgramDetail(); if (html) app.innerHTML = html; }
  else if (state.view === 'plan') app.innerHTML = viewPlan();
  if (state.view === 'program_detail') syncProgCarousel(false);
  renderModal();
  renderTimer();
}

// ============ ГОТОВЫЕ ПРОГРАММЫ ТРЕНИРОВОК ============
// Программа — это данные: описание, две тренировки с прогрессией по фазам
// и принципы. Упражнения названы так же, как в библиотеке, — кнопка
// «Начать программу тренировок» создаёт тренировку с готовым набором из плана.
const PHASES = ['Недели 1–4', 'Недели 5–8', 'Недели 9–12'];

const PROGRAM_SECTIONS = [
  { id: 'women', title: 'Для женщин' },
  { id: 'men', title: 'Для мужчин' }
];

const PROGRAMS = {
  women: [
    {
      title: 'Похудение',
      badge: '12 недель · 2 тренировки в неделю',
      about: 'Тренировки дважды в неделю с кардио в конце. Между тренировками минимум 2 дня на восстановление. Каждые 4 недели нагрузка растёт — это удерживает прогресс и не даёт телу адаптироваться.',
      structure: [
        { name: 'Разминка', dur: '5–10 мин', desc: 'Суставная гимнастика, лёгкое кардио — ходьба или велотренажёр.' },
        { name: 'Силовая часть', dur: '30–40 мин', desc: 'Основные многосуставные упражнения.' },
        { name: 'Кардио', dur: '10–20 мин', desc: 'Интенсивное кардио — по плану фазы ниже.' },
        { name: 'Заминка', dur: '5 мин', desc: 'Растяжка основных мышечных групп.' }
      ],
      workouts: [
        {
          name: 'Тренировка A',
          focus: 'Акцент: передняя часть тела, ягодицы',
          finisherExercise: 'Беговая дорожка',
          rows: [
            { name: 'Приседания в тренажёре Смита', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Жим гантелей лёжа', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Тяга верхнего блока', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Ягодичный мост', alt: 'можно с весом', schemes: ['3 × 15', '3 × 15', '4 × 12'], sets: [3, 3, 4], rest: '60 сек' },
            { name: 'Планка', alt: 'удержание по времени', schemes: ['3 × 45 сек', '3 × 60 сек', '3 × 75 сек'], sets: [3, 3, 3], rest: '60 сек' }
          ],
          finishers: [
            '15 минут на беговой дорожке в спокойном темпе.',
            '15 минут на беговой дорожке в спокойном темпе.',
            '15 минут на беговой дорожке в спокойном темпе.'
          ]
        },
        {
          name: 'Тренировка B',
          focus: 'Акцент: задняя часть тела, плечи, руки',
          finisherExercise: 'Эллиптический тренажёр',
          rows: [
            { name: 'Румынская тяга', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Жим гантелей сидя', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Подтягивания', alt: 'с резинкой или в гравитроне', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Выпады с гантелями', alt: 'на каждую ногу', schemes: ['3 × 12', '4 × 12', '4 × 12'], sets: [3, 4, 4], rest: '60 сек' },
            { name: 'Скручивания', alt: '', schemes: ['3 × 20', '3 × 20', '4 × 15'], sets: [3, 3, 4], rest: '60 сек' }
          ],
          finishers: [
            '15 минут на эллиптическом тренажере в спокойном темпе.',
            '15 минут на эллиптическом тренажере в спокойном темпе.',
            '15 минут на эллиптическом тренажере в спокойном темпе.'
          ]
        }
      ],
      principles: [
        { lead: 'Прогрессия нагрузки', text: 'Каждые 4 недели увеличивайте вес снарядов или количество повторений — это предотвращает адаптацию и поддерживает прогресс.' },
        { lead: 'Правильное питание', text: 'Похудение происходит на кухне: нужен умеренный дефицит калорий 300–500 ккал в день. Без него даже лучшая программа малоэффективна.' },
        { lead: 'Восстановление', text: 'Два тренировочных дня в неделю — немного, поэтому важны дни отдыха: хорошо высыпайтесь и не тренируйтесь через сильную усталость или боль.' },
        { lead: 'Ежедневная активность', text: 'Больше ходите пешком, выбирайте лестницу вместо лифта — это заметно увеличивает расход калорий за день.' }
      ]
    },
    { title: 'Программа 2', stub: true }
  ],
  men: [
    { title: 'Программа 1', stub: true },
    { title: 'Программа 2', stub: true }
  ]
};

function getCurrentProgram() {
  const g = state.programsGender || 'women';
  const list = PROGRAMS[g] || [];
  return list[state.programIndex || 0] || list[0];
}


// ============ ЭКРАН ПЛАНА ПРОГРАММЫ (правка 18) ============
// Кнопка «Начать программу тренировок» открывает план: 12 недель гармошкой,
// внутри каждой — Тренировки A и B как заглушки. Активна ровно одна
// тренировка — первая незавершённая; прошли её — открылась следующая.
// Слот считается пройденным, когда в его тренировке заполнен хотя бы один
// подход (вес или повторы). Прогресс живёт в planRef самих тренировок —
// переживает перезапуск и облачную синхронизацию. Удаление тренировки
// из истории открывает слот заново.

// planRef тренировки — место в программе (неделя 1–12 и слот A/B)
function sanitizePlanRef(r) {
  if (!r || typeof r !== 'object') return null;
  const week = parseInt(r.week, 10);
  const slot = r.slot === 'A' || r.slot === 'B' ? r.slot : null;
  if (!Number.isInteger(week) || week < 1 || week > 12 || !slot) return null;
  return { program: typeof r.program === 'string' ? r.program : '', week, slot };
}

function planTrainingsFor(programTitle) {
  return state.trainings.filter(t => t.planRef && t.planRef.program === programTitle);
}

// Состояние одного слота: тренировки, последняя из них, пройден ли
function planSlotInfo(programTitle, week, slot) {
  const list = planTrainingsFor(programTitle)
    .filter(t => t.planRef.week === week && t.planRef.slot === slot)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const done = list.some(t => t.exercises.some(e => e.sets.some(s => s.weight != null || s.reps != null)));
  return { list, current: list[0] || null, done };
}

// Первый незавершённый слот по цепочке: неделя 1 → A, B; неделя 2 → A, B…
function planActiveSlot(programTitle) {
  for (let week = 1; week <= 12; week++) {
    for (const slot of ['A', 'B']) {
      if (!planSlotInfo(programTitle, week, slot).done) return { week, slot };
    }
  }
  return null; // программа пройдена целиком
}

function planDoneCount(programTitle) {
  let n = 0;
  for (let week = 1; week <= 12; week++) {
    for (const slot of ['A', 'B']) {
      if (planSlotInfo(programTitle, week, slot).done) n++;
    }
  }
  return n;
}

function openPlanScreen() {
  haptic(12);
  state.planOpenWeek = undefined; // undefined — при входе раскроется неделя с активной тренировкой
  state.view = 'plan';
  render();
}

function togglePlanWeek(week) {
  haptic(12);
  state.planOpenWeek = state.planOpenWeek === week ? null : week;
  render();
}

// Запуск тренировки из плана: неделя → фаза (1–4 → 0, 5–8 → 1, 9–12 → 2)
function startPlanSlot(week, slot) {
  const p = getCurrentProgram();
  if (!p || p.stub) return;
  const ph = Math.min(2, Math.floor((week - 1) / 4));
  startProgramWorkout(slot === 'A' ? 0 : 1, ph, week, slot);
}

function planInfoKey(title) {
  return 'skfit_planinfo_' + String(title || '').slice(0, 80);
}
function isPlanInfoDismissed(title) {
  try { return localStorage.getItem(planInfoKey(title)) === '1'; } catch (e) { return false; }
}
function closePlanInfo() {
  haptic(12);
  try {
    const p = getCurrentProgram();
    if (p) localStorage.setItem(planInfoKey(p.title), '1');
  } catch (e) {}
  render();
}

function viewPlan() {
  const p = getCurrentProgram();
  if (p.stub) { openProgramStub(); return ''; }
  const active = planActiveSlot(p.title);
  const doneTotal = planDoneCount(p.title);

  // при первом входе сразу раскрыта неделя с активной тренировкой
  if (state.planOpenWeek === undefined && active) state.planOpenWeek = active.week;

  const weeksHtml = Array.from({ length: 12 }, (_, i) => i + 1).map(week => {
    const open = state.planOpenWeek === week;
    const slots = ['A', 'B'].map(slot => {
      const info = planSlotInfo(p.title, week, slot);
      const w = p.workouts[slot === 'A' ? 0 : 1];
      const ph = Math.min(2, Math.floor((week - 1) / 4));
      const isActive = active && active.week === week && active.slot === slot;
      let cls = 'plan-slot', status = '';
      if (info.done) {
        cls += ' done';
        status = '<span class="plan-slot-check">✓</span>';
      } else if (isActive) {
        cls += ' active';
        status = '<span class="plan-slot-go">Начать ›</span>';
      } else {
        cls += ' locked';
        status = '<span class="plan-slot-lock">🔒</span>';
      }
      const action = info.done && info.current
        ? `openTraining('${info.current.id}')`
        : isActive ? `startPlanSlot(${week}, '${slot}')` : '';
      return `
        <div class="${cls}"${action ? ` onclick="${action}"` : ''}>
          <div class="plan-slot-main">
            <div class="plan-slot-name">${escapeHtml(w.name)}</div>
            <div class="plan-slot-scheme">${escapeHtml(w.rows.map(r => r.schemes[ph]).join(' · '))}${w.finisherExercise ? ' + кардио' : ''}</div>
          </div>
          ${status}
        </div>`;
    }).join('');
    const weekDone = ['A', 'B'].filter(s => planSlotInfo(p.title, week, s).done).length;
    return `
      <div class="plan-week${open ? ' open' : ''}">
        <div class="plan-week-head" onclick="togglePlanWeek(${week})">
          <div class="plan-week-title">Неделя ${week}</div>
          <div class="plan-week-meta">${weekDone === 2 ? 'Готово ✓' : `Пройдено ${weekDone} из 2`}</div>
          <div class="plan-week-chevron">${open ? '▾' : '›'}</div>
        </div>
        ${open ? `<div class="plan-week-body">${slots}</div>` : ''}
      </div>`;
  }).join('');

  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>План: ${escapeHtml(p.title)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      ${isPlanInfoDismissed(p.title) ? '' : `
      <div class="prog-hero plan-info">
        <button class="plan-info-close" onclick="closePlanInfo()" aria-label="Закрыть подсказку">✕</button>
        <div class="prog-badge">12 недель · пройдено ${doneTotal} из 24</div>
        <p class="prog-about">Тренировки открываются по очереди: каждая следующая — после того, как пройдена предыдущая. Удерживайте название упражнения, чтобы посмотреть технику.</p>
      </div>`}
      ${weeksHtml}
      ${doneTotal === 24 ? '<div class="plan-finished">Программа пройдена целиком — отличная работа!</div>' : ''}
    </main>`;
}

function viewPrograms() {
  const sections = PROGRAM_SECTIONS.map(s => `
    <div class="program-section" onclick="openProgramsList('${s.id}')">
      <div>
        <div class="program-section-title">${s.title}</div>
        <div class="program-section-sub">${(PROGRAMS[s.id] || []).map(p => escapeHtml(p.title)).join(' · ')}</div>
      </div>
      <div class="chevron">›</div>
    </div>
  `).join('');
  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>Готовые программы</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <p class="muted">Выбери раздел — дальше будет список программ под твою цель</p>
      <div class="program-sections">${sections}</div>
    </main>
  `;
}

function viewProgramsList() {
  const g = state.programsGender || 'women';
  const section = PROGRAM_SECTIONS.find(s => s.id === g);
  const title = section ? section.title : 'Программы';
  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>${title}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      ${(PROGRAMS[g] || []).map((p, i) => `
        <div class="program-card ${p.stub ? 'is-stub' : ''}" onclick="openProgramDetail(${i})">
          <div class="program-card-title">${escapeHtml(p.title)}</div>
          <div class="program-card-sub">${p.stub ? 'Заглушка — план появится позже' : escapeHtml(p.badge)}</div>
          ${p.stub ? '' : '<div class="program-card-hint">Открыть ›</div>'}
        </div>
      `).join('')}
    </main>
  `;
}

function viewProgramDetail() {
  const p = getCurrentProgram();
  if (p.stub) { openProgramStub(); return ''; }
  const ph = state.programPhase || 0;

  const structureHtml = p.structure.map(s => `
    <div class="prog-struct-name">${escapeHtml(s.name)}</div>
    <div class="prog-struct-dur">${escapeHtml(s.dur)}</div>
    <div class="prog-struct-desc">${escapeHtml(s.desc)}</div>
  `).join('');

  const chipsHtml = PHASES.map((label, i) =>
    `<button type="button" class="prog-chip${i === ph ? ' on' : ''}" onclick="setProgramPhase(${i})">${label}</button>`
  ).join('');

  // Карусель фаз: все фазы рендерятся страницами бок о бок в горизонтальную
  // ленту со scroll-snap — свайп листает фазы с доводкой, чипы переключаются
  // синхронно с движением. Кнопка запуска — общая, ниже ленты
  const pagesHtml = PHASES.map((label, pi) => `
    <div class="prog-phase-page">
      ${p.workouts.map((w, wi) => `
        <div class="prog-workout">
          <div class="prog-workout-head">
            <div class="prog-workout-name">${escapeHtml(w.name)}</div>
            <div class="prog-workout-focus">${escapeHtml(w.focus)}</div>
            <div class="prog-hint">Удерживайте упражнение, чтобы посмотреть технику</div>
          </div>
          <div class="prog-ex-list">
            ${w.rows.map(r => `
              <div class="prog-ex-row" oncontextmenu="return false"
                ontouchstart="startProgExPreview(event, this, this.dataset.exname)" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
                onmousedown="startProgExPreview(event, this, this.dataset.exname)" onmouseup="endExPreview()" onmouseleave="endExPreview()"
                data-exname="${escapeHtml(r.name)}">
                <div class="prog-ex-main">
                  <div class="prog-ex-name">${escapeHtml(r.name)}</div>
                  ${r.alt ? `<div class="prog-ex-alt">${escapeHtml(r.alt)}</div>` : ''}
                </div>
                <div class="prog-ex-scheme">${escapeHtml(r.schemes[pi])}</div>
                <div class="prog-ex-rest">${escapeHtml(r.rest)}</div>
              </div>
            `).join('')}
          </div>
          <div class="prog-finisher">
            <div class="prog-finisher-label">Кардио завершение · ${PHASES[pi]}</div>
            <div class="prog-finisher-text">${escapeHtml(w.finishers[pi])}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `).join('');

  const principlesHtml = p.principles.map(pr => `
    <div class="prog-principle">
      <div class="prog-principle-lead">${escapeHtml(pr.lead)}</div>
      <div class="prog-principle-text">${escapeHtml(pr.text)}</div>
    </div>
  `).join('');

  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>${escapeHtml(p.title)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <div class="prog-hero">
        <div class="prog-badge">${escapeHtml(p.badge)}</div>
        <p class="prog-about">${escapeHtml(p.about)}</p>
      </div>

      <div class="prog-block">
        <div class="prog-block-title">Как устроена тренировка</div>
        <div class="prog-struct">${structureHtml}</div>
      </div>

      <div class="prog-phase-block">
        <div class="prog-block-title">Схемы по фазам</div>
        <div class="prog-phase-chips">${chipsHtml}</div>
      </div>

      <div class="prog-carousel" id="prog-carousel" onscroll="onProgCarouselScroll()">${pagesHtml}</div>

      <button type="button" class="prog-start-btn" onclick="openPlanScreen()">Начать программу тренировок</button>

      <div class="prog-block">
        <div class="prog-block-title">Ключевые принципы</div>
        ${principlesHtml}
      </div>
    </main>
  `;
}

function setProgramPhase(i) {
  haptic(8);
  state.programPhase = i;
  syncProgCarousel(true);
}

// Синхронизация карусели фаз: мгновенно при открытии экрана, плавно по тапу
// на чип. Положение страницы считается из прокрутки ленты
function syncProgCarousel(smooth) {
  const c = document.getElementById('prog-carousel');
  if (!c) return;
  const i = Math.max(0, Math.min(PHASES.length - 1, state.programPhase || 0));
  c.scrollTo({ left: c.clientWidth * i, behavior: smooth ? 'smooth' : 'auto' });
  document.querySelectorAll('.prog-chip').forEach((ch, k) => ch.classList.toggle('on', k === i));
}

// Свайп по ленте: активной становится фаза, чья страница прошла половину
// ширины вьюпорта — подсветка чипа перепрыгивает на середине движения
function onProgCarouselScroll() {
  const c = document.getElementById('prog-carousel');
  if (!c || !c.clientWidth) return;
  const i = Math.round(c.scrollLeft / c.clientWidth);
  if (i !== state.programPhase && i >= 0 && i < PHASES.length) {
    state.programPhase = i;
    haptic(8);
    document.querySelectorAll('.prog-chip').forEach((ch, k) => ch.classList.toggle('on', k === i));
  }
}

function openProgramDetail(i) {
  haptic(12);
  state.programIndex = i;
  state.programPhase = 0;
  const p = getCurrentProgram();
  if (p.stub) { openProgramStub(); return; }
  state.view = 'program_detail';
  render();
}

function backToProgramsList() {
  state.view = 'programs_list';
  state.programIndex = null;
  render();
}

function openProgramStub() {
  haptic(12);
  openModal(`
    <h2>${escapeHtml(getCurrentProgram().title)}</h2>
    <p class="muted">План тренировок пока в разработке — скоро здесь появятся упражнения, подходы и расписание.</p>
    <div class="modal-actions">
      <button type="button" class="primary" onclick="closeModal()">Закрыть</button>
    </div>
  `);
}

// Запуск программы: кнопка «Начать программу тренировок» всегда открывает
// Тренировку A фазы «Недели 1–4» — с теми упражнениями, подходами и повторами,
// что указаны в плане. Веса и повторы остаются пустыми — заполняются по ходу
// тренировки, как при «Повторе».
function startProgramWorkout(wIdx, phIdx, planWeek, planSlot) {
  const p = getCurrentProgram();
  if (!p || p.stub) return;
  const w = p.workouts[wIdx];
  if (!w) return;
  // Фаза передаётся кнопкой (0 — Недели 1–4)
  const ph = Number.isInteger(phIdx) ? phIdx : (state.programPhase || 0);
  haptic(20);
  const training = {
    id: uid(),
    createdAt: new Date().toISOString(),
    title: formatTitle(`${p.title} - ${w.name}`),
    date: localIsoDate(),
    bodyWeight: null,
    exercises: [
      ...w.rows.map(r => ({
        id: uid(),
        name: r.name,
        sets: Array.from({ length: r.sets[ph] }, () => ({ id: uid(), weight: null, reps: null }))
      })),
      // Кардио завершение — полноценное последнее упражнение тренировки
      ...(w.finisherExercise ? [{ id: uid(), name: w.finisherExercise, sets: [{ id: uid(), weight: null, reps: null }] }] : [])
    ]
  };
  // Правка 18: тренировка из плана запоминает своё место в программе —
  // по planRef слот недели считается пройденным и открывается следующий
  if (planWeek) training.planRef = { program: p.title, week: planWeek, slot: planSlot };
  state.trainings.push(training);
  persist();
  closeModal();
  state.currentTrainingId = training.id;
  state.view = 'training';
  render();
}

// ============ ВИДЖЕТ «МОИ АКТИВНЫЕ ПРОГРАММЫ» (правки 4-5) ============
// Карточка на главной под «Динамикой веса»: название активной программы
// и линия из 24 отрезков — по одному на слот плана, пройденные закрашены.
// Активной считается программа, из которой есть тренировки с planRef;
// при нескольких — та, где последняя тренировка. Тап открывает план.
function findProgramByTitle(title) {
  for (const g of Object.keys(PROGRAMS)) {
    const idx = (PROGRAMS[g] || []).findIndex(p => p.title === title);
    if (idx >= 0) return { gender: g, index: idx };
  }
  return null;
}

function getActiveProgramInfo() {
  let best = null;
  for (const t of state.trainings) {
    if (!t.planRef || !t.planRef.program) continue;
    const ts = t.createdAt || (t.date ? t.date + 'T00:00:00' : '');
    if (!best || ts > best.ts) best = { title: t.planRef.program, ts };
  }
  return best;
}

function renderActiveProgramsWidget() {
  const info = getActiveProgramInfo();
  if (!info) {
    return `<div class="active-programs-card" onclick="openPrograms()">
      <div class="apc-title">Мои активные программы</div>
      <div class="apc-empty">Нет активных программ</div>
    </div>`;
  }
  const done = planDoneCount(info.title);
  let track = '';
  for (let w = 1; w <= 12; w++) {
    for (const slot of ['A', 'B']) {
      track += `<span class="apc-seg${planSlotInfo(info.title, w, slot).done ? ' done' : ''}"></span>`;
    }
  }
  return `<div class="active-programs-card" onclick="openPlanFromWidget()">
    <div class="apc-title">Мои активные программы</div>
    <div class="apc-name">${escapeHtml(info.title)}</div>
    <div class="apc-track">${track}</div>
    <div class="apc-empty">Пройдено ${done} из 24</div>
  </div>`;
}

function openPlanFromWidget() {
  haptic(12);
  const info = getActiveProgramInfo();
  if (!info) { openPrograms(); return; }
  const found = findProgramByTitle(info.title);
  if (found) {
    state.programsGender = found.gender;
    state.programIndex = found.index;
    openPlanScreen(); // при входе сама раскроет активную неделю
  } else {
    openPrograms();
  }
}

function viewHome() {
  const weightDyn = getWeightDynamics();
  const heatmap = getHeatmap();

  // Правка 7: порядок в блоке — по дате создания записи, свежие сверху.
  // Отредактированная старая тренировка не перепрыгивает в начало (метка
  // createdAt проставляется один раз при создании); у записей без метки
  // (импорт JSON, старые версии кэша) — откат к дате тренировки
  const sorted = [...state.trainings].sort((a, b) => {
    const ta = a.createdAt || (a.date ? a.date + 'T00:00:00' : '');
    const tb = b.createdAt || (b.date ? b.date + 'T00:00:00' : '');
    return new Date(tb) - new Date(ta);
  });
  const recentHtml = renderTrainingList(sorted.slice(0, 3));

  return `
    <header class="header">
      <button class="icon-btn" onclick="openGymPass()" aria-label="Пропуск в спортзал" style="width:auto; padding:0 10px; font-size:15px; font-weight:600; color:var(--accent);">Пропуск</button>
      <h1>SKFit</h1>
      <div class="header-actions">
        <button class="icon-btn" onclick="showProgress()" aria-label="Прогресс">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V13M10 20V6M16 20V10M2 20h20"/></svg>
        </button>
        <button class="icon-btn" onclick="openSettings()" aria-label="Настройки">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7h5M14 7h7M3 17h9M18 17h3"/><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>
        </button>
      </div>
    </header>
    <main class="content">
      
      <!-- ДАШБОРД -->
      <div class="stats-grid">
        <div class="stat-card stat-card-count" onclick="openAllTrainings()">
          <div class="stat-value">${state.trainings.length}</div>
          <div class="stat-label">Тренировок</div>
        </div>
        <div class="stat-card programs-card" onclick="openPrograms()">
          <div class="programs-title">Готовые программы тренировок</div>
          <div class="programs-hint">Выбрать ›</div>
        </div>

        <!-- Динамика веса -->
        <div class="stat-card stat-card-full weight-card">
          <div class="stat-label weight-label">Динамика веса</div>
          <div class="weight-history">${weightDyn.historyHtml}${weightDyn.diffHtml !== '—' ? `<span class="weight-diff">${weightDyn.diffHtml}</span>` : ''}</div>
        </div>
      </div>

      ${renderActiveProgramsWidget()}

      <!-- КАЛЕНДАРЬ -->
      ${heatmap}

      <!-- ПОСЛЕДНИЕ ТРЕНИРОВКИ -->
      <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:8px;">
         <h2 class="section-title" style="margin:0;">Последние тренировки</h2>
         <span style="color:var(--accent); font-size:14px; cursor:pointer;" onclick="openAllTrainings()">Все ></span>
      </div>
      ${sorted.length === 0 ? '<p class="muted">Нет тренировок</p>' : recentHtml}

    </main>
    <button class="fab" onclick="openAddTraining()">+</button>
  `;
}

function viewAllTrainings() {
  const sorted = [...state.trainings].sort((a, b) => new Date(b.date) - new Date(a.date));
  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>Все тренировки</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      ${sorted.length === 0 ? '<p class="muted">Нет тренировок</p>' : renderTrainingList(sorted)}
    </main>
  `;
}

function viewTraining() {
  const t = getCurrentTraining();
  if (!t) { state.view = 'home'; return viewHome(); }
  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>${escapeHtml(t.title)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <div class="info-card">
        <div class="info-row">
          <span>Дата</span>
          <input type="date" value="${t.date}" onchange="updateTrainingDate('${t.id}', this.value)">
        </div>
        <div class="info-row">
          <span>Вес тела</span>
          <input type="number" step="0.1" inputmode="decimal" value="${t.bodyWeight || ''}" placeholder="кг" onchange="updateTrainingWeight('${t.id}', this.value)">
        </div>
        <div class="info-row">
          <span>Название</span>
          <input type="text" value="${escapeHtml(t.title)}" onchange="updateTrainingTitle('${t.id}', this.value)">
        </div>
      </div>
      <h2 class="section-title">Упражнения</h2>
      ${t.exercises.length === 0 ? '<p class="muted">Нет упражнений. Добавь первое!</p>' : t.exercises.map(e => `
        <div class="swipe-container" data-exercise-id="${e.id}">
          <button class="delete-action" onclick="event.stopPropagation(); deleteExercise('${e.id}', this.closest('.swipe-container'))">Удалить</button>
          <div class="swipe-content list-item" data-exname="${escapeHtml(e.name)}" oncontextmenu="return false"
            ontouchstart="startTrainingExPreview(event, this)" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
            onmousedown="startTrainingExPreview(event, this)" onmouseup="endExPreview()" onmouseleave="endExPreview()"
            onclick="handleListItemClick(event, 'openExercise', '${e.id}')">
            <div class="list-item-main">
              <div class="list-item-title">${escapeHtml(e.name)}</div>
              <div class="list-item-sub">${e.sets.length ? summarySets(e.sets) : 'нет подходов'}</div>
            </div>
            <div class="chevron">›</div>
          </div>
        </div>
      `).join('')}
      <button class="secondary" onclick="openAddExercise()">+ Добавить упражнение</button>
    </main>
  `;
}

function viewExercise() {
  const t = getCurrentTraining();
  const e = getCurrentExercise();
  if (!t || !e) { state.view = 'home'; return viewHome(); }
  const prev = getPreviousSetsForExercise(e.name, t.id);
  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>${escapeHtml(e.name)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      ${prev && (prev.date !== t.date || prev.trainingId !== t.id) ? `
        <div class="info-card">
          <div class="info-row"><span>Прошлый раз · ${formatDate(prev.date)}</span></div>
          <div class="info-row" style="font-size:13px;color:var(--fg-2)">${prev.sets.map(setText).join(' · ')}</div>
        </div>
      ` : ''}
      <h2 class="section-title">Подходы</h2>
      ${e.sets.length === 0 ? '<p class="muted">Нет подходов</p>' : e.sets.map((s, i) => `
        <div class="swipe-container" data-set-id="${s.id}">
          <button class="delete-action" onclick="event.stopPropagation(); deleteSet('${s.id}', this.closest('.swipe-container'))">Удалить</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'editSet', '${s.id}')">
            <div class="set-index">${i + 1}</div>
            <div class="list-item-main">
              <div class="list-item-title">${setText(s)}</div>
              ${s.notes ? `<div class="list-item-sub">${escapeHtml(s.notes)}</div>` : ''}
            </div>
          </div>
        </div>${timerSlotAfterSet(s.id)}
      `).join('')}${timerSlotAtBottom(e)}
      <button class="secondary" onclick="openAddSet()">Добавить подход</button>
      <!-- Правка 23: облачко «Как делать упражнение» — тап открывает то же превью техники, что и долгий тап в списках -->
      <button class="ex-howto-btn" data-exname="${escapeHtml(e.name)}" onclick="showExPreview(this.dataset.exname, true)">Как делать упражнение</button>
    </main>
  `;
}

// Карточка отдыха встаёт сразу после сохранённого подхода (якорь таймера).
// Якорь удалён или стоит последним — карточка в нижнем слоте,
// перед «Добавить подход»
function timerSlotAfterSet(setId) {
  const anchor = state.timer && state.timer.anchorSetId;
  return anchor === setId ? '<div id="rest-timer-slot"></div>' : '';
}
function timerSlotAtBottom(e) {
  const anchor = state.timer && state.timer.anchorSetId;
  const pos = anchor ? e.sets.findIndex(s => s.id === anchor) : -1;
  return (pos < 0 || pos >= e.sets.length - 1) ? '<div id="rest-timer-slot"></div>' : '';
}

function viewProgress() {
  const names = allExerciseNames();
  if (names.length === 0) {
    return `
      <header class="header">
        <button class="icon-btn" onclick="goBack()">‹</button>
        <h1>Прогресс</h1>
        <div style="width:40px"></div>
      </header>
      <main class="content"><p class="muted">Нет данных</p></main>
    `;
  }
  const selected = state.progressExercise && names.includes(state.progressExercise)
    ? state.progressExercise : names[0];
  const points = progressPoints(selected);
  const sortedHistory = [...points].reverse();
  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>Прогресс</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <select class="select" onchange="state.progressExercise = this.value; render();">
        ${names.map(n => `<option ${n === selected ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
      </select>
      ${points.length < 2 ? '<p class="muted">Недостаточно данных для графика</p>' : renderChart(points)}
      <h2 class="section-title">История (макс. вес)</h2>
      ${sortedHistory.map(p => `
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title">${p.maxWeight} кг</div>
            <div class="list-item-sub">${formatDate(p.date)}</div>
          </div>
        </div>
      `).join('')}
    </main>
  `;
}

function progressPoints(name) {
  const pts = [];
  for (const t of state.trainings) {
    const ex = t.exercises.find(e => e.name === name);
    if (!ex) continue;
    const weights = ex.sets.map(s => s.weight || 0).filter(w => w > 0);
    if (!weights.length) continue;
    pts.push({ date: t.date, maxWeight: Math.max(...weights) });
  }
  return pts.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function renderChart(points) {
  const W = 320, H = 180, pad = 34;
  const xs = points.map(p => new Date(p.date + 'T12:00:00').getTime());
  const ys = points.map(p => p.maxWeight);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const px = x => pad + ((x - minX) / rangeX) * (W - 2 * pad);
  const py = y => H - pad - ((y - minY) / rangeY) * (H - 2 * pad);
  const d = points.map((p, i) => {
    const x = px(new Date(p.date + 'T12:00:00').getTime());
    const y = py(p.maxWeight);
    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
  }).join(' ');
  const dots = points.map(p =>
    `<circle cx="${px(new Date(p.date + 'T12:00:00').getTime())}" cy="${py(p.maxWeight)}" r="3.5" fill="#0a84ff"/>`
  ).join('');
  return `
    <svg viewBox="0 0 ${W} ${H}" class="chart">
      <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="#444"/>
      <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${H - pad}" stroke="#444"/>
      <path d="${d}" stroke="#0a84ff" stroke-width="2" fill="none"/>
      ${dots}
      <text x="${pad}" y="${pad - 8}" fill="#aaa" font-size="10">${maxY} кг</text>
      <text x="${pad}" y="${H - pad + 14}" fill="#aaa" font-size="10">${minY} кг</text>
    </svg>
  `;
}

// ============ NAV ============
// ============ ИСТОРИЯ ПЕРЕХОДОВ (правка 3) ============
// Каждый переход запоминает снимок экрана, с которого ушли. Свайп с края
// снимает верхнюю запись и возвращает ровно на предыдущий экран — с той же
// раскрытой неделей плана, выбранным разделом программ и позицией прокрутки.
let navHistory = [];
function navSnapshot() {
  return {
    view: state.view,
    currentTrainingId: state.currentTrainingId,
    currentExerciseId: state.currentExerciseId,
    programIndex: state.programIndex,
    programsGender: state.programsGender,
    planOpenWeek: state.planOpenWeek,
    programPhase: state.programPhase,
    scrollY: window.scrollY
  };
}
function pushNav() {
  try {
    navHistory.push(navSnapshot());
    if (navHistory.length > 60) navHistory.shift();
  } catch (e) {}
}
// Кнопки «‹» и свайп с края ходят по одному стеку: поп-снимок — ровно тот
// экран, с которого был переход. Стек пуст — возврат на главную
function goBack() {
  const snap = navHistory.pop();
  if (!snap) { goHome(); return; }
  state.view = snap.view;
  state.currentTrainingId = snap.currentTrainingId;
  state.currentExerciseId = snap.currentExerciseId;
  state.programIndex = snap.programIndex;
  state.programsGender = snap.programsGender;
  state.planOpenWeek = snap.planOpenWeek;
  state.programPhase = snap.programPhase;
  render();
  requestAnimationFrame(() => window.scrollTo(0, snap.scrollY || 0));
}

function goHome() {
  state.view = 'home'; state.currentTrainingId = null; state.currentExerciseId = null; render();
}
function openAllTrainings() {
  state.view = 'all'; render();
}
function openPrograms() { state.view = 'programs'; render(); }
function openProgramsList(gender) {
  haptic(12);
  state.programsGender = gender;
  state.view = 'programs_list';
  render();
}
function backToPrograms() { state.view = 'programs'; render(); }
function openTraining(id) {
  state.currentTrainingId = id; state.view = 'training'; render();
}
function openExercise(id) {
  state.currentExerciseId = id; state.view = 'exercise'; render();
}
function backToTraining() {
  state.view = 'training'; state.currentExerciseId = null; render();
}
function backToHomeOrAll() {
  state.currentTrainingId = null; state.currentExerciseId = null;
  state.view = 'home';
  render();
}
function showProgress() {
  state.view = 'progress'; render();
}

// ============ GESTURES (СВАЙПЫ) ============
let touchStartX = 0;
let touchStartY = 0;
let activeSwipeElement = null;
let isEdgeSwipe = false;
let isCalendarSwipe = false;
let suppressClickUntil = 0;
let calDrag = null; // активный драг месяца пальцем

// Смещения панелей считаются в пикселях от измеренной ширины вьюпорта.
// Раньше соседние панели позиционировались через calc(-100% + x): проценты
// и пиксели округляются независимо, на долях пикселя панели расходятся —
// при медленном драге это выглядит как дрожь и «разъезжание» панелей
function setCalPanels(x) {
  const cur = document.querySelector('.cal-current');
  const prev = document.querySelector('.cal-prev');
  const next = document.querySelector('.cal-next');
  const w = (cur && cur.parentElement.clientWidth) || 300;
  if (cur) cur.style.transform = `translateX(${x}px)`;
  if (prev) prev.style.transform = `translateX(${x - w}px)`;
  if (next) next.style.transform = `translateX(${x + w}px)`;
}

// Отпускание пальца: дотягиваем до соседнего месяца или откатываем
function endCalDrag() {
  const d = calDrag; calDrag = null;
  if (!d) return;
  const vp = document.getElementById('cal-viewport');
  if (vp) vp.classList.remove('cal-dragging');
  if (!d.engaged) return;
  suppressClickUntil = Date.now() + 400; // тап сразу после драга не открывает день
  const w = d.w || 300;
  let delta = 0;
  // Коммит: протянул дальше трети ширины ИЛИ сделал короткий резкий флик
  if (Math.abs(d.dx) > w * 0.3 || (Math.abs(d.dx) > 30 && Math.abs(d.v) > 0.5)) {
    delta = d.dx < 0 ? 1 : -1;
  }
  calFlip(d.dx, delta);
}

function calFlip(x, delta) {
  const cur = document.querySelector('.cal-current');
  if (!cur) {
    if (delta) { const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta); state.calendarDate = dd; }
    return;
  }
  const w = cur.parentElement.clientWidth || 300;
  const tr = 'transform .3s cubic-bezier(0.32, 0.72, 0, 1)';
  const prev = document.querySelector('.cal-prev');
  const next = document.querySelector('.cal-next');
  [cur, prev, next].forEach(p => { if (p) p.style.transition = tr; });
  if (delta === 0) { setCalPanels(0); return; } // откат на место — без блокировки драга
  calAnimating = true; // до конца анимации новые драги не берём
  const incoming = delta === 1 ? next : prev;
  const other = delta === 1 ? prev : next;
  cur.style.transform = `translateX(${delta === 1 ? -w : w}px)`;
  if (incoming) incoming.style.transform = 'translateX(0)';
  if (other) other.style.transform = delta === 1 ? 'translateX(-100%)' : 'translateX(100%)';
  setTimeout(() => {
    if (delta !== 0) {
      const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta);
      state.calendarDate = dd;
    }
    const card = document.getElementById('calendar-card');
    if (card) card.outerHTML = getHeatmap(); // чистая пересборка, прокрутка не сбрасывается
    calAnimating = false;
  }, 320);
}

function initGestures() {
  let dragStarted = false, dragBase = 0, canRepeat = false;
  document.addEventListener('touchstart', e => {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    
    isCalendarSwipe = !!e.target.closest('#calendar-card');
    // Во время анимации пролистывания новый драг не берём: на панелях
    // активны inline-переходы, драг с ними дёргается
    if (isCalendarSwipe && !activeSwipeElement && !calAnimating) {
      calDrag = { sx: touch.clientX, sy: touch.clientY, engaged: false, dx: 0, w: 0, lastDx: 0, lastT: performance.now(), v: 0, raf: 0 };
    } else {
      calDrag = null;
    }
    isEdgeSwipe = touch.clientX < 30;

    // Сброс драг-классов направления с прошлых перетаскиваний
    document.querySelectorAll('.swipe-container.drag-rep, .swipe-container.drag-del').forEach(c => {
      c.classList.remove('drag-rep'); c.classList.remove('drag-del');
    });

    activeSwipeElement = e.target.closest('.swipe-content');
    if (activeSwipeElement) {
      document.querySelectorAll('.swipe-content.swiped, .swipe-content.swiped-rep').forEach(el => {
        if (el !== activeSwipeElement) { el.classList.remove('swiped'); el.classList.remove('swiped-rep'); }
      });
      dragBase = activeSwipeElement.classList.contains('swiped') ? -80
               : activeSwipeElement.classList.contains('swiped-rep') ? 80 : 0;
      // Повторить есть только у строк тренировок: у упражнений и подходов
      // движение вправо остаётся с сопротивлением
      const cont = activeSwipeElement.closest('.swipe-container');
      canRepeat = !!(cont && cont.querySelector('.repeat-action'));
    }
  }, { passive: true });

  document.addEventListener('touchmove', e => {
    if (calDrag) {
      const touch = e.touches[0];
      const dx = touch.clientX - calDrag.sx;
      const dy = touch.clientY - calDrag.sy;
      // Включаем драг только при явном горизонтальном жесте —
      // вертикальный скролл по календарю остаётся скроллом страницы
      // e.cancelable=false значит: браузер уже забрал жест под вертикальный
      // скролл. Такой жест драгом не становимся — иначе страница едет
      // вверх-вниз одновременно со слайдом панелей (ощущение дрожи)
      if (!calDrag.engaged && e.cancelable && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        calDrag.engaged = true;
        const vp = document.getElementById('cal-viewport');
        if (vp) {
          calDrag.w = vp.clientWidth;
          vp.classList.add('cal-dragging');
          // гасим inline-переходы, оставшиеся от предыдущего пролистывания:
          // они сильнее класса .cal-dragging и заставляли панели догонять
          // палец с пружинным запаздыванием
          vp.querySelectorAll('.cal-panel').forEach(p => { p.style.transition = 'none'; });
        }
      }
      if (calDrag.engaged) {
        e.preventDefault();
        const w = calDrag.w || 300;
        let x = dx;
        if (x > w) x = w;
        if (x < -w) x = -w;
        calDrag.dx = x;
        const t = performance.now();
        if (t > calDrag.lastT) {
          calDrag.v = (x - calDrag.lastDx) / (t - calDrag.lastT); // скорость для флика
          calDrag.lastDx = x; calDrag.lastT = t;
        }
        // одна перерисовка на кадр: пачка touchmove за кадр не должна
        // перезаписывать стили несколько раз — на слабых устройствах это рывки
        if (!calDrag.raf) {
          calDrag.raf = requestAnimationFrame(() => {
            calDrag.raf = 0;
            if (calDrag) setCalPanels(calDrag.dx);
          });
        }
        return;
      }
      return;
    }
    if (!activeSwipeElement) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (!dragStarted) {
      // берём строку в перетаскивание только при явном горизонтальном жесте
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        dragStarted = true;
        activeSwipeElement.classList.add('dragging');
      }
    }
    if (dragStarted) {
      e.preventDefault();
      let x = dragBase + dx;
      if (x > 0) x = canRepeat ? (x > 80 ? 80 + (x - 80) * 0.3 : x) : x * 0.3; // вправо открывает «Повторить», иначе сопротивление
      if (x < -80) x = -80 + (x + 80) * 0.3;       // сопротивление дальше полного открытия
      activeSwipeElement.style.transform = `translateX(${x}px)`;
      // направление драга в реальном времени: заливка следует за пальцем
      const c = activeSwipeElement.closest('.swipe-container');
      if (c) {
        const wasRep = c.classList.contains('drag-rep');
        const wasDel = c.classList.contains('drag-del');
        c.classList.toggle('drag-rep', canRepeat && x > 40);
        c.classList.toggle('drag-del', x < -40);
        // короткий тик в момент, когда строка «встала» на зону действия
        if (!wasDel && x < -40) haptic(8);
        if (!wasRep && canRepeat && x > 40) haptic(8);
      }
    }
  }, { passive: false });

  document.addEventListener('touchend', e => {
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = Math.abs(touch.clientY - touchStartY);

    if (calDrag) {
      endCalDrag();
      isCalendarSwipe = false;
      return;
    }

    // Карусель фаз: со второй и третьей страницы горизонтальный жест с края
    // принадлежит ленте (листает фазу назад), возврат — только с первой фазы
    let progAtFirstPhase = true;
    if (state.view === 'program_detail') {
      const pc = document.getElementById('prog-carousel');
      if (pc && pc.scrollLeft > pc.clientWidth * 0.3) progAtFirstPhase = false;
    }
    if (isEdgeSwipe && deltaX > 60 && deltaY < 60 && progAtFirstPhase) {
      handleSwipeBack();
    }

    if (dragStarted && activeSwipeElement) {
      const el = activeSwipeElement;
      el.classList.remove('dragging');
      el.style.transform = '';
      // до подтверждения строка возвращается в закрытый вид: окно диалога
      // не должно висеть над строкой, «залитой» цветом действия
      const cont0 = el.closest('.swipe-container');
      if (cont0) { cont0.classList.remove('drag-rep'); cont0.classList.remove('drag-del'); }
      const totalX = dragBase + deltaX;
      suppressClickUntil = Date.now() + 400; // тап после перетаскивания не открывает строку
      const cont = el.closest('.swipe-container');
      const tid = cont ? cont.getAttribute('data-training-id') : null;
      // Дожатие дальше полного открытия (зона сопротивления) — действие
      // срабатывает само по отпусканию пальца, как в нативных списках iOS.
      // Вправо — «Повторить» сразу; влево — «Удалить» с подтверждением
      const eid = cont ? cont.getAttribute('data-exercise-id') : null;
      const sid = cont ? cont.getAttribute('data-set-id') : null;
      // вправо — «Повторить» только у тренировок; у упражнений и подходов
      // правый жест всегда возвращает строку на место
      if (tid && totalX > 110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); repeatTraining(tid, cont);
      } else if (tid && totalX < -110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); deleteTraining(tid, cont);
      } else if (eid && totalX < -110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); deleteExercise(eid, cont);
      } else if (sid && totalX < -110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); deleteSet(sid, cont);
      } else if (totalX < -40) { if (!el.classList.contains('swiped')) haptic(8); el.classList.add('swiped'); el.classList.remove('swiped-rep'); }
      else if (canRepeat && totalX > 40) { if (!el.classList.contains('swiped-rep')) haptic(8); el.classList.add('swiped-rep'); el.classList.remove('swiped'); }
      else { el.classList.remove('swiped'); el.classList.remove('swiped-rep'); }
    } else if (activeSwipeElement && deltaY < 60) {
      // быстрый флик без перетаскивания — прежнее пороговое поведение
      const total = dragBase + deltaX;
      if (total < -40) { if (!activeSwipeElement.classList.contains('swiped')) haptic(8); activeSwipeElement.classList.add('swiped'); activeSwipeElement.classList.remove('swiped-rep'); }
      else if (canRepeat && total > 40) { if (!activeSwipeElement.classList.contains('swiped-rep')) haptic(8); activeSwipeElement.classList.add('swiped-rep'); activeSwipeElement.classList.remove('swiped'); }
      else if (Math.abs(deltaX) > 40) { activeSwipeElement.classList.remove('swiped'); activeSwipeElement.classList.remove('swiped-rep'); }
    }

    isEdgeSwipe = false;
    activeSwipeElement = null;
    dragStarted = false;
  }, { passive: true });

  document.addEventListener('touchcancel', () => {
    if (activeSwipeElement) {
      activeSwipeElement.classList.remove('dragging');
      activeSwipeElement.style.transform = '';
      const c = activeSwipeElement.closest('.swipe-container');
      if (c) { c.classList.remove('drag-rep'); c.classList.remove('drag-del'); }
    }
    if (calDrag) endCalDrag();
  });
}

function handleSwipeBack() {
  // свайп с края сначала закрывает пропуск/сканер, потом модалки, потом экраны
  if (document.getElementById('gym-pass-scan-overlay') || document.getElementById('gym-pass-overlay')) {
    closeGymPassViews();
    return;
  }
  if (exPreviewOpen) { closeExPreview(); return; }
  if (state.modal) {
    closeModal();
  } else if (state.view !== 'home') {
    goBack(); // возврат ровно туда, откуда пришли
  }
}

function handleListItemClick(ev, action, id) {
  if (Date.now() < suppressClickUntil) return;
  const content = ev.currentTarget;
  if (content.classList.contains('swiped') || content.classList.contains('swiped-rep')) {
    content.classList.remove('swiped');
    content.classList.remove('swiped-rep');
    return;
  }
  if (action === 'openTraining') openTraining(id);
  else if (action === 'openExercise') openExercise(id);
  else if (action === 'editSet') editSet(id);
}

// ============ WORKOUT PREVIEW (ИЗ КАЛЕНДАРЯ) ============
function openWorkoutPreview(id) {
  if (Date.now() < suppressClickUntil) return; // тап сразу после драга месяца — не клик по дню
  const t = state.trainings.find(x => x.id === id);
  if (!t) return;
  
  const exercisesList = t.exercises.map(e => `<li>${escapeHtml(e.name)} (${e.sets.length} подх.)</li>`).join('');

  const content = `
    <div onclick="closeModal(); openTraining('${t.id}');" style="cursor:pointer;">
      <h2>${escapeHtml(t.title)}</h2>
      <p class="muted">${formatDate(t.date)} ${t.bodyWeight ? `· Вес: ${t.bodyWeight} кг` : ''}</p>
      <div class="info-card" style="margin-top:16px;">
        <div class="info-row" style="display:block;">
          <ul style="margin:0; padding-left:20px; color:var(--fg);">
            ${exercisesList || '<li>Нет упражнений</li>'}
          </ul>
        </div>
      </div>
      <p style="text-align:center; color:var(--accent); margin-top:24px; font-weight:600;">Нажмите, чтобы открыть полностью ›</p>
    </div>
  `;
  openModal(content);
}

// ============ MODAL ============
function renderModal() {
  let el = $('#modal-root');
  if (!el) { el = document.createElement('div'); el.id = 'modal-root'; document.body.appendChild(el); }
  if (!state.modal) {
    // Закрытие: шторка уезжает вниз по CSS-переходу (0.45s), DOM чистим после анимации
    if (el.classList.contains('open')) {
      el.classList.remove('open');
      clearTimeout(el._closeTimer);
      el._closeTimer = setTimeout(() => { el.innerHTML = ''; }, 470);
    } else {
      el.innerHTML = '';
    }
    el._current = null;
    return;
  }
  clearTimeout(el._closeTimer); // открытие поверх закрывающегося — отменяем очистку
  // Уже открыто: то же содержимое не трогаем — перерисовка (syncFromCloud при
  // возврате из фона) стирала бы набранный ввод и фокус в открытой модалке
  if (el.classList.contains('open')) { if (el._current === state.modal) return; }
  el._current = state.modal;
  // Уже открыто — не перестраиваем: перерисовка (например, syncFromCloud при
  // возврате из фона) стирала бы набранный ввод и фокус в открытой модалке
  if (el.classList.contains('open')) return;
  el.innerHTML = `<div class="modal-backdrop" onclick="closeModal()"></div><div class="modal-sheet">${state.modal}</div>`;
  // Принудительный reflow: заставляем браузер отрисовать стартовое состояние
  // (шторка за экраном, фон прозрачный), иначе переход с классом .open
  // не сработает и окно появится мгновенно
  void el.offsetHeight;
  el.classList.add('open');
}
function openModal(content) { state.modal = content; renderModal(); }
function closeModal() { state.modal = null; renderModal(); }

// Название из выбранных групп: канонический порядок из MUSCLE_GROUPS,
// соединение через " - " — тот же формат, по которому парсится выбор упражнений.
// Чип «Другое» — особый режим, название тренировки — просто «Другое»
function titleFromGroups(names) {
  const sel = names.map(s => String(s).trim());
  if (sel.includes(OTHER_CHIP)) return OTHER_CHIP;
  const set = new Set(sel);
  return MUSCLE_GROUPS.filter(g => set.has(g)).join(' - ');
}

function getSelectedChips() {
  return [...document.querySelectorAll('#muscle-chips .muscle-chip.selected')].map(b => b.textContent.trim());
}

function openAddTraining() {
  const today = localIsoDate();
  const chips = MUSCLE_GROUPS.filter(g => g !== 'Кардио').map(g =>
    `<button type="button" class="muscle-chip" onclick="toggleMuscleChip(this)">${escapeHtml(g)}</button>`
  ).join('') +
    `<button type="button" class="muscle-chip chip-wide" onclick="toggleMuscleChip(this)">${escapeHtml(OTHER_CHIP)}</button>`;
  openModal(`
    <h2 id="modal-title-live">Новая тренировка</h2>
    <form onsubmit="handleAddTraining(event)">
      <label>Группы мышц</label>
      <div class="muscle-chips" id="muscle-chips">${chips}</div>
      <div class="meta-fields">
        <div class="meta-field">
          <label>Дата</label>
          <input name="date" type="date" value="${today}" required>
        </div>
        <div class="meta-field">
          <label>Вес (кг)</label>
          <input name="bodyWeight" type="number" step="0.1" inputmode="decimal" placeholder="кг">
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Создать</button>
      </div>
    </form>
  `);
}

// «Другое» взаимоисключается с группами: выбор групп снимает его,
// выбор «Другое» снимает все группы
function toggleMuscleChip(btn) {
  const name = btn.textContent.trim();
  const all = [...document.querySelectorAll('#muscle-chips .muscle-chip')];
  if (name === OTHER_CHIP) {
    const wasSelected = btn.classList.contains('selected');
    all.forEach(b => b.classList.remove('selected'));
    if (!wasSelected) btn.classList.add('selected');
  } else {
    btn.classList.toggle('selected');
    all.forEach(b => { if (b.textContent.trim() === OTHER_CHIP) b.classList.remove('selected'); });
  }
  updateTrainingTitlePreview();
}

// Живой предпросмотр названия: видно, что запишется в тренировку, ещё до «Создать»
function updateTrainingTitlePreview() {
  // Живое название — прямо в заголовке модалки: пока ничего не выбрано,
  // там «Новая тренировка», при выборе групп — собираемое название
  const h = document.getElementById('modal-title-live');
  if (!h) return;
  const title = titleFromGroups(getSelectedChips());
  h.textContent = title || 'Новая тренировка';
}

function handleAddTraining(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const title = titleFromGroups(getSelectedChips());
  if (!title) { alert('Выбери хотя бы одну группу мышц'); return; }

  const newTraining = {
    id: uid(), createdAt: new Date().toISOString(), title: title, date: fd.get('date'),
    bodyWeight: parseFloat(fd.get('bodyWeight')) || null, exercises: []
  };

  state.trainings.push(newTraining);
  persist(); closeModal();

  state.currentTrainingId = newTraining.id;
  state.view = 'training'; render();
  setTimeout(() => openAddExercise(), 300);
}

function deleteTraining(id, el) {
  closeSwipeRow(el); // плашка сразу отъезжает, диалог не держит её открытой
  showConfirm('Удалить тренировку?', { danger: true }).then(ok => {
    if (!ok) return;
    haptic(20);
    animateRemove(el, () => {
      if (!state.tombstones) state.tombstones = [];
      addTombstone(id);
      state.trainings = state.trainings.filter(t => t.id !== id);
      persist();
      if (state.trainings.length === 0 || state.currentTrainingId === id) goHome();
      else render();
    });
  });
}
// Повтор тренировки: копия с тем же названием и тем же набором упражнений
// (в том же порядке), но подходы пустые — заполняются заново. Дата — сегодня
function repeatTraining(id, el) {
  closeSwipeRow(el);
  showConfirm('Повторить тренировку?').then(ok => {
    if (!ok) return;
    haptic(15);
    const srcTraining = state.trainings.find(t => t.id === id);
  if (!srcTraining) return;
  const copy = {
    id: uid(),
    createdAt: new Date().toISOString(),
    title: srcTraining.title,
    date: localIsoDate(),
    bodyWeight: null,
    exercises: srcTraining.exercises.map(e => ({ id: uid(), name: e.name, sets: [] }))
  };
  state.trainings.push(copy);
  persist();
    state.currentTrainingId = copy.id;
    state.view = 'training';
    render();
  });
}
function updateTrainingDate(id, v) {
  const t = state.trainings.find(t => t.id === id);
  if (!t) return;
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) { t.date = v; persist(); render(); }
  else render(); // пустое/кривое значение — возвращаем прежнюю дату в поле
}
function updateTrainingWeight(id, v) { const t = state.trainings.find(t => t.id === id); if (t) { t.bodyWeight = parseFloat(v) || null; persist(); render(); } }
function updateTrainingTitle(id, v) {
  const t = state.trainings.find(x => x.id === id);
  const formatted = formatTitle(v);
  if (t && formatted) { t.title = formatted; persist(); render(); }
}

// Свои упражнения, добавленные вручную в тренировках. Известными считаются
// упражнения из групп словаря плюс универсальные (Кардио).
// В режиме «Другое» известным считается всё, что встречалось в любых тренировках
function getCustomExercisesForTitle(title) {
  const t = formatTitle(title);
  const isOther = t === OTHER_CHIP;
  const parts = isOther ? [...MUSCLE_GROUPS] : t.split(' - ');
  const known = new Set();
  for (const part of parts) {
    const list = exercisesByGroup[part.trim()];
    if (list) for (const n of list) known.add(n);
  }
  for (const list of Object.values(universalExercises)) {
    for (const n of list) known.add(n);
  }
  const current = new Set(getCurrentTraining().exercises.map(e => e.name));
  const custom = new Set();
  const source = isOther ? state.trainings : state.trainings.filter(tr => formatTitle(tr.title) === t);
  for (const tr of source) {
    for (const ex of tr.exercises) {
      if (!known.has(ex.name) && !current.has(ex.name)) custom.add(ex.name);
    }
  }
  return [...custom].sort();
}

// Список имён упражнений текущего окна добавления —
// строки-кнопки обращаются к нему по индексу, чтобы не подставлять
// названия прямо в атрибуты onclick
let exPickerNames = [];
// Аккордеон категорий в мультигрупповых тренировках:
// открыта не более чем одна секция за раз
function toggleExAccordion(header) {
  if (exPreviewOpen) return; // долгий тап по строке не должен сворачивать секцию
  const acc = header.closest('.ex-acc');
  if (!acc) return;
  const body = acc.querySelector('.ex-acc-body');
  const wasOpen = acc.classList.contains('open');
  // Сворачиваем прочие открытые секции — в каждый момент открыта одна
  const picker = header.closest('.ex-picker');
  if (picker) {
    picker.querySelectorAll('.ex-acc.open').forEach(other => {
      if (other === acc) return;
      other.classList.remove('open');
      const ob = other.querySelector('.ex-acc-body');
      if (ob) ob.style.maxHeight = '0px';
    });
  }
  if (wasOpen) {
    acc.classList.remove('open');
    body.style.maxHeight = '0px';
  } else {
    acc.classList.add('open');
    body.style.maxHeight = body.scrollHeight + 'px';
    // Доскролл к открытой секции после завершения анимации
    setTimeout(() => acc.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 330);
  }
}

function buildExGroupRows(label, names, currentExNames) {
  const available = names.filter(n => !currentExNames.includes(n));
  if (!available.length) return '';
  let html = `<div class="ex-group-title">${escapeHtml(label)}</div>`;
  for (const n of available) {
    const idx = exPickerNames.push(n) - 1;
    const hint = exerciseMedia[n] ? '<span class="ex-option-hint">ⓘ</span>' : '';
    html += `<div class="ex-option" oncontextmenu="return false"
      ontouchstart="startExPreview(event, this, ${idx})" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
      onmousedown="startExPreview(event, this, ${idx})" onmouseup="endExPreview()" onmouseleave="endExPreview()"
      onclick="exOptionClick(${idx})"><span>${escapeHtml(n)}</span>${hint}</div>`;
  }
  return html;
}

function openAddExercise() {
  const t = getCurrentTraining();
  const currentExNames = t.exercises.map(e => e.name);
  exPickerNames = [];
  exPreviewOpen = false;
  let recommendedRowsHTML = '';

  const customExercises = getCustomExercisesForTitle(t.title);

  // В режиме «Другое» показываются секции всех групп — известные упражнения целиком
  const titleGroups = t.title === OTHER_CHIP ? [...MUSCLE_GROUPS] : t.title.split(' - ');
  // Две и более групп — категории показываются свёрнутыми (аккордеон):
  // тап по категории раскрывает её, остальные остаются свёрнутыми
  const isMulti = titleGroups.length > 1;
  // Все секции рендерятся аккордеоном. В одиночной группе первая непустая
  // секция сразу раскрыта (класс open) — та же панель, просто развёрнутая
  // Секции пикера: сначала группы из названия в каноническом порядке
  // MUSCLE_GROUPS, затем Кардио — всегда в конце списка, после неё — «Свои».
  // Кардио живёт в universalExercises, поэтому из цикла групп она исключена
  // и добавляется один раз перед «Своими».
  const sectionDefs = [];
  const isOther = t.title === OTHER_CHIP;
  for (const raw of MUSCLE_GROUPS) {
    const g = raw.trim();
    const inTitle = titleGroups.some(x => x.trim() === g);
    if (!inTitle && !isOther) continue;
    if (exercisesByGroup[g]) sectionDefs.push([g, exercisesByGroup[g]]);
  }
  for (const [g, exercises] of Object.entries(universalExercises)) {
    sectionDefs.push([g, exercises]);
  }
  if (customExercises.length) sectionDefs.push(['Свои', customExercises]);
  let firstAvailableLabel = '';
  for (const [label, names] of sectionDefs) {
    if (names.some(n => !currentExNames.includes(n))) { firstAvailableLabel = label; break; }
  }
  for (const [label, names] of sectionDefs) {
    recommendedRowsHTML += buildExAccordion(label, names, currentExNames, !isMulti && label === firstAvailableLabel);
  }

  const allNames = allExerciseNames().filter(n => !currentExNames.includes(n));
  openModal(`
    <h2>Добавить упражнение</h2>
    ${recommendedRowsHTML ? `
      <div class="ex-group-title">Рекомендованные для «${escapeHtml(t.title)}»</div>
      <div class="ex-picker">${recommendedRowsHTML}</div>
      <p class="ex-picker-hint">Тап по категории — свернуть/развернуть · тап — добавить · долгий тап — как делать</p>
    ` : ''}
    <form onsubmit="handleAddExercise(event)">
      <label>Введите вручную:</label>
      <input name="name" required placeholder="Название упражнения" list="ex-sugg">
      <datalist id="ex-sugg">${allNames.map(n => `<option>${escapeHtml(n)}</option>`).join('')}</datalist>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Добавить вручную</button>
      </div>
    </form>
  `);
  // Авто-раскрытие: выставляем высоту тела открытой секции после вставки в DOM
  requestAnimationFrame(() => {
    const picker = document.querySelector('.ex-picker');
    if (!picker) return;
    picker.querySelectorAll('.ex-acc.open .ex-acc-body').forEach(body => {
      body.style.maxHeight = body.scrollHeight + 'px';
    });
  });
  // Автофокус на поле ввода только если список рекомендованных пуст,
  // иначе клавиатура закроет собой список упражнений
  if (!recommendedRowsHTML) setTimeout(() => $('input[name=name]')?.focus(), 100);
  // Точечная предзагрузка уже работает при долгом тапе (startExPress):
  // батч-качивать все ~100 гифок при открытии пикера не нужно —
  // это десятки мегабайт сети и выбивание собственного кэша приложения
}

// ============ ПРЕВЬЮ УПРАЖНЕНИЯ (долгий тап) ============
// Превью — отдельный полноэкранный оверлей поверх всего,
// добавляется в document.body: на него не влияет прокрутка
// и перерисовка окна добавления упражнения.
let exPressTimer = null;
let exPreviewOpen = false;

function cancelExPress() { if (exPressTimer) { clearTimeout(exPressTimer); exPressTimer = null; } }

// Гифки предзагружаются в момент начала долгого тапа: пока палец держится,
// файл уже качается, поэтому к открытию превью анимация готова
// и появляется вместе с текстом, а не после него
const exImgPreload = new Map();
function preloadExImage(name) {
  const media = exerciseMedia[name];
  if (!media) return Promise.resolve(null);
  let p = exImgPreload.get(name);
  if (!p) {
    p = new Promise(resolve => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = 'assets/exercises/' + media.img + '.gif';
    });
    exImgPreload.set(name, p);
  }
  return p;
}

// Точка начала касания: если палец сдвинулся дальше порога — это скролл,
// а не зажатие, и таймер превью отменяется
let exPressX = 0, exPressY = 0;

// Секция аккордеона: заголовок-категория со счётчиком и свёрнутый список.
// Индексы exPickerNames назначаются при построении — сворачивание через CSS
// на них не влияет, долгий тап и тап по строкам работают как раньше
function buildExAccordion(label, names, currentExNames, isOpen = false) {
  const available = names.filter(n => !currentExNames.includes(n));
  if (!available.length) return '';
  let rows = '';
  for (const n of available) {
    const idx = exPickerNames.push(n) - 1;
    const hint = exerciseMedia[n] ? '<span class="ex-option-hint">ⓘ</span>' : '';
    rows += `<div class="ex-option" oncontextmenu="return false"
      ontouchstart="startExPreview(event, this, ${idx})" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
      onmousedown="startExPreview(event, this, ${idx})" onmouseup="endExPreview()" onmouseleave="endExPreview()"
      onclick="exOptionClick(${idx})"><span>${escapeHtml(n)}</span>${hint}</div>`;
  }
  return `
    <div class="ex-acc${isOpen ? ' open' : ''}">
      <div class="ex-acc-header" onclick="toggleExAccordion(this)">
        <span class="ex-acc-name">${escapeHtml(label)}</span>
        <span class="ex-acc-count">${available.length}</span>
        <span class="ex-acc-chevron">›</span>
      </div>
      <div class="ex-acc-body">${rows}</div>
    </div>`;
}

function startExPreview(ev, row, idx) {
  cancelExPress();
  const name = exPickerNames[idx];
  preloadExImage(name);
  const t = ev.touches ? ev.touches[0] : ev;
  exPressX = t.clientX; exPressY = t.clientY;
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    showExPreview(name);
  }, 500);
}
function moveExPreview(ev) {
  if (!exPressTimer) return; // превью уже открыто или жест закончен — не мешаем
  const t = ev.touches ? ev.touches[0] : ev;
  if (Math.abs(t.clientX - exPressX) > 10 || Math.abs(t.clientY - exPressY) > 10) cancelExPress();
}
function endExPreview() {
  cancelExPress();
  document.querySelectorAll('.prog-ex-pressed').forEach(el => el.classList.remove('prog-ex-pressed'));
}

// Долгий тап по строке упражнения на экране программы: то же превью, что в
// пикере при ручном создании, но без кнопки «Добавить» — из программы
// упражнение не добавляют. Передача имени через dataset обходит экранирование
// кавычек в inline-атрибутах
function startProgExPreview(ev, row, name) {
  cancelExPress();
  if (row && row.classList) row.classList.add('prog-ex-pressed');
  preloadExImage(name);
  const t = ev.touches ? ev.touches[0] : ev;
  exPressX = t.clientX; exPressY = t.clientY;
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    showExPreview(name, true);
  }, 500);
}

// Долгий тап по строке упражнения в списке тренировки: то же превью техники,
// без кнопки «Добавить» — упражнение уже в тренировке. Имя берём из dataset
// строки (data-exname) — кавычки в названии безопасны.
// Свайп не мешает: движение пальца отменяет таймер превью, а клик сразу
// после открытия гасится через suppressClickUntil в showExPreview
function startTrainingExPreview(ev, row) {
  cancelExPress();
  const name = row && row.dataset ? row.dataset.exname : null;
  if (!name) return;
  preloadExImage(name);
  const t = ev.touches ? ev.touches[0] : ev;
  exPressX = t.clientX; exPressY = t.clientY;
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    showExPreview(name, true);
  }, 500);
}

function exOptionClick(idx) {
  // Клик, пришедший сразу после отпускания долгого тапа,
  // не должен добавлять упражнение — превью уже открыто
  if (exPreviewOpen) return;
  quickAddExercise(exPickerNames[idx]);
}

function closeExPreview() {
  const ov = document.getElementById('ex-preview-overlay');
  if (ov) ov.remove();
  exPreviewOpen = false;
}

function showExPreview(name, noAdd) {
  closeExPreview();
  exPreviewOpen = true;
  suppressClickUntil = Date.now() + 400; // клик от отпускания пальца после долгого тапа не открывает строку под превью
  haptic(12); // короткий тик, как у iOS-поповера

  const addIdx = noAdd ? -1 : exPickerNames.indexOf(name);

  // Карточка открывается мгновенно, без ожидания сети: пока гифка качается,
  // пользователь уже читает описание. Анимация доезжает следом и
  // плавно проявляется в уже открытой карточке
  const ov = document.createElement('div');
  ov.id = 'ex-preview-overlay';
  // Правка 17: тап по затемнённому фону мимо карточки закрывает превью,
  // тапы по самой карточке (скролл описания, гифка) — нет
  ov.addEventListener('click', e => { if (e.target === ov) closeExPreview(); });
  ov.innerHTML = `
    <div class="ex-preview-card">
      <div class="ex-preview-head">
        <div class="ex-preview-title">${escapeHtml(name)}</div>
        <button class="ex-preview-close" onclick="closeExPreview()">\u2715</button>
      </div>
      ${exerciseDescHtml(name)}
      <div class="ex-preview-actions">
        ${noAdd ? '' : `<button class="ex-preview-add" onclick="quickAddExercise(exPickerNames[${addIdx}])">Добавить</button>`}
        <button class="ex-preview-cancel" onclick="closeExPreview()">Закрыть</button>
      </div>
    </div>`;
  document.body.appendChild(ov);

  // Гифка вставляется, когда готова. decode() дожидается отрисовки первого
  // кадра: без него в карточку успевает попасть «пустой» или растянутый кадр
  preloadExImage(name).then(im => {
    if (!im || !exPreviewOpen) return; // превью закрыли, пока грузилась гифка
    im.decode().then(() => {
      const ovNow = document.getElementById('ex-preview-overlay');
      if (!exPreviewOpen || !ovNow) return;
      insertExImg(ovNow, im);
    }).catch(() => {});
  });
}

// Вставка гифки в открытую карточку: измеряется её фактическая внутренняя
// ширина, картинка вписывается точно — какие бы размеры карточки ни были
// заданы в стилях. Повторная вставка исключена проверкой .ex-preview-img-wrap
function insertExImg(ov, img) {
  if (ov.querySelector('.ex-preview-img-wrap')) return;
  const cardEl = ov.querySelector('.ex-preview-card');
  if (!cardEl) return;
  // Внутренняя ширина = clientWidth минус паддинги 16×2 и рамка 1×2
  // (box-sizing: border-box включает их в clientWidth)
  const innerW = Math.max(120, cardEl.clientWidth - 34);
  const maxH = Math.max(180, Math.round(window.innerHeight * 0.5));
  let w = innerW;
  let h = Math.round(w * img.naturalHeight / img.naturalWidth);
  if (h > maxH) { h = maxH; w = Math.round(h * img.naturalWidth / img.naturalHeight); }
  const wrap = document.createElement('div');
  wrap.className = 'ex-preview-img-wrap';
  wrap.style.width = w + 'px';
  wrap.style.height = h + 'px';
  img.className = 'ex-preview-img';
  img.alt = '';
  img.setAttribute('width', w);
  img.setAttribute('height', h);
  wrap.appendChild(img);
  ov.querySelector('.ex-preview-head').after(wrap);
}

function quickAddExercise(name) {
  const t = getCurrentTraining();
  if (!t) return; // тренировка закрылась, пока открывался пикер — не падаем
  const newExercise = { id: uid(), name: name, sets: [] };
  t.exercises.push(newExercise);
  persist(); closeExPreview(); closeModal(); 
  state.currentExerciseId = newExercise.id; state.view = 'exercise'; render();
  setTimeout(() => openAddSet(), 300);
}
function handleAddExercise(ev) {
  ev.preventDefault(); const fd = new FormData(ev.target); const name = fd.get('name').trim(); if (!name) return;
  quickAddExercise(name);
}
function deleteExercise(id, el) {
  closeSwipeRow(el);
  showConfirm('Удалить упражнение?', { danger: true }).then(ok => {
    if (!ok) return;
    haptic(20);
    animateRemove(el, () => {
      const t = getCurrentTraining(); if (t) t.exercises = t.exercises.filter(e => e.id !== id);
      persist(); backToTraining();
    });
  });
}

function getLastSetOfCurrentExercise() {
  const e = getCurrentExercise();
  return e && e.sets.length ? e.sets[e.sets.length - 1] : null;
}

function openAddSet(existing) {
  const e = getCurrentExercise();
  const t = getCurrentTraining();
  if (!e || !t) { closeModal(); return; } // контекст потерян (синхронизация, выход на главную) — окно не открываем
  const prev = getPreviousSetsForExercise(e.name, t.id);
  const s = existing || {};
  const isRunning = e.name === 'Бег';
  const firstPrev = prev && prev.sets.length ? prev.sets[0] : null;
  const lastSet = existing ? null : getLastSetOfCurrentExercise();
  const base = existing || lastSet || firstPrev || {};
  const weightVal = base.weight != null ? base.weight : '';
  const repsVal = base.reps != null ? base.reps : '';
  const distanceVal = base.distance != null ? base.distance : '';
  openModal(`
    <h2>${existing ? (isPresetEmpty(existing) ? 'Заполнить подход' : 'Изменить подход') : 'Новый подход'}</h2>
    ${prev ? `<p class="muted">Прошлый раз (${formatShortDate(prev.date)}): ${prev.sets.map(setText).join(', ')}</p>` : ''}
    <form onsubmit="handleSet(event, '${existing ? existing.id : ''}')">
      ${isRunning ? `
        <label>Дистанция (м)</label>
        <input name="distance" type="number" step="50" inputmode="numeric" value="${distanceVal}">
      ` : `
        <label>Вес (кг)</label>
        <input name="weight" type="number" step="0.25" inputmode="decimal" value="${weightVal}">
        <div style="display:flex; gap:6px; margin:10px 0 14px;">
          <button type="button" onclick="bump(this,1.25)" style="flex:1; padding:8px 0; border:none; border-radius:8px; background:var(--bg-3); color:var(--fg); font-size:13px;">+1,25</button>
          <button type="button" onclick="bump(this,2.5)" style="flex:1; padding:8px 0; border:none; border-radius:8px; background:var(--bg-3); color:var(--fg); font-size:13px;">+2,5</button>
          <button type="button" onclick="bump(this,5)" style="flex:1; padding:8px 0; border:none; border-radius:8px; background:var(--bg-3); color:var(--fg); font-size:13px;">+5</button>
        </div>
        <label>Повторения</label>
        <input name="reps" type="number" inputmode="numeric" value="${repsVal}">
      `}
      <label>Заметка</label>
      <input name="notes" type="text" value="${escapeHtml(s.notes || '')}" placeholder="необязательно">
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Сохранить</button>
      </div>
    </form>
  `);
  setTimeout(() => $(isRunning ? 'input[name=distance]' : 'input[name=weight]')?.focus(), 100);
}

function bump(btn, delta) {
  const input = btn.closest('form').querySelector('input[name=weight]');
  if (!input) return;
  const v = parseFloat(input.value) || 0;
  input.value = Math.round((v + delta) * 100) / 100;
}

function handleSet(ev, editId) {
  ev.preventDefault();
  const e = getCurrentExercise();
  if (!e) { closeModal(); render(); return; } // упражнение исчезло (синхронизация) — выходим без падения
  const t = getCurrentTraining(); // тренировка нужна для правила завершения (правка 22)
  const fd = new FormData(ev.target);
  const data = { weight: parseFloat(fd.get('weight')) || null, reps: parseInt(fd.get('reps'), 10) || null, distance: parseFloat(fd.get('distance')) || null, notes: (fd.get('notes') || '').trim() || null };
  if (editId) {
    const s = e.sets.find(x => x.id === editId);
    if (!s) { closeModal(); render(); return; } // подход удалён (другим устройством) — не падаем
    // Пустая строка из плана, которую только что заполнили, — это выполненный
    // подход: запускаем отдых и ставим карточку сразу после неё.
    // Правка уже заполненного подхода (цифры, заметка) отдых не перезапускает
    const wasEmpty = s.weight == null && s.reps == null && s.distance == null;
    const filled = data.weight != null || data.reps != null || data.distance != null;
    Object.assign(s, data);
    // Правка 22: заполнен последний подход последнего упражнения тренировки
    // из плана — тренировка окончена. Отдых не запускаем: экран сразу
    // открывает план программы со списком тренировок
    if (wasEmpty && filled && isWorkoutFinished(t, e)) { persist(); closeModal(); goToProgramPlan(t); return; }
    if (wasEmpty && filled) startTimer(REST_SECONDS_DEFAULT, s.id);
  } else {
    const ns = { id: uid(), ...data };
    e.sets.push(ns);
    // Правка 22: см. комментарий в ветке выше
    if (isWorkoutFinished(t, e)) { persist(); closeModal(); goToProgramPlan(t); return; }
    startTimer(REST_SECONDS_DEFAULT, ns.id);
  }
  persist(); closeModal(); render();
}
function editSet(id) { const e = getCurrentExercise(); if (!e) return; const s = e.sets.find(x => x.id === id); if (s) openAddSet(s); }
function deleteSet(id, el) {
  closeSwipeRow(el);
  showConfirm('Удалить подход?', { danger: true }).then(ok => {
    if (!ok) return;
    haptic(20);
    animateRemove(el, () => {
      const e = getCurrentExercise();
      if (e) e.sets = e.sets.filter(s => s.id !== id);
      persist(); render();
    });
  });
}

// ============ ТАЙМЕР (от дедлайна, переживает блокировку и перезагрузку) ============
const TIMER_KEY = 'skfit_timer_v1';

function saveTimerState() {
  try {
    if (state.timer.deadline) {
      localStorage.setItem(TIMER_KEY, JSON.stringify({
        deadline: state.timer.deadline, total: state.timer.total,
        trainingId: state.timer.trainingId, exerciseId: state.timer.exerciseId,
        anchorSetId: state.timer.anchorSetId || null
      }));
    } else {
      localStorage.removeItem(TIMER_KEY);
    }
  } catch (e) {}
}

function getTimerRemaining() {
  if (!state.timer.deadline) return 0;
  return Math.max(0, Math.ceil((state.timer.deadline - Date.now()) / 1000));
}

// Один AudioContext на всё приложение: создание контекста в обработчике
// жеста пользователя «будит» его на iOS Safari — в противном случае писк
// из setInterval (вне жеста) не прозвучит. Контекст больше не копится
let audioCtx = null;
function getAudioCtx() {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioCtx = audioCtx || new Ctor();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function playBeep() {
  try {
    const ctx = getAudioCtx(); if (!ctx) return;
    const osc = ctx.createOscillator(); osc.connect(ctx.destination); osc.frequency.value = 880; osc.start(); osc.stop(ctx.currentTime + 0.3);
  } catch (_) {}
}

// Отдых по умолчанию — 90 секунд
const REST_SECONDS_DEFAULT = 90;

function startTimer(seconds, anchorSetId) {
  const duration = Number(seconds);
  if (!Number.isFinite(duration) || duration <= 0 || duration > 24 * 60 * 60) return;
  if (anchorSetId != null && !isSafeRecordId(anchorSetId)) return;
  getAudioCtx(); // пробуждаем звук из жеста пользователя — иначе на iOS тик не прозвучит
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  const ex = getCurrentExercise();
  state.timer = { deadline: Date.now() + duration * 1000, total: duration, intervalId: null,
                  trainingId: isSafeRecordId(state.currentTrainingId) ? state.currentTrainingId : null,
                  exerciseId: ex && isSafeRecordId(ex.id) ? ex.id : null,
                  anchorSetId: anchorSetId || null };
  saveTimerState();
  startTimerTicker();
  renderTimer();
}

function startTimerTicker() {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer.intervalId = setInterval(() => {
    if (getTimerRemaining() <= 0) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
      playBeep();
      haptic([120, 80, 120]); // тройной тик: отдых закончен
      renderTimer();
    } else {
      renderTimer();
    }
  }, 1000);
}

function stopTimer() {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer = { deadline: null, total: 0, intervalId: null, trainingId: null, exerciseId: null };
  saveTimerState();
  renderTimer();
}

function restoreTimer() {
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return;
    const t = JSON.parse(raw);
    const validId = value => value == null || isSafeRecordId(value);
    const valid = t && typeof t === 'object' && !Array.isArray(t) &&
      Number.isFinite(t.deadline) && t.deadline > 0 &&
      Number.isFinite(t.total) && t.total >= 0 &&
      validId(t.trainingId) && validId(t.exerciseId) && validId(t.anchorSetId);

    if (valid && t.deadline > Date.now()) {
      state.timer = { deadline: t.deadline, total: t.total, intervalId: null,
                      trainingId: t.trainingId || null, exerciseId: t.exerciseId || null,
                      anchorSetId: t.anchorSetId || null };
      startTimerTicker();
      renderTimer();
    } else {
      // Повреждённая или завершившаяся запись не должна оставаться в хранилище
      // и повторно ломать восстановление при каждом запуске.
      localStorage.removeItem(TIMER_KEY);
    }
  } catch (e) {
    try { localStorage.removeItem(TIMER_KEY); } catch (_) {}
  }
}

// Карточка отдыха живёт ТОЛЬКО на экране упражнения — между подходами
// и «Добавить подход». На остальных экранах карточки нет: отсчёт продолжается
// в фоне, звук и виброотклик срабатывают, а карточка появится, когда вернётесь
// к упражнению. Синий градиент — пока идёт отсчёт (время по центру, «+30 сек»
// и «Пропустить» справа; «Пропустить» открывает следующий подход, как и
// «Продолжить», только без ожидания); после нуля плашка зеленеет: слева «Отдых окончен»,
// справа «+30 сек» и «Продолжить» — следующий подход у того упражнения, где отдых засечён
function renderTimer() {
  // Плавающая плашка внизу экрана больше не используется — убираем остаток,
  // если он остался от прошлой сессии
  const stale = document.getElementById('timer-overlay');
  if (stale) stale.remove();
  const slot = document.getElementById('rest-timer-slot');
  if (!slot || state.view !== 'exercise') { if (slot) slot.innerHTML = ''; return; }
  if (!state.timer || !state.timer.deadline) { slot.innerHTML = ''; return; }
  const remaining = getTimerRemaining();
  const done = remaining <= 0;
  // Пока идёт отсчёт, меняем только цифры: перестройка DOM каждую секунду
  // перезапускала анимацию появления карточки — она мигала на каждом тике
  const existing = slot.querySelector('.rest-timer');
  if (existing && !existing.classList.contains('done') && !done) {
    const timeEl = existing.querySelector('.rest-timer-time');
    if (timeEl) {
      const m = Math.floor(remaining / 60); const s = remaining % 60;
      timeEl.textContent = `${m}:${String(s).padStart(2, '0')}`;
      return;
    }
  }
  let inner;
  if (!done) {
    const m = Math.floor(remaining / 60); const s = remaining % 60;
    inner = `<div class="rest-timer-time">${m}:${String(s).padStart(2, '0')}</div>` +
      `<button class="rest-timer-btn ghost" onclick="extendRest(30)">+30 сек</button>` +
      `<button class="rest-timer-btn" onclick="nextSetFromTimer()">Пропустить</button>`;
  } else {
    inner = `<div class="rest-timer-time done">Отдых окончен</div>` +
      `<button class="rest-timer-btn ghost" onclick="extendRest(30)">+30 сек</button>` +
      `<button class="rest-timer-btn primary" onclick="nextSetFromTimer()">Продолжить</button>`;
  }
  slot.innerHTML = `<div class="rest-timer${done ? ' done' : ''}">${inner}</div>`;
}

// «+30 сек»: продлевает дедлайн и сохраняет состояние — переживает перезапуск
function extendRest(seconds) {
  if (!state.timer.deadline) return;
  state.timer.deadline += seconds * 1000;
  state.timer.total = Math.max(state.timer.total || 0, Math.round((state.timer.deadline - Date.now()) / 1000));
  saveTimerState();
  haptic(10);
  // После нуля тикер остановлен — запускаем отсчёт заново:
  // без этого «+30 сек» в зелёном состоянии не тикал бы
  startTimerTicker();
  renderTimer();
}
// Правка 22: тренировка из плана считается оконченной, когда заполнено
// последнее упражнение в списке (все его подходы заполнены)
function isWorkoutFinished(t, ex) {
  if (!t || !t.planRef || !ex || !t.exercises.length) return false;
  const last = t.exercises[t.exercises.length - 1];
  return last.id === ex.id && !ex.sets.some(isPresetEmpty);
}

// Переход на план программы: программа берётся из planRef тренировки,
// контекст упражнения сбрасывается, фоновой отсчёт гасится — и открывается
// список тренировок программы, чтобы выбрать следующую
function goToProgramPlan(t) {
  const found = findProgramByTitle(t.planRef.program);
  if (found) {
    state.programsGender = found.gender;
    state.programIndex = found.index;
  }
  state.currentTrainingId = null;
  state.currentExerciseId = null;
  stopTimer(); // отдых от последнего подхода больше не нужен
  haptic(15);
  openPlanScreen();
}
function nextSetFromTimer() {
  const { trainingId, exerciseId } = state.timer;
  // Следующий пустой подход из плана — окно «Заполнить подход», лишних строк
  // сверх заготовленных не появляется. В свободной тренировке — новый подход
  const t = trainingId ? state.trainings.find(x => x.id === trainingId) : null;
  const ex = t && exerciseId ? t.exercises.find(x => x.id === exerciseId) : null;
  const nextEmpty = ex ? ex.sets.find(isPresetEmpty) : null;
  stopTimer();
  // Правка 20: в тренировке из плана, когда все подходы упражнения заполнены,
  // «Продолжить» и «Пропустить» не открывают новый подход — упражнение
  // завершено, и экран переключается на список упражнений тренировки
  // (правка 21: раньше здесь был автопереход на следующее упражнение —
  // теперь пользователь сам выбирает, к какому упражнению перейти).
  // Правка 22: если завершено ПОСЛЕДНЕЕ упражнение тренировки, таймер уже
  // остановлен, а экран сразу открывает план программы — со списком
  // тренировок, чтобы выбрать следующую. В свободной тренировке правило
  // не действует: там подходы добавляются по одному уже заполненными, и
  // авто-переход сделал бы невозможным добавить второй подход
  if (t && t.planRef && ex && !nextEmpty) {
    if (isWorkoutFinished(t, ex)) { goToProgramPlan(t); return; }
    state.currentTrainingId = t.id;
    state.currentExerciseId = null;
    state.view = 'training';
    render();
    return;
  }
  // За время отдыха пользователь мог уйти с экрана упражнения. «Продолжить»
  // возвращает ровно на то упражнение, где отдых был засечён: подход сохранится
  // туда, а карточка нового отдыха встанет сразу после только что сохранённого
  // подхода — как и должно быть
  if (t) {
    state.currentTrainingId = t.id;
    state.currentExerciseId = exerciseId || null;
    state.view = 'exercise';
    render();
  }
  openAddSet(nextEmpty || undefined);
}

// Заготовленная строка из плана, ещё не заполненная цифрами
function isPresetEmpty(s) {
  return s && s.weight == null && s.reps == null && s.distance == null;
}

// ============ ПРОПУСК В СПОРТЗАЛ ============
// Штрихкод клубной карточки сканируется камерой один раз и хранится
// на устройстве: при входе в зал достаточно открыть кнопку и показать код
// с экрана сканеру на входе. Код привязан к аккаунту и синхронизируется
// через облако вместе с тренировками, поэтому доступен на всех устройствах.
// Распознавание и отрисовка кода — собственные: без внешних библиотек,
// работают офлайн и не зависят от доступности CDN
const GYM_PASS_KEY = 'skfit_gym_pass';
let gymPassStream = null;
let gymPassScanStop = false;
let gymTorchOn = false;
let profAvgBand = new Array(6).fill(null); // усреднение профиля по кадрам: шум оседает, полосы остаются

function gymPassKey() { return currentUser ? `skfit_gym_pass_${currentUser.id}` : GYM_PASS_KEY; }
function getGymPass() {
  try {
    let v = localStorage.getItem(gymPassKey()) || '';
    if (!v && currentUser && localStorage.getItem(GYM_PASS_KEY)) {
      v = localStorage.getItem(GYM_PASS_KEY);
      localStorage.setItem(gymPassKey(), v);
      localStorage.removeItem(GYM_PASS_KEY);
    }
    return v;
  } catch (e) { return ''; }
}
function saveGymPass(v) {
  try {
    localStorage.setItem(gymPassKey(), v);
    if (currentUser) localStorage.removeItem(GYM_PASS_KEY);
  } catch (e) {}
}

function openGymPass() {
  const code = getGymPass();
  if (code) showGymPass(code);
  else startGymPassScan();
}

function closeGymPassViews() {
  stopGymPassScan();
  const p = document.getElementById('gym-pass-overlay');
  if (p) p.remove();
}

function gymScanStatus(text) {
  const el = document.getElementById('gym-scan-status');
  if (el) el.textContent = text;
}

function finishGymScan(value) {
  if (gymPassScanStop) return;
  gymPassScanStop = true;
  if (value) { saveGymPass(value); persist(); showGymPass(value); }
  else stopGymPassScan();
}

// Отрисовка штрихкода EAN-13 без внешних библиотек: модульная строка
// строится из тех же таблиц, что использует распознаватель, поэтому
// код на экране совпадает с форматом сканера в зале. Работает офлайн
function renderEAN13(canvasEl, code) {
  if (!/^\d{13}$/.test(code)) return false;
  const PARITY = EAN_PARITY[+code[0]];
  if (PARITY === undefined) return false;
  let bits = '101'; // левый защитный
  for (let d = 0; d < 6; d++) {
    bits += PARITY[d] === 'L' ? EAN_L[+code[1 + d]] : EAN_G[+code[1 + d]];
  }
  bits += '01010'; // центральный защитный
  for (let d = 0; d < 6; d++) bits += EAN_R[+code[7 + d]];
  bits += '101';   // правый защитный
  if (bits.length !== 95) return false;

  const QUIET = 11; // свободные поля слева и справа, в модулях
  const modules = 95 + QUIET * 2;
  const box = canvasEl.parentElement || document.body;
  const avail = Math.max(220, (box.clientWidth || 320) - 4);
  const m = Math.max(2, Math.floor(avail / modules));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const W = modules * m;
  const barH = 110, guardExt = 8, padTop = 6, digitsH = 26;
  const H = padTop + barH + guardExt + digitsH;
  canvasEl.width = Math.round(W * dpr);
  canvasEl.height = Math.round(H * dpr);
  canvasEl.style.width = W + 'px';
  canvasEl.style.height = H + 'px';
  const ctx = canvasEl.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#000';
  // Полосы: защитные длиннее обычных — так требует стандарт EAN-13
  for (let i = 0; i < 95; i++) {
    if (bits[i] !== '1') continue;
    const x = (QUIET + i) * m;
    const inGuard = i < 3 || (i >= 45 && i < 50) || i >= 92;
    ctx.fillRect(x, padTop, m, barH + (inGuard ? guardExt : 0));
  }
  // Человекочитаемый номер: первая цифра в левом поле, группы по 6 под полосами
  ctx.font = '16px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const digitY = padTop + barH + guardExt + 2;
  ctx.fillText(code[0], (QUIET * m) / 2, digitY);
  ctx.fillText(code.slice(1, 7), (QUIET + 3 + 21) * m, digitY);
  ctx.fillText(code.slice(7), (QUIET + 50 + 21) * m, digitY);
  return true;
}

function showGymPass(code) {
  stopGymPassScan();
  let ov = document.getElementById('gym-pass-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'gym-pass-overlay';
    document.body.appendChild(ov);
  }
  ov.innerHTML = `
    <div class="gym-pass-card">
      <div class="gym-pass-title">Пропуск в спортзал</div>
      <div class="gym-pass-barcode-box"><canvas id="gym-pass-barcode"></canvas></div>
      <p class="gym-pass-hint">Покажи штрихкод сканеру на входе — прибавь яркость экрана</p>
      <div class="gym-pass-actions" style="display:flex; flex-direction:row; gap:10px; margin-top:14px;">
        <button class="gym-pass-btn gym-pass-btn-dark" onclick="resetGymPass()" style="flex:1 1 0; margin:0; padding:14px 10px; height:50px; box-sizing:border-box; border:none; line-height:1.2;">Сбросить</button>
        <button class="gym-pass-btn" onclick="closeGymPassViews()" style="flex:1 1 0; margin:0; padding:14px 10px; height:50px; box-sizing:border-box; background:#0a84ff; color:#fff; border:none; line-height:1.2;">Закрыть</button>
      </div>


    </div>`;
  // Номер рисуется собственным генератором EAN-13 — офлайн, без CDN.
  // Не-13-значный код полосами показать нельзя честно: показываем текстом
  const canvas = document.getElementById('gym-pass-barcode');
  if (!canvas || !renderEAN13(canvas, code)) {
    const box = ov.querySelector('.gym-pass-barcode-box');
    if (box) box.innerHTML = '<div class="gym-pass-code-fallback">' + escapeHtml(code) + '</div>';
  }
}

function resetGymPass() {
  showConfirm('Сбросить сохранённый штрихкод?', { danger: true }).then(ok => {
    if (!ok) return;
    saveGymPass('');
    persist();
    closeGymPassViews();
    startGymPassScan();
  });
}

// Центральная зона прицела: 90% ширины и 45% высоты кадра. Без зума.
function drawVideoZone(video, ctx) {
  const W = video.videoWidth, H = video.videoHeight;
  const w = Math.round(W * 0.9), h = Math.round(H * 0.45);
  ctx.canvas.width = w; ctx.canvas.height = h;
  ctx.drawImage(video, Math.round((W - w) / 2), Math.round((H - h) / 2), w, h, 0, 0, w, h);
  return ctx.canvas;
}

function rotateCanvas90(srcCanvas, dstCtx) {
  const w = srcCanvas.width, h = srcCanvas.height;
  dstCtx.canvas.width = h; dstCtx.canvas.height = w;
  dstCtx.save();
  dstCtx.translate(h / 2, w / 2);
  dstCtx.rotate(Math.PI / 2);
  dstCtx.drawImage(srcCanvas, -w / 2, -h / 2);
  dstCtx.restore();
  return dstCtx.canvas;
}

function rotateCanvasAngle(srcCanvas, deg) {
  const rad = deg * Math.PI / 180;
  const w = srcCanvas.width, h = srcCanvas.height;
  const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
  const c = document.createElement('canvas');
  c.width = Math.round(w * cos + h * sin);
  c.height = Math.round(w * sin + h * cos);
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.translate(c.width / 2, c.height / 2);
  cx.rotate(rad);
  cx.drawImage(srcCanvas, -w / 2, -h / 2);
  return c;
}

// ============ СОБСТВЕННЫЙ РАСПОЗНАВАТЕЛЬ EAN-13 ============
// Читает полосы напрямую из пикселей: строит прогоны чёрное/белое,
// подбирает ширину модуля и расшифровывает битовую строку по таблицам
// EAN-13. Номер принимается только при сходстве служебных
// последовательностей И контрольной суммы
const EAN_L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const EAN_G = ['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
const EAN_R = ['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'];
const EAN_PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];

function parseEAN13(s) {
  if (s.length !== 95) return null;
  if (s.slice(0, 3) !== '101' || s.slice(45, 50) !== '01010' || s.slice(92, 95) !== '101') return null;
  const par = [];
  const left = [];
  for (let d = 0; d < 6; d++) {
    const seg = s.slice(3 + 7 * d, 10 + 7 * d);
    const li = EAN_L.indexOf(seg), gi = EAN_G.indexOf(seg);
    if (li >= 0) { left.push(li); par.push('L'); }
    else if (gi >= 0) { left.push(gi); par.push('G'); }
    else return null;
  }
  const right = [];
  for (let d = 0; d < 6; d++) {
    const seg = s.slice(50 + 7 * d, 57 + 7 * d);
    const ri = EAN_R.indexOf(seg);
    if (ri < 0) return null;
    right.push(ri);
  }
  const first = EAN_PARITY.indexOf(par.join(''));
  if (first < 0) return null;
  const digits = [first].concat(left, right).join('');
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += (+digits[i]) * (i % 2 ? 3 : 1);
  if ((10 - sum % 10) % 10 !== +digits[12]) return null;
  return digits;
}

function cleanedRunsFromBinary(bin) {
  const raw = [];
  let cur = bin[0], len = 1;
  for (let x = 1; x < bin.length; x++) {
    if (bin[x] === cur) len++;
    else { raw.push({ v: cur, l: len }); cur = bin[x]; len = 1; }
  }
  raw.push({ v: cur, l: len });
  const out = [];
  for (const r of raw) {
    if (out.length && r.l < 2) { out[out.length - 1].l += r.l; continue; }
    if (out.length && out[out.length - 1].v === r.v) { out[out.length - 1].l += r.l; continue; }
    out.push({ v: r.v, l: r.l });
  }
  return out;
}

function decodeEAN13FromRuns(seq) {
  if (seq.length < 30) return null;
  const mods = [];
  let cumLen = 0, cumMod = 0;
  let w = seq[0];
  for (let i = 0; i < seq.length; i++) {
    if (w <= 0.2) return null;
    const n = Math.round(seq[i] / w);
    if (n < 1) return null;
    const v = i % 2 === 0 ? '1' : '0';
    for (let k = 0; k < n; k++) mods.push(v);
    cumLen += seq[i]; cumMod += n;
    w = cumLen / cumMod;
    if (cumMod === 95) return parseEAN13(mods.join(''));
    if (cumMod > 95) return null;
  }
  return null;
}

function decodeEAN13Row(bin) {
  const runs = cleanedRunsFromBinary(bin);
  for (let i = 0; i < runs.length; i++) {
    if (runs[i].v !== 1) continue;
    const seq = [];
    for (let j = i; j < runs.length && seq.length < 80; j++) seq.push(runs[j].l);
    const val = decodeEAN13FromRuns(seq);
    if (val) return val;
  }
  return null;
}

// Главный приём живого скана: строки полосы кадра усредняются в один
// одномерный сигнал, а по кадрам сигнал ещё и сглаживается (55/45).
// Шум камеры оседает, полосы остаются. Мгновенный и сглаженный сигналы
// проверяются с тремя порогами каждый
function decodeEAN13Profile(canvas, temporal) {
  const w = canvas.width, h = canvas.height;
  if (!w || !h || w < 100) return null;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const data = ctx.getImageData(0, 0, w, h).data;
  const BANDS = 6;
  const bandH = Math.floor(h / BANDS);
  for (let b = 0; b < BANDS; b++) {
    const y0 = b * bandH, y1 = Math.min(h, y0 + bandH);
    if (y1 - y0 < 4) continue;
    const prof = new Float32Array(w);
    for (let y = y0; y < y1; y++) {
      const off = y * w;
      for (let x = 0; x < w; x++)
        prof[x] += data[(off + x) * 4] * 77 + data[(off + x) * 4 + 1] * 151 + data[(off + x) * 4 + 2] * 28;
    }
    for (let x = 0; x < w; x++) prof[x] /= (y1 - y0) * 255;
    let blended = null;
    if (temporal && profAvgBand[b] && profAvgBand[b].length === w) {
      blended = new Float32Array(w);
      for (let x = 0; x < w; x++) blended[x] = prof[x] * 0.55 + profAvgBand[b][x] * 0.45;
    }
    profAvgBand[b] = blended || prof;
    const variants = blended ? [blended, prof] : [prof];
    for (const p of variants) {
      const hist = new Uint32Array(1024);
      for (let x = 0; x < w; x++) hist[Math.min(1023, Math.round(p[x]))]++;
      let p10 = 0, p90 = 1023, acc = 0;
      for (let v = 0; v < 1024; v++) { acc += hist[v]; if (acc >= w * 0.1) { p10 = v; break; } }
      acc = 0;
      for (let v = 0; v < 1024; v++) { acc += hist[v]; if (acc >= w * 0.9) { p90 = v; break; } }
      if (p90 - p10 < 55) continue;
      for (const frac of [0.35, 0.5, 0.65]) {
        const t = p10 + (p90 - p10) * frac;
        const bin = new Uint8Array(w);
        for (let x = 0; x < w; x++) bin[x] = p[x] < t ? 1 : 0;
        const val = decodeEAN13Row(bin);
        if (val) return val;
      }
    }
  }
  return null;
}

// Построчный резервный проход: каждая строка — свой порог по перцентилям
function decodeEAN13(canvas) {
  const w = canvas.width, h = canvas.height;
  if (!w || !h || w < 100) return null;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const data = ctx.getImageData(0, 0, w, h).data;
  const gray = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) gray[i] = (data[i * 4] * 77 + data[i * 4 + 1] * 151 + data[i * 4 + 2] * 28) >> 8;
  const step = Math.max(1, Math.floor(h / 220));
  const bin = new Uint8Array(w);
  for (let y = 0; y < h; y += step) {
    const off = y * w;
    const hist = new Uint32Array(256);
    for (let x = 0; x < w; x++) hist[gray[off + x]]++;
    let p10 = 0, p90 = 255, acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= w * 0.1) { p10 = v; break; } }
    acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= w * 0.9) { p90 = v; break; } }
    if (p90 - p10 < 55) continue;
    const t = (p10 + p90) / 2;
    for (let x = 0; x < w; x++) bin[x] = gray[off + x] < t ? 1 : 0;
    const val = decodeEAN13Row(bin);
    if (val) return val;
  }
  return null;
}

function toggleGymTorch() {
  const track = gymPassStream && gymPassStream.getVideoTracks()[0];
  if (!track) return;
  gymTorchOn = !gymTorchOn;
  try { track.applyConstraints({ advanced: [{ torch: gymTorchOn }] }); } catch (e) {}
}

// Пинок автофокуса: короткий импульс одиночной фокусировки возвращает
// камеру к поиску резкости, если непрерывный режим «заснул»
function nudgeFocus(track) {
  if (!track || !track.getCapabilities) return;
  let caps = null;
  try { caps = track.getCapabilities(); } catch (e) { return; }
  if (!caps || !caps.focusMode || !caps.focusMode.includes('single')) return;
  try { track.applyConstraints({ advanced: [{ focusMode: 'single' }] }).catch(() => {}); } catch (e) {}
  setTimeout(() => {
    try { track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {}); } catch (e) {}
  }, 400);
}

// --- Окно сканирования камерой ---
async function startGymPassScan() {
  closeGymPassViews();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Камера недоступна в этом браузере. Введи номер вручную из окна пропуска.');
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } }
    });
  } catch (e) {
    alert('Нет доступа к камере. Разреши камеру для этого сайта в настройках браузера.');
    return;
  }
  gymPassStream = stream;
  gymPassScanStop = false;
  gymTorchOn = false;
  profAvgBand.fill(null);

  const ov = document.createElement('div');
  ov.id = 'gym-pass-scan-overlay';
  ov.innerHTML = `
    <div class="gym-scan-top">Наведи код в рамку и держи ровно</div>
    <div class="gym-scan-frame"><div class="gym-scan-laser"></div></div>
    <div class="gym-scan-status" id="gym-scan-status">Включаем камеру…</div>
    <div class="gym-scan-actions" style="display:flex; flex-direction:column; gap:8px; margin-top:14px; width:100%;">
      <div style="display:flex; gap:8px;">
        <button class="gym-pass-btn" onclick="manualGymPassInput()" style="flex:1 1 0; margin:0; padding:14px 4px; background:#0a84ff; color:#fff; border:none; line-height:1.2;">Ввести вручную</button>
        <button class="gym-pass-btn" onclick="document.getElementById('gym-scan-photo').click()" style="flex:1 1 0; margin:0; padding:14px 4px; background:#0a84ff; color:#fff; border:none; line-height:1.2;">Фото кода</button>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="gym-pass-btn gym-pass-btn-dark" onclick="closeGymPassViews()" style="flex:1 1 0; margin:0; padding:14px 4px; border:none; line-height:1.2;">Отмена</button>
        <button class="gym-pass-btn gym-pass-btn-dark" id="gym-torch-btn" onclick="toggleGymTorch()" style="flex:1 1 0; margin:0; padding:14px 4px; border:none; line-height:1.2; visibility:hidden">Фонарик</button>
      </div>
    </div>


    <input id="gym-scan-photo" type="file" accept="image/*" capture="environment" style="display:none" onchange="gymPassPhoto(this)">`;
  document.body.appendChild(ov);

  const video = document.createElement('video');
  video.className = 'gym-scan-video';
  video.setAttribute('playsinline', '');
  video.muted = true;
  ov.prepend(video);
  try { video.srcObject = stream; await video.play(); } catch (e) {}

  const track = stream.getVideoTracks()[0];
  try {
    const caps = track && track.getCapabilities ? track.getCapabilities() : null;
    if (caps && caps.torch) { const tb = document.getElementById('gym-torch-btn'); if (tb) tb.style.visibility = ''; }
    if (caps && caps.focusMode && caps.focusMode.includes('continuous')) {
      track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
    }
  } catch (e) {}

  // Нативный распознаватель браузера, если он есть (Android Chrome):
  // добавляет скорость на повёрнутых кодах. На iPhone его нет — там
  // всё делает собственный декодер
  let detector = null;
  if ('BarcodeDetector' in window) {
    try {
      detector = new BarcodeDetector({ formats: ['ean_13','ean_8','upc_a','upc_e','code_39','code_128','itf','codabar','qr_code'] });
    } catch (e) { detector = null; }
  }
  const detectOn = async (source) => {
    if (!detector) return null;
    try {
      const found = await detector.detect(source);
      if (found && found.length) return found[0].rawValue;
    } catch (e) {}
    return null;
  };

  const zoneCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rotEanCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  const SCAN_HINT = 'Держи карточку на ~10 см, ровно и неподвижно: автофокусу нужен 1–2 секунды';

  // Свежие кадры: расписание через requestVideoFrameCallback синхронно
  // с конвейером камеры — декодер не тратит попытки на устаревший кадр
  const scheduleTick = (video.requestVideoFrameCallback
    ? () => { try { video.requestVideoFrameCallback(() => tick()); } catch (e) { setTimeout(tick, 100); } }
    : () => setTimeout(tick, 100));

  let frameNo = 0;
  let hintShown = false;
  let resShown = false;
  const tick = async () => {
    if (gymPassScanStop) return;
    if (video.readyState < 2) { scheduleTick(); return; }
    if (!resShown && video.videoWidth) {
      resShown = true;
      gymScanStatus('Ищем штрихкод…');
    }
    if (frameNo > 0 && frameNo % 20 === 0) nudgeFocus(track);
    const zone = drawVideoZone(video, zoneCtx);
    // Свой декодер — каждый кадр
    let value = decodeEAN13Profile(zone, true);
    if (!value && frameNo % 3 === 1) value = decodeEAN13(zone);
    if (!value && frameNo % 4 === 2) value = decodeEAN13(rotateCanvas90(zone, rotEanCtx));
    if (detector) {
      if (!value) value = await detectOn(zone);
      if (!value && frameNo % 6 === 5) value = await detectOn(video);
    }
    frameNo++;
    if (value) return finishGymScan(value);
    if (!hintShown && frameNo > 60) { hintShown = true; gymScanStatus(SCAN_HINT); }
    scheduleTick();
  };
  tick();
}

function stopGymPassScan() {
  gymPassScanStop = true;
  if (gymPassStream) {
    gymPassStream.getTracks().forEach(t => t.stop());
    gymPassStream = null;
  }
  profAvgBand.fill(null);
  const ov = document.getElementById('gym-pass-scan-overlay');
  if (ov) ov.remove();
}

function manualGymPassInput() {
  const v = prompt('Номер со штрихкода карточки:');
  if (!v || !v.trim()) return;
  saveGymPass(v.trim());
  persist();
  showGymPass(v.trim());
}

// Запасной путь: фото из системной камеры — честный автофокус и экспозиция
async function gymPassPhoto(input) {
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;
  gymScanStatus('Разбираем фото…');
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = async () => {
    try {
      const maxSide = 1600;
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const cx = c.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      if (gymPassScanStop) return;

      if ('BarcodeDetector' in window) {
        try {
          const det = new BarcodeDetector({ formats: ['ean_13','ean_8','upc_a','upc_e','code_39','code_128','itf','codabar','qr_code'] });
          const found = await det.detect(c);
          if (found && found.length) return finishGymScan(found[0].rawValue);
        } catch (e) {}
      }

      let own = decodeEAN13Profile(c, false);
      if (!own) own = decodeEAN13(c);
      if (own) return finishGymScan(own);
      for (const ang of [-20, -10, 10, 20]) {
        if (gymPassScanStop) return;
        own = decodeEAN13(rotateCanvasAngle(c, ang));
        if (own) return finishGymScan(own);
      }
      // Фото берётся собственным декодером и нативным детектором.
      // Сообщаем об ошибке мягко: чаще всего код просто не попал в кадр
      gymScanStatus('На фото не видно кода — сними ближе, без бликов, или введи вручную');
    } catch (e) {
      gymScanStatus('Не удалось разобрать фото — попробуй ещё раз');
    }
  };
  img.onerror = () => { URL.revokeObjectURL(url); gymScanStatus('Не удалось открыть фото'); };
  img.src = url;
}

// ============ SETTINGS, IMPORT/EXPORT ============
function openSettings() {
  openModal(`
    <style>
      .set-row { display:flex; align-items:center; justify-content:space-between; padding:14px 2px; border-bottom:1px solid var(--border); cursor:pointer; font-size:16px; }
      .set-row:active { opacity:.6; }
      .ios-switch { position:relative; width:51px; height:31px; border-radius:16px; background:#39393d; transition:background .2s ease; flex-shrink:0; }
      .ios-switch::after { content:''; position:absolute; top:2px; left:2px; width:27px; height:27px; border-radius:50%; background:#fff; transition:transform .2s ease; box-shadow:0 2px 4px rgba(0,0,0,.4); }
      .ios-switch.on { background:#34c759; }
      .ios-switch.on::after { transform:translateX(20px); }
    </style>
    <div class="set-row" onclick="toggleHaptic()">
      <span>Виброотклик</span>
      <span id="haptic-switch" class="ios-switch ${isHapticOn() ? 'on' : ''}"></span>
    </div>
    <button class="secondary" onclick="openImportFromText()">Импорт из текста (дневник)</button>
    <button class="secondary" onclick="exportData()">Экспорт в JSON</button>
    <button class="secondary" onclick="document.getElementById('imp-file').click()">Импорт из JSON</button>
    <input id="imp-file" type="file" accept=".json,application/json" style="display:none" onchange="importData(this)">
    <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
    <p class="muted">Всего тренировок: ${state.trainings.length}</p>
    <p class="muted">Аккаунт: ${escapeHtml(currentUser ? currentUser.email : '—')}</p>
    <button class="secondary" onclick="signOut()">Выйти из аккаунта</button>
    <button class="secondary danger" onclick="clearAll()">Удалить все данные</button>
    <div class="modal-actions"><button onclick="closeModal()">Закрыть</button></div>
  `);
}
function exportData() {
  const blob = new Blob([JSON.stringify({ trainings: state.trainings, version: 1 }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `skfit-${localIsoDate()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); // отсрочка: мгновенный revoke в части браузеров отменяет загрузку
}
function validateImportTrainings(list) {
  const accepted = [];
  const seen = new Set();
  let skipped = 0;
  const validDate = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y, m, d] = value.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  };

  for (const t of list) {
    if (!t || typeof t !== 'object' || Array.isArray(t) ||
        !isSafeRecordId(t.id) ||
        !validDate(t.date) ||
        (t.exercises != null && !Array.isArray(t.exercises))) {
      skipped++;
      continue;
    }
    if (seen.has(t.id)) { skipped++; continue; }

    let nestedValid = true;
    for (const ex of (t.exercises || [])) {
      if (!ex || typeof ex !== 'object' || Array.isArray(ex) ||
          typeof ex.name !== 'string' || !ex.name.trim() || ex.name.length > 200 ||
          (ex.sets != null && !Array.isArray(ex.sets))) {
        nestedValid = false;
        break;
      }
      for (const set of (ex.sets || [])) {
        if (!set || typeof set !== 'object' || Array.isArray(set)) {
          nestedValid = false;
          break;
        }
      }
      if (!nestedValid) break;
    }
    if (!nestedValid) { skipped++; continue; }
    seen.add(t.id);
    accepted.push(t);
  }
  return { trainings: sanitizeTrainings(accepted), skipped };
}

function importData(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
  if (f.size > MAX_IMPORT_BYTES) {
    alert('Файл слишком большой. Максимальный размер — 5 МБ.');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => alert('Не удалось прочитать файл. Попробуй выбрать его ещё раз.');
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data || typeof data !== 'object' || Array.isArray(data) ||
          !Array.isArray(data.trainings)) {
        throw new Error('ожидается JSON-объект с массивом trainings');
      }
      if (data.trainings.length > 10000) throw new Error('слишком много тренировок (максимум 10 000)');
      const result = validateImportTrainings(data.trainings);
      const imported = result.trainings;
      const skipped = result.skipped;
      const message = skipped
        ? `Заменить текущие данные на ${imported.length} корректных тренировок? Некорректных или повторяющихся записей будет пропущено: ${skipped}.`
        : `Заменить текущие данные на ${imported.length} тренировок?`;
      showConfirm(message, { danger: true }).then(ok => {
        if (!ok) return;
        // Изменяем состояние только после полной проверки и подтверждения.
        tombstoneMissing(imported);
        state.trainings = imported;
        persist();
        closeModal();
        render();
        alert(`Импортировано тренировок: ${imported.length}. Пропущено: ${skipped}.`);
      });
    } catch (err) {
      alert('Ошибка импорта: ' + err.message);
    } finally {
      input.value = '';
    }
  };
  reader.readAsText(f);
}
function clearAll() {
  showConfirm('Удалить ВСЕ данные? Необратимо.', { danger: true }).then(ok => {
    if (!ok) return;
    if (!state.tombstones) state.tombstones = [];
    for (const t of state.trainings) addTombstone(t.id);
    haptic([20, 60, 20]);
    state.trainings = []; persist(); closeModal(); goHome();
  });
}

function openImportFromText() {
  openModal(`
    <h2>Импорт из текста</h2>
    <p class="muted" style="font-size:13px">Вставь свой дневник в формате:<br><code style="font-size:11px;color:#aaa">14.10 вес - 86,4<br><br>Грудь-бицепс<br>Жим лежа 40/60/60/60*8</code></p>
    <form onsubmit="event.preventDefault(); doImportFromText();">
      <textarea id="import-text" style="width:100%;height:200px;background:var(--bg-3);color:var(--fg);border:none;border-radius:10px;padding:12px;font-family:monospace;font-size:13px" placeholder="Вставь сюда..."></textarea>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Импортировать</button>
      </div>
    </form>
  `);
}
function doImportFromText() {
  const text = $('#import-text').value; const parsed = parseTrainingText(text);
  if (!parsed.length) { alert('Не удалось распознать тренировки'); return; }
  showConfirm(`Найдено ${parsed.length} тренировок. Добавить их к текущим?`).then(ok => {
    if (!ok) return;
    parsed.forEach(t => { if (!t.createdAt) t.createdAt = new Date().toISOString(); });
    state.trainings.push(...parsed); persist(); closeModal(); render(); alert(`Добавлено тренировок: ${parsed.length}`);
  });
}

function parseTrainingText(text) {
  const trainings = []; const lines = text.split('\n').map(l => l.trim()); let i = 0; const year = new Date().getFullYear();
  while (i < lines.length) {
    const line = lines[i]; const m = line.match(/^(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?\s+вес\s*[-–]\s*([\d,\.]+)/i);
    if (!m) { i++; continue; }
    const [, day, month, yr, wStr] = m;
    const y = yr ? (yr.length === 2 ? 2000 + +yr : +yr) : year;
    const date = `${y}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    const bodyWeight = parseFloat(wStr.replace(',', '.')); i++;
    while (i < lines.length && !lines[i]) i++;
    if (i >= lines.length) break;
    const title = lines[i]; i++;
    const exercises = [];
    while (i < lines.length) {
      const L = lines[i]; if (!L) { i++; continue; }
      if (/^\d{1,2}\.\d{1,2}.*вес\s*[-–]/i.test(L)) break;
      const ex = parseExerciseLine(L); if (ex) exercises.push(ex); i++;
    }
    trainings.push({ id: uid(), date, bodyWeight, title: formatTitle(title), exercises });
  }
  return trainings;
}

function parseExerciseLine(line) {
  let m = line.match(/^Бег\s+([\d\/]+)/i);
  if (m) {
    const dists = m[1].split('/').map(d => parseInt(d, 10)).filter(d => d);
    return { id: uid(), name: 'Бег', sets: dists.map(d => ({ id: uid(), weight: null, reps: null, distance: d, notes: null })) };
  }
  m = line.match(/^(.+?)\s+([\d,\.\/]+)\*([\d\/]+)(?:\s+(.+))?$/);
  if (m) {
    const name = m[1].trim(); const weights = m[2].split('/').map(w => parseFloat(w.replace(',', '.'))).filter(w => !isNaN(w)); const reps = m[3].split('/').map(r => parseInt(r)).filter(r => !isNaN(r)); const sets = [];
    if (weights.length === reps.length) { for (let k = 0; k < weights.length; k++) sets.push({ id: uid(), weight: weights[k], reps: reps[k], distance: null, notes: null }); } 
    else if (reps.length === 1) { for (const w of weights) sets.push({ id: uid(), weight: w, reps: reps[0], distance: null, notes: null }); } 
    else { return null; }
    return { id: uid(), name, sets };
  }
  m = line.match(/^(.+?)\s+(\d+)\/(\d+)(?:\s+(.+))?$/);
  if (m) {
    return { id: uid(), name: m[1].trim(), sets: [ { id: uid(), weight: null, reps: parseInt(m[2]), distance: null, notes: null }, { id: uid(), weight: null, reps: parseInt(m[3]), distance: null, notes: null } ] };
  }
  m = line.match(/^(.+?)\s+\/\*\d*$/);
  if (m) return { id: uid(), name: m[1].trim(), sets: [] };
  if (/^[А-Яа-яЁёA-Za-z0-9\s\-]+$/.test(line) && line.length < 60) return { id: uid(), name: line.trim(), sets: [] };
  return null;
}

// ============ INIT ============
initGestures();
initAuth();
restoreTimer();

// Перерисовка календаря при повороте экрана: iOS Safari не пересчитывает
// размер ячеек с aspect-ratio внутри грида при смене ориентации —
// календарь остаётся растянутым, пока месяц не перелистнут (полный render).
// При изменении ширины окна пересоздаём только карточку календаря:
// прокрутка и остальной экран не трогаются
let lastWindowW = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth === lastWindowW) return; // изменение только высоты — это панель URL, не поворот
  lastWindowW = window.innerWidth;
  if (state.view !== 'home') return;
  const card = document.getElementById('calendar-card');
  if (card) card.outerHTML = getHeatmap();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (state.timer && state.timer.deadline) renderTimer();
    if (currentUser) syncFromCloud(); // подтягиваем облако при возврате в приложение
  }
});

// Интернет вернулся — сразу догружаем накопленные офлайн-изменения
window.addEventListener('online', () => { if (currentUser) syncFromCloud(); });

render();

// ============ ОБЁРТКИ ПЕРЕХОДОВ (правка 3) ============
// Каждый переход на экран запоминает снимок текущего — для свайпа назад.
// Обёртка не ломает сигнатуры: аргументы проходят насквозь
(function () {
  const navFns = ['openAllTrainings', 'openPrograms', 'openProgramsList', 'openProgramDetail',
                  'openPlanScreen', 'openTraining', 'openExercise', 'showProgress',
                  'startProgramWorkout', 'handleAddTraining', 'repeatTraining', 'nextSetFromTimer'];
  for (const fn of navFns) {
    const orig = window[fn];
    if (typeof orig !== 'function') { console.warn('nav wrap: нет функции', fn); continue; }
    window[fn] = function (...args) { pushNav(); return orig.apply(this, args); };
  }
})();
