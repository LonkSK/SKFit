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
      im.onload = () => {
        // Не считаем картинку готовой, пока браузер не декодировал первый кадр.
        const decoded = typeof im.decode === 'function' ? im.decode() : Promise.resolve();
        decoded.then(() => resolve(im)).catch(() => resolve(im));
      };
      im.onerror = () => resolve(null);
      im.src = 'assets/exercises/' + media.img + '.gif';
    });
    exImgPreload.set(name, p);
  }
  return p;
}

// Точка начала касания: если палец сдвинулся дальше порога — это скролл,
// а не зажатие, и таймер превью отменяется
let exPressX = 0, exPressY = 0;

// Секция аккордеона: заголовок-категория со счётчиком и свёрнутый список.
// Индексы exPickerNames назначаются при построении — сворачивание через CSS
// на них не влияет, долгий тап и тап по строкам работают как раньше
// Миниатюра в списке выбора: фиксируем первый кадр GIF на canvas,
// чтобы изображение не проигрывалось прямо в строке упражнения.
function freezeExOptionThumb(img) {
  if (!img || !img.parentElement || img.dataset.frozen === '1') return;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 1;
    canvas.height = img.naturalHeight || 1;
    canvas.className = img.className;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    img.dataset.frozen = '1';
    img.replaceWith(canvas);
  } catch (e) {}
}

function exOptionThumb(name, idx) {
  const media = exerciseMedia[name];
  if (!media || !media.img) return '<span class="ex-option-thumb-wrap is-empty" aria-hidden="true"><span class="ex-option-thumb-placeholder">🏋</span></span>';
  const preloadOnLoad = Number.isInteger(idx) ? `; preloadExImage(exPickerNames[${idx}])` : '';
  return `<span class="ex-option-thumb-wrap" onclick="event.stopPropagation(); showExPreview(exPickerNames[${idx}])"><img class="ex-option-thumb" src="assets/exercises/${escapeHtml(media.img)}.gif" alt="" loading="lazy" decoding="async" onload="freezeExOptionThumb(this)${preloadOnLoad}" onerror="this.parentElement.classList.add('is-empty')"><span class="ex-option-thumb-placeholder" aria-hidden="true">🏋</span></span>`;
}
function buildExAccordion(label, names, currentExNames, isOpen = false) {
  const available = names.filter(n => !currentExNames.includes(n));
  if (!available.length) return '';
  const bodyId = 'ex-acc-body-' + exPickerNames.length;
  let rows = '';
  for (const n of available) {
    const idx = exPickerNames.push(n) - 1;
    rows += `<div role="button" tabindex="0" class="ex-option" oncontextmenu="return false"
      ontouchstart="startExPreview(event, this, ${idx})" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
      onmousedown="startExPreview(event, this, ${idx})" onmouseup="endExPreview()" onmouseleave="endExPreview()"
      onclick="exOptionClick(${idx})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();exOptionClick(${idx})}">
      ${exOptionThumb(n, idx)}<span class="ex-option-name">${escapeHtml(n)}</span>${exUsageBadge(n)}${exFavoriteButton(n, idx)}</div>`;
  }
  return `
    <div class="ex-acc${isOpen ? ' open' : ''}${label === 'Избранное' ? ' ex-favorites-section' : ''}">
      <button type="button" class="ex-acc-header" onclick="toggleExAccordion(this)" aria-expanded="${isOpen}" aria-controls="${bodyId}">
        <span class="ex-acc-name">${escapeHtml(label)}</span>
        <span class="ex-acc-count">${available.length}</span>
        <span class="ex-acc-chevron">›</span>
      </button>
      <div class="ex-acc-body" id="${bodyId}" aria-hidden="${!isOpen}" ${isOpen ? '' : 'inert'}>${rows}</div>
    </div>`;
}

function startExPreview(ev, row, idx) {
  if (ev.target && ev.target.closest && ev.target.closest('.ex-option-favorite')) return;
  cancelExPress();
  const name = exPickerNames[idx];
  preloadExImage(name);
  const t = ev.touches ? ev.touches[0] : ev;
  exPressX = t.clientX; exPressY = t.clientY;
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    showExPreview(name);
  }, 500);
}
function moveExPreview(ev) {
  if (!exPressTimer) return; // превью уже открыто или жест закончен — не мешаем
  const t = ev.touches ? ev.touches[0] : ev;
  if (Math.abs(t.clientX - exPressX) > 10 || Math.abs(t.clientY - exPressY) > 10) cancelExPress();
}
function endExPreview() {
  cancelExPress();
  document.querySelectorAll('.prog-ex-pressed').forEach(el => el.classList.remove('prog-ex-pressed'));
}

// Долгий тап по строке упражнения на экране программы: то же превью, что в
// пикере при ручном создании, но без кнопки «Добавить» — из программы
// упражнение не добавляют. Передача имени через dataset обходит экранирование
// кавычек в inline-атрибутах
function startProgExPreview(ev, row, name) {
  cancelExPress();
  if (row && row.classList) row.classList.add('prog-ex-pressed');
  preloadExImage(name);
  const t = ev.touches ? ev.touches[0] : ev;
  exPressX = t.clientX; exPressY = t.clientY;
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    showExPreview(name, true);
  }, 500);
}

