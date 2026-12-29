// Экраны и HTML-шаблоны SKFit.
// Зависит от состояния и вспомогательных функций, объявленных в app.js;
// поэтому модуль подключается до app.js, а обращения выполняются только при вызове.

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
          <button type="button" class="swipe-content list-item" onclick="handleListItemClick(event, 'openTraining', '${t.id}')" aria-label="Открыть тренировку: ${escapeHtml(t.title)}">
            <div class="list-item-main">
              <div class="list-item-title">${escapeHtml(t.title)}</div>
              <div class="list-item-sub">${formatShortDate(t.date)}${t.bodyWeight ? ` · ${t.bodyWeight} кг` : ''} · ${t.exercises.length} упр.</div>
            </div>
            <div class="chevron">›</div>
          </button>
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
        <button class="primary" style="width:100%;display:block;margin-top:20px;margin-bottom:0" onclick="signIn(this)">Войти</button>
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


function viewPlan() {
  const p = getCurrentProgram();
  if (p.stub) { openProgramStub(); return ''; }
  const active = planActiveSlot(p.title);
  const doneTotal = planDoneCount(p.title);

  // При первом входе открываем фазу и неделю с ближайшей незавершённой тренировкой.
  if (state.planOpenWeek === undefined) {
    const currentWeek = active ? active.week : 12;
    state.planOpenWeek = currentWeek;
    state.planOpenPhase = Math.min(2, Math.floor((currentWeek - 1) / 4));
  }
  if (state.planOpenPhase === undefined) {
    const currentWeek = active ? active.week : (state.planOpenWeek || 12);
    state.planOpenPhase = Math.min(2, Math.floor((currentWeek - 1) / 4));
  }

  const phasesHtml = PHASES.map((phaseTitle, phaseIndex) => {
    const phaseOpen = state.planOpenPhase === phaseIndex;
    const firstWeek = phaseIndex * 4 + 1;
    const lastWeek = firstWeek + 3;
    const weeksHtml = Array.from({ length: 4 }, (_, i) => firstWeek + i).map(week => {
      const open = state.planOpenWeek === week;
      const slots = ['A', 'B'].map(slot => {
        const info = planSlotInfo(p.title, week, slot);
        const w = p.workouts[slot === 'A' ? 0 : 1];
        const ph = phaseIndex;
        const isActive = active && active.week === week && active.slot === slot;
        let cls = 'plan-slot', status = '';
        if (info.done) {
          cls += ' done';
          status = '<span class="plan-slot-check">✓</span>';
        } else if (isActive) {
          cls += ' active';
          status = '<span class="plan-slot-go">Начать</span>';
        } else {
          cls += ' locked';
          status = '<span class="plan-slot-lock">🔒</span>';
        }
        const action = info.done && info.current
          ? `openTraining('${info.current.id}')`
          : isActive ? `startPlanSlot(${week}, '${slot}')` : '';
        const activeCard = isActive && !info.done;
        const openTag = activeCard
          ? `<div class="${cls}" role="button" tabindex="0" onclick="${action}" onkeydown="if(event.key === 'Enter' || event.key === ' '){event.preventDefault(); ${action}}">`
          : action
            ? `<button type="button" class="${cls}" onclick="${action}">`
            : `<div class="${cls}">`;
        const closeTag = activeCard ? '</div>' : action ? '</button>' : '</div>';
        return `
          ${openTag}
            <div class="plan-slot-main">
              <div class="plan-slot-name">Тренировка ${slot === 'A' ? 'А' : 'Б'}</div>
              <div class="plan-slot-scheme">${escapeHtml(w.muscles || w.focus || 'Группы мышц указаны в описании программы')}</div>
            </div>
            ${status}
          ${closeTag}`;
      }).join('');
      const weekDone = ['A', 'B'].filter(slot => planSlotInfo(p.title, week, slot).done).length;
      return `
        <div class="plan-week${open ? ' open' : ''}">
          <button type="button" class="plan-week-head" onclick="togglePlanWeek(${week})" aria-expanded="${open}" aria-controls="plan-week-body-${week}">
            <div class="plan-week-heading">
              <div class="plan-week-title-row">
                <div class="plan-week-title">Неделя ${week}</div>
                <div class="plan-week-guidance">${escapeHtml((p.weekGuidance && p.weekGuidance[week - 1] && p.weekGuidance[week - 1].focus) || 'Плановая нагрузка')}</div>
              </div>
              <div class="plan-week-tip">${escapeHtml((p.weekGuidance && p.weekGuidance[week - 1] && p.weekGuidance[week - 1].tip) || 'Следуй плану и сохраняй правильную технику.')}</div>
              <div class="plan-week-meta">${weekDone === 2 ? 'Готово ✓' : `Пройдено ${weekDone} из 2`}</div>
            </div>
            <div class="plan-week-chevron">${open ? '▾' : '›'}</div>
          </button>
          <div class="plan-week-body" id="plan-week-body-${week}"${open ? '' : ' hidden'}>${slots}</div>
        </div>`;
    }).join('');
    const phaseDone = Array.from({ length: 4 }, (_, i) => firstWeek + i)
      .reduce((sum, week) => sum + ['A', 'B'].filter(slot => planSlotInfo(p.title, week, slot).done).length, 0);
    return `
      <section class="plan-phase${phaseOpen ? ' open' : ''}">
        <button type="button" class="plan-phase-head" onclick="togglePlanPhase(${phaseIndex})" aria-expanded="${phaseOpen}" aria-controls="plan-phase-body-${phaseIndex}">
          <span class="plan-phase-title">Фаза ${phaseIndex + 1} (Недели ${firstWeek}-${lastWeek})</span>
          <span class="plan-phase-meta">${phaseDone} из 8</span>
          <span class="plan-phase-chevron">${phaseOpen ? '▾' : '›'}</span>
        </button>
        <div class="plan-phase-body" id="plan-phase-body-${phaseIndex}"${phaseOpen ? '' : ' hidden'}>
          ${weeksHtml}
        </div>
      </section>`;
  }).join('');

  return `
    <header class="header plan-header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>План: ${escapeHtml(p.title)}</h1>
      ${isPlanInfoDismissed(p.title)
        ? `<button type="button" class="plan-info-collapsed plan-info-header-toggle" onclick="openPlanInfo()" aria-label="Развернуть информацию о программе">ⓘ Инфо</button>`
        : '<div style="width:40px"></div>'}
    </header>
    <main class="content">
      ${!isPlanInfoDismissed(p.title)
        ? `
      <div class="prog-hero plan-info">
        <button type="button" class="plan-info-close" onclick="closePlanInfo()" aria-label="Свернуть подсказку">⌄</button>
        <div class="prog-badge">12 недель · пройдено ${doneTotal} из 24</div>
        <p class="prog-about">Тренировки открываются по очереди: каждая следующая — после того, как пройдена предыдущая. Удерживайте название упражнения, чтобы посмотреть технику.</p>
      </div>` : ''}
      <div class="plan-phases">${phasesHtml}</div>
      ${doneTotal === 24 ? '<div class="plan-finished">Программа пройдена целиком — отличная работа!</div>' : ''}
    </main>`;
}

