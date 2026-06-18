/* ══════════════════════════════════════════════
   SIDEBAR — кольцо прогресса, счётчики, статистика
   ══════════════════════════════════════════════ */

function updateRing() {
  const total = state.tasks.length;
  const done  = state.tasks.filter(t => t.status === 'done').length;
  const pct   = total > 0 ? Math.round(done / total * 100) : 0;

  const arc = document.getElementById('ringArc');
  arc.style.transition = 'stroke-dashoffset 0.6s ease';
  arc.setAttribute('stroke-dashoffset', 188.5 * (1 - pct / 100));

  document.getElementById('ringPct').textContent   = `${pct}%`;
  document.getElementById('ringSubText').innerHTML = total > 0
    ? `<b>${done}</b> из <b>${total}</b> ${tasksGenitive(total)}`
    : 'Нет задач';
}

function updateSidebar() {
  updateRing();
  renderSidebarTags();

  const total   = state.tasks.length;
  const done    = state.tasks.filter(t => t.status === 'done').length;
  const overdue = state.tasks.filter(t => getUrgency(t) === 'overdue').length;
  const soon    = state.tasks.filter(t => getUrgency(t) === 'soon').length;
  const pinned  = state.tasks.filter(t => t.pinned).length;

  document.getElementById('statsBlock').innerHTML = `
    <div class="stat-row"><span class="stat-lbl">Всего задач</span>   <span class="stat-val">${total}</span></div>
    <div class="stat-row"><span class="stat-lbl">Выполнено</span>      <span class="stat-val c-green">${done}</span></div>
    <div class="stat-row"><span class="stat-lbl">Скоро истекает</span><span class="stat-val c-yellow">${soon}</span></div>
    <div class="stat-row"><span class="stat-lbl">Просрочено</span>     <span class="stat-val ${overdue > 0 ? 'c-red' : ''}">${overdue}</span></div>
    ${pinned > 0 ? `<div class="stat-row"><span class="stat-lbl">Закреплено</span><span class="stat-val">${pinned}</span></div>` : ''}
  `;
}

function initSidebarIO() {
  document.getElementById('exportBtn').addEventListener('click', exportTasks);
  document.getElementById('importInput').addEventListener('change', e => {
    importTasks(e.target.files[0]);
    e.target.value = '';
  });
  document.getElementById('importBtn').addEventListener('click', () =>
    document.getElementById('importInput').click()
  );
}
