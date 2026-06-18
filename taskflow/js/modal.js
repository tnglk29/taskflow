/* ══════════════════════════════════════════════
   MODAL — открытие и закрытие модального окна
   ══════════════════════════════════════════════ */

function openModal(id = null) {
  state.editingId  = id;
  state._tags      = [];
  state._checklist = [];
  clearErrors();

  if (id) {
    const task = state.tasks.find(t => t.id === id);
    document.getElementById('modalTitle').textContent  = 'Редактировать задачу';
    document.getElementById('fTitle').value            = task.title;
    document.getElementById('fDesc').value             = task.description;
    document.getElementById('fPriority').value         = task.priority;
    document.getElementById('fDeadline').value         = task.deadline.slice(0, 16);
    document.getElementById('fStatus').value           = task.status;
    state._tags      = [...task.tags];
    state._checklist = task.checklist.map(c => ({ ...c }));
  } else {
    document.getElementById('modalTitle').textContent = 'Новая задача';
    document.getElementById('taskForm').reset();
    document.getElementById('fStatus').value = 'todo';
  }

  renderTagSelector();
  renderChecklistItems();
  document.getElementById('modalBackdrop').classList.add('open');
  document.getElementById('fTitle').focus();
}

function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
  state.editingId  = null;
  state._tags      = [];
  state._checklist = [];
}
