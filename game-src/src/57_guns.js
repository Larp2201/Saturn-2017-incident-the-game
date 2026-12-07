// ================= GUNS + GUN WHEEL, and close-up inspect =================
SPR.laser = mk(['............', 'kkkkkkkkkkk.', 'krrwwwwwwwwk', 'kkkkkkggkkk.', '......kgk...', '......kk....'], { k: '#111', r: '#ff5252', w: '#eceff1', g: '#455a64' });
SPR.freeze = mk(['..........', '.kkkkkkk..', 'kbbbbbbbkk', 'kbccccbbbc', 'kkkkkggkk.', '.....kgk..', '.....kk...'], { k: '#111', b: '#4fc3f7', c: '#e1f5fe', g: '#37474f' });
SPR.rocket = mk(['..............', 'kkkkkkkkkkkkk.', 'kgggggggggggok', 'kgggggggggggok', 'kkkkkwwkkkkkk.', '.....kwk......', '.....kk.......'], { k: '#111', g: '#558b2f', o: '#ff6f00', w: '#37474f' });
SPR.minigun = mk(['............', 'kkkkkkkkkkk.', 'kddddddddddk', 'kssssssssssk', 'kddddddddddk', 'kkkkkwwkkkk.', '.....kwk....', '.....kk.....'], { k: '#111', d: '#616161', s: '#bdbdbd', w: '#37474f' });

const GUNS = {
  shotgun: { name: 'Shotgun', cd: 0.42, cost: 0, spr: 'shotgun' },
  blaster: { name: 'Blaster', cd: 0.22, cost: 1, spr: 'blaster' },
  laser: { name: 'Laser', cd: 0.7, cost: 3, spr: 'laser' },
  freeze: { name: 'Freeze ray', cd: 0.12, cost: 0.3, spr: 'freeze' },
  rocket: { name: 'Rockets', cd: 1.2, cost: 0, rockets: true, spr: 'rocket' },
  minigun: { name: 'Minigun', cd: 0.1, cost: 0.75, spr: 'minigun' }
};
const Arms = {
  owned: ['shotgun'], cur: 'shotgun', rockets: 0,
  pool() { return Story.ch === 2 ? C2 : Story.ch === 4 ? C3 : Story.ch === 5 ? C4 : Story.ch === 6 ? C5 : null; },
  set(list, cur) { this.owned = list.slice(); this.equip(cur || list[0]); this.sync(); },
  sync() { const pool = this.pool(); if (pool) { pool.guns = this.owned.slice(); pool.rockets = this.rockets; } },
  equip(g) { if (!GUNS[g]) return; this.cur = g; const p = World.player; if (p) p.gunImg = SPR[GUNS[g].spr]; },
  give(g, n) {
    if (g === 'rocket') this.rockets += n || 3;
    if (!this.owned.includes(g)) { this.owned.push(g); UI.toast(`New gun: ${GUNS[g].name}!` + (this.owned.length > 1 ? (Input.touch ? ' Tap GUN to switch.' : ' Press C to switch.') : ''), '#ffd54f'); }
    else if (g === 'rocket') UI.toast(`+${n || 3} rockets`, '#ffd54f');
    this.sync();
  },
  ammoText() {
    const G = GUNS[this.cur], pool = this.pool();
    if (G.rockets) return `${G.name}: ${this.rockets}`;
    if (!G.cost || !pool || Combat.cfg.freeAmmo) return G.name;
    return `${G.name}  AMMO ${Math.floor(pool.ammo)}`;
  }
};

