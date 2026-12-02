// ================= COMBAT: keys monsters, the shotgun, the Keys Ahmed boss =================
SPR.keyHitBig = mk(SP_TOP.down.concat(LEG_F[0]), { k: '#fff', h: '#fff', s: '#fff', e: '#fff', m: '#fff', w: '#fff', c: '#fff', g: '#fff', d: '#fff', b: '#fff' });
const CHANTS = ['KEYS KEYS KEYS', 'O ALGO', 'O ALGO O ALGO', 'keys... keys...', 'KEYS!'];
const Combat = {
  active: false, over: false, result: null, cfg: {}, hp: 0, maxHp: 0, inv: 0, cd: 0, t: 0, en: [], pel: [], ep: [], picks: [], floaters: [], boss: null, spawnT: 0, chantT: 0, kills: 0, _spoke: -99,
  start(cfg) {
    this.cfg = Object.assign({ armed: true, hp: 6, spawns: [], max: 8, rate: 2, dur: 0, noDamage: false }, cfg);
    Object.assign(this, { active: true, over: false, result: null, hp: this.cfg.hp, maxHp: this.cfg.hp, inv: 0, cd: 0, t: 0, en: [], pel: [], ep: [], picks: [], floaters: [], spawnT: 0.6, chantT: 1.5, boss: null, kills: 0 });
    if (cfg.boss) this.boss = { x: cfg.bx, y: cfg.by, hp: cfg.bossHp || 70, max: cfg.bossHp || 70, state: 'idle', st: 1.5, flash: 0, vx: 0, vy: 0, anim: 0 };
    for (const e of (cfg.initial || [])) this.spawnAt(e[0], e[1]);
  },
  stop() { this.active = false; this.over = false; this.result = null; this.en = []; this.pel = []; this.ep = []; this.picks = []; this.boss = null; this.floaters = []; if (World.player) World.player.blink = false; },
  spawnAt(x, y) { this.en.push({ x, y, hp: this.cfg.enemyHp || 3, flash: 0, anim: rnd(0, 3), kx: 0, ky: 0, spd: rnd(26, 40) * (this.cfg.speedMul || 1), wander: rnd(0, TAU) }); },
  update(dt) {
    if (!this.active || this.over) return;
    const p = World.player, c = this.cfg; this.t += dt; this.inv = Math.max(0, this.inv - dt); this.cd -= dt;
    p.blink = this.inv > 0 && !c.noDamage;
    if (c.spawns.length && this.en.length < c.max) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) { const s = pick(c.spawns), x = s[0] * TS + 8 + rnd(-4, 4), y = s[1] * TS + 10 + rnd(-4, 4); if (dist(x, y, p.x, p.y) > 36) { this.spawnAt(x, y); Parts.add(x, y - 6, 8, '#ffd54f', 40, 0.4); } this.spawnT = typeof c.rate === 'function' ? c.rate(this.t) : c.rate; }
    }
    if (c.armed && Input.held('a') && this.cd <= 0) this.fire();
    for (const e of this.en) {
      e.anim += dt; e.flash = Math.max(0, e.flash - dt);
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; let vx, vy;
      if (c.ambient && d > 85) { e.wander += rnd(-1, 1) * dt * 3; vx = Math.cos(e.wander) * e.spd * 0.5; vy = Math.sin(e.wander) * e.spd * 0.5; }
      else { vx = dx / d * e.spd; vy = dy / d * e.spd; }
      for (const o of this.en) { if (o === e) continue; const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy); if (od < 11 && od > 0) { vx += ox / od * 24; vy += oy / od * 24; } }
      const mx = (vx + e.kx) * dt, my = (vy + e.ky) * dt; e.kx *= 0.86; e.ky *= 0.86;
      if (boxFree(e.x + mx, e.y, 3, 2)) e.x += mx; else e.wander += 1.6;
      if (boxFree(e.x, e.y + my, 3, 2)) e.y += my; else e.wander += 1.6;
      if (d < 11) this.hurt(dx, dy, d);
    }
    this.chantT -= dt;
    if (this.chantT <= 0 && (this.en.length || this.boss)) {
      this.chantT = rnd(2.2, 4); const e = this.en.length ? pick(this.en) : this.boss;
      this.floaters.push({ x: e.x, y: e.y - (this.boss === e ? 44 : 22), t: 1.6, text: pick(CHANTS) });
      if (Math.random() < 0.5) sfx('keys');
      if (this.t - this._spoke > 10) { this._spoke = this.t; speak('keys keys keys. o algo. o algo.'); }
    }
    for (const f of this.floaters) { f.t -= dt; f.y -= dt * 8; } this.floaters = this.floaters.filter(f => f.t > 0);
    for (const q of this.pel) {
      q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; if (solidAt(q.x, q.y + 6)) q.life = 0;
      for (const e of this.en) if (q.life > 0 && Math.abs(e.x - q.x) < 7 && Math.abs(e.y - 7 - q.y) < 9) { q.life = 0; e.hp--; e.flash = 0.1; e.kx += q.vx * 0.45; e.ky += q.vy * 0.45; sfx('hit'); }
      if (this.boss && q.life > 0 && dist(q.x, q.y, this.boss.x, this.boss.y - 14) < 15) { q.life = 0; this.boss.hp--; this.boss.flash = 0.08; Parts.add(q.x, q.y, 2, '#ffd54f', 30, 0.2); }
    }
    this.pel = this.pel.filter(q => q.life > 0);
    for (const e of this.en) if (e.hp <= 0) {
      Parts.add(e.x, e.y - 7, 14, ['#e0b030', '#ffd54f', '#ffffff'], 70, 0.6); sfx('kill'); this.kills++;
      if (this.hp < this.maxHp && Math.random() < (c.heartChance || 0.12)) this.picks.push({ x: e.x, y: e.y, t: 10 });
      else if (c.weapon === 'blaster' && !c.freeAmmo && Math.random() < (c.ammoChance || 0.4)) this.picks.push({ x: e.x, y: e.y, t: 10, ammo: true });
    }
    this.en = this.en.filter(e => e.hp > 0);
    for (const k of this.picks) { k.t -= dt; if (dist(k.x, k.y, p.x, p.y) < 12) { k.t = 0; sfx('pickup'); if (k.ammo) { C2.ammo += 4; UI.toast('+4 ammo', '#ffd54f'); } else { this.hp = Math.min(this.maxHp, this.hp + 1); UI.toast('+1 heart', '#ff8a80'); } } }
    this.picks = this.picks.filter(k => k.t > 0);
    if (this.boss) { if (c.bossType === 'meshach') this.updMeshach(dt); else this.updBoss(dt); }
    for (const q of this.ep) { q.x += q.vx * dt; q.y += q.vy * dt; q.a += dt * 10; q.life -= dt; if (solidAt(q.x, q.y + 6)) q.life = 0; if (q.life > 0 && dist(q.x, q.y, p.x, p.y - 7) < 7) { q.life = 0; this.hurt(q.vx, q.vy, Math.hypot(q.vx, q.vy)); } }
    this.ep = this.ep.filter(q => q.life > 0);
    if (this.hp <= 0) { this.over = true; this.result = 'dead'; p.blink = false; }
    else if (c.dur && this.t >= c.dur) { this.over = true; this.result = 'time'; p.blink = false; }
    else if (this.boss && this.boss.hp <= 0) {
      this.over = true; this.result = 'win'; p.blink = false;
      Parts.add(this.boss.x, this.boss.y - 14, 50, ['#ffd54f', '#ffffff', '#e0b030', '#ff5252'], 130, 1.3); sfx('explode'); FX.doShake(7); FX.doFlash('#fff', 0.8);
      for (const e of this.en) Parts.add(e.x, e.y - 6, 10, '#ffd54f', 60, 0.5); this.en = []; this.ep = [];
    }
  },
  hurt(dx, dy, d) {
    if (this.inv > 0) return; const p = World.player; d = d || 1;
    for (let i = 0; i < 4; i++) moveActor(p, dx / d * 3, dy / d * 3);
    if (this.cfg.noDamage) { this.inv = 0.7; FX.doShake(2); sfx('hit'); return; }
    this.hp--; this.inv = 1.1; FX.doShake(4); FX.doFlash('#ff0000', 0.35); sfx('hurt');
  },
  target() {
    const p = World.player; let best = null, bd = 170;
    for (const e of this.en) { const d = dist(e.x, e.y, p.x, p.y); if (d < bd) { bd = d; best = { x: e.x, y: e.y - 7 }; } }
    if (this.boss) { const d = dist(this.boss.x, this.boss.y, p.x, p.y); if (d < bd + 40) best = { x: this.boss.x, y: this.boss.y - 14 }; }
    return best;
  },
  fire() {
    const p = World.player; this.cd = this.cfg.fireCd || 0.42; const t = this.target(); let a;
    if (t) { a = Math.atan2(t.y - (p.y - 8), t.x - p.x); p.dir = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) < 0 ? 'left' : 'right') : (Math.sin(a) < 0 ? 'up' : 'down'); }
    else a = { left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[p.dir] || 0;
    for (let i = 0; i < 5; i++) { const aa = a + (i - 2) * 0.13 + rnd(-0.04, 0.04), s = rnd(230, 260); this.pel.push({ x: p.x + Math.cos(a) * 8, y: p.y - 8 + Math.sin(a) * 8, vx: Math.cos(aa) * s, vy: Math.sin(aa) * s, life: 0.42 }); }
    Parts.add(p.x + Math.cos(a) * 12, p.y - 8 + Math.sin(a) * 12, 6, ['#fff59d', '#ff9800'], 50, 0.15); sfx('shoot'); FX.doShake(1.5);
  },
  updBoss(dt) {
    const B = this.boss, p = World.player; B.anim += dt; B.flash = Math.max(0, B.flash - dt); B.st -= dt; const ph2 = B.hp < B.max * 0.5;
    if (ph2 && !B.ph2) { B.ph2 = true; this.floaters.push({ x: B.x, y: B.y - 46, t: 2, text: 'O ALGO! O ALGO!' }); speak('o algo. o algo. keys keys keys'); FX.doShake(4); }
    if (B.state === 'dash') {
      const mx = B.vx * dt, my = B.vy * dt;
      if (boxFree(B.x + mx, B.y, 6, 4)) B.x += mx; else B.st = 0;
      if (boxFree(B.x, B.y + my, 6, 4)) B.y += my; else B.st = 0;
      if (dist(B.x, B.y, p.x, p.y) < 16) this.hurt(p.x - B.x, p.y - B.y, dist(B.x, B.y, p.x, p.y));
      if (B.st <= 0) { B.state = 'idle'; B.st = ph2 ? 0.7 : 1.1; } return;
    }
    if (B.state === 'tele') { if (B.st <= 0) { const d = dist(B.x, B.y, p.x, p.y) || 1, sp = ph2 ? 220 : 180; B.vx = (p.x - B.x) / d * sp; B.vy = (p.y - B.y) / d * sp; B.state = 'dash'; B.st = 0.55; sfx('keys'); } return; }
    const dx = p.x - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1;
    if (d > 40) { const s = (ph2 ? 26 : 18) * dt; if (boxFree(B.x + dx / d * s, B.y, 6, 4)) B.x += dx / d * s; if (boxFree(B.x, B.y + dy / d * s, 6, 4)) B.y += dy / d * s; }
    if (d < 16) this.hurt(dx, dy, d);
    if (B.st <= 0) {
      const r = Math.random();
      if (r < 0.3) { const n = ph2 ? 16 : 11; for (let i = 0; i < n; i++) { const a = i / n * TAU + B.anim; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, a: 0, life: 3 }); } sfx('keys'); B.st = ph2 ? 1.4 : 1.9; }
      else if (r < 0.55) { const a0 = Math.atan2(p.y - 7 - (B.y - 14), p.x - B.x); for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.2; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 105, vy: Math.sin(a) * 105, a: 0, life: 3 }); } sfx('shoot'); B.st = ph2 ? 1.1 : 1.6; }
      else if (r < 0.75 && this.en.length < 6) { for (let i = 0; i < (ph2 ? 3 : 2); i++) this.spawnAt(B.x + rnd(-18, 18), B.y + rnd(-6, 10)); this.floaters.push({ x: B.x, y: B.y - 46, t: 1.5, text: 'RISE, MY KEYS!' }); sfx('keys'); B.st = ph2 ? 1.5 : 2.1; }
      else { B.state = 'tele'; B.st = 0.75; }
    }
  },
  drawables(list, g, cx, cy) {
    if (!this.active) return;
    for (const e of this.en) list.push({ y: e.y, d: () => {
      const bob = Math.round(Math.abs(Math.sin(e.anim * 8)) * 2);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(Math.round(e.x - cx - 5), Math.round(e.y - cy - 1), 10, 2);
      blit(g, e.flash > 0 ? SPR.keyHit : SPR.key, e.x - cx - 8, e.y - cy - 17 - bob);
    } });
    for (const k of this.picks) list.push({ y: k.y, d: () => { if (k.t < 3 && Math.floor(k.t * 8) % 2) return; blit(g, k.ammo ? SPR.ammo : SPR.heart, k.x - cx - 3, k.y - cy - 9 + Math.sin(World.t * 5)); } });
    if (this.boss && this.boss.hp > 0 && this.cfg.bossType === 'meshach') { list.push({ y: this.boss.y, d: () => this.drawMeshach(g, cx, cy) }); }
    else if (this.boss && this.boss.hp > 0) { const B = this.boss; list.push({ y: B.y, d: () => {
      const x = B.x - cx, y = B.y - cy; g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(Math.round(x - 10), Math.round(y - 2), 20, 3);
      if (B.state === 'tele' && Math.floor(B.st * 14) % 2) { g.fillStyle = 'rgba(255,0,0,0.5)'; g.beginPath(); g.arc(Math.round(x), Math.round(y - 14), 20, 0, TAU); g.fill(); }
      const P = World.player, side = Math.abs(P.x - B.x) > Math.abs(P.y - B.y), dd = side ? 'side' : (P.y < B.y ? 'up' : 'down');
      const img = B.flash > 0 ? SPR.keyHitBig : SPR.keyahmed[dd][Math.floor(B.anim * 4) % 2];
      blit(g, img, x - 16, y - 32, side && P.x > B.x, 2); blit(g, SPR.crown, x - 5, y - 41, false, 2);
    } }); }
  },
  drawTop(g, cx, cy) {
    if (!this.active) return;
    for (const q of this.pel) R(g, q.x - cx, q.y - cy, 2, 2, '#fff59d');
    for (const q of this.ep) { if (q.bolt) { g.drawImage(SPR.bolt, Math.round(q.x - cx - 2), Math.round(q.y - cy - 2)); continue; } g.save(); g.translate(Math.round(q.x - cx), Math.round(q.y - cy)); g.rotate(q.a); g.drawImage(SPR.proj, -3, -2); g.restore(); }
    if (this.gunDrop) { const d = this.gunDrop; blit(g, SPR.blaster, d.x - cx - 5, d.y - cy - 8 + Math.sin(World.t * 4) * 2); if (Math.floor(World.t * 4) % 2) txt('GRAB IT!', d.x - cx, d.y - cy - 20, '#ffd54f', 6, 'center'); }
  },
  drawHUD() {
    if (!this.active) return;
    if (!this.cfg.noDamage) for (let i = 0; i < this.maxHp; i++) ctx.drawImage(i < this.hp ? SPR.heart : SPR.heartE, 5 + i * 10, 30, 8.5, 7.3);
    if (this.cfg.dur) { const k = clamp(this.t / this.cfg.dur, 0, 1); box(W / 2 - 62, 3, 124, 14); R(ctx, W / 2 - 59, 10, 118 * k, 5, '#ff9800'); txt(this.cfg.durLabel || 'HOLD THEM OFF', W / 2, 3.5, '#fff', 6, 'center'); }
    if (this.boss) { const B = this.boss; box(W / 2 - 82, 3, 164, 15); R(ctx, W / 2 - 79, 11, 158 * clamp(B.hp / B.max, 0, 1), 5, '#ffd54f'); txt(this.cfg.bossName || 'KEYS AHMED', W / 2, 3.5, '#ff5252', 6.5, 'center'); }
    if (this.cfg.weapon === 'blaster' && !this.cfg.freeAmmo) txt('AMMO ' + C2.ammo, 5, 40, C2.ammo > 5 ? '#ffd54f' : '#ff5252', 7);
    if (this.boss && this.cfg.bossType === 'meshach' && this.boss.phase === 'hack') { box(W / 2 - 82, 40, 164, 13); R(ctx, W / 2 - 79, 47, 158 * clamp(this.boss.hack / this.cfg.hackTime, 0, 1), 4, '#80deea'); txt('MARCUS IS HACKING THE GRAVITY - DODGE!', W / 2, 40.5, '#80deea', 5.5, 'center'); }
    for (const f of this.floaters) { ctx.globalAlpha = clamp(f.t * 2, 0, 1); txt(f.text, f.x - World.cam.x, f.y - World.cam.y, '#ffd54f', 7, 'center'); ctx.globalAlpha = 1; }
  }
};