// Долгий тап по строке упражнения в списке тренировки: то же превью техники,
// без кнопки «Добавить» — упражнение уже в тренировке. Имя берём из dataset
// строки (data-exname) — кавычки в названии безопасны.
// Свайп не мешает: движение пальца отменяет таймер превью, а клик сразу
// после открытия гасится через suppressClickUntil в showExPreview
function startTrainingExPreview(ev, row) {
  cancelExPress();
  const name = row && row.dataset ? row.dataset.exname : null;
  if (!name) return;
  preloadExImage(name);
  const t = ev.touches ? ev.touches[0] : ev;
  exPressX = t.clientX; exPressY = t.clientY;
  // Сначала даём жесту перейти в режим перестановки (карточка утопится
  // примерно через 180 мс). Если пользователь продолжает удерживать её,
  // но не двигает, позже показываем превью.
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    showExPreview(name, true);
  }, 650);
}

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

function showExPreview(name, noAdd) {
  closeExPreview();
  exPreviewOpen = true;
  suppressClickUntil = Date.now() + 400; // клик от отпускания пальца после долгого тапа не открывает строку под превью

  const addIdx = noAdd ? -1 : exPickerNames.indexOf(name);

  // Карточка открывается мгновенно, без ожидания сети: пока гифка качается,
  // пользователь уже читает описание. Анимация доезжает следом и
  // плавно проявляется в уже открытой карточке
  const ov = document.createElement('div');
  ov.id = 'ex-preview-overlay';
  // Правка 17: тап по затемнённому фону мимо карточки закрывает превью,
  // тапы по самой карточке (скролл описания, гифка) — нет
  ov.addEventListener('click', e => { if (e.target === ov) closeExPreview(); });
  ov.innerHTML = `
    <div class="ex-preview-card">
      <div class="ex-preview-head">
        <div class="ex-preview-title">${escapeHtml(name)}</div>
        <button class="ex-preview-close" onclick="closeExPreview()">\u2715</button>
      </div>
      ${exerciseDescHtml(name)}
      <div class="ex-preview-actions">
        ${noAdd ? '' : `<button class="ex-preview-add" onclick="quickAddExercise(exPickerNames[${addIdx}])">Добавить</button>`}
        <button class="ex-preview-cancel" onclick="closeExPreview()">Закрыть</button>
      </div>
    </div>`;
  document.body.appendChild(ov);

  // Гифка вставляется, когда готова. decode() дожидается отрисовки первого
  // кадра: без него в карточку успевает попасть «пустой» или растянутый кадр
  preloadExImage(name).then(im => {
    if (!im || !exPreviewOpen) return; // превью закрыли, пока грузилась гифка
    im.decode().then(() => {
      const ovNow = document.getElementById('ex-preview-overlay');
      if (!exPreviewOpen || !ovNow) return;
      insertExImg(ovNow, im);
    }).catch(() => {});
  });
}

// Вставка гифки в открытую карточку: измеряется её фактическая внутренняя
// ширина, картинка вписывается точно — какие бы размеры карточки ни были
// заданы в стилях. Повторная вставка исключена проверкой .ex-preview-img-wrap
function insertExImg(ov, img) {
  if (ov.querySelector('.ex-preview-img-wrap')) return;
  const cardEl = ov.querySelector('.ex-preview-card');
  if (!cardEl) return;
  // Внутренняя ширина = clientWidth минус паддинги 16×2 и рамка 1×2
  // (box-sizing: border-box включает их в clientWidth)
  const innerW = Math.max(120, cardEl.clientWidth - 34);
  const maxH = Math.max(180, Math.round(window.innerHeight * 0.5));
  let w = innerW;
  let h = Math.round(w * img.naturalHeight / img.naturalWidth);
  if (h > maxH) { h = maxH; w = Math.round(h * img.naturalWidth / img.naturalHeight); }
  const wrap = document.createElement('div');
  wrap.className = 'ex-preview-img-wrap';
  wrap.style.width = w + 'px';
  wrap.style.height = h + 'px';
  img.className = 'ex-preview-img';
  img.alt = '';
  img.setAttribute('width', w);
  img.setAttribute('height', h);
  wrap.appendChild(img);
  ov.querySelector('.ex-preview-head').after(wrap);
}

