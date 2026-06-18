/* ══════════════════════════════════════════════
   STATE — данные приложения и сохранение
   ══════════════════════════════════════════════ */

function migrateTask(t) {
  if (!t.status)           t.status    = t.done ? 'done' : 'todo';
  if (!Array.isArray(t.tags))      t.tags      = [];
  if (!Array.isArray(t.checklist)) t.checklist = [];
  if (t.pinned === undefined)      t.pinned    = false;
  return t;
}

const state = {
  user: null,
  tasks: (
    JSON.parse(
      localStorage.getItem('tf_tasks_v2') ||
      localStorage.getItem('tf_tasks')    ||
      '[]'
    )
  ).map(migrateTask),

  tagRegistry: [],

  view: 'list',

  filter: {
    search:   '',
    priority: [],
    status:   'all',
    tags:     [],
  },

  sort:    'deadline',
  sortDir: 'asc',

  editingId:     null,
  expandedCards: new Set(),

  _tags:      [],
  _checklist: [],
};

function saveTasks() {
  localStorage.setItem('tf_tasks_v2', JSON.stringify(state.tasks));
}

function exportTasks() {
  const blob = new Blob(
    [JSON.stringify(state.tasks, null, 2)],
    { type: 'application/json' }
  );
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href     = url;
  a.download = `taskflow-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importTasks(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const imported = JSON.parse(e.target.result);
      if (!Array.isArray(imported)) throw new Error();
      const migrated = imported.map(migrateTask);
      const existing = new Set(state.tasks.map(t => t.id));
      const added    = migrated.filter(t => !existing.has(t.id));
      state.tasks.push(...added);
      saveTasks();
      renderView();
      alert(`Импортировано: ${pluralTasks(added.length)} (дубликаты пропущены).`);
    } catch {
      alert('Ошибка импорта: неверный файл.');
    }
  };
  reader.readAsText(file);
}
