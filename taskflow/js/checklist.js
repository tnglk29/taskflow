/* ══════════════════════════════════════════════
   CHECKLIST — управление чеклистом в модалке
   ══════════════════════════════════════════════ */

function renderChecklistItems() {
  const container = document.getElementById('checklistItems');

  if (!state._checklist.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = state._checklist.map((item, i) => `
    <div class="checklist-item">
      <input type="checkbox" ${item.done ? 'checked' : ''}
        onchange="toggleClItem(${i}, this.checked)"/>
      <input type="text"
        class="checklist-item-text ${item.done ? 'done-text' : ''}"
        value="${esc(item.text)}"
        oninput="updateClText(${i}, this.value)"
        placeholder="Пункт чеклиста..."
        onkeydown="clItemKeydown(event, ${i})"/>
      <button type="button" class="checklist-item-del"
        onclick="removeClItem(${i})" title="Удалить пункт">×</button>
    </div>`).join('');
}

/* Enter в пункте — добавить следующий */
function clItemKeydown(e, i) {
  if (e.key === 'Enter') {
    e.preventDefault();
    state._checklist.splice(i + 1, 0, { id: Date.now(), text: '', done: false });
    renderChecklistItems();
    /* Фокус на новый пункт */
    const inputs = document.querySelectorAll('.checklist-item-text');
    if (inputs[i + 1]) inputs[i + 1].focus();
  }
}

function addClItem() {
  state._checklist.push({ id: Date.now(), text: '', done: false });
  renderChecklistItems();
  const inputs = document.querySelectorAll('.checklist-item-text');
  if (inputs.length) inputs[inputs.length - 1].focus();
}

function removeClItem(i) {
  state._checklist.splice(i, 1);
  renderChecklistItems();
}

function toggleClItem(i, done) {
  state._checklist[i].done = done;
  renderChecklistItems();
}

function updateClText(i, text) {
  state._checklist[i].text = text;
}