function quickAddExercise(name) {
  const t = getCurrentTraining();
  if (!t) return; // тренировка закрылась, пока открывался пикер — не падаем
  const newExercise = { id: uid(), name: name, sets: [] };
  t.exercises.push(newExercise);
  persist(); closeExPreview(); closeModal();
  rememberNavReturn('exercise', navSnapshot());
  state.currentExerciseId = newExercise.id; state.view = 'exercise'; render();
  setTimeout(() => openAddSet(), 300);
}
// Подсказки похожих упражнений из общей библиотеки.
// Поиск локальный: не отправляет введённый текст на сервер и не меняет его без выбора пользователя.
let exerciseSuggestionNames = [];
function normalizeExerciseSearch(value) {
  return String(value || '').toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
function getSimilarLibraryExercises(query) {
  const q = normalizeExerciseSearch(query);
  if (q.length < 2) return [];
  const queryTokens = [...new Set(q.split(/\s+/).filter(token => token.length > 1))];
  if (!queryTokens.length) return [];
  const library = [...new Set([
    ...Object.values(exercisesByGroup || {}).flat(),
    ...Object.values(universalExercises || {}).flat()
  ])];
  return library.map(name => {
    const normalized = normalizeExerciseSearch(name);
    if (!normalized || normalized === q) return null;
    const tokens = [...new Set(normalized.split(/\s+/).filter(token => token.length > 1))];
    const matched = queryTokens.filter(token => tokens.some(candidate => candidate === token || candidate.startsWith(token) || token.startsWith(candidate)));
    const coverage = matched.length / queryTokens.length;
    const precision = matched.length / Math.max(1, tokens.length);
    let score = coverage * 0.72 + precision * 0.28;
    if (normalized.includes(q) || q.includes(normalized)) score = Math.max(score, 0.96);
    return { name, score };
  }).filter(item => item && item.score >= 0.30)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'ru'))
    .slice(0, 5)
    .map(item => item.name);
}
function closeExerciseSuggestions() {
  const panel = document.getElementById('exercise-suggestions');
  if (panel) {
    panel.hidden = true;
    panel.innerHTML = '';
  }
  exerciseSuggestionNames = [];
}
function updateExerciseSuggestions(input) {
  const query = input && input.value ? input.value.trim() : '';
  const names = getSimilarLibraryExercises(query);
  const panel = document.getElementById('exercise-suggestions');
  if (!panel) return;
  if (!names.length) { closeExerciseSuggestions(); return; }
  exerciseSuggestionNames = names;
  panel.hidden = false;
  const rows = names.map((name, index) => {
    const media = exerciseMedia[name];
    const thumb = media && media.img
      ? `<span class="ex-option-thumb-wrap"><img class="ex-option-thumb" src="assets/exercises/${escapeHtml(media.img)}.gif" alt="" loading="lazy" decoding="async" onload="freezeExOptionThumb(this)" onerror="this.parentElement.classList.add('is-empty')"><span class="ex-option-thumb-placeholder" aria-hidden="true">🏋</span></span>`
      : '<span class="ex-option-thumb-wrap is-empty"><span class="ex-option-thumb-placeholder" aria-hidden="true">🏋</span></span>';
    return `<div class="ex-option ex-suggestion-option" role="button" tabindex="0" oncontextmenu="return false" ontouchstart="startSuggestionExPreview(event, this, ${index})" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)" onmousedown="startSuggestionExPreview(event, this, ${index})" onmouseup="endExPreview()" onmouseleave="endExPreview()" onclick="chooseExerciseSuggestion(${index})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();chooseExerciseSuggestion(${index})}">${thumb}<span class="ex-option-name">${escapeHtml(name)}</span><span class="ex-suggestion-select">Выбрать</span></div>`;
  }).join('');
  panel.innerHTML = '<div class="ex-suggest-title">Похожие упражнения из библиотеки</div>' + rows;
}

// Долгое нажатие в выпадающих подсказках использует то же превью, что и
// основной список. Добавляем имя в общий индекс только для кнопки «Добавить»
// внутри карточки превью; само нажатие «Выбрать» остаётся отдельным действием.
function startSuggestionExPreview(ev, row, index) {
  if (ev.target && ev.target.closest && ev.target.closest('.ex-suggestion-select')) return;
  cancelExPress();
  const name = exerciseSuggestionNames[index];
  if (!name) return;
  preloadExImage(name);
  const t = ev.touches ? ev.touches[0] : ev;
  exPressX = t.clientX; exPressY = t.clientY;
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    if (!exPickerNames.includes(name)) exPickerNames.push(name);
    showExPreview(name);
  }, 500);
}
function chooseExerciseSuggestion(index) {
  if (exPreviewOpen || Date.now() < suppressClickUntil) return;
  const name = exerciseSuggestionNames[index];
  if (!name) return;
  closeExerciseSuggestions();
  quickAddExercise(name);
}
function handleAddExercise(ev) {
  ev.preventDefault(); const fd = new FormData(ev.target); const name = fd.get('name').trim(); if (!name) return;
  closeExerciseSuggestions();
  quickAddExercise(name);
}
function deleteExercise(id, el) {
  const t = getCurrentTraining();
  if (t && t.planRef) return;
  closeSwipeRow(el);
  showConfirm('Удалить упражнение?', { danger: true }).then(ok => {
    if (!ok) return;
    animateRemove(el, () => {
      const t = getCurrentTraining(); if (t) t.exercises = t.exercises.filter(e => e.id !== id);
      persist(); backToTraining();
    });
  });
}

