// ============ GESTURES (СВАЙПЫ) ============
let touchStartX = 0;
let touchStartY = 0;
let activeSwipeElement = null;
let isEdgeSwipe = false;
let isCalendarSwipe = false;
let suppressClickUntil = 0;
let calDrag = null; // активный драг месяца пальцем

// Смещения панелей считаются в пикселях от измеренной ширины вьюпорта.
// Раньше соседние панели позиционировались через calc(-100% + x): проценты
// и пиксели округляются независимо, на долях пикселя панели расходятся —
// при медленном драге это выглядит как дрожь и «разъезжание» панелей
function setCalPanels(x) {
  const cur = document.querySelector('.cal-current');
  const prev = document.querySelector('.cal-prev');
  const next = document.querySelector('.cal-next');
  const w = (cur && cur.parentElement.clientWidth) || 300;
  if (cur) cur.style.transform = `translateX(${x}px)`;
  if (prev) prev.style.transform = `translateX(${x - w}px)`;
  if (next) next.style.transform = `translateX(${x + w}px)`;
}

// Отпускание пальца: дотягиваем до соседнего месяца или откатываем
function endCalDrag() {
  const d = calDrag; calDrag = null;
  if (!d) return;
  const vp = document.getElementById('cal-viewport');
  if (vp) vp.classList.remove('cal-dragging');
  if (!d.engaged) return;
  suppressClickUntil = Date.now() + 400; // тап сразу после драга не открывает день
  const w = d.w || 300;
  let delta = 0;
  // Коммит: протянул дальше трети ширины ИЛИ сделал короткий резкий флик
  if (Math.abs(d.dx) > w * 0.3 || (Math.abs(d.dx) > 30 && Math.abs(d.v) > 0.5)) {
    delta = d.dx < 0 ? 1 : -1;
  }
  calFlip(d.dx, delta);
}

function calFlip(x, delta) {
  const cur = document.querySelector('.cal-current');
  if (!cur) {
    if (delta) { const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta); state.calendarDate = dd; }
    return;
  }
  const w = cur.parentElement.clientWidth || 300;
  const tr = 'transform .3s cubic-bezier(0.32, 0.72, 0, 1)';
  const prev = document.querySelector('.cal-prev');
  const next = document.querySelector('.cal-next');
  [cur, prev, next].forEach(p => { if (p) p.style.transition = tr; });
  if (delta === 0) { setCalPanels(0); return; } // откат на место — без блокировки драга
  calAnimating = true; // до конца анимации новые драги не берём
  const incoming = delta === 1 ? next : prev;
  const other = delta === 1 ? prev : next;
  cur.style.transform = `translateX(${delta === 1 ? -w : w}px)`;
  if (incoming) incoming.style.transform = 'translateX(0)';
  if (other) other.style.transform = delta === 1 ? 'translateX(-100%)' : 'translateX(100%)';
  setTimeout(() => {
    if (delta !== 0) {
      const dd = new Date(state.calendarDate); dd.setMonth(dd.getMonth() + delta);
      state.calendarDate = dd;
    }
    const card = document.getElementById('calendar-card');
    if (card) card.outerHTML = getHeatmap(); // чистая пересборка, прокрутка не сбрасывается
    calAnimating = false;
  }, 320);
}

// Перестановка упражнений: карточка поднимается после короткого удержания.
let exerciseSortPointer = null;
let exerciseSortHoldTimer = null;

function commitExerciseSort(list) {
  const t = getCurrentTraining();
  if (!t || !list) return;
  const ids = Array.from(list.querySelectorAll(':scope > .exercise-sort-row')).map(row => row.dataset.exerciseId);
  if (ids.length !== t.exercises.length) return;
  const byId = new Map(t.exercises.map(ex => [ex.id, ex]));
  const reordered = ids.map(id => byId.get(id)).filter(Boolean);
  if (reordered.length !== t.exercises.length) return;
  if (reordered.every((ex, index) => ex.id === t.exercises[index].id)) return;
  t.exercises = reordered;
  persist();
  haptic(12);
  render();
}