{
  const _start = Combat.start;
  Combat.start = function (cfg) {
    _start.call(this, cfg); this.wheel = null; this.beams = [];
    if (cfg.armed) { if (!Arms.owned.includes(Arms.cur)) Arms.cur = Arms.owned[0]; Arms.equip(Arms.cur); }
  };
}
Combat.fire = function () {
  const p = World.player, G = GUNS[Arms.cur] || GUNS.shotgun, pool = Arms.pool(), free = this.cfg.freeAmmo;
  if (G.rockets && Arms.rockets <= 0) return this.empty('No rockets left!');
  if (G.cost && pool && !free && pool.ammo < G.cost) return this.empty('Out of ammo! Switch guns or grab ammo.');
  this.cd = G.cd;
  if (G.rockets) Arms.rockets--; else if (G.cost && pool && !free) pool.ammo = Math.max(0, pool.ammo - G.cost);
  const t = this.target(); let a;
  if (t) { a = Math.atan2(t.y - (p.y - 8), t.x - p.x); p.dir = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) < 0 ? 'left' : 'right') : (Math.sin(a) < 0 ? 'up' : 'down'); }
  else a = { left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[p.dir] || 0;
  const ox = p.x + Math.cos(a) * 8, oy = p.y - 8 + Math.sin(a) * 8;
  const shot = (aa, s, life, extra = {}) => this.pel.push(Object.assign({ x: ox, y: oy, vx: Math.cos(aa) * s, vy: Math.sin(aa) * s, life, dmg: 1, col: '#fff59d' }, extra));
  switch (Arms.cur) {
    case 'shotgun': for (let i = 0; i < 5; i++) shot(a + (i - 2) * 0.13 + rnd(-0.04, 0.04), rnd(230, 260), 0.42); sfx('shoot'); FX.doShake(1.5); break;
    case 'blaster': shot(a + rnd(-0.05, 0.05), 290, 0.55, { col: '#4fc3f7', big: true }); Snd.tone(1200, 0.08, 'square', 0.1, 300); FX.doShake(0.8); break;
    case 'minigun': shot(a + rnd(-0.18, 0.18), rnd(290, 320), 0.45, { col: '#ffd54f', dmg: 0.6 }); Snd.tone(rnd(300, 380), 0.03, 'sawtooth', 0.06); FX.doShake(0.6); break;
    case 'freeze': for (let i = 0; i < 3; i++) shot(a + rnd(-0.25, 0.25), rnd(140, 180), 0.28, { col: '#b3e5fc', freeze: true, dmg: 0.34, pierce: true }); Snd.noise(0.06, 0.05, 3000, 'highpass'); break;
    case 'rocket': shot(a, 150, 1.4, { col: '#ff9800', rocket: true, dmg: 0, big: true }); sfx('rumble'); FX.doShake(2); break;
    case 'laser': this.beam(ox, oy, a); break;
  }
  Parts.add(ox + Math.cos(a) * 4, oy + Math.sin(a) * 4, 4, ['#fff59d', '#ff9800'], 40, 0.12);
};
Combat.empty = function (msg) {
  this.cd = 0.4; Snd.tone(200, 0.05, 'square', 0.08);
  if (!this._noAmmo || this.t - this._noAmmo > 2.5) { this._noAmmo = this.t; UI.toast(msg, '#ff8a80'); }
};
Combat.beam = function (x, y, a) {
  let ex = x, ey = y; const dx = Math.cos(a), dy = Math.sin(a);
  for (let s = 0; s < 190; s += 3) { ex = x + dx * s; ey = y + dy * s; if (solidAt(ex, ey + 6)) break; }
  const L = Math.hypot(ex - x, ey - y), near = (px, py, r) => { const t = clamp(((px - x) * dx + (py - y) * dy), 0, L); return dist(px, py, x + dx * t, y + dy * t) < r; };
  for (const e of this.en) if (near(e.x, e.y - 7, 8)) { e.hp -= 2; e.flash = 0.12; sfx('hit'); }
  if (this.boss && near(this.boss.x, this.boss.y - 14, 14)) this.dmgBoss(2.5, 0.1);
  this.beams.push({ x1: x, y1: y, x2: ex, y2: ey, t: 0.12 }); Snd.tone(1800, 0.15, 'sawtooth', 0.08, 400); FX.doShake(1.2);
};
// every hit on a boss goes through here, so bosses can have armour (B.armor: 1 = full damage)
Combat.dmgBoss = function (n, fl) {
  const B = this.boss; if (!B) return;
  const k = B.armor == null ? 1 : B.armor; B.hp -= n * k; B.flash = fl || 0.08;
  if (k < 1 && Math.random() < 0.3) Parts.add(B.x + rnd(-8, 8), B.y - 18, 2, ['#90caf9', '#fff'], 30, 0.2);
};
Combat.boom = function (x, y) {
  Parts.add(x, y, 26, ['#ff9800', '#ffd54f', '#fff', '#5d4037'], 90, 0.6); sfx('explode'); FX.doShake(4);
  for (const e of this.en) if (dist(e.x, e.y - 7, x, y) < 32) { e.hp -= 3; e.flash = 0.12; e.kx += (e.x - x) * 4; e.ky += (e.y - y) * 4; }
  if (this.boss && dist(this.boss.x, this.boss.y - 14, x, y) < 30) this.dmgBoss(4, 0.12);
};
Combat.updPel = function (dt) {
  for (const q of this.pel) {
    q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
    if (solidAt(q.x, q.y + 6)) q.life = 0;
    for (const e of this.en) if (q.life > 0 && !(q.hit && q.hit.has(e)) && Math.abs(e.x - q.x) < 7 && Math.abs(e.y - 7 - q.y) < 9) {
      if (q.rocket) { q.life = 0; break; }
      e.hp -= q.dmg; e.flash = 0.1; if (q.freeze) e.frozen = 2.2; else { e.kx += q.vx * 0.45; e.ky += q.vy * 0.45; sfx('hit'); }
      if (q.pierce) (q.hit = q.hit || new Set()).add(e); else q.life = 0;
    }
    if (this.boss && q.life > 0 && dist(q.x, q.y, this.boss.x, this.boss.y - 14) < 15) {
      if (q.rocket) q.life = 0; else if (!q.hitBoss) { q.hitBoss = true; this.dmgBoss(q.freeze ? 0.2 : q.dmg, 0.08); Parts.add(q.x, q.y, 2, '#ffd54f', 30, 0.2); if (q.freeze) this.boss.slow = 0.8; if (!q.pierce) q.life = 0; }
    }
    if (q.life <= 0 && q.rocket && !q.boomed) { q.boomed = true; this.boom(q.x, q.y); }
  }
  this.pel = this.pel.filter(q => q.life > 0);
  for (const bm of this.beams) bm.t -= dt; this.beams = this.beams.filter(bm => bm.t > 0);
};