function getLastSetOfCurrentExercise() {
  const e = getCurrentExercise();
  return e && e.sets.length ? e.sets[e.sets.length - 1] : null;
}

function openAddSet(existing) {
  const e = getCurrentExercise();
  const t = getCurrentTraining();
  if (!e || !t) { closeModal(); return; } // контекст потерян (синхронизация, выход на главную) — окно не открываем
  const prev = getPreviousSetsForExercise(e.name, t.id, !t.planRef);
  // Вес индивидуален и берётся из последней прошлой тренировки с этим упражнением,
  // независимо от того, была тренировка свободной или программной.
  const prevWeight = getPreviousSetsForExercise(e.name, t.id, false, 'weight');
  const currentSetNumber = existing
    ? Math.max(1, e.sets.findIndex(set => set.id === existing.id) + 1)
    : e.sets.length + 1;
  const previousSet = prev && prev.sets.find(set => set.setNumber === currentSetNumber);
  const previousNote = previousSet && typeof previousSet.notes === 'string' ? previousSet.notes.trim() : '';
  const s = existing || {};
  const setType = getExerciseSetType(e.name);
  const firstPrev = prev && prev.sets.length ? prev.sets[0] : null;
  const lastSet = existing ? null : getLastSetOfCurrentExercise();
  // Предыдущий подход ищем по позиции, а не по последнему элементу массива:
  // в программах все плановые подходы заранее созданы пустыми.
  const previousCurrentSet = currentSetNumber > 1 ? e.sets[currentSetNumber - 2] : null;
  const base = existing || lastSet || firstPrev || {};
  const programPreset = t.planRef && typeof getProgramSetPreset === 'function'
    ? getProgramSetPreset(t, e, currentSetNumber)
    : null;
  // Сначала сохраняем уже введённый вес; пустая заготовка программы не блокирует подстановку из истории.
  const previousWeightSet = prevWeight && prevWeight.sets.find(set => set.setNumber === currentSetNumber);
  const weightSource = existing && existing.weight != null
    ? existing.weight
    : previousWeightSet && previousWeightSet.weight != null
      ? previousWeightSet.weight
      : previousCurrentSet && previousCurrentSet.weight != null
        ? previousCurrentSet.weight
        : '';
  const weightVal = weightSource != null ? weightSource : '';
  const repsSource = existing && existing.reps != null
    ? existing.reps
    : t.planRef
      ? (programPreset && programPreset.reps != null ? programPreset.reps : base.reps)
      : (previousSet && previousSet.reps != null
          ? previousSet.reps
          : lastSet && lastSet.reps != null
            ? lastSet.reps
            : '');
  const repsVal = repsSource != null ? repsSource : '';
  const distanceVal = base.distance != null ? base.distance : '';
  const durationSource = existing && existing.duration != null
    ? existing.duration
    : (t.planRef && programPreset && programPreset.duration != null ? programPreset.duration : base.duration);
  const durationMinutesVal = durationSource != null ? Math.floor(durationSource / 60) : '';
  const durationSecondsVal = durationSource != null ? durationSource % 60 : '';
  const showWeight = setType === 'weight_reps' || setType === 'weight_time';
  const showReps = setType === 'weight_reps' || setType === 'reps';
  const showDistance = setType === 'distance_time';
  const showDuration = setType === 'distance_time' || setType === 'weight_time';
  openModal(`
    ${!existing || isPresetEmpty(existing) ? `<h2 class="set-current-number">Подход ${currentSetNumber}</h2>` : `<h2>Изменить подход</h2>`}
    ${prev ? `
      <div class="set-previous-results">
        <div class="set-previous-title">Предыдущая тренировка · ${formatShortDate(prev.date)}</div>
        <div class="set-previous-list">
          ${prev.sets.map((set, index) => '<div class="set-previous-item' + ((set.setNumber || index + 1) === currentSetNumber ? ' is-current-match' : '') + '"><div class="set-previous-row"><span>Подход ' + (set.setNumber || index + 1) + '</span>' + (set.notes && String(set.notes).trim() ? '<button type="button" class="set-prev-note-mini" aria-expanded="false" onclick="togglePreviousSetNote(this)">Заметка</button>' : '<span class="set-prev-note-placeholder" aria-hidden="true"></span>') + '<strong>' + escapeHtml(setText(set)) + '</strong></div>' + (set.notes && String(set.notes).trim() ? '<div class="set-prev-note-text" hidden>' + escapeHtml(String(set.notes).trim()) + '</div>' : '') + '</div>').join('')}
        </div>
      </div>
    ` : ''}
    <form onsubmit="handleSet(event, '${existing ? existing.id : ''}')">
      ${showDistance ? `
        <label>Дистанция (м)</label>
        <input name="distance" type="number" min="0" step="50" inputmode="numeric" value="${distanceVal}">
      ` : ''}
      ${showWeight ? `
        <label>Вес (кг)${setType === 'weight_time' ? ' · дополнительный' : ''}</label>
        <input name="weight" type="number" min="0" step="0.25" inputmode="decimal" value="${weightVal}">
        ${setType === 'weight_reps' ? `
          <div class="set-weight-quick">
            <button type="button" onclick="bump(this,1)">+1</button>
            <button type="button" onclick="bump(this,1.25)">+1,25</button>
            <button type="button" onclick="bump(this,2.5)">+2,5</button>
            <button type="button" onclick="bump(this,5)">+5</button>
            <button type="button" onclick="bump(this,10)">+10</button>
          </div>
        ` : ''}
      ` : ''}
      ${showReps ? `
        <label>Повторения (раз)</label>
        <input name="reps" type="number" min="0" inputmode="numeric" value="${repsVal}">
        ${setType === 'weight_reps' ? `
          <div class="set-reps-quick">
            ${[6,8,10,12,15].map(value => `<button type="button" onclick="chooseSetReps(this,${value})">${value}</button>`).join('')}
          </div>
        ` : ''}
      ` : ''}
      ${showDuration ? `
        <label>Время (мин:сек)</label>
        <div class="set-time-fields">
          <div><input name="durationMinutes" type="number" min="0" inputmode="numeric" placeholder="Мин" aria-label="Минуты" value="${durationMinutesVal}"><span>мин</span></div>
          <div><input name="durationSeconds" type="number" min="0" max="59" inputmode="numeric" placeholder="Сек" aria-label="Секунды" value="${durationSecondsVal}"><span>сек</span></div>
        </div>
      ` : ''}
      <div class="set-note-block">
        <button type="button" class="set-note-toggle${s.notes ? ' has-note' : ''}" aria-expanded="${s.notes ? 'true' : 'false'}" onclick="toggleSetNote(this)">
          <span>${s.notes ? 'Заметка к подходу' : 'Добавить заметку'}</span>
          <span class="set-note-chevron">${s.notes ? '⌃' : '⌄'}</span>
        </button>
        <div class="set-note-editor"${s.notes ? '' : ' hidden'}>
          <textarea name="notes" rows="2" placeholder="Например, самочувствие или техника выполнения">${escapeHtml(s.notes || '')}</textarea>
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Сохранить</button>
      </div>
    </form>
  `);
  setTimeout(() => $(showDistance ? 'input[name=distance]' : showWeight ? 'input[name=weight]' : showReps ? 'input[name=reps]' : 'input[name=durationMinutes]')?.focus(), 100);
}