function beginExerciseSort(drag) {
  if (!drag || exerciseSortPointer !== drag || drag.active) return;
  drag.active = true;
  drag.row.classList.add('sorting');
  drag.row.style.setProperty('--sort-drag-y', '0px');
  haptic(8);
}

function updateExerciseSort(drag, clientY) {
  if (!drag || !drag.active) return;
  const siblings = Array.from(drag.list.querySelectorAll(':scope > .exercise-sort-row')).filter(row => row !== drag.row);
  let before = null;
  for (const candidate of siblings) {
    const rect = candidate.getBoundingClientRect();
    if (clientY < rect.top + rect.height / 2) { before = candidate; break; }
  }
  if (before) {
    drag.list.insertBefore(drag.row, before);
  } else {
    // Карточку ставим сразу после последнего упражнения, но не в конец
    // общего контейнера: ниже находятся кнопки добавления/завершения.
    const exerciseRows = Array.from(drag.list.querySelectorAll(':scope > .exercise-sort-row'));
    const lastRow = exerciseRows[exerciseRows.length - 1];
    if (lastRow && lastRow !== drag.row) drag.list.insertBefore(drag.row, lastRow.nextElementSibling);
  }
  // getBoundingClientRect включает прежний translateY. Вычитаем его,
  // чтобы каждый кадр рассчитывался от реальной позиции в потоке, а не
  // накапливал предыдущий сдвиг и не начинал «прыгать».
  const previousTranslate = Number.parseFloat(drag.row.style.getPropertyValue('--sort-drag-y')) || 0;
  const layoutTop = drag.row.getBoundingClientRect().top - previousTranslate;
  drag.row.style.setProperty('--sort-drag-y', (clientY - drag.grabOffset - layoutTop) + 'px');
}

function finishExerciseSort(drag, cancelled) {
  if (!drag || exerciseSortPointer !== drag) return;
  clearTimeout(exerciseSortHoldTimer);
  exerciseSortHoldTimer = null;
  exerciseSortPointer = null;
  if (!drag.active) return;
  drag.row.classList.remove('sorting');
  drag.row.style.removeProperty('--sort-drag-y');
  if (cancelled) { drag.list.insertBefore(drag.row, drag.originalNext && drag.originalNext.parentElement === drag.list ? drag.originalNext : null); return; }
  suppressClickUntil = Date.now() + 450;
  commitExerciseSort(drag.list);
}

function startExerciseSort(row, list, y, pointerId, source) {
  const rect = row.getBoundingClientRect();
  const drag = { row, list, startY:y, grabOffset:y - rect.top, pointerId, source, active:false, originalNext:row.nextElementSibling };
  exerciseSortPointer = drag;
  exerciseSortHoldTimer = setTimeout(() => beginExerciseSort(drag), 180);
  return drag;
}

function moveExerciseSort(y, pointerId, source, event) {
  const drag = exerciseSortPointer;
  if (!drag || drag.source !== source || (pointerId != null && drag.pointerId !== pointerId)) return;
  if (!drag.active && Math.abs(y - drag.startY) > 8) { clearTimeout(exerciseSortHoldTimer); exerciseSortPointer = null; return; }
  if (!drag.active) return;
  if (event && event.cancelable) event.preventDefault();
  updateExerciseSort(drag, y);
}