// ---- the wheel ----
Combat.openWheel = function () { this.wheel = { sel: Math.max(0, Arms.owned.indexOf(Arms.cur)) }; sfx('select'); };
Combat.wheelPos = function (i) { const n = Arms.owned.length, a = -Math.PI / 2 + i / n * TAU; return { x: 160 + Math.cos(a) * 52, y: 88 + Math.sin(a) * 52, a }; };
Combat.updWheel = function () {
  const w = this.wheel, n = Arms.owned.length;
  if (Input.pressed('left') || Input.pressed('up')) { w.sel = (w.sel + n - 1) % n; sfx('select'); }
  if (Input.pressed('right') || Input.pressed('down')) { w.sel = (w.sel + 1) % n; sfx('select'); }
  const close = () => { Arms.equip(Arms.owned[w.sel]); this.wheel = null; this.cd = 0.15; sfx('confirm'); Input.taps.length = 0; };
  if (Input.pressed('a') || Input.pressed('gun')) return close();
  if (Input.pressed('b')) { this.wheel = null; return; }
  for (const tp of Input.taps) for (let i = 0; i < n; i++) { const p = this.wheelPos(i); if (dist(tp.x, tp.y, p.x, p.y) < 20) { w.sel = i; return close(); } }
  Input.taps.length = 0;
};
Combat.drawWheel = function () {
  const w = this.wheel; if (!w) return;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(10,14,36,0.9)'; ctx.beginPath(); ctx.arc(160, 88, 76, 0, TAU); ctx.fill(); ctx.strokeStyle = '#7f93ff'; ctx.lineWidth = 1.5; ctx.stroke();
  Arms.owned.forEach((g, i) => {
    const p = this.wheelPos(i), sel = i === w.sel, G = GUNS[g];
    ctx.fillStyle = sel ? 'rgba(255,213,79,0.3)' : 'rgba(40,46,80,0.9)'; ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, TAU); ctx.fill();
    ctx.strokeStyle = sel ? '#ffd54f' : '#7f93ff'; ctx.stroke();
    const img = SPR[G.spr]; ctx.drawImage(img, Math.round(p.x - img.width), Math.round(p.y - img.height), img.width * 2, img.height * 2);
  });
  const G = GUNS[Arms.owned[w.sel]]; txt(G.name, 160, 80, '#ffd54f', 9, 'center');
  const pool = Arms.pool();
  txt(G.rockets ? `${Arms.rockets} rockets` : G.cost && pool && !this.cfg.freeAmmo ? `${G.cost} ammo per shot` : 'Unlimited', 160, 92, '#9fa8da', 6.5, 'center');
  txt(Input.touch ? 'Tap a gun' : 'Left/Right to pick, A to equip', 160, 170, '#fff', 7, 'center');
};
{
  const _upd = Combat.update;
  Combat.update = function (dt) {
    Input.gunOn = this.active && !this.over && this.cfg.armed && !this.cfg.melee && Arms.owned.length > 1;
    if (!this.active || this.over) return _upd.call(this, dt);
    if (this.wheel) { this.updWheel(); return; }
    if (Input.gunOn && Input.pressed('gun')) { this.openWheel(); return; }
    for (const e of this.en) if (e.frozen > 0) { e.frozen -= dt; e.spdBase = e.spdBase || e.spd; e.spd = e.spdBase * 0.2; } else if (e.spdBase) { e.spd = e.spdBase; e.spdBase = null; }
    _upd.call(this, dt);
  };
  const _top = Combat.drawTop;
  Combat.drawTop = function (g, cx, cy) {
    if (!this.active) return;
    const keep = this.pel; this.pel = [];
    _top.call(this, g, cx, cy); this.pel = keep;
    for (const q of this.pel) { if (q.big) { R(g, q.x - cx - 1.5, q.y - cy - 1.5, 4, 4, q.col); } else R(g, q.x - cx, q.y - cy, 2, 2, q.col || '#fff59d'); }
    for (const bm of this.beams || []) { g.strokeStyle = `rgba(255,82,82,${bm.t / 0.12})`; g.lineWidth = 3; g.beginPath(); g.moveTo(bm.x1 - cx, bm.y1 - cy); g.lineTo(bm.x2 - cx, bm.y2 - cy); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); }
    for (const e of this.en) if (e.frozen > 0) { g.fillStyle = 'rgba(179,229,252,0.45)'; g.fillRect(Math.round(e.x - cx - 7), Math.round(e.y - cy - 18), 14, 16); }
  };
  const _hud = Combat.drawHUD;
  Combat.drawHUD = function () {
    if (!this.active) return; _hud.call(this);
    if (this.cfg.armed && !this.cfg.melee) { const pool = Arms.pool(), G = GUNS[Arms.cur], low = (G.rockets && Arms.rockets < 2) || (G.cost && pool && !this.cfg.freeAmmo && pool.ammo < 6); txt(Arms.ammoText(), 5, 40, low ? '#ff5252' : '#ffd54f', 7); if (Arms.owned.length > 1 && !Input.touch) txt('C: switch gun', 5, 50, '#9fa8da', 6); }
    this.drawWheel();
  };
}

