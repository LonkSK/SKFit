// ============ STATE & TEMPLATES ============
const STORAGE_KEY = 'skfit_v1';

const exercisesByGroup = {
  "Грудь": [
    "Жим от груди сидя в тренажере",
    "Жим штанги лежа",
    "Жим штанги 45°",
    "Пуловер",
    "Развод гантелей лёжа на доске",
    "Сведение рук перед собой сидя в тренажере"
  ],
  "Бицепс": [
    "Бицепс сидя в тренажере",
    "Гантели на бицепс сидя на скамье из виса",
    "Молоточки сидя",
    "Молоточки стоя",
    "Z-штанга на бицепс сидя",
    "Z-штанга на бицепс стоя"
  ],
  "Спина": [
    "Гиперэкстензия",
    "Подтягивания",
    "Становая",
    "Тяга к груди сидя",
    "Тяга штанги к поясу стоя",
    "Шраги"
  ],
  "Трицепс": [
    "Жим гантели сидя на скамье трицепс вверх",
    "Трицепс стоя на четвереньках на доске гантеля",
    "Тяга вниз на тренажере трицепс",
    "Французский жим"
  ],
  "Плечи": [
    "Бабочка стоя",
    "Жим гантелей сидя",
    "Жим штанги стоя",
    "Подъем гантели перед собой на прямой руке",
    "Подъем Z-штанги перед собой тяга плечи"
  ],
  "Ноги": [
    "Выпады с гантелями",
    "Задний квадрицепс в тренажере",
    "Икры",
    "Передний квадрицепс в тренажере",
    "Присед"
  ],
  "Пресс": [
    "Планка",
    "Пресс"
  ]
};

// Упражнения, предлагаемые в каждой тренировке независимо от типа
const universalExercises = {
  "Кардио": ["Бег", "Пресс", "Скакалка"]
};

// ============ МЕДИА И ОПИСАНИЯ УПРАЖНЕНИЙ ============
// Анимации лежат в репозитории: assets/exercises/<img>.gif
// Если файла нет — в превью показывается только описание.
const exerciseMedia = {
  "Жим от груди сидя в тренажере": { img: "chest-press-machine", desc: "Сядь в тренажёр, возьмись за рукояти на уровне груди. Жми от себя до почти прямых рук и плавно возвращай. Плечи и спина прижаты к спинке." },
  "Жим штанги лежа": { img: "bench-press-flat", desc: "Лягте на скамью так, чтобы глаза были под грифом. Поставьте ступни на пол, возьмитесь чуть шире плеч и сохраните прогиб в пояснице. Снимите штангу, на вдохе опустите её к нижней части груди (на уровне сосков) с локтями под ~45°, а на выдохе выжмите вверх по небольшой дуге к глазам, фиксируя прямые локти в верхней точке." },
  "Жим штанги 45°": { img: "bench-press-incline", desc: "На скамье с наклоном 45° жми штангу вверх перед плечами. Акцент на верх груди." },
  "Пуловер": { img: "pullover", desc: "Лёжа держи гантель над грудью на прямых руках и опускай за голову, растягивая грудные. Верни обратно тем же путём." },
  "Развод гантелей лёжа на доске": { img: "dumbbell-fly", desc: "Лёжа разводи гантели в стороны до лёгкого растяжения и сводите обратно. Локти чуть согнуты всё движение." },
  "Сведение рук перед собой сидя в тренажере": { img: "pec-deck", desc: "Сидя в тренажёре сводите рукояти перед грудью, задержись на секунду и плавно верни. Грудь расправлена." },
  "Бицепс сидя в тренажере": { img: "biceps-machine", desc: "Сядь в тренажёр, положи руки на подушки. Сгибай локти, поднимая рычаг, и плавно опускай." },
  "Гантели на бицепс сидя на скамье из виса": { img: "dumbbell-curl-seated", desc: "Сидя на скамье, руки с гантелями свободно свисают. Сгибай локти, поднимая гантели, без раскачки корпуса." },
  "Молоточки сидя": { img: "hammer-curl-seated", desc: "Сидя поднимай гантели нейтральным хватом (ладони внутрь). Нагружает бицепс и брахиалис." },
  "Молоточки стоя": { img: "hammer-curl-standing", desc: "Стоя поднимай гантели нейтральным хватом — вместе или попеременно. Корпус не раскачивай." },
  "Z-штанга на бицепс сидя": { img: "ez-bar-curl-seated", desc: "Сидя сгибай руки с Z-штангой. Локти прижаты, корпус неподвижен." },
  "Z-штанга на бицепс стоя": { img: "ez-bar-curl-standing", desc: "Стоя поднимай Z-штангу сгибанием локтей. Локти у корпуса, без раскачки." },
  "Гиперэкстензия": { img: "hyperextension", desc: "Лёг лицом вниз на тренажёр, ноги закреплены. Поднимай корпус до прямой линии с ногами, без переразгибания в пояснице." },
  "Подтягивания": { img: "pull-ups", desc: "Возьмись за перекладину хватом чуть шире плеч. Подтянись, выводя грудь к перекладине, и плавно опустись." },
  "Становая": { img: "deadlift", desc: "Наклонись к штанге с прямой спиной, возьмись и встань, разгибая таз и колени. Спина прямая всё движение." },
  "Тяга к груди сидя": { img: "lat-pulldown", desc: "Сидя в тренажёре тяни рукоять к верхней части груди, сводя лопатки. Верни плавно." },
  "Тяга штанги к поясу стоя": { img: "barbell-row", desc: "Наклонись с прямой спиной и тяни штангу к поясу, отводя локти назад. Корпус стабилен." },
  "Шраги": { img: "shrugs", desc: "Держи вес в прямых руках и поднимай плечи к ушам, затем плавно опускай. Руки не сгибаются." },
  "Жим гантели сидя на скамье трицепс вверх": { img: "overhead-triceps-extension", desc: "Сидя держи гантель над головой на прямых руках. Опускай за голову, сгибая локти, и выжимай обратно." },
  "Трицепс стоя на четвереньках на доске гантеля": { img: "triceps-kickback", desc: "В упоре на скамье отводи гантель назад, разгибая руку до конца. Работает только локоть." },
  "Тяга вниз на тренажере трицепс": { img: "triceps-pushdown", desc: "Стоя у блока жми рукоять вниз, разгибая руки до полного выпрямления. Локти прижаты к корпусу." },
  "Французский жим": { img: "french-press", desc: "Лёжа опускай штангу или гантель ко лбу, сгибая локти, и разгибай обратно. Локти смотрят вверх." },
  "Бабочка стоя": { img: "lateral-raise", desc: "Стоя разводи руки в стороны до уровня плеч, слегка согнув локти, и плавно опускай." },
  "Жим гантелей сидя": { img: "dumbbell-shoulder-press", desc: "Сидя выжимай гантели над головой до почти прямых рук и опускай до уровня ушей. Спина прижата к скамье." },
  "Жим штанги стоя": { img: "barbell-shoulder-press", desc: "Стоя выжимай штангу над головой от плеч. Корпус не отклоняй назад, живот напряжён." },
  "Подъем гантели перед собой на прямой руке": { img: "front-raise", desc: "Стоя поднимай прямую руку с гантелью перед собой до уровня плеч и плавно опускай." },
  "Подъем Z-штанги перед собой тяга плечи": { img: "ez-bar-front-raise", desc: "Держи Z-штангу перед собой и поднимай на прямых руках до уровня плеч. Корпус неподвижен." },
  "Выпады с гантелями": { img: "lunges", desc: "Шагни вперёд и опускай заднее колено к полу, передняя нога под углом 90°. Вернись и меняй ногу." },
  "Задний квадрицепс в тренажере": { img: "leg-curl", desc: "Лёг лицом вниз на скамью, заводи пятки к ягодицам, сгибая колени, и плавно возвращай." },
  "Икры": { img: "calf-raise", desc: "Встань носками на платформу и поднимайся на носки до максимума, затем опускайся ниже уровня ступней." },
  "Передний квадрицепс в тренажере": { img: "leg-extension", desc: "Сидя в тренажёре разгибай колени, поднимая рычаг, до полного выпрямления ног. Опускай плавно." },
  "Присед": { img: "squat", desc: "Опускайся, отводя таз назад, до параллели бедра с полом. Спина прямая, колени по линии стоп. Вставай через пятки." },
  "Планка": { img: "plank", desc: "Упор на предплечья и носки, тело — прямая линия. Держи напряжение корпуса, не провисая в пояснице." },
  "Пресс": { img: "crunches", desc: "Лёжа на спине скручивай корпус, отрывая лопатки от пола. Подбородок не тяни к груди." },
  "Бег": { img: "running", desc: "Беги в спокойном темпе, дыша ровно. Корпус слегка вперёд, шаги мягкие." },
  "Скакалка": { img: "jump-rope", desc: "Прыгай на носках невысоко, вращай скакалку кистями. Держи темп ровным." }
};

