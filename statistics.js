// ============ STATISTICS & CHARTS ============
// Модуль подключается до app.js и использует общие state/helpers приложения.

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

function viewProgress() {
  const names = allExerciseNames();
  if (names.length === 0) {
    return `
      <header class="header">
        <button class="icon-btn" onclick="goBack()">‹</button>
        <h1>Прогресс</h1>
        <div style="width:40px"></div>
      </header>
      <main class="content"><p class="muted">Нет данных</p></main>
    `;
  }
  const selected = state.progressExercise && names.includes(state.progressExercise)
    ? state.progressExercise : names[0];
  const points = progressPoints(selected);
  const sortedHistory = [...points].reverse();
  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>Прогресс</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <select class="select" onchange="state.progressExercise = this.value; render();">
        ${names.map(n => `<option ${n === selected ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
      </select>
      ${points.length < 2 ? '<p class="muted">Недостаточно данных для графика</p>' : renderChart(points)}
      <h2 class="section-title">История (макс. вес)</h2>
      ${sortedHistory.map(p => `
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title">${p.maxWeight} кг</div>
            <div class="list-item-sub">${formatDate(p.date)}</div>
          </div>
        </div>
      `).join('')}
    </main>
  `;
}

function progressPoints(name) {
  const pts = [];
  for (const t of state.trainings) {
    const ex = t.exercises.find(e => e.name === name);
    if (!ex) continue;
    const weights = ex.sets.map(s => s.weight || 0).filter(w => w > 0);
    if (!weights.length) continue;
    pts.push({ date: t.date, maxWeight: Math.max(...weights) });
  }
  return pts.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function renderChart(points) {
  const W = 320, H = 180, pad = 34;
  const xs = points.map(p => new Date(p.date + 'T12:00:00').getTime());
  const ys = points.map(p => p.maxWeight);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const px = x => pad + ((x - minX) / rangeX) * (W - 2 * pad);
  const py = y => H - pad - ((y - minY) / rangeY) * (H - 2 * pad);
  const d = points.map((p, i) => {
    const x = px(new Date(p.date + 'T12:00:00').getTime());
    const y = py(p.maxWeight);
    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
  }).join(' ');
  const dots = points.map(p =>
    `<circle cx="${px(new Date(p.date + 'T12:00:00').getTime())}" cy="${py(p.maxWeight)}" r="3.5" fill="#0a84ff"/>`
  ).join('');
  return `
    <svg viewBox="0 0 ${W} ${H}" class="chart">
      <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="#444"/>
      <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${H - pad}" stroke="#444"/>
      <path d="${d}" stroke="#0a84ff" stroke-width="2" fill="none"/>
      ${dots}
      <text x="${pad}" y="${pad - 8}" fill="#aaa" font-size="10">${maxY} кг</text>
      <text x="${pad}" y="${H - pad + 14}" fill="#aaa" font-size="10">${minY} кг</text>
    </svg>
  `;
}
