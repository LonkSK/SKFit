* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }

/* --- ГЛОБАЛЬНЫЙ ОТКЛИК КНОПОК ---
   Нажатие утапливает и притемняет кнопку, возврат плавный.
   Правило действует на все кнопки, включая будущие. */
button {
  touch-action: manipulation;
  transition: transform .08s ease, filter .08s ease, opacity .08s ease !important;
}
button:active:not(:disabled) { transform: scale(0.97); filter: brightness(0.8); }
button:disabled { opacity: .5; transform: none; filter: none; }

:root {
  --bg: #000;
  --bg-2: #1c1c1e;
  --bg-3: #2c2c2e;
  --fg: #fff;
  --fg-2: #98989d;
  --accent: #0a84ff;
  --danger: #ff453a;
  --border: #38383a;
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
}

html, body {
  margin: 0; padding: 0;
  background: var(--bg); color: var(--fg);
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif;
  font-size: 16px;
  min-height: 100vh;
  overscroll-behavior: none;
  -webkit-font-smoothing: antialiased;
  -webkit-user-select: none;
  user-select: none;
}

#app {
  min-height: 100vh;
  padding-top: var(--safe-top);
  padding-bottom: var(--safe-bottom);
}

.header {
  position: sticky; top: 0; z-index: 10;
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 16px;
  background: rgba(28,28,30,0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border);
  min-height: 56px;
}
.header h1 {
  font-size: 20px; font-weight: 600; margin: 0; flex: 1;
  text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.header-actions { display: flex; gap: 4px; }

.icon-btn {
  background: none; border: none; color: var(--accent);
  font-size: 22px; padding: 8px; cursor: pointer;
  min-width: 40px; min-height: 40px; border-radius: 8px;
  font-family: inherit;
  display: flex; align-items: center; justify-content: center;
}
.icon-btn.small { font-size: 16px; min-width: 32px; min-height: 32px; padding: 4px; }
.icon-btn.danger { color: var(--danger); }

.content { padding: 16px; padding-bottom: 120px; }

/* --- ДАШБОРД --- */
.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 16px;
}
.stat-card {
  background: var(--bg-2);
  padding: 16px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  cursor: pointer;
  transition: background .15s ease, transform .08s ease;
}
.stat-card:active { background: var(--bg-3); transform: scale(0.98); }
.stat-card-full {
  grid-column: span 2;
}
.stat-value {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 4px;
}
.stat-label {
  font-size: 12px;
  color: var(--fg-2);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.trend-up { color: #ff453a; font-size: 14px; font-weight: 600; }
.trend-down { color: #32d74b; font-size: 14px; font-weight: 600; }

/* Карточка «Тренировок»: число крупнее и по центру, подпись снизу */
.stat-card-count { justify-content: center; align-items: center; text-align: center; }
.stat-card-count .stat-value { font-size: 34px; margin: auto 0; }
.stat-card-count .stat-label { margin-top: 8px; }

/* Карточка «Готовые программы тренировок»: название сверху, призыв внизу справа */
.programs-title { font-size: 15px; font-weight: 600; line-height: 1.3; }
.programs-hint { margin-top: auto; align-self: flex-end; font-size: 13px; font-weight: 600; color: var(--accent); }

/* --- ЭКРАНЫ ПРОГРАММ --- */
/* Разделы: две крупные кликабельные кнопки-карточки */
.program-sections { display: flex; flex-direction: column; gap: 10px; margin-top: 16px; }
.program-section {
  background: var(--bg-2);
  border-radius: 12px;
  padding: 18px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
  transition: background .15s ease, transform .08s ease;
}
.program-section:active { background: var(--bg-3); transform: scale(0.98); }
.program-section-title { font-size: 17px; font-weight: 700; }
.program-section-sub { font-size: 13px; color: var(--fg-2); margin-top: 3px; }

/* Карточка программы в списке */
.program-card {
  background: var(--bg-2);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: background .15s ease, transform .08s ease;
}
.program-card:active { background: var(--bg-3); transform: scale(0.98); }
.program-card-title { font-size: 17px; font-weight: 700; }
.program-card-sub { font-size: 13px; color: var(--fg-2); margin-top: 3px; }
.program-card-hint { margin-top: 8px; font-size: 13px; font-weight: 600; color: var(--accent); }

/* Экран программы */
.prog-hero {
  background: linear-gradient(135deg, rgba(10,132,255,0.25), rgba(10,132,255,0.05));
  border: 1px solid rgba(10,132,255,0.35);
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 16px;
}
.prog-badge {
  display: inline-block;
  font-size: 12px; font-weight: 700; letter-spacing: 0.4px;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 8px;
}
.prog-about { margin: 0; font-size: 14px; line-height: 1.5; color: var(--fg); }

.prog-block, .prog-workout {
  background: var(--bg-2);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}
.prog-block-title { font-size: 16px; font-weight: 700; margin-bottom: 12px; }

/* Этапы тренировки: ровные колонки этап / время / описание */
.prog-struct-row {
  display: grid;
  grid-template-columns: auto minmax(72px, auto) 1fr;
  column-gap: 10px;
  align-items: baseline;
  padding: 8px 0;
  border-top: 1px solid var(--border);
}
.prog-struct-row:first-of-type { border-top: none; }
.prog-struct-name { font-weight: 600; font-size: 14px; }
.prog-struct-dur { font-size: 13px; color: var(--accent); white-space: nowrap; }
.prog-struct-desc { font-size: 13px; color: var(--fg-2); }

.prog-phase-block { margin-bottom: 12px; }
.prog-phase-chips { display: flex; gap: 6px; }
.prog-chip {
  flex: 1;
  padding: 9px 4px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg-3);
  color: var(--fg-2);
  font-size: 12px; font-weight: 600; font-family: inherit;
  cursor: pointer;
}
.prog-chip.on { background: var(--accent); border-color: var(--accent); color: #fff; }

.prog-workout-head { margin-bottom: 10px; }
.prog-workout-name { font-size: 17px; font-weight: 700; }
.prog-workout-focus { font-size: 13px; color: var(--accent); margin-top: 2px; }

.prog-ex-row {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 0;
  border-top: 1px solid var(--border);
}
.prog-ex-main { flex: 1; min-width: 0; }
.prog-ex-name { font-size: 14px; font-weight: 600; }
.prog-ex-alt { font-size: 12px; color: var(--fg-2); margin-top: 2px; }
.prog-ex-scheme { font-size: 13px; font-weight: 700; color: var(--fg); white-space: nowrap; }
.prog-ex-rest { font-size: 12px; color: var(--fg-2); white-space: nowrap; }

.prog-finisher {
  margin-top: 4px;
  background: var(--bg-3);
  border-radius: 10px;
  padding: 12px;
}
.prog-finisher-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; color: var(--accent); margin-bottom: 6px; }
.prog-finisher-text { font-size: 13px; line-height: 1.5; color: var(--fg); }

.prog-start-btn {
  width: 100%;
  margin-top: 12px;
  padding: 14px;
  border-radius: 10px;
  border: none;
  background: var(--accent);
  color: #fff;
  font-size: 16px; font-weight: 600; font-family: inherit;
  cursor: pointer;
}

.prog-principle { padding: 10px 0; border-top: 1px solid var(--border); }
.prog-principle:first-of-type { border-top: none; padding-top: 0; }
.prog-principle-lead { font-size: 14px; font-weight: 700; }
.prog-principle-text { font-size: 13px; line-height: 1.5; color: var(--fg-2); margin-top: 3px; }

/* Карточка «Динамика веса»: подпись сверху по центру, история по ширине,
   изменение — внизу справа */
.weight-card { text-align: center; }
.weight-label { margin: 0; }
.weight-history {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px 6px;
  width: 100%;
  margin: 8px 0;
}
.weight-point {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.2;
}
.weight-point-value { font-size: 15px; font-weight: 600; color: var(--fg); }
.weight-point-date { font-size: 10px; color: var(--fg-2); }
.weight-arrow { color: var(--fg-2); font-size: 13px; }
.weight-empty { font-size: 14px; color: var(--fg-2); }
.weight-diff { align-self: flex-end; text-align: right; }

/* --- КАЛЕНДАРЬ --- */
.heatmap-card {
  background: var(--bg-2);
  padding: 12px;
  border-radius: 12px;
  margin-bottom: 24px;
}
.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.calendar-title { font-size: 18px; font-weight: 700; }
.calendar-today-btn {
  background: none;
  border: 1.5px solid var(--accent);
  color: var(--accent);
  font-size: 18px; font-weight: 600; font-family: inherit;
  padding: 4px 14px;
  border-radius: 999px;
  cursor: pointer;
}
.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-top: 10px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--fg-2);
  text-align: center;
}
.heatmap-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-top: 8px;
}
.heatmap-cell {
  aspect-ratio: 1;
  border-radius: 4px;
  background: var(--bg-3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
  color: var(--fg-2);
}
.heatmap-cell.active {
  background: var(--accent);
  color: #fff;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(10,132,255,0.4);
}
.heatmap-cell.active:active {
  opacity: 0.7;
  transform: scale(0.95);
}

/* Сегодняшний день обведён */
.heatmap-cell.today { box-shadow: inset 0 0 0 2px var(--accent); }
.heatmap-cell.active.today { box-shadow: inset 0 0 0 2px #fff; }

/* Дни соседних месяцев: приглушённые клетки заполняют пустоту сетки.
   Тренировка в чужом месяце подсвечена вполовину яркости — тап по такой
   клетке листает карусель на тот месяц и открывает превью */
.heatmap-cell.dim {
  background: transparent;
  opacity: .4;
  cursor: default;
}
.heatmap-cell.dim.active {
  background: var(--accent);
  opacity: .55;
  box-shadow: none;
  cursor: pointer;
}

.month-header {
  font-size: 20px;
  font-weight: 700;
  margin: 24px 0 12px;
}

/* --- КАРУСЕЛЬ КАЛЕНДАРЯ ---
   Внутри карточки — вьюпорт с тремя панелями-месяцами: соседние месяцы
   стоят сразу за краями и выезжают за пальцем при горизонтальном драге */
#cal-viewport {
  position: relative;
  overflow: hidden;
  margin: -12px; /* компенсирует паддинг карточки: панели ездят от края до края */
  border-radius: 12px; /* срез панелей по краям — с тем же скруглением, что у карточки */
  touch-action: pan-y; /* вертикальный скролл страницы остаётся нативным */
}
.cal-panel { padding: 12px; background: var(--bg-2); border-radius: 12px; will-change: transform; }
.cal-panel.cal-side { position: absolute; top: 0; left: 0; width: 100%; }
.cal-prev { transform: translateX(-100%); }
.cal-next { transform: translateX(100%); }
.cal-dragging .cal-panel { transition: none; }

/* --- СПИСКИ И СВАЙПЫ --- */
.list-item {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
}
.list-item-main { flex: 1; min-width: 0; }
.list-item-title { font-weight: 600; margin-bottom: 2px; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 8px;}
.list-item-sub { font-size: 13px; color: var(--fg-2); }
.chevron { color: var(--fg-2); font-size: 22px; }

.swipe-container {
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  margin-bottom: 8px;
  background: var(--bg);
}
/* Заливка действия на всю ширину строки, позади плашки: видимой границей
   подложки становится скруглённый край самой плашки — прямых срезов и чёрных
   щелей в углах не остаётся ни при открытии, ни при перетягивании дальше
   (так же ведут себя нативные списки iOS) */
.swipe-container::before,
.swipe-container::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 12px;
  opacity: 0;
  pointer-events: none;
  transition: opacity .15s ease;
  z-index: 0;
}
.swipe-container::before { background: var(--accent); } /* Повторить */
.swipe-container::after  { background: var(--danger); } /* Удалить */
.swipe-container:has(.swiped-rep)::before,
.swipe-container.drag-rep::before { opacity: 1; }
.swipe-container:has(.swiped)::after,
.swipe-container.drag-del::after { opacity: 1; }