function bump(btn, delta) {
  const input = btn.closest('form').querySelector('input[name=weight]');
  if (!input) return;
  const v = parseFloat(input.value) || 0;
  input.value = Math.round((v + delta) * 100) / 100;
}

function chooseSetReps(btn, value) {
  const input = btn.closest('form')?.querySelector('input[name=reps]');
  if (!input) return;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function togglePreviousSetNote(btn) {
  const item = btn.closest('.set-previous-item');
  const note = item && item.querySelector('.set-prev-note-text');
  if (!note) return;
  const expanded = btn.getAttribute('aria-expanded') === 'true';
  btn.setAttribute('aria-expanded', String(!expanded));
  note.hidden = expanded;
}
function toggleSetNote(btn) {
  const editor = btn.parentElement.querySelector('.set-note-editor');
  if (!editor) return;
  const expanded = btn.getAttribute('aria-expanded') === 'true';
  btn.setAttribute('aria-expanded', String(!expanded));
  editor.hidden = expanded;
  const chevron = btn.querySelector('.set-note-chevron');
  if (chevron) chevron.textContent = expanded ? '⌄' : '⌃';
  if (!expanded) editor.querySelector('textarea')?.focus();
}

function handleSet(ev, editId) {
  ev.preventDefault();
  const e = getCurrentExercise();
  if (!e) { closeModal(); render(); return; } // упражнение исчезло (синхронизация) — выходим без падения
  const t = getCurrentTraining(); // тренировка нужна для правила завершения (правка 22)
  const fd = new FormData(ev.target);
  const durationMinutes = Math.max(0, parseInt(fd.get('durationMinutes'), 10) || 0);
  const durationSeconds = Math.min(59, Math.max(0, parseInt(fd.get('durationSeconds'), 10) || 0));
  const durationTotal = durationMinutes * 60 + durationSeconds;
  const data = {
    weight: parseFloat(fd.get('weight')) || null,
    reps: parseInt(fd.get('reps'), 10) || null,
    distance: parseFloat(fd.get('distance')) || null,
    duration: durationTotal || null,
    notes: (fd.get('notes') || '').trim() || null
  };
  if (editId) {
    const s = e.sets.find(x => x.id === editId);
    if (!s) { closeModal(); render(); return; } // подход удалён (другим устройством) — не падаем
    // Пустая строка из плана, которую только что заполнили, — это выполненный
    // подход: запускаем отдых и ставим карточку сразу после неё.
    // Правка уже заполненного подхода (цифры, заметка) отдых не перезапускает
    const wasEmpty = s.weight == null && s.reps == null && s.distance == null && s.duration == null;
    const filled = data.weight != null || data.reps != null || data.distance != null || data.duration != null;
    Object.assign(s, data);
    // Правка 22: заполнен последний подход последнего упражнения тренировки
    // из плана — тренировка окончена. Отдых не запускаем: экран сразу
    // открывает план программы со списком тренировок
    if (wasEmpty && filled && isWorkoutFinished(t, e)) { closeModal(); stopTimer(); finishTraining(); return; }
    if (wasEmpty && filled) startTimer(REST_SECONDS_DEFAULT, s.id);
  } else {
    const ns = { id: uid(), ...data };
    e.sets.push(ns);
    // Правка 22: см. комментарий в ветке выше
    if (isWorkoutFinished(t, e)) { closeModal(); stopTimer(); finishTraining(); return; }
    startTimer(REST_SECONDS_DEFAULT, ns.id);
  }
  persist(); closeModal(); render();
}
function editSet(id) { const e = getCurrentExercise(); if (!e) return; const s = e.sets.find(x => x.id === id); if (s) openAddSet(s); }
function deleteSet(id, el) {
  const t = getCurrentTraining();
  if (t && t.planRef) return;
  closeSwipeRow(el);
  showConfirm('Удалить подход?', { danger: true }).then(ok => {
    if (!ok) return;
    animateRemove(el, () => {
      const e = getCurrentExercise();
      if (e) e.sets = e.sets.filter(s => s.id !== id);
      persist(); render();
    });
  });
}




// ============ ВЫБОР УПРАЖНЕНИЙ ДЛЯ ТРЕНИРОВКИ ============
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

// Избранное хранится отдельно от тренировок и разделяется по аккаунтам.
// Вместе с названием сохраняем исходную группу: одно и то же упражнение
// может встречаться в нескольких группах, но избранное привязано к месту добавления.
let favoriteExerciseCacheKey = null;
let favoriteExerciseNames = new Set();
let favoriteExerciseGroups = new Map();
function getFavoriteExerciseKey() {
  const account = typeof currentUser !== 'undefined' && currentUser ? currentUser.id : 'guest';
  return 'skfit_favorites_v1_' + account;
}
function inferFavoriteGroups(name) {
  const groups = [];
  for (const [group, names] of Object.entries(exercisesByGroup || {})) {
    if (names.includes(name)) groups.push(group);
  }
  for (const [group, names] of Object.entries(universalExercises || {})) {
    if (names.includes(name)) groups.push(group);
  }
  return groups;
}
function getFavoriteExercises() {
  const key = getFavoriteExerciseKey();
  if (favoriteExerciseCacheKey !== key) {
    favoriteExerciseCacheKey = key;
    favoriteExerciseNames = new Set();
    favoriteExerciseGroups = new Map();
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) {
        for (const item of saved) {
          if (typeof item === 'string') {
            favoriteExerciseNames.add(item);
            favoriteExerciseGroups.set(item, inferFavoriteGroups(item));
          } else if (item && typeof item.name === 'string') {
            favoriteExerciseNames.add(item.name);
            const groups = Array.isArray(item.groups) ? item.groups.filter(g => typeof g === 'string') : [];
            favoriteExerciseGroups.set(item.name, groups.length ? groups : inferFavoriteGroups(item.name));
          }
        }
      }
    } catch (e) {
      favoriteExerciseNames = new Set();
      favoriteExerciseGroups = new Map();
    }
  }
  return favoriteExerciseNames;
}
function getFavoriteGroups(name) {
  getFavoriteExercises();
  return favoriteExerciseGroups.get(name) || inferFavoriteGroups(name);
}
function saveFavoriteExercises() {
  try {
    const favorites = getFavoriteExercises();
    localStorage.setItem(getFavoriteExerciseKey(), JSON.stringify(
      [...favorites].map(name => ({ name, groups: getFavoriteGroups(name) }))
    ));
  } catch (e) { console.error('favorite exercises save error', e); }
}
// Счётчик использований упражнения в сохранённой истории.
// Синий цвет означает, что упражнение было в предыдущей тренировке
// с таким же названием (например, в предыдущей «Грудь - Бицепс»).
function exUsageBadge(name) {
  const current = getCurrentTraining();
  if (!current) return '<span class="ex-usage-count" aria-hidden="true">0</span>';
  const history = (state.trainings || []).filter(tr => tr.id !== current.id);
  let count = 0;
  for (const tr of history) {
    for (const ex of (tr.exercises || [])) {
      if (ex.name === name) count++;
    }
  }
  const previousAnalog = history
    .filter(tr => formatTitle(tr.title) === formatTitle(current.title))
    .sort((a, b) => {
      const byDate = new Date(b.date) - new Date(a.date);
      if (byDate) return byDate;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    })[0];
  const usedPreviously = !!(previousAnalog &&
    (previousAnalog.exercises || []).some(ex => ex.name === name));
  return '<span class="ex-usage-count' + (usedPreviously ? ' is-previous' : '') +
    '" aria-label="Выполнено раз: ' + count +
    (usedPreviously ? ', было в предыдущей аналогичной тренировке' : '') +
    '">' + count + '</span>';
}

