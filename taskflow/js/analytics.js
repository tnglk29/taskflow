/* ══════════════════════════════════════════════
   ANALYTICS — дашборд с графиками
   ══════════════════════════════════════════════ */

function buildDonutSegments(items, r, cx, cy) {
  const C     = 2 * Math.PI * r;
  const total = items.reduce((s, i) => s + i.val, 0) || 1;
  let angle   = -90;
  return items.map(item => {
    const frac = item.val / total;
    const dash = (frac * C).toFixed(2);
    const gap  = (C - frac * C).toFixed(2);
    const seg  = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none"
      stroke="${item.color}" stroke-width="14"
      stroke-dasharray="${dash} ${gap}"
      transform="rotate(${angle.toFixed(2)} ${cx} ${cy})"/>`;
    angle += frac * 360;
    return seg;
  }).join('');
}

function buildHBarChart(items, maxVal) {
  return items.map(({ label, val, color }) => `
    <div class="hbar-row">
      <span class="hbar-label">${label}</span>
      <div class="hbar-track">
        <div class="hbar-fill" style="width:${maxVal ? Math.round(val/maxVal*100) : 0}%;background:${color}"></div>
      </div>
      <span class="hbar-val">${val}</span>
    </div>`).join('');
}

function renderAnalytics() {
  const tasks   = state.tasks;
  const total   = tasks.length;
  const done    = tasks.filter(t => t.status === 'done').length;
  const overdue = tasks.filter(t => getUrgency(t) === 'overdue').length;
  const soon    = tasks.filter(t => getUrgency(t) === 'soon').length;
  const inprog  = tasks.filter(t => t.status === 'inprogress').length;
  const todo    = tasks.filter(t => t.status === 'todo').length;

  document.getElementById('statCards').innerHTML = `
    <div class="stat-card">
      <div class="stat-card-val">${total}</div>
      <div class="stat-card-lbl">Всего задач</div>
    </div>
    <div class="stat-card">
      <div class="stat-card-val" style="color:var(--green)">${done}</div>
      <div class="stat-card-lbl">Выполнено</div>
    </div>
    <div class="stat-card">
      <div class="stat-card-val" style="color:var(--red)">${overdue}</div>
      <div class="stat-card-lbl">Просрочено</div>
    </div>
    <div class="stat-card">
      <div class="stat-card-val" style="color:var(--yellow)">${soon}</div>
      <div class="stat-card-lbl">Скоро истекает</div>
    </div>
  `;

  if (!total) {
    document.getElementById('analyticsGrid').innerHTML =
      `<div class="analytics-card wide"><p class="no-data">Нет данных. Создайте первые задачи!</p></div>`;
    updateSidebar();
    return;
  }

  const prios      = ['high', 'medium', 'low'];
  const prioColors = ['#ef4444', '#f59e0b', '#10b981'];
  const prioVals   = prios.map(p => tasks.filter(t => t.priority === p).length);
  const maxPrio    = Math.max(...prioVals, 1);

  const allTags = getAllTags();
  const tagVals = allTags.map(tag => tasks.filter(t => t.tags.includes(tag)).length);
  const maxTag  = Math.max(...tagVals, 1);

  const tagCompHtml = allTags.length
    ? allTags.slice(0, 8).map((tag, i) => {
        const cnt = tagVals[i];
        const d   = tasks.filter(t => t.tags.includes(tag) && t.status === 'done').length;
        const pct = cnt ? Math.round(d / cnt * 100) : 0;
        return `
          <div class="progress-row">
            <div class="progress-top">
              <span>${esc(tag)}</span>
              <span style="color:var(--text-2)">${d}/${cnt} (${pct}%)</span>
            </div>
            <div class="progress-bar-bg">
              <div class="progress-bar" style="width:${pct}%;background:var(--accent)"></div>
            </div>
          </div>`;
      }).join('')
    : '<div class="no-data">Теги не добавлены</div>';

  const donutItems = [
    { val: todo,   color: '#64748b' },
    { val: inprog, color: '#f59e0b' },
    { val: done,   color: '#10b981' },
  ];
  const donutSvg    = buildDonutSegments(donutItems, 35, 50, 50);
  const completePct = Math.round(done / total * 100);

  const tagsHtml = allTags.length
    ? allTags.slice(0, 12).map((tag, i) => {
        const cnt = tagVals[i];
        const pct = Math.round(cnt / total * 100);
        return `
          <div class="tag-stat-row">
            <span class="badge b-tag" style="cursor:default">${esc(tag)}</span>
            <div class="hbar-track" style="flex:1;max-width:120px">
              <div class="hbar-fill" style="width:${pct}%;background:var(--accent)"></div>
            </div>
            <span style="color:var(--text-2);font-size:.78rem">${cnt}</span>
          </div>`;
      }).join('')
    : '<div class="no-data">Теги не добавлены</div>';

  const withCl  = tasks.filter(t => t.checklist.length > 0);
  const allClItems = withCl.flatMap(t => t.checklist);
  const clDone     = allClItems.filter(c => c.done).length;
  const clTotal    = allClItems.length;
  const clPct      = clTotal ? Math.round(clDone / clTotal * 100) : 0;

  const prioBarsHtml = buildHBarChart(
    prios.map((p, i) => ({ label: PRIO_NAMES[p], val: prioVals[i], color: prioColors[i] })),
    maxPrio
  );

  const tagBarsHtml = allTags.length
    ? buildHBarChart(
        allTags.slice(0, 8).map((tag, i) => ({
          label: tag,
          val: tagVals[i],
          color: 'var(--accent)',
        })),
        maxTag
      )
    : '<div class="no-data">Теги не добавлены</div>';

  document.getElementById('analyticsGrid').innerHTML = `

    <div class="analytics-card">
      <div class="analytics-title">Задачи по приоритету</div>
      ${prioBarsHtml}
    </div>

    <div class="analytics-card">
      <div class="analytics-title">Задачи по тегам</div>
      ${tagBarsHtml}
    </div>

    <div class="analytics-card">
      <div class="analytics-title">Выполнение по тегам</div>
      ${tagCompHtml}
    </div>

    <div class="analytics-card">
      <div class="analytics-title">Распределение по статусам</div>
      <div class="donut-wrap">
        <svg viewBox="0 0 100 100" width="130" height="130" style="flex-shrink:0">
          ${donutSvg}
          <circle cx="50" cy="50" r="28" fill="var(--surface)"/>
          <text x="50" y="46" text-anchor="middle" fill="var(--text)"
            font-size="13" font-weight="700" font-family="Inter,sans-serif">${completePct}%</text>
          <text x="50" y="58" text-anchor="middle" fill="#64748b"
            font-size="7" font-family="Inter,sans-serif">выполнено</text>
        </svg>
        <div class="donut-legend">
          ${[['К выполнению','#64748b',todo],['В процессе','#f59e0b',inprog],['Готово','#10b981',done]]
            .map(([lbl,col,n]) => `
              <div class="legend-item">
                <div class="legend-dot" style="background:${col}"></div>
                <span style="color:var(--text-2)">${lbl}</span>
                <span class="legend-count">${n}</span>
              </div>`).join('')}
        </div>
      </div>
    </div>

    <div class="analytics-card">
      <div class="analytics-title">Теги (${allTags.length})</div>
      <div style="display:flex;flex-direction:column;gap:7px">${tagsHtml}</div>
    </div>

    <div class="analytics-card">
      <div class="analytics-title">Чеклисты</div>
      <div style="display:flex;flex-direction:column;gap:9px">
        <div class="stat-row"><span class="stat-lbl">Задач с чеклистом</span><span class="stat-val">${withCl.length}</span></div>
        <div class="stat-row"><span class="stat-lbl">Всего пунктов</span><span class="stat-val">${clTotal}</span></div>
        <div class="stat-row"><span class="stat-lbl">Выполнено пунктов</span><span class="stat-val c-green">${clDone}</span></div>
        <div style="margin-top:4px">
          <div class="progress-top" style="font-size:.75rem;margin-bottom:4px">
            <span style="color:var(--text-2)">Общий прогресс</span><span>${clPct}%</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar" style="width:${clPct}%;background:var(--accent)"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="analytics-card wide">
      <div class="analytics-title">Сводная статистика</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px">
        ${[
          ['% выполнения',          `${completePct}%`,  ''],
          ['Активных задач',        total - done,        ''],
          ['Просрочено',            overdue,             overdue > 0 ? 'c-red' : ''],
          ['В процессе',            inprog,              'c-yellow'],
          ['Уникальных тегов',      allTags.length,      ''],
          ['Закреплённых задач',    tasks.filter(t=>t.pinned).length, ''],
          ['Задач с описанием',     tasks.filter(t=>t.description).length, ''],
          ['Задач с чеклистом',     withCl.length,       ''],
        ].map(([lbl, val, cls]) => `
          <div class="mini-stat">
            <div class="mini-stat-val ${cls}">${val}</div>
            <div class="mini-stat-lbl">${lbl}</div>
          </div>`).join('')}
      </div>
    </div>
  `;

  updateSidebar();
}
