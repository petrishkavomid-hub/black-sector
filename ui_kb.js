export function initCustomKeyboard(onSubmit) {
  const kbEl = document.getElementById('custom-kb');
  const disp = document.getElementById('chat-input-display');
  let text = '', lang = 'ru', chatMode = 'local';
  const rowsRU = [
    ['й','ц','у','к','е','н','г','ш','щ','з','х'],
    ['ф','ы','в','а','п','р','о','л','д','ж','э'],
    ['я','ч','с','м','и','т','ь','б','ю','⌫']
  ];
  const rowsEN = [
    ['q','w','e','r','t','y','u','i','o','p','/'],
    ['a','s','d','f','g','h','j','k','l','0','1'],
    ['z','x','c','v','b','n','m','2','5','⌫']
  ];
  function updateDisp() { disp.textContent = text || 'Введите сообщение...'; }
  function render() {
    kbEl.innerHTML = '';
    const rows = lang === 'ru' ? rowsRU : rowsEN;
    rows.forEach(r => {
      const rowDiv = document.createElement('div'); rowDiv.className = 'kb-row';
      r.forEach(ch => {
        const b = document.createElement('button'); b.className = 'kb-key'; b.textContent = ch;
        b.onclick = () => {
          if (ch === '⌫') text = text.slice(0, -1);
          else if (text.length < 70) text += ch;
          updateDisp();
        };
        rowDiv.appendChild(b);
      });
      kbEl.appendChild(rowDiv);
    });
    const bot = document.createElement('div'); bot.className = 'kb-row';
    const bLang = document.createElement('button'); bLang.className = 'kb-key wide'; bLang.textContent = lang === 'ru' ? 'EN / 123' : 'RU';
    bLang.onclick = () => { lang = lang === 'ru' ? 'en' : 'ru'; render(); };
    const bSlash = document.createElement('button'); bSlash.className = 'kb-key wide'; bSlash.textContent = '/команда';
    bSlash.onclick = () => { lang = 'en'; text = '/'; updateDisp(); render(); };
    const bSpace = document.createElement('button'); bSpace.className = 'kb-key space'; bSpace.textContent = 'ПРОБЕЛ';
    bSpace.onclick = () => { if (text.length < 70) text += ' '; updateDisp(); };
    bot.append(bLang, bSlash, bSpace); kbEl.appendChild(bot);
  }
  document.getElementById('cmode-local').onclick = e => {
    chatMode = 'local'; e.target.classList.add('active');
    document.getElementById('cmode-global').classList.remove('active');
  };
  document.getElementById('cmode-global').onclick = e => {
    chatMode = 'global'; e.target.classList.add('active');
    document.getElementById('cmode-local').classList.remove('active');
  };
  document.getElementById('chat-send').onclick = () => {
    if (!text.trim()) return;
    onSubmit(text.trim(), chatMode);
    text = ''; updateDisp();
    document.getElementById('chat-drawer').style.display = 'none';
  };
  document.getElementById('chat-close').onclick = () => {
    document.getElementById('chat-drawer').style.display = 'none';
  };
  render();
}
export function renderShopModal(user, onBuy) {
  const list = document.getElementById('shop-list'); list.innerHTML = '';
  const items = [
    { id: 'skin_0', name: 'Скин: Новичок', cost: 0, cur: 'cash' },
    { id: 'skin_1', name: 'Скин: Экзо-Техник', cost: 800, cur: 'cash' },
    { id: 'skin_2', name: 'Скин: Офицер Охраны', cost: 2000, cur: 'cash' },
    { id: 'skin_3', name: 'Скин: Кибер-Агент (Элитный)', cost: 50, cur: 'blc' },
    { id: 'acc_katana', name: 'Аксессуар: Золотая Катана за спину', cost: 1500, cur: 'cash' },
    { id: 'acc_wings', name: 'Аксессуар: Красные Энерго-Крылья', cost: 100, cur: 'blc' }
  ];
  items.forEach(it => {
    const row = document.createElement('div'); row.className = 'shop-item';
    const owned = user.owned.includes(it.id);
    const label = it.cur === 'blc' ? `${it.cost} BLC` : `${it.cost} ₵`;
    row.innerHTML = `<span><b>${it.name}</b><br><small style="color:#888">${owned ? 'Куплено' : label}</small></span>`;
    const btn = document.createElement('button');
    btn.className = owned ? 'btn-dark' : 'btn-red';
    btn.textContent = owned ? 'НАДЕТЬ' : 'КУПИТЬ';
    btn.onclick = () => onBuy(it);
    row.appendChild(btn); list.appendChild(row);
  });
}
export function renderAdminModal(onCmd) {
  const body = document.getElementById('admin-panel-body');
  body.innerHTML = `
    <div class="adm-inputs">
      <input id="adm-target" placeholder="Ник игрока..." />
      <input id="adm-val" placeholder="Сумма / Сек..." />
    </div>
    <div style="font-size:11px;color:#888;margin-bottom:4px;">БЫСТРЫЕ КОМАНДЫ РАЗРАБОТЧИКА:</div>
  `;
  const cmds = [
    { name: 'Выдать обычные деньги (₵)', cmd: 'givemoney' },
    { name: 'Выдать донат-валюту (BLC)', cmd: 'givedonate' },
    { name: 'Вкл / Выкл АГМ (Полет + Неуязвимость)', cmd: 'agm' },
    { name: 'Телепорт к игроку (/tp)', cmd: 'tp' },
    { name: 'Посадить в Изолятор (/jail)', cmd: 'jail' },
    { name: 'Назначить Модератором (/setmoder)', cmd: 'setmoder' },
    { name: 'Событие: ЗОЛОТОЙ ЧАС (x2 доход)', cmd: 'event_gold' },
    { name: 'Событие: BLACKOUT (Тревога в секторе)', cmd: 'event_blackout' }
  ];
  cmds.forEach(c => {
    const row = document.createElement('div'); row.className = 'adm-row';
    row.innerHTML = `<span>${c.name}</span>`;
    const btn = document.createElement('button'); btn.className = 'btn-red'; btn.textContent = 'ВЫПОЛНИТЬ';
    btn.onclick = () => {
      const t = document.getElementById('adm-target').value.trim();
      const v = document.getElementById('adm-val').value.trim();
      onCmd(c.cmd, t, v);
    };
    row.appendChild(btn); body.appendChild(row);
  });
}