.swipe-content {
  position: relative;
  z-index: 2;
  transition: transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), filter .15s ease;
  background: var(--bg-2);
  border-radius: 12px;
}
/* При отъезде плашка сохраняет скруглённые углы: подложка продлена
   под плашку на радиус (12px) и заполняет её срез ровно по дуге */
.swipe-content.swiped {
  transform: translateX(-80px);
  border-radius: 12px;
}
.swipe-content.swiped-rep {
  transform: translateX(80px);
  border-radius: 12px;
}
/* Красная панель «Удалить» и синяя «Повторить» невидимы, пока строка
   не свайпнута в их сторону: иначе они просвечивают по краям при нажатии плашки */
.swipe-container .delete-action,
.swipe-container .repeat-action {
  background: transparent;
  color: transparent;
  transition: color .15s ease;
}
.swipe-container:has(.swiped) .delete-action,
.swipe-container.drag-del .delete-action {
  color: #fff;
}
.swipe-container:has(.swiped-rep) .repeat-action,
.swipe-container.drag-rep .repeat-action {
  color: #fff;
}
/* Анимация нажатия плашки — как у всех кнопок приложения:
   нажатие утапливает (scale 0.97) и притемняет, возврат плавный.
   Пока плашка открыта свайпом или перетаскивается пальцем,
   эффект нажатия отключён, чтобы не конфликтовать со смещением. */