function moveExerciseWithKeyboard(ev, row) {
  if (!ev.altKey || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return;
  const sibling = ev.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
  if (!sibling || !sibling.classList.contains('exercise-sort-row')) return;
  ev.preventDefault();
  if (ev.key === 'ArrowUp') row.parentElement.insertBefore(row, sibling); else row.parentElement.insertBefore(sibling, row);
  commitExerciseSort(row.parentElement);
}
function initGestures() {
  let dragStarted = false, dragBase = 0, canRepeat = false;

  // На компьютере: удержание карточки мышью запускает сортировку.
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const row = e.target.closest('.exercise-sort-row');
    if (!row || state.view !== 'training') return;
    startExerciseSort(row, row.parentElement, e.clientY, e.pointerId, 'mouse');
  });
  document.addEventListener('pointermove', e => moveExerciseSort(e.clientY, e.pointerId, 'mouse', e), { passive:false });
  document.addEventListener('pointerup', () => { if (exerciseSortPointer && exerciseSortPointer.source === 'mouse') finishExerciseSort(exerciseSortPointer, false); });
  document.addEventListener('pointercancel', () => { if (exerciseSortPointer && exerciseSortPointer.source === 'mouse') finishExerciseSort(exerciseSortPointer, true); });

  // На телефоне обычная прокрутка сохраняется; сортировка включается после удержания.
  document.addEventListener('touchstart', e => {
    const touch = e.changedTouches[0];
    const row = e.target.closest('.exercise-sort-row');
    if (!row || state.view !== 'training' || exerciseSortPointer) return;
    startExerciseSort(row, row.parentElement, touch.clientY, touch.identifier, 'touch');
  }, { passive:true });
  document.addEventListener('touchmove', e => {
    const touch = e.changedTouches[0];
    moveExerciseSort(touch.clientY, touch.identifier, 'touch', e);
  }, { passive:false });
  document.addEventListener('touchend', () => { if (exerciseSortPointer && exerciseSortPointer.source === 'touch') finishExerciseSort(exerciseSortPointer, false); }, { passive:true });
  document.addEventListener('touchcancel', () => { if (exerciseSortPointer && exerciseSortPointer.source === 'touch') finishExerciseSort(exerciseSortPointer, true); }, { passive:true });
  // Перетаскивание начинается только с отдельной ручки: обычное нажатие
  // по карточке по-прежнему открывает упражнение, а свайпы не конфликтуют.
  document.addEventListener('pointerdown', e => {
    const handle = e.target.closest('.exercise-drag-handle');
    if (!handle || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const row = handle.closest('.exercise-sort-row');
    const list = row && row.parentElement;
    if (!row || !list || state.view !== 'training') return;
    e.preventDefault();
    exerciseSortPointer = { handle, row, list, pointerId: e.pointerId, startY: e.clientY, moved: false };
    row.classList.add('sorting');
    try { handle.setPointerCapture(e.pointerId); } catch (_) {}
  });

  document.addEventListener('pointermove', e => {
    const drag = exerciseSortPointer;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (!drag.moved && Math.abs(e.clientY - drag.startY) < 5) return;
    drag.moved = true;
    e.preventDefault();
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.exercise-sort-row');
    if (!target || target === drag.row || target.parentElement !== drag.list) return;
    const rect = target.getBoundingClientRect();
    if (e.clientY < rect.top + rect.height / 2) drag.list.insertBefore(drag.row, target);
    else drag.list.insertBefore(drag.row, target.nextElementSibling);
  }, { passive: false });

  const finishExerciseSort = e => {
    const drag = exerciseSortPointer;
    if (!drag || (e && drag.pointerId !== e.pointerId)) return;
    exerciseSortPointer = null;
    drag.row.classList.remove('sorting');
    if (drag.moved) {
      suppressClickUntil = Date.now() + 450;
      commitExerciseSort(drag.list);
    }
  };
  document.addEventListener('pointerup', finishExerciseSort);
  document.addEventListener('pointercancel', finishExerciseSort);

  document.addEventListener('touchstart', e => {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    
    isCalendarSwipe = !!e.target.closest('#calendar-card');
    // Во время анимации пролистывания новый драг не берём: на панелях
    // активны inline-переходы, драг с ними дёргается
    if (isCalendarSwipe && !activeSwipeElement && !calAnimating) {
      calDrag = { sx: touch.clientX, sy: touch.clientY, engaged: false, dx: 0, w: 0, lastDx: 0, lastT: performance.now(), v: 0, raf: 0 };
    } else {
      calDrag = null;
    }
    isEdgeSwipe = touch.clientX < 30;

    // Сброс драг-классов направления с прошлых перетаскиваний
    document.querySelectorAll('.swipe-container.drag-rep, .swipe-container.drag-del').forEach(c => {
      c.classList.remove('drag-rep'); c.classList.remove('drag-del');
    });

    // Свайп доступен только строкам с реальными действиями
    // (например, повторить/удалить тренировку). Карточки упражнений
    // и подходов в готовой программе — статичные и не должны смещаться.
    const swipeCandidate = e.target.closest('.swipe-content');
    activeSwipeElement = swipeCandidate && swipeCandidate.closest('.swipe-container')
      ? swipeCandidate
      : null;
    if (activeSwipeElement) {
      document.querySelectorAll('.swipe-content.swiped, .swipe-content.swiped-rep').forEach(el => {
        if (el !== activeSwipeElement) { el.classList.remove('swiped'); el.classList.remove('swiped-rep'); }
      });
      dragBase = activeSwipeElement.classList.contains('swiped') ? -80
               : activeSwipeElement.classList.contains('swiped-rep') ? 80 : 0;
      // Повторить есть только у строк тренировок: у упражнений и подходов
      // движение вправо остаётся с сопротивлением
      const cont = activeSwipeElement.closest('.swipe-container');
      canRepeat = !!(cont && cont.querySelector('.repeat-action'));
    }
  }, { passive: true });

  document.addEventListener('touchmove', e => {
    if (calDrag) {
      const touch = e.touches[0];
      const dx = touch.clientX - calDrag.sx;
      const dy = touch.clientY - calDrag.sy;
      // Включаем драг только при явном горизонтальном жесте —
      // вертикальный скролл по календарю остаётся скроллом страницы
      // e.cancelable=false значит: браузер уже забрал жест под вертикальный
      // скролл. Такой жест драгом не становимся — иначе страница едет
      // вверх-вниз одновременно со слайдом панелей (ощущение дрожи)
      if (!calDrag.engaged && e.cancelable && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        calDrag.engaged = true;
        const vp = document.getElementById('cal-viewport');
        if (vp) {
          calDrag.w = vp.clientWidth;
          vp.classList.add('cal-dragging');
          // гасим inline-переходы, оставшиеся от предыдущего пролистывания:
          // они сильнее класса .cal-dragging и заставляли панели догонять
          // палец с пружинным запаздыванием
          vp.querySelectorAll('.cal-panel').forEach(p => { p.style.transition = 'none'; });
        }
      }
      if (calDrag.engaged) {
        e.preventDefault();
        const w = calDrag.w || 300;
        let x = dx;
        if (x > w) x = w;
        if (x < -w) x = -w;
        calDrag.dx = x;
        const t = performance.now();
        if (t > calDrag.lastT) {
          calDrag.v = (x - calDrag.lastDx) / (t - calDrag.lastT); // скорость для флика
          calDrag.lastDx = x; calDrag.lastT = t;
        }
        // одна перерисовка на кадр: пачка touchmove за кадр не должна
        // перезаписывать стили несколько раз — на слабых устройствах это рывки
        if (!calDrag.raf) {
          calDrag.raf = requestAnimationFrame(() => {
            calDrag.raf = 0;
            if (calDrag) setCalPanels(calDrag.dx);
          });
        }
        return;
      }
      return;
    }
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
      if (x > 0) x = canRepeat ? (x > 80 ? 80 + (x - 80) * 0.3 : x) : x * 0.3; // вправо открывает «Повторить», иначе сопротивление
      if (x < -80) x = -80 + (x + 80) * 0.3;       // сопротивление дальше полного открытия
      activeSwipeElement.style.transform = `translateX(${x}px)`;
      // направление драга в реальном времени: заливка следует за пальцем
      const c = activeSwipeElement.closest('.swipe-container');
      if (c) {
        const wasRep = c.classList.contains('drag-rep');
        const wasDel = c.classList.contains('drag-del');
        c.classList.toggle('drag-rep', canRepeat && x > 40);
        c.classList.toggle('drag-del', x < -40);
        // короткий тик в момент, когда строка «встала» на зону действия
        if (!wasDel && x < -40) haptic(8);
        if (!wasRep && canRepeat && x > 40) haptic(8);
      }
    }
  }, { passive: false });

  document.addEventListener('touchend', e => {
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = Math.abs(touch.clientY - touchStartY);

    if (calDrag) {
      endCalDrag();
      isCalendarSwipe = false;
      return;
    }

    // Свайп назад с левого края имеет приоритет над каруселью фаз:
    // возврат на предыдущий экран доступен с любой выбранной фазы.
    if (isEdgeSwipe && deltaX > 60 && deltaY < 60) {
      handleSwipeBack();
    }

    if (dragStarted && activeSwipeElement) {
      const el = activeSwipeElement;
      el.classList.remove('dragging');
      el.style.transform = '';
      // до подтверждения строка возвращается в закрытый вид: окно диалога
      // не должно висеть над строкой, «залитой» цветом действия
      const cont0 = el.closest('.swipe-container');
      if (cont0) { cont0.classList.remove('drag-rep'); cont0.classList.remove('drag-del'); }
      const totalX = dragBase + deltaX;
      suppressClickUntil = Date.now() + 400; // тап после перетаскивания не открывает строку
      const cont = el.closest('.swipe-container');
      const tid = cont ? cont.getAttribute('data-training-id') : null;
      // Дожатие дальше полного открытия (зона сопротивления) — действие
      // срабатывает само по отпусканию пальца, как в нативных списках iOS.
      // Вправо — «Повторить» сразу; влево — «Удалить» с подтверждением
      const eid = cont ? cont.getAttribute('data-exercise-id') : null;
      const sid = cont ? cont.getAttribute('data-set-id') : null;
      // вправо — «Повторить» только у тренировок; у упражнений и подходов
      // правый жест всегда возвращает строку на место
      if (tid && totalX > 110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); repeatTraining(tid, cont);
      } else if (tid && totalX < -110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); deleteTraining(tid, cont);
      } else if (eid && totalX < -110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); deleteExercise(eid, cont);
      } else if (sid && totalX < -110) {
        el.classList.remove('swiped'); el.classList.remove('swiped-rep');
        haptic(15); deleteSet(sid, cont);
      } else if (totalX < -40) { if (!el.classList.contains('swiped')) haptic(8); el.classList.add('swiped'); el.classList.remove('swiped-rep'); }
      else if (canRepeat && totalX > 40) { if (!el.classList.contains('swiped-rep')) haptic(8); el.classList.add('swiped-rep'); el.classList.remove('swiped'); }
      else { el.classList.remove('swiped'); el.classList.remove('swiped-rep'); }
    } else if (activeSwipeElement && deltaY < 60) {
      // быстрый флик без перетаскивания — прежнее пороговое поведение
      const total = dragBase + deltaX;
      if (total < -40) { if (!activeSwipeElement.classList.contains('swiped')) haptic(8); activeSwipeElement.classList.add('swiped'); activeSwipeElement.classList.remove('swiped-rep'); }
      else if (canRepeat && total > 40) { if (!activeSwipeElement.classList.contains('swiped-rep')) haptic(8); activeSwipeElement.classList.add('swiped-rep'); activeSwipeElement.classList.remove('swiped'); }
      else if (Math.abs(deltaX) > 40) { activeSwipeElement.classList.remove('swiped'); activeSwipeElement.classList.remove('swiped-rep'); }
    }

    isEdgeSwipe = false;
    activeSwipeElement = null;
    dragStarted = false;
  }, { passive: true });

  document.addEventListener('touchcancel', () => {
    if (activeSwipeElement) {
      activeSwipeElement.classList.remove('dragging');
      activeSwipeElement.style.transform = '';
      const c = activeSwipeElement.closest('.swipe-container');
      if (c) { c.classList.remove('drag-rep'); c.classList.remove('drag-del'); }
    }
    if (calDrag) endCalDrag();
  });
}

function handleSwipeBack() {
  // свайп с края сначала закрывает пропуск/сканер, потом модалки, потом экраны
  if (document.getElementById('gym-pass-scan-overlay') || document.getElementById('gym-pass-overlay')) {
    closeGymPassViews();
    return;
  }
  if (exPreviewOpen) { closeExPreview(); return; }
  if (state.modal) {
    closeModal();
  } else if (state.view !== 'home') {
    goBack(); // возврат ровно туда, откуда пришли
  }
}

function handleListItemClick(ev, action, id) {
  if (Date.now() < suppressClickUntil) return;
  const content = ev.currentTarget;
  if (content.classList.contains('swiped') || content.classList.contains('swiped-rep')) {
    content.classList.remove('swiped');
    content.classList.remove('swiped-rep');
    return;
  }
  if (action === 'openTraining') openTraining(id);
  else if (action === 'openExercise') openExercise(id);
  else if (action === 'editSet') editSet(id);
}
