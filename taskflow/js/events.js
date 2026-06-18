/* ══════════════════════════════════════════════
   EVENTS — все слушатели событий и инициализация
   ══════════════════════════════════════════════ */

document.getElementById('addTaskBtn').addEventListener('click', () => openModal());
document.getElementById('fab').addEventListener('click',        () => openModal());
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('cancelBtn').addEventListener('click',  closeModal);
document.getElementById('modalBackdrop').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});
document.getElementById('taskForm').addEventListener('submit', submitForm);

document.getElementById('addClBtn').addEventListener('click',  addClItem);
document.getElementById('addClBtn2').addEventListener('click', addClItem);

['fTitle', 'fPriority', 'fDeadline'].forEach(id =>
  document.getElementById(id).addEventListener('blur', validateForm)
);

document.getElementById('searchInput').addEventListener('input', e => {
  state.filter.search = e.target.value;
  renderView();
});

document.querySelectorAll('.prio-check').forEach(cb =>
  cb.addEventListener('change', () => {
    state.filter.priority = [...document.querySelectorAll('.prio-check:checked')].map(c => c.value);
    renderView();
  })
);

document.getElementById('statusFilter').addEventListener('change', e => {
  state.filter.status = e.target.value;
  renderView();
});

document.getElementById('sortSelect').addEventListener('change', e => {
  state.sort = e.target.value;
  renderView();
});

document.getElementById('sortDirBtn').addEventListener('click', () => {
  state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
  document.getElementById('sortDirBtn').textContent = state.sortDir === 'asc' ? '↑' : '↓';
  renderView();
});

document.querySelectorAll('.view-tab').forEach(tab =>
  tab.addEventListener('click', () => switchView(tab.dataset.view))
);

function initViewSelect() {
  const btn = document.getElementById('viewSelectBtn');
  const dd  = document.getElementById('viewSelectDropdown');
  if (!btn || !dd) return;

  btn.addEventListener('click', e => {
    e.stopPropagation();
    dd.classList.toggle('open');
  });

  dd.querySelectorAll('[data-view]').forEach(item => {
    item.addEventListener('click', () => {
      switchView(item.dataset.view);
      dd.classList.remove('open');
    });
  });

  document.addEventListener('click', () => dd.classList.remove('open'));
  dd.addEventListener('click', e => e.stopPropagation());
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('open');
}

document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('overlay').classList.add('open');
});
document.getElementById('sidebarClose').addEventListener('click', closeSidebar);
document.getElementById('overlay').addEventListener('click',      closeSidebar);

document.addEventListener('keydown', e => {
  const tag = document.activeElement.tagName;
  const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if (e.key === 'n' && !inInput) { e.preventDefault(); openModal(); }

  if (e.key === 'Escape') {
    closeModal();
    closeShortcutsHelp();
  }

  if (e.key === '?' && !inInput) openShortcutsHelp();

  if (!inInput && e.key === '1') switchView('list');
  if (!inInput && e.key === '2') switchView('kanban');
  if (!inInput && e.key === '3') switchView('analytics');
});

function switchView(view) {
  state.view = view;
  document.querySelectorAll('.view-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.view === view);
  });
  document.querySelectorAll('.view-select-item').forEach(item => {
    item.classList.toggle('active', item.dataset.view === view);
  });
  renderView();
}

function openShortcutsHelp() {
  document.getElementById('shortcutsModal').classList.add('open');
}
function closeShortcutsHelp() {
  document.getElementById('shortcutsModal').classList.remove('open');
}
document.getElementById('shortcutsClose').addEventListener('click', closeShortcutsHelp);
document.getElementById('shortcutsModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeShortcutsHelp();
});

function init() {
  state.tagRegistry = loadTagRegistry();
  updateClock();
  setInterval(updateClock, 1000);
  fetchUser();
  initTagFilter();
  initViewSelect();
  initSidebarIO();
  renderView();
}

init();
