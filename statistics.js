// ============ PROGRESS, STATISTICS & CHARTS ============
// Все показатели рассчитываются по сохранённым тренировкам пользователя.

function progressGetTrainings() {
  return [...(state.trainings || [])].filter(t => t && t.date).sort((a,b) => new Date(a.date) - new Date(b.date));
}
function progressPeriodTrainings() {
  const all = progressGetTrainings();
  const period = state.progressPeriod || '30';
  if (period === 'all') return all;
  const days = Number(period) || 30;
  const from = new Date(); from.setHours(0,0,0,0); from.setDate(from.getDate() - days + 1);
  return all.filter(t => new Date(t.date + 'T23:59:59') >= from);
}
function progressSets(training) {
  return (training.exercises || []).flatMap(ex => (ex.sets || []).map(set => ({...set, exerciseName:ex.name, trainingDate:training.date})));
}
function progressNumber(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function progressVolume(trainings) {
  return trainings.reduce((sum,t) => sum + progressSets(t).reduce((v,s) => v + (progressNumber(s.weight) * progressNumber(s.reps)),0),0);
}
function progressFormatNumber(v) {
  return Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',');
}
function progressDelta(current, previous) {
  if (!previous) return '';
  const d = current - previous;
  if (!d) return 'без изменений';
  return (d > 0 ? '+' : '−') + progressFormatNumber(Math.abs(d));
}
function progressTabButton(id,label) {
  const active = (state.progressTab || 'overview') === id;
  return `<button type="button" class="progress-tab${active ? ' active' : ''}" onclick="setProgressTab('${id}')">${label}</button>`;
}
function setProgressTab(tab) { state.progressTab = tab; render(); }
function setProgressPeriod(period) { state.progressPeriod = period; render(); }
function progressHeader() {
  return `
    <header class="header">
      <button class="icon-btn" onclick="goBack()">‹</button>
      <h1>Прогресс</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content progress-page">
      <div class="progress-tabs">${progressTabButton('overview','Обзор')}${progressTabButton('exercises','Упражнения')}${progressTabButton('body','Вес тела')}${progressTabButton('history','История')}</div>
  `;
}
function progressPeriodControl() {
  const p = state.progressPeriod || '30';
  return `<div class="progress-period"><button class="${p==='30'?'active':''}" onclick="setProgressPeriod('30')">30 дней</button><button class="${p==='90'?'active':''}" onclick="setProgressPeriod('90')">90 дней</button><button class="${p==='all'?'active':''}" onclick="setProgressPeriod('all')">Всё время</button></div>`;
}
function progressStatCard(value,label,sub='') {
  return `<div class="progress-stat-card"><div class="progress-stat-value">${value}</div><div class="progress-stat-label">${label}</div>${sub ? `<div class="progress-stat-sub">${sub}</div>` : ''}</div>`;
}
function progressEmpty(message) { return `<div class="progress-empty">${message}</div>`; }

function viewProgress() {
  const tab = state.progressTab || 'overview';
  const all = progressGetTrainings();
  const filtered = progressPeriodTrainings();
  let body = '';
  if (tab === 'overview') body = renderProgressOverview(all, filtered);
  else if (tab === 'exercises') body = renderProgressExercises(filtered);
  else if (tab === 'body') body = renderProgressBody(all, filtered);
  else if (tab === 'history') body = renderProgressHistory(filtered);
  return progressHeader() + body + '</main>';
}

