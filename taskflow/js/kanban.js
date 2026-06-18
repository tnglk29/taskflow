/* ══════════════════════════════════════════════
   KANBAN — доска с перетаскиванием задач
   ══════════════════════════════════════════════ */

let dragId = null;

function renderKanban() {
  const tasks = getFiltered();

  ['todo', 'inprogress', 'done'].forEach(status => {
    const col   = document.getElementById(`col-${status}`);
    const group = tasks.filter(t => t.status === status);
    document.getElementById(`kc-${status}`).textContent = group.length;

    col.innerHTML = group.length
      ? group.map(task => {
          const urg     = getUrgency(task);
          const dlClass = urg === 'overdue' ? 'overdue' : urg === 'soon' ? 'soon' : '';
          const cl      = task.checklist;
          const clDone  = cl.filter(c => c.done).length;
          const tagsHtml = task.tags.slice(0, 3)
            .map(t => `<span class="badge b-tag">${esc(t)}</span>`).join('');

          return `
            <div class="kanban-card ${task.pinned ? 'pinned' : ''}" draggable="true" data-id="${task.id}"
              ondragstart="onDragStart(event,${task.id})" ondragend="onDragEnd(event)">
              <div class="kanban-card-title">
                ${task.pinned ? '<span class="pin-icon">*</span>' : ''}
                ${esc(task.title)}
              </div>
              <div class="kanban-card-meta">
                <span class="badge b-${task.priority}">${PRIO_NAMES[task.priority]}</span>
                ${tagsHtml}
              </div>
              <div class="kanban-card-deadline deadline-text ${dlClass}">
                ${formatDate(task.deadline)}<br>
                <span style="display:inline-block;margin-top:2px">${formatTimeLeft(task)}</span>
              </div>
              ${cl.length ? `
                <div class="cl-progress" style="margin-top:7px;cursor:default">
                  <div class="cl-bar-bg">
                    <div class="cl-bar" style="width:${Math.round(clDone/cl.length*100)}%"></div>
                  </div>
                  <span class="cl-label">${clDone}/${cl.length}</span>
                </div>` : ''}
              <div class="kanban-card-actions">
                <button class="action-btn" onclick="togglePin(${task.id})"
                  title="${task.pinned?'Открепить':'Закрепить'}">*</button>
                <button class="action-btn" onclick="duplicateTask(${task.id})"
                  title="Дублировать">⎘</button>
                <button class="action-btn" onclick="openModal(${task.id})"
                  title="Редактировать">✎</button>
                <button class="action-btn del" onclick="deleteTask(${task.id})"
                  title="Удалить">×</button>
              </div>
            </div>`;
        }).join('')
      : `<div class="kanban-empty-col">Перетащите задачу сюда</div>`;

    col.ondragover  = e => { e.preventDefault(); col.classList.add('drag-over'); };
    col.ondragleave = ()  => col.classList.remove('drag-over');
    col.ondrop      = e  => {
      e.preventDefault();
      col.classList.remove('drag-over');
      if (dragId === null) return;
      const task = state.tasks.find(t => t.id === dragId);
      if (!task || task.status === status) return;
      task.status = status;
      task.done   = status === 'done';
      saveTasks();
      renderView();
    };
  });

  updateSidebar();
}

function onDragStart(e, id) {
  dragId = id;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
  dragId = null;
}
