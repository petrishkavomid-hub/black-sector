import * as THREE from 'three';
function makeFloorTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#0d0f12'; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#1c2026'; ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(22, 22); return t;
}
export function buildComplex(scene) {
  const colliders = [], zones = [], robots = [];
  scene.background = new THREE.Color(0x050608);
  scene.fog = new THREE.FogExp2(0x050608, 0.012);
  scene.add(new THREE.HemisphereLight(0xd4d4d8, 0x09090b, 0.8));
  const sun = new THREE.DirectionalLight(0xffffff, 1.3);
  sun.position.set(30, 55, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const d = 55; sun.shadow.camera.left = -d; sun.shadow.camera.right = d; sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
  scene.add(sun);
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x141619, roughness: 0.75, metalness: 0.2 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.8 });
  const redNeon = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x7f1d1d, emissiveIntensity: 0.8 });
  const goldNeon = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xb45309, emissiveIntensity: 0.7 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25, roughness: 0.1 });
  function addBox(w, h, d, x, y, z, mat, solid = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    if (solid) colliders.push(new THREE.Box3().setFromObject(m));
    return m;
  }
  function addLabel(text, x, y, z, bg = 'rgba(10,10,10,0.85)', fg = '#fff') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const ctx = c.getContext('2d'); ctx.fillStyle = bg; ctx.fillRect(0, 10, 512, 76);
    ctx.font = 'bold 34px Arial'; ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, 256, 58);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
    sp.position.set(x, y, z); sp.scale.set(5.5, 1.05, 1); scene.add(sp); return sp;
  }
  // Пол и периметр Комплекса
  addBox(110, 1, 110, 0, -0.5, 0, new THREE.MeshStandardMaterial({ map: makeFloorTex(), roughness: 0.6, metalness: 0.3 }), false);
  addBox(110, 10, 2, 0, 5, -55, wallMat); addBox(110, 10, 2, 0, 5, 55, wallMat);
  addBox(2, 10, 110, -55, 5, 0, wallMat); addBox(2, 10, 110, 55, 5, 0, wallMat);
  // 1. Центральный Холл и Подиум
  addBox(12, 0.3, 12, 0, 0.15, 0, darkMat, false);
  addBox(12.4, 0.15, 12.4, 0, 0.1, 0, redNeon, false);
  addLabel('ЦЕНТРАЛЬНЫЙ ХОЛЛ • ТОРГОВАЯ ПЛОЩАДЬ', 0, 4.2, 0);
  // 2. Рабочий Цех с Роботами (слева: x = -30)
  addBox(22, 0.4, 28, -32, 0.2, 0, darkMat, false);
  addBox(2, 2.2, 18, -38, 1.1, 0, wallMat);
  addBox(2, 0.2, 18, -38, 2.3, 0, goldNeon, false);
  addLabel('РАБОЧИЙ ЦЕХ • СБОРКА ЭНЕРГОБЛОКОВ', -32, 4.8, 0, 'rgba(20,15,5,0.85)', '#fbbf24');
  zones.push({ id: 'work', x: -32, z: 0, r: 9, hint: 'Цех роботов: Нажмите ДЕЙСТВИЕ для работы (+150 ₵)' });
  for (let i = 0; i < 3; i++) {
    const bot = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 1.1, 10), wallMat); base.position.y = 0.55;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.7), darkMat); head.position.y = 1.4;
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.75), goldNeon); eye.position.y = 1.45;
    bot.add(base, head, eye); bot.position.set(-28 - i * 3, 0, -6 + i * 6); scene.add(bot);
    robots.push({ mesh: bot, baseZ: bot.position.z, dir: i % 2 === 0 ? 1 : -1 });
  }
  // 3. Жилой Сектор — Квартиры (справа: x = 32)
  addLabel('ЖИЛОЙ СЕКТОР • АПАРТАМЕНТЫ', 34, 5.2, 0);
  for (let i = 0; i < 4; i++) {
    const zPos = -18 + i * 12;
    addBox(12, 4.5, 9, 40, 2.25, zPos, wallMat);
    addBox(0.3, 3.2, 2.4, 33.9, 1.6, zPos, redNeon);
    addLabel(`Апартаменты №${i + 1} • 2500 ₵`, 33.2, 3.8, zPos);
    zones.push({ id: 'apt_' + i, x: 31, z: zPos, r: 4.5, hint: `Апартаменты №${i + 1}: Открыть меню покупки/входа` });
  }
  // 4. Изолятор / Деморган (юг: z = 36)
  addBox(14, 0.3, 14, 0, 0.15, 38, darkMat, false);
  addBox(14, 4.2, 0.4, 0, 2.1, 31, glassMat);
  addBox(0.4, 4.2, 14, -7, 2.1, 38, glassMat);
  addBox(0.4, 4.2, 14, 7, 2.1, 38, glassMat);
  addLabel('ИЗОЛЯТОР • ДЕМОРГАН', 0, 4.8, 31, 'rgba(60,10,10,0.9)', '#fca5a5');
  // 5. Резиденция Основателя (север: z = -38, второй ярус)
  addBox(24, 3.8, 16, 0, 1.9, -40, darkMat);
  addBox(24.4, 0.25, 16.4, 0, 3.9, -40, redNeon, false);
  addBox(18, 3.5, 0.3, 0, 5.6, -32.2, glassMat, false);
  addLabel('👑 РЕЗИДЕНЦИЯ ОСНОВАТЕЛЯ • BLACK SECTOR', 0, 7.6, -33, 'rgba(45,8,8,0.95)', '#f87171');
  zones.push({ id: 'founder_lift', x: 0, z: -29, r: 4.5, hint: 'Лифт в Резиденцию Основателя' });
  // 6. Терминал Магазина Скинов и Аксессуаров
  addBox(5, 2.8, 3, 14, 1.4, -14, wallMat);
  addBox(5.2, 0.3, 3.2, 14, 2.9, -14, redNeon, false);
  addLabel('ТЕРМИНАЛ СНАРЯЖЕНИЯ И СКИНОВ', 14, 4.0, -14);
  zones.push({ id: 'shop', x: 14, z: -11, r: 4.5, hint: 'Терминал: Нажмите ДЕЙСТВИЕ для открытия магазина' });
  return { colliders, zones, robots, sun };
}
// 4 совершенно разные 3D-модельки персонажей + аксессуары
export function createCharacterMesh(skinIdx = 0, acc = 'none', isDev = false, nick = 'Player') {
  const root = new THREE.Group();
  const bodyColors = [0x262626, 0xb45309, 0x1e3a8a, 0x09090b];
  const headColors = [0xe5c29f, 0xd4a373, 0xf1c27d, 0x18181b];
  const matBody = new THREE.MeshStandardMaterial({ color: bodyColors[skinIdx] || 0x262626, roughness: 0.6 });
  const matHead = new THREE.MeshStandardMaterial({ color: headColors[skinIdx] || 0xe5c29f, roughness: 0.5 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.7 });
  const matRed = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x7f1d1d, emissiveIntensity: 0.9 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.7 });
  // Ноги и руки для анимации шага
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.26), matDark); legL.position.set(-0.16, 0.425, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.26), matDark); legR.position.set(0.16, 0.425, 0);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.78, 0.22), matBody); armL.position.set(-0.44, 1.25, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.78, 0.22), matBody); armR.position.set(0.44, 1.25, 0);
  // Уникальный силуэт торса и головы в зависимости от модели скина
  const torso = new THREE.Mesh(new THREE.BoxGeometry(skinIdx === 2 ? 0.72 : 0.62, 0.88, skinIdx === 2 ? 0.44 : 0.36), matBody);
  torso.position.y = 1.28;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), matHead);
  head.position.y = 1.96;
  root.add(legL, legR, armL, armR, torso, head);
  // Уникальные детали моделей
  if (skinIdx === 1) { // Техник: экзо-ранец за спиной
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.6, 0.24), matGold); pack.position.set(0, 1.32, 0.26); root.add(pack);
  } else if (skinIdx === 2) { // Охрана: тактический шлем
    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.44), matDark); helm.position.y = 2.12; root.add(helm);
  } else if (skinIdx === 3) { // Элитный кибер-агент: плащ и красные визоры
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.42), matRed); visor.position.y = 1.98; root.add(visor);
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.15, 0.06), matRed); cape.position.set(0, 1.15, 0.22); root.add(cape);
  }
  // Аксессуары
  if (acc === 'katana') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.25, 0.1), matGold); blade.position.set(0, 1.35, 0.25); blade.rotation.z = 0.45; root.add(blade);
  } else if (acc === 'wings') {
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.06), matRed); wL.position.set(-0.55, 1.45, 0.25); wL.rotation.y = -0.4;
    const wR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.06), matRed); wR.position.set(0.55, 1.45, 0.25); wR.rotation.y = 0.4;
    root.add(wL, wR);
  }
  // Эксклюзивная корона и аура Разработчика
  if (isDev) {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.16, 6), matGold); crown.position.y = 2.28; root.add(crown);
    const aura = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 24), new THREE.MeshBasicMaterial({ color: 0x991b1b, side: THREE.DoubleSide }));
    aura.rotation.x = Math.PI / 2; aura.position.y = 0.03; root.add(aura);
  }
  // Никнейм над головой
  const c = document.createElement('canvas'); c.width = 320; c.height = 64;
  const ctx = c.getContext('2d'); ctx.fillStyle = isDev ? 'rgba(65,10,10,0.85)' : 'rgba(10,10,10,0.75)'; ctx.fillRect(0, 10, 320, 44);
  ctx.font = 'bold 24px Arial'; ctx.fillStyle = isDev ? '#fca5a5' : '#fff'; ctx.textAlign = 'center';
  ctx.fillText(isDev ? `👑 ${nick}` : nick, 160, 40);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
  sp.position.y = 2.65; sp.scale.set(2.2, 0.45, 1); root.add(sp);
  return { root, legL, legR, armL, armR };
}
