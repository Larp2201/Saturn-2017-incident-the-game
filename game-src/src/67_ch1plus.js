// ================= 2017 UPGRADES: crew anger + punching, ship problems + hull, a stronger Keys Ahmed =================
const C1 = {
  hull: 100, anger: {}, apol: {},
  reset() { this.hull = 100; this.anger = { ahmed: 0, boyd: 0, chris: 0, anthony: 0 }; this.apol = {}; },
  snapshot() { return { hull: this.hull, anger: Object.assign({}, this.anger) }; },
  restore(s) { this.reset(); if (s) { this.hull = s.hull; Object.assign(this.anger, s.anger); } },
  damage(n, why) { if (n <= 0) return; this.hull = Math.max(0, this.hull - n); UI.toast(`Hull -${n}%` + (why ? ` (${why})` : ''), '#ff8a80'); },
  hudText() { return Story.mode === 'day' || Story.clockOn ? `   HULL ${this.hull}%` : ''; }
};
C1.reset();
function addAnger1(id, n) {
  if (C1.anger[id] == null || !n) return;
  C1.anger[id] = clamp(C1.anger[id] + n, 0, 100);
  UI.toast(`${SPK[id][0].split(' ')[0]} anger ${n > 0 ? '+' : ''}${n}  (${C1.anger[id]}/100)`, n > 0 ? '#ff8a80' : '#a5ff8a');
}
const REACT1 = {
  ahmed: { punch: ['...', 'The keys saw that, Callum.', 'You will regret that. Click.'], insult: ['...Okay.', 'Interesting.'], sorry: ["It's fine. Everything is fine."], angry: ['Go away, Callum.'], max: 'Ahmed grabs you by the collar. His eyes flash GOLD for a second. Then everything goes black.' },
  boyd: { punch: ['OW! I bruise like a banana, Cheese!', "That's going in my chess diary.", 'RIGHT. That is IT.'], insult: ['Says the guy I beat at chess every day.', 'Rude!'], sorry: ['Fine. But you owe me a rematch.'], angry: ["Not talking to you. Checkmate."], max: 'Boyd swings a chessboard at your head. Checkmate.' },
  chris: { punch: ['Hey! My glasses!', 'That is not scientific behaviour.', "I'm a scientist. I know where it hurts."], insult: ['Your brain is smaller than a lab sample.', 'Hm. Noted. In my notebook. Of enemies.'], sorry: ['Apology accepted. For science.'], angry: ['Leave me alone, Callum.'], max: 'Christopher sprays you with the lab fire extinguisher. You slip and knock yourself out.' },
  anthony: { punch: ["Punching your commander? Bold.", "Do that again and you're on toilet duty.", 'Last warning, Cheese.'], insult: ["I'm still your commander.", 'Wow.'], sorry: ["Alright. We're good."], angry: ['Back to work, Callum.'], max: 'Anthony puts you in a headlock and locks you in your bunk for the rest of the day.' }
};
const INSULTS1 = ['You smell like old space cheese.', "You couldn't fly a paper plane.", 'Your snoring shakes the whole ship.', 'Even the Keys think you\'re boring.', 'You eat like a vacuum cleaner.'];
function* gC1Talk(id) {
  const n = World.npcs[id], p = World.player;
  const task = n && Story.tasks.find(t => !t.done && t.spot === 'npc:' + id && Story.avail(t));
  if (!n || n.dead || Story.mode !== 'day' || task || !REACT1[id] || p.who !== 'callum' || n.who !== id) { yield* gTalk(id); return; }
  const old = n.dir; faceTo(n, p); faceTo(p, n);
  const opts = ['Talk', 'Punch', 'Insult', 'Apologise', 'Leave'], R1 = REACT1[id];
  const c = yield ask('callum', `${SPK[id][0]}  (anger ${C1.anger[id]}/100)`, opts), o = opts[c] || 'Leave';
  if (o === 'Talk') { if (C1.anger[id] > 60) yield say(id, pick(R1.angry)); else { n.dir = old; yield* gTalk(id); return; } }
  else if (o === 'Punch') {
    sfx('hurt'); FX.doShake(4); Parts.add(n.x, n.y - 10, 8, ['#fff', '#ffd54f'], 50, 0.3);
    const dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy) || 1; for (let i = 0; i < 4; i++) moveActor(n, dx / d * 3, dy / d * 3);
    yield wait(0.2); yield say(id, R1.punch[Math.min(2, Math.floor(C1.anger[id] / 35))]); addAnger1(id, 20);
  }
  else if (o === 'Insult') { yield say('callum', pick(INSULTS1)); yield say(id, pick(R1.insult)); addAnger1(id, 10); }
  else if (o === 'Apologise') { if (C1.apol[id] === Story.day) yield say(id, 'You already said sorry today.'); else { C1.apol[id] = Story.day; yield say('callum', 'Sorry.'); yield say(id, pick(R1.sorry)); addAnger1(id, -10); } }
  n.dir = old;
  if (C1.anger[id] >= 100) {
    Music.play('tense'); sfx('hurt'); FX.doShake(8); FX.doFlash('#ff0000', 0.6);
    yield say('none', R1.max); C1.anger[id] = 60;
    yield fadeOut(0.8); yield say('none', 'Callum is knocked out for the rest of the day. Anything left unfixed stays broken.');
    Story.dayDone = true;
  }
}