function getExerciseDesc(name) {
  const m = exerciseMedia[name];
  return m ? m.desc : 'Описание для этого упражнения пока не добавлено.';
}

// Типы тренировок, доступные при создании
const TRAINING_TYPES = ["Грудь - Бицепс", "Спина - Трицепс", "Грудь - Плечи", "Ноги - Бицепс", "Спина - Плечи", "Ноги - Трицепс"];

// Единый формат названий: пробелы нормализованы, тире всегда " - ",
// каждая часть начинается с большой буквы
function formatTitle(title) {
  return String(title || '')
    .replace(/\s+/g, ' ').trim()
    .replace(/\s*[-–—]\s*/g, ' - ')
    .split(' - ')
    .map(part => part.trim() ? part.trim().charAt(0).toUpperCase() + part.trim().slice(1) : '')
    .filter(Boolean)
    .join(' - ');
}

// Типы тренировок, доступные по нормализованному названию
const TEMPLATES_BY_TITLE = {};
for (const t of TRAINING_TYPES) {
  TEMPLATES_BY_TITLE[formatTitle(t)] = true;
}

const state = {
  trainings: [],
  view: 'home',
  currentTrainingId: null,
  currentExerciseId: null,
  timer: { deadline: null, total: 0, intervalId: null },
  progressExercise: null,
  modal: null,
  calendarDate: new Date(),
};

// ============ UTILS ============
const $ = (sel, root = document) => root.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function formatDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  const days = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
  const months = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatShortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  const months = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ============ ГЛОБАЛЬНЫЙ ОТКЛИК КНОПОК ============
// Одно правило на все кнопки приложения: нажатие чуть утапливает
// и притемняет кнопку, возврат плавный. Работает и для будущих кнопок.
(function () {
  const s = document.createElement('style');
  s.id = 'global-button-press';
  s.textContent = `
    button {
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
      transition: transform .08s ease, filter .08s ease, opacity .08s ease !important;
    }
    button:active { transform: scale(0.97); filter: brightness(0.8); }
    button:disabled { opacity: .5; transform: none; filter: none; }
  `;
  document.head.appendChild(s);
})();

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

// Кэш в localStorage — свой на каждый аккаунт
function cacheKey() { return currentUser ? `skfit_v1_${currentUser.id}` : STORAGE_KEY; }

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
      loadLocal();
      render();
      syncFromCloud();
    }
  } catch (e) { console.error('auth check error', e); }
  authReady = true;
  render();
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(cacheKey());
    if (raw) {
      state.trainings = JSON.parse(raw).trainings || [];
      normalizeTitles();
    }
  } catch (e) { console.error('load error', e); }
}

// Локальный кэш: работает мгновенно и офлайн
function persistLocal() {
  try {
    localStorage.setItem(cacheKey(), JSON.stringify({ trainings: state.trainings, version: 1 }));
  } catch (e) { console.error('save error', e); }
}

// persist вызывается из всех мест изменения данных
function persist() {
  persistLocal();
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(pushToCloud, 1500); // дебаунс: не спамим базу на каждое нажатие
}

async function syncFromCloud() {
  if (!sb || !currentUser) return;
  try {
    const { data, error } = await sb.from('user_state')
      .select('data').eq('user_id', currentUser.id).maybeSingle();
    if (error) throw error;
    if (data && data.data && Array.isArray(data.data.trainings)) {
      // облако — источник истины при старте
      state.trainings = data.data.trainings;
      normalizeTitles();
      persistLocal();
      // пропуск подтягиваем с аккаунта, только если на устройстве его нет:
      // так код, отсканированный офлайн, не перетирается облачным
      if (data.data.gymPass && !getGymPass()) saveGymPass(data.data.gymPass);
      render();
    } else if (state.trainings.length) {
      // в облаке пусто — выгружаем локальные данные
      pushToCloud();
    } else {
      await migrateFromShared();
    }
  } catch (e) {
    console.error('cloud sync error', e);
    // офлайн или ошибка сети — приложение продолжает работать на localStorage
  }
}

// Одноразовая миграция: переносим общие данные из старой таблицы app_state в аккаунт
async function migrateFromShared() {
  if (!sb || !currentUser) return;
  if (localStorage.getItem(MIGRATION_MARKER)) return;
  try {
    const { data, error } = await sb.from('app_state')
      .select('data').eq('id', MIGRATION_ID).maybeSingle();
    localStorage.setItem(MIGRATION_MARKER, '1'); // в любом случае больше не спрашиваем
    if (error) return;
    if (data && data.data && Array.isArray(data.data.trainings) && data.data.trainings.length) {
      if (!confirm(`Найдены общие данные (${data.data.trainings.length} тренировок). Перенести их в этот аккаунт?`)) return;
      state.trainings = data.data.trainings;
      normalizeTitles();
      persistLocal();
      await pushToCloud();
      render();
    }
  } catch (e) { console.error('migration error', e); }
}

