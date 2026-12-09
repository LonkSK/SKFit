// Данные готовых программ, управление фазами и логика 12-недельного плана.
// Зависимости от state, render(), persist() и модальных окон
// разрешаются во время вызова функций после загрузки app.js.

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
      weekGuidance: [
        { focus: 'Привыкаем к нагрузке', tip: 'Работай в комфортном темпе и подбирай вес, с которым сохраняется правильная техника.' },
        { focus: 'Закрепляем технику', tip: 'Выполняй движения контролируемо, без рывков и сокращения амплитуды.' },
        { focus: 'Выстраиваем регулярность', tip: 'Старайся выдерживать запланированный отдых между тренировками и подходами.' },
        { focus: 'Закрепляем основу', tip: 'Оцени самочувствие и убедись, что готов постепенно увеличить нагрузку.' },
        { focus: 'Переходим к новому объёму', tip: 'Добавляется рабочий подход — распределяй силы так, чтобы качественно выполнить всю тренировку.' },
        { focus: 'Повышаем рабочую нагрузку', tip: 'Если техника стабильна, можно немного увеличить вес, не пытаясь ускорить прогресс любой ценой.' },
        { focus: 'Работаем последовательно', tip: 'Сохраняй одинаковое качество повторений от первого подхода до последнего.' },
        { focus: 'Закрепляем прогресс', tip: 'Сравни ощущения с предыдущими неделями и подготовься к следующему этапу.' },
        { focus: 'Переходим к более тяжёлой работе', tip: 'Повторений становится меньше — выбирай вес, который позволяет выполнить весь план технически чисто.' },
        { focus: 'Развиваем силовую выносливость', tip: 'Не торопись между повторениями и сохраняй контроль над движением.' },
        { focus: 'Удерживаем качество', tip: 'Сосредоточься на стабильной технике даже при более высокой рабочей нагрузке.' },
        { focus: 'Подводим итог этапа', tip: 'Заверши программу без спешки и отметь, что стало даваться легче за эти недели.' }
      ],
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
          muscles: 'Грудь · спина · квадрицепсы · ягодицы · мышцы кора · кардио',
          finisherExercise: 'Беговая дорожка',
          rows: [
            { name: 'Жим гантелей лёжа', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Тяга верхнего блока', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Приседания в тренажёре Смита', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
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
          muscles: 'Спина · задняя поверхность бедра · ягодицы · плечи · пресс · кардио',
          finisherExercise: 'Эллиптический тренажёр',
          rows: [
            { name: 'Подтягивания', alt: 'с резинкой или в гравитроне', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Румынская тяга', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
            { name: 'Выпады с гантелями', alt: 'на каждую ногу', schemes: ['3 × 12', '4 × 12', '4 × 12'], sets: [3, 4, 4], rest: '60 сек' },
            { name: 'Жим гантелей сидя', alt: '', schemes: ['3 × 12', '4 × 10', '4 × 8'], sets: [3, 4, 4], rest: '90 сек' },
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

 // Возвращает плановое значение для конкретного подхода программы.
 // Количество повторений или длительность берётся из схемы упражнения
 // для фазы, соответствующей неделе программы.
function getProgramSetPreset(training, exercise, setNumber) {
  const ref = training && training.planRef;
  if (!ref || !ref.program || !exercise) return null;
  let program = null;
  for (const gender of Object.keys(PROGRAMS)) {
    program = (PROGRAMS[gender] || []).find(item => item.title === ref.program);
    if (program) break;
  }
  if (!program || program.stub) return null;
  const week = Math.max(1, Number(ref.week) || 1);
  const phase = Math.min(2, Math.floor((week - 1) / 4));
  const workoutIndex = ref.slot === 'A' ? 0 : ref.slot === 'B' ? 1 : -1;
  const workout = workoutIndex >= 0 ? program.workouts[workoutIndex] : null;
  const row = workout && workout.rows.find(item => item.name === exercise.name);
  const scheme = row && row.schemes && row.schemes[phase];
  if (!scheme) {
    // Кардио-финишер хранит длительность в текстовом описании фазы.
    if (!workout || workout.finisherExercise !== exercise.name) return null;
    const finisher = workout.finishers && workout.finishers[phase];
    if (!finisher) return null;
    const timeMatch = String(finisher).match(/(\d+(?:[.,]\d+)?)\s*(час(?:а|ов)?|ч\.?|мин(?:ут(?:ы|у)?)?)/i);
    if (!timeMatch) return null;
    const amount = Number(timeMatch[1].replace(',', '.'));
    if (!Number.isFinite(amount)) return null;
    const unit = timeMatch[2].toLowerCase();
    return { duration: Math.round(amount * (/^ч|час/.test(unit) ? 3600 : 60)) };
  }
  const match = String(scheme).match(/^\s*\d+\s*[×xх]\s*(\d+(?:[.,]\d+)?)\s*(.*)$/i);
  if (!match) return null;
  const amount = Number(match[1].replace(',', '.'));
  const unit = String(match[2] || '').trim().toLowerCase();
  if (!Number.isFinite(amount)) return null;
  if (/сек|секунд/.test(unit)) return { duration: Math.round(amount) };
  if (/мин/.test(unit)) return { duration: Math.round(amount * 60) };
  return { reps: amount };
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
  const done = list.some(t => t.finishedAt || t.exercises.some(e => e.sets.some(s => s.weight != null || s.reps != null)));
  return { list, current: list[0] || null, done };
}

// Завершение тренировки вручную: сохраняем отметку, чтобы слот программы
// считался пройденным даже если пользователь завершил его раньше.
function finishTraining() {
  const training = getCurrentTraining();
  if (!training) return;
  if (!training.finishedAt) {
    training.finishedAt = new Date().toISOString();
    persist();
  }
  const isProgramWorkout = !!(training.planRef && training.planRef.program);
  openModal(`
    <div class="workout-complete-dialog">
      <h2><span>Поздравляем!</span><span>Тренировка завершена.</span></h2>
      <div class="modal-actions">
      ${isProgramWorkout
        ? '<button type="button" class="primary" onclick="closeModal(); openPlanScreen()">К другим тренировкам программы</button>'
        : ''}
      <button type="button" class="${isProgramWorkout ? 'secondary' : 'primary'}" onclick="closeModal(); goHome()">На главный экран</button>
      </div>
    </div>
  `);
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
  const currentView = state.view;
  if (currentView === 'program_detail' || currentView === 'home') {
    rememberNavReturn('plan', navSnapshot());
  } else if (currentView === 'training') {
    const training = getCurrentTraining();
    const parent = navSnapshot();
    parent.view = training && training.planRef ? 'program_detail' : 'home';
    parent.currentTrainingId = null;
    parent.currentExerciseId = null;
    parent.scrollY = 0;
    rememberNavReturn('plan', parent);
  } else {
    const parent = navSnapshot();
    parent.view = 'home';
    parent.currentTrainingId = null;
    parent.currentExerciseId = null;
    rememberNavReturn('plan', parent);
  }
  state.planOpenWeek = undefined; // viewPlan определит актуальную неделю
  state.planOpenPhase = undefined;
  state.view = 'plan';
  render();
  requestAnimationFrame(() => window.scrollTo(0, 0));
}

function togglePlanPhase(phase) {
  if (state.planOpenPhase === phase) {
    state.planOpenPhase = null;
  } else {
    state.planOpenPhase = phase;
    const firstWeek = phase * 4 + 1;
    const lastWeek = firstWeek + 3;
    if (state.planOpenWeek < firstWeek || state.planOpenWeek > lastWeek) {
      state.planOpenWeek = firstWeek;
    }
  }
  render();
}

function togglePlanWeek(week) {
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
  try {
    const p = getCurrentProgram();
    if (p) localStorage.setItem(planInfoKey(p.title), '1');
  } catch (e) {}
  render();
}

function openPlanInfo() {
  try {
    const p = getCurrentProgram();
    if (p) localStorage.removeItem(planInfoKey(p.title));
  } catch (e) {}
  render();
}

// Во время прямой анимации между несоседними фазами блокируем
// повторные переключения и обновление индекса от scroll-событий.
let progPhaseAnimating = false;

let progPhaseProgrammaticScroll = false;
let progPhaseProgrammaticTimer = null;

function setProgramPhase(i) {
  const carousel = document.getElementById('prog-carousel');
  const currentIndex = progPhaseProgrammaticScroll
    ? (state.programPhase || 0)
    : (carousel && carousel.clientWidth
      ? Math.round(carousel.scrollLeft / carousel.clientWidth)
      : (state.programPhase || 0));
  if (i === currentIndex || progPhaseAnimating) return;
  state.programPhase = i;
  // Подсветка переключается сразу по нажатию, не дожидаясь смены страницы.
  document.querySelectorAll('.prog-chip').forEach((chip, index) =>
    chip.classList.toggle('on', index === i)
  );

  if (Math.abs(i - currentIndex) === 1) {
    // Во время программной прокрутки не даём промежуточным scroll-событиям
    // переключать подсветку туда-обратно. Активируем цель один раз.
    progPhaseProgrammaticScroll = true;
    if (progPhaseProgrammaticTimer) clearTimeout(progPhaseProgrammaticTimer);
    syncProgCarousel(true);
    progPhaseProgrammaticTimer = setTimeout(() => {
      progPhaseProgrammaticScroll = false;
      progPhaseProgrammaticTimer = null;
    }, 600);
    return;
  }

  // Дальний переход: как в календаре, текущая страница уезжает,
  // а целевая въезжает с противоположной стороны. Промежуточные
  // страницы временно скрыты и не пролетают перед глазами.
  animateProgramPhase(currentIndex, i);
}

function animateProgramPhase(fromIndex, toIndex) {
  const carousel = document.getElementById('prog-carousel');
  if (!carousel) {
    state.programPhase = toIndex;
    syncProgCarousel(false);
    return;
  }

  const pages = Array.from(carousel.querySelectorAll('.prog-phase-page'));
  const current = pages[fromIndex];
  const target = pages[toIndex];
  if (!current || !target || !carousel.clientWidth) {
    syncProgCarousel(false);
    return;
  }

  progPhaseAnimating = true;
  const direction = toIndex > fromIndex ? 1 : -1;
  const width = carousel.clientWidth;
  const height = current.offsetHeight;

  carousel.style.position = 'relative';
  carousel.style.overflow = 'hidden';
  carousel.style.height = height + 'px';
  carousel.style.scrollSnapType = 'none';

  pages.forEach((page, index) => {
    const visible = index === fromIndex || index === toIndex;
    page.style.display = visible ? 'block' : 'none';
    if (!visible) return;
    page.style.position = 'absolute';
    page.style.top = '0';
    page.style.left = '0';
    page.style.width = '100%';
    page.style.minWidth = '0';
    page.style.transform = index === fromIndex
      ? 'translateX(0)'
      : 'translateX(' + (direction * width) + 'px)';
  });

  // Зафиксировать начальные позиции до запуска CSS-перехода.
  void target.offsetWidth;
  const transition = 'transform .3s cubic-bezier(0.32, 0.72, 0, 1)';
  current.style.transition = transition;
  target.style.transition = transition;

  requestAnimationFrame(() => {
    current.style.transform = 'translateX(' + (-direction * width) + 'px)';
    target.style.transform = 'translateX(0)';
  });

  setTimeout(() => {
    pages.forEach(page => {
      page.style.display = '';
      page.style.position = '';
      page.style.top = '';
      page.style.left = '';
      page.style.width = '';
      page.style.minWidth = '';
      page.style.transform = '';
      page.style.transition = '';
    });
    carousel.style.position = '';
    carousel.style.overflow = '';
    carousel.style.height = '';
    carousel.style.scrollSnapType = '';
    carousel.scrollLeft = width * toIndex;
    progPhaseAnimating = false;
  }, 320);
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
  // При нажатии на чип scroll-события лишь отражают ход анимации.
  // Они не должны многократно менять активную фазу.
  if (progPhaseProgrammaticScroll || progPhaseAnimating) return;
  const c = document.getElementById('prog-carousel');
  if (!c || !c.clientWidth) return;
  const i = Math.round(c.scrollLeft / c.clientWidth);
  if (i !== state.programPhase && i >= 0 && i < PHASES.length) {
    state.programPhase = i;
    document.querySelectorAll('.prog-chip').forEach((ch, k) => ch.classList.toggle('on', k === i));
  }
}

function openProgramDetail(i) {
  rememberNavReturn('program_detail', navSnapshot());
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
  // Особенно важно для пустой/ещё не заполненной тренировки: она ещё не считается
  // пройденной, поэтому слот остаётся активным и доступным для повторного нажатия.
  if (planWeek && (planSlot === 'A' || planSlot === 'B')) {
    const existing = planSlotInfo(p.title, planWeek, planSlot).current;
    if (existing) {
      closeModal();
      rememberNavReturn('training', navSnapshot());
      state.currentTrainingId = existing.id;
      state.view = 'training';
      render();
      return;
    }
  }

  const training = {
    id: uid(),
    createdAt: new Date().toISOString(),
    title: formatTitle(`${p.title} - Неделя ${planWeek || 1} - ${w.name}`),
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
  rememberNavReturn('training', navSnapshot());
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
