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
    const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const ov = document.createElement('div');
    ov.className = 'ios-confirm-overlay';
    ov.innerHTML = `
      <div class="ios-confirm" role="alertdialog" aria-modal="true" aria-describedby="ios-confirm-message" tabindex="-1">
        <div class="ios-confirm-msg" id="ios-confirm-message">${escapeHtml(message)}</div>
        <div class="ios-confirm-actions">
          <button type="button" class="ios-confirm-cancel">${escapeHtml(cancelLabel)}</button>
          <button type="button" class="ios-confirm-ok${danger ? ' danger' : ''}">${escapeHtml(okLabel)}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      ov.classList.add('open');
      ov.querySelector('.ios-confirm-cancel').focus();
    }));
    const done = v => {
      ov.classList.remove('open');
      ov.removeEventListener('keydown', onKeydown);
      setTimeout(() => {
        ov.remove();
        if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
      }, 200);
      resolve(v);
    };
    const onKeydown = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        done(false);
      } else if (e.key === 'Tab') {
        const buttons = [...ov.querySelectorAll('button:not([disabled])')];
        if (!buttons.length) return;
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    ov.addEventListener('keydown', onKeydown);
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

// Авторизация, локальное хранилище и облачная синхронизация вынесены в cloud-sync.js.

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
function getExerciseSetType(name) {
  const exerciseName = String(name || '').trim();
  if (['Бег', 'Беговая дорожка', 'Велотренажёр', 'Эллиптический тренажёр', 'Гребной тренажёр'].includes(exerciseName)) return 'distance_time';
  if (exerciseName === 'Планка') return 'weight_time';
  if (exerciseName === 'Скакалка') return 'reps';
  return 'weight_reps';
}

function formatDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(total / 60);
  const restSeconds = total % 60;
  if (minutes && restSeconds) return `${minutes} мин ${restSeconds} сек`;
  if (minutes) return `${minutes} мин`;
  return `${restSeconds} сек`;
}

function getPreviousSetsForExercise(name, excludeTrainingId) {
  const hasResult = s => s && (s.weight != null || s.reps != null || s.distance != null || s.duration != null);
  const list = [...state.trainings]
    .filter(t => t.id !== excludeTrainingId)
    .sort((a, b) => {
      const byDate = new Date(b.date) - new Date(a.date);
      if (byDate) return byDate;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

  for (const t of list) {
    // В тренировке может быть несколько одноимённых упражнений.
    // Берём тот экземпляр, где действительно есть заполненные подходы.
    const ex = (t.exercises || []).find(item =>
      item.name === name && (item.sets || []).some(hasResult)
    );
    if (!ex) continue;
    const sets = ex.sets
      .map((set, index) => ({ ...set, setNumber: index + 1 }))
      .filter(hasResult);
    if (sets.length) return { date: t.date, sets, trainingId: t.id };
  }
  return null;
}

function setText(s) {
  const parts = [];
  if (s.distance != null) parts.push(`${s.distance} м`);
  if (s.weight != null) parts.push(`${s.weight} кг`);
  if (s.reps != null) parts.push(`${s.reps} раз`);
  if (s.duration != null) parts.push(formatDuration(s.duration));
  if (s.distance == null && s.weight != null && s.reps != null) return `${s.weight} кг × ${s.reps} раз`;
  return parts.length ? parts.join(' · ') : '—';
}
function summarySets(sets) {
  const items = sets.slice(0, 3).map(setText);
  return items.join(', ') + (sets.length > 3 ? '…' : '');
}

// Логика готовых программ и плана вынесена в programs.js.

function timerSlotAfterSet(setId) {
  const anchor = state.timer && state.timer.anchorSetId;
  return anchor === setId ? '<div id="rest-timer-slot"></div>' : '';
}
function timerSlotAtBottom(e) {
  const anchor = state.timer && state.timer.anchorSetId;
  const pos = anchor ? e.sets.findIndex(s => s.id === anchor) : -1;
  return (pos < 0 || pos >= e.sets.length - 1) ? '<div id="rest-timer-slot"></div>' : '';
}

// Создание, редактирование, удаление и повторение тренировок вынесены в training-actions.js.

// Подбор и добавление упражнений вынесены в exercise-editor.js.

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