function exFavoriteButton(name, idx) {
  const active = getFavoriteExercises().has(name);
  return `<button type="button" class="ex-option-favorite${active ? ' is-favorite' : ''}"
    data-favorite-index="${idx}" aria-label="${active ? 'Убрать из избранного' : 'Добавить в избранное'}" aria-pressed="${active}"
    onclick="event.stopPropagation(); toggleFavoriteExercise(${idx}, this); return false"
    onpointerdown="event.stopPropagation()" ontouchstart="event.stopPropagation()" onmousedown="event.stopPropagation()">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.75h12a1 1 0 0 1 1 1v16l-7-4-7 4v-16a1 1 0 0 1 1-1Z"/></svg>
  </button>`;
}

function getFavoriteGroupsForTraining(title) {
  const isOther = title === OTHER_CHIP;
  const titleGroups = isOther ? [...MUSCLE_GROUPS, 'Кардио'] : String(title || '').split(' - ').map(x => x.trim());
  const allowed = new Set(titleGroups);
  // Кардио — универсальная секция и доступна во всех тренировках.
  allowed.add('Кардио');
  const grouped = [];
  for (const group of [...MUSCLE_GROUPS, 'Кардио']) {
    if (!allowed.has(group)) continue;
    const names = [...getFavoriteExercises()].filter(name =>
      getFavoriteGroups(name).includes(group)
    );
    if (names.length) grouped.push([group, names]);
  }
  return grouped;
}
function buildFavoritesAccordion(title, currentExNames, isOpen = false) {
  const groups = getFavoriteGroupsForTraining(title)
    .map(([group, names]) => [group, names.filter(name => !currentExNames.includes(name))])
    .filter(([, names]) => names.length);
  const total = groups.reduce((sum, [, names]) => sum + names.length, 0);
  if (!total) return '';
  const bodyId = 'ex-acc-body-favorites-' + exPickerNames.length;
  const rows = groups.map(([group, names]) => buildExGroupRows(group, names, currentExNames)).join('');
  return `
    <div class="ex-acc ex-favorites-section${isOpen ? ' open' : ''}">
      <button type="button" class="ex-acc-header" onclick="toggleExAccordion(this)" aria-expanded="${isOpen}" aria-controls="${bodyId}">
        <span class="ex-acc-name">Избранное</span>
        <span class="ex-acc-count">${total}</span>
        <span class="ex-acc-chevron">›</span>
      </button>
      <div class="ex-acc-body" id="${bodyId}" aria-hidden="${!isOpen}" ${isOpen ? '' : 'inert'}>${rows}</div>
    </div>`;
}
function refreshFavoritePickerSection() {
  const picker = document.querySelector('.ex-picker');
  if (!picker) return;
  const oldSection = picker.querySelector('.ex-favorites-section');
  const wasOpen = !!(oldSection && oldSection.classList.contains('open'));
  if (oldSection) oldSection.remove();

  const t = getCurrentTraining();
  const currentExNames = t.exercises.map(e => e.name);
  const html = buildFavoritesAccordion(t.title, currentExNames, wasOpen);
  if (!html) return;
  picker.insertAdjacentHTML('afterbegin', html);
  if (wasOpen) {
    const body = picker.querySelector('.ex-favorites-section .ex-acc-body');
    if (body) requestAnimationFrame(() => { body.style.maxHeight = body.scrollHeight + 'px'; });
  }
}

