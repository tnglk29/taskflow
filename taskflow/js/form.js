/* ══════════════════════════════════════════════
   FORM — валидация и отправка формы
   ══════════════════════════════════════════════ */

function validateForm() {
  clearErrors();
  let isValid = true;

  const title    = document.getElementById('fTitle').value.trim();
  const priority = document.getElementById('fPriority').value;
  const deadline = document.getElementById('fDeadline').value;

  if (!title) {
    markError('fTitle', 'errTitle', 'Введите название задачи');
    isValid = false;
  } else if (title.length < 2) {
    markError('fTitle', 'errTitle', 'Название слишком короткое');
    isValid = false;
  }

  if (!priority) {
    markError('fPriority', 'errPriority', 'Выберите приоритет');
    isValid = false;
  }

  if (!deadline) {
    markError('fDeadline', 'errDeadline', 'Укажите дедлайн');
    isValid = false;
  } else if (!state.editingId && new Date(deadline) <= new Date()) {
    markError('fDeadline', 'errDeadline', 'Дедлайн не может быть в прошлом');
    isValid = false;
  }

  return isValid;
}

function markError(fieldId, errId, message) {
  document.getElementById(fieldId).classList.add('invalid');
  document.getElementById(errId).textContent = message;
}

function clearErrors() {
  ['fTitle', 'fPriority', 'fDeadline'].forEach(id =>
    document.getElementById(id).classList.remove('invalid')
  );
  ['errTitle', 'errPriority', 'errDeadline'].forEach(id =>
    document.getElementById(id).textContent = ''
  );
}

function submitForm(e) {
  e.preventDefault();
  if (!validateForm()) return;

  const fields = {
    title:       document.getElementById('fTitle').value.trim(),
    description: document.getElementById('fDesc').value.trim(),
    priority:    document.getElementById('fPriority').value,
    deadline:    new Date(document.getElementById('fDeadline').value).toISOString(),
    status:      document.getElementById('fStatus').value,
    tags:        [...state._tags],
    checklist:   state._checklist.filter(c => c.text.trim()),
  };

  fields.done = fields.status === 'done';

  if (state.editingId) {
    Object.assign(state.tasks.find(t => t.id === state.editingId), fields);
  } else {
    state.tasks.push({
      id:        Date.now(),
      ...fields,
      pinned:    false,
      createdAt: Date.now(),
    });
  }

  saveTasks();
  renderView();
  closeModal();
}
