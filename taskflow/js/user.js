/* ══════════════════════════════════════════════
   USER — часы, приветствие и профиль
   ══════════════════════════════════════════════ */

function updateClock() {
  const now = new Date(), h = now.getHours();
  document.getElementById('clock').textContent = `${pad(h)}:${pad(now.getMinutes())}`;
  const greeting = h < 6  ? 'Доброй ночи'
                 : h < 12 ? 'Доброе утро'
                 : h < 18 ? 'Добрый день'
                 :           'Добрый вечер';
  const name = state.user ? `, ${state.user.name.first}` : '';
  document.getElementById('greeting').textContent = greeting + name;
}

async function fetchUser() {
  const card = document.getElementById('userCard');
  card.innerHTML = `
    <div class="skeleton" style="width:40px;height:40px;border-radius:50%;flex-shrink:0"></div>
    <div style="flex:1;display:flex;flex-direction:column;gap:7px">
      <div class="skeleton" style="height:10px;width:80%"></div>
      <div class="skeleton" style="height:8px;width:55%"></div>
    </div>`;
  try {
    const res  = await fetch('https://randomuser.me/api/');
    if (!res.ok) throw 0;
    const data = await res.json();
    const u    = data.results[0];
    state.user = u;
    card.innerHTML = `
      <img class="user-avatar" src="${u.picture.medium}" alt=""/>
      <div>
        <div class="user-name">${u.name.first} ${u.name.last}</div>
        <div class="user-sub">Мой планировщик</div>
      </div>`;
    updateClock();
  } catch {
    card.innerHTML = `
      <div style="width:40px;height:40px;border-radius:50%;background:var(--surface-2);
        border:1px solid var(--border);display:flex;align-items:center;justify-content:center;
        font-size:1.2rem;flex-shrink:0">?</div>
      <div>
        <div class="user-name">Гость</div>
        <div class="user-sub" style="color:var(--red)">API недоступен</div>
      </div>`;
  }
}