function removeFavoriteRowSmooth(section, row) {
  if (!section || !row || row.dataset.removing === '1') return;
  row.dataset.removing = '1';
  row.style.pointerEvents = 'none';

  const height = row.getBoundingClientRect().height;
  const style = getComputedStyle(row);
  const animation = row.animate([
    {
      height: height + 'px',
      minHeight: style.minHeight,
      marginBottom: style.marginBottom,
      paddingTop: style.paddingTop,
      paddingBottom: style.paddingBottom,
      opacity: 1,
      filter: 'brightness(1) grayscale(0)'
    },
    {
      height: '0px',
      minHeight: '0px',
      marginBottom: '0px',
      paddingTop: '0px',
      paddingBottom: '0px',
      opacity: 0,
      filter: 'brightness(.65) grayscale(1)'
    }
  ], { duration: 280, easing: 'ease-in-out', fill: 'forwards' });

  animation.finished.then(() => {
    if (!row.isConnected) return;
    row.remove();

    const body = section.querySelector('.ex-acc-body');
    const remaining = body ? body.querySelectorAll('.ex-option').length : 0;
    const count = section.querySelector('.ex-acc-count');
    if (count) count.textContent = String(remaining);

    if (!remaining) {
      section.remove();
      return;
    }
    if (section.classList.contains('open') && body) {
      body.style.maxHeight = body.scrollHeight + 'px';
    }
  }).catch(() => {});
}

