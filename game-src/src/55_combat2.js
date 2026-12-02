// ================= 2019 COMBAT: the blaster, Meshach, and sneaking past Keys =================
{
  const _start = Combat.start, _stop = Combat.stop, _fire = Combat.fire;
  Combat.start = function (cfg) { this.gunDrop = null; _start.call(this, cfg); if (this.boss && cfg.bossType === 'meshach') Object.assign(this.boss, { phase: 'hack', hack: 0, vx: 0, vy: 0, knockT: 3 }); };
  Combat.stop = function () { _stop.call(this); this.gunDrop = null; Story.zeroG = false; };
  Combat.fire = function () {
    if (this.cfg.weapon !== 'blaster') return _fire.call(this);
    const p = World.player;
    if (!this.cfg.freeAmmo && C2.ammo <= 0) {
      this.cd = 0.4; Snd.tone(200, 0.05, 'square', 0.08);
      if (!this._noAmmo || this.t - this._noAmmo > 2.5) { this._noAmmo = this.t; UI.toast('Out of ammo! Keys sometimes drop some.', '#ff8a80'); }
      return;
    }
    if (!this.cfg.freeAmmo) C2.ammo--;
    this.cd = 0.22; const t = this.target(); let a;
    if (t) { a = Math.atan2(t.y - (p.y - 8), t.x - p.x); p.dir = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) < 0 ? 'left' : 'right') : (Math.sin(a) < 0 ? 'up' : 'down'); }
    else a = { left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[p.dir] || 0;
    const aa = a + rnd(-0.05, 0.05);
    this.pel.push({ x: p.x + Math.cos(a) * 8, y: p.y - 8 + Math.sin(a) * 8, vx: Math.cos(aa) * 290, vy: Math.sin(aa) * 290, life: 0.55 });
    Parts.add(p.x + Math.cos(a) * 11, p.y - 8 + Math.sin(a) * 11, 4, ['#b3e5fc', '#4fc3f7'], 40, 0.12);
    Snd.tone(1200, 0.08, 'square', 0.1, 300); FX.doShake(0.8);
  };
}

