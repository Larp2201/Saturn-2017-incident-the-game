// ================= 2023 FIGHTS: crew who follow and shoot, cultist Keys with dark magic, the Key Abomination =================

// ---- followers: crewmates walk in your footsteps (and in a fight, they shoot or punch) ----
const Follow = {
  trail: [],
  reset() { this.trail = []; },
  update(dt) {
    const p = World.player; if (!p) return;
    const last = this.trail[this.trail.length - 1];
    if (!last || dist(last.x, last.y, p.x, p.y) > 3) { this.trail.push({ x: p.x, y: p.y }); if (this.trail.length > 200) this.trail.shift(); }
    for (const id in World.npcs) {
      const n = World.npcs[id]; if (n.follow == null || n.dead) continue;
      if (Combat.active && !Combat.over) { this.roam(n, dt); continue; }
      n.rgoal = null;
      const k = this.trail.length - 1 - (n.follow + 1) * 7, tgt = this.trail[Math.max(0, k)];
      if (!tgt) continue;
      const dx = tgt.x - n.x, dy = tgt.y - n.y, d = Math.hypot(dx, dy);
      if (d > 2) { const sp = Math.min(d, (d > 40 ? 110 : 64) * dt); n.x += dx / d * sp; n.y += dy / d * sp; n.moving = true; n.anim = (n.anim || 0) + dt; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); }
      else n.moving = false;
      if (d > 120) { n.x = tgt.x; n.y = tgt.y; }
    }
  },
  // in a fight: wander about the area on their own, stopping to shoot
  roam(n, dt) {
    const p = World.player;
    n.pause = Math.max(0, (n.pause || 0) - dt); if (n.pause > 0) { n.moving = false; return; }
    n.rt = (n.rt || 0) - dt;
    if (!n.rgoal || n.rt <= 0 || dist(n.x, n.y, n.rgoal.x, n.rgoal.y) < 3) {
      n.rgoal = null;
      for (let i = 0; i < 16 && !n.rgoal; i++) { const tx = Math.floor(p.x / TS) + ri(-6, 6), ty = Math.floor(p.y / TS) + ri(-4, 4); if (Guide.walk(tx, ty)) n.rgoal = { x: tx * TS + 8, y: ty * TS + 12 }; }
      n.rt = rnd(1.5, 3.5); if (!n.rgoal) { n.moving = false; return; }
    }
    const dx = n.rgoal.x - n.x, dy = n.rgoal.y - n.y, d = Math.hypot(dx, dy) || 1, sp = 38 * dt, ox = n.x, oy = n.y;
    moveActor(n, dx / d * sp, dy / d * sp);
    if (Math.abs(n.x - ox) + Math.abs(n.y - oy) < sp * 0.2) { n.rgoal = null; n.moving = false; return; }
    n.moving = true; n.anim = (n.anim || 0) + dt; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  },
  allies() { return Object.values(World.npcs).filter(n => n.follow != null && !n.dead && n.vis); }
};
{
  const _u = World.update;
  World.update = function (dt, free) { _u.call(this, dt, free); if (free) Follow.update(dt); };
}

