// ============ MODAL ============
// Управление фокусом и клавиатурой для модальных окон.
let modalReturnFocus = null;
let modalKeyHandlerInstalled = false;

function getModalFocusable(sheet) {
  return [...sheet.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(el => el.getAttribute('aria-hidden') !== 'true' && el.offsetParent !== null);
}

function handleModalKeydown(event) {
  const root = document.getElementById('modal-root');
  if (!root || !root.classList.contains('open')) return;
  const sheet = root.querySelector('.modal-sheet');
  if (!sheet) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeModal();
    return;
  }
  if (event.key !== 'Tab') return;

  const focusable = getModalFocusable(sheet);
  if (!focusable.length) {
    event.preventDefault();
    sheet.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !sheet.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
}

function renderModal() {
  let el = $('#modal-root');
  if (!el) {
    el = document.createElement('div');
    el.id = 'modal-root';
    document.body.appendChild(el);
  }
  if (!modalKeyHandlerInstalled) {
    document.addEventListener('keydown', handleModalKeydown);
    modalKeyHandlerInstalled = true;
  }

  if (!state.modal) {
    if (el.classList.contains('open')) {
      el.classList.remove('open');
      clearTimeout(el._closeTimer);
      el._closeTimer = setTimeout(() => {
        el.innerHTML = '';
        if (modalReturnFocus && document.contains(modalReturnFocus)) modalReturnFocus.focus();
        modalReturnFocus = null;
      }, 470);
    } else {
      el.innerHTML = '';
      if (modalReturnFocus && document.contains(modalReturnFocus)) modalReturnFocus.focus();
      modalReturnFocus = null;
    }
    el._current = null;
    return;
  }

  clearTimeout(el._closeTimer);
  // Сохраняем ввод и фокус при повторном render уже открытого окна.
  if (el.classList.contains('open')) {
    if (el._current === state.modal) return;
    return;
  }

  modalReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  el._current = state.modal;
  el.innerHTML = `<div class="modal-backdrop" aria-hidden="true" onclick="closeModal()"></div><div class="modal-sheet" role="dialog" aria-modal="true" aria-label="Диалог SKFit" tabindex="-1">${state.modal}</div>`;
  // Форсируем стартовое состояние перед CSS-анимацией.
  void el.offsetHeight;
  el.classList.add('open');

  requestAnimationFrame(() => {
    const sheet = el.querySelector('.modal-sheet');
    if (!sheet) return;
    const focusable = getModalFocusable(sheet);
    (focusable[0] || sheet).focus();
  });
}

function openModal(content) {
  state.modal = content;
  renderModal();
}

function closeModal() {
  state.modal = null;
  renderModal();
}
