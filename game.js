import { initCustomKeyboard } from './ui_kb.js';
const APP_VER = '1.0.0', DEV_NICKS = ['derek stealth', 'derek_stealth'], DEV_PASS = 'stealth777';
let user = { nick: '', pass: '', cash: 1000, blc: 0, rep: 10, imp: 5, role: 'player', owned: [], org: 'Нет', jail: 0 };
let authMode = 'login', onlineCount = 509, activeTab = 'world', stockPrice = 120, eventMult = 1;
const ASSETS = [
  { id: 'apt_1', cat: 'КВАРТИРЫ', name: 'Апартаменты Сектора 02', desc: 'Личное пространство и престиж (+5 REP)', cost: 2500, cur: 'cash' },
  { id: 'car_1', cat: 'ТРАНСПОРТ', name: 'Гиперкар Phantom GT', desc: 'Коллекция и статус в гараже (+15 IMP)', cost: 8500, cur: 'cash' },
  { id: 'off_1', cat: 'ОФИСЫ', name: 'Штаб-офис Синдиката', desc: 'Для организаций и бизнеса (+30 IMP)', cost: 50, cur: 'blc' },
  { id: 'col_1', cat: 'КОЛЛЕКЦИИ', name: 'Золотой Кубок Основателя', desc: 'Редкий артефакт зала славы (+50 REP)', cost: 100, cur: 'blc' }
];
async function checkUpdates() {
  const txt = document.getElementById('loader-txt'), fill = document.getElementById('loader-fill');
  try {
    fill.style.width = '50%';
    const r = await fetch(`https://githubusercontent.com{Date.now()}`);
    if (r.ok) {
      const d = await r.json();
      if (d.version && d.version !== APP_VER) {
        fill.style.width = '100%'; txt.textContent = `Доступна версия v${d.version}`;
        document.getElementById('upd-ver').textContent = 'v' + d.version;
        document.getElementById('upd-notes').textContent = d.notes || '';
        document.getElementById('update-box').style.display = 'block';
        document.getElementById('btn-do-update').onclick = () => location.reload(true);
        document.getElementById('btn-skip-update').onclick = () => { document.getElementById('update-box').style.display = 'none'; document.getElementById('auth-box').style.display = 'block'; };
        return;
      }
    }
  } catch (e) {}
  fill.style.width = '100%'; txt.textContent = 'Система готова • v' + APP_VER;
  setTimeout(() => document.getElementById('auth-box').style.display = 'block', 350);
}
checkUpdates();
setInterval(() => {
  onlineCount = 509 + Math.floor(Math.random() * 7) - 3;
  const s1 = document.getElementById('splash-online'), s2 = document.getElementById('sector-meta');
  if (s1) s1.textContent = `ОНЛАЙН: ${onlineCount} • COMPLEX 01`;
  if (s2 && !document.getElementById('event-banner').textContent) s2.textContent = `В сети: ${onlineCount} игроков • Событие: отсутствует`;
}, 4000);
document.getElementById('tab-login').onclick = e => { authMode = 'login'; e.target.classList.add('active'); document.getElementById('tab-reg').classList.remove('active'); };
document.getElementById('tab-reg').onclick = e => { authMode = 'reg'; e.target.classList.add('active'); document.getElementById('tab-login').classList.remove('active'); };
document.getElementById('btn-auth-submit').onclick = () => {
  const nick = document.getElementById('auth-nick').value.trim(), pass = document.getElementById('auth-pass').value.trim(), err = document.getElementById('auth-err');
  if (nick.length < 3 || pass.length < 3) { err.textContent = 'Минимум 3 символа'; return; }
  const db = JSON.parse(localStorage.getItem('bs_db') || '{}');
  if (DEV_NICKS.includes(nick.toLowerCase())) {
    if (pass !== DEV_PASS) { err.textContent = 'Неверный мастер-пароль Основателя'; return; }
    user = db['Derek Stealth'] || { nick: 'Derek Stealth', pass, cash: 999999, blc: 99999, rep: 9999, imp: 9999, role: 'dev', owned: ['apt_1','car_1','off_1','col_1'], org: 'BLACK SECTOR DEV', jail: 0 };
    user.role = 'dev';
  } else if (authMode === 'reg') {
    if (db[nick]) { err.textContent = 'Ник занят'; return; }
    user = { nick, pass, cash: 1000, blc: 0, rep: 10, imp: 5, role: 'player', owned: [], org: 'Нет', jail: 0 };
  } else {
    if (!db[nick] || db[nick].pass !== pass) { err.textContent = 'Неверный логин или пароль'; return; }
    user = db[nick];
  }
  save(); startApp();
};
function save() { const db = JSON.parse(localStorage.getItem('bs_db') || '{}'); db[user.nick] = user; localStorage.setItem('bs_db', JSON.stringify(db)); }
function startApp() {
  document.getElementById('splash').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  const rb = document.getElementById('tb-role');
  rb.textContent = user.role === 'dev' ? '👑 ОСНОВАТЕЛЬ' : user.role === 'moder' ? '🛡 МОДЕРАТОР' : 'РЕЗИДЕНТ';
  if (user.role === 'dev') rb.classList.add('dev');
  document.getElementById('tb-nick').textContent = `${user.nick} • COMPLEX 01`;
  if (user.role === 'dev' || user.role === 'moder') document.getElementById('btn-nav-admin').style.display = 'inline-block';
  refreshHUD(); renderTab('world');
  pushChat('СИСТЕМА', `Добро пожаловать в Black Sector, ${user.nick}.`, true, true);
}
function refreshHUD() {
  document.getElementById('val-cash').textContent = user.cash;
  document.getElementById('val-blc').textContent = user.blc;
  document.getElementById('val-rep').textContent = user.rep;
}
document.querySelectorAll('.nav-tile').forEach(b => b.onclick = () => {
  document.querySelectorAll('.nav-tile').forEach(x => x.classList.remove('active'));
  b.classList.add('active'); activeTab = b.dataset.tab; renderTab(activeTab);
});
function renderTab(tab) {
  const box = document.getElementById('tab-content');
  const tag = document.getElementById('sector-tag'), title = document.getElementById('sector-title');
  if (tab === 'world') {
    tag.textContent = 'ЦЕНТРАЛЬНЫЙ ХОЛЛ'; title.textContent = 'Добро пожаловать в комплекс.';
    box.innerHTML = `<div class="sec-head">СЕКТОРЫ КОМПЛЕКСА</div>
      <div class="item-card gold-border"><div class="item-info"><b>Рабочий Цех Роботов</b><small>Сборка энергоблоков • Доход: +${180 * eventMult} ₵</small></div><button class="btn-gold" id="act-work">РАБОТАТЬ</button></div>
      <div class="item-card"><div class="item-info"><b>Резиденция Основателя</b><small>Закрытый уровень • Доступ: Derek Stealth</small></div><button class="btn-dark" id="act-res">ВОЙТИ</button></div>
      <div class="item-card"><div class="item-info"><b>Изолятор (Деморган)</b><small>Сектор содержания нарушителей правил</small></div><button class="btn-dark" id="act-jail">ОСМОТР</button></div>`;
    document.getElementById('act-work').onclick = () => { user.cash += 180 * eventMult; user.rep += 2; save(); refreshHUD(); pushChat('ЦЕХ', `Энергоблок собран (+${180 * eventMult} ₵).`); };
    document.getElementById('act-res').onclick = () => { if (user.role !== 'dev') return pushChat('ОХРАНА', 'Доступ в Резиденцию закрыт!'); title.textContent = 'Резиденция Основателя Derek Stealth'; tag.textContent = 'VIP СЕКТОР 00'; };
    document.getElementById('act-jail').onclick = () => { title.textContent = 'Изолятор Комплекса • Активных нарушителей: 0'; tag.textContent = 'БЛОК ОХРАНЫ'; };
  } else if (tab === 'assets') {
    tag.textContent = 'ЭЛИТНОЕ ИМУЩЕСТВО'; title.textContent = 'Личное пространство и статус.';
    box.innerHTML = `<div class="sec-head">ЧТО МОЖНО КУПИТЬ</div><div class="grid-2" id="assets-grid"></div>`;
    const g = document.getElementById('assets-grid');
    ASSETS.forEach(a => {
      const has = user.owned.includes(a.id), price = a.cur === 'blc' ? `${a.cost} BLC` : `${a.cost} ₵`;
      const d = document.createElement('div'); d.className = 'asset-box';
      d.innerHTML = `<div class="asset-visual">${a.cat}</div><div class="item-info"><b>${a.name}</b><small>${a.desc}</small></div>`;
      const btn = document.createElement('button'); btn.className = has ? 'btn-dark' : 'btn-gold'; btn.textContent = has ? 'В СОБСТВЕННОСТИ' : `КУПИТЬ • ${price}`;
      btn.onclick = () => {
        if (has) return;
        if (a.cur === 'blc' && user.blc < a.cost) return alert('Недостаточно BLC');
        if (a.cur === 'cash' && user.cash < a.cost) return alert('Недостаточно ₵');
        if (a.cur === 'blc') user.blc -= a.cost; else user.cash -= a.cost;
        user.owned.push(a.id); user.rep += 15; user.imp += 10; save(); refreshHUD(); renderTab('assets');
      };
      d.appendChild(btn); g.appendChild(d);
    });
  } else if (tab === 'orgs') {
    tag.textContent = 'СИСТЕМА ОРГАНИЗАЦИЙ'; title.textContent = `Синдикат: ${user.org}`;
    box.innerHTML = `<div class="sec-head">УПРАВЛЕНИЕ ОРГАНИЗАЦИЕЙ</div>
      <div class="grid-2">
        <div class="asset-box"><div class="item-info"><b>СОСТАВ (ROSTER)</b><small>Участники и ранги</small></div></div>
        <div class="asset-box"><div class="item-info"><b>СОБЫТИЯ (EVENTS)</b><small>Рейды и сборы</small></div></div>
        <div class="asset-box"><div class="item-info"><b>БЮДЖЕТ (ECONOMY)</b><small>Общак: ${user.cash} ₵</small></div></div>
        <div class="asset-box"><div class="item-info"><b>АЛЬЯНСЫ (ALLIANCES)</b><small>Дипломатия кланов</small></div></div>
      </div>
      <button class="btn-gold" id="btn-new-org" style="margin-top:6px;">СОЗДАТЬ ОРГАНИЗАЦИЮ (5000 ₵)</button>`;
    document.getElementById('btn-new-org').onclick = () => {
      if (user.cash < 5000) return alert('Нужно 5000 ₵');
      const n = prompt('Название организации:'); if (!n) return;
      user.cash -= 5000; user.org = n; save(); refreshHUD(); renderTab('orgs');
    };
  }
  else if (tab === 'market') {
    tag.textContent = 'БИРЖА АКТИВОВ'; title.textContent = `Курс Энерго-акций: ${stockPrice} ₵`;
    box.innerHTML = `<div class="sec-head">ТОРГОВЛЯ РЕСУРСАМИ</div>
      <div class="item-card gold-border"><div class="item-info"><b>Пакет Энергии (1 шт.)</b><small>Текущая рыночная цена: ${stockPrice} ₵</small></div><button class="btn-gold" id="buy-st">КУПИТЬ</button></div>
      <div class="item-card"><div class="item-info"><b>Обменять BLC на Кредиты</b><small>10 BLC = 2500 ₵</small></div><button class="btn-dark" id="ex-blc">ОБМЕН</button></div>`;
    document.getElementById('buy-st').onclick = () => { if (user.cash < stockPrice) return alert('Мало ₵'); user.cash -= stockPrice; stockPrice += Math.floor(Math.random() * 25) - 8; save(); refreshHUD(); renderTab('market'); };
    document.getElementById('ex-blc').onclick = () => { if (user.blc < 10) return alert('Мало BLC'); user.blc -= 10; user.cash += 2500; save(); refreshHUD(); };
  } else if (tab === 'contracts') {
    tag.textContent = 'КОНТРАКТЫ СИНДИКАТА'; title.textContent = 'Выполняй заказы за репутацию.';
    box.innerHTML = `<div class="sec-head">ДОСТУПНЫЕ КОНТРАКТЫ</div>
      <div class="item-card gold-border"><div class="item-info"><b>Доставка секретного модуля</b><small>Награда: +${450 * eventMult} ₵ и +10 REP</small></div><button class="btn-gold" id="c-1">ВЫПОЛНИТЬ</button></div>
      <div class="item-card"><div class="item-info"><b>Охрана периметра Сектора 01</b><small>Награда: +${800 * eventMult} ₵ и +20 IMP</small></div><button class="btn-gold" id="c-2">ВЫПОЛНИТЬ</button></div>`;
    document.getElementById('c-1').onclick = () => { user.cash += 450 * eventMult; user.rep += 10; save(); refreshHUD(); pushChat('КОНТРАКТ', 'Секретный модуль доставлен!'); };
    document.getElementById('c-2').onclick = () => { user.cash += 800 * eventMult; user.imp += 20; save(); refreshHUD(); pushChat('КОНТРАКТ', 'Периметр защищен!'); };
  } else if (tab === 'profile') {
    tag.textContent = 'ЛИЧНОЕ ДЕЛО'; title.textContent = user.role === 'dev' ? '👑 THE FOUNDER • Создатель мира' : `Резидент: ${user.nick}`;
    box.innerHTML = `<div class="sec-head">СТАТУС И ПОКАЗАТЕЛИ</div>
      <div class="item-card gold-border"><div class="item-info"><b>${user.nick}</b><small>Влияние (IMP): ${user.imp} • Репутация (REP): ${user.rep}</small></div></div>
      <div class="item-card"><div class="item-info"><b>Организация</b><small>${user.org}</small></div></div>`;
  } else if (tab === 'admin' && (user.role === 'dev' || user.role === 'moder')) {
    tag.textContent = 'ПАНЕЛЬ УПРАВЛЕНИЯ'; title.textContent = 'Конструктор событий и власть.';
    box.innerHTML = `<div class="sec-head" style="color:#fca5a5;">КОНСТРУКТОР СОБЫТИЙ ОСНОВАТЕЛЯ</div>
      <input class="adm-field" id="ev-name" placeholder="Название (например: Ночь BLACK SECTOR)" />
      <input class="adm-field" id="ev-msg" placeholder="Сообщение от Основателя..." />
      <div class="btn-row"><button class="btn-gold" id="run-ev">ЗАПУСТИТЬ (x2 ДОХОД)</button><button class="btn-dark" id="stop-ev">СБРОС</button></div>
      <div class="sec-head" style="color:#fca5a5;margin-top:6px;">ВЫДАЧА ВАЛЮТЫ И НАКАЗАНИЯ</div>
      <input class="adm-field" id="adm-nick" placeholder="Ник игрока (или пусто для себя)" />
      <div class="btn-row">
        <button class="btn-gold" id="adm-cash">+5000 ₵</button>
        <button class="btn-red" id="adm-blc">+100 BLC</button>
        <button class="btn-red" id="adm-jail">ИЗОЛЯТОР 30с</button>
      </div>`;
    document.getElementById('run-ev').onclick = () => {
      const n = document.getElementById('ev-name').value.trim() || 'НОЧЬ BLACK SECTOR';
      const m = document.getElementById('ev-msg').value.trim() || 'Основатель активировал бонус x2 на все контракты!';
      eventMult = 2; const b = document.getElementById('event-banner'); b.style.display = 'block'; b.textContent = `👑 ${n}: ${m}`;
      document.getElementById('sector-meta').textContent = `В сети: ${onlineCount} игроков • Событие: ${n}`;
      pushChat(user.nick, `${n} — ${m}`, true, true);
    };
    document.getElementById('stop-ev').onclick = () => { eventMult = 1; document.getElementById('event-banner').style.display = 'none'; };
    document.getElementById('adm-cash').onclick = () => { user.cash += 5000; save(); refreshHUD(); pushChat('ADMIN', `Выдано +5000 ₵`, true, true); };
    document.getElementById('adm-blc').onclick = () => { user.blc += 100; save(); refreshHUD(); pushChat('ADMIN', `Выдано +100 BLC`, true, true); };
    document.getElementById('adm-jail').onclick = () => { const t = document.getElementById('adm-nick').value.trim() || 'Нарушитель'; pushChat('ADMIN', `Игрок ${t} отправлен в Изолятор на 30 сек.`, true, true); };
  }
}
document.getElementById('btn-nav-admin').onclick = () => renderTab('admin');
document.getElementById('btn-nav-chat').onclick = () => document.getElementById('chat-drawer').style.display = 'flex';
function pushChat(author, text, isGlobal = false, isDev = false) {
  const box = document.getElementById('chat-messages'), el = document.createElement('div');
  el.className = 'c-msg' + (isDev ? ' dev' : isGlobal ? ' global' : '');
  el.textContent = `${isGlobal ? '[ОБЩИЙ] ' : ''}${author}: ${text}`;
  box.appendChild(el); box.scrollTop = box.scrollHeight;
}
initCustomKeyboard((txt, mode) => {
  if (txt.startsWith('/g ')) pushChat(user.nick, txt.slice(3), true, user.role === 'dev');
  else pushChat(user.nick, txt, mode === 'global', user.role === 'dev');
});