function viewPrograms() {
  const openGender = state.programsOpenGender || null;
  const sections = PROGRAM_SECTIONS.map(s => {
    const open = openGender === s.id;
    const programs = (PROGRAMS[s.id] || []).map((p, i) => `
      <button type="button" class="program-card ${p.stub ? 'is-stub' : ''}" onclick="openProgramFromSection('${s.id}', ${i})">
        <div class="program-card-title">${escapeHtml(p.title)}</div>
        <div class="program-card-sub">${p.stub ? 'Заглушка — план появится позже' : escapeHtml(p.badge)}</div>
        ${p.stub ? '' : '<div class="program-card-hint">Открыть ›</div>'}
      </button>
    `).join('');
    return `
      <section class="program-section${open ? ' open' : ''}">
        <button type="button" class="program-section-head" onclick="toggleProgramsSection('${s.id}')" aria-expanded="${open}" aria-controls="program-section-body-${s.id}">
          <span class="program-section-title">${s.title}</span>
          <span class="prog-acc-chevron">${open ? '▾' : '›'}</span>
        </button>
        <div class="program-section-body" id="program-section-body-${s.id}"${open ? '' : ' hidden'}>
          ${programs}
        </div>
      </section>
    `;
  }).join('');
  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>Готовые программы</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <p class="muted">Выбери категорию, чтобы увидеть список программ</p>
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
        <button type="button" class="program-card ${p.stub ? 'is-stub' : ''}" onclick="openProgramDetail(${i})">
          <div class="program-card-title">${escapeHtml(p.title)}</div>
          <div class="program-card-sub">${p.stub ? 'Заглушка — план появится позже' : escapeHtml(p.badge)}</div>
          ${p.stub ? '' : '<div class="program-card-hint">Открыть ›</div>'}
        </button>
      `).join('')}
    </main>
  `;
}


