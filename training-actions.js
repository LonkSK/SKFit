// Операции с тренировками: создание, редактирование, удаление и повторение.
// Зависимости от state, UI, формата данных и синхронизации используются при вызове.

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

  rememberNavReturn('training', navSnapshot());
  state.currentTrainingId = newTraining.id;
  state.view = 'training'; render();
  setTimeout(() => openAddExercise(), 300);
}

function deleteTraining(id, el) {
  closeSwipeRow(el); // плашка сразу отъезжает, диалог не держит её открытой
  showConfirm('Удалить тренировку?', { danger: true }).then(ok => {
    if (!ok) return;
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
    rememberNavReturn('training', navSnapshot());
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

function openTrainingFieldEditor(id, field) {
  const t = state.trainings.find(item => item.id === id);
  if (!t) return;
  const config = {
    title: { heading: 'Название тренировки', label: 'Название', type: 'text', value: t.title, placeholder: 'Название тренировки' },
    date: { heading: 'Дата тренировки', label: 'Дата', type: 'date', value: t.date, placeholder: '' },
    weight: { heading: 'Вес тела', label: 'Вес (кг)', type: 'number', value: t.bodyWeight == null ? '' : t.bodyWeight, placeholder: 'кг', step: '0.1', inputmode: 'decimal' }
  }[field];
  if (!config) return;
  openModal(`
    <h2>${config.heading}</h2>
    <form onsubmit="handleTrainingFieldEdit(event, '${id}', '${field}')">
      <label>${config.label}</label>
      <input name="value" type="${config.type}" value="${escapeHtml(config.value)}" placeholder="${config.placeholder}" ${config.step ? `step="${config.step}"` : ''} ${config.inputmode ? `inputmode="${config.inputmode}"` : ''} ${field === 'title' ? 'required maxlength="80"' : ''}>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Сохранить</button>
      </div>
    </form>
  `);
}

function handleTrainingFieldEdit(event, id, field) {
  event.preventDefault();
  const value = new FormData(event.currentTarget).get('value');
  if (field === 'title') updateTrainingTitle(id, value);
  else if (field === 'date') updateTrainingDate(id, value);
  else if (field === 'weight') updateTrainingWeight(id, value);
  closeModal();
}
