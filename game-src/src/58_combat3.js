// ================= 2021 COMBAT: super strength, crew who fight back, zombie Callum =================
SPR.crate = mk(['kkkkkkkk', 'kwwwwwwk', 'kwkwwkwk', 'kwwkkwwk', 'kwwkkwwk', 'kwkwwkwk', 'kwwwwwwk', 'kkkkkkkk'], { k: '#3e2723', w: '#a1887f' });
{
  const _fire = Combat.fire, _start = Combat.start, _target = Combat.target, _updBoss = Combat.updBoss, _draw = Combat.drawables, _top = Combat.drawTop, _hud = Combat.drawHUD, _upd = Combat.update;
  Combat.start = function (cfg) {
    _start.call(this, cfg); this.swing = null; this.grab = 0;
    this.foes = (cfg.foes || []).map(f => Object.assign({ hp: 10, max: f.hp || 10, st: rnd(0.8, 1.6), flash: 0, anim: 0, down: false, dir: 'down', kx: 0, ky: 0 }, f, { x: f.tx * TS + 8, y: f.ty * TS + 12 }));
    if (this.boss && cfg.bossType === 'zcallum') Object.assign(this.boss, { state: 'idle', st: 1.4 });
  };
  Combat.fire = function () { if (this.cfg.melee) return this.punch(); return _fire.call(this); };
  Combat.target = function () {
    const best = _target.call(this), p = World.player; let b = best, bd = best ? dist(best.x, best.y, p.x, p.y) : 170;
    for (const f of this.foes || []) if (!f.down && !f.flee) { const d = dist(f.x, f.y, p.x, p.y); if (d < bd) { bd = d; b = { x: f.x, y: f.y - 7 }; } }
    return b;
  };
  Combat.updBoss = function (dt) { if (this.cfg.bossType === 'zcallum') return this.updZC(dt); return _updBoss.call(this, dt); };
  Combat.update = function (dt) {
    if (this.active && !this.over && !this.wheel) {
      if (this.swing) { this.swing.t -= dt; if (this.swing.t <= 0) this.swing = null; }
      if (this.grab > 0) { this.grab -= dt; World.player.x = this.boss ? this.boss.x + 10 : World.player.x; }
      this.updFoes(dt);
    }
    _upd.call(this, dt);
    if (this.active && !this.over && this.foes && this.foes.length && this.foes.filter(f => !f.flee).every(f => f.down)) { this.over = true; this.result = 'win'; World.player.blink = false; }
  };
  Combat.drawables = function (list, g, cx, cy) {
    if (this.active && this.boss && this.cfg.bossType === 'zcallum') { const B = this.boss; this.boss = null; _draw.call(this, list, g, cx, cy); this.boss = B; if (B.hp > 0) list.push({ y: B.y, d: () => this.drawZC(g, cx, cy) }); }
    else _draw.call(this, list, g, cx, cy);
    if (!this.active) return;
    for (const f of this.foes || []) list.push({ y: f.y, d: () => this.drawFoe(g, f, cx, cy) });
  };
  Combat.drawTop = function (g, cx, cy) {
    _top.call(this, g, cx, cy); if (!this.active) return;
    if (this.swing) { const s = this.swing; g.strokeStyle = `rgba(255,255,255,${s.t / 0.15})`; g.lineWidth = 3; g.beginPath(); g.arc(s.x - cx, s.y - cy, 10, s.a - 1, s.a + 1); g.stroke(); }
    for (const q of this.ep) if (q.crate) { g.save(); g.translate(Math.round(q.x - cx), Math.round(q.y - cy)); g.rotate(q.a); g.drawImage(SPR.crate, -6, -6, 12, 12); g.restore(); }
  };
  Combat.drawHUD = function () {
    _hud.call(this); if (!this.active) return;
    if (this.cfg.melee && !Input.touch) txt(Story.ch === 1 ? (View3D.on ? 'CLICK / A: SWING WRENCH' : 'A: SWING WRENCH') : 'A: SUPER PUNCH', 5, 40, '#c5e1a5', 7);
    const foes = (this.foes || []).filter(f => !f.flee);
    foes.forEach((f, i) => { const x = W - 76, y = 22 + i * 11; txt(NAME2[f.who] || f.who, x - 4, y, f.down ? '#666' : '#fff', 6, 'right'); R(ctx, x, y + 1, 60, 5, '#333'); R(ctx, x, y + 1, 60 * Math.max(0, f.hp) / f.max, 5, f.down ? '#555' : '#ff5252'); });
  };
}
Combat.punch = function () {
  const p = World.player; this.cd = 0.32;
  let a = { left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[p.dir] || 0;
  const t = this.target(); if (t && dist(t.x, t.y, p.x, p.y - 7) < 50) { a = Math.atan2(t.y - (p.y - 7), t.x - p.x); p.dir = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) < 0 ? 'left' : 'right') : (Math.sin(a) < 0 ? 'up' : 'down'); }
  const dx = Math.cos(a), dy = Math.sin(a); for (let i = 0; i < 3; i++) moveActor(p, dx * 3, dy * 3);
  const hx = p.x + dx * 13, hy = p.y - 7 + dy * 13; let hit = false;
  for (const e of this.en) if (dist(e.x, e.y - 7, hx, hy) < 17) { e.hp -= 3; e.flash = 0.12; e.kx += dx * 260; e.ky += dy * 260; hit = true; }
  for (const f of this.foes || []) if (!f.down && !f.flee && dist(f.x, f.y - 7, hx, hy) < 18) { f.hp -= 2; f.flash = 0.15; f.kx += dx * 220; f.ky += dy * 220; hit = true; if (f.hp <= 0) this.foeDown(f); }
  if (this.boss && dist(this.boss.x, this.boss.y - 14, hx, hy) < 22) { this.dmgBoss(4, 0.1); hit = true; }
  this.swing = { x: hx, y: hy, a, t: 0.15 };
  if (hit) { sfx('hurt'); FX.doShake(3); Parts.add(hx, hy, 8, ['#fff', '#c5e1a5'], 60, 0.3); } else Snd.noise(0.08, 0.08, 900);
};
Combat.foeDown = function (f) {
  f.down = true; f.hp = 0; sfx('kill'); FX.doShake(4); Parts.add(f.x, f.y - 8, 16, ['#fff', '#ff5252', '#c5e1a5'], 70, 0.6);
  if (typeof C3 !== 'undefined' && C3.status) C3.status[f.who] = 'dead';
  this.floaters.push({ x: f.x, y: f.y - 28, t: 1.6, text: (NAME2[f.who] || f.who).toUpperCase() + ' IS DOWN' });
};
Combat.updFoes = function (dt) {
  const p = World.player;
  for (const f of this.foes || []) {
    f.anim += dt; f.flash = Math.max(0, f.flash - dt); if (f.down) continue;
    const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1;
    let vx, vy;
    if (f.flee) { const tx = f.fx * TS + 8, ty = f.fy * TS + 12, ex = tx - f.x, ey = ty - f.y, ed = Math.hypot(ex, ey) || 1; vx = ex / ed * 50; vy = ey / ed * 50; if (ed < 4) { f.gone = true; f.down = true; } }
    else { const want = d > 80 ? 1 : d < 50 ? -1 : 0; vx = dx / d * 30 * want - dy / d * 18 * (f.orbit || 1); vy = dy / d * 30 * want + dx / d * 18 * (f.orbit || 1); }
    const mx = (vx + f.kx) * dt, my = (vy + f.ky) * dt; f.kx *= 0.85; f.ky *= 0.85;
    if (boxFree(f.x + mx, f.y, 4, 3)) f.x += mx; else f.orbit = -(f.orbit || 1);
    if (boxFree(f.x, f.y + my, 4, 3)) f.y += my; else f.orbit = -(f.orbit || 1);
    f.dir = Math.abs(dx) > Math.abs(dy) ? 'side' : dy < 0 ? 'up' : 'down'; f.flip = dx < 0;
    if (f.flee) continue;
    f.st -= dt;
    if (f.st <= 0) { const a = Math.atan2(p.y - 7 - (f.y - 8), p.x - f.x) + rnd(-0.08, 0.08); this.ep.push({ x: f.x, y: f.y - 8, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, a: 0, life: 2.5, bolt: true }); Snd.tone(900, 0.06, 'square', 0.06, 300); f.st = rnd(1.1, 1.9); if (Math.random() < 0.25) this.floaters.push({ x: f.x, y: f.y - 26, t: 1.4, text: pick(f.lines || ['GET BACK!', 'CALLUM, STOP!', "IT'S US!"]) }); }
  }
};
Combat.drawFoe = function (g, f, cx, cy) {
  if (f.gone) return;
  const x = Math.round(f.x - cx), y = Math.round(f.y - cy), s = SPR[f.who];
  if (f.down) { g.save(); g.translate(x, y - 3); g.rotate(Math.PI / 2); g.globalAlpha = 0.85; g.drawImage(s.side[0], -8, -8); g.restore(); g.globalAlpha = 1; return; }
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x - 5, y - 1, 10, 2);
  const img = f.flash > 0 ? SPR.keyHit : s[f.dir][Math.floor(f.anim * 6) % 2];
  if (f.flash > 0) blit(g, SPR.keyHitBig, x - 8, y - 16, f.flip); else blit(g, img, x - 8, y - 16, f.dir === 'side' && f.flip);
  if (!f.flee) blit(g, SPR.blaster, f.flip ? x - 10 : x, y - 8, f.flip);
};