// ---- ship problems: an extra job some days that breaks the hull if you skip it ----
const PROBLEMS1 = {
  2: { id: 'p', spot: 'crate', text: 'PROBLEM: Restack the crates that fell over (Engine Room)', kind: 'sort', problem: true, dmg: 12 },
  3: { id: 'p', spot: 'labtable', text: 'PROBLEM: Replace the burnt fuses (Lab)', kind: 'match', problem: true, dmg: 12 },
  4: { id: 'p', spot: 'locker', text: 'PROBLEM: Weld the cracked hull plate (Crew Quarters)', kind: 'weld', problem: true, dmg: 15 },
  5: { id: 'p', spot: 'fuel_gauge', text: 'PROBLEM: Count the fuel cells that are left (Fuel Storage)', kind: 'count', problem: true, dmg: 10 }
};
for (const d in PROBLEMS1) DAYS[d].tasks.push(PROBLEMS1[d]);
for (const t of DAYS[5].tasks) if (t.spot === 'lab_o2') { t.problem = true; t.dmg = 20; }
for (const t of DAYS[6].tasks) if (t.spot === 'gen1' || t.spot === 'gen2') { t.problem = true; t.dmg = 10; }
function* gC1DayEnd(n) {
  for (const t of Story.tasks) if (t.problem && !t.done) C1.damage(t.dmg || 10, 'left unfixed');
  if (n >= 2) for (const id in C1.anger) C1.anger[id] = Math.max(0, C1.anger[id] - 5);
  if (C1.hull > 0) return true;
  Music.play('bad'); Scene.set('black'); FX.fadeTo(0, 0.4); sfx('explode');
  yield say('none', 'The MASA-1 cracks open. Callum should have fixed those problems...');
  const c = yield ask('none', 'Try again?', ['Retry from the start of this day', 'Back to title']);
  if (c === 0) Game.restart(gContinue, Save.d.cp); else Game.toTitle();
  return false;
}

// ---- the 2017 status screen: anger bars + hull ----
{
  const _db = UI.drawBoard;
  UI.drawBoard = function () {
    _db.call(this);
    if (Story.ch !== 1 || !this.board) return;
    const B = this.board;
    CREW_ORDER.forEach((id, i) => {
      const y = 4 + i * 33; if (C1.anger[id] == null || (Story.status[id] || 'alive') === 'dead' || (B.caption && B.hl === id)) return;
      const a = C1.anger[id], col = a > 60 ? '#ff5252' : a > 30 ? '#ffd54f' : '#69f0ae';
      txt('Anger', W - 96, y + 16, '#9fa8da', 6.5); R(ctx, W - 70, y + 17, 62, 5, '#333'); R(ctx, W - 70, y + 17, 62 * a / 100, 5, col);
    });
    const hc = C1.hull > 60 ? '#fff' : C1.hull > 30 ? '#ffa726' : '#ff5252';
    txt(`MASA-1 hull ${C1.hull}%`, W - 8, H - 21, hc, 6.5, 'right');
  };
}