// ---- Meshach ----
Combat.updMeshach = function (dt) {
  const B = this.boss, p = World.player, c = this.cfg;
  B.anim += dt; B.flash = Math.max(0, B.flash - dt); B.st -= dt;
  const dx = p.x - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1;
  if (B.phase === 'hack') {
    B.hack += dt;
    const want = d > 70 ? 1 : d < 46 ? -1 : 0, s = 24 * dt;
    const mx = dx / d * s * want + (-dy / d) * s * 0.6, my = dy / d * s * want + (dx / d) * s * 0.6;
    if (boxFree(B.x + mx, B.y, 6, 4)) B.x += mx; if (boxFree(B.x, B.y + my, 6, 4)) B.y += my;
    if (B.hack >= c.hackTime) {
      B.phase = 'float'; Story.zeroG = true; B.knockT = 2.5; B.vx = rnd(-40, 40); B.vy = rnd(-30, 30);
      sfx('flicker'); FX.doFlash('#80deea', 0.4); UI.toast('GRAVITY OFF! Marcus did it!', '#80deea');
      this.floaters.push({ x: B.x, y: B.y - 44, t: 2, text: 'WHOA WHOA WHOA-' });
    }
  } else {
    B.x += B.vx * dt; B.y += B.vy * dt;
    if (!boxFree(B.x, B.y, 6, 4)) { B.x -= B.vx * dt * 2; B.y -= B.vy * dt * 2; B.vx *= -0.9; B.vy *= -0.9; }
    B.vx += dx / d * 14 * dt; B.vy += dy / d * 14 * dt; const sp = Math.hypot(B.vx, B.vy); if (sp > 55) { B.vx *= 55 / sp; B.vy *= 55 / sp; }
    if (B.phase === 'float' && !this.gunDrop) {
      B.knockT -= dt;
      if (B.knockT <= 0) {
        this.floaters.push({ x: B.x, y: B.y - 44, t: 1.6, text: 'THOMMAS BOOSTS IN!' }); FX.doShake(5); sfx('hurt'); B.flash = 0.25; B.vx += rnd(-70, 70); B.vy += rnd(-50, 50);
        let gx = B.x + rnd(-36, 36), gy = B.y + rnd(-10, 26), tries = 0;
        while (!boxFree(gx, gy, 4, 3) && tries++ < 20) { gx = B.x + rnd(-30, 30); gy = B.y + rnd(-10, 20); }
        this.gunDrop = { x: gx, y: gy };
      }
    }
  }
  if (this.gunDrop && dist(p.x, p.y, this.gunDrop.x, this.gunDrop.y) < 13) {
    this.gunDrop = null; c.armed = true; c.weapon = 'blaster'; c.freeAmmo = true; p.gun = true; p.gunImg = SPR.blaster; B.phase = 'shoot'; B.st = 1;
    C2.status.callum = 'alive'; sfx('pickup'); UI.toast(Input.touch ? 'Got a blaster! Hold FIRE!' : 'Got a blaster! Hold A to shoot!', '#ffd54f');
  }
  if (d < 15) this.hurt(dx, dy, d);
  if (B.st <= 0) {
    const shots = B.phase === 'shoot' ? 5 : 3, a0 = Math.atan2(p.y - 7 - (B.y - 14), p.x - B.x);
    if (B.phase === 'float' && Math.random() < 0.4) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + B.anim; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, a: 0, life: 3, bolt: true }); } }
    else for (let i = 0; i < shots; i++) { const a = a0 + (i - (shots - 1) / 2) * 0.22; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 105, vy: Math.sin(a) * 105, a: 0, life: 3, bolt: true }); }
    Snd.tone(700, 0.1, 'square', 0.1, 200);
    if (Math.random() < 0.25) this.floaters.push({ x: B.x, y: B.y - 44, t: 1.4, text: pick(['NINE DAYS!', 'MY SNACKS!', 'IN A SUITCASE!', 'BACKUP?!']) });
    B.st = B.phase === 'shoot' ? 1.2 : B.phase === 'float' ? 1.4 : 1.1;
  }
  if (B.hp <= B.max * 0.25) { this.over = true; this.result = 'team'; this.ep = []; World.player.blink = false; }
};
Combat.drawMeshach = function (g, cx, cy) {
  const B = this.boss, x = B.x - cx, y = B.y - cy + (B.phase !== 'hack' ? Math.sin(B.anim * 2) * 3 : 0);
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(Math.round(x - 10), Math.round(B.y - cy - 2), 20, 3);
  const P = World.player, side = Math.abs(P.x - B.x) > Math.abs(P.y - B.y), dd = side ? 'side' : (P.y < B.y ? 'up' : 'down');
  const img = B.flash > 0 ? SPR.keyHitBig : SPR.meshach[dd][Math.floor(B.anim * 4) % 2];
  if (B.phase !== 'hack') { g.save(); g.translate(Math.round(x), Math.round(y - 16)); g.rotate(Math.sin(B.anim * 1.5) * 0.25); g.drawImage(img, -16, -16, 32, 32); g.restore(); }
  else blit(g, img, x - 16, y - 32, side && P.x > B.x, 2);
  const guns = B.phase === 'shoot' ? 2 : 3;
  for (let i = 0; i < guns; i++) blit(g, SPR.blaster, x - 16 + i * 8, y - 20 - (i % 2) * 4, P.x < B.x);
};

