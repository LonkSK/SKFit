// ============ MODAL ============
function renderModal() {
  let el = $('#modal-root');
  if (!el) { el = document.createElement('div'); el.id = 'modal-root'; document.body.appendChild(el); }
  if (!state.modal) {
    // Закрытие: шторка уезжает вниз по CSS-переходу (0.45s), DOM чистим после анимации
    if (el.classList.contains('open')) {
      el.classList.remove('open');
      clearTimeout(el._closeTimer);
      el._closeTimer = setTimeout(() => { el.innerHTML = ''; }, 470);
    } else {
      el.innerHTML = '';
    }
    el._current = null;
    return;
  }
  clearTimeout(el._closeTimer); // открытие поверх закрывающегося — отменяем очистку
  // Уже открыто: то же содержимое не трогаем — перерисовка (syncFromCloud при
  // возврате из фона) стирала бы набранный ввод и фокус в открытой модалке
  if (el.classList.contains('open')) { if (el._current === state.modal) return; }
  el._current = state.modal;
  // Уже открыто — не перестраиваем: перерисовка (например, syncFromCloud при
  // возврате из фона) стирала бы набранный ввод и фокус в открытой модалке
  if (el.classList.contains('open')) return;
  el.innerHTML = `<div class="modal-backdrop" onclick="closeModal()"></div><div class="modal-sheet">${state.modal}</div>`;
  // Принудительный reflow: заставляем браузер отрисовать стартовое состояние
  // (шторка за экраном, фон прозрачный), иначе переход с классом .open
  // не сработает и окно появится мгновенно
  void el.offsetHeight;
  el.classList.add('open');
}
function openModal(content) { state.modal = content; renderModal(); }
function closeModal() { state.modal = null; renderModal(); }
