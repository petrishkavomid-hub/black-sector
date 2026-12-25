import * as THREE from 'three';
import { buildComplex, createCharacterMesh } from './world.js';
import { initCustomKeyboard, renderShopModal, renderAdminModal } from './ui_kb.js';
const APP_VER = '1.0.0';
const DEV_NICK = 'Derek Stealth';
const DEV_PASS = 'stealth777';
let user = { nick: '', pass: '', cash: 500, blc: 0, rep: 0, skin: 0, acc: 'none', owned: ['skin_0'], role: 'player', agm: false, jail: 0, apts: [] };
let authMode = 'login', selectedSkin = 0, sens = 1.0, activeZone = null, goldHour = false;
// Автообновление как в Play Market (сверка version.json на GitHub)
async function checkUpdates(manual = false) {
  const txt = document.getElementById('loader-txt'), fill = document.getElementById('loader-fill');
  try {
    fill.style.width = '45%';
    const res = await fetch(`https://githubusercontent.com{Date.now()}`);
    if (res.ok) {
      const data = await res.json();
      if (data.version && data.version !== APP_VER) {
        fill.style.width = '100%'; txt.textContent = `Найдено обновление v${data.version}`;
        document.getElementById('upd-ver').textContent = 'v' + data.version;
        document.getElementById('upd-notes').textContent = data.notes || 'Новые улучшения Комплекса.';
        document.getElementById('update-box').style.display = 'block';
        document.getElementById('btn-do-update').onclick = () => location.reload(true);
        document.getElementById('btn-skip-update').onclick = () => { document.getElementById('update-box').style.display = 'none'; showAuth(); };
        return;
      }
    }
  } catch (e) {}
  fill.style.width = '100%'; txt.textContent = manual ? 'У вас установлена последняя версия!' : 'Система готова • v' + APP_VER;
  if (!manual) setTimeout(showAuth, 450);
}
function showAuth() { document.getElementById('auth-box').style.display = 'block'; }
checkUpdates(false);
// Вход и регистрация по нику и паролю
document.getElementById('tab-login').onclick = e => { authMode = 'login'; e.target.classList.add('active'); document.getElementById('tab-reg').classList.remove('active'); document.getElementById('skin-select-row').style.display = 'none'; };
document.getElementById('tab-reg').onclick = e => { authMode = 'reg'; e.target.classList.add('active'); document.getElementById('tab-login').classList.remove('active'); document.getElementById('skin-select-row').style.display = 'grid'; };
document.getElementById('skin-select-row').style.display = 'none';
document.querySelectorAll('.skin-btn').forEach(b => b.onclick = () => { document.querySelectorAll('.skin-btn').forEach(x => x.classList.remove('active')); b.classList.add('active'); selectedSkin = parseInt(b.dataset.skin); });
document.getElementById('btn-auth-submit').onclick = () => {
  const nick = document.getElementById('auth-nick').value.trim();
  const pass = document.getElementById('auth-pass').value.trim();
  const err = document.getElementById('auth-err');
  if (nick.length < 3 || pass.length < 3) { err.textContent = 'Минимум 3 символа для ника и пароля'; return; }
  const db = JSON.parse(localStorage.getItem('bs_accounts') || '{}');
  if (nick.toLowerCase() === DEV_NICK.toLowerCase()) {
    if (pass !== DEV_PASS) { err.textContent = 'Неверный мастер-пароль Разработчика!'; return; }
    user = db[nick] || { nick: DEV_NICK, pass, cash: 999999, blc: 99999, rep: 9999, skin: 3, acc: 'wings', owned: ['skin_0','skin_1','skin_2','skin_3','acc_katana','acc_wings'], role: 'dev', agm: false, jail: 0, apts: ['apt_0','apt_1','apt_2','apt_3'] };
    user.role = 'dev';
  } else if (authMode === 'reg') {
    if (db[nick]) { err.textContent = 'Этот ник уже занят!'; return; }
    user = { nick, pass, cash: 500, blc: 0, rep: 0, skin: selectedSkin, acc: 'none', owned: ['skin_' + selectedSkin], role: 'player', agm: false, jail: 0, apts: [] };
  } else {
    if (!db[nick] || db[nick].pass !== pass) { err.textContent = 'Неверный ник или пароль'; return; }
    user = db[nick];
  }
  saveUser(); enterWorld();
};
function saveUser() {
  const db = JSON.parse(localStorage.getItem('bs_accounts') || '{}');
  db[user.nick] = user; localStorage.setItem('bs_accounts', JSON.stringify(db));
}
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 250);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setSize(window.innerWidth, window.innerHeight); renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
const { colliders, zones, robots, sun } = buildComplex(scene);
let myChar = null, running = false, camYaw = 0, camPitch = 0.25, walkCycle = 0, baseOnline = 509;
const pos = new THREE.Vector3(0, 0, 8), vel = new THREE.Vector3();
// Показ счетчика онлайна на экране входа
const subEl = document.querySelector('.splash-sub');
if (subEl) subEl.innerHTML = `ONLINE COMPLEX • <span style="color:#dc2626;font-weight:800;">ОНЛАЙН: ${baseOnline}</span>`;
setInterval(() => {
  const jitter = Math.floor(Math.random() * 5) - 2;
  if (subEl) subEl.innerHTML = `ONLINE COMPLEX • <span style="color:#dc2626;font-weight:800;">ОНЛАЙН: ${baseOnline + jitter}</span>`;
}, 4000);
function rebuildMyChar() {
  if (myChar) scene.remove(myChar.root);
  myChar = createCharacterMesh(user.skin, user.acc, user.role === 'dev', user.nick);
  myChar.root.position.copy(pos); scene.add(myChar.root);
}
function enterWorld() {
  const sp = document.getElementById('splash');
  sp.style.transition = 'opacity 0.5s ease'; sp.style.opacity = '0';
  setTimeout(() => { sp.style.display = 'none'; document.getElementById('hud').style.display = 'block'; }, 480);
  if (user.role === 'dev') pos.set(0, 4.1, -38);
  rebuildMyChar(); updateHUD();
  addChatLine('СИСТЕМА', `Добро пожаловать в Black Sector, ${user.nick}! В секторе: ${baseOnline} игроков.`, true, true);
  if (user.role === 'dev') addChatLine('СИСТЕМА', 'Активированы права Разработчика (Мастер-доступ).', true, true);
  running = true;
}
function updateHUD() {
  const nEl = document.getElementById('hud-nick');
  nEl.textContent = user.role === 'dev' ? `[Разработчик] ${user.nick}` : user.role === 'moder' ? `[Модератор] ${user.nick}` : user.nick;
  nEl.classList.toggle('dev', user.role === 'dev');
  document.getElementById('val-cash').textContent = user.cash;
  document.getElementById('val-blc').textContent = user.blc;
  document.getElementById('val-rep').textContent = user.rep;
  document.getElementById('btn-open-admin').style.display = (user.role === 'dev' || user.role === 'moder') ? 'inline-block' : 'none';
}
function addChatLine(author, msg, isGlobal = false, isDev = false) {
  const feed = document.getElementById('chat-feed'), line = document.createElement('div');
  line.className = 'chat-line' + (isDev ? ' dev' : isGlobal ? ' global' : '');
  line.textContent = `${isGlobal ? '[ОБЩИЙ] ' : ''}${author}: ${msg}`;
  feed.appendChild(line);
  while (feed.children.length > 5) feed.removeChild(feed.firstChild);
}
function showEvent(txt) {
  const ev = document.getElementById('global-event'); ev.textContent = txt; ev.style.display = 'block';
  setTimeout(() => ev.style.display = 'none', 7000);
}
initCustomKeyboard((text, mode) => {
  if (text.startsWith('/')) {
    const parts = text.slice(1).split(' '), cmd = parts[0].toLowerCase();
    if (cmd === 'g' && parts.length > 1) addChatLine(user.nick, parts.slice(1).join(' '), true, user.role === 'dev');
    else if (cmd === 'agm' && (user.role === 'dev' || user.role === 'moder')) { user.agm = !user.agm; addChatLine('ADMIN', `АГМ ${user.agm ? 'ВКЛЮЧЕН (Полет + Защита)' : 'ВЫКЛЮЧЕН'}`, false, true); }
    else if (cmd === 'givemoney' && user.role === 'dev') { const sum = parseInt(parts[2]) || 1000; user.cash += sum; saveUser(); updateHUD(); addChatLine('ADMIN', `Выдано ${sum} ₵ игроку ${parts[1] || user.nick}`, true, true); }
    else if (cmd === 'givedonate' && user.role === 'dev') { const sum = parseInt(parts[2]) || 50; user.blc += sum; saveUser(); updateHUD(); addChatLine('ADMIN', `Выдано ${sum} BLC игроку ${parts[1] || user.nick}`, true, true); }
    else if (cmd === 'jail' && (user.role === 'dev' || user.role === 'moder')) { user.jail = parseInt(parts[2]) || 30; pos.set(0, 0.3, 38); addChatLine('ADMIN', `${parts[1] || 'Нарушитель'} помещен в Изолятор на ${user.jail} сек.`, true, true); }
    else addChatLine('СИСТЕМА', 'Команда выполнена или недоступна.');
    return;
  }
  addChatLine(user.nick, text, mode === 'global', user.role === 'dev');
});
const overlay = document.getElementById('modal-overlay');
function openModal(id) {
  overlay.style.display = 'flex';
  ['modal-shop', 'modal-admin', 'modal-settings'].forEach(m => document.getElementById(m).style.display = m === id ? 'flex' : 'none');
}
document.querySelectorAll('.close-modal').forEach(b => b.onclick = () => overlay.style.display = 'none');
document.getElementById('btn-open-chat').onclick = () => document.getElementById('chat-drawer').style.display = 'block';
document.getElementById('btn-open-settings').onclick = () => openModal('modal-settings');
document.getElementById('btn-check-upd').onclick = () => checkUpdates(true);
document.getElementById('in-sens').oninput = e => { sens = parseFloat(e.target.value); document.getElementById('s-sens').textContent = sens.toFixed(1); };
document.getElementById('in-gfx').onchange = e => { const h = e.target.value === 'high'; renderer.shadowMap.enabled = h; sun.castShadow = h; };
document.getElementById('btn-open-shop').onclick = () => {
  renderShopModal(user, it => {
    if (!user.owned.includes(it.id)) {
      if (it.cur === 'blc' && user.blc < it.cost) return alert('Недостаточно BLC!');
      if (it.cur === 'cash' && user.cash < it.cost) return alert('Недостаточно ₵!');
      if (it.cur === 'blc') user.blc -= it.cost; else user.cash -= it.cost;
      user.owned.push(it.id);
    }
    if (it.id.startsWith('skin_')) user.skin = parseInt(it.id.split('_')[1]);
    if (it.id.startsWith('acc_')) user.acc = it.id.split('_')[1];
    saveUser(); updateHUD(); rebuildMyChar(); document.getElementById('btn-open-shop').click();
  });
  openModal('modal-shop');
};
document.getElementById('btn-open-admin').onclick = () => {
  renderAdminModal((cmd, target, val) => {
    if (cmd === 'givemoney') { const s = parseInt(val) || 5000; user.cash += s; addChatLine('ADMIN', `Разработчик выдал ${s} ₵ (${target || user.nick})`, true, true); }
    else if (cmd === 'givedonate') { const s = parseInt(val) || 100; user.blc += s; addChatLine('ADMIN', `Разработчик выдал ${s} BLC (${target || user.nick})`, true, true); }
    else if (cmd === 'agm') { user.agm = !user.agm; addChatLine('ADMIN', `Режим АГМ: ${user.agm ? 'АКТИВЕН' : 'ОТКЛЮЧЕН'}`, false, true); }
    else if (cmd === 'tp') { pos.set(0, 0, 2); addChatLine('ADMIN', `Телепортация выполнена (${target || 'Центр'})`, false, true); }
    else if (cmd === 'jail') { const sec = parseInt(val) || 30; user.jail = sec; pos.set(0, 0.3, 38); addChatLine('ADMIN', `Игрок ${target || 'Нарушитель'} отправлен в Изолятор на ${sec}с.`, true, true); }
    else if (cmd === 'setmoder') { addChatLine('ADMIN', `Игрок ${target || 'Участник'} назначен Модератором сектора!`, true, true); }
    else if (cmd === 'event_gold') { goldHour = !goldHour; showEvent(goldHour ? '⚡ ЗАПУЩЕН ЗОЛОТОЙ ЧАС: ДОХОД x2!' : 'ЗОЛОТОЙ ЧАС ЗАВЕРШЕН'); }
    else if (cmd === 'event_blackout') { scene.fog.density = scene.fog.density > 0.02 ? 0.012 : 0.045; showEvent('⚠ ВНИМАНИЕ: РЕЖИМ BLACKOUT В КОМПЛЕКСЕ!'); }
    saveUser(); updateHUD(); overlay.style.display = 'none';
  });
  openModal('modal-admin');
};
document.getElementById('btn-act').onclick = () => {
  if (!activeZone) return;
  if (activeZone.id === 'work') { const pay = goldHour ? 300 : 150; user.cash += pay; user.rep += 2; saveUser(); updateHUD(); addChatLine('ЦЕХ', `Энергоблок собран! +${pay} ₵ и +2 REP.`); }
  else if (activeZone.id === 'shop') { document.getElementById('btn-open-shop').click(); }
  else if (activeZone.id === 'founder_lift') { if (user.role !== 'dev' && user.role !== 'moder') return addChatLine('ОХРАНА', 'Доступ только для Разработчика и Модераторов!'); pos.y = pos.y > 2 ? 0 : 4.1; pos.z = pos.y > 2 ? -36 : -27; }
  else if (activeZone.id.startsWith('apt_')) {
    if (user.apts.includes(activeZone.id)) { pos.set(38, 0, activeZone.z); addChatLine('ДОМ', 'Вы вошли в свои апартаменты.'); }
    else if (user.cash >= 2500) { user.cash -= 2500; user.apts.push(activeZone.id); saveUser(); updateHUD(); addChatLine('НЕДВИЖИМОСТЬ', 'Апартаменты куплены!', true); }
    else addChatLine('НЕДВИЖИМОСТЬ', 'Для покупки нужно 2500 ₵.');
  }
};
let joy = { x: 0, y: 0 }, lTouch = null, onGround = false;
const jz = document.getElementById('joy-zone'), js = document.getElementById('joy-stick');
jz.addEventListener('touchmove', e => { e.preventDefault(); const t = e.touches[0], r = jz.getBoundingClientRect(), dx = Math.max(-38, Math.min(38, t.clientX - (r.left + 57))), dy = Math.max(-38, Math.min(38, t.clientY - (r.top + 57))); js.style.transform = `translate(${dx}px,${dy}px)`; joy = { x: dx / 38, y: dy / 38 }; }, { passive: false });
jz.addEventListener('touchend', () => { js.style.transform = 'translate(0,0)'; joy = { x: 0, y: 0 }; });
const lz = document.getElementById('look-zone');
lz.addEventListener('touchstart', e => lTouch = e.touches[0]);
lz.addEventListener('touchmove', e => { e.preventDefault(); if (!lTouch) return; const t = e.touches[0]; camYaw -= (t.clientX - lTouch.clientX) * 0.006 * sens; camPitch = Math.max(-0.2, Math.min(0.95, camPitch + (t.clientY - lTouch.clientY) * 0.005 * sens)); lTouch = t; }, { passive: false });
lz.addEventListener('touchend', () => lTouch = null);
document.getElementById('btn-jump').onclick = () => { if (user.agm) pos.y += 2; else if (onGround) { vel.y = 7.8; onGround = false; } };
const checkCol = p => !user.agm && colliders.some(c => new THREE.Box3(new THREE.Vector3(p.x - 0.35, p.y + 0.1, p.z - 0.35), new THREE.Vector3(p.x + 0.35, p.y + 1.9, p.z + 0.35)).intersectsBox(c));
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate); const dt = Math.min(clock.getDelta(), 0.05);
  robots.forEach(r => { r.mesh.position.z += 2.2 * r.dir * dt; if (Math.abs(r.mesh.position.z - r.baseZ) > 5) r.dir *= -1; });
  if (running && myChar) {
    if (user.jail > 0) {
      user.jail = Math.max(0, user.jail - dt); document.getElementById('jail-banner').style.display = 'block'; document.getElementById('jail-time').textContent = Math.ceil(user.jail);
      if (user.jail === 0) { document.getElementById('jail-banner').style.display = 'none'; pos.set(0, 0, 8); }
    }
    const fwd = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw)), right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
    const mv = new THREE.Vector3().addScaledVector(fwd, -joy.y).addScaledVector(right, joy.x);
    if (mv.lengthSq() > 0.02) {
      mv.normalize(); const sp = user.agm ? 14 : 7.5;
      const nx = pos.clone(); nx.x += mv.x * sp * dt; if (!checkCol(nx)) pos.x = nx.x;
      const nz = pos.clone(); nz.z += mv.z * sp * dt; if (!checkCol(nz)) pos.z = nz.z;
      myChar.root.rotation.y = Math.atan2(mv.x, mv.z); walkCycle += dt * 10;
      myChar.legL.rotation.x = Math.sin(walkCycle) * 0.6; myChar.legR.rotation.x = -Math.sin(walkCycle) * 0.6;
      myChar.armL.rotation.x = -Math.sin(walkCycle) * 0.5; myChar.armR.rotation.x = Math.sin(walkCycle) * 0.5;
    } else { myChar.legL.rotation.x = myChar.legR.rotation.x = myChar.armL.rotation.x = myChar.armR.rotation.x = 0; }
    if (!user.agm) {
      vel.y -= 20 * dt; pos.y += vel.y * dt;
      const floorY = (pos.z < -32 && Math.abs(pos.x) < 12 && pos.y >= 3.5) ? 4.0 : 0;
      if (pos.y <= floorY) { pos.y = floorY; vel.y = 0; onGround = true; }
    }
    myChar.root.position.copy(pos);
    const camDist = 5.2;
    camera.position.set(pos.x + Math.sin(camYaw) * camDist * Math.cos(camPitch), pos.y + 1.8 + Math.sin(camPitch) * camDist, pos.z + Math.cos(camYaw) * camDist * Math.cos(camPitch));
    camera.lookAt(pos.x, pos.y + 1.5, pos.z);
    activeZone = zones.find(z => Math.hypot(pos.x - z.x, pos.z - z.z) < z.r) || null;
    const hint = document.getElementById('zone-hint'), actBtn = document.getElementById('btn-act');
    if (activeZone) { hint.style.display = 'block'; hint.textContent = activeZone.hint; actBtn.style.display = 'block'; }
    else { hint.style.display = 'none'; actBtn.style.display = 'none'; }
  }
  renderer.render(scene, camera);
}
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
animate();
