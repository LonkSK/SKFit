// ============ WORKOUT PREVIEW (ИЗ КАЛЕНДАРЯ) ============
function openWorkoutPreview(id) {
  if (Date.now() < suppressClickUntil) return; // тап сразу после драга месяца — не клик по дню
  const t = state.trainings.find(x => x.id === id);
  if (!t) return;
  
  const exercisesList = t.exercises.map(e => `<li>${escapeHtml(e.name)} (${e.sets.length} подх.)</li>`).join('');

  const content = `
    <button type="button" class="workout-preview-open" onclick="closeModal(); openTraining('${t.id}');">
      <h2>${escapeHtml(t.title)}</h2>
      <p class="muted">${formatDate(t.date)} ${t.bodyWeight ? `· Вес: ${t.bodyWeight} кг` : ''}</p>
      <div class="info-card" style="margin-top:16px;">
        <div class="info-row" style="display:block;">
          <ul style="margin:0; padding-left:20px; color:var(--fg);">
            ${exercisesList || '<li>Нет упражнений</li>'}
          </ul>
        </div>
      </div>
      <p style="text-align:center; color:var(--accent); margin-top:24px; font-weight:600;">Нажмите, чтобы открыть полностью ›</p>
    </button>
  `;
  openModal(content);
}