// ---- sneaking through the 2017 wreck ----
const Stealth = {
  active: false, keys: [], alert: 0, caught: false, chase: false, t: 0, beatT: 0, hiding: false,
  start(defs) {
    this.active = true; this.alert = 0; this.caught = false; this.chase = false; this.t = 0; this.hiding = false;
    this.keys = defs.map(d => ({ x: d.path[0].x, y: d.path[0].y, path: d.path, i: 1 % d.path.length, spd: d.spd || 20, sleep: !!d.sleep, wait: 0, anim: rnd(0, 3), spot: 0 }));
  },
  stop() { this.active = false; this.keys = []; this.alert = 0; this.chase = false; },
  wake() { this.chase = true; for (const k of this.keys) { k.sleep = false; k.spd = rnd(38, 46); } },
  update(dt) {
    if (!this.active) return; const p = World.player; this.t += dt; let seen = false;
    for (const k of this.keys) {
      k.anim += dt; k.spot = Math.max(0, k.spot - dt);
      let tx = null, ty = null;
      if (this.chase) { tx = p.x; ty = p.y; }
      else if (!k.sleep) {
        if (k.wait > 0) k.wait -= dt;
        else { const q = k.path[k.i]; tx = q.x; ty = q.y; if (dist(k.x, k.y, q.x, q.y) < 2) { k.i = (k.i + 1) % k.path.length; k.wait = 0.8; tx = null; } }
      }
      if (tx != null) {
        const dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy) || 1, s = Math.min(d, k.spd * dt);
        if (boxFree(k.x + dx / d * s, k.y, 3, 2)) k.x += dx / d * s; else if (this.chase) k.y += Math.sign(dy || 1) * s;
        if (boxFree(k.x, k.y + dy / d * s, 3, 2)) k.y += dy / d * s; else if (this.chase) k.x += Math.sign(dx || 1) * s;
      }
      const d = dist(k.x, k.y, p.x, p.y);
      if (this.chase) { if (d < 10) this.caught = true; continue; }
      if (p.hidden) continue;
      const R0 = k.sleep ? 15 : 42;
      if (d < R0) { seen = true; k.spot = 0.4; this.alert += dt * (d < 18 ? 2.6 : 1.0); }
    }
    if (!seen) this.alert = Math.max(0, this.alert - dt * 0.45);
    if (!this.chase && this.alert >= 1) this.caught = true;
    this.beatT -= dt;
    if ((this.alert > 0.25 || this.chase) && this.beatT <= 0) { sfx('heart'); this.beatT = this.chase ? 0.45 : 0.9 - this.alert * 0.4; }
  },
  drawables(list, g, cx, cy) {
    if (!this.active) return;
    for (const k of this.keys) list.push({ y: k.y, d: () => {
      const bob = k.sleep ? 0 : Math.round(Math.abs(Math.sin(k.anim * 7)) * 2);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(Math.round(k.x - cx - 5), Math.round(k.y - cy - 1), 10, 2);
      if (k.sleep) blit(g, SPR.key, k.x - cx - 8, k.y - cy - 14);
      else blit(g, SPR.key, k.x - cx - 8, k.y - cy - 17 - bob);
    } });
  },
  afterDark(g, cx, cy) {
    if (!this.active) return; const p = World.player;
    for (const k of this.keys) {
      const x = Math.round(k.x - cx), y = Math.round(k.y - cy);
      if (dist(k.x, k.y, p.x, p.y) < 150) { R(g, x - 4, y - (k.sleep ? 9 : 12), 2, 2, '#ff2a2a'); R(g, x + 2, y - (k.sleep ? 9 : 12), 2, 2, '#ff2a2a'); }
      if (k.sleep && Math.floor(this.t * 1.5 + k.anim) % 3 === 0) txt('z', x + 6, y - 20, '#9fa8da', 6, 'left', null);
      if (k.spot > 0) txt('!', x, y - 28, '#ff5252', 10, 'center');
    }
  },
  drawHUD() {
    if (!this.active) return;
    if (this.chase) { if (Math.floor(this.t * 4) % 2) txt('RUN! BACK TO THE MASA TWO!', W / 2, 32, '#ff5252', 8, 'center'); return; }
    if (this.alert > 0.02) { box(W / 2 - 50, 30, 100, 11, 'rgba(40,6,6,0.85)', '#ff5252'); R(ctx, W / 2 - 47, 34, 94 * clamp(this.alert, 0, 1), 4, '#ff5252'); }
    if (World.player.hidden) txt(Input.touch ? 'Hiding... tap to get out' : 'Hiding... press A to get out', W / 2, 44, '#9fa8da', 7, 'center');
  }
};
{
  const _draw = Combat.drawables;
  Combat.drawables = function (list, g, cx, cy) { _draw.call(this, list, g, cx, cy); Stealth.drawables(list, g, cx, cy); };
}