// ---- close-up inspect for objects ----
function closeUpOf(f) {
  if (Ship.dirty) drawMap();
  const pad = 10, sx = Math.max(0, f.x - pad), sy = Math.max(0, f.y - pad - 6), sw = f.w + pad * 2, sh = f.h + pad * 2 + 6;
  const c = document.createElement('canvas'); c.width = sw; c.height = sh; const g = c.getContext('2d');
  g.drawImage(MAPC, sx, sy, sw, sh, 0, 0, sw, sh);
  if (Ship.frost) { g.fillStyle = 'rgba(140,190,255,0.25)'; g.fillRect(0, 0, sw, sh); }
  return c;
}
function* inspect(id, who, text, custom) {
  const s = SPOTS[id];
  if (custom) UI.closeup = { draw: custom, label: s ? s.label : '' };
  else if (s && s.f && s.f.kind !== 'none') UI.closeup = { img: closeUpOf(s.f), label: s.label };
  if (UI.closeup) sfx('select');
  yield say(who, text);
  UI.closeup = null;
}
UI.drawCloseup = function () {
  const c = this.closeup; if (!c) return;
  box(80, 6, 160, 118, 'rgba(6,8,20,0.96)', '#ffd54f');
  if (c.draw) c.draw(ctx, 84, 18, 152, 102);
  else { const k = Math.min(148 / c.img.width, 96 / c.img.height), w = c.img.width * k, h = c.img.height * k; ctx.imageSmoothingEnabled = false; ctx.drawImage(c.img, Math.round(160 - w / 2), Math.round(70 - h / 2), Math.round(w), Math.round(h)); }
  if (c.label) txt(c.label.toUpperCase(), 160, 9, '#ffd54f', 6.5, 'center');
};
