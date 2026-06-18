/* ══════════════════════════════════════════════
   UTILS — константы и вспомогательные функции
   ══════════════════════════════════════════════ */

const MONTHS    = ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
const PRIO_NAMES = { high: 'Высокий', medium: 'Средний', low: 'Низкий' };
const PRIO_ORDER = { high: 3, medium: 2, low: 1 };

const VIEW_NAMES = { list: 'Список', kanban: 'Канбан', analytics: 'Аналитика' };

/* Склонение числительных: plural(5, 'задача', 'задачи', 'задач') → 'задач' */
function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const n1  = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (n1 > 1 && n1 < 5)     return few;
  if (n1 === 1)             return one;
  return many;
}

function pluralWithNum(n, one, few, many) {
  return `${n} ${plural(n, one, few, many)}`;
}

function pluralTasks(n)     { return pluralWithNum(n, 'задача', 'задачи', 'задач'); }
function pluralTags(n)      { return pluralWithNum(n, 'тег', 'тега', 'тегов'); }
function pluralPoints(n)    { return pluralWithNum(n, 'пункт', 'пункта', 'пунктов'); }
function pluralHours(n)     { return pluralWithNum(n, 'час', 'часа', 'часов'); }
function pluralDays(n)      { return pluralWithNum(n, 'день', 'дня', 'дней'); }
function pluralOverdue(n)   { return pluralWithNum(n, 'просроченная задача', 'просроченные задачи', 'просроченных задач'); }

function tasksGenitive(n) {
  const abs = Math.abs(n) % 100;
  const n1  = abs % 10;
  if (n1 === 1 && (abs < 11 || abs > 14)) return 'задачи';
  return 'задач';
}

/* Экранирование HTML — защита от XSS */
function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function jsStr(s) { return JSON.stringify(String(s)); }

/* Подсветка вхождений поискового запроса */
function highlight(text, query) {
  const safe = esc(text);
  if (!query) return safe;
  const q = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(`(${q})`, 'gi'), '<mark>$1</mark>');
}

function pad(n) { return String(n).padStart(2, '0'); }

function formatDate(val) {
  if (!val) return '—';
  const d = new Date(val);
  if (isNaN(d)) return '—';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDateShort(val) {
  if (!val) return '—';
  const d = new Date(val);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/* Срочность задачи: 'done' | 'overdue' | 'soon' | 'ok' */
function getUrgency(task) {
  if (task.status === 'done') return 'done';
  const ms = new Date(task.deadline) - Date.now();
  if (ms < 0)      return 'overdue';
  if (ms < 864e5)  return 'soon';    // 24 ч
  return 'ok';
}

/* Строка «Осталось N дн» / «Просрочено» */
function formatTimeLeft(task) {
  if (task.status === 'done') return 'Выполнено';
  const ms = new Date(task.deadline) - Date.now();
  if (ms < 0) {
    const h = Math.floor(-ms / 3600000);
    if (h < 24) return `Просрочено на ${pluralHours(h)}`;
    return `Просрочено на ${pluralDays(Math.floor(h / 24))}`;
  }
  const h = Math.floor(ms / 3600000);
  if (h < 1)  return 'Менее часа';
  if (h < 24) return `Осталось ${pluralHours(h)}`;
  return `Осталось ${pluralDays(Math.floor(h / 24))}`;
}

/* Реестр тегов — хранится отдельно, задачи выбирают из него */
function loadTagRegistry() {
  const stored = JSON.parse(localStorage.getItem('tf_tags') || '[]');
  const fromTasks = new Set();
  state.tasks.forEach(t => t.tags.forEach(tag => fromTasks.add(tag)));
  const merged = new Set([...stored, ...fromTasks]);
  return [...merged].sort((a, b) => a.localeCompare(b, 'ru'));
}

function saveTagRegistry() {
  localStorage.setItem('tf_tags', JSON.stringify(state.tagRegistry));
}

function getAllTags() {
  return [...state.tagRegistry].sort((a, b) => a.localeCompare(b, 'ru'));
}

function addRegistryTag(name) {
  const clean = name.trim();
  if (!clean || state.tagRegistry.includes(clean)) return false;
  state.tagRegistry.push(clean);
  state.tagRegistry.sort((a, b) => a.localeCompare(b, 'ru'));
  saveTagRegistry();
  return true;
}

function removeRegistryTag(name) {
  state.tagRegistry = state.tagRegistry.filter(t => t !== name);
  saveTagRegistry();
  state.tasks.forEach(t => { t.tags = t.tags.filter(tag => tag !== name); });
  state.filter.tags = state.filter.tags.filter(t => t !== name);
  saveTasks();
}

/* Фильтрация + сортировка — используется во всех представлениях */
function getFiltered() {
  let tasks = [...state.tasks];

  if (state.filter.search) {
    const q = state.filter.search.toLowerCase();
    tasks = tasks.filter(t =>
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.tags.some(tag => tag.toLowerCase().includes(q))
    );
  }

  if (state.filter.priority.length)
    tasks = tasks.filter(t => state.filter.priority.includes(t.priority));

  if (state.filter.status === 'active') tasks = tasks.filter(t => t.status !== 'done');
  if (state.filter.status === 'done')   tasks = tasks.filter(t => t.status === 'done');

  if (state.filter.tags.length)
    tasks = tasks.filter(t => state.filter.tags.every(tag => t.tags.includes(tag)));

  tasks.sort((a, b) => {
    // Закреплённые всегда наверху
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;

    let d = 0;
    if (state.sort === 'deadline')  d = new Date(a.deadline) - new Date(b.deadline);
    if (state.sort === 'priority')  d = PRIO_ORDER[b.priority] - PRIO_ORDER[a.priority];
    if (state.sort === 'created')   d = a.createdAt - b.createdAt;
    return state.sortDir === 'asc' ? d : -d;
  });

  return tasks;
}
