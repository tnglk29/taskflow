/* ══════════════════════════════════════════════
   TASKS — список задач (list view)
   ══════════════════════════════════════════════ */

function renderOverdueBanner() {
  const count = state.tasks.filter(t => getUrgency(t) === 'overdue').length;
  const banner = document.getElementById('overdueBanner');
  if (count > 0 && state.view === 'list') {
    banner.style.display = 'flex';
    banner.innerHTML = `
      <span><b>${count}</b> ${plural(count, 'просроченная задача', 'просроченные задачи', 'просроченных задач')}</span>
      <button onclick="filterOverdue()" class="banner-btn">Показать</button>
      <button onclick="document.getElementById('overdueBanner').style.display='none'" class="banner-close">×</button>`;
  } else {
    banner.style.display = 'none';
  }
}

function filterOverdue() {
  state.filter.status = 'active';
  document.getElementById('statusFilter').value = 'active';
  state.sort = 'deadline';
  state.sortDir = 'asc';
  document.getElementById('sortSelect').value = 'deadline';
  document.getElementById('sortDirBtn').textContent = '↑';
  renderView();
}

function buildClInlineHtml(task) {
  return `
    <div class="cl-inline">
      ${task.checklist.map(item => `
        <label class="cl-inline-item ${item.done ? 'done' : ''}">
          <input type="checkbox" data-cl-id="${item.id}" ${item.done ? 'checked' : ''}
            onchange="toggleCardChecklist(${task.id}, ${item.id})"/>
          <span>${esc(item.text)}</span>
        </label>`).join('')}
    </div>`;
}

function updateCardChecklistUI(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  const card = document.querySelector(`.task-card[data-id="${taskId}"]`);
  if (!task || !card) return;

  const cl = task.checklist;
  const clDone = cl.filter(c => c.done).length;

  const bar = card.querySelector('.cl-bar');
  if (bar) bar.style.width = `${Math.round(clDone / cl.length * 100)}%`;

  const label = card.querySelector('.cl-label');
  if (label) label.textContent = `${clDone}/${cl.length} ${plural(cl.length, 'пункт', 'пункта', 'пунктов')}`;

  cl.forEach(item => {
    const row = card.querySelector(`input[data-cl-id="${item.id}"]`)?.closest('.cl-inline-item');
    if (!row) return;
    row.classList.toggle('done', item.done);
    const cb = row.querySelector('input');
    if (cb) cb.checked = item.done;
  });
}

function toggleExpandCard(id) {
  if (state.expandedCards.has(id)) state.expandedCards.delete(id);
  else state.expandedCards.add(id);

  const task = state.tasks.find(t => t.id === id);
  const card = document.querySelector(`.task-card[data-id="${id}"]`);
  if (!task || !card) { renderList(); return; }

  const expanded = state.expandedCards.has(id);
  const icon = card.querySelector('.cl-expand-icon');
  const progress = card.querySelector('.cl-progress');
  if (icon) icon.textContent = expanded ? '▲' : '▼';
  if (progress) progress.title = `${expanded ? 'Свернуть' : 'Развернуть'} чеклист`;

  const inline = card.querySelector('.cl-inline');
  if (expanded && task.checklist.length) {
    if (!inline && progress) progress.insertAdjacentHTML('afterend', buildClInlineHtml(task));
  } else if (inline) {
    inline.remove();
  }
}

function toggleCardChecklist(taskId, clId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  const item = task.checklist.find(c => c.id === clId);
  if (item) item.done = !item.done;
  saveTasks();
  updateCardChecklistUI(taskId);
  updateSidebar();
}

function quickFilterTag(tag) {
  if (!state.filter.tags.includes(tag)) {
    state.filter.tags.push(tag);
    syncTagFilterBtn();
  }
  renderView();
}

function renderList() {
  const list = document.getElementById('taskList');
  const tasks = getFiltered();

  renderOverdueBanner();

  if (!tasks.length) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-text">Задач пока нет.<br>Нажмите «+ Задача», чтобы начать.</div>
      </div>`;
    updateSidebar();
    return;
  }

  const q = state.filter.search;

  list.innerHTML = tasks.map((task, i) => {
    const urg = getUrgency(task);
    const dlClass = urg === 'overdue' ? 'overdue' : urg === 'soon' ? 'soon' : '';
    const cl = task.checklist;
    const clDone = cl.filter(c => c.done).length;
    const expanded = state.expandedCards.has(task.id);

    const clProgressHtml = cl.length ? `
      <div class="cl-progress" onclick="toggleExpandCard(${task.id})" title="${expanded ? 'Свернуть' : 'Развернуть'} чеклист">
        <div class="cl-bar-bg"><div class="cl-bar" style="width:${Math.round(clDone / cl.length * 100)}%"></div></div>
        <span class="cl-label">${clDone}/${cl.length} ${plural(cl.length, 'пункт', 'пункта', 'пунктов')}</span>
        <span class="cl-expand-icon">${expanded ? '▲' : '▼'}</span>
      </div>` : '';

    const clItemsHtml = expanded && cl.length ? buildClInlineHtml(task) : '';

    const tagsHtml = task.tags.map(tag =>
      `<span class="badge b-tag" onclick='quickFilterTag(${jsStr(tag)})'>${esc(tag)}</span>`
    ).join('');

    return `
      <div class="task-card u-${urg} ${task.pinned ? 'pinned' : ''}" data-id="${task.id}" style="animation-delay:${i * .04}s">

        <button class="task-check ${task.status === 'done' ? 'done' : ''}"
          onclick="toggleDone(event,${task.id})"
          title="${task.status === 'done' ? 'Снять отметку' : 'Отметить выполненной'}">
          ${task.status === 'done' ? '✓' : ''}
        </button>

        <div class="task-body">
          <div class="task-title-row">
            ${task.pinned ? '<span class="pin-icon" title="Закреплено">*</span>' : ''}
            <div class="task-title ${task.status === 'done' ? 'done' : ''}">${highlight(task.title, q)}</div>
          </div>
          ${task.description
        ? `<div class="task-desc">${highlight(task.description, q)}</div>`
        : ''}
          <div class="task-dates">
            <span class="date-chip">Дедлайн: <b>${formatDate(task.deadline)}</b></span>
            ${task.createdAt
        ? `<span class="date-chip">Создано ${formatDateShort(task.createdAt)}</span>`
        : ''}
          </div>
          <div class="task-meta">
            <span class="badge b-${task.priority}">${PRIO_NAMES[task.priority]}</span>
            <span class="deadline-text ${dlClass}">${formatTimeLeft(task)}</span>
            ${tagsHtml}
          </div>
          ${clProgressHtml}
          ${clItemsHtml}
        </div>

        <div class="task-actions">
          <button class="action-btn pin-btn ${task.pinned ? 'pinned' : ''}"
            onclick="togglePin(${task.id})" title="${task.pinned ? 'Открепить' : 'Закрепить'}">*</button>
          <button class="action-btn"
            onclick="duplicateTask(${task.id})" title="Дублировать">⎘</button>
          <button class="action-btn"
            onclick="openModal(${task.id})" title="Редактировать">✎</button>
          <button class="action-btn del"
            onclick="deleteTask(${task.id})" title="Удалить">×</button>
        </div>

      </div>`;
  }).join('');

  updateSidebar();
}