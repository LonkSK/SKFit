// ============ SETTINGS, IMPORT/EXPORT ============
function openSettings() {
  openModal(`
    <style>
      .set-row { appearance:none; -webkit-appearance:none; display:flex; align-items:center; justify-content:space-between; width:100%; padding:14px 2px; border:0; background:transparent; color:var(--fg); text-align:left; font:inherit; border-bottom:1px solid var(--border); cursor:pointer; font-size:16px; }
      .set-row:active { opacity:.6; }
      .ios-switch { position:relative; width:51px; height:31px; border-radius:16px; background:#39393d; transition:background .2s ease; flex-shrink:0; }
      .ios-switch::after { content:''; position:absolute; top:2px; left:2px; width:27px; height:27px; border-radius:50%; background:#fff; transition:transform .2s ease; box-shadow:0 2px 4px rgba(0,0,0,.4); }
      .ios-switch.on { background:#34c759; }
      .ios-switch.on::after { transform:translateX(20px); }
    </style>
    <button type="button" class="set-row" onclick="toggleHaptic()">
      <span>Виброотклик</span>
      <span id="haptic-switch" class="ios-switch ${isHapticOn() ? 'on' : ''}"></span>
    </button>
    <button class="secondary" onclick="openImportFromText()">Импорт из текста (дневник)</button>
    <button class="secondary" onclick="exportData()">Экспорт в JSON</button>
    <button class="secondary" onclick="document.getElementById('imp-file').click()">Импорт из JSON</button>
    <input id="imp-file" type="file" accept=".json,application/json" style="display:none" onchange="importData(this)">
    <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
    <p class="muted">Всего тренировок: ${state.trainings.length}</p>
    <p class="muted">Аккаунт: ${escapeHtml(currentUser ? currentUser.email : '—')}</p>
    <button class="secondary" onclick="signOut()">Выйти из аккаунта</button>
    <button class="secondary danger" onclick="clearAll()">Удалить все данные</button>
    <div class="modal-actions"><button onclick="closeModal()">Закрыть</button></div>
  `);
}
function exportData() {
  const blob = new Blob([JSON.stringify({ trainings: state.trainings, version: 1 }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `skfit-${localIsoDate()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); // отсрочка: мгновенный revoke в части браузеров отменяет загрузку
}
function validateImportTrainings(list) {
  const accepted = [];
  const seen = new Set();
  let skipped = 0;
  const validDate = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y, m, d] = value.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  };

  for (const t of list) {
    if (!t || typeof t !== 'object' || Array.isArray(t) ||
        !isSafeRecordId(t.id) ||
        !validDate(t.date) ||
        (t.exercises != null && !Array.isArray(t.exercises))) {
      skipped++;
      continue;
    }
    if (seen.has(t.id)) { skipped++; continue; }

    let nestedValid = true;
    for (const ex of (t.exercises || [])) {
      if (!ex || typeof ex !== 'object' || Array.isArray(ex) ||
          typeof ex.name !== 'string' || !ex.name.trim() || ex.name.length > 200 ||
          (ex.sets != null && !Array.isArray(ex.sets))) {
        nestedValid = false;
        break;
      }
      for (const set of (ex.sets || [])) {
        if (!set || typeof set !== 'object' || Array.isArray(set)) {
          nestedValid = false;
          break;
        }
      }
      if (!nestedValid) break;
    }
    if (!nestedValid) { skipped++; continue; }
    seen.add(t.id);
    accepted.push(t);
  }
  return { trainings: sanitizeTrainings(accepted), skipped };
}

function importData(input) {
  const f = input.files && input.files[0];
  if (!f) return;
  const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
  if (f.size > MAX_IMPORT_BYTES) {
    alert('Файл слишком большой. Максимальный размер — 5 МБ.');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => alert('Не удалось прочитать файл. Попробуй выбрать его ещё раз.');
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data || typeof data !== 'object' || Array.isArray(data) ||
          !Array.isArray(data.trainings)) {
        throw new Error('ожидается JSON-объект с массивом trainings');
      }
      if (data.trainings.length > 10000) throw new Error('слишком много тренировок (максимум 10 000)');
      const result = validateImportTrainings(data.trainings);
      const imported = result.trainings;
      const skipped = result.skipped;
      const message = skipped
        ? `Заменить текущие данные на ${imported.length} корректных тренировок? Некорректных или повторяющихся записей будет пропущено: ${skipped}.`
        : `Заменить текущие данные на ${imported.length} тренировок?`;
      showConfirm(message, { danger: true }).then(ok => {
        if (!ok) return;
        // Изменяем состояние только после полной проверки и подтверждения.
        if (!markCloudReplacement()) return;
        tombstoneMissing(imported);
        state.trainings = imported;
        persist();
        if (currentUser) syncFromCloud();
        closeModal();
        render();
        alert(`Импортировано тренировок: ${imported.length}. Пропущено: ${skipped}.`);
      });
    } catch (err) {
      alert('Ошибка импорта: ' + err.message);
    } finally {
      input.value = '';
    }
  };
  reader.readAsText(f);
}
function clearAll() {
  showConfirm('Удалить ВСЕ данные? Необратимо.', { danger: true }).then(ok => {
    if (!ok) return;
    if (!state.tombstones) state.tombstones = [];
    for (const t of state.trainings) addTombstone(t.id);
    haptic([20, 60, 20]);
    state.trainings = []; persist(); closeModal(); goHome();
  });
}

function openImportFromText() {
  openModal(`
    <h2>Импорт из текста</h2>
    <p class="muted" style="font-size:13px">Вставь свой дневник в формате:<br><code style="font-size:11px;color:#aaa">14.10 вес - 86,4<br><br>Грудь-бицепс<br>Жим лежа 40/60/60/60*8</code></p>
    <form onsubmit="event.preventDefault(); doImportFromText();">
      <textarea id="import-text" style="width:100%;height:200px;background:var(--bg-3);color:var(--fg);border:none;border-radius:10px;padding:12px;font-family:monospace;font-size:13px" placeholder="Вставь сюда..."></textarea>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">Отмена</button>
        <button type="submit" class="primary">Импортировать</button>
      </div>
    </form>
  `);
}
function doImportFromText() {
  const text = $('#import-text').value; const parsed = parseTrainingText(text);
  if (!parsed.length) { alert('Не удалось распознать тренировки'); return; }
  showConfirm(`Найдено ${parsed.length} тренировок. Добавить их к текущим?`).then(ok => {
    if (!ok) return;
    parsed.forEach(t => { if (!t.createdAt) t.createdAt = new Date().toISOString(); });
    state.trainings.push(...parsed); persist(); closeModal(); render(); alert(`Добавлено тренировок: ${parsed.length}`);
  });
}

function parseTrainingText(text) {
  const trainings = []; const lines = text.split('\n').map(l => l.trim()); let i = 0; const year = new Date().getFullYear();
  while (i < lines.length) {
    const line = lines[i]; const m = line.match(/^(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?\s+вес\s*[-–]\s*([\d,\.]+)/i);
    if (!m) { i++; continue; }
    const [, day, month, yr, wStr] = m;
    const y = yr ? (yr.length === 2 ? 2000 + +yr : +yr) : year;
    const date = `${y}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    const bodyWeight = parseFloat(wStr.replace(',', '.')); i++;
    while (i < lines.length && !lines[i]) i++;
    if (i >= lines.length) break;
    const title = lines[i]; i++;
    const exercises = [];
    while (i < lines.length) {
      const L = lines[i]; if (!L) { i++; continue; }
      if (/^\d{1,2}\.\d{1,2}.*вес\s*[-–]/i.test(L)) break;
      const ex = parseExerciseLine(L); if (ex) exercises.push(ex); i++;
    }
    trainings.push({ id: uid(), date, bodyWeight, title: formatTitle(title), exercises });
  }
  return trainings;
}

function parseExerciseLine(line) {
  let m = line.match(/^Бег\s+([\d\/]+)/i);
  if (m) {
    const dists = m[1].split('/').map(d => parseInt(d, 10)).filter(d => d);
    return { id: uid(), name: 'Бег', sets: dists.map(d => ({ id: uid(), weight: null, reps: null, distance: d, notes: null })) };
  }
  m = line.match(/^(.+?)\s+([\d,\.\/]+)\*([\d\/]+)(?:\s+(.+))?$/);
  if (m) {
    const name = m[1].trim(); const weights = m[2].split('/').map(w => parseFloat(w.replace(',', '.'))).filter(w => !isNaN(w)); const reps = m[3].split('/').map(r => parseInt(r)).filter(r => !isNaN(r)); const sets = [];
    if (weights.length === reps.length) { for (let k = 0; k < weights.length; k++) sets.push({ id: uid(), weight: weights[k], reps: reps[k], distance: null, notes: null }); } 
    else if (reps.length === 1) { for (const w of weights) sets.push({ id: uid(), weight: w, reps: reps[0], distance: null, notes: null }); } 
    else { return null; }
    return { id: uid(), name, sets };
  }
  m = line.match(/^(.+?)\s+(\d+)\/(\d+)(?:\s+(.+))?$/);
  if (m) {
    return { id: uid(), name: m[1].trim(), sets: [ { id: uid(), weight: null, reps: parseInt(m[2]), distance: null, notes: null }, { id: uid(), weight: null, reps: parseInt(m[3]), distance: null, notes: null } ] };
  }
  m = line.match(/^(.+?)\s+\/\*\d*$/);
  if (m) return { id: uid(), name: m[1].trim(), sets: [] };
  if (/^[А-Яа-яЁёA-Za-z0-9\s\-]+$/.test(line) && line.length < 60) return { id: uid(), name: line.trim(), sets: [] };
  return null;
}

