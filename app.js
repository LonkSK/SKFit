// ============ STATE & TEMPLATES ============
const STORAGE_KEY = 'skfit_v1';

const TRAINING_TEMPLATES = {
  "Грудь-бицепс": {
    "Грудь": ["Жим штанги 45’", "Жим лежа", "Жим штанги =", "Сведение рук в тренажере", "Жим сидя (тренажер)", "Жим гантелей в +3", "Пуловер"],
    "Бицепс": ["Z-штанга на бицепс сидя", "Бицепс сидя прямая рука вис", "Молоточки 2 руки", "Кручение предплечья", "Бицепс стоя прямой", "Молоточки сидя"]
  },
  "Спина - трицепс": {
    "Спина": ["Подтягивания", "Подтягивания сидя (уз)", "Тяга к груди сидя", "Тяга к груди тренажер поручно (8р)", "Тяга к груди доска поручно", "Станова", "Гиперэкстензия"],
    "Трицепс": ["Французский", "Трицепс горизонтально доске", "Трицепс сидя гантеля", "Тяга вниз трицепс"]
  },
  "Грудь - плечи": {
    "Грудь": ["Жим лежа", "Жим гантелей +3", "Пуловер", "Сведение рук в тренажере"],
    "Плечи": ["Жим штанги стоя", "Гантели стоя прямо", "Тренажер бабочка", "Тренажер плечи жим", "Бабочка стоя", "Z штанга тяга плечи"]
  },
  "Ноги - бицепс": {
    "Ноги": ["Присед", "Квадрицепс зад трнжр", "Квадрицес трнжр", "Икры"],
    "Бицепс": ["Бицепс стоя прямой", "Молоточки сидя", "Бицепс сидя тренажер"]
  },
  "Спина - плечи": {
    "Спина": ["Подтягивания", "Тяга к груди сидя", "Тяга к груди поручно", "Тяга стоя (спина/шраги)", "Гиперэкстензия"],
    "Плечи": ["Жим штанги стоя", "Гантели стоя прямо", "Тренажер бабочка", "Тренажер плечи жим", "Бабочка стоя"]
  },
  "Ноги - трицепс": {
    "Ноги": ["Присед", "Квадрицепс зад трнжр", "Квадрицес трнжр", "Икры"],
    "Трицепс": ["Французский", "Трицепс сидя гантеля", "Тяга вниз трицепс"]
  },
  "Бег": {
    "Кардио": ["Бег"]
  }
};

const state = {
  trainings: [],
  view: 'home',
  currentTrainingId: null,
  currentExerciseId: null,
  timer: { remaining: 0, total: 0, running: false, intervalId: null },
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

function normalizeTitle(title) {
  return title.replace(/\s+/g, ' ').trim();
}

// ============ STORAGE ============
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) state.trainings = JSON.parse(raw).trainings || [];
  } catch (e) { console.error('load error', e); }
}
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ trainings: state.trainings, version: 1 }));
  } catch (e) { console.error('save error', e); }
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
function getPreviousSetsForExercise(name) {
  const list = [...state.trainings]
    .filter(t => t.exercises.some(e => e.name === name))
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
        <button class="calendar-today-btn" style="visibility:${isCurrentMonth ? 'hidden' : 'visible'}" onclick="goToTodayMonth()">Сегодня</button>
        <div class="calendar-month">${monthNames[month]}</div>
        <div class="calendar-year">${year}</div>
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
          <button class="delete-action" onclick="event.stopPropagation(); deleteTraining('${t.id}')">Удалить</button>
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
function render() {
  const app = $('#app');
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
      <div style="width:40px"></div>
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
