// ---- the ships, outside (for the flying minigame) ----
function drawShip2(g, x, y, t, o = {}) { // MASA Two: orange stripes, teal nose
  drawShip(g, x, y, t, Object.assign({ pod1: false, pod2: false }, o));
  x = Math.round(x); y = Math.round(y);
  poly(g, '#26a69a', [x + 54, y + 8, x + 74, y + 15, x + 54, y + 22]);
  R(g, x + 8, y + 12, 10, 2, '#ff7043'); R(g, x, y + 17, 54, 1, '#ff7043');
  R(g, x + 40, y + 9, 1, 12, '#cfd8dc');
}
function drawWreck(g, x, y, t) { // the frozen 2017 ship
  drawShip(g, x, y, t, { pod1: false, hole: true, noFlame: true });
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = 'rgba(180,220,255,0.35)'; g.fillRect(x - 4, y + 6, 80, 18);
  for (let i = 0; i < 10; i++) R(g, x + hash(i, 4) * 70, y + 6 + hash(i, 5) * 18, 3, 1, '#e3f2fd');
  if (Math.floor(t * 2) % 2) R(g, x + 66, y + 14, 2, 2, '#ff5252');
}
function drawJupiter(g, cx, cy, r) {
  g.fillStyle = '#d7a86e'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
  const bands = ['#e8c99a', '#b9804a', '#f0dcb8', '#a8693a', '#e6c290', '#c78f57'];
  for (let i = -6; i < 6; i++) R(g, cx - r, cy + i * r * 0.18, r * 2, r * 0.12, bands[(i + 12) % bands.length]);
  g.fillStyle = '#b5432c'; g.beginPath(); g.ellipse(cx + r * 0.3, cy + r * 0.35, r * 0.2, r * 0.11, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(cx + r * 0.45, cy - r, r, r * 2);
  g.restore();
}

// ================= 2019 MINIGAMES: flying the ship, the vending machine =================
const FLY_THEMES = {
  junk: { bg: '#05060f', speed: 80, rate: 0.75, kinds: ['junk', 'junk', 'rock'], keys: 0, pickups: 0.3 },
  belt: { bg: '#07060c', speed: 95, rate: 0.55, kinds: ['rock', 'rock', 'rock', 'junk'], keys: 0, pickups: 0.25 },
  rings: { bg: '#05060f', speed: 100, rate: 0.5, kinds: ['ice', 'ice', 'rock'], keys: 0.35, pickups: 0.15, saturn: true },
  swarm: { bg: '#0a0408', speed: 100, rate: 0.55, kinds: ['ice'], keys: 0.5, pickups: 0.1, saturn: true, maxHits: 6 },
  endless: { bg: '#05060f', speed: 75, rate: 0.9, kinds: ['rock', 'junk', 'ice'], keys: 0.2, pickups: 0.35 }
};
const FLY_SHIP = { x: 34, w: 38, h: 15 };
MG.fly = {
  init(o) {
    o.th = FLY_THEMES[o.theme] || FLY_THEMES.junk; o.y = 90; o.vy = 0; o.t = 0; o.ob = []; o.shots = []; o.spawnT = 1; o.hits = 0; o.inv = 0; o.cd = 0; o.kills = 0;
    o.dur = o.dur || 30; o.maxHits = o.maxHits || o.th.maxHits || 4; o.pulse = 0;
    if (o.endless) { o.hull = 100; o.fuel = 100; o.days = 1; o.dayT = 0; o.score = 0; o.dur = 0; }
    o.canShoot = o.th.keys > 0 || o.endless;
  },
  spawn(o) {
    const th = o.th, lvl = o.endless ? Math.min(1.8, 1 + o.days * 0.06) : 1;
    if (Math.random() < th.pickups) { const kind = o.endless ? pick(['fuel', 'fuel', 'repair']) : 'fuel'; o.ob.push({ x: 336, y: rnd(26, 168), r: 5, vx: -th.speed * 0.8, kind, pick: true }); }
    else if (Math.random() < th.keys * (o.endless ? Math.min(1, 0.4 + o.days * 0.05) : 1)) o.ob.push({ x: 336, y: rnd(26, 168), r: 7, vx: -th.speed * 0.7 * lvl, kind: 'key', hp: 2, a: rnd(0, TAU) });
    else { const k = pick(th.kinds), r = k === 'junk' ? rnd(5, 8) : k === 'ice' ? rnd(4, 9) : rnd(6, 12); o.ob.push({ x: 340, y: rnd(24, 170), r, vx: -th.speed * rnd(0.8, 1.25) * lvl, vy: rnd(-8, 8), kind: k, rot: rnd(0, TAU), spin: rnd(-2, 2) }); }
  },
  update(o, dt) {
    o.t += dt; o.inv = Math.max(0, o.inv - dt); o.cd -= dt; o.pulse = Math.max(0, o.pulse - dt);
    let up = Input.held('up'), down = Input.held('down'), fire = Input.held('a');
    const P = Input.ptr;
    let target = null;
    if (P.down) { if (P.x < 220) target = P.y; else fire = true; }
    Input.taps.length = 0;
    if (target != null) { o.vy = clamp((target - o.y) * 6, -140, 140); }
    else { const ax = Input.axis(); o.vy = (down ? 120 : up ? -120 : ax.y * 120); }
    o.y = clamp(o.y + o.vy * dt, 24, 168);
    if (o.canShoot && fire && o.cd <= 0) { o.cd = 0.22; o.shots.push({ x: FLY_SHIP.x + 38, y: o.y, vx: 260 }); Snd.tone(900, 0.05, 'square', 0.06, 400); }
    o.spawnT -= dt;
    if (o.spawnT <= 0) { this.spawn(o); const r = o.th.rate * (o.endless ? Math.max(0.45, 1 - o.days * 0.04) : 1); o.spawnT = rnd(r * 0.6, r * 1.3); }
    for (const s of o.shots) s.x += s.vx * dt;
    o.shots = o.shots.filter(s => s.x < 330);
    const sx = FLY_SHIP.x + FLY_SHIP.w / 2;
    for (const b of o.ob) {
      b.x += b.vx * dt; b.y += (b.vy || 0) * dt; if (b.rot != null) b.rot += b.spin * dt;
      if (b.kind === 'key') { b.a += dt * 4; b.y += clamp(o.y - b.y, -30, 30) * dt * 0.9; }
      if (b.y < 22 || b.y > 172) b.vy = -(b.vy || 0);
      for (const s of o.shots) if (b.kind === 'key' && Math.abs(s.x - b.x) < 9 && Math.abs(s.y - b.y) < 9) { s.x = 999; b.hp--; Parts.add(b.x, b.y, 3, '#ffd54f', 40, 0.2); if (b.hp <= 0) { b.dead = true; o.kills++; sfx('kill'); Parts.add(b.x, b.y, 12, ['#e0b030', '#ffd54f', '#fff'], 70, 0.5); } }
      const dx = Math.abs(b.x - sx), dy = Math.abs(b.y - o.y);
      if (!b.dead && dx < FLY_SHIP.w / 2 + b.r - 2 && dy < FLY_SHIP.h / 2 + b.r - 3) {
        if (b.pick) { b.dead = true; sfx('pickup'); if (o.endless) { if (b.kind === 'fuel') o.fuel = Math.min(100, o.fuel + 22); else o.hull = Math.min(100, o.hull + 12); o.score += 10; } }
        else if (o.inv <= 0) {
          b.dead = b.kind === 'key'; o.hits++; o.inv = 1.0; FX.doShake(4); FX.doFlash('#ff0000', 0.3); sfx('hurt'); o.pulse = 0.3;
          if (o.endless) o.hull -= b.kind === 'key' ? 8 : 12;
        }
      }
    }
    o.ob = o.ob.filter(b => !b.dead && b.x > -30);
    if (o.endless) {
      o.dayT += dt; o.fuel -= dt * 2.4; o.score += dt;
      if (o.dayT >= 25) { o.dayT = 0; o.days++; sfx('task'); o.msg = 'DAY ' + o.days; o.msgT = 1.6; }
      o.msgT = Math.max(0, (o.msgT || 0) - dt);
      if (o.hull <= 0 || o.fuel <= 0) { o.why = o.hull <= 0 ? 'The hull gave out.' : 'You ran out of fuel.'; o.doneT = 1.2; o.res = 'over'; sfx('explode'); }
      return;
    }
    if (o.hits >= o.maxHits) { o.doneT = 1.0; o.res = 'lose'; sfx('lose'); return; }
    if (o.t >= o.dur) { o.doneT = 0.9; o.res = 'win'; sfx('task'); }
  },
  drawObj(b) {
    const x = Math.round(b.x), y = Math.round(b.y);
    if (b.kind === 'fuel') { R(ctx, x - 4, y - 5, 8, 10, '#fdd835'); R(ctx, x - 2, y - 7, 4, 2, '#9e9e9e'); R(ctx, x - 4, y - 1, 8, 2, '#f57f17'); return; }
    if (b.kind === 'repair') { R(ctx, x - 5, y - 5, 10, 10, '#eceff1'); R(ctx, x - 1, y - 4, 2, 8, '#e53935'); R(ctx, x - 4, y - 1, 8, 2, '#e53935'); return; }
    if (b.kind === 'key') { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(b.a) * 0.4); ctx.drawImage(SPR.key, -8, -8); ctx.restore(); return; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot || 0);
    if (b.kind === 'junk') { R(ctx, -b.r, -b.r / 2, b.r * 2, b.r, '#90a4ae'); R(ctx, -b.r * 0.4, -b.r, b.r * 0.8, b.r * 2, '#546e7a'); R(ctx, -b.r, -1, b.r * 2, 2, '#4fc3f7'); }
    else { ctx.fillStyle = b.kind === 'ice' ? '#cfe3f0' : '#6d6a73'; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr = b.r * (0.75 + hash(i, b.r) * 0.35); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill();
      ctx.fillStyle = b.kind === 'ice' ? '#ffffff' : '#4e4b54'; ctx.fillRect(-b.r * 0.3, -b.r * 0.3, b.r * 0.3, b.r * 0.3); }
    ctx.restore();
  },
  draw(o) {
    R(ctx, 0, 0, W, H, o.th.bg); drawStars(ctx, o.t * o.th.speed * 0.6);
    if (o.th.saturn) drawSaturn(ctx, 270, 30, 26);
    if (o.theme === 'swarm') { ctx.fillStyle = `rgba(255,0,30,${0.08 + 0.05 * Math.sin(o.t * 6)})`; ctx.fillRect(0, 0, W, H); }
    for (const b of o.ob) this.drawObj(b);
    for (const s of o.shots) R(ctx, s.x, s.y - 1, 6, 2, '#4fc3f7');
    if (!(o.inv > 0 && Math.floor(o.inv * 12) % 2)) { ctx.save(); ctx.translate(FLY_SHIP.x, o.y - 8); ctx.scale(0.5, 0.5); drawShip2(ctx, 0, 0, o.t); ctx.restore(); }
    Parts.draw(ctx, 0, 0);
    box(4, 4, W - 40, 16, 'rgba(8,10,28,0.85)', '#4a5aa8');
    if (o.endless) {
      txt('DAY ' + o.days, 10, 8, '#ffd54f', 8);
      txt('HULL', 62, 8, '#fff', 7); R(ctx, 86, 9, 60, 5, '#333'); R(ctx, 86, 9, 60 * clamp(o.hull / 100, 0, 1), 5, o.hull > 40 ? '#69f0ae' : '#ff5252');
      txt('FUEL', 154, 8, '#fff', 7); R(ctx, 178, 9, 60, 5, '#333'); R(ctx, 178, 9, 60 * clamp(o.fuel / 100, 0, 1), 5, o.fuel > 30 ? '#fdd835' : '#ff5252');
      if (o.msgT > 0) txt(o.msg, 160, 70, '#ffd54f', 18, 'center');
      if (o.res === 'over') { box(70, 66, 180, 40, 'rgba(40,6,6,0.95)', '#ff5252'); txt(o.why, 160, 72, '#fff', 8, 'center'); txt(`You lasted ${o.days} day${o.days > 1 ? 's' : ''}`, 160, 86, '#ffd54f', 9, 'center'); }
    } else {
      txt(o.title || 'Fly!', 10, 8, '#ffd54f', 7.5);
      const k = clamp(o.t / o.dur, 0, 1); R(ctx, 160, 10, 70, 5, '#333'); R(ctx, 160, 10, 70 * k, 5, '#69f0ae');
      for (let i = 0; i < o.maxHits; i++) ctx.drawImage(i < o.maxHits - o.hits ? SPR.heart : SPR.heartE, 238 + i * 9, 8, 7, 6);
      if (o.res === 'lose') { box(80, 70, 160, 30, 'rgba(40,6,6,0.95)', '#ff5252'); txt('TOO MANY HITS!', 160, 80, '#ff8a80', 10, 'center'); }
    }
    if (o.t < 3.5) txt(Input.touch ? (o.canShoot ? 'Drag on the left to steer, touch the right side to shoot' : 'Drag your finger up and down to steer') : (o.canShoot ? 'Up/Down to steer, A to shoot' : 'Up/Down to steer'), 160, 160, '#fff', 7.5, 'center');
  }
};

