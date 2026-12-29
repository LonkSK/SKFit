// Авторизация, локальное хранилище, миграция и облачная синхронизация Supabase.
// Скрипт загружается до app.js; функции обращаются к state/render только при вызове.
// sanitizePlanRef предоставляется модулем programs.js, загружаемым раньше.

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
// Запрет преждевременной отправки JSON-замены до чтения облачных записей.
let cloudReplacementReady = false;
// Запись разрешается только после успешного чтения и объединения облачного состояния
// для текущей авторизационной сессии.
let cloudSyncReadyGeneration = null;
// Снимок последней сохранённой версии: persistLocal сверяет с ним
// и ставит метку updatedAt только реально изменившимся тренировкам
let localShadow = null;

// ============ САНИТАЙЗЕР ДАННЫХ ============
// Старые названия, которые уже могли попасть в локальный кэш и историю тренировок.
// Нормализуем их при любом чтении данных, чтобы устаревшая локальная копия
// не могла вернуть прежние имена в облако при следующем объединении.
// Временная совместимость для локальных кэшей устройств, которые ещё не
// открывали приложение после миграции названий. Удалить после проверки всех устройств.
const LEGACY_EXERCISE_NAMES = Object.freeze({
  'Z-штанга на бицепс сидя': 'Подъём EZ-штанги',
  'Бег': 'Беговая дорожка',
  'Гантели на бицепс сидя на скамье из виса': 'Концентрированный подъём гантели',
  'Жим гантелей на скамье в +3': 'Жим гантелей на наклонной скамье',
  'Жим от груди сидя в тренажере': 'Жим в тренажёре',
  'Жим штанги 45°': 'Жим штанги на наклонной скамье',
  'Молоточки стоя': 'Молотки',
  'Сведение рук перед собой сидя в тренажере': 'Сведение рук в тренажёре',
  'Бабочка стоя': 'Махи гантелями в стороны',
  'Подъем Z-штанги перед собой тяга плечи': 'Тяга EZ-грифа к подбородку',
  'Подъем гантели перед собой на прямой руке': 'Махи гантелями перед собой',
  'Тяга гантели к груди на четвереньках на доске поручно': 'Тяга гантели одной рукой',
  'Жим гантели сидя на скамье трицепс вверх': 'Французский жим с гантелью из-за головы',
  'Пресс': 'Скручивания',
  'Развод гантелей лёжа на доске': 'Разведение гантелей лёжа',
  'Трицепс стоя на четвереньках на доске гантеля': 'Разгибание руки с гантелью в наклоне',
  'Тяга вниз на тренажере трицепс': 'Разгибание рук на верхнем блоке',
  'Тяга вниз на тренажёре трицепс': 'Разгибание рук на верхнем блоке',
  'Тяга к груди сидя': 'Тяга верхнего блока',
  'Тяга к поясу сидя на тренажере': 'Горизонтальная тяга в рычажном тренажёре',
  'Коньки': 'Катание на коньках',
  'Бицепс сидя в тренажере': 'Сгибание рук на скамье Скотта',
  'Присед': 'Приседания со штангой',
  'Пресс тренажер': 'Скручивания в тренажёре'
});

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
          name: LEGACY_EXERCISE_NAMES[e.name] || e.name,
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
function cloudReplacementKey() { return currentUser ? `skfit_replace_${currentUser.id}` : null; }
function markCloudReplacement() {
  cloudReplacementReady = false;
  const key = cloudReplacementKey();
  if (!key) return true;
  try {
    localStorage.setItem(key, '1');
    return true;
  } catch (e) {
    console.error('could not mark cloud replacement', e);
    alert('Не удалось сохранить отметку замены для облака. Импорт отменён.');
    return false;
  }
}
function isCloudReplacementPending() {
  const key = cloudReplacementKey();
  try { return !!key && localStorage.getItem(key) === '1'; } catch (e) { return false; }
}
function clearCloudReplacement() {
  cloudReplacementReady = false;
  const key = cloudReplacementKey();
  if (key) { try { localStorage.removeItem(key); } catch (e) {} }
}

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
  // Гостевые тренировки хранятся под STORAGE_KEY. Их нужно восстановить,
  // если Supabase недоступен, сессии нет или проверка сессии завершилась ошибкой.
  if (!sb) {
    loadLocal();
    authReady = true;
    render();
    return;
  }
  try {
    const { data } = await sb.auth.getSession();
    if (data && data.session && data.session.user) {
      currentUser = data.session.user;
      authGeneration++;
      cloudSyncReadyGeneration = null;
      localRevision++;
      loadLocal();
      render();
      syncFromCloud();
    } else {
      loadLocal();
    }
  } catch (e) {
    console.error('auth check error', e);
    // Ошибка проверки авторизации не должна скрывать локальные данные гостя.
    loadLocal();
  }
  authReady = true;
  render();
}