// ---- new task: weld a crack without overheating the torch ----
MG.weld = {
  init(o) { o.prog = 0; o.heat = 0; o.over = 0; o.need = 1; o.pts = []; let y = 90; for (let i = 0; i <= 14; i++) { o.pts.push({ x: 70 + i * 13, y }); y = clamp(y + rnd(-12, 12), 60, 120); } },
  at(o, f) { const n = o.pts.length - 1, i = Math.min(n - 1, Math.floor(f * n)), k = f * n - i, a = o.pts[i], b = o.pts[i + 1]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; },
  update(o, dt) {
    if (o.doneT != null) return;
    const hold = Input.held('a') || Input.ptr.down; Input.taps.length = 0;
    if (o.over > 0) { o.over -= dt; o.heat = Math.max(0, o.heat - dt * 0.6); return; }
    if (hold) { o.prog = Math.min(1, o.prog + dt * 0.16); o.heat += dt * 0.5; if (Math.random() < 0.6) { const q = this.at(o, o.prog); Parts.add(q.x, q.y, 1, ['#ffd54f', '#ff9800', '#fff'], 60, 0.25); } if (Math.random() < 0.15) Snd.noise(0.04, 0.05, 2400); }
    else o.heat = Math.max(0, o.heat - dt * 0.75);
    if (o.heat >= 1) { o.over = 1.1; o.prog = Math.max(0, o.prog - 0.18); sfx('hurt'); FX.doShake(3); const q = this.at(o, o.prog); Parts.add(q.x, q.y, 14, ['#ff5252', '#ffd54f'], 90, 0.5); }
    if (o.prog >= 1) done(o);
  },
  draw(o) {
    panel(o.title || 'Weld the crack', null); box(40, 26, 240, 128, '#37474f', '#90a4ae');
    for (let i = 0; i < 6; i++) { R(ctx, 50 + i * 38, 34, 2, 2, '#78909c'); R(ctx, 50 + i * 38, 144, 2, 2, '#78909c'); }
    ctx.lineWidth = 3; ctx.strokeStyle = '#111'; ctx.beginPath(); o.pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke();
    const n = 40; ctx.strokeStyle = '#ff9800'; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= n * o.prog; i++) { const q = this.at(o, i / n); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); } ctx.stroke();
    const q = this.at(o, o.prog); R(ctx, q.x - 2, q.y - 14, 4, 10, '#b0bec5'); R(ctx, q.x - 3, q.y - 18, 6, 5, '#455a64');
    if ((Input.held('a') || Input.ptr.down) && o.over <= 0) { ctx.fillStyle = 'rgba(255,240,180,0.8)'; ctx.beginPath(); ctx.arc(q.x, q.y, 4 + Math.random() * 2, 0, TAU); ctx.fill(); }
    R(ctx, 290, 40, 10, 100, '#222'); const hc = o.heat > 0.8 ? '#ff5252' : o.heat > 0.5 ? '#ffa726' : '#4fc3f7'; R(ctx, 291, 40 + 100 * (1 - Math.min(1, o.heat)), 8, 100 * Math.min(1, o.heat), hc);
    txt('HEAT', 295, 30, '#fff', 6, 'center');
    txt(o.over > 0 ? 'TOO HOT! Wait for the torch to cool...' : 'HOLD to weld. Let go before the torch overheats!', 160, 158, o.over > 0 ? '#ff5252' : '#fff', 7, 'center');
    txt(`${Math.floor(o.prog * 100)}%`, 50, 40, '#ffd54f', 8);
  }
};

