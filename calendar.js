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
