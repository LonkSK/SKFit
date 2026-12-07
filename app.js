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