// ---- zombie Callum (Junior's boss) ----
Combat.updZC = function (dt) {
  const B = this.boss, p = World.player; B.anim += dt; B.flash = Math.max(0, B.flash - dt); B.st -= dt; B.slow = Math.max(0, (B.slow || 0) - dt);
  const ph2 = B.hp < B.max * 0.5, spdK = B.slow > 0 ? 0.5 : 1;
  if (ph2 && !B.ph2) { B.ph2 = true; this.floaters.push({ x: B.x, y: B.y - 46, t: 2, text: 'YOU LEFT ME OUT THERE!' }); FX.doShake(5); sfx('keys'); }
  if (B.state === 'dash' || B.state === 'leap') {
    const mx = B.vx * dt * spdK, my = B.vy * dt * spdK;
    if (boxFree(B.x + mx, B.y, 6, 4)) B.x += mx; else B.st = 0;
    if (boxFree(B.x, B.y + my, 6, 4)) B.y += my; else B.st = 0;
    if (B.state === 'dash' && dist(B.x, B.y, p.x, p.y) < 16) { this.hurt(p.x - B.x, p.y - B.y, dist(B.x, B.y, p.x, p.y)); if (Math.random() < 0.4 && this.inv > 0) { this.grab = 0.8; this.floaters.push({ x: B.x, y: B.y - 46, t: 1.2, text: 'GOTCHA' }); } }
    if (B.st <= 0) {
      if (B.state === 'leap') { const n = ph2 ? 16 : 12; for (let i = 0; i < n; i++) { const a = i / n * TAU; this.ep.push({ x: B.x, y: B.y - 8, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, a: 0, life: 2.5 }); } FX.doShake(6); sfx('explode'); Parts.add(B.x, B.y, 20, ['#c5e1a5', '#fff', '#795548'], 80, 0.5); }
      B.state = 'idle'; B.st = ph2 ? 0.7 : 1.1;
    }
    return;
  }
  if (B.state === 'tele') { if (B.st <= 0) { const d = dist(B.x, B.y, p.x, p.y) || 1, sp = ph2 ? 250 : 200; B.vx = (p.x - B.x) / d * sp; B.vy = (p.y - B.y) / d * sp; B.state = B.next; B.st = B.next === 'leap' ? Math.min(0.7, d / sp) : 0.5; sfx('rumble'); } return; }
  const dx = p.x - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1;
  if (d > 30) { const s = (ph2 ? 36 : 28) * dt * spdK; if (boxFree(B.x + dx / d * s, B.y, 6, 4)) B.x += dx / d * s; if (boxFree(B.x, B.y + dy / d * s, 6, 4)) B.y += dy / d * s; }
  if (d < 16) this.hurt(dx, dy, d);
  if (B.st <= 0) {
    const r = Math.random();
    if (r < 0.3) { B.state = 'tele'; B.next = 'dash'; B.st = 0.6; }
    else if (r < 0.55) { B.state = 'tele'; B.next = 'leap'; B.st = 0.7; this.floaters.push({ x: B.x, y: B.y - 46, t: 1, text: 'SUPER STRENGTH!' }); }
    else if (r < 0.8) { for (let i = 0; i < (ph2 ? 3 : 1); i++) { const a = Math.atan2(p.y - 7 - (B.y - 14), p.x - B.x) + (i - (ph2 ? 1 : 0)) * 0.25; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, a: 0, life: 2.5, crate: true }); } sfx('hurt'); B.st = ph2 ? 0.9 : 1.4; }
    else if (this.en.length < 5) { for (let i = 0; i < 2; i++) this.spawnAt(B.x + rnd(-18, 18), B.y + rnd(-6, 10)); this.floaters.push({ x: B.x, y: B.y - 46, t: 1.5, text: 'KEYS! TO ME!' }); sfx('keys'); B.st = 1.6; }
    else B.st = 0.3;
  }
};
Combat.drawZC = function (g, cx, cy) {
  const B = this.boss, x = B.x - cx, y = B.y - cy;
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(Math.round(x - 10), Math.round(y - 2), 20, 3);
  if (B.state === 'tele' && Math.floor(B.st * 14) % 2) { g.fillStyle = 'rgba(255,0,0,0.45)'; g.beginPath(); g.arc(Math.round(x), Math.round(y - 14), 20, 0, TAU); g.fill(); }
  const P = World.player, side = Math.abs(P.x - B.x) > Math.abs(P.y - B.y), dd = side ? 'side' : (P.y < B.y ? 'up' : 'down');
  const hop = B.state === 'leap' ? -10 * Math.sin(Math.PI * clamp(1 - B.st / 0.7, 0, 1)) : 0;
  const img = B.flash > 0 ? SPR.keyHitBig : SPR.zcallum[dd][Math.floor(B.anim * 5) % 2];
  blit(g, img, x - 16, y - 32 + hop, side && P.x > B.x, 2);
  if (dd !== 'up' && Math.floor(B.anim * 3) % 2) { R(g, x - 6, y - 25 + hop, 3, 2, '#ffd54f'); R(g, x + 3, y - 25 + hop, 3, 2, '#ffd54f'); }
  blit(g, SPR.key, x + (P.x > B.x ? 6 : -22), y - 22 + hop);
};
