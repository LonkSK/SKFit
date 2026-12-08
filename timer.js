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
  const now = Date.now();
  // Если отдых уже закончился, новые 30 секунд отсчитываются от текущего
  // момента, а не от просроченного дедлайна.
  state.timer.deadline = Math.max(state.timer.deadline, now) + seconds * 1000;
  state.timer.total = Math.max(state.timer.total || 0, Math.round((state.timer.deadline - now) / 1000));
  saveTimerState();
  haptic(10);
  // После нуля тикер остановлен — запускаем отсчёт заново:
  // без этого «+30 сек» в зелёном состоянии не тикал бы
  startTimerTicker();
  renderTimer();
}
// В программе упражнение считается завершённым, когда заполнен
// последний предусмотренный подход. Предыдущие подходы пользователь
// может сознательно пропустить — они не должны возвращать его к началу.
function isPlanExerciseFinished(ex) {
  if (!ex || !Array.isArray(ex.sets) || !ex.sets.length) return false;
  return !isPresetEmpty(ex.sets[ex.sets.length - 1]);
}

// Тренировка из плана заканчивается после последнего подхода последнего упражнения.
function isWorkoutFinished(t, ex) {
  if (!t || !t.planRef || !ex || !t.exercises.length) return false;
  const last = t.exercises[t.exercises.length - 1];
  return last.id === ex.id && isPlanExerciseFinished(ex);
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
  if (t && t.planRef && ex && isPlanExerciseFinished(ex)) {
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
  return s && s.weight == null && s.reps == null && s.distance == null && s.duration == null;
}
