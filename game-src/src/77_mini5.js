// ================= 2027 MINIGAMES: DJ decks, arm wrestling, darts, fires, the radio =================
function mgLose(o, msg) { if (o.doneT == null) { o.res = 'lose'; o.doneT = 1.4; o.msg = msg; sfx('error'); } }
function laneFromTap(tp, xs) { let best = 0; for (let i = 1; i < xs.length; i++) if (Math.abs(tp.x - xs[i]) < Math.abs(tp.x - xs[best])) best = i; return best; }

// ---- decks: DJ plays a set. Hit the notes as they cross the line ----
MG.decks = {
  LX: [118, 160, 202], LINE: 134,
  init(o) {
    o.t = 0; o.notes = []; o.len = o.len || 22; o.hit = 0; o.miss = 0; o.combo = 0; o.best = 0; o.pop = []; o.need = o.need || 0.65;
    const beat = 60 / 118; let lane = 1;
    for (let b = 4; b * beat < o.len; b++) {
      if (Math.random() < 0.28) continue;
      lane = Math.random() < 0.5 ? lane : Math.floor(Math.random() * 3);
      o.notes.push({ at: b * beat, lane, st: 0 });
      if (b > 20 && Math.random() < 0.18) o.notes.push({ at: (b + 0.5) * beat, lane: (lane + 1 + Math.floor(Math.random() * 2)) % 3, st: 0 });
    }
    o.total = o.notes.length;
  },
  y(o, n) { return this.LINE - (n.at - o.t) * 90; },
  press(o, lane) {
    let best = null, bd = 99;
    for (const n of o.notes) { if (n.st || n.lane !== lane) continue; const d = Math.abs(this.y(o, n) - this.LINE); if (d < bd) { bd = d; best = n; } }
    if (best && bd < 16) { best.st = 1; o.hit++; o.combo++; o.best = Math.max(o.best, o.combo); o.pop.push({ lane, t: 0.4, txt: bd < 7 ? 'PERFECT' : 'GOOD' }); Snd.tone([262, 330, 392][lane] * (bd < 7 ? 2 : 1.5), 0.08, 'square', 0.09); }
    else { o.combo = 0; Snd.tone(90, 0.06, 'sawtooth', 0.05); }
  },
  update(o, dt) {
    if (o.doneT != null) return;
    o.t += dt;
    if (Input.pressed('left')) this.press(o, 0);
    if (Input.pressed('a') || Input.pressed('up') || Input.pressed('down')) this.press(o, 1);
    if (Input.pressed('right')) this.press(o, 2);
    for (const tp of Input.taps) this.press(o, laneFromTap(tp, this.LX)); Input.taps.length = 0;
    for (const n of o.notes) if (!n.st && this.y(o, n) > this.LINE + 18) { n.st = 2; o.miss++; o.combo = 0; }
    for (const p of o.pop) p.t -= dt; o.pop = o.pop.filter(p => p.t > 0);
    if (Math.floor(o.t / (60 / 118)) !== Math.floor((o.t - dt) / (60 / 118))) Snd.tone(55, 0.05, 'triangle', 0.12);
    if (o.t > o.len + 1) { if (o.hit / o.total >= o.need) done(o); else mgLose(o, 'The crowd boos. Try again!'); }
  },
  draw(o) {
    panel(o.title || "DJ's decks", TIP('Tap a lane when a note hits the line', 'LEFT / A / RIGHT when a note hits the line'));
    const pulse = Math.abs(Math.sin(o.t * Math.PI * 118 / 60));
    R(ctx, 34, 20, 252, 134, '#140a1e');
    for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#e040fb', '#40c4ff', '#ffd740'][i % 3]; ctx.globalAlpha = 0.18 + 0.2 * pulse; ctx.beginPath(); ctx.moveTo(60 + i * 40, 20); ctx.lineTo(40 + i * 46, 154); ctx.lineTo(70 + i * 46, 154); ctx.fill(); } ctx.globalAlpha = 1;
    for (const [cx, sp] of [[66, 1], [254, -1]]) { ctx.fillStyle = '#212121'; ctx.beginPath(); ctx.arc(cx, 70, 22, 0, TAU); ctx.fill(); ctx.strokeStyle = '#424242'; ctx.lineWidth = 1; for (let r = 8; r < 22; r += 4) { ctx.beginPath(); ctx.arc(cx, 70, r, 0, TAU); ctx.stroke(); } const a = o.t * 5 * sp; R(ctx, cx + Math.cos(a) * 16 - 1, 70 + Math.sin(a) * 16 - 1, 3, 3, '#ff7043'); ctx.fillStyle = '#ff7043'; ctx.beginPath(); ctx.arc(cx, 70, 5, 0, TAU); ctx.fill(); }
    this.LX.forEach((x, i) => { R(ctx, x - 14, 24, 28, 122, 'rgba(255,255,255,0.05)'); R(ctx, x - 14, this.LINE - 1, 28, 3, ['#e040fb', '#40c4ff', '#ffd740'][i]); txt(['LEFT', TIP('TAP', 'A'), 'RIGHT'][i], x, 140, '#777', 5.5, 'center'); });
    for (const n of o.notes) { if (n.st) continue; const y = this.y(o, n); if (y < 22 || y > 150) continue; const x = this.LX[n.lane]; ctx.fillStyle = ['#e040fb', '#40c4ff', '#ffd740'][n.lane]; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); R(ctx, x - 2, y - 3, 2, 2, '#fff'); }
    for (const p of o.pop) txt(p.txt, this.LX[p.lane], this.LINE - 26 - (0.4 - p.t) * 30, p.txt === 'PERFECT' ? '#69f0ae' : '#fff', 6.5, 'center');
    ['thommas', 'junior', 'ollie', 'blake'].forEach((id, i) => { const b = Math.round(pulse * 3 * (o.combo > 3 ? 1 : 0.3)); blit(ctx, SPR[id].down[Math.floor(o.t * 4 + i) % 2], 48 + i * 18 + (i > 1 ? 150 : 0), 104 - b); });
    const pct = o.total ? o.hit / o.total : 0;
    txt(`HITS ${o.hit}/${o.total}`, 40, 24, '#fff', 6.5); txt(`COMBO ${o.combo}`, 280, 24, o.combo > 5 ? '#69f0ae' : '#fff', 6.5, 'right');
    R(ctx, 110, 150, 100, 4, '#333'); R(ctx, 110, 150, 100 * Math.min(1, o.t / o.len), 4, '#ff7043'); R(ctx, 110 + 100 * o.need, 148, 1, 8, '#fff');
    if (o.msg) txt(o.msg, 160, 84, '#ff8a80', 9, 'center');
  }
};