async function pushToCloud() {
  if (!sb || !currentUser) return;
  try {
    await sb.from('user_state').upsert({
      user_id: currentUser.id,
      email: currentUser.email || null,
      data: { trainings: state.trainings, gymPass: getGymPass(), version: 1 },
      updated_at: new Date().toISOString()
    });
  } catch (e) { console.error('cloud push error', e); }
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
  state.trainings = [];
  state.view = 'home';
  loadLocal();
  render();
  syncFromCloud();
}

async function signOut() {
  if (!sb) return;
  try { await sb.auth.signOut(); } catch (e) { console.error('signout error', e); }
  currentUser = null;
  state.trainings = [];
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
    if (ex && ex.sets.length) return { date: t.date, sets: ex.sets };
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

function getHeatmap() {
  const d = state.calendarDate;
  const year = d.getFullYear();
  const month = d.getMonth();
  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  const now = new Date();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
  const todayDay = now.getDate();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const activeDates = {}; // day -> trainingId
  state.trainings.forEach(t => {
    const [y, m, dd] = t.date.split('-');
    if (parseInt(y) === year && parseInt(m) === month + 1) {
      activeDates[parseInt(dd)] = t.id;
    }
  });

  let html = '<div class="heatmap-grid">';
  const firstDay = new Date(year, month, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  for (let i = 0; i < offset; i++) {
    html += '<div class="heatmap-cell" style="background:transparent"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const isActive = activeDates[day];
    const isToday = isCurrentMonth && day === todayDay;
    let cls = 'heatmap-cell';
    if (isActive) cls += ' active';
    if (isToday) cls += ' today';
    const onClick = isActive ? ` onclick="openWorkoutPreview('${isActive}')"` : '';
    html += `<div class="${cls}"${onClick}>${day}</div>`;
  }
  html += '</div>';

  return `
    <div class="heatmap-card" id="calendar-card">
      <div class="calendar-header">
        <div class="calendar-title">${monthNames[month]} ${year}</div>
        <button class="calendar-today-btn" style="visibility:${isCurrentMonth ? 'hidden' : 'visible'}" onclick="goToTodayMonth()">Сегодня</button>
      </div>
      <div class="calendar-weekdays">
        <div>Пн</div><div>Вт</div><div>Ср</div><div>Чт</div><div>Пт</div><div>Сб</div><div>Вс</div>
      </div>
      ${html}
    </div>
  `;
}

function goToTodayMonth() {
  state.calendarDate = new Date();
  render();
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
        <div class="swipe-container">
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
  renderModal();
  renderTimer();
}

function viewHome() {
  const weightDyn = getWeightDynamics();
  const heatmap = getHeatmap();
  const pr = getLatestPR();

  const sorted = [...state.trainings].sort((a, b) => new Date(b.date) - new Date(a.date));
  const recentHtml = renderTrainingList(sorted.slice(0, 3));

  const prHtml = pr 
    ? `<div class="pr-name">${escapeHtml(pr.name)}</div>
       <div class="stat-value">${pr.weight} кг</div>
       <div class="pr-date">${formatShortDate(pr.date)}</div>`
    : `<div class="stat-value">—</div><div class="stat-label">Нет данных</div>`;

  return `
    <header class="header">
      <button class="icon-btn" onclick="openGymPass()" aria-label="Пропуск в спортзал">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5v14M7.5 5v14M11 5v10M14.5 5v14M18 5v10M21 5v14"/></svg>
      </button>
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
        <div class="stat-card">
          ${prHtml}
        </div>

        <!-- Динамика веса -->
        <div class="stat-card stat-card-full weight-card">
          <div class="stat-label weight-label">Динамика веса</div>
          <div class="weight-history">${weightDyn.historyHtml}</div>
          <div class="weight-diff">${weightDyn.diffHtml}</div>
        </div>
      </div>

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
      <button class="icon-btn" onclick="goHome()">‹</button>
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
      <button class="icon-btn" onclick="backToHomeOrAll()">‹</button>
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
        <div class="swipe-container">
          <button class="delete-action" onclick="event.stopPropagation(); deleteExercise('${e.id}', this.closest('.swipe-container'))">Удалить</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'openExercise', '${e.id}')">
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
  const prev = getPreviousSetsForExercise(e.name);
  return `
    <header class="header">
      <button class="icon-btn" onclick="backToTraining()">‹</button>
      <h1>${escapeHtml(e.name)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      ${prev && prev.date !== t.date ? `
        <div class="info-card">
          <div class="info-row"><span>Прошлый раз · ${formatDate(prev.date)}</span></div>
          <div class="info-row" style="font-size:13px;color:var(--fg-2)">${prev.sets.map(setText).join(' · ')}</div>
        </div>
      ` : ''}
      <h2 class="section-title">Подходы</h2>
      ${e.sets.length === 0 ? '<p class="muted">Нет подходов</p>' : e.sets.map((s, i) => `
        <div class="swipe-container">
          <button class="delete-action" onclick="event.stopPropagation(); deleteSet('${s.id}', this.closest('.swipe-container'))">Удалить</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'editSet', '${s.id}')">
            <div class="set-index">${i + 1}</div>
            <div class="list-item-main">
              <div class="list-item-title">${setText(s)}</div>
              ${s.notes ? `<div class="list-item-sub">${escapeHtml(s.notes)}</div>` : ''}
            </div>
          </div>
        </div>
      `).join('')}
      <button class="secondary" onclick="openAddSet()">+ Добавить подход</button>
    </main>
  `;
}

function viewProgress() {
  const names = allExerciseNames();
  if (names.length === 0) {
    return `
      <header class="header">
        <button class="icon-btn" onclick="goHome()">‹</button>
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
      <button class="icon-btn" onclick="goHome()">‹</button>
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
function goHome() {
  state.view = 'home'; state.currentTrainingId = null; state.currentExerciseId = null; render();
}
function openAllTrainings() {
  state.view = 'all'; render();
}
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

function initGestures() {
  let dragStarted = false, dragBase = 0;
  document.addEventListener('touchstart', e => {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    
    isCalendarSwipe = !!e.target.closest('#calendar-card');
    isEdgeSwipe = touch.clientX < 30;

    activeSwipeElement = e.target.closest('.swipe-content');
    if (activeSwipeElement) {
      document.querySelectorAll('.swipe-content.swiped').forEach(el => {
        if (el !== activeSwipeElement) el.classList.remove('swiped');
      });
      dragBase = activeSwipeElement.classList.contains('swiped') ? -80 : 0;
    }
  }, { passive: true });

  document.addEventListener('touchmove', e => {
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
      if (x > 0) x = x * 0.3;                      // сопротивление при попытке увести вправо
      if (x < -80) x = -80 + (x + 80) * 0.3;       // сопротивление дальше полного открытия
      activeSwipeElement.style.transform = `translateX(${x}px)`;
    }
  }, { passive: false });

  document.addEventListener('touchend', e => {
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = Math.abs(touch.clientY - touchStartY);

    if (isCalendarSwipe && Math.abs(deltaX) > 40 && deltaY < 40) {
      const d = new Date(state.calendarDate);
      if (deltaX < -40) d.setMonth(d.getMonth() + 1);
      else if (deltaX > 40) d.setMonth(d.getMonth() - 1);
      state.calendarDate = d;
      render();
      isCalendarSwipe = false;
      return;
    }

    if (isEdgeSwipe && deltaX > 60 && deltaY < 60) {
      handleSwipeBack();
    }

    if (dragStarted && activeSwipeElement) {
      const el = activeSwipeElement;
      el.classList.remove('dragging');
      el.style.transform = '';
      const totalX = dragBase + deltaX;
      if (totalX < -40) el.classList.add('swiped');
      else el.classList.remove('swiped');
      suppressClickUntil = Date.now() + 400; // тап после перетаскивания не открывает строку
    } else if (activeSwipeElement && deltaY < 60) {
      // быстрый флик без перетаскивания — прежнее пороговое поведение
      if (deltaX < -40) activeSwipeElement.classList.add('swiped');
      else if (deltaX > 40) activeSwipeElement.classList.remove('swiped');
    }

    isEdgeSwipe = false;
    activeSwipeElement = null;
    dragStarted = false;
  }, { passive: true });
}

function handleSwipeBack() {
  // свайп с края сначала закрывает пропуск/сканер, потом модалки, потом экраны
  if (document.getElementById('gym-pass-scan-overlay') || document.getElementById('gym-pass-overlay')) {
    closeGymPassViews();
    return;
  }
  if (state.modal) {
    closeModal();
  } else if (state.view === 'exercise') {
    backToTraining();
  } else if (state.view === 'training') {
    backToHomeOrAll();
  } else if (state.view === 'progress' || state.view === 'all') {
    goHome();
  }
}

function handleListItemClick(ev, action, id) {
  if (Date.now() < suppressClickUntil) return;
  const content = ev.currentTarget;
  if (content.classList.contains('swiped')) {
    content.classList.remove('swiped');
    return;
  }
  if (action === 'openTraining') openTraining(id);
  else if (action === 'openExercise') openExercise(id);
  else if (action === 'editSet') editSet(id);
}

// ============ WORKOUT PREVIEW (ИЗ КАЛЕНДАРЯ) ============
function openWorkoutPreview(id) {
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
  if (!state.modal) { el.innerHTML = ''; el.classList.remove('open'); return; }
  el.innerHTML = `<div class="modal-backdrop" onclick="closeModal()"></div><div class="modal-sheet">${state.modal}</div>`;
  el.classList.add('open');
}
function openModal(content) { state.modal = content; renderModal(); }
function closeModal() { state.modal = null; renderModal(); }

// Группировка типов тренировок по первой (главной) группе мышц
function groupTemplatesByMuscle() {
  const groups = {};
  const order = [];
  for (const title of Object.keys(TEMPLATES_BY_TITLE)) {
    const group = title.split(' - ')[0].trim();
    if (!groups[group]) { groups[group] = []; order.push(group); }
    groups[group].push(title);
  }
  let html = '';
  for (const g of order) {
    html += `<optgroup label="${escapeHtml(g)}">`;
    html += groups[g].map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    html += `</optgroup>`;
  }
  return html;
}

function openAddTraining() {
  const today = new Date().toISOString().slice(0, 10);
  const templateOptions = groupTemplatesByMuscle();
  
  openModal(`
    <h2>Новая тренировка</h2>
    <form onsubmit="handleAddTraining(event)">
      <label>Выберите шаблон (или введите свой)</label>
      <select name="title" id="training-template-select" class="select" required>
        <option value="" disabled selected>Выберите тип...</option>
        ${templateOptions}
        <option value="custom">Другое...</option>
      </select>
      <input name="customTitle" id="custom-title-input" type="text" placeholder="Свое название" style="display:none; margin-bottom:16px;">
      <label>Дата</label>
      <input name="date" type="date" value="${today}" required>
      <label>Вес тела (кг)</label>
      <input name="bodyWeight" type="number" step="0.1" inputmode="decimal" placeholder="необязательно">
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Создать</button>
      </div>
    </form>
  `);
  setTimeout(() => {
    const sel = $('#training-template-select');
    sel.addEventListener('change', (e) => {
      const input = $('#custom-title-input');
      if (e.target.value === 'custom') {
        input.style.display = 'block'; input.value = ''; input.required = true; input.focus();
      } else {
        input.style.display = 'none'; input.value = ''; input.required = false;
      }
    });
  }, 100);
}

function handleAddTraining(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  let title = fd.get('title');
  if (title === 'custom') title = fd.get('customTitle').trim();
  title = formatTitle(title);
  if (!title) return;

  const newTraining = {
    id: uid(), title: title, date: fd.get('date'),
    bodyWeight: parseFloat(fd.get('bodyWeight')) || null, exercises: []
  };

  state.trainings.push(newTraining);
  persist(); closeModal();

  state.currentTrainingId = newTraining.id;
  state.view = 'training'; render();
  setTimeout(() => openAddExercise(), 300);
}

function deleteTraining(id, el) {
  if (!confirm('Удалить тренировку?')) return;
  animateRemove(el, () => {
    state.trainings = state.trainings.filter(t => t.id !== id);
    persist();
    if (state.trainings.length === 0 || state.currentTrainingId === id) goHome();
    else render();
  });
}
function updateTrainingDate(id, v) { const t = state.trainings.find(t => t.id === id); if (t) { t.date = v; persist(); render(); } }
function updateTrainingWeight(id, v) { const t = state.trainings.find(t => t.id === id); if (t) { t.bodyWeight = parseFloat(v) || null; persist(); render(); } }
function updateTrainingTitle(id, v) {
  const t = state.trainings.find(x => x.id === id);
  const formatted = formatTitle(v);
  if (t && formatted) { t.title = formatted; persist(); render(); }
}

// Свои упражнения, добавленные вручную в тренировках этого же типа.
// Известными считаются упражнения из групп словаря плюс универсальные (Кардио)
function getCustomExercisesForTitle(title) {
  const t = formatTitle(title);
  const known = new Set();
  for (const part of t.split(' - ')) {
    const list = exercisesByGroup[part.trim()];
    if (list) for (const n of list) known.add(n);
  }
  for (const list of Object.values(universalExercises)) {
    for (const n of list) known.add(n);
  }
  const current = new Set(getCurrentTraining().exercises.map(e => e.name));
  const custom = new Set();
  for (const tr of state.trainings) {
    if (formatTitle(tr.title) !== t) continue;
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

function buildExGroupRows(label, names, currentExNames) {
  const available = names.filter(n => !currentExNames.includes(n));
  if (!available.length) return '';
  let html = `<div class="ex-group-title">${escapeHtml(label)}</div>`;
  for (const n of available) {
    const idx = exPickerNames.push(n) - 1;
    const hint = exerciseMedia[n] ? '<span class="ex-option-hint">ⓘ</span>' : '';
    html += `<div class="ex-option" oncontextmenu="return false"
      ontouchstart="startExPreview(event, this, ${idx})" ontouchend="endExPreview()" ontouchcancel="endExPreview()"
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
  if (customExercises.length) recommendedRowsHTML += buildExGroupRows('Свои', customExercises, currentExNames);

  for (const g of t.title.split(' - ')) {
    const exercises = exercisesByGroup[g.trim()];
    if (!exercises) continue;
    recommendedRowsHTML += buildExGroupRows(g.trim(), exercises, currentExNames);
  }

  for (const [g, exercises] of Object.entries(universalExercises)) {
    recommendedRowsHTML += buildExGroupRows(g, exercises, currentExNames);
  }

  const allNames = allExerciseNames().filter(n => !currentExNames.includes(n));
  openModal(`
    <h2>Добавить упражнение</h2>
    ${recommendedRowsHTML ? `
      <div class="ex-group-title">Рекомендованные для «${escapeHtml(t.title)}»</div>
      <div class="ex-picker">${recommendedRowsHTML}</div>
      <p class="ex-picker-hint">Тап — добавить · долгий тап — как делать</p>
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
  // Автофокус на поле ввода только если список рекомендованных пуст,
  // иначе клавиатура закроет собой список упражнений
  if (!recommendedRowsHTML) setTimeout(() => $('input[name=name]')?.focus(), 100);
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

function startExPreview(ev, row, idx) {
  cancelExPress();
  const name = exPickerNames[idx];
  preloadExImage(name);
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    showExPreview(name);
  }, 500);
}
function endExPreview() { cancelExPress(); }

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

function showExPreview(name) {
  closeExPreview();
  exPreviewOpen = true;

  const addIdx = exPickerNames.indexOf(name);

  const build = (loadedImg) => {
    if (!exPreviewOpen) return; // превью закрыли, пока грузилась гифка
    const ov = document.createElement('div');
    ov.id = 'ex-preview-overlay';
    ov.innerHTML = `
      <div class="ex-preview-card">
        <div class="ex-preview-head">
          <div class="ex-preview-title">${escapeHtml(name)}</div>
          <button class="ex-preview-close" onclick="closeExPreview()">\u2715</button>
        </div>
        <p class="ex-preview-desc">${escapeHtml(getExerciseDesc(name))}</p>
        <div class="ex-preview-actions">
          <button class="ex-preview-add" onclick="quickAddExercise(exPickerNames[${addIdx}])">Добавить</button>
          <button class="ex-preview-cancel" onclick="closeExPreview()">Закрыть</button>
        </div>
      </div>`;
    // Карточка сначала вставляется в страницу, затем измеряется её
    // фактическая внутренняя ширина: гифка всегда точно вписана,
    // какие бы размеры карточки ни были заданы в стилях
    document.body.appendChild(ov);
    const cardEl = ov.querySelector('.ex-preview-card');
    if (loadedImg) {
      // Внутренняя ширина = clientWidth минус паддинги 16×2 и рамка 1×2
      // (box-sizing: border-box включает их в clientWidth)
      const innerW = Math.max(120, cardEl.clientWidth - 34);
      const maxH = Math.max(180, Math.round(window.innerHeight * 0.5));
      let w = innerW;
      let h = Math.round(w * loadedImg.naturalHeight / loadedImg.naturalWidth);
      if (h > maxH) { h = maxH; w = Math.round(h * loadedImg.naturalWidth / loadedImg.naturalHeight); }
      const wrap = document.createElement('div');
      wrap.className = 'ex-preview-img-wrap';
      wrap.style.width = w + 'px';
      wrap.style.height = h + 'px';
      loadedImg.className = 'ex-preview-img';
      loadedImg.alt = '';
      loadedImg.setAttribute('width', w);
      loadedImg.setAttribute('height', h);
      wrap.appendChild(loadedImg);
      ov.querySelector('.ex-preview-head').after(wrap);
    }
  };

  // Ждём готовности гифки до 2 секунд; дольше — открываем без анимации
  const timeout = new Promise(r => setTimeout(() => r(null), 2000));
  Promise.race([
    // decode() дожидается отрисовки первого кадра: карточка открывается
    // сразу с готовым изображением, без «пустого» или растянутого кадра
    preloadExImage(name).then(im => im ? im.decode().then(() => im).catch(() => im) : null),
    timeout
  ]).then(build);
}

function quickAddExercise(name) {
  const newExercise = { id: uid(), name: name, sets: [] };
  getCurrentTraining().exercises.push(newExercise);
  persist(); closeExPreview(); closeModal(); 
  state.currentExerciseId = newExercise.id; state.view = 'exercise'; render();
  setTimeout(() => openAddSet(), 300);
}
function handleAddExercise(ev) {
  ev.preventDefault(); const fd = new FormData(ev.target); const name = fd.get('name').trim(); if (!name) return;
  quickAddExercise(name);
}
function deleteExercise(id, el) {
  if (!confirm('Удалить упражнение?')) return;
  animateRemove(el, () => {
    const t = getCurrentTraining(); if (t) t.exercises = t.exercises.filter(e => e.id !== id);
    persist(); backToTraining();
  });
}

function getLastSetOfCurrentExercise() {
  const e = getCurrentExercise();
  return e && e.sets.length ? e.sets[e.sets.length - 1] : null;
}

function openAddSet(existing) {
  const e = getCurrentExercise();
  const t = getCurrentTraining();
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
    <h2>${existing ? 'Изменить подход' : 'Новый подход'}</h2>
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
  ev.preventDefault(); const fd = new FormData(ev.target); const e = getCurrentExercise();
  const data = { weight: parseFloat(fd.get('weight')) || null, reps: parseInt(fd.get('reps')) || null, distance: parseFloat(fd.get('distance')) || null, notes: fd.get('notes').trim() || null };
  if (editId) Object.assign(e.sets.find(s => s.id === editId), data);
  else { e.sets.push({ id: uid(), ...data }); startTimer(180); }
  persist(); closeModal(); render();
}
function editSet(id) { const e = getCurrentExercise(); const s = e.sets.find(x => x.id === id); if (s) openAddSet(s); }
function deleteSet(id, el) {
  animateRemove(el, () => {
    const e = getCurrentExercise();
    if (e) e.sets = e.sets.filter(s => s.id !== id);
    persist(); render();
  });
}

// ============ ТАЙМЕР (от дедлайна, переживает блокировку и перезагрузку) ============
const TIMER_KEY = 'skfit_timer_v1';

function saveTimerState() {
  try {
    if (state.timer.deadline) {
      localStorage.setItem(TIMER_KEY, JSON.stringify({ deadline: state.timer.deadline, total: state.timer.total }));
    } else {
      localStorage.removeItem(TIMER_KEY);
    }
  } catch (e) {}
}

function getTimerRemaining() {
  if (!state.timer.deadline) return 0;
  return Math.max(0, Math.ceil((state.timer.deadline - Date.now()) / 1000));
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(); osc.connect(ctx.destination); osc.frequency.value = 880; osc.start(); osc.stop(ctx.currentTime + 0.3);
  } catch (_) {}
}

function startTimer(seconds) {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer = { deadline: Date.now() + seconds * 1000, total: seconds, intervalId: null };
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
      renderTimer();
    } else {
      renderTimer();
    }
  }, 1000);
}

function stopTimer() {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer = { deadline: null, total: 0, intervalId: null };
  saveTimerState();
  renderTimer();
}

function restoreTimer() {
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return;
    const t = JSON.parse(raw);
    if (t.deadline && t.deadline > Date.now()) {
      state.timer = { deadline: t.deadline, total: t.total, intervalId: null };
      startTimerTicker();
      renderTimer();
    } else {
      localStorage.removeItem(TIMER_KEY);
    }
  } catch (e) {}
}

function renderTimer() {
  let el = $('#timer-overlay'); if (!el) { el = document.createElement('div'); el.id = 'timer-overlay'; document.body.appendChild(el); }
  if (!state.timer.deadline) { el.innerHTML = ''; el.classList.remove('open'); return; }
  const remaining = getTimerRemaining();
  let displayText = ''; let ovalClass = 'timer-oval';
  if (remaining > 0) {
    const m = Math.floor(remaining / 60); const s = remaining % 60;
    displayText = `${m}:${String(s).padStart(2,'0')}`;
  } else { displayText = 'Работаем'; ovalClass += ' done'; }
  el.innerHTML = `<div class="${ovalClass}">${displayText}</div><button class="timer-btn-main" onclick="nextSetFromTimer()">Следующий подход</button><button class="timer-btn-secondary" onclick="stopTimer()">Пропустить отдых</button>`;
  el.classList.add('open');
}
function nextSetFromTimer() { stopTimer(); openAddSet(); }

// ============ ПРОПУСК В СПОРТЗАЛ ============
// Штрихкод клубной карточки сканируется камерой один раз и хранится
// на устройстве: при входе в зал достаточно открыть кнопку и показать код
// с экрана сканеру на входе. Код привязан к аккаунту и синхронизируется
// через облако вместе с тренировками, поэтому доступен на всех устройствах.
const GYM_PASS_KEY = 'skfit_gym_pass';
const ZXING_CDN = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
const JSBARCODE_CDN = 'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js';
let gymPassStream = null;
let gymPassScanStop = false;
let gymTorchOn = false;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector('script[data-src="' + src + '"]')) return resolve();
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.setAttribute('data-src', src);
    s.onload = resolve;
    s.onerror = () => { s.remove(); reject(new Error('load error: ' + src)); };
    document.head.appendChild(s);
  });
}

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

async function showGymPass(code) {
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
      <div class="gym-pass-barcode-box"><svg id="gym-pass-barcode"></svg></div>
      <div class="gym-pass-code">${escapeHtml(code)}</div>
      <p class="gym-pass-hint">Покажи штрихкод сканеру на входе — прибавь яркость экрана</p>
      <div class="gym-pass-actions">
        <button class="gym-pass-btn" onclick="startGymPassScan()">Сканировать заново</button>
        <button class="gym-pass-btn gym-pass-btn-danger" onclick="resetGymPass()">Сбросить штрихкод</button>
        <button class="gym-pass-btn gym-pass-btn-dark" onclick="closeGymPassViews()">Закрыть</button>
      </div>
    </div>`;
  try {
    await loadScript(JSBARCODE_CDN);
    if (!document.getElementById('gym-pass-barcode')) return;
    window.JsBarcode('#gym-pass-barcode', code, {
      format: 'CODE128',
      width: 2.4, height: 120,
      displayValue: true, fontSize: 18, font: 'monospace',
      background: '#fff', lineColor: '#000', margin: 12
    });
  } catch (e) {
    const box = ov.querySelector('.gym-pass-barcode-box');
    if (box) box.innerHTML = '<div class="gym-pass-code-fallback">' + escapeHtml(code) + '</div>';
  }
}

function resetGymPass() {
  if (!confirm('Сбросить сохранённый штрихкод?')) return;
  saveGymPass('');
  persist();
  closeGymPassViews();
  startGymPassScan();
}

// Центральная зона прицела: 90% ширины и 45% высоты кадра.
// zoom > 1 вырезает меньшую центральную область: код на канве крупнее
function drawVideoZone(video, ctx, zoom = 1) {
  const W = video.videoWidth, H = video.videoHeight;
  const cropW = Math.round(W / zoom), cropH = Math.round(H / zoom);
  const cropX = Math.round((W - cropW) / 2), cropY = Math.round((H - cropH) / 2);
  const w = Math.round(cropW * 0.9), h = Math.round(cropH * 0.45);
  ctx.canvas.width = w; ctx.canvas.height = h;
  ctx.drawImage(video,
    cropX + Math.round((cropW - w) / 2),
    cropY + Math.round((cropH - h) / 2),
    w, h, 0, 0, w, h);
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

function upscaleCanvas(srcCtx, dstCtx, k) {
  const c = srcCtx.canvas;
  const w = c.width * k, h = c.height * k;
  dstCtx.canvas.width = w; dstCtx.canvas.height = h;
  dstCtx.imageSmoothingEnabled = false;
  dstCtx.drawImage(c, 0, 0, w, h);
  return dstCtx.canvas;
}

function binarizeCanvas(srcCtx, dstCtx) {
  const c = srcCtx.canvas;
  const w = c.width, h = c.height;
  const img = srcCtx.getImageData(0, 0, w, h);
  const hist = new Uint32Array(256);
  const gray = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const g = (img.data[i * 4] * 77 + img.data[i * 4 + 1] * 151 + img.data[i * 4 + 2] * 28) >> 8;
    gray[i] = g; hist[g]++;
  }
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sumB = 0, wB = 0, maxVar = 0, thr = 127;
  for (let t = 0; t < 256; t++) {
    wB += hist[t]; if (!wB) continue;
    const wF = w * h - wB; if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB, mF = (sum - sumB) / wF;
    const v = wB * wF * (mB - mF) * (mB - mF);
    if (v > maxVar) { maxVar = v; thr = t; }
  }
  for (let i = 0; i < w * h; i++) {
    const v = gray[i] > thr ? 255 : 0;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
  }
  dstCtx.canvas.width = w; dstCtx.canvas.height = h;
  dstCtx.putImageData(img, 0, 0);
  return dstCtx.canvas;
}

// ============ СОБСТВЕННЫЙ РАСПОЗНАВАТЕЛЬ EAN-13 ============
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
// одномерный сигнал яркости. Шум камеры при усреднении оседает, а полосы
// остаются — контраст кода вырастает в разы, и слабое видео становится
// читаемым. Каждый кадр делится на 6 полос, каждая полоса проверяется
// с тремя порогами (на случай смаза по краям полос)
function decodeEAN13Profile(canvas) {
  const w = canvas.width, h = canvas.height;
  if (!w || !h || w < 100) return null;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const data = ctx.getImageData(0, 0, w, h).data;
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++)
    gray[i] = data[i * 4] * 77 + data[i * 4 + 1] * 151 + data[i * 4 + 2] * 28;
  const BANDS = 6;
  const bandH = Math.floor(h / BANDS);
  const prof = new Float32Array(w);
  const bin = new Uint8Array(w);
  for (let b = 0; b < BANDS; b++) {
    const y0 = b * bandH, y1 = Math.min(h, y0 + bandH);
    if (y1 - y0 < 4) continue;
    prof.fill(0);
    for (let y = y0; y < y1; y++) {
      const off = y * w;
      for (let x = 0; x < w; x++) prof[x] += gray[off + x];
    }
    for (let x = 0; x < w; x++) prof[x] /= (y1 - y0);
    const hist = new Uint32Array(1024);
    for (let x = 0; x < w; x++) hist[Math.min(1023, Math.round(prof[x]))]++;
    let p10 = 0, p90 = 0, acc = 0;
    for (let v = 0; v < 1024; v++) { acc += hist[v]; if (acc >= w * 0.1) { p10 = v; break; } }
    acc = 0;
    for (let v = 0; v < 1024; v++) { acc += hist[v]; if (acc >= w * 0.9) { p90 = v; break; } }
    if (p90 - p10 < 55) continue;
    for (const frac of [0.35, 0.5, 0.65]) {
      const t = p10 + (p90 - p10) * frac;
      for (let x = 0; x < w; x++) bin[x] = prof[x] < t ? 1 : 0;
      const val = decodeEAN13Row(bin);
      if (val) return val;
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

// --- Окно сканирования камерой ---
const SOFT_ZOOMS = [1, 1.4, 2, 2.5];

async function startGymPassScan() {
  closeGymPassViews();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Камера недоступна в этом браузере. Введи номер вручную из окна пропуска.');
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } });
  } catch (e) {
    alert('Нет доступа к камере. Разреши камеру для этого сайта в настройках браузера.');
    return;
  }
  gymPassStream = stream;
  gymPassScanStop = false;
  gymTorchOn = false;

  const ov = document.createElement('div');
  ov.id = 'gym-pass-scan-overlay';
  ov.innerHTML = `
    <div class="gym-scan-top">Наведи код в рамку и держи ровно</div>
    <div class="gym-scan-frame"><div class="gym-scan-laser"></div></div>
    <div class="gym-scan-status" id="gym-scan-status">Включаем камеру…</div>
    <div id="gym-zoom-row" style="display:none; align-items:center; gap:10px; justify-content:center; margin-top:10px; width:100%;">
      <span style="color:#fff; font-size:13px;">Зум</span>
      <input id="gym-zoom-slider" type="range" min="1" max="3" step="0.1" value="1" style="width:220px; accent-color:#0a84ff;">
    </div>
    <div class="gym-scan-actions">
      <button class="gym-pass-btn gym-pass-btn-dark" onclick="closeGymPassViews()">Отмена</button>
      <button class="gym-pass-btn" onclick="manualGymPassInput()">Ввести вручную</button>
      <button class="gym-pass-btn" onclick="document.getElementById('gym-scan-photo').click()">Фото кода</button>
      <button class="gym-pass-btn gym-pass-btn-dark" id="gym-torch-btn" onclick="toggleGymTorch()" style="display:none">Фонарик</button>
    </div>
    <input id="gym-scan-photo" type="file" accept="image/*" capture="environment" style="display:none" onchange="gymPassPhoto(this)">`;
  document.body.appendChild(ov);

  const video = document.createElement('video');
  video.className = 'gym-scan-video';
  video.setAttribute('playsinline', '');
  video.muted = true;
  ov.prepend(video);
  try { video.srcObject = stream; await video.play(); } catch (e) {}

  let hwZoom = null;
  try {
    const track = stream.getVideoTracks()[0];
    const caps = track && track.getCapabilities ? track.getCapabilities() : null;
    if (caps && caps.torch) { const tb = document.getElementById('gym-torch-btn'); if (tb) tb.style.display = ''; }
    if (caps && caps.focusMode && caps.focusMode.includes('continuous')) {
      track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
    }
    if (caps && caps.zoom && caps.zoom.max > (caps.zoom.min || 0)) {
      hwZoom = caps.zoom;
      const row = document.getElementById('gym-zoom-row');
      const slider = document.getElementById('gym-zoom-slider');
      if (row && slider) {
        row.style.display = 'flex';
        slider.min = caps.zoom.min;
        slider.max = caps.zoom.max;
        slider.step = caps.zoom.step || 0.1;
        slider.value = caps.zoom.min;
        slider.addEventListener('input', () => {
          try { track.applyConstraints({ advanced: [{ zoom: parseFloat(slider.value) }] }); } catch (e) {}
        });
      }
    }
  } catch (e) {}

  const SCAN_HINT = 'Не находит: держи ровно и неподвижно, код — во всю ширину рамки. Или жми «Фото кода»';

  if ('BarcodeDetector' in window) {
    let detector = null;
    try {
      detector = new BarcodeDetector({ formats: ['ean_13','ean_8','upc_a','upc_e','code_39','code_128','itf','codabar','qr_code'] });
    } catch (e) { detector = null; }
    if (detector) {
      const zoneCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const binCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const upCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rotEanCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const detectOn = async (source) => {
        try {
          const found = await detector.detect(source);
          if (found && found.length) return found[0].rawValue;
        } catch (e) {}
        return null;
      };
      let frameNo = 0;
      let hintShown = false;
      let resShown = false;
      let zoomIdx = 0;
      const tick = async () => {
        if (gymPassScanStop) return;
        if (video.readyState < 2) { setTimeout(tick, 120); return; }
        if (!resShown && video.videoWidth) {
          resShown = true;
          gymScanStatus(`Камера ${video.videoWidth}×${video.videoHeight} — ищем штрихкод…`);
        }
        // Адаптивный зум растёт монотонно и останавливается на максимуме:
        // крупный код в пикселях важнее обзора
        if (!hwZoom && frameNo > 0 && frameNo % 12 === 0 && zoomIdx < SOFT_ZOOMS.length - 1) {
          zoomIdx++;
          gymScanStatus(`Приближаем ×${SOFT_ZOOMS[zoomIdx]} — держи код в рамке`);
        }
        const softZoom = hwZoom ? 1 : SOFT_ZOOMS[zoomIdx];
        const zone = drawVideoZone(video, zoneCtx, softZoom);
        let value = decodeEAN13Profile(zone);
        if (!value) value = await detectOn(zone);
        if (!value && frameNo % 3 === 1) value = decodeEAN13(zone);
        if (!value && frameNo % 4 === 2) value = decodeEAN13(rotateCanvas90(zone, rotEanCtx));
        if (!value && frameNo % 5 === 3) value = await detectOn(upscaleCanvas(zoneCtx, upCtx, 2));
        if (!value && frameNo % 6 === 4) value = await detectOn(binarizeCanvas(zoneCtx, binCtx));
        if (!value && frameNo % 8 === 7) value = await detectOn(video);
        frameNo++;
        if (value) return finishGymScan(value);
        if (!hintShown && frameNo > 60) { hintShown = true; gymScanStatus(SCAN_HINT); }
        setTimeout(tick, 100);
      };
      tick();
      return;
    }
  }

  try {
    await loadScript(ZXING_CDN);
  } catch (e) {
    gymScanStatus('Распознавание недоступно — введи номер вручную');
    return;
  }
  if (gymPassScanStop) return;
  try {
    const hints = new Map();
    if (ZXing.DecodeHintType) {
      hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
      if (ZXing.BarcodeFormat && ZXing.BarcodeFormat.EAN_13 !== undefined) {
        hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13]);
      }
    }
    const reader = new ZXing.BrowserMultiFormatReader(hints);
    if (typeof reader.decodeFromCanvas !== 'function') throw new Error('no decodeFromCanvas');

    const zoneCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const binCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const upCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rotCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rotEanCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const fullCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

    const tryDecode = (c) => {
      try { const r = reader.decodeFromCanvas(c); if (r) return r.getText(); } catch (e) {}
      return null;
    };

    let frameNo = 0;
    let hintShown = false;
    let resShown = false;
    let zoomIdx = 0;
    const tick = () => {
      if (gymPassScanStop) return;
      if (video.readyState >= 2 && video.videoWidth) {
        if (!resShown) {
          resShown = true;
          gymScanStatus(`Камера ${video.videoWidth}×${video.videoHeight} — ищем штрихкод…`);
        }
        if (!hwZoom && frameNo > 0 && frameNo % 12 === 0 && zoomIdx < SOFT_ZOOMS.length - 1) {
          zoomIdx++;
          gymScanStatus(`Приближаем ×${SOFT_ZOOMS[zoomIdx]} — держи код в рамке`);
        }
        const softZoom = hwZoom ? 1 : SOFT_ZOOMS[zoomIdx];
        const zone = drawVideoZone(video, zoneCtx, softZoom);
        let value = decodeEAN13Profile(zone);
        if (!value && frameNo % 2 === 1) value = tryDecode(zone);
        if (!value && frameNo % 3 === 2) value = tryDecode(upscaleCanvas(zoneCtx, upCtx, 2));
        if (!value && frameNo % 4 === 1) value = decodeEAN13(zone);
        if (!value && frameNo % 4 === 2) value = tryDecode(binarizeCanvas(zoneCtx, binCtx));
        if (!value && frameNo % 5 === 3) value = decodeEAN13(rotateCanvas90(zone, rotEanCtx));
        if (!value && frameNo % 6 === 4) {
          fullCtx.canvas.width = video.videoWidth; fullCtx.canvas.height = video.videoHeight;
          fullCtx.drawImage(video, 0, 0);
          value = tryDecode(fullCtx.canvas);
        }
        frameNo++;
        if (value) return finishGymScan(value);
        if (!hintShown && frameNo > 60) { hintShown = true; gymScanStatus(SCAN_HINT); }
      }
      setTimeout(tick, 100);
    };
    tick();
  } catch (e) {
    gymScanStatus('Распознавание недоступно — введи номер вручную');
  }
}

function stopGymPassScan() {
  gymPassScanStop = true;
  if (gymPassStream) {
    gymPassStream.getTracks().forEach(t => t.stop());
    gymPassStream = null;
  }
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

      let own = decodeEAN13Profile(c);
      if (!own) own = decodeEAN13(c);
      if (own) return finishGymScan(own);
      for (const ang of [-20, -10, 10, 20]) {
        if (gymPassScanStop) return;
        own = decodeEAN13(rotateCanvasAngle(c, ang));
        if (own) return finishGymScan(own);
      }

      try {
        await loadScript(ZXING_CDN);
      } catch (e) {
        gymScanStatus('На фото не видно кода — сними ближе, без бликов, или введи вручную');
        return;
      }
      if (gymPassScanStop) return;
      const hints = new Map();
      if (ZXing.DecodeHintType) {
        hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
        if (ZXing.BarcodeFormat && ZXing.BarcodeFormat.EAN_13 !== undefined) {
          hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13]);
        }
      }
      const reader = new ZXing.BrowserMultiFormatReader(hints);
      const rotX = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const binX = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rotBinX = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const upX = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rotC = rotateCanvas90(c, rotX);
      const variants = [
        c,
        upscaleCanvas(cx, upX, 2),
        binarizeCanvas(cx, binX),
        rotC,
        binarizeCanvas(rotX, rotBinX)
      ];
      for (const v of variants) {
        if (gymPassScanStop) return;
        try {
          const r = reader.decodeFromCanvas(v);
          if (r) return finishGymScan(r.getText());
        } catch (e) {}
        await new Promise(res => setTimeout(res, 0));
      }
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
    <h2>Настройки</h2>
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
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `skfit-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url);
}
function importData(input) {
  const f = input.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result); if (!data.trainings) throw new Error('нет поля trainings');
      if (!confirm('Заменить текущие данные?')) return;
      state.trainings = data.trainings; persist(); closeModal(); render();
      alert('Импортировано тренировок: ' + state.trainings.length);
    } catch (err) { alert('Ошибка: ' + err.message); }
  };
  reader.readAsText(f);
}
function clearAll() { if (!confirm('Удалить ВСЕ данные? Необратимо.')) return; state.trainings = []; persist(); closeModal(); goHome(); }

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
  if (!confirm(`Найдено ${parsed.length} тренировок. Добавить их к текущим?`)) return;
  state.trainings.push(...parsed); persist(); closeModal(); render(); alert(`Добавлено тренировок: ${parsed.length}`);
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
    const dists = m[1].split('/').map(d => parseInt(d)).filter(d => d);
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
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (state.timer.deadline) renderTimer();
    if (currentUser) syncFromCloud(); // подтягиваем облако при возврате в приложение
  }
});
render();
