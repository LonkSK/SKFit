// ============ STATE & CORE LOGIC ============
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

function timerSlotAfterSet(setId) {
  const anchor = state.timer && state.timer.anchorSetId;
  return anchor === setId ? '<div id="rest-timer-slot"></div>' : '';
}
function timerSlotAtBottom(e) {
  const anchor = state.timer && state.timer.anchorSetId;
  const pos = anchor ? e.sets.findIndex(s => s.id === anchor) : -1;
  return (pos < 0 || pos >= e.sets.length - 1) ? '<div id="rest-timer-slot"></div>' : '';
}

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