// ---- armwrestle: mash to push the arm over ----
MG.armwrestle = {
  init(o) { o.pos = 0; o.t = 0; o.surge = 0; o.next = 1.6; o.opp = o.opp || 'blake'; o.str = o.str || 0.3; },
  update(o, dt) {
    if (o.doneT != null) return;
    o.t += dt; let push = 0;
    if (Input.pressed('a')) push += 0.05; for (const k of ['left', 'right', 'up', 'down']) if (Input.pressed(k)) push += 0.03;
    push += Input.taps.length * 0.05; Input.taps.length = 0;
    o.next -= dt; if (o.next <= 0) { o.surge = 0.7; o.next = rnd(1.8, 3); o.msg = pick(['NNNGH!', 'COME ON!', 'Is that it?']); }
    o.surge = Math.max(0, o.surge - dt);
    o.pos = clamp(o.pos + push - dt * (o.str + (o.surge > 0 ? 0.55 : 0)) * (1 + o.t * 0.03), -1, 1);
    if (push > 0) { FX.doShake(1); Snd.tone(150 + (o.pos + 1) * 200, 0.03, 'square', 0.04); }
    if (o.pos >= 1) { done(o); o.msg = 'SLAM!'; FX.doShake(6); }
    else if (o.pos <= -1) mgLose(o, `${NAME2[o.opp] || 'They'} wins!`);
  },
  draw(o) {
    panel(o.title || 'Arm wrestle', TIP('Tap as fast as you can!', 'Mash A as fast as you can!'));
    R(ctx, 40, 110, 240, 20, '#5d4037'); R(ctx, 40, 110, 240, 3, '#8d6e63');
    ctx.drawImage(SPR.dj.portrait, 44, 40, 48, 36); ctx.drawImage(SPR[o.opp].portrait, 228, 40, 48, 36);
    txt('DJ', 68, 80, '#ff8a50', 7, 'center'); txt(NAME2[o.opp] || '', 252, 80, '#fff', 7, 'center');
    const ang = -o.pos * 1.1, ex = 160, ey = 108;
    const hx = ex + Math.sin(ang) * 40, hy = ey - Math.cos(ang) * 40;
    ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = '#f7d3b8'; ctx.beginPath(); ctx.moveTo(110, ey); ctx.lineTo(ex - 4, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = '#d7a37a'; ctx.beginPath(); ctx.moveTo(210, ey); ctx.lineTo(ex + 4, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#e8b88f'; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, TAU); ctx.fill();
    R(ctx, 70, 140, 180, 8, '#333'); R(ctx, 160, 140, 90 * Math.max(0, o.pos), 8, '#69f0ae'); R(ctx, 160 + 90 * Math.min(0, o.pos), 140, -90 * Math.min(0, o.pos), 8, '#ff5252'); R(ctx, 159, 138, 2, 12, '#fff');
    if (o.surge > 0) txt('HE PUSHES BACK!', 160, 26, '#ff8a80', 8, 'center');
    if (o.msg) txt(o.msg, 160, 92, '#ffd54f', 8, 'center');
  }
};

// ---- darts: three throws, beat the score ----
MG.darts = {
  CX: 160, CY: 84,
  init(o) { o.t = 0; o.darts = []; o.score = 0; o.need = o.need || 70; o.opp = o.opp || 'thommas'; o.cool = 0; },
  aim(o) { const st = (Input.held('a') || Input.ptr.down) ? 0.45 : 1; return { x: this.CX + (Math.sin(o.t * 1.9) * 40 + Math.sin(o.t * 3.7) * 12) * st, y: this.CY + (Math.cos(o.t * 1.4) * 30 + Math.sin(o.t * 4.3) * 8) * st }; },
  points(d) { return d < 3 ? 50 : d < 8 ? 25 : d < 16 ? 20 : d < 24 ? 15 : d < 32 ? 10 : d < 40 ? 5 : 0; },
  update(o, dt) {
    if (o.doneT != null) return;
    o.t += dt; o.cool -= dt;
    const holdNow = Input.held('a') || Input.ptr.down;
    const go = o.wasHold && !holdNow; o.wasHold = holdNow; Input.taps.length = 0;
    if (go && o.cool <= 0 && o.darts.length < 3) {
      const a = this.aim(o), x = a.x + rnd(-2, 2), y = a.y + rnd(-2, 2), p = this.points(dist(x, y, this.CX, this.CY));
      o.darts.push({ x, y, p }); o.score += p; o.cool = 0.5; sfx(p >= 25 ? 'confirm' : 'select'); FX.doShake(p >= 25 ? 3 : 1);
      if (o.darts.length === 3) { if (o.score >= o.need) done(o); else mgLose(o, `${o.score} vs ${o.need}. ${NAME2[o.opp]} wins!`); }
    }
  },
  draw(o) {
    panel(o.title || 'Darts', TIP('Hold to steady your aim, let go to throw', 'Hold A to steady, let go to throw'));
    R(ctx, 34, 20, 252, 134, '#3e2723');
    const rings = [[42, '#212121'], [40, '#f5f5dc'], [32, '#c62828'], [24, '#f5f5dc'], [16, '#2e7d32'], [8, '#c62828'], [3, '#ffd54f']];
    for (const [r, c] of rings) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(this.CX, this.CY, r, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(this.CX, this.CY); ctx.lineTo(this.CX + Math.cos(a) * 40, this.CY + Math.sin(a) * 40); ctx.stroke(); }
    for (const d of o.darts) { R(ctx, d.x - 1, d.y - 1, 3, 3, '#263238'); R(ctx, d.x + 1, d.y - 6, 1, 5, '#ff7043'); txt(String(d.p), d.x + 5, d.y - 8, '#fff', 6); }
    if (o.darts.length < 3 && o.doneT == null) { const a = this.aim(o); ctx.strokeStyle = '#ffeb3b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(a.x, a.y, 5, 0, TAU); ctx.moveTo(a.x - 8, a.y); ctx.lineTo(a.x + 8, a.y); ctx.moveTo(a.x, a.y - 8); ctx.lineTo(a.x, a.y + 8); ctx.stroke(); }
    txt(`YOU ${o.score}`, 44, 26, '#69f0ae', 8); txt(`${(NAME2[o.opp] || '').toUpperCase()} ${o.need}`, 276, 26, '#ff8a80', 8, 'right');
    txt(`Darts left: ${3 - o.darts.length}`, 44, 140, '#fff', 6.5);
    if (o.msg) txt(o.msg, 160, 140, '#ff8a80', 7, 'center');
  }
};

// ---- extinguish: put out a spreading fire (or neutralise an acid leak) ----
MG.extinguish = {
  C: 7, Rw: 4, X0: 62, Y0: 34, S: 28,
  init(o) {
    o.f = Array.from({ length: this.C * this.Rw }, () => 0); o.cx = 3; o.cy = 1; o.t = 0; o.limit = o.limit || 28;
    for (let i = 0; i < 4; i++) o.f[Math.floor(Math.random() * o.f.length)] = 0.8;
    o.tank = 1;
  },
  cell(px, py) { const x = Math.floor((px - this.X0) / this.S), y = Math.floor((py - this.Y0) / this.S); return x >= 0 && y >= 0 && x < this.C && y < this.Rw ? [x, y] : null; },
  update(o, dt) {
    if (o.doneT != null) return;
    o.t += dt;
    for (const [k, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) if (Input.pressed(k)) { o.cx = clamp(o.cx + dx, 0, this.C - 1); o.cy = clamp(o.cy + dy, 0, this.Rw - 1); }
    let spray = Input.held('a');
    if (Input.ptr.down) { const c = this.cell(Input.ptr.x, Input.ptr.y); if (c) { [o.cx, o.cy] = c; spray = true; } }
    Input.taps.length = 0;
    o.spraying = spray && o.tank > 0;
    if (o.spraying) {
      o.tank = Math.max(0, o.tank - dt * 0.12);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = o.cx + dx, y = o.cy + dy; if (x < 0 || y < 0 || x >= this.C || y >= this.Rw) continue; const i = y * this.C + x; o.f[i] = Math.max(0, o.f[i] - dt * (dx || dy ? 0.6 : 1.8)); }
      if (Math.random() < 0.4) Snd.tone(rnd(800, 1400), 0.02, 'sawtooth', 0.02);
    } else o.tank = Math.min(1, o.tank + dt * 0.05);
    const nf = o.f.slice();
    for (let y = 0; y < this.Rw; y++) for (let x = 0; x < this.C; x++) {
      const i = y * this.C + x; if (o.f[i] <= 0) continue;
      nf[i] = Math.min(1, nf[i] + dt * 0.12);
      if (o.f[i] > 0.55 && Math.random() < dt * 0.35) { const [ax, ay] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), xx = x + ax, yy = y + ay; if (xx >= 0 && yy >= 0 && xx < this.C && yy < this.Rw && nf[yy * this.C + xx] <= 0) nf[yy * this.C + xx] = 0.25; }
    }
    o.f = nf;
    const burning = o.f.filter(v => v > 0).length;
    if (burning === 0) done(o);
    else if (o.t > o.limit) mgLose(o, o.acid ? 'The acid ate through the floor!' : 'The fire got away from you!');
  },
  draw(o) {
    const acid = !!o.acid;
    panel(o.title || (acid ? 'Neutralise the acid leak' : 'Put out the fire!'), TIP('Hold your finger on the flames', 'Arrows to aim, hold A to spray'));
    R(ctx, this.X0 - 4, this.Y0 - 4, this.C * this.S + 8, this.Rw * this.S + 8, '#263238');
    for (let y = 0; y < this.Rw; y++) for (let x = 0; x < this.C; x++) {
      const v = o.f[y * this.C + x], px = this.X0 + x * this.S, py = this.Y0 + y * this.S;
      R(ctx, px, py, this.S - 1, this.S - 1, (x + y) % 2 ? '#37474f' : '#3f525c');
      if (v > 0) {
        const fl = Math.sin(o.t * 14 + x * 3 + y * 5) * 2, h = 6 + v * 18;
        const cols = acid ? ['#33691e', '#7cb342', '#c6ff00'] : ['#bf360c', '#ff9800', '#ffeb3b'];
        ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.ellipse(px + 14, py + 22 - h / 2, 9 * (0.5 + v / 2), h / 2 + fl, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = cols[1]; ctx.beginPath(); ctx.ellipse(px + 14, py + 23 - h / 3, 6 * (0.5 + v / 2), h / 3, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = cols[2]; ctx.beginPath(); ctx.ellipse(px + 14, py + 24 - h / 5, 3 * (0.5 + v / 2), h / 5, 0, 0, TAU); ctx.fill();
      }
    }
    const cx = this.X0 + o.cx * this.S + 14, cy = this.Y0 + o.cy * this.S + 14;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(cx - 20, cy - 20, 40, 40);
    if (o.spraying) for (let i = 0; i < 8; i++) R(ctx, cx + rnd(-18, 18), cy + rnd(-18, 18), 2, 2, acid ? '#e1f5fe' : '#ffffff');
    R(ctx, 40, 40, 10, 100, '#111'); R(ctx, 41, 41 + 98 * (1 - o.tank), 8, 98 * o.tank, '#4fc3f7'); txt('TANK', 45, 144, '#9fa8da', 5.5, 'center');
    const left = Math.max(0, o.limit - o.t); txt(`${left.toFixed(0)}s`, 276, 26, left < 8 ? '#ff5252' : '#fff', 8, 'right');
    txt(`${o.f.filter(v => v > 0).length} ${acid ? 'puddles' : 'fires'} left`, 44, 26, '#fff', 7);
    if (o.msg) txt(o.msg, 160, 84, '#ff8a80', 8, 'center');
  }
};

// ---- radio: tune into a signal and hold it until the message comes through ----
MG.radio = {
  init(o) { o.f = 88 + Math.random() * 4; o.target = 98 + Math.random() * 8; o.hold = 0; o.t = 0; o.lines = o.lines || ['...'];
    o.lastX = null; },
  sig(o) { const d = o.f - o.target; return Math.exp(-(d * d) / 0.35); },
  update(o, dt) {
    if (o.doneT != null) return;
    o.t += dt;
    const v = (Input.held('right') ? 1 : 0) - (Input.held('left') ? 1 : 0); o.f = clamp(o.f + v * dt * 4, 87.5, 108);
    if (Input.ptr.down && Input.ptr.y > 100) { if (o.lastX != null) o.f = clamp(o.f + (Input.ptr.x - o.lastX) * 0.08, 87.5, 108); o.lastX = Input.ptr.x; } else o.lastX = null;
    Input.taps.length = 0;
    const s = this.sig(o);
    if (s > 0.8) o.hold += dt; else o.hold = Math.max(0, o.hold - dt * 0.6);
    if (Math.random() < 0.6) Snd.tone(s > 0.8 ? 440 + Math.sin(o.t * 20) * 30 : rnd(100, 2000), 0.02, s > 0.8 ? 'sine' : 'sawtooth', 0.015 + (1 - s) * 0.02);
    if (o.hold >= o.lines.length * 0.9 + 0.6) done(o);
  },
  draw(o) {
    panel(o.title || 'Tune the radio', TIP('Drag the dial left and right', 'LEFT / RIGHT to tune'));
    const s = this.sig(o);
    R(ctx, 40, 22, 240, 70, '#0b1a12');
    for (let i = 0; i < 300 * (1 - s); i++) R(ctx, 40 + Math.random() * 238, 22 + Math.random() * 68, 1, 1, `rgba(180,255,200,${Math.random() * 0.5})`);
    const shown = Math.min(o.lines.length, Math.floor(o.hold / 0.9));
    for (let i = 0; i < shown; i++) txt(o.lines[i], 160, 30 + i * 12, '#b9f6ca', fitSize(o.lines[i], 228, 7, 5), 'center');
    if (shown < o.lines.length && s > 0.8) txt('...', 160, 30 + shown * 12, '#b9f6ca', 7, 'center');
    R(ctx, 40, 102, 240, 30, '#3e2723'); R(ctx, 44, 106, 232, 22, '#d7ccc8');
    for (let f = 88; f <= 108; f += 2) { const x = 44 + (f - 87.5) / 20.5 * 232; R(ctx, x, 106, 1, 6, '#5d4037'); txt(String(f), x, 114, '#5d4037', 5, 'center'); }
    const nx = 44 + (o.f - 87.5) / 20.5 * 232; R(ctx, nx - 1, 104, 2, 26, '#d50000');
    txt(`${o.f.toFixed(1)} MHz`, 60, 140, '#fff', 7); txt('SIGNAL', 196, 140, '#9fa8da', 6); R(ctx, 226, 140, 50, 6, '#333'); R(ctx, 226, 140, 50 * s, 6, s > 0.8 ? '#69f0ae' : '#ffd54f');
  }
};