// ---- Keys Ahmed: more health, three phases, new attacks ----
{
  const _upd = Combat.updBoss, _draw = Combat.drawables, _top = Combat.drawTop, _hud = Combat.drawHUD, _start = Combat.start;
  Combat.start = function (cfg) { _start.call(this, cfg); this.rain = []; if (this.boss && !cfg.bossType) Object.assign(this.boss, { phase: 1, combo: 0 }); };
  Combat.updBoss = function (dt) { if (this.cfg.bossType || Story.ch !== 1) return _upd.call(this, dt); return this.updAhmed(dt); };
  Combat.updAhmed = function (dt) {
    const B = this.boss, p = World.player; B.anim += dt; B.flash = Math.max(0, B.flash - dt); B.st -= dt;
    const f = B.hp / B.max;
    if (f < 0.66 && B.phase === 1) { B.phase = 2; B.ph2 = true; this.floaters.push({ x: B.x, y: B.y - 46, t: 2, text: 'O ALGO! O ALGO!' }); speak('o algo. o algo. keys keys keys'); FX.doShake(4); B.state = 'idle'; B.st = 0.8; }
    if (f < 0.33 && B.phase === 2) {
      B.phase = 3; this.floaters.push({ x: B.x, y: B.y - 46, t: 2.4, text: 'SATURN BELONGS TO THE KEYS!' }); speak('saturn belongs to the keys'); FX.doShake(8); FX.doFlash('#ffd54f', 0.6); sfx('explode');
      for (let i = 0; i < 3; i++) this.spawnAt(B.x + rnd(-24, 24), B.y + rnd(-10, 12)); B.state = 'idle'; B.st = 1;
    }
    const P3 = B.phase === 3, P2 = B.phase >= 2;
    if (B.state === 'blink') { if (B.st <= 0) { const a = rnd(0, TAU); for (let k = 0; k < 8; k++) { const nx = p.x + Math.cos(a + k) * 40, ny = p.y + Math.sin(a + k) * 30; if (boxFree(nx, ny, 6, 4)) { B.x = nx; B.y = ny; break; } } B.state = 'idle'; B.st = 0.25; B.combo = 1; sfx('keys'); Parts.add(B.x, B.y - 14, 16, ['#ffd54f', '#7e57c2'], 70, 0.5); } return; }
    if (B.state === 'spiral') { B.sp = (B.sp || 0) - dt; if (B.sp <= 0) { B.sp = P3 ? 0.06 : 0.09; B.ang = (B.ang || 0) + 0.42; for (const off of P3 ? [0, Math.PI] : [0]) this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(B.ang + off) * 85, vy: Math.sin(B.ang + off) * 85, a: 0, life: 3 }); } if (B.st <= 0) { B.state = 'idle'; B.st = P3 ? 0.7 : 1.1; } return; }
    if (B.state === 'dash') {
      const mx = B.vx * dt, my = B.vy * dt;
      if (boxFree(B.x + mx, B.y, 6, 4)) B.x += mx; else B.st = 0;
      if (boxFree(B.x, B.y + my, 6, 4)) B.y += my; else B.st = 0;
      if (dist(B.x, B.y, p.x, p.y) < 16) this.hurt(p.x - B.x, p.y - B.y, dist(B.x, B.y, p.x, p.y));
      if (B.st <= 0) { if (P3 && B.chain > 0) { B.chain--; B.state = 'tele'; B.st = 0.35; } else { B.state = 'idle'; B.st = P2 ? 0.7 : 1.1; } } return;
    }
    if (B.state === 'tele') { if (B.st <= 0) { const d = dist(B.x, B.y, p.x, p.y) || 1, sp = P3 ? 250 : P2 ? 220 : 180; B.vx = (p.x - B.x) / d * sp; B.vy = (p.y - B.y) / d * sp; B.state = 'dash'; B.st = 0.55; sfx('keys'); } return; }
    const dx = p.x - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1;
    if (d > 40) { const s = (P3 ? 32 : P2 ? 26 : 18) * dt; if (boxFree(B.x + dx / d * s, B.y, 6, 4)) B.x += dx / d * s; if (boxFree(B.x, B.y + dy / d * s, 6, 4)) B.y += dy / d * s; }
    if (d < 16) this.hurt(dx, dy, d);
    if (B.combo) { B.combo = 0; const a0 = Math.atan2(p.y - 7 - (B.y - 14), p.x - B.x); for (let i = -3; i <= 3; i++) { const a = a0 + i * 0.16; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, a: 0, life: 3 }); } sfx('shoot'); B.st = 0.9; return; }
    if (B.st > 0) return;
    const r = Math.random(), moves = ['ring', 'fan', 'summon', 'dash'].concat(P2 ? ['spiral', 'rain', 'blink'] : []).concat(P3 ? ['rain', 'spiral'] : []);
    const m = moves[Math.floor(r * moves.length)];
    if (m === 'ring') { const n = P3 ? 18 : P2 ? 16 : 11; for (const off of P3 ? [0, 0.17] : [0]) for (let i = 0; i < n; i++) { const a = i / n * TAU + B.anim + off; const sp = off ? 60 : 80; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, a: 0, life: 3.4 }); } sfx('keys'); B.st = P2 ? 1.4 : 1.9; }
    else if (m === 'fan') { const a0 = Math.atan2(p.y - 7 - (B.y - 14), p.x - B.x), k = P2 ? 3 : 2; for (let i = -k; i <= k; i++) { const a = a0 + i * 0.2; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 105, vy: Math.sin(a) * 105, a: 0, life: 3 }); } sfx('shoot'); B.st = P2 ? 1.1 : 1.6; }
    else if (m === 'summon' && this.en.length < 6) { for (let i = 0; i < (P3 ? 4 : P2 ? 3 : 2); i++) this.spawnAt(B.x + rnd(-18, 18), B.y + rnd(-6, 10)); this.floaters.push({ x: B.x, y: B.y - 46, t: 1.5, text: 'RISE, MY KEYS!' }); sfx('keys'); B.st = P2 ? 1.5 : 2.1; }
    else if (m === 'spiral') { B.state = 'spiral'; B.st = 1.6; this.floaters.push({ x: B.x, y: B.y - 46, t: 1.2, text: 'SPIN, KEYS!' }); }
    else if (m === 'rain') { const n = P3 ? 7 : 5; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), rr = i === 0 ? 0 : rnd(14, 46); this.rain.push({ x: p.x + Math.cos(a) * rr, y: p.y + Math.sin(a) * rr * 0.7, t: 0.95 + i * 0.08 }); } this.floaters.push({ x: B.x, y: B.y - 46, t: 1.2, text: 'KEY RAIN!' }); sfx('keys'); B.st = P3 ? 1.5 : 2; }
    else if (m === 'blink') { B.state = 'blink'; B.st = 0.55; Parts.add(B.x, B.y - 14, 16, ['#ffd54f', '#7e57c2'], 70, 0.5); sfx('select'); }
    else { B.state = 'tele'; B.st = P3 ? 0.55 : 0.75; B.chain = P3 ? 2 : 0; }
  };
  Combat.update = (function (_u) { return function (dt) {
    if (this.active && !this.over && !this.wheel && this.rain && this.rain.length) {
      const p = World.player;
      for (const r of this.rain) { r.t -= dt; if (r.t <= 0 && !r.hit) { r.hit = true; Parts.add(r.x, r.y - 4, 10, ['#ffd54f', '#fff', '#a87818'], 80, 0.4); Snd.noise(0.1, 0.12, 500); const dd = dist(r.x, r.y, p.x, p.y); if (dd < 13) this.hurt(p.x - r.x, p.y - r.y, dd || 1); } }
      this.rain = this.rain.filter(r => r.t > -0.3);
    }
    return _u.call(this, dt);
  }; })(Combat.update);
  Combat.drawables = function (list, g, cx, cy) {
    const B = this.boss;
    if (this.active && B && !this.cfg.bossType && B.state === 'blink') { this.boss = null; _draw.call(this, list, g, cx, cy); this.boss = B; return; }
    _draw.call(this, list, g, cx, cy);
  };
  Combat.drawTop = function (g, cx, cy) {
    if (this.active && this.rain) for (const r of this.rain) {
      const x = Math.round(r.x - cx), y = Math.round(r.y - cy);
      if (r.t > 0) { g.strokeStyle = Math.floor(r.t * 12) % 2 ? '#ff5252' : '#ffd54f'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 12, 7, 0, 0, TAU); g.stroke(); blit(g, SPR.key, x - 8, y - 20 - r.t * 120); }
    }
    _top.call(this, g, cx, cy);
  };
  Combat.drawHUD = function () {
    _hud.call(this);
    if (this.active && this.boss && !this.cfg.bossType && Story.ch === 1) txt(`PHASE ${this.boss.phase || 1}/3`, W / 2 + 80, 20, this.boss.phase === 3 ? '#ff5252' : '#ffd54f', 6, 'right');
  };
}
