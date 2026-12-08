// ================= MESHACH (3D edition, chapter 2): take his guns off him one by one, then beat him =================
// He starts with four guns. Each one has its own attack. Firing heats the gun up, and so does every hit you land on him.
// When a gun overheats he drops it and shakes his hand: run over it to take it, and it's yours to shoot him with.
// With no guns left he comes at you with his fists.
if (!SPR.blaster) SPR.blaster = mk(['............', '.kkkkkkkk...', 'kbbbbbbbbkk.', 'kwccwccwcbbk', 'kbbbbbbbbkk.', '.kkkkggkk...', '.....kgk....', '.....kk.....'], { k: '#111', b: '#455a64', c: '#4fc3f7', w: '#e1f5fe', g: '#263238' });
const MESH_GUNS = ['blaster', 'freeze', 'rocket', 'minigun'];
const MESH_GUN_NAME = { blaster: 'BLASTER', freeze: 'FREEZE RAY', rocket: 'ROCKET LAUNCHER', minigun: 'MINIGUN' };
const MESH_TAUNT = { blaster: ['PEW PEW!', 'SIT DOWN!'], freeze: ['CHILL OUT!', 'FREEZE!'], rocket: ['INCOMING!', 'DUCK!'], minigun: ['NINE DAYS!!', 'SNACKS!!'] };
const MESH_TAKE = {
  blaster: ['thommas', 'Nice! Now shoot him with it!'],
  freeze: ['marcus', "That's the freeze ray. Keep his gun hot!"],
  rocket: ['thommas', 'ROCKETS! Careful in the cargo hold!'],
  minigun: ['marcus', "That's the last one! He's got nothing left!"]
};
{
  const _ub = Combat.updBoss, _st = Combat.start;
  Combat.start = function (cfg) {
    _st.call(this, cfg);
    if (cfg.bossType === 'meshach3' && this.boss) Object.assign(this.boss, { guns: MESH_GUNS.slice(), taken: 0, vh: 0, state: 'fight', st: 1.4, strafe: 1, aim: 0, rk: [], drop: null, burst: 0, burstT: 0, stream: 0, streamT: 0, hint: 0 });
  };
  Combat.meshTop = function () { return 100 - 20 * this.boss.taken; };
  Combat.meshHeat = function () { const B = this.boss; return B.guns.length ? clamp(B.vh + (this.meshTop() - B.hp) / 20, 0, 1) : 0; };
  Combat.updBoss = function (dt) {
    if (this.cfg.bossType !== 'meshach3') return _ub.call(this, dt);
    const B = this.boss, p = World.player, mad = this.cfg.angry ? 1.2 : 1, rage = 1 + B.taken * 0.12;
    B.anim += dt; B.flash = Math.max(0, B.flash - dt); B.st -= dt; B.armor = 1;
    // the fight stays in the cargo hold: nobody leaves through the door at the top
    const keep = (o) => { o.x = clamp(o.x, 2 * TS + 5, 11 * TS - 5); o.y = clamp(o.y, 16 * TS + 10, 26 * TS - 3); };
    keep(B); keep(p);
    for (const id of ['thommas', 'marcus']) { const n = World.npcs[id]; if (n && n.bubble) { n.bubble.t -= dt; if (n.bubble.t <= 0) n.bubble = null; } }
    const top = this.meshTop(), armed = B.guns.length > 0, floor = armed ? top - 20 : 0;
    if (armed) B.hp = Math.max(B.hp, floor + 0.01);
    const dx = p.x - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1;
    const aimAt = () => Math.atan2(p.y - 7 - (B.y - 10), p.x - B.x);
    const shot = (a, s, o) => this.ep.push(Object.assign({ x: B.x, y: B.y - 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: 0, life: 3, bolt: true }, o || {}));
    const walk = (vx, vy) => { B.moving = Math.hypot(vx, vy) > 0.01; if (boxFree(B.x + vx, B.y, 6, 4)) B.x += vx; if (boxFree(B.x, B.y + vy, 6, 4)) B.y += vy; };
    const say = (text) => this.floaters.push({ x: B.x, y: B.y - 30, t: 1.1, text });

    // his rockets: slow, they turn towards you, and burst into shrapnel
    for (const r of B.rk) {
      const want = Math.atan2(p.y - 7 - r.y, p.x - r.x), cur = Math.atan2(r.vy, r.vx), turn = clamp(Math.atan2(Math.sin(want - cur), Math.cos(want - cur)), -1.3 * dt, 1.3 * dt), a = cur + turn, sp = Math.hypot(r.vx, r.vy);
      r.vx = Math.cos(a) * sp; r.vy = Math.sin(a) * sp; r.x += r.vx * dt; r.y += r.vy * dt; r.life -= dt;
      if (Math.random() < dt * 30) Parts.add(r.x, r.y, 1, ['#9e9e9e', '#ff9800'], 12, 0.5);
      if (r.life <= 0 || solidAt(r.x, r.y + 6) || dist(r.x, r.y, p.x, p.y - 7) < 10) {
        r.life = 0; Parts.add(r.x, r.y, 24, ['#ff9800', '#ffd54f', '#fff', '#5d4037'], 80, 0.6); sfx('explode'); FX.doShake(4);
        if (dist(r.x, r.y, p.x, p.y - 7) < 22) this.hurt(p.x - r.x, p.y - r.y, dist(r.x, r.y, p.x, p.y));
        for (let i = 0; i < 8; i++) { const aa = i / 8 * TAU; this.ep.push({ x: r.x - Math.cos(aa) * 4, y: r.y - Math.sin(aa) * 4, vx: Math.cos(aa) * 85, vy: Math.sin(aa) * 85, a: 0, life: 1.2, col: '#ffab40', sz: 0.16 }); }
      }
    }
    B.rk = B.rk.filter(r => r.life > 0);

    // a dropped gun: grab it before he picks it back up
    if (B.drop) {
      const g = B.drop; g.t -= dt;
      if (dist(g.x, g.y, p.x, p.y) < 13) return this.meshTake();
      if (g.t <= 0) { B.drop = null; B.state = 'fight'; B.vh = 0; B.hp = Math.min(top, floor + 10); B.st = 0.8; say('MINE!'); sfx('pickup'); UI.toast('Too slow! He grabbed it back.', '#ff8a80'); }
    }

    if (B.state === 'hot') { B.moving = false; B.owT = (B.owT || 0) - dt; if (B.owT <= 0) { B.owT = 1.3; say(pick(['OW OW OW!', 'HOT HOT HOT!', 'MY HANDS!'])); } return; }

    // ---- no guns left: fists ----
    if (!armed) {
      if (B.state === 'dash') {
        walk(B.vx * dt, B.vy * dt); B.st2 -= dt;
        if (d < 15) this.hurt(dx, dy, d);
        if (B.st2 <= 0) { B.state = 'fists'; B.st = 1.0 / mad; }
        return;
      }
      if (B.state === 'tele') { B.moving = false; if (B.st <= 0) { const sp = 190 * mad; B.vx = dx / d * sp; B.vy = dy / d * sp; B.state = 'dash'; B.st2 = 0.5; sfx('rumble'); } return; }
      const s = 30 * mad * dt; walk(dx / d * s, dy / d * s);
      if (d < 15) this.hurt(dx, dy, d);
      if (B.st <= 0) { B.state = 'tele'; B.st = 0.55; say(pick(['COME HERE!', 'NINE DAYS!', 'SNACKS!!', 'STAND STILL!'])); }
      return;
    }

    // ---- armed: keep a fighting distance and strafe ----
    const gun = B.guns[0];
    if (this.meshHeat() >= 1) {
      B.state = 'hot'; B.st = 0; B.owT = 1.0; B.burst = 0; B.stream = 0; B.moving = false;
      let gx = B.x + dx / d * 16, gy = B.y + dy / d * 16; if (!boxFree(gx, gy, 3, 2)) { gx = B.x; gy = B.y + 2; }
      B.drop = { x: gx, y: gy, g: gun, t: 3.4 }; say('OVERHEATED!'); sfx('explode'); FX.doShake(3);
      Parts.add(B.x, B.y - 14, 18, ['#ff5252', '#ff9800', '#fff'], 70, 0.6);
      UI.toast(B.hint++ ? 'Grab the ' + MESH_GUN_NAME[gun].toLowerCase() + '!' : "MARCUS: His gun's overheated! GRAB IT!", '#80cbc4');
      return;
    }
    if (B.stream <= 0) {
      if (Math.random() < dt * 0.5) B.strafe *= -1;
      const want = d > 75 ? 1 : d < 42 ? -1 : 0, s = 26 * rage * dt;
      walk((dx / d * want - dy / d * B.strafe * 0.7) * s, (dy / d * want + dx / d * B.strafe * 0.7) * s);
    } else B.moving = false;

    // bursts and streams that run over several frames
    if (B.burst > 0) { B.burstT -= dt; if (B.burstT <= 0) { B.burst--; B.burstT = 0.13; shot(aimAt() + rnd(-0.07, 0.07), 125 * mad, { col: '#4fc3f7' }); Snd.tone(1200, 0.06, 'square', 0.08, 300); } }
    if (B.stream > 0) {
      B.stream -= dt; B.streamT -= dt; B.vh += dt * 0.2; const want = aimAt(), da = Math.atan2(Math.sin(want - B.aim), Math.cos(want - B.aim)); B.aim += clamp(da, -1.25 * mad * dt, 1.25 * mad * dt);
      if (B.streamT <= 0) { B.streamT = 0.065; shot(B.aim + rnd(-0.07, 0.07), 150, { col: '#ffd54f', sz: 0.14, life: 2 }); Snd.tone(rnd(300, 380), 0.03, 'sawtooth', 0.05); }
      if (B.stream <= 0) { B.vh += 0.15; B.st = 1.0 / mad; }
      return;
    }
    if (B.st > 0 || B.burst > 0) return;
    if (Math.random() < 0.35) say(pick(MESH_TAUNT[gun]));
    if (gun === 'blaster') {
      if (Math.random() < 0.6) { B.burst = 3; B.burstT = 0; } else { const a0 = aimAt(); for (let i = -2; i <= 2; i++) shot(a0 + i * 0.2, 100 * mad, { col: '#4fc3f7' }); Snd.tone(900, 0.1, 'square', 0.1, 200); }
      B.vh += 0.2; B.st = 1.1 / mad / rage;
    } else if (gun === 'freeze') {
      const a0 = aimAt(); for (let i = 0; i < 10; i++) shot(a0 + rnd(-0.5, 0.5), rnd(85, 120) * mad, { col: '#b3e5fc', life: 1.0, sz: 0.18 }); Snd.noise(0.3, 0.08, 3000, 'highpass');
      B.vh += 0.2; B.st = 1.2 / mad / rage;
    } else if (gun === 'rocket') {
      const a0 = aimAt(); B.rk.push({ x: B.x + Math.cos(a0) * 8, y: B.y - 10 + Math.sin(a0) * 8, vx: Math.cos(a0) * 72 * mad, vy: Math.sin(a0) * 72 * mad, life: 3.2 }); sfx('rumble'); FX.doShake(2);
      B.vh += 0.25; B.st = 1.7 / mad / rage;
    } else if (gun === 'minigun') {
      B.stream = 1.8; B.streamT = 0.35; B.aim = aimAt() + (Math.random() < 0.5 ? -0.8 : 0.8); Snd.tone(120, 0.3, 'sawtooth', 0.06, 400);
    }
  };
  // you walk over a dropped gun: it's yours
  Combat.meshTake = function () {
    const B = this.boss, g = B.drop.g, p = World.player; B.drop = null;
    B.guns.shift(); B.taken++; B.hp = this.meshTop(); B.vh = 0; B.st = 1.4; B.burst = 0; B.stream = 0;
    Arms.owned.push(g); Arms.equip(g); if (g === 'rocket') Arms.rockets = 99; Arms.sync();
    this.cfg.armed = true; p.gun = true; this.cd = 0.25;
    sfx('pickup'); FX.doFlash('#ffd54f', 0.3); Parts.add(p.x, p.y - 10, 16, ['#ffd54f', '#fff'], 60, 0.5);
    if (this.hp < this.maxHp) this.picks.push({ x: B.x, y: B.y + 4, t: 8 });
    const first = B.taken === 1, sw = Arms.owned.length > 1 ? (Input.touch ? ' Tap GUN to switch.' : ' C switches guns.') : '';
    UI.toast(`You took his ${MESH_GUN_NAME[g]}!` + (first ? (Input.touch ? ' Tap FIRE to shoot him!' : ' Hold Z/Space to shoot him!') : sw), '#ffd54f');
    const [who, line] = MESH_TAKE[g], n = World.npcs[who]; if (n) n.bubble = { text: line, t: 2.6 };
    if (B.guns.length) { B.state = 'fight'; this.floaters.push({ x: B.x, y: B.y - 30, t: 1.2, text: pick(['HEY! GIVE IT BACK!', "THAT'S MINE!", 'OI!']) }); }
    else { B.state = 'fists'; B.st = 1.6; this.floaters.push({ x: B.x, y: B.y - 30, t: 1.6, text: 'FINE. FISTS.' }); Music.play('boss'); UI.toast('He is out of guns. Finish him!', '#ff8a80'); }
  };

  // ---- 3D: Meshach, the gun in his hands, the guns still on his back, the dropped gun and his rockets ----
  Combat.draw3 = function (V, bx, bz, face) {
    const B = this.boss, sc = 1.1, hot = B.state === 'hot', armed = B.guns.length > 0, h = this.meshHeat();
    const arm = hot ? -0.3 + Math.sin(V.t * 28) * 0.6 : !armed ? (B.state === 'dash' ? -1.55 : B.state === 'tele' ? -2.4 : -0.9 + Math.sin(V.t * 9) * 0.45) : -1.2;
    V.drawPerson('meshach', bx, bz, face, { scale: sc, swing: B.moving ? Math.sin(V.t * 9) * 0.5 : hot ? Math.sin(V.t * 20) * 0.4 : 0, armUp: arm, tint: B.flash > 0 ? [1, 1, 1, 0.45] : null });
    const base = M4.chain(M4.T(bx, 0, bz), M4.RY(-face), M4.S(sc));
    if (armed && !hot) {
      const kick = (B.burst > 0 || B.stream > 0) ? Math.sin(V.t * 60) * 0.02 : 0;
      V.drawMesh(Models.gunW(B.guns[0]), M4.chain(base, M4.T(0.5 + kick, 1.17, 0), M4.RY(-Math.PI / 2), M4.S(1.6)), h > 0.05 ? [1, 1 - h * 0.65, 1 - h * 0.75, h * 0.3] : null);
    }
    // the rest are slung across his back
    B.guns.slice(hot ? 0 : 1).forEach((g, i) => V.drawMesh(Models.gunW(g), M4.chain(base, M4.T(-0.3, 0.95 + i * 0.05, -0.16 + i * 0.13), M4.RX(Math.PI / 2 + (i % 2 ? 0.35 : -0.35)), M4.S(1.25))));
    if (h > 0.6 && armed && !hot) for (let i = 0; i < 2; i++) if (Math.random() < 0.3) Parts.add(B.x + Math.cos(face) * 8, B.y - 4 + Math.sin(face) * 8, 1, ['#bdbdbd', '#eeeeee'], 10, 0.6);
  };
  Combat.drawBB3 = function (V) {
    const B = this.boss; if (!B || this.cfg.bossType !== 'meshach3') return;
    for (const r of B.rk) { V.drawMesh(Models.gunW('rocket'), M4.chain(M4.T(r.x * U3, 1.3, r.y * U3), M4.RY(-Math.atan2(r.vy, r.vx) - Math.PI / 2), M4.S(0.7))); V.bb(r.x * U3, 1.3, r.y * U3, 0.3, [1, 0.6, 0.15, 0.9]); }
    if (B.drop) {
      const g = B.drop, x = g.x * U3, z = (g.y - 4) * U3, blink = g.t < 1.2 && Math.floor(g.t * 8) % 2;
      V.drawMesh(Models.gunW(g.g), M4.chain(M4.T(x, 0.45 + Math.sin(V.t * 4) * 0.08, z), M4.RY(V.t * 2), M4.S(1.6)), [1, 0.55, 0.45, 0.25]);
      if (!blink) { V.bb(x, 0.5, z, 0.7, [1, 0.85, 0.3, 0.35]); for (let i = 0; i < 6; i++) { const k = (V.t * 0.8 + i / 6) % 1; V.bb(x, 0.1 + k * 2.2, z, 0.12 * (1 - k) + 0.04, [1, 0.85, 0.3, 0.8 * (1 - k)]); } }
    }
  };

  // ---- HUD: his guns (crossed out as you take them) and how hot the current one is ----
  const _dh = Combat.drawHUD;
  Combat.drawHUD = function () {
    _dh.call(this);
    if (!this.active || this.cfg.bossType !== 'meshach3' || !this.boss) return;
    const B = this.boss, x0 = W / 2 - 64;
    box(x0, 20, 128, 22);
    MESH_GUNS.forEach((g, i) => {
      const img = SPR[GUNS[g].spr], cx = x0 + 16 + i * 32, gone = !B.guns.includes(g), cur = B.guns[0] === g && B.state !== 'hot', drop = B.drop && B.drop.g === g;
      ctx.globalAlpha = gone ? 0.25 : drop ? (Math.floor(this.t * 6) % 2 ? 1 : 0.4) : 1;
      if (img) ctx.drawImage(img, Math.round(cx - img.width), 24, img.width * 2, img.height * 2);
      ctx.globalAlpha = 1;
      if (gone) { ctx.strokeStyle = '#66bb6a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - 9, 25); ctx.lineTo(cx + 9, 37); ctx.stroke(); }
      if (cur) { const h = this.meshHeat(); R(ctx, cx - 11, 39, 22, 2, '#263238'); R(ctx, cx - 11, 39, 22 * h, 2, h > 0.75 ? '#ff5252' : '#ff9800'); }
    });
    if (B.drop) {
      const v = View3D.project(B.drop.x * U3, 1.25, (B.drop.y - 4) * U3);
      if (v.z > 0.3 && Math.floor(this.t * 5) % 2) txt('GRAB IT!', v.x, v.y - 6, '#ffd54f', 7, 'center');
    }
  };
}
