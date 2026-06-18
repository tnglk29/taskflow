/* ==========================================
   TAGS — registry, modal selector, filter
   ========================================== */

function renderTagSelector() {
  const wrap = document.getElementById('tagInputWrap');
  const tags = getAllTags();

  if (!tags.length) {
    wrap.innerHTML = '<div class="tag-select-empty">Сначала создайте теги в боковом меню</div>';
    return;
  }

  state._tags = state._tags.filter(t => tags.includes(t));

  wrap.innerHTML = tags.map(tag => {
    const selected = state._tags.includes(tag);
    return `
      <button type="button"
        class="tag-select-btn ${selected ? 'selected' : ''}"
        onclick='toggleTaskTag(${jsStr(tag)})'>${esc(tag)}</button>`;
  }).join('');
}

function toggleTaskTag(tag) {
  const idx = state._tags.indexOf(tag);
  if (idx >= 0) state._tags.splice(idx, 1);
  else state._tags.push(tag);
  renderTagSelector();
}

function renderSidebarTags() {
  const wrap = document.getElementById('tagRegistry');
  if (!wrap) return;

  const tags = getAllTags();
  if (!tags.length) {
    wrap.innerHTML = '<div class="tag-registry-empty">Тегов пока нет</div>';
    return;
  }

  wrap.innerHTML = tags.map(tag => {
    const count = state.tasks.filter(t => t.tags.includes(tag)).length;
    return `
      <div class="tag-registry-item">
        <span class="tag-registry-name">${esc(tag)}</span>
        <span class="tag-registry-count">${count}</span>
        <button type="button" class="tag-registry-del" onclick='deleteRegistryTag(${jsStr(tag)})' title="Удалить тег">×</button>
      </div>`;
  }).join('');
}

function deleteRegistryTag(tag) {
  if (!confirm(`Удалить тег «${tag}»? Он будет убран из всех задач.`)) return;
  removeRegistryTag(tag);

  if (state.editingId !== null || document.getElementById('modalBackdrop').classList.contains('open')) {
    renderTagSelector();
  }

  renderSidebarTags();
  syncTagFilterBtn();
  buildTagDropdown();
  renderView();
}

function handleAddRegistryTag() {
  const input = document.getElementById('newTagInput');
  const val = input.value.trim();
  if (!val) return;
  if (addRegistryTag(val)) {
    input.value = '';
    renderSidebarTags();
    if (document.getElementById('modalBackdrop').classList.contains('open')) {
      renderTagSelector();
    }
    buildTagDropdown();
  } else {
    input.classList.add('invalid');
    setTimeout(() => input.classList.remove('invalid'), 600);
  }
}

function buildTagDropdown() {
  const tags = getAllTags();
  const dd = document.getElementById('tagFilterDropdown');
  if (!tags.length) {
    dd.innerHTML = '<div class="tag-filter-empty">Сначала создайте теги в меню</div>';
    return;
  }
  dd.innerHTML = tags.map(tag => `
    <label class="tag-filter-item">
      <input type="checkbox" value="${esc(tag)}"
        ${state.filter.tags.includes(tag) ? 'checked' : ''}
        onchange="onTagFilterChange(this)"/>
      ${esc(tag)}
    </label>`).join('');
}

function onTagFilterChange(cb) {
  const tag = cb.value;
  if (cb.checked) {
    if (!state.filter.tags.includes(tag)) state.filter.tags.push(tag);
  } else {
    state.filter.tags = state.filter.tags.filter(t => t !== tag);
  }
  syncTagFilterBtn();
  renderView();
}

function syncTagFilterBtn() {
  const btn = document.getElementById('tagFilterBtn');
  const n = state.filter.tags.length;
  btn.textContent = n ? `${pluralTags(n)} ▾` : 'Все теги ▾';
  btn.classList.toggle('has-filter', n > 0);
}

function initTagFilter() {
  document.getElementById('tagFilterBtn').addEventListener('click', e => {
    e.stopPropagation();
    buildTagDropdown();
    document.getElementById('tagFilterDropdown').classList.toggle('open');
  });
  document.addEventListener('click', () =>
    document.getElementById('tagFilterDropdown').classList.remove('open')
  );
  document.getElementById('tagFilterDropdown')
    .addEventListener('click', e => e.stopPropagation());

  document.getElementById('addTagBtn').addEventListener('click', handleAddRegistryTag);
  document.getElementById('newTagInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); handleAddRegistryTag(); }
  });
}