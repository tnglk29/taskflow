/* ══════════════════════════════════════════════
   CRUD — создание, выполнение, удаление, закрепление
   ══════════════════════════════════════════════ */

function toggleDone(e, id) {
  const task    = state.tasks.find(t => t.id === id);
  const wasDone = task.status === 'done';
  task.status   = wasDone ? 'todo' : 'done';
  task.done     = !wasDone;
  saveTasks();
  renderView();
}

function deleteTask(id) {
  if (!confirm('Удалить задачу?')) return;
  state.tasks = state.tasks.filter(t => t.id !== id);
  state.expandedCards.delete(id);
  saveTasks();
  renderView();
}

function duplicateTask(id) {
  const src  = state.tasks.find(t => t.id === id);
  if (!src) return;
  const copy = {
    ...JSON.parse(JSON.stringify(src)),
    id:        Date.now(),
    title:     src.title + ' (копия)',
    status:    'todo',
    done:      false,
    pinned:    false,
    createdAt: Date.now(),
    deadline:  new Date(src.deadline) <= new Date()
      ? new Date(Date.now() + 864e5).toISOString()
      : src.deadline,
    checklist: src.checklist.map(c => ({ ...c, id: Date.now() + Math.random() })),
  };
  const idx = state.tasks.findIndex(t => t.id === id);
  state.tasks.splice(idx + 1, 0, copy);
  saveTasks();
  renderView();
}

function togglePin(id) {
  const task  = state.tasks.find(t => t.id === id);
  if (!task) return;
  task.pinned = !task.pinned;
  saveTasks();
  renderView();
}