function loadLocal() {
  // При смене аккаунта нельзя оставлять в памяти записи или tombstones
  // предыдущего пользователя, даже если у нового ещё нет локального кэша.
  state.trainings = [];
  state.tombstones = [];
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
  // Пока читаем облако, отложенные таймеры persist() не должны отправить
  // потенциально устаревший локальный снимок.
  cloudSyncReadyGeneration = null;
  try {
    const { data, error } = await sb.from('user_state')
      .select('data, updated_at').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    // Если строка существует, но JSON имеет неожиданную форму, нельзя считать
    // облако пустым и отправлять туда локальный пустой снимок.
    if (data && (!data.data || typeof data.data !== 'object' ||
        !Array.isArray(data.data.trainings))) {
      throw new Error('В облачной записи user_state отсутствует корректный массив trainings. Запись не изменена.');
    }
    // Ответ старого запроса нельзя применять к другому аккаунту.
    if (runGeneration !== authGeneration || !currentUser || currentUser.id !== user.id) return;

    if (data && data.data && Array.isArray(data.data.trainings)) {
      const cloudTrainings = sanitizeTrainings(data.data.trainings);
      const cloudTomb = Array.isArray(data.data.tombstones) ? data.data.tombstones : [];
      const lastSyncRaw = data.data.lastSyncAt || data.updated_at;
      const lastSyncAt = lastSyncRaw ? new Date(lastSyncRaw).getTime() : Date.now();
      const accountWasInactive = Number.isFinite(lastSyncAt) &&
        Date.now() - lastSyncAt > ACCOUNT_INACTIVITY_TTL;

      if (isCloudReplacementPending()) {
        // Импорт JSON был явно подтверждён как замена: локальный список —
        // целевой. Добавляем tombstones для облачных записей, отсутствующих
        // в импорте, чтобы они не вернулись при синхронизации других устройств.
        const importedIds = new Set(state.trainings.map(t => t.id));
        const mergedTomb = new Map();
        for (const raw of [...(state.tombstones || []), ...cloudTomb]) {
          const id = typeof raw === 'string' ? raw : raw && raw.id;
          if (!id || importedIds.has(id)) continue;
          const parsedAt = raw && typeof raw === 'object' && raw.at
            ? new Date(raw.at).getTime() : Date.now();
          const at = Number.isFinite(parsedAt) ? new Date(parsedAt).toISOString() : new Date().toISOString();
          const prev = mergedTomb.get(id);
          if (!prev || new Date(at) > new Date(prev.at)) mergedTomb.set(id, { id, at });
        }
        for (const t of cloudTrainings) {
          if (!importedIds.has(t.id) && !mergedTomb.has(t.id)) {
            mergedTomb.set(t.id, { id: t.id, at: new Date().toISOString() });
          }
        }
        state.tombstones = [...mergedTomb.values()];
        normalizeTombstones();
        normalizeTitles();
        localRevision++;
        localShadow = JSON.parse(JSON.stringify({
          trainings: state.trainings, tombstones: state.tombstones, version: 1
        }));
        persistLocal();
        cloudReplacementReady = true;
      } else if (accountWasInactive) {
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
      // Облачное состояние успешно прочитано и объединено с локальным.
      // Теперь запись безопасна для последовательного сценария использования.
      cloudSyncReadyGeneration = runGeneration;
      // Даже при отсутствии изменений обновляем lastSyncAt. Push сам проверяет
      // ревизию и не снимет dirty, если пользователь изменил данные в полёте.
      const pushed = await pushToCloud();
      if (pushed && isCloudReplacementPending() &&
          runGeneration === authGeneration && currentUser && currentUser.id === user.id) {
        clearCloudReplacement();
      }
    } else if (state.trainings.length || (state.tombstones || []).length) {
      // Успешный fetch подтвердил, что облачной записи пока нет.
      cloudSyncReadyGeneration = runGeneration;
      const pushed = await pushToCloud();
      if (pushed && isCloudReplacementPending() &&
          runGeneration === authGeneration && currentUser && currentUser.id === user.id) {
        clearCloudReplacement();
      }
    } else {
      // Явная замена из JSON должна иметь приоритет над старой общей миграцией:
      // иначе пустой импорт мог бы неожиданно вернуть прежний общий дневник.
      if (!isCloudReplacementPending()) {
        await migrateFromShared(runGeneration);
      } else {
        // В облаке пока нет записи: импорт уже является полным снимком.
        cloudReplacementReady = true;
      }
      if (runGeneration === authGeneration && currentUser && currentUser.id === user.id) {
        // Миграция завершена либо облако подтвердило отсутствие записи.
        cloudSyncReadyGeneration = runGeneration;
        const pushed = await pushToCloud();
        if (pushed && isCloudReplacementPending()) clearCloudReplacement();
      }
    }
    if (runGeneration !== authGeneration || !currentUser || currentUser.id !== user.id) return;
    render();
  } catch (e) {
    console.error('cloud sync error', e);
    // Ошибка чтения облака не должна оставаться незаметной: сообщаем пользователю
    // причину и не разрешаем pushToCloud перезаписать неизвестное состояние.
    cloudSyncReadyGeneration = null;
    const details = [e && e.message, e && e.code ? 'Код: ' + e.code : '',
      e && e.details ? 'Детали: ' + e.details : '',
      e && e.hint ? 'Подсказка: ' + e.hint : ''].filter(Boolean).join('\\n');
    if (currentUser && currentUser.id === user.id && runGeneration === authGeneration) {
      alert('Вход выполнен, но тренировки из облака не загрузились. Данные в базе не изменены.\\n\\n' +
        (details || 'Неизвестная ошибка чтения облака.'));
    }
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
  // Не отправляем локальный снимок до успешного чтения облака в этой сессии.
  // При ошибке fetch данные остаются локально и будут отправлены после следующей
  // успешной синхронизации, а не затрут неизвестное облачное состояние.
  if (cloudSyncReadyGeneration !== authGeneration) return false;
  // Не позволяем persist() отправить импорт до того, как sync прочитал
  // облачный список и добавил tombstones для удаляемых облачных записей.
  if (isCloudReplacementPending() && !cloudReplacementReady) return false;
  const user = currentUser;
  const generation = authGeneration;

  // Запросы записи выполняются строго по очереди. Если аккаунт сменился,
  // задача проверит сессию перед записью и не применит чужой снимок.
  const task = async () => {
    if (generation !== authGeneration || !currentUser || currentUser.id !== user.id) return false;
    // Повторная проверка внутри очереди: пока задача ожидала предыдущую запись,
    // мог начаться новый pull и снять разрешение на отправку.
    if (cloudSyncReadyGeneration !== generation) return false;

    const revision = localRevision;
    const snapshot = JSON.parse(JSON.stringify({
      trainings: state.trainings,
      tombstones: state.tombstones || [],
      gymPass: getGymPass()
    }));

    try {
      const now = new Date().toISOString();
      const restoreIds = isCloudReplacementPending()
        ? snapshot.trainings.map(t => t.id)
        : [];
      const { data: canonicalData, error } = await sb.rpc('skfit_sync_user_state', {
        p_email: user.email || null,
        p_data: {
          trainings: snapshot.trainings,
          tombstones: snapshot.tombstones,
          gymPass: snapshot.gymPass,
          lastSyncAt: now,
          version: 1
        },
        p_restore_ids: restoreIds
      });
      if (error) throw error;

      if (generation === authGeneration && currentUser && currentUser.id === user.id &&
          canonicalData && typeof canonicalData === 'object') {
        // Сервер мог получить tombstone с другого устройства уже после
        // формирования локального снимка. Немедленно применяем его локально.
        const before = JSON.stringify({
          trainings: state.trainings,
          tombstones: state.tombstones || []
        });
        const serverTombstones = Array.isArray(canonicalData.tombstones)
          ? canonicalData.tombstones : [];
        const knownIds = tombIds();
        for (const raw of serverTombstones) {
          const id = typeof raw === 'string' ? raw : raw && raw.id;
          if (id && !knownIds.has(id)) state.tombstones.push(raw);
        }
        normalizeTombstones();
        const deletedIds = tombIds();
        state.trainings = state.trainings.filter(t => !deletedIds.has(t.id));
        const after = JSON.stringify({
          trainings: state.trainings,
          tombstones: state.tombstones || []
        });
        if (before !== after) {
          localRevision++;
          persistLocal();
          markDirty();
        }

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
  if (error) {
    // Пользователь мог нажать «Создать аккаунт», хотя уже регистрировался ранее.
    // В этом случае используем введённый пароль для обычного входа, а не
    // показываем ошибку повторной регистрации.
    const alreadyRegistered = error.code === 'user_already_exists' ||
      /already registered|already exists/i.test(error.message || '');
    if (alreadyRegistered) {
      await signIn();
      return;
    }
    return alert('Ошибка регистрации: ' + error.message);
  }
  // Если подтверждение почты выключено, сессия уже создана — входим сразу.
  // Если включено, signIn сообщит о необходимости подтвердить почту.
  await signIn();
}

async function signIn(button) {
  if (!sb) return alert('Библиотека Supabase не загрузилась');

  const emailInput = $('#auth-email');
  const passwordInput = $('#auth-password');
  const email = emailInput ? emailInput.value.trim() : '';
  const password = passwordInput ? passwordInput.value : '';
  if (!email || !password) return alert('Заполните почту и пароль');

  if (button && button.disabled) return;
  const originalText = button ? button.textContent : '';
  if (button) {
    button.disabled = true;
    button.textContent = 'Входим…';
  }

  let timeoutId;
  try {
    // signInWithPassword уже возвращает session и user.
    // Не вызываем getSession() следом: он может зависнуть на той же auth-lock.
    const result = await Promise.race([
      sb.auth.signInWithPassword({ email, password }),
      new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('Время ожидания ответа сервера истекло. Проверьте соединение и попробуйте ещё раз.')), 15000);
      })
    ]);

    if (result.error) {
      alert('Ошибка входа: ' + result.error.message);
      return;
    }

    const session = result.data && result.data.session;
    if (!session || !session.user) {
      alert('Supabase не вернул активную сессию. Попробуйте войти ещё раз.');
      return;
    }

    currentUser = session.user;
    authGeneration++;
    cloudSyncReadyGeneration = null;
    localRevision++;
    state.trainings = [];
    state.view = 'home';
    loadLocal();
    render();
    syncFromCloud();
  } catch (e) {
    console.error('signIn failed', e);
    alert('Не удалось выполнить вход: ' + (e && e.message ? e.message : 'неизвестная ошибка'));
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
    if (button) {
      button.disabled = false;
      button.textContent = originalText || 'Войти';
    }
  }
}
async function signOut(button) {
  if (!sb) {
    alert('Сервис авторизации не загрузился. Обнови приложение и попробуй ещё раз.');
    return;
  }
  if (button && button.disabled) return;

  if (button) { button.disabled = true; button.textContent = 'Выходим…'; }

  authGeneration++;
  clearTimeout(cloudSyncTimer);
  cloudReplacementReady = false;
  cloudSyncReadyGeneration = null;

  const restoreButton = () => {
    if (button) {
      button.disabled = false;
      button.textContent = 'Выйти из аккаунта';
    }
  };
  const timeout = (ms, message) => new Promise((_, reject) => {
    setTimeout(() => reject(new Error(message)), ms);
  });

  try {
    // Обычный выход через SDK. Если SDK завис на внутренней блокировке
    // (например, Web Locks), не запускаем getSession за той же блокировкой.
    await Promise.race([
      sb.auth.signOut({ scope: 'local' }).then(({ error }) => {
        if (error) throw error;
      }),
      timeout(8000, 'Supabase signOut timeout')
    ]);
  } catch (e) {
    console.error('signOut failed or timed out', e);

    // После таймаута SDK может навсегда удерживать auth lock, поэтому
    // getSession() здесь тоже способен зависнуть. Удаляем только локальный
    // persisted token текущего проекта и перезапускаем клиентский контекст.
    if (e && e.message === 'Supabase signOut timeout') {
      try {
        const projectRef = new URL(SUPABASE_URL).hostname.split('.')[0];
        const authStorageKey = `sb-${projectRef}-auth-token`;
        localStorage.removeItem(authStorageKey);
        localStorage.removeItem(authStorageKey + '-code-verifier');
        if (button) button.textContent = 'Перезапускаем…';
        window.location.reload();
        return;
      } catch (fallbackError) {
        console.error('local signOut fallback failed', fallbackError);
        restoreButton();
        alert('Не удалось завершить выход: ' + fallbackError.message);
        return;
      }
    }

    // Для штатной ошибки проверяем сессию, но и эту проверку ограничиваем
    // по времени, чтобы интерфейс никогда не оставался заблокированным.
    try {
      const result = await Promise.race([
        sb.auth.getSession(),
        timeout(4000, 'Session check timeout')
      ]);
      if (result.error) throw result.error;
      if (result.data && result.data.session && result.data.session.user) {
        currentUser = result.data.session.user;
        loadLocal();
        restoreButton();
        render();
        syncFromCloud();
        alert('Не удалось выйти из аккаунта: ' + e.message);
        return;
      }
    } catch (checkError) {
      console.error('session check after signOut failed', checkError);
    }

    // Если SDK подтвердил отсутствие сессии, либо проверить её невозможно,
    // используем тот же безопасный локальный сброс и перезапуск.
    try {
      const projectRef = new URL(SUPABASE_URL).hostname.split('.')[0];
      const authStorageKey = `sb-${projectRef}-auth-token`;
      localStorage.removeItem(authStorageKey);
      localStorage.removeItem(authStorageKey + '-code-verifier');
      if (button) button.textContent = 'Перезапускаем…';
      window.location.reload();
      return;
    } catch (fallbackError) {
      restoreButton();
      alert('Не удалось завершить выход: ' + fallbackError.message);
      return;
    }
  }

  // Успешный выход через Supabase SDK.
  currentUser = null;
  state.trainings = [];
  state.tombstones = [];
  localShadow = null;
  state.currentTrainingId = null;
  state.currentExerciseId = null;
  state.view = 'home';
  loadLocal();
  closeModal();
  render();
}