// ---- the Rock 19 vending machine ----
MG.shop = {
  init(o) {
    const buy = (cost, fn, name) => () => {
      if (C2.credits < cost) { sfx('error'); o.msg = "Not enough credits."; return; }
      C2.credits -= cost; fn(); sfx('pickup'); o.msg = 'You bought: ' + name;
    };
    o.msg = 'The machine hums. A sign says: NO REFUNDS. NO QUESTIONS.';
    o.menu = makeMenu([
      { label: 'Ammo pack (+15)    10cr', fn: buy(10, () => { C2.ammo += 15; }, 'ammo pack') },
      { label: 'Snacks (calm crew)  5cr', fn: buy(5, () => { C2.snacks++; }, 'snacks') },
      { label: 'Repair kit (+10 hull) 12cr', fn: buy(12, () => { C2.hull = Math.min(100, C2.hull + 10); }, 'repair kit') },
      { label: 'Minigun            20cr', fn: () => { if (Arms.owned.includes('minigun')) { o.msg = 'You already have one.'; sfx('error'); return; } buy(20, () => Arms.give('minigun'), 'a MINIGUN')(); } },
      { label: 'Rockets (x3)        8cr', fn: buy(8, () => Arms.give('rocket', 3), '3 rockets') },
      { label: '???  (all your credits)', fn: () => {
        if (C2.brassKey) { o.msg = 'SOLD OUT.'; sfx('error'); return; }
        if (C2.credits < 1) { o.msg = 'Not enough credits.'; sfx('error'); return; }
        C2.credits = 0; C2.brassKey = true; sfx('keys'); o.msg = 'A single brass key drops out. It is warm.';
      } },
      { label: 'Leave', fn: () => { o.doneT = 0.01; o.res = 'win'; } }
    ]);
    o.noComplete = true;
  },
  update(o) { menuUpdate(o.menu); },
  draw(o) {
    box(30, 6, 260, 168, 'rgba(30,6,8,0.96)', '#ff5252');
    txt('ROCK 19 VENDING', 160, 12, '#ffd54f', 10, 'center');
    txt(`Credits: ${C2.credits}   Ammo: ${C2.ammo}   Snacks: ${C2.snacks}   Hull: ${C2.hull}%`, 160, 28, '#80deea', 7, 'center');
    menuDraw(o.menu, 40, 38, 240, 13, 7.5);
    wrapText(o.msg, 236, 7.5).slice(0, 2).forEach((l, i) => txt(l, 160, 138 + i * 9, '#fff', 7, 'center'));
    txt(Input.touch ? 'Tap an item to buy' : 'A to buy, B to leave', 160, 158, '#9fa8da', 7, 'center');
  }
};
