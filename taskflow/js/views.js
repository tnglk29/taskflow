/* ══════════════════════════════════════════════
   VIEWS — переключение представлений
   ══════════════════════════════════════════════ */

function syncViewSelectBtn() {
  const btn = document.getElementById('viewSelectBtn');
  if (!btn) return;
  const short = { list: 'Спис', kanban: 'Канб', analytics: 'Анал' };
  btn.textContent = short[state.view] || 'Спис';
  btn.title = VIEW_NAMES[state.view] || 'Список';
}

function renderView() {
  const list      = document.getElementById('taskList');
  const kanban    = document.getElementById('kanbanView');
  const analytics = document.getElementById('analyticsView');
  const filterRow = document.getElementById('filterRow');
  const banner    = document.getElementById('overdueBanner');

  if (state.view === 'list') {
    list.style.display      = 'flex';
    kanban.style.display    = 'none';
    analytics.style.display = 'none';
    filterRow.style.display = '';
    banner.style.display    = '';
    renderList();
  } else if (state.view === 'kanban') {
    list.style.display      = 'none';
    kanban.style.display    = 'block';
    analytics.style.display = 'none';
    filterRow.style.display = '';
    banner.style.display    = 'none';
    renderKanban();
  } else {
    list.style.display      = 'none';
    kanban.style.display    = 'none';
    analytics.style.display = 'block';
    filterRow.style.display = 'none';
    banner.style.display    = 'none';
    renderAnalytics();
  }

  syncViewSelectBtn();
}