// ---- combat additions ----
{
  const _start = Combat.start, _spawn = Combat.spawnAt, _upd = Combat.update, _updBoss = Combat.updBoss, _draw = Combat.drawables, _top = Combat.drawTop, _hud = Combat.drawHUD;
  Combat.start = function (cfg) {
    this.spawned = 0; this.hands = [];
    _start.call(this, cfg);
    if (this.boss && cfg.bossType === 'abom') Object.assign(this.boss, { phase: 1, st: 2, armor: 1, chan: 0, pull: 0, eclipse: 0, exposed: 0 });
    for (const n of Follow.allies()) n.fireCd = rnd(0.5, 1.2);
  };
  Combat.spawnAt = function (x, y, opt = {}) {
    _spawn.call(this, x, y); this.spawned = (this.spawned || 0) + 1;
    const e = this.en[this.en.length - 1];
    if (opt.cult || (this.cfg.cultChance && Math.random() < this.cfg.cultChance)) Object.assign(e, { cult: true, img: SPR.cultkey, hp: this.cfg.cultHp || 4, cast: rnd(1.2, 2.6), spd: e.spd * 0.7 });
    if (opt.link) e.link = true;
    return e;
  };
  Combat.orb = function (x, y, a, sp = 70, home = 1.8) { this.ep.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, a: 0, life: 4, orb: true, home, sp }); };
  Combat.update = function (dt) {
    if (!this.active || this.over) return _upd.call(this, dt);
    const c = this.cfg, p = World.player;
    if (c.total && this.spawned >= c.total) c.max = 0;
    _upd.call(this, dt);
    if (this.over) return;
    // cultists keep their distance and cast homing orbs
    for (const e of this.en) if (e.cult) {
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      if (d < 56) { e.kx -= dx / d * 120 * dt; e.ky -= dy / d * 120 * dt; }
      e.cast -= dt;
      if (e.cast <= 0 && d < 170) { this.orb(e.x, e.y - 10, Math.atan2(dy - 7, dx) + rnd(-0.3, 0.3)); e.cast = rnd(2.2, 3.4); Snd.tone(220, 0.15, 'sine', 0.08, 110); Parts.add(e.x, e.y - 12, 5, ['#e040fb', '#7c4dff'], 30, 0.3); }
    }
    // homing orbs
    for (const q of this.ep) if (q.orb && q.home > 0) {
      q.home -= dt; const want = Math.atan2(p.y - 7 - q.y, p.x - q.x), cur = Math.atan2(q.vy, q.vx);
      let d = want - cur; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      const na = cur + clamp(d, -2.4 * dt, 2.4 * dt); q.vx = Math.cos(na) * q.sp; q.vy = Math.sin(na) * q.sp;
    }
    // shadow hands rising out of the floor
    for (const h of this.hands) { h.t -= dt; if (h.t <= 0 && !h.hit) { h.hit = true; Parts.add(h.x, h.y - 6, 10, ['#4a148c', '#e040fb', '#000'], 60, 0.4); Snd.noise(0.1, 0.1, 300); const dd = dist(h.x, h.y, p.x, p.y); if (dd < 13) this.hurt(p.x - h.x, p.y - h.y, dd || 1); } }
    this.hands = this.hands.filter(h => h.t > -0.45);
    // your crew fight with you
    if (c.armed || c.melee) for (const n of Follow.allies()) {
      n.fireCd = (n.fireCd || 1) - dt; if (n.fireCd > 0) continue;
      let best = null, bd = c.melee ? 30 : 120;
      for (const e of this.en) { const d = dist(e.x, e.y, n.x, n.y); if (d < bd) { bd = d; best = e; } }
      if (!best && this.boss && dist(this.boss.x, this.boss.y, n.x, n.y) < 130) best = { x: this.boss.x, y: this.boss.y - 8 };
      if (!best) { n.fireCd = 0.3; continue; }
      const a = Math.atan2(best.y - 7 - (n.y - 8), best.x - n.x);
      n.dir = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) < 0 ? 'left' : 'right') : (Math.sin(a) < 0 ? 'up' : 'down'); n.pause = 0.35; n.moving = false;
      if (c.melee) { this.pel.push({ x: n.x, y: n.y - 8, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, life: 0.13, dmg: 1, col: '#fff' }); n.fireCd = rnd(0.7, 1.1); Snd.noise(0.05, 0.06, 900); }
      else { this.pel.push({ x: n.x, y: n.y - 8, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, life: 0.5, dmg: this.boss ? 0.3 : 0.5, col: '#80cbc4' }); n.fireCd = rnd(1.0, 1.6); Snd.tone(1000, 0.05, 'square', 0.05, 400); }
    }
    if (c.killAll && this.t > 0.8 && !this.en.length && (!c.total || this.spawned >= c.total) && !this.boss) { this.over = true; this.result = 'win'; p.blink = false; }
  };
  Combat.updBoss = function (dt) { if (this.cfg.bossType === 'abom') return this.updAbom(dt); return _updBoss.call(this, dt); };
  Combat.drawables = function (list, g, cx, cy) {
    if (this.active && this.boss && this.cfg.bossType === 'abom') { const B = this.boss; this.boss = null; _draw.call(this, list, g, cx, cy); this.boss = B; if (B.hp > 0) list.push({ y: B.y, d: () => this.drawAbom(g, cx, cy) }); }
    else _draw.call(this, list, g, cx, cy);
    if (!this.active) return;
    for (const h of this.hands || []) list.push({ y: h.y, d: () => {
      const x = Math.round(h.x - cx), y = Math.round(h.y - cy);
      if (h.t > 0) { g.strokeStyle = Math.floor(h.t * 12) % 2 ? '#e040fb' : '#4a148c'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 12, 6, 0, 0, TAU); g.stroke(); g.fillStyle = 'rgba(74,20,140,0.35)'; g.fill(); }
      else { const up = clamp(-h.t * 50, 0, 14); R(g, x - 3, y - up, 6, up, '#1a0026'); for (let i = 0; i < 4; i++) R(g, x - 4 + i * 2.5, y - up - 4, 1.5, 5, '#1a0026'); R(g, x - 1, y - up + 2, 2, 2, '#e040fb'); }
    } });
  };
  Combat.drawTop = function (g, cx, cy) {
    _top.call(this, g, cx, cy); if (!this.active) return;
    for (const q of this.ep) if (q.orb) { const x = Math.round(q.x - cx), y = Math.round(q.y - cy); g.fillStyle = 'rgba(224,64,251,0.25)'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.drawImage(SPR.darkorb, x - 3, y - 3); }
    const B = this.boss;
    if (B && this.cfg.bossType === 'abom' && B.chan > 0) for (const e of this.en) if (e.link) { g.strokeStyle = `rgba(224,64,251,${0.5 + 0.3 * Math.sin(World.t * 20)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(e.x - cx, e.y - 10 - cy); g.lineTo(B.x - cx, B.y - 20 - cy); g.stroke(); }
  };
  Combat.drawHUD = function () {
    _hud.call(this); const B = this.boss; if (!this.active || !B || this.cfg.bossType !== 'abom') return;
    txt(B.chan > 0 ? 'HEALING! Kill the cultists!' : B.exposed > 0 ? 'EXPOSED! Hit it!' : `PHASE ${B.phase}/3`, W / 2 + 80, 20, B.chan > 0 ? '#ea80fc' : B.exposed > 0 ? '#69f0ae' : B.phase === 3 ? '#ff8a80' : '#ffd54f', 6, 'right');
  };
}

// ---- the Key Abomination: a heap of Keys grafted into one sloppy thing, full of dark magic ----
const ABOM_KEYS = Array.from({ length: 14 }, (_, i) => ({ a: i / 14 * TAU + hash(i, 61) * 0.4, r: 15 + hash(i, 62) * 7, rot: hash(i, 63) * 1.2 - 0.6, cult: hash(i, 64) > 0.65, s: 0.8 + hash(i, 65) * 0.5 }));
const ABOM_EYES = [[-8, -6], [6, -9], [12, 0], [-13, 2], [0, 4], [-3, -14], [9, 9]];
Combat.updAbom = function (dt) {
  const B = this.boss, p = World.player; B.anim += dt; B.flash = Math.max(0, B.flash - dt); B.st -= dt;
  const f = B.hp / B.max;
  if (f < 0.66 && B.phase === 1) { B.phase = 2; this.floaters.push({ x: B.x, y: B.y - 50, t: 2, text: 'IT SPLITS APART!' }); FX.doShake(6); sfx('explode'); for (let i = 0; i < 4; i++) this.spawnAt(B.x + rnd(-24, 24), B.y + rnd(-10, 12)); B.st = 1; }
  if (f < 0.33 && B.phase === 2) { B.phase = 3; this.floaters.push({ x: B.x, y: B.y - 50, t: 2.4, text: 'THE DARK MAGIC SURGES!' }); FX.doFlash('#7c4dff', 0.6); FX.doShake(8); sfx('keys'); B.eclipse = 5; B.st = 1.2; }
  // eclipse: the lights go out
  if (B.eclipse > 0) { B.eclipse -= dt; Ship.darkA = 0.97; Ship.darkR = 44; if (B.eclipse <= 0) { Ship.darkA = 0.8; Ship.darkR = 78; } }
  // channel: it heals while its linked cultists live
  if (B.chan > 0) {
    B.chan -= dt; const linked = this.en.filter(e => e.link);
    if (!linked.length) { B.chan = 0; B.exposed = 3; this.floaters.push({ x: B.x, y: B.y - 50, t: 1.6, text: 'THE LINK BREAKS!' }); sfx('explode'); FX.doShake(5); }
    else B.hp = Math.min(B.max, B.hp + 3.5 * dt);
    if (B.chan <= 0) for (const e of linked) e.link = false;
  }
  B.exposed = Math.max(0, B.exposed - dt);
  B.armor = B.chan > 0 ? 0.25 : B.exposed > 0 ? 1.6 : B.phase === 3 ? 0.9 : 1;
  // dark pull
  if (B.pull > 0) { B.pull -= dt; const dx = B.x - p.x, dy = B.y - p.y, d = Math.hypot(dx, dy) || 1; if (d > 24) moveActor(p, dx / d * 30 * dt, dy / d * 30 * dt); B.pr = (B.pr || 0) - dt; if (B.pr <= 0) { B.pr = 0.55; const n = 10; for (let i = 0; i < n; i++) { const a = i / n * TAU + B.anim; this.ep.push({ x: B.x, y: B.y - 18, vx: Math.cos(a) * 75, vy: Math.sin(a) * 75, a: 0, life: 2.5 }); } } }
  // creep towards you
  const dx = p.x - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1, spd = [0, 12, 16, 21][B.phase];
  if (d > 46 && B.pull <= 0) { const s = spd * dt; if (boxFree(B.x + dx / d * s, B.y, 10, 5)) B.x += dx / d * s; if (boxFree(B.x, B.y + dy / d * s, 10, 5)) B.y += dy / d * s; }
  if (d < 26) this.hurt(dx, dy, d);
  if (Math.random() < dt * 4) Parts.add(B.x + rnd(-18, 18), B.y - rnd(4, 26), 1, ['#4a148c', '#880e4f'], 20, 0.6);
  if (B.st > 0 || B.chan > 0 || B.pull > 0) return;
  const moves = ['orbs', 'hands', 'spray', 'summon'].concat(B.phase >= 2 ? ['pull', 'hands'] : []).concat(B.phase === 3 ? ['channel', 'orbs', 'eclipse'] : []);
  let m = pick(moves); if (m === 'summon' && this.en.length >= 6) m = 'spray'; if (m === 'eclipse' && B.eclipse > 0) m = 'hands'; if (m === 'channel' && B.lastChan && this.t - B.lastChan < 14) m = 'orbs';
  const a0 = Math.atan2(p.y - 7 - (B.y - 18), p.x - B.x), cd = [0, 1.9, 1.45, 1.15][B.phase];
  if (m === 'orbs') { const n = 2 + B.phase; for (let i = 0; i < n; i++) this.orb(B.x, B.y - 18, a0 + (i - (n - 1) / 2) * 0.6, 62, 2); this.floaters.push({ x: B.x, y: B.y - 50, t: 1, text: pick(['O ALGO...', 'KEYSSS...', 'JOIN US...']) }); Snd.tone(180, 0.3, 'sine', 0.1, 90); B.st = cd; }
  else if (m === 'hands') { const n = 3 + B.phase; this.hands.push({ x: p.x, y: p.y, t: 1 }); for (let i = 1; i < n; i++) { const a = rnd(0, TAU), r = rnd(16, 52); const hx = p.x + Math.cos(a) * r, hy = p.y + Math.sin(a) * r * 0.7; if (!solidAt(hx, hy)) this.hands.push({ x: hx, y: hy, t: 1 + i * 0.08 }); } this.floaters.push({ x: B.x, y: B.y - 50, t: 1, text: 'FROM BELOW!' }); sfx('select'); B.st = cd + 0.3; }
  else if (m === 'spray') { const n = 7 + B.phase * 2; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.13; this.ep.push({ x: B.x, y: B.y - 18, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, a: 0, life: 2.4 }); } sfx('keys'); FX.doShake(2); B.st = cd; }
  else if (m === 'summon') { for (let i = 0; i < 1 + B.phase; i++) this.spawnAt(B.x + rnd(-22, 22), B.y + rnd(-8, 12), { cult: B.phase >= 2 && i === 0 }); this.floaters.push({ x: B.x, y: B.y - 50, t: 1.3, text: 'RISE...' }); sfx('keys'); B.st = cd + 0.4; }
  else if (m === 'pull') { B.pull = 2.2; B.pr = 0.2; this.floaters.push({ x: B.x, y: B.y - 50, t: 1.4, text: 'COME CLOSER...' }); sfx('rumble'); B.st = cd; }
  else if (m === 'channel') { B.chan = 6; B.lastChan = this.t; for (const s of [-1, 1]) this.spawnAt(B.x + s * 40, B.y + rnd(-6, 10), { cult: true, link: true }); this.floaters.push({ x: B.x, y: B.y - 50, t: 2, text: 'IT IS HEALING ITSELF!' }); sfx('keys'); B.st = cd; }
  else if (m === 'eclipse') { B.eclipse = 5; this.floaters.push({ x: B.x, y: B.y - 50, t: 1.4, text: 'DARKNESS...' }); sfx('flicker'); B.st = cd; }
};
Combat.drawAbom = function (g, cx, cy) {
  const B = this.boss, P = World.player, x = Math.round(B.x - cx), y = Math.round(B.y - cy), by = y - 20, t = B.anim, pulse = 1 + Math.sin(t * 3) * 0.05;
  g.save(); g.translate(x, y); g.scale(1.3, 1.3); g.translate(-x, -y);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(x, y, 26, 6, 0, 0, TAU); g.fill();
  if (B.chan > 0 || B.pull > 0) { g.fillStyle = `rgba(156,39,176,${0.25 + 0.15 * Math.sin(t * 12)})`; g.beginPath(); g.arc(x, by, 34, 0, TAU); g.fill(); }
  // tendrils
  g.strokeStyle = '#2a0f2e'; g.lineWidth = 3;
  for (let i = 0; i < 7; i++) { const a = Math.PI * 0.15 + i / 6 * Math.PI * 0.7, sx = x + Math.cos(a) * 16, sy = by + Math.sin(a) * 10; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + Math.sin(t * 2 + i) * 10, sy + 10, x + (i - 3) * 9 + Math.sin(t * 3 + i) * 3, y + 1); g.stroke(); }
  // keys sticking out of it
  for (const k of ABOM_KEYS) { if (k.a > Math.PI * 0.2 && k.a < Math.PI * 0.8) continue; const kx = x + Math.cos(k.a + Math.sin(t + k.a) * 0.05) * k.r * pulse, ky = by + Math.sin(k.a) * k.r * 0.8 * pulse; g.save(); g.translate(kx, ky); g.rotate(k.a + Math.PI / 2 + k.rot + Math.sin(t * 2 + k.a) * 0.1); g.drawImage(k.cult ? SPR.cultkey : SPR.key, -8 * k.s, -8 * k.s, 16 * k.s, 16 * k.s); g.restore(); }
  // the body
  g.fillStyle = '#12040f'; g.beginPath(); g.ellipse(x, by, 23 * pulse, 18 * pulse, 0, 0, TAU); g.fill();
  g.fillStyle = '#3b1238'; g.beginPath(); g.ellipse(x, by, 21 * pulse, 16 * pulse, 0, 0, TAU); g.fill();
  {
    g.fillStyle = '#5a1a4a'; for (const [ox, oy, r] of [[-10, -6, 8], [9, -4, 9], [2, 8, 8], [-12, 7, 6]]) { g.beginPath(); g.arc(x + ox, by + oy, r * pulse, 0, TAU); g.fill(); }
    g.strokeStyle = '#8e1a3a'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x + (hash(i, 70) - 0.5) * 30, by + (hash(i, 71) - 0.5) * 24); g.lineTo(x + (hash(i, 72) - 0.5) * 30, by + (hash(i, 73) - 0.5) * 24); g.stroke(); }
    // eyes that follow you
    const lx = clamp((P.x - B.x) / 60, -1, 1), ly = clamp((P.y - B.y) / 60, -1, 1);
    ABOM_EYES.forEach(([ox, oy], i) => { const shut = Math.floor(t * 1.3 + i * 0.7) % 7 === 0; if (shut) { R(g, x + ox - 3, by + oy, 6, 1, '#000'); return; } g.fillStyle = '#f5f5f5'; g.beginPath(); g.ellipse(x + ox, by + oy, 3, 2.2, 0, 0, TAU); g.fill(); R(g, Math.round(x + ox - 1 + lx * 1.5), Math.round(by + oy - 1 + ly), 2, 2, B.phase === 3 ? '#ff1744' : '#b71c1c'); });
    // mouth full of key teeth
    g.fillStyle = '#0a0008'; g.beginPath(); g.ellipse(x, by + 4, 7, 3 + Math.abs(Math.sin(t * 2)) * 2, 0, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) R(g, x - 5 + i * 3, by + 2, 1, 2, '#e0b030');
  }
  for (const k of ABOM_KEYS) { if (!(k.a > Math.PI * 0.2 && k.a < Math.PI * 0.8)) continue; const kx = x + Math.cos(k.a) * k.r * pulse, ky = by + Math.sin(k.a) * k.r * 0.8 * pulse; g.save(); g.translate(kx, ky); g.rotate(k.a + Math.PI / 2 + k.rot); g.drawImage(k.cult ? SPR.cultkey : SPR.key, -7 * k.s, -7 * k.s, 14 * k.s, 14 * k.s); g.restore(); }
  if (B.flash > 0) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(x, by, 22 * pulse, 17 * pulse, 0, 0, TAU); g.fill(); }
  if (B.exposed > 0 && Math.floor(t * 8) % 2) { g.strokeStyle = '#69f0ae'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, by, 26, 20, 0, 0, TAU); g.stroke(); }
  g.restore();
};