.swipe-content.list-item:not(.swiped):not(.swiped-rep):not(.dragging):active {
  transform: scale(0.97);
  filter: brightness(0.8);
  transition: transform .08s ease, filter .08s ease;
}
.repeat-action {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 80px;
  background: var(--accent);
  color: #fff;
  border: none;
  font-size: 14px;
  font-weight: 600;
  font-family: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
  cursor: pointer;
  border-radius: 12px 0 0 12px;
}
.delete-action {
  position: absolute;
  right: 0; top: 0; bottom: 0;
  width: 80px;
  background: var(--danger);
  color: #fff;
  border: none;
  font-size: 14px;
  font-weight: 600;
  font-family: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
  cursor: pointer;
  border-radius: 0 12px 12px 0;
}

/* Остальное */
.set-index {
  width: 28px; height: 28px; border-radius: 50%;
  background: var(--bg-3);
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 600; color: var(--fg-2);
  flex-shrink: 0;
}
.info-card { background: var(--bg-2); border-radius: 12px; padding: 4px 16px; margin-bottom: 16px; }
.info-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border); gap: 12px; }
.info-row:last-child { border-bottom: none; }
.info-row input { background: none; border: none; color: var(--fg); font-size: 16px; text-align: right; flex: 1; outline: none; min-width: 0; font-family: inherit; }
.section-title { font-size: 13px; text-transform: uppercase; color: var(--fg-2); margin: 24px 0 8px; font-weight: 600; letter-spacing: 0.5px; }
.primary, .secondary, .fab { font-family: inherit; font-size: 16px; font-weight: 600; border: none; cursor: pointer; padding: 14px 20px; border-radius: 12px; min-height: 48px; }
.primary { background: var(--accent); color: #fff; width: 100%; margin-top: 16px; }
.secondary { background: var(--bg-3); color: var(--accent); width: 100%; margin-top: 8px; }
.secondary.danger { color: var(--danger); }
.fab { position: fixed; bottom: calc(24px + var(--safe-bottom)); right: 24px; width: 56px; height: 56px; border-radius: 28px; background: var(--accent); color: #fff; font-size: 28px; line-height: 1; padding: 0; box-shadow: 0 4px 16px rgba(10,132,255,0.4); z-index: 20; }
.empty { text-align: center; padding: 60px 20px; }
.empty-icon { font-size: 48px; margin-bottom: 12px; }
.muted { color: var(--fg-2); font-size: 14px; }
.select { width: 100%; padding: 12px; background: var(--bg-2); color: var(--fg); border: 1px solid var(--border); border-radius: 12px; font-size: 16px; font-family: inherit; margin-bottom: 16px; -webkit-appearance: none; appearance: none; }
.chart { width: 100%; height: auto; background: var(--bg-2); border-radius: 12px; padding: 8px; }

#modal-root { position: fixed; inset: 0; pointer-events: none; z-index: 100; }
#modal-root.open { pointer-events: auto; }
.modal-backdrop { position: absolute; inset: 0; background: rgba(0,0,0,0.6); opacity: 0; transition: opacity 0.4s ease; }
#modal-root.open .modal-backdrop { opacity: 1; }
.modal-sheet { position: absolute; bottom: 0; left: 0; right: 0; background: var(--bg-2); border-radius: 16px 16px 0 0; padding: 20px 16px calc(20px + var(--safe-bottom)); transform: translateY(100%); transition: transform 0.45s cubic-bezier(0.32, 0.72, 0, 1); max-height: 90vh; overflow-y: auto; }
#modal-root.open .modal-sheet { transform: translateY(0); }
.modal-sheet h2 { margin: 0 0 16px; font-size: 20px; }
.modal-sheet form label { display: block; font-size: 13px; color: var(--fg-2); margin: 12px 0 6px; text-transform: uppercase; font-weight: 600; }
.modal-sheet form input, .modal-sheet form textarea, .modal-sheet form select { width: 100%; background: var(--bg-3); color: var(--fg); border: none; border-radius: 10px; padding: 12px; font-size: 16px; font-family: inherit; }
.modal-sheet form input:focus, .modal-sheet form textarea:focus, .modal-sheet form select:focus { outline: 2px solid var(--accent); }
.modal-actions { display: flex; gap: 8px; margin-top: 20px; }
.modal-actions button { flex: 1; padding: 14px; border-radius: 10px; border: none; font-size: 16px; font-weight: 600; font-family: inherit; background: var(--bg-3); color: var(--fg); cursor: pointer; }
.modal-actions button.primary { background: var(--accent); color: #fff; margin: 0; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.chip { background: var(--bg-3); color: var(--accent); border: 1px solid var(--border); padding: 8px 12px; border-radius: 20px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: inherit; transition: background 0.15s, transform 0.08s; }
.chip:active { background: var(--accent); color: #fff; transform: scale(0.96); filter: none; }

/* --- ТАЙМЕР --- */
#timer-overlay { position: fixed; inset: 0; z-index: 200; background: rgba(0, 0, 0, 0.85); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); display: none; flex-direction: column; align-items: center; justify-content: center; padding: 20px; }
#timer-overlay.open { display: flex; }
.timer-oval { width: 260px; height: 140px; border-radius: 70px; background: var(--bg-2); border: 4px solid var(--accent); display: flex; align-items: center; justify-content: center; font-size: 48px; font-weight: 700; margin-bottom: 40px; color: var(--fg); box-shadow: 0 0 30px rgba(10,132,255,0.3); transition: all 0.3s ease; }
.timer-oval.done { border-color: #32d74b; color: #32d74b; font-size: 36px; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 0 30px rgba(50, 215, 75, 0.3); }
.timer-btn-main { width: 100%; max-width: 280px; padding: 16px; border-radius: 12px; background: var(--accent); color: #fff; font-size: 18px; font-weight: 600; border: none; margin-bottom: 16px; cursor: pointer; font-family: inherit; }
.timer-btn-main:active { opacity: 0.8; }
.timer-btn-secondary { width: 100%; max-width: 280px; padding: 16px; border-radius: 12px; background: transparent; color: var(--fg-2); font-size: 16px; border: none; cursor: pointer; font-family: inherit; }

/* Поля ввода можно выделять и копировать */
input, textarea { -webkit-user-select: auto; user-select: auto; }

/* --- ВЫБОР УПРАЖНЕНИЯ --- */
.ex-picker { margin-bottom: 8px; }
.ex-group-title { font-size: 12px; text-transform: uppercase; color: var(--fg-2); font-weight: 600; letter-spacing: .5px; margin: 14px 0 6px; }
.ex-option { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 13px 14px; background: var(--bg-3); border-radius: 10px; margin-bottom: 6px; cursor: pointer; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; transition: transform .08s ease, filter .08s ease; }
.ex-option:active { transform: scale(0.97); filter: brightness(0.8); }
.ex-option-hint { color: var(--fg-2); font-size: 14px; }
.ex-picker-hint { text-align: center; color: var(--fg-2); font-size: 12px; margin: 4px 0 16px; }

/* --- АККОРДЕОН КАТЕГОРИЙ (мультигрупповые тренировки) ---
   Свёрнутая категория — компактная плашка, как строка упражнения
   (отличия: полужирное название и шеврон «›» вместо «ⓘ»).
   Тап раскрывает секцию: весь блок становится единой панелью,
   упражнения внутри — плоские строки с тонкими разделителями,
   как в настройках iOS. Открыта не более одной секции за раз;
   шторка растёт до max-height (90vh). */
.ex-acc { margin-bottom: 10px; border-radius: 12px; background: transparent; transition: background .25s ease; }
.ex-acc-header {
  display: flex; align-items: center; gap: 8px;
  padding: 13px 14px;
  background: var(--bg-3);
  border-radius: 12px;
  cursor: pointer;
  -webkit-user-select: none; user-select: none;
  transition: background .25s ease, opacity .15s ease;
}
.ex-acc-header:active { opacity: .55; }
.ex-acc-name { font-weight: 600; font-size: 16px; color: var(--fg); }
.ex-acc-count { font-size: 14px; color: var(--fg-2); }
.ex-acc-chevron { margin-left: auto; color: var(--fg-2); font-size: 18px; transition: transform .25s ease, color .2s ease; }

/* Раскрытая секция — единая панель на всю ширину */
.ex-acc.open { background: var(--bg-3); }
.ex-acc.open .ex-acc-header { background: transparent; border-radius: 14px 14px 0 0; }
.ex-acc.open .ex-acc-name,
.ex-acc.open .ex-acc-count,
.ex-acc.open .ex-acc-chevron { color: var(--accent); }
.ex-acc.open .ex-acc-chevron { transform: rotate(90deg); }

/* Строки упражнений внутри раскрытой панели — плоские, с разделителями */
.ex-acc-body { max-height: 0; overflow: hidden; transition: max-height .3s ease; }
.ex-acc.open .ex-acc-body { padding-bottom: 4px; }
.ex-acc-body .ex-option {
  background: transparent;
  border-radius: 0;
  margin: 0;
  padding: 12px 14px;
  position: relative;
  transition: background .15s ease;
}
.ex-acc-body .ex-option:active { transform: none; filter: none; background: rgba(255,255,255,.07); }
.ex-acc-body .ex-option:not(:first-child)::before {
  content: '';
  position: absolute;
  left: 14px; right: 0; top: 0;
  height: 1px;
  background: var(--border);
}

/* --- ПРЕВЬЮ УПРАЖНЕНИЯ (полноэкранный оверлей) --- */
#ex-preview-overlay {
  position: fixed; inset: 0; z-index: 300;
  background: rgba(0,0,0,.6);
  display: flex; align-items: center; justify-content: center;
  padding: 25px;
  animation: ex-fade .18s ease;
}
@keyframes ex-fade { from { opacity: 0; } to { opacity: 1; } }
.ex-preview-card {
  background: var(--bg-3);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px;
  width: 100%; max-width: 560px;
  max-height: 80vh; overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0,0,0,.6);
  animation: ex-preview-in .18s ease;
}
@keyframes ex-preview-in { from { opacity: 0; transform: translateY(8px) scale(.97); } to { opacity: 1; transform: none; } }
.ex-preview-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.ex-preview-title { font-weight: 600; font-size: 15px; }
.ex-preview-close { background: none; border: none; color: var(--fg-2); font-size: 18px; padding: 4px; cursor: pointer; }
.ex-preview-img-wrap {
  margin: 0 auto 10px;
  border-radius: 10px;
  overflow: hidden;
  background: var(--bg-2);
  pointer-events: none;
}
.ex-preview-img { display: block; width: 100%; height: 100%; object-fit: contain;
  pointer-events: none; -webkit-touch-callout: none; -webkit-user-drag: none;

  animation: ex-img-in .25s ease;
}
/* Гифка доезжает следом за открытой карточкой и мягко проявляется,
   не «прыгая» в середину текста */
@keyframes ex-img-in { from { opacity: 0; } to { opacity: 1; } }
.ex-preview-desc { font-size: 13px; color: var(--fg-2); line-height: 1.45; margin: 0; }
/* Структурированное описание в превью: секции с нумерованными
   заголовками и пунктами; **текст** пунктов подсвечен белым */
.ex-desc-sec { margin-top: 12px; }
.ex-desc-sec:first-child { margin-top: 0; }
.ex-desc-sec-title { font-weight: 600; font-size: 13px; color: var(--fg); margin-bottom: 4px; }
.ex-desc-sec ul { margin: 0; padding-left: 18px; }
.ex-desc-sec li { font-size: 13px; color: var(--fg-2); line-height: 1.45; margin-bottom: 4px; }
.ex-desc-sec li strong, .ex-preview-desc strong { color: var(--fg); font-weight: 600; }

.ex-preview-actions { display: flex; gap: 8px; margin-top: 14px; }
.ex-preview-actions button { flex: 1; padding: 12px; border-radius: 10px; border: none; font-size: 15px; font-weight: 600; font-family: inherit; cursor: pointer; }
.ex-preview-add { background: var(--accent); color: #fff; }
.ex-preview-cancel { background: var(--bg-2); color: var(--fg); }

/* --- ПРОПУСК В СПОРТЗАЛ ---
   Полноэкранный оверлей с карточкой пропуска: белое поле со штрихкодом,
   номер цифрами и кнопки управления. Код хранится локально. */
#gym-pass-overlay {
  position: fixed; inset: 0; z-index: 400;
  background: rgba(0,0,0,.85);
  display: flex; align-items: center; justify-content: center;
  padding: 25px;
  animation: ex-fade .18s ease;
}
.gym-pass-card {
  background: var(--bg-3);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 20px 16px;
  width: 100%; max-width: 420px;
  max-height: 85vh; overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0,0,0,.6);
  display: flex; flex-direction: column; align-items: center;
  animation: ex-preview-in .18s ease;
}
.gym-pass-title { font-weight: 700; font-size: 17px; margin-bottom: 14px; }
.gym-pass-barcode-box {
  background: #fff;
  border-radius: 10px;
  padding: 8px 10px;
  width: 100%;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 10px;
}
.gym-pass-barcode-box canvas { max-width: 100%; height: auto; }
.gym-pass-code-fallback { font-family: monospace; font-size: 15px; letter-spacing: 1px; padding: 24px 10px; word-break: break-all; text-align: center; color: #000; }
.gym-pass-hint { font-size: 12px; color: var(--fg-2); text-align: center; margin: 0 0 14px; line-height: 1.4; }
.gym-pass-actions { display: flex; flex-direction: row; gap: 10px; width: 100%; }
.gym-pass-btn { border: none; border-radius: 10px; font-size: 15px; font-weight: 600; font-family: inherit; cursor: pointer; background: var(--accent); color: #fff; }
.gym-pass-btn-dark { background: var(--bg-2); color: var(--fg); }

/* --- ОКНО СКАНИРОВАНИЯ ШТРИХКОДА ---
   Камера на весь экран, рамка прицела с бегущей лазерной линией. */
#gym-pass-scan-overlay {
  position: fixed; inset: 0; z-index: 400;
  background: #000;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 25px;
  animation: ex-fade .18s ease;
}
.gym-scan-video {
  position: absolute; inset: 0;
  width: 100%; height: 100%;
  object-fit: cover;
}
.gym-scan-top {
  position: relative; z-index: 2;
  color: #fff; font-size: 15px; font-weight: 600;
  margin-bottom: 16px; text-align: center;
}
.gym-scan-frame {
  position: relative; z-index: 2;
  width: min(78vw, 320px);
  height: 160px;
  border: 2px solid rgba(255,255,255,.85);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 0 0 9999px rgba(0,0,0,.55);
}
.gym-scan-laser {
  position: absolute; left: 0; right: 0; top: 0;
  height: 2px;
  background: var(--accent);
  box-shadow: 0 0 8px rgba(10,132,255,.9);
  animation: gym-scan-move 1.6s ease-in-out infinite;
}
@keyframes gym-scan-move { 0% { top: 4px; } 50% { top: calc(100% - 6px); } 100% { top: 4px; } }
.gym-scan-status {
  position: relative; z-index: 2;
  color: var(--fg-2); font-size: 13px;
  margin-top: 14px; min-height: 18px; text-align: center;
}
.gym-scan-actions {
  position: relative; z-index: 2;
  display: flex; gap: 8px; width: 100%; max-width: 420px;
  margin-top: 18px;
}
.gym-scan-actions .gym-pass-btn { flex: 1; width: auto; }


/* --- ВЫБОР ГРУПП МЫШЦ (новая тренировка) --- */
/* Сетка плашек: 4 в ряд одинаковой ширины — 7 групп + «Другое» дают ровные два ряда */
.muscle-chips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }
/* «Другое» — третий ряд во всю ширину сетки */
.muscle-chip.chip-wide { grid-column: 1 / -1; }
.muscle-chip {
  padding: 13px 4px; border-radius: 14px;
  border: 1px solid var(--border); background: var(--bg-3); color: var(--fg);
  font-size: 15px; font-family: inherit; cursor: pointer;
  text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.muscle-chip.selected { background: var(--accent); border-color: var(--accent); color: #fff; font-weight: 600; }
.muscle-title-preview { margin: -4px 0 12px; font-size: 13px; color: var(--accent); }

/* --- ДИАЛОГ ПОДТВЕРЖДЕНИЯ (вместо нативного confirm) ---
   Нативный confirm() блокирует страницу, и свайпнутая плашка «замерзает»
   открытой. Свой диалог ничего не блокирует: строка успевает отъехать
   на место. Вид — как у системного алерта: затемнение с блюром,
   карточка слегка «выпрыгивает» из масштаба 1.08. */
.ios-confirm-overlay {
  position: fixed; inset: 0; z-index: 500;
  background: rgba(0,0,0,.4);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  display: flex; align-items: center; justify-content: center;
  padding: 40px;
  opacity: 0;
  transition: opacity .2s ease;
  pointer-events: auto;
}
.ios-confirm-overlay.open { opacity: 1; }
.ios-confirm {
  width: 100%; max-width: 270px;
  background: rgba(28,28,30,.94);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0,0,0,.5);
  transform: scale(1.08);
  opacity: 0;
  transition: transform .2s cubic-bezier(0.2, 0.8, 0.2, 1), opacity .2s ease;
}
.ios-confirm-overlay.open .ios-confirm { transform: scale(1); opacity: 1; }
.ios-confirm-msg { padding: 20px 16px 16px; text-align: center; font-size: 15px; line-height: 1.35; }
.ios-confirm-actions { display: flex; border-top: .5px solid var(--border); }
.ios-confirm-actions button {
  flex: 1;
  background: none;
  border: none;
  color: var(--accent);
  font-size: 16px;
  font-family: inherit;
  padding: 12px 0;
  cursor: pointer;
  min-height: 44px;
}
.ios-confirm-actions button + button { border-left: .5px solid var(--border); }
.ios-confirm-ok { font-weight: 600; }
/* Деструктивные действия — как в iOS: подтверждение красным */
.ios-confirm-ok.danger { color: var(--danger); }

/* --- МОДАЛКА «НОВАЯ ТРЕНИРОВКА»: ДАТА И ВЕС ---
   Два поля в один ряд плашками: дата слева, вес справа.
   Вид — как у чипов групп мышц: тот же радиус, бордер, фон и высота.
   Селектор с .meta-field специфичнее общего .modal-sheet form input,
   чтобы перебить его border:none и радиус 10px.
   min-width: 0 обязателен: у инпута даты на iOS большое собственное
   min-width, без сброса он раздувает свою колонку грида — плашки
   слипаются и пересекаются. */
.meta-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 16px;
}
.meta-field { min-width: 0; }
.modal-sheet form .meta-field label { margin: 0 0 6px; }
.modal-sheet form .meta-field input {
  width: 100%;
  min-width: 0;
  height: 46px;
  box-sizing: border-box;
  background: var(--bg-3);
  color: var(--fg);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 0 12px;
  font-size: 16px;
  font-family: inherit;
  text-align: left;
  -webkit-appearance: none;
  appearance: none;
  color-scheme: dark;
}