function viewProgramDetail() {
  const p = getCurrentProgram();
  if (p.stub) { openProgramStub(); return ''; }
  const ph = state.programPhase || 0;
  const hasStarted = planTrainingsFor(p.title).length > 0;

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
          <div class="prog-finisher" data-exname="${escapeHtml(w.finisherExercise || '')}" oncontextmenu="return false"
            ontouchstart="startProgExPreview(event, this, this.dataset.exname)" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
            onmousedown="startProgExPreview(event, this, this.dataset.exname)" onmouseup="endExPreview()" onmouseleave="endExPreview()">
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

      <button type="button" class="prog-start-btn" onclick="openPlanScreen()">${hasStarted ? 'Продолжить программу тренировок' : 'Начать программу тренировок'}</button>

      <div class="prog-block">
        <div class="prog-block-title">Ключевые принципы</div>
        ${principlesHtml}
      </div>
    </main>
  `;
}


function renderActiveProgramsWidget() {
  const info = getActiveProgramInfo();
  if (!info) {
    return `<button type="button" class="active-programs-card" onclick="openPrograms()">
      <div class="apc-title">Мои активные программы</div>
      <div class="apc-empty">Нет активных программ</div>
    </button>`;
  }
  const done = planDoneCount(info.title);
  let track = '';
  for (let w = 1; w <= 12; w++) {
    for (const slot of ['A', 'B']) {
      track += `<span class="apc-seg${planSlotInfo(info.title, w, slot).done ? ' done' : ''}"></span>`;
    }
  }
  return `<button type="button" class="active-programs-card" onclick="openPlanFromWidget()">
    <div class="apc-title">Мои активные программы</div>
    <div class="apc-name">${escapeHtml(info.title)}</div>
    <div class="apc-track">${track}</div>
    <div class="apc-empty">Пройдено ${done} из 24</div>
  </button>`;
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
        <button class="icon-btn" onclick="showProgress()" aria-label="Прогресс" style="width:auto; padding:0 10px; font-size:15px; font-weight:600; color:var(--accent);">Прогресс</button>
        <button class="icon-btn" onclick="openSettings()" aria-label="Настройки">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 0 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z"/></svg>
        </button>
      </div>
    </header>
    <main class="content">
      
      <!-- ДАШБОРД -->
      <div class="stats-grid">
        <button type="button" class="stat-card stat-card-count" onclick="openAllTrainings()">
          <div class="stat-value">${state.trainings.length}</div>
          <div class="stat-label">Тренировок</div>
        </button>
        <button type="button" class="stat-card programs-card" onclick="openPrograms()">
          <div class="programs-title">Готовые программы тренировок</div>
          <div class="programs-hint">Выбрать ›</div>
        </button>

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
         <button type="button" class="text-action" onclick="openAllTrainings()">Все ></button>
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
  const exerciseCount = t.exercises.length;
  const setCount = t.exercises.reduce((total, exercise) => total + (exercise.sets || []).length, 0);
  const bodyWeightLabel = t.bodyWeight ? `${String(t.bodyWeight).replace('.', ',')} кг` : '—';
  return `
    <header class="header training-header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>${escapeHtml(t.title)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <div class="training-overview">
        <div class="training-overview-date">${formatDate(t.date)}</div>
        <div class="training-overview-stats">
          <div class="training-overview-stat">
            <strong>${exerciseCount}</strong>
            <span>Упражнений</span>
          </div>
          <div class="training-overview-stat">
            <strong>${setCount}</strong>
            <span>Подходов</span>
          </div>
          <div class="training-overview-stat">
            <strong>${bodyWeightLabel}</strong>
            <span>Вес тела</span>
          </div>
        </div>
      </div>
      <details class="training-settings">
        <summary>Параметры тренировки</summary>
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
      </details>
      <h2 class="section-title">Упражнения</h2>
      ${t.exercises.length === 0 ? '<p class="muted">Нет упражнений. Добавь первое!</p>' : t.exercises.map(e => `
        <div class="exercise-sort-row" data-exercise-id="${e.id}">
          <div class="${t.planRef ? 'program-static-row' : 'swipe-container'}" data-exercise-id="${e.id}">
            ${t.planRef ? '' : `<button class="delete-action" onclick="event.stopPropagation(); deleteExercise('${e.id}', this.closest('.swipe-container'))">Удалить</button>`}
            <button type="button" class="swipe-content list-item" data-exname="${escapeHtml(e.name)}" aria-label="Открыть упражнение: ${escapeHtml(e.name)}" oncontextmenu="return false"
              ontouchstart="startTrainingExPreview(event, this)" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
              onmousedown="startTrainingExPreview(event, this)" onmouseup="endExPreview()" onmouseleave="endExPreview()"
              onclick="handleListItemClick(event, 'openExercise', '${e.id}')">
              <div class="list-item-main">
                <div class="list-item-title">${escapeHtml(e.name)}</div>
                <div class="list-item-sub">${e.sets.length ? summarySets(e.sets) : 'нет подходов'}</div>
              </div>
              <div class="chevron">›</div>
            </button>
          </div>
        </div>
      `).join('')}
      ${t.planRef ? '' : '<button class="secondary" onclick="openAddExercise()">Добавить упражнение</button>'}
      ${t.planRef ? '' : '<button type="button" class="secondary finish-training-btn" onclick="finishTraining()">Завершить тренировку</button>'}
    </main>
  `;
}
function viewExercise() {
  const t = getCurrentTraining();
  const e = getCurrentExercise();
  if (!t || !e) { state.view = 'home'; return viewHome(); }
  // Подготавливаем GIF заранее, пока пользователь работает с подходами,
  // чтобы кнопка «Как делать упражнение» открывала превью уже с готовой анимацией.
  if (typeof preloadExImage === 'function') preloadExImage(e.name);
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
        <div class="${t.planRef ? 'program-static-row' : 'swipe-container'}" data-set-id="${s.id}">
          ${t.planRef ? '' : `<button class="delete-action" onclick="event.stopPropagation(); deleteSet('${s.id}', this.closest('.swipe-container'))">Удалить</button>`}
          <button type="button" class="swipe-content list-item" onclick="handleListItemClick(event, 'editSet', '${s.id}')" aria-label="Редактировать подход ${i + 1}">
            <div class="set-index">${i + 1}</div>
            <div class="list-item-main">
              <div class="list-item-title">${setText(s)}</div>
              ${s.notes ? `<div class="list-item-sub">${escapeHtml(s.notes)}</div>` : ''}
            </div>
          </button>
        </div>${timerSlotAfterSet(s.id)}
      `).join('')}${timerSlotAtBottom(e)}
      ${t.planRef ? '' : '<button class="secondary" onclick="openAddSet()">Добавить подход</button>'}
      <!-- Правка 23: облачко «Как делать упражнение» — тап открывает то же превью техники, что и долгий тап в списках -->
      <button class="ex-howto-btn" data-exname="${escapeHtml(e.name)}" onclick="showExPreview(this.dataset.exname, true)">Как делать упражнение</button>
    </main>
  `;
}

// Карточка отдыха встаёт сразу после сохранённого подхода (якорь таймера).
// Якорь удалён или стоит последним — карточка в нижнем слоте,
// перед «Добавить подход»