function toggleFavoriteExercise(idx, button) {
  const name = exPickerNames[idx];
  if (!name) return;
  const favorites = getFavoriteExercises();
  const removing = favorites.has(name);
  if (removing) {
    favorites.delete(name);
    favoriteExerciseGroups.delete(name);
  } else {
    favorites.add(name);
    const sourceSection = button && button.closest('.ex-acc:not(.ex-favorites-section)');
    const sourceGroup = sourceSection && sourceSection.querySelector('.ex-acc-name')?.textContent.trim();
    favoriteExerciseGroups.set(name, sourceGroup ? [sourceGroup] : getFavoriteGroups(name));
  }
  saveFavoriteExercises();

  // Состояние всех копий флажка меняется сразу; кнопку не блокируем
  // и не перестраиваем список под пальцем.
  document.querySelectorAll('.ex-option-favorite').forEach(flag => {
    const flagName = exPickerNames[Number(flag.dataset.favoriteIndex)];
    if (flagName !== name) return;
    flag.classList.toggle('is-favorite', !removing);
    flag.setAttribute('aria-pressed', String(!removing));
    flag.setAttribute('aria-label', removing ? 'Добавить в избранное' : 'Убрать из избранного');
  });

  const section = button && button.closest('.ex-acc');
  const row = button && button.closest('.ex-option');
  const isFavoriteRow = !!(section &&
    section.classList.contains('ex-favorites-section'));

  // Удаление из самой категории «Избранное» сопровождаем анимацией.
  // При изменении флажка в исходной категории список обновится при её сворачивании.
  if (removing && isFavoriteRow && row) {
    removeFavoriteRowSmooth(section, row);
  }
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
      const otherHeader = other.querySelector('.ex-acc-header');
      if (otherHeader) otherHeader.setAttribute('aria-expanded', 'false');
      const ob = other.querySelector('.ex-acc-body');
      if (ob) {
        ob.style.maxHeight = '0px';
        ob.inert = true;
        ob.setAttribute('aria-hidden', 'true');
      }
    });
  }
  if (wasOpen) {
    acc.classList.remove('open');
    header.setAttribute('aria-expanded', 'false');
    body.inert = true;
    body.setAttribute('aria-hidden', 'true');
    body.style.maxHeight = '0px';
    // При сворачивании категории синхронизируем отдельную категорию «Избранное».
    refreshFavoritePickerSection();
  } else {
    acc.classList.add('open');
    header.setAttribute('aria-expanded', 'true');
    body.inert = false;
    body.setAttribute('aria-hidden', 'false');
    body.style.maxHeight = body.scrollHeight + 'px';
    // Сразу запускаем загрузку всех миниатюр открытой категории,
    // не дожидаясь, пока пользователь докрутит до каждой строки.
    body.querySelectorAll('.ex-option-thumb').forEach(img => {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    });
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
    html += `<div role="button" tabindex="0" class="ex-option" oncontextmenu="return false"
      ontouchstart="startExPreview(event, this, ${idx})" ontouchend="endExPreview()" ontouchcancel="endExPreview()" ontouchmove="moveExPreview(event)"
      onmousedown="startExPreview(event, this, ${idx})" onmouseup="endExPreview()" onmouseleave="endExPreview()"
      onclick="exOptionClick(${idx})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();exOptionClick(${idx})}">
      ${exOptionThumb(n, idx)}<span class="ex-option-name">${escapeHtml(n)}</span>${exUsageBadge(n)}${exFavoriteButton(n, idx)}</div>`;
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
  const favoritesHTML = buildFavoritesAccordion(t.title, currentExNames, !isMulti);
  if (favoritesHTML) recommendedRowsHTML += favoritesHTML;
  let firstAvailableLabel = '';
  for (const [label, names] of sectionDefs) {
    if (names.some(n => !currentExNames.includes(n))) { firstAvailableLabel = label; break; }
  }
  for (const [label, names] of sectionDefs) {
    recommendedRowsHTML += buildExAccordion(label, names, currentExNames, !isMulti && !favoritesHTML && label === firstAvailableLabel);
  }

  openModal(`
    <h2>Добавить упражнение</h2>
    ${recommendedRowsHTML ? `
      <div class="ex-group-title">Упражнения</div>
      <div class="ex-picker">${recommendedRowsHTML}</div>
      <p class="ex-picker-hint">Флажок — добавить в избранное · тап — добавить · долгий тап — как делать</p>
    ` : ''}
    <form onsubmit="handleAddExercise(event)">
      <label>Введите вручную:</label>
      <div class="ex-suggest-anchor">
        <input name="name" required placeholder="Название упражнения" autocomplete="off" oninput="updateExerciseSuggestions(this)">
        <div id="exercise-suggestions" class="ex-suggest-panel" hidden></div>
      </div>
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