function renderProgressOverview(all, trainings) {
  const previous = (() => {
    const p = state.progressPeriod || '30';
    if (p === 'all') return [];
    const days = Number(p) || 30;
    const end = new Date(); end.setHours(0,0,0,0); end.setDate(end.getDate()-days);
    const start = new Date(end); start.setDate(start.getDate()-days+1);
    return all.filter(t => { const d = new Date(t.date+'T12:00:00'); return d >= start && d <= end; });
  })();
  const sets = trainings.reduce((n,t)=>n+progressSets(t).filter(s=>s.weight!=null||s.reps!=null||s.distance!=null||s.duration!=null).length,0);
  const volume = progressVolume(trainings);
  const prevVolume = progressVolume(previous);
  const uniqueExercises = new Set(trainings.flatMap(t=>(t.exercises||[]).map(e=>e.name))).size;
  const volumeSub = previous.length ? (volume>=prevVolume?'+':'−') + progressFormatNumber(Math.abs(volume-prevVolume)) + ' кг к прошлому периоду' : '';
  const activity = (() => {
    const today = new Date(); today.setHours(0,0,0,0);
    return Array.from({length:28},(_,i)=>{
      const d=new Date(today); d.setDate(today.getDate()-27+i);
      const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const count=all.filter(t=>t.date===key).length;
      return `<span class="progress-activity-day level-${count?Math.min(4,count):0}" title="${key}: ${count} тренировок"></span>`;
    }).join('');
  })();
  const latest = getLatestPR();
  const bodyWeight = [...all].reverse().find(t=>progressNumber(t.bodyWeight)>0);
  return `
    ${progressPeriodControl()}
    <div class="progress-stats-grid">
      ${progressStatCard(trainings.length,'Тренировок')}
      ${progressStatCard(sets,'Подходов')}
      ${progressStatCard(uniqueExercises,'Упражнений')}
      ${progressStatCard(volume ? progressFormatNumber(volume)+' кг' : '—','Объём работы',volumeSub)}
    </div>
    <section class="progress-section">
      <h2 class="section-title">Регулярность</h2>
      <div class="progress-card">
        <div class="progress-card-heading"><strong>Активность за 4 недели</strong><span>${all.filter(t=>{const d=new Date(t.date+'T12:00:00');const x=new Date();x.setDate(x.getDate()-27);return d>=x;}).length} тренировок</span></div>
        <div class="progress-activity-grid">${activity}</div>
        <div class="progress-activity-legend"><span>Меньше</span><i class="level-0"></i><i class="level-1"></i><i class="level-2"></i><i class="level-3"></i><i class="level-4"></i><span>Больше</span></div>
      </div>
    </section>
    <section class="progress-section">
      <h2 class="section-title">Последний личный рекорд</h2>
      <div class="progress-card">
        ${latest ? `<div class="progress-pr-title">${escapeHtml(latest.name)}</div><div class="progress-pr-value">${progressFormatNumber(latest.weight)} кг</div><div class="progress-muted">${formatDate(latest.date)}</div>` : progressEmpty('Рекорды появятся, когда будут зафиксированы новые максимальные веса.')}
      </div>
    </section>
    <section class="progress-section">
      <h2 class="section-title">Вес тела</h2>
      <div class="progress-card">
        ${bodyWeight ? `<div class="progress-pr-value">${progressFormatNumber(progressNumber(bodyWeight.bodyWeight))} кг</div><div class="progress-muted">Последнее измерение · ${formatDate(bodyWeight.date)}</div>` : progressEmpty('Вес тела пока не записывался.')}
      </div>
    </section>
  `;
}

function renderProgressExercises(trainings) {
  const names = [...new Set(trainings.flatMap(t=>(t.exercises||[]).map(e=>e.name)))].sort();
  if (!names.length) return progressPeriodControl()+progressEmpty('За выбранный период упражнений пока нет.');
  const selected = state.progressExercise && names.includes(state.progressExercise) ? state.progressExercise : names[0];
  const points = progressPointsFrom(trainings,selected);
  const last = points[points.length-1];
  const first = points[0];
  const history = [...points].reverse();
  return `
    ${progressPeriodControl()}
    <label class="progress-select-label" for="progress-exercise-select">Выбери упражнение</label>
    <select id="progress-exercise-select" class="select" onchange="state.progressExercise=this.value;render();">${names.map(n=>`<option value="${escapeHtml(n)}" ${n===selected?'selected':''}>${escapeHtml(n)}</option>`).join('')}</select>
    <div class="progress-card progress-exercise-summary">
      <div><span class="progress-muted">Лучший вес за период</span><div class="progress-pr-value">${last?progressFormatNumber(last.maxWeight)+' кг':'—'}</div></div>
      <div class="progress-summary-change">${first&&last&&points.length>1?progressDelta(last.maxWeight,first.maxWeight)+' кг':'Недостаточно данных'}</div>
    </div>
    <section class="progress-section"><h2 class="section-title">Динамика максимального веса</h2>
      <div class="progress-card">${points.length<2?progressEmpty('Для графика нужны результаты минимум двух тренировок.') : renderChart(points)}</div>
    </section>
    <section class="progress-section"><h2 class="section-title">История результатов</h2>
      ${history.map(p=>`<div class="progress-history-row"><div><strong>${progressFormatNumber(p.maxWeight)} кг</strong><span>${formatDate(p.date)}</span></div></div>`).join('')}
    </section>
  `;
}
function progressPointsFrom(trainings,name) {
  return trainings.map(t=>{
    const ex=(t.exercises||[]).find(e=>e.name===name); if(!ex)return null;
    const weights=(ex.sets||[]).map(s=>progressNumber(s.weight)).filter(v=>v>0);
    return weights.length?{date:t.date,maxWeight:Math.max(...weights)}:null;
  }).filter(Boolean).sort((a,b)=>new Date(a.date)-new Date(b.date));
}

function renderProgressBody(all,trainings) {
  const points=all.filter(t=>progressNumber(t.bodyWeight)>0).map(t=>({date:t.date,weight:progressNumber(t.bodyWeight)}));
  const recent=[...points].reverse();
  const first=points[0],last=points[points.length-1];
  return `
    ${progressPeriodControl()}
    <div class="progress-card progress-body-current"><span class="progress-muted">Последний записанный вес</span><div class="progress-pr-value">${last?progressFormatNumber(last.weight)+' кг':'—'}</div><span class="progress-muted">${last?formatDate(last.date):'Нет измерений'}</span></div>
    <section class="progress-section"><h2 class="section-title">Изменение веса</h2><div class="progress-card">${points.length<2?progressEmpty('Запиши вес тела минимум в двух тренировках, чтобы увидеть динамику.') : renderSimpleLineChart(points,'weight','кг')}</div></section>
    <section class="progress-section"><h2 class="section-title">История измерений</h2>${recent.map(p=>`<div class="progress-history-row"><div><strong>${progressFormatNumber(p.weight)} кг</strong><span>${formatDate(p.date)}</span></div></div>`).join('') || progressEmpty('Пока нет записей веса тела.')}</section>
  `;
}
function renderSimpleLineChart(points,key,unit) {
  const vals=points.map(p=>p[key]), min=Math.min(...vals), max=Math.max(...vals), range=max-min||1;
  const W=320,H=150,pad=24;
  const coords=points.map((p,i)=>({x:pad+i/(Math.max(1,points.length-1))*(W-pad*2),y:H-pad-(p[key]-min)/range*(H-pad*2)}));
  const path=coords.map((p,i)=>(i?'L':'M')+p.x+','+p.y).join(' ');
  return `<div class="progress-chart-value">${progressFormatNumber(vals[vals.length-1])} ${unit}</div><svg viewBox="0 0 ${W} ${H}" class="chart"><path d="${path}" fill="none" stroke="#0a84ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${coords.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="4" fill="#0a84ff"/>`).join('')}</svg><div class="progress-chart-dates"><span>${formatShortDate(points[0].date)}</span><span>${formatShortDate(points[points.length-1].date)}</span></div>`;
}
function renderProgressHistory(trainings) {
  const sorted=[...trainings].reverse();
  if(!sorted.length)return progressPeriodControl()+progressEmpty('Тренировок за выбранный период пока нет.');
  return progressPeriodControl()+`<div class="progress-history-list">${sorted.map(t=>`
    <button type="button" class="progress-training-row" onclick="openTraining('${t.id}')">
      <span class="progress-training-main"><strong>${escapeHtml(t.title||'Тренировка')}</strong><span>${formatDate(t.date)} · ${(t.exercises||[]).length} упр.</span></span>
      <span class="progress-training-arrow">›</span>
    </button>`).join('')}</div>`;
}

// Совместимость со старыми вызовами и вспомогательными функциями.
function getWeightDynamics() {
  const sorted=progressGetTrainings().filter(t=>progressNumber(t.bodyWeight)>0).slice(-5);
  if(!sorted.length)return {historyHtml:'<span class="weight-empty">Нет данных</span>',diffHtml:'—'};
  const diff=sorted.length>1?progressNumber(sorted[sorted.length-1].bodyWeight)-progressNumber(sorted[0].bodyWeight):0;
  return {historyHtml:sorted.map(t=>`<span class="weight-point"><span class="weight-point-value">${progressFormatNumber(progressNumber(t.bodyWeight))}</span><span class="weight-point-date">${formatShortDate(t.date)}</span></span>`).join('<span class="weight-arrow">→</span>'),diffHtml:diff>0?`<span class="trend-up">↑ +${progressFormatNumber(diff)} кг</span>`:diff<0?`<span class="trend-down">↓ ${progressFormatNumber(Math.abs(diff))} кг</span>`:'—'};
}
function getLatestPR() {
  const records={}; let latest=null;
  for(const t of progressGetTrainings()) for(const ex of (t.exercises||[])) for(const set of (ex.sets||[])) {
    const w=progressNumber(set.weight);
    if(w>0 && (!records[ex.name] || w>records[ex.name])) { records[ex.name]=w; latest={name:ex.name,weight:w,date:t.date}; }
  }
  return latest;
}
function progressPoints(name) { return progressPointsFrom(progressGetTrainings(),name); }
function renderChart(points) {
  const W=320,H=170,pad=30,ys=points.map(p=>p.maxWeight),min=Math.min(...ys),max=Math.max(...ys),range=max-min||1;
  const coords=points.map((p,i)=>({x:pad+i/Math.max(1,points.length-1)*(W-pad*2),y:H-pad-(p.maxWeight-min)/range*(H-pad*2)}));
  const path=coords.map((p,i)=>(i?'L':'M')+p.x+','+p.y).join(' ');
  return `<div class="progress-chart-value">${progressFormatNumber(max)} кг</div><svg viewBox="0 0 ${W} ${H}" class="chart"><path d="${path}" stroke="#0a84ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${coords.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="4" fill="#0a84ff"/>`).join('')}</svg><div class="progress-chart-dates"><span>${formatShortDate(points[0].date)}</span><span>${formatShortDate(points[points.length-1].date)}</span></div>`;
}
