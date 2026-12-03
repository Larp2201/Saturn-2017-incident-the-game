// ================= NEW TASK MINIGAMES (each one plays differently) =================
// pipes, dial, sort, trace, match, keypad, balance, whack, align, crank, catch, scan, pump, count
const TIP = (touch, keys) => Input.touch ? touch : keys;
function cursorMove(o, cols, rows) {
  if (Input.pressed('left')) { o.cx = (o.cx + cols - 1) % cols; sfx('select'); }
  if (Input.pressed('right')) { o.cx = (o.cx + 1) % cols; sfx('select'); }
  if (Input.pressed('up')) { o.cy = (o.cy + rows - 1) % rows; sfx('select'); }
  if (Input.pressed('down')) { o.cy = (o.cy + 1) % rows; sfx('select'); }
}
function done(o) { if (o.doneT == null) { o.doneT = 0.9; sfx('task'); } }

// ---- pipes: rotate tiles to connect the flow ----
const PIPE_N = 1, PIPE_E = 2, PIPE_S = 4, PIPE_W = 8;
const rotBits = m => ((m << 1) | (m >> 3)) & 15;
MG.pipes = {
  C: 5, Rw: 3, T: 30, X0: 85, Y0: 38,
  init(o) {
    const C = this.C, Rw = this.Rw; o.cx = 0; o.cy = 0; o.t = 0;
    for (let tries = 0; tries < 50; tries++) {
      o.sy = ri(0, Rw - 1); let x = 0, y = o.sy; const path = [[x, y]], seen = new Set([x + ',' + y]);
      while (x < C - 1 && path.length < 14) {
        const opts = [[1, 0], [1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx < C && ny >= 0 && ny < Rw && !seen.has(nx + ',' + ny); });
        if (!opts.length) break; const [dx, dy] = pick(opts); x += dx; y += dy; path.push([x, y]); seen.add(x + ',' + y);
      }
      if (x === C - 1) { o.ey = y; o.path = path; break; }
    }
    o.g = []; for (let y = 0; y < Rw; y++) { o.g.push([]); for (let x = 0; x < C; x++) o.g[y].push(pick([PIPE_N | PIPE_S, PIPE_E | PIPE_W, PIPE_N | PIPE_E, PIPE_E | PIPE_S, PIPE_S | PIPE_W])); }
    const dirTo = (a, c) => c[0] > a[0] ? PIPE_E : c[0] < a[0] ? PIPE_W : c[1] > a[1] ? PIPE_S : PIPE_N;
    const opp = d => d === PIPE_E ? PIPE_W : d === PIPE_W ? PIPE_E : d === PIPE_N ? PIPE_S : PIPE_N;
    o.path.forEach((p, i) => { let m = 0; m |= i === 0 ? PIPE_W : opp(dirTo(o.path[i - 1], p)); m |= i === o.path.length - 1 ? PIPE_E : dirTo(p, o.path[i + 1]); o.g[p[1]][p[0]] = m; });
    for (let y = 0; y < Rw; y++) for (let x = 0; x < C; x++) for (let k = ri(1, 3); k > 0; k--) o.g[y][x] = rotBits(o.g[y][x]);
    this.flow(o);
  },
  flow(o) {
    const C = this.C, Rw = this.Rw; o.wet = new Set(); o.ok = false;
    if (!(o.g[o.sy][0] & PIPE_W)) return;
    const st = [[0, o.sy]]; o.wet.add('0,' + o.sy);
    while (st.length) {
      const [x, y] = st.pop(), m = o.g[y][x];
      if (x === C - 1 && y === o.ey && (m & PIPE_E)) o.ok = true;
      for (const [b, dx, dy, ob] of [[PIPE_N, 0, -1, PIPE_S], [PIPE_E, 1, 0, PIPE_W], [PIPE_S, 0, 1, PIPE_N], [PIPE_W, -1, 0, PIPE_E]]) {
        const nx = x + dx, ny = y + dy; if (!(m & b) || nx < 0 || ny < 0 || nx >= C || ny >= Rw) continue;
        if ((o.g[ny][nx] & ob) && !o.wet.has(nx + ',' + ny)) { o.wet.add(nx + ',' + ny); st.push([nx, ny]); }
      }
    }
  },
  turn(o, x, y) { o.g[y][x] = rotBits(o.g[y][x]); sfx('select'); this.flow(o); if (o.ok) done(o); },
  update(o, dt) {
    o.t += dt; cursorMove(o, this.C, this.Rw);
    if (Input.pressed('a')) this.turn(o, o.cx, o.cy);
    const tp = Input.eatTap();
    if (tp) { const x = Math.floor((tp.x - this.X0) / this.T), y = Math.floor((tp.y - this.Y0) / this.T); if (x >= 0 && y >= 0 && x < this.C && y < this.Rw) { o.cx = x; o.cy = y; this.turn(o, x, y); } }
  },
  draw(o) {
    panel(o.title || 'Connect the pipes', TIP('Tap a pipe to turn it. Get the water from left to right.', 'Arrows to pick, A to turn. Connect left to right.'));
    const T = this.T, X0 = this.X0, Y0 = this.Y0;
    R(ctx, X0 - 14, Y0 + o.sy * T + T / 2 - 4, 14, 8, '#4fc3f7'); R(ctx, X0 + this.C * T, Y0 + o.ey * T + T / 2 - 4, 14, 8, o.ok ? '#4fc3f7' : '#455a64');
    txt('IN', X0 - 8, Y0 + o.sy * T + T / 2 - 14, '#4fc3f7', 6, 'center'); txt('OUT', X0 + this.C * T + 8, Y0 + o.ey * T + T / 2 - 14, '#9fa8da', 6, 'center');
    for (let y = 0; y < this.Rw; y++) for (let x = 0; x < this.C; x++) {
      const px = X0 + x * T, py = Y0 + y * T, m = o.g[y][x], wet = o.wet.has(x + ',' + y), col = wet ? '#4fc3f7' : '#90a4ae';
      R(ctx, px + 1, py + 1, T - 2, T - 2, '#1b1f2a'); const c = T / 2, w = 8;
      R(ctx, px + c - w / 2, py + c - w / 2, w, w, col);
      if (m & PIPE_N) R(ctx, px + c - w / 2, py, w, c, col); if (m & PIPE_S) R(ctx, px + c - w / 2, py + c, w, c, col);
      if (m & PIPE_W) R(ctx, px, py + c - w / 2, c, w, col); if (m & PIPE_E) R(ctx, px + c, py + c - w / 2, c, w, col);
      if (!Input.touch && x === o.cx && y === o.cy) { ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 1; ctx.strokeRect(px + 1.5, py + 1.5, T - 3, T - 3); }
    }
  }
};

// ---- dial: crack a three-number lock by feel ----
MG.dial = {
  init(o) { o.code = [ri(2, 37), ri(2, 37), ri(2, 37)]; o.i = 0; o.v = 0; o.vv = 0; o.drag = null; o.flash = 0; o.lastClick = -1; },
  update(o, dt) {
    o.flash = Math.max(0, o.flash - dt);
    let turn = (Input.held('right') ? 1 : 0) - (Input.held('left') ? 1 : 0);
    if (Input.ptr.down) {
      const a = Math.atan2(Input.ptr.y - 90, Input.ptr.x - 130);
      if (o.drag != null) { let d = a - o.drag; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; o.v = (o.v + d / TAU * 40 + 40) % 40; }
      o.drag = Math.hypot(Input.ptr.x - 130, Input.ptr.y - 90) < 46 ? a : null;
    } else o.drag = null;
    if (turn) o.v = (o.v + turn * dt * 9 + 40) % 40;
    const n = Math.round(o.v) % 40;
    if (n !== o.lastClick) { o.lastClick = n; const near = Math.min(Math.abs(n - o.code[o.i]), 40 - Math.abs(n - o.code[o.i])); Snd.tone(near === 0 ? 1400 : 500 + Math.max(0, 6 - near) * 60, 0.03, 'square', near === 0 ? 0.14 : 0.05); }
    const tp = Input.taps.find(t => inRect(t, { x: 200, y: 70, w: 64, h: 36 })); if (tp) Input.taps.splice(Input.taps.indexOf(tp), 1);
    Input.taps.length = 0;
    if (Input.pressed('a') || tp) {
      if (n === o.code[o.i]) { o.i++; sfx('confirm'); o.flash = 0.4; o.fc = '#69f0ae'; if (o.i >= 3) done(o); }
      else { sfx('error'); FX.doShake(2); o.flash = 0.4; o.fc = '#ff5252'; }
    }
  },
  draw(o) {
    panel(o.title || 'Crack the lock', TIP('Drag the dial round. Listen for the loud click, then SET.', 'Left/Right to turn. Listen for the loud click, then A.'));
    const n = Math.round(o.v) % 40, cx = 130, cy = 90;
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(cx, cy, 44, 0, TAU); ctx.fill();
    ctx.fillStyle = o.flash ? o.fc : '#455a64'; ctx.beginPath(); ctx.arc(cx, cy, 38, 0, TAU); ctx.fill();
    for (let i = 0; i < 40; i++) { const a = (i - o.v) / 40 * TAU - Math.PI / 2; const r1 = i % 5 ? 32 : 28; ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36); ctx.stroke(); }
    R(ctx, cx - 1, cy - 50, 3, 8, '#ff5252');
    txt(String(n), cx, cy - 6, '#fff', 12, 'center');
    box(200, 70, 64, 36, 'rgba(20,40,20,0.9)', '#69f0ae'); txt('SET', 232, 81, '#69f0ae', 10, 'center');
    for (let i = 0; i < 3; i++) { box(196 + i * 24, 40, 20, 16, i < o.i ? 'rgba(20,60,20,0.9)' : 'rgba(20,20,30,0.9)', i === o.i ? '#ffd54f' : '#555'); txt(i < o.i ? String(o.code[i]) : '?', 206 + i * 24, 44, '#fff', 7, 'center'); }
  }
};

// ---- sort: send falling items to the matching bin ----
const SORT_ITEMS = [{ c: '#e53935', s: 'circle', n: 'RED' }, { c: '#1e88e5', s: 'square', n: 'BLUE' }, { c: '#fdd835', s: 'tri', n: 'YELLOW' }];
function drawShape(x, y, it, r = 7) {
  ctx.fillStyle = it.c; ctx.beginPath();
  if (it.s === 'circle') ctx.arc(x, y, r, 0, TAU); else if (it.s === 'square') ctx.rect(x - r, y - r, r * 2, r * 2); else { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r); ctx.lineTo(x - r, y + r); }
  ctx.fill();
}
MG.sort = {
  init(o) { o.need = o.need || 8; o.got = 0; o.bins = [0, 1, 2].sort(() => Math.random() - 0.5); this.next(o); o.flash = 0; },
  next(o) { o.it = { k: ri(0, 2), x: 160, y: 34, lane: 1 }; o.spd = 26 + o.got * 4; },
  drop(o, lane) {
    const ok = o.bins[lane] === o.it.k;
    if (ok) { o.got++; sfx('confirm'); o.flash = 0.25; o.fc = '#69f0ae'; if (o.got >= o.need) done(o); }
    else { o.got = Math.max(0, o.got - 1); sfx('error'); FX.doShake(2); o.flash = 0.25; o.fc = '#ff5252'; }
    this.next(o);
  },
  update(o, dt) {
    o.flash = Math.max(0, o.flash - dt);
    if (Input.pressed('left')) o.it.lane = Math.max(0, o.it.lane - 1);
    if (Input.pressed('right')) o.it.lane = Math.min(2, o.it.lane + 1);
    if (Input.pressed('down') || Input.pressed('a')) { this.drop(o, o.it.lane); return; }
    const tp = Input.eatTap(); if (tp && tp.y > 60) { this.drop(o, clamp(Math.floor((tp.x - 70) / 60), 0, 2)); return; }
    const tx = 100 + o.it.lane * 60; o.it.x += (tx - o.it.x) * Math.min(1, dt * 12); o.it.y += o.spd * dt;
    if (o.it.y > 118) this.drop(o, o.it.lane);
  },
  draw(o) {
    panel(o.title || 'Sort the cargo', TIP('Tap the bin that matches the falling item', 'Left/Right to steer, Down or A to drop it'));
    for (let i = 0; i < 3; i++) { const x = 100 + i * 60, it = SORT_ITEMS[o.bins[i]]; box(x - 26, 122, 52, 28, 'rgba(20,24,40,0.95)', o.flash && o.it.lane === i ? o.fc : it.c); drawShape(x, 136, it, 6); }
    drawShape(o.it.x, o.it.y, SORT_ITEMS[o.it.k], 8);
    txt(`${o.got} / ${o.need}`, 160, 24, '#69f0ae', 8, 'center');
  }
};

// ---- trace: weld along the seam ----
MG.trace = {
  init(o) { o.ph = rnd(0, TAU); o.amp = rnd(14, 22); o.prog = 0; o.x = 50; o.y = this.py(o, 50); o.off = 0; o.sparks = 0; },
  py(o, x) { return 92 + Math.sin(x / 26 + o.ph) * o.amp + Math.sin(x / 11 + o.ph * 2) * 5; },
  update(o, dt) {
    if (Input.ptr.down) { o.x += clamp(Input.ptr.x - o.x, -110 * dt, 110 * dt); o.y += clamp(Input.ptr.y - o.y, -140 * dt, 140 * dt); }
    else if (!Input.touch) { o.x += 28 * dt; const ax = Input.axis(); o.y += ax.y * 70 * dt; }
    Input.taps.length = 0;
    o.x = clamp(o.x, 50, 270); const err = Math.abs(o.y - this.py(o, o.x));
    if (err < 6) { o.prog = Math.max(o.prog, o.x); o.off = Math.max(0, o.off - dt); if (Math.random() < 0.6) Parts.add(o.x, o.y, 1, ['#fff59d', '#ff9800'], 30, 0.2); }
    else { o.off += dt; if (o.off > 1.6) { o.x = 50; o.prog = 50; o.y = this.py(o, 50); o.off = 0; sfx('error'); FX.doShake(2); } }
    if (o.prog >= 268) done(o);
  },
  draw(o) {
    panel(o.title || 'Weld the seam', TIP('Drag the welder along the dotted line, left to right', 'The welder moves on its own. Up/Down to stay on the line'));
    R(ctx, 44, 52, 232, 80, '#37474f');
    for (let x = 50; x < 270; x += 4) R(ctx, x, this.py(o, x) - 1, 2, 2, x < o.prog ? '#ff9800' : '#b0bec5');
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(o.x, o.y, 4, 0, TAU); ctx.fill();
    Parts.draw(ctx, 0, 0);
    R(ctx, 60, 140, 200, 5, '#333'); R(ctx, 60, 140, 200 * clamp((o.prog - 50) / 218, 0, 1), 5, '#ff9800');
    if (o.off > 0.3) txt('BACK ON THE LINE!', 160, 36, '#ff5252', 8, 'center');
  }
};

// ---- match: flip cards, find the pairs ----
const MATCH_ICONS = ['key', 'cheese', 'planet', 'rocket', 'star', 'heart'];
function drawIcon(x, y, k) {
  if (k === 'key') { blit(ctx, SPR.key, x - 8, y - 9); return; }
  if (k === 'heart') { ctx.drawImage(SPR.heart, x - 5, y - 4, 10, 9); return; }
  if (k === 'cheese') { ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.moveTo(x - 7, y + 5); ctx.lineTo(x + 7, y + 5); ctx.lineTo(x + 7, y - 4); ctx.fill(); R(ctx, x + 2, y + 1, 2, 2, '#f9a825'); return; }
  if (k === 'planet') { drawSaturn(ctx, x, y, 5); return; }
  if (k === 'rocket') { R(ctx, x - 2, y - 7, 4, 12, '#eceff1'); R(ctx, x - 2, y - 8, 4, 2, '#e53935'); R(ctx, x - 4, y + 3, 2, 3, '#e53935'); R(ctx, x + 2, y + 3, 2, 3, '#e53935'); return; }
  ctx.fillStyle = '#fff59d'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 3 : 7; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.fill();
}
MG.match = {
  init(o) { o.cards = MATCH_ICONS.concat(MATCH_ICONS).sort(() => Math.random() - 0.5).map(k => ({ k, up: false, got: false })); o.open = []; o.wait = 0; o.cx = 0; o.cy = 0; o.tries = 0; },
  pos(i) { return { x: 88 + (i % 4) * 48, y: 42 + Math.floor(i / 4) * 36 }; },
  flip(o, i) {
    const c = o.cards[i]; if (!c || c.up || c.got || o.wait > 0) return;
    c.up = true; o.open.push(i); sfx('select');
    if (o.open.length === 2) {
      const [a, b2] = o.open; o.tries++;
      if (o.cards[a].k === o.cards[b2].k) { o.cards[a].got = o.cards[b2].got = true; o.open = []; sfx('confirm'); if (o.cards.every(q => q.got)) done(o); }
      else o.wait = 0.7;
    }
  },
  update(o, dt) {
    if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) { for (const i of o.open) o.cards[i].up = false; o.open = []; } }
    cursorMove(o, 4, 3); if (Input.pressed('a')) this.flip(o, o.cy * 4 + o.cx);
    const tp = Input.eatTap(); if (tp) for (let i = 0; i < 12; i++) { const p = this.pos(i); if (inRect(tp, { x: p.x, y: p.y, w: 40, h: 30 })) { o.cx = i % 4; o.cy = Math.floor(i / 4); this.flip(o, i); } }
  },
  draw(o) {
    panel(o.title || 'Find the pairs', TIP('Tap two cards. Find all the matching pairs.', 'Arrows to pick, A to flip. Find all the pairs.'));
    o.cards.forEach((c, i) => {
      const p = this.pos(i), show = c.up || c.got;
      box(p.x, p.y, 40, 30, show ? (c.got ? 'rgba(20,60,30,0.95)' : 'rgba(30,34,60,0.95)') : 'rgba(60,70,110,0.95)', (!Input.touch && o.cy * 4 + o.cx === i) ? '#ffd54f' : '#7f93ff');
      if (show) drawIcon(p.x + 20, p.y + 15, c.k); else txt('?', p.x + 20, p.y + 10, '#9fa8da', 9, 'center');
    });
  }
};

// ---- keypad: remember the code, type it in ----
MG.keypad = {
  K: ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'],
  init(o) { o.len = o.len || 4; this.newCode(o); o.cx = 1; o.cy = 0; },
  newCode(o) { o.code = Array.from({ length: o.len }, () => ri(0, 9)).join(''); o.show = 2.2; o.inp = ''; o.flash = 0; },
  pos(i) { return { x: 168 + (i % 3) * 32, y: 38 + Math.floor(i / 3) * 26 }; },
  press(o, k) {
    if (o.show > 0) return; sfx('select');
    if (k === 'C') o.inp = '';
    else if (k === 'OK') { if (o.inp === o.code) done(o); else { sfx('error'); FX.doShake(3); o.flash = 0.5; this.newCode(o); } }
    else if (o.inp.length < o.len) o.inp += k;
  },
  update(o, dt) {
    o.show = Math.max(0, o.show - dt); o.flash = Math.max(0, o.flash - dt);
    cursorMove(o, 3, 4); if (Input.pressed('a')) this.press(o, this.K[o.cy * 3 + o.cx]);
    const tp = Input.eatTap(); if (tp) this.K.forEach((k, i) => { const p = this.pos(i); if (inRect(tp, { x: p.x, y: p.y, w: 28, h: 22 })) this.press(o, k); });
  },
  draw(o) {
    panel(o.title || 'Type in the code', TIP('Remember the code on the note, then tap it in', 'Remember the code, then type it with arrows + A'));
    R(ctx, 52, 44, 96, 60, '#fff59d'); R(ctx, 52, 44, 96, 4, '#fbc02d');
    txt('CODE:', 100, 54, '#5d4037', 7, 'center', null);
    txt(o.show > 0 ? o.code : (o.flash > 0 ? 'WRONG!' : '????'), 100, 70, o.flash > 0 ? '#c62828' : '#3e2723', 12, 'center', null);
    box(52, 112, 96, 22, 'rgba(10,20,10,0.95)', '#69f0ae'); txt(o.inp.padEnd(o.len, '_'), 100, 118, '#69f0ae', 10, 'center');
    this.K.forEach((k, i) => { const p = this.pos(i), sel = !Input.touch && o.cy * 3 + o.cx === i; box(p.x, p.y, 28, 22, 'rgba(40,46,70,0.95)', sel ? '#ffd54f' : '#7f93ff'); txt(k, p.x + 14, p.y + 6, k === 'OK' ? '#69f0ae' : k === 'C' ? '#ff8a80' : '#fff', 8, 'center'); });
  }
};

// ---- balance: keep the needle in the green ----
MG.balance = {
  init(o) { o.v = 0.5; o.vv = 0; o.push = 0; o.prog = 0; o.need = o.need || 6; o.t = 0; o.z = 0.14; },
  update(o, dt) {
    o.t += dt; let push = (Input.held('right') ? 1 : 0) - (Input.held('left') ? 1 : 0);
    if (Input.ptr.down) push = Input.ptr.x > 160 ? 1 : -1;
    Input.taps.length = 0;
    o.vv += (Math.sin(o.t * 1.7) * 0.35 + Math.sin(o.t * 3.1 + 1) * 0.25 + rnd(-0.3, 0.3)) * dt + push * 0.9 * dt;
    o.vv *= Math.pow(0.5, dt); o.v = clamp(o.v + o.vv * dt * 3, 0, 1); if (o.v <= 0 || o.v >= 1) o.vv *= -0.4;
    if (Math.abs(o.v - 0.5) < o.z) o.prog += dt; else o.prog = Math.max(0, o.prog - dt * 0.5);
    if (o.prog >= o.need) done(o);
  },
  draw(o) {
    panel(o.title || 'Keep it steady', TIP('Hold the left or right side of the screen to push the needle', 'Hold Left/Right to keep the needle in the green'));
    const cx = 160, cy = 120;
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(cx, cy, 70, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#2e7d32'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 66, Math.PI + (0.5 - o.z) * Math.PI, Math.PI + (0.5 + o.z) * Math.PI); ctx.fill();
    const a = Math.PI + o.v * Math.PI; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60); ctx.stroke();
    R(ctx, 70, 132, 180, 6, '#333'); R(ctx, 70, 132, 180 * clamp(o.prog / o.need, 0, 1), 6, '#69f0ae');
    txt('<', 40, 80, '#9fa8da', 14, 'center'); txt('>', 280, 80, '#9fa8da', 14, 'center');
  }
};

// ---- whack: tap things as they pop up ----
MG.whack = {
  init(o) { o.need = o.need || 10; o.got = 0; o.holes = Array.from({ length: 9 }, () => ({ t: 0, up: false })); o.spawn = 0.5; o.cx = 1; o.cy = 1; o.what = o.what || 'leak'; },
  pos(i) { return { x: 106 + (i % 3) * 54, y: 44 + Math.floor(i / 3) * 34 }; },
  hit(o, i) {
    const h = o.holes[i];
    if (h.up) { h.up = false; o.got++; sfx('hit'); const p = this.pos(i); Parts.add(p.x + 22, p.y + 14, 8, ['#fff', '#4fc3f7'], 50, 0.3); if (o.got >= o.need) done(o); }
    else { sfx('error'); }
  },
  update(o, dt) {
    o.spawn -= dt;
    if (o.spawn <= 0) { const free = o.holes.map((h, i) => h.up ? -1 : i).filter(i => i >= 0); if (free.length) { const h = o.holes[pick(free)]; h.up = true; h.t = Math.max(0.65, 1.3 - o.got * 0.05); } o.spawn = rnd(0.35, 0.7); }
    for (const h of o.holes) if (h.up) { h.t -= dt; if (h.t <= 0) h.up = false; }
    cursorMove(o, 3, 3); if (Input.pressed('a')) this.hit(o, o.cy * 3 + o.cx);
    const tp = Input.eatTap(); if (tp) for (let i = 0; i < 9; i++) { const p = this.pos(i); if (inRect(tp, { x: p.x, y: p.y, w: 44, h: 28 })) { o.cx = i % 3; o.cy = Math.floor(i / 3); this.hit(o, i); } }
  },
  draw(o) {
    panel(o.title || 'Plug the leaks', TIP('Tap them as soon as they pop up', 'Arrows to aim, A to hit'));
    o.holes.forEach((h, i) => {
      const p = this.pos(i); box(p.x, p.y, 44, 28, 'rgba(20,24,36,0.95)', !Input.touch && o.cy * 3 + o.cx === i ? '#ffd54f' : '#455a64');
      if (!h.up) return;
      if (o.what === 'key') blit(ctx, SPR.key, p.x + 14, p.y + 4);
      else if (o.what === 'spark') { for (let k = 0; k < 6; k++) R(ctx, p.x + 22 + rnd(-10, 10), p.y + 14 + rnd(-8, 8), 2, 2, pick(['#fff59d', '#ff9800'])); }
      else { for (let k = 0; k < 5; k++) { ctx.fillStyle = 'rgba(220,240,255,0.8)'; ctx.beginPath(); ctx.arc(p.x + 22 + Math.sin(World.t * 9 + k) * 6, p.y + 18 - k * 3, 4 - k * 0.5, 0, TAU); ctx.fill(); } }
    });
    txt(`${o.got} / ${o.need}`, 160, 150, '#69f0ae', 8, 'center');
  }
};

// ---- align: tune your wave to match the signal ----
MG.align = {
  init(o) { o.tf = rnd(1.5, 3.5); o.ta = rnd(0.35, 0.9); o.f = rnd(0.8, 4.2); o.a = rnd(0.2, 1); while (Math.abs(o.f - o.tf) < 0.6) o.f = rnd(0.8, 4.2); o.lock = 0; o.t = 0; o.drag = null; },
  update(o, dt) {
    o.t += dt; const ax = Input.axis(); o.f = clamp(o.f + ax.x * dt * 1.2, 0.6, 4.6); o.a = clamp(o.a - ax.y * dt * 0.6, 0.15, 1.1);
    if (Input.ptr.down) {
      const p = Input.ptr;
      if (o.drag === 'f' || (!o.drag && Math.abs(p.y - 126) < 10)) { o.drag = 'f'; o.f = clamp(0.6 + (p.x - 70) / 180 * 4, 0.6, 4.6); }
      else if (o.drag === 'a' || (!o.drag && Math.abs(p.y - 142) < 10)) { o.drag = 'a'; o.a = clamp(0.15 + (p.x - 70) / 180 * 0.95, 0.15, 1.1); }
    } else o.drag = null;
    Input.taps.length = 0;
    const ok = Math.abs(o.f - o.tf) < 0.15 && Math.abs(o.a - o.ta) < 0.08;
    o.lock = ok ? o.lock + dt : 0; if (o.lock > 0.8) done(o);
  },
  draw(o) {
    panel(o.title || 'Tune the signal', TIP('Drag both sliders until your wave matches the green one', 'Left/Right: frequency. Up/Down: size. Match the green.'));
    R(ctx, 50, 32, 220, 80, '#0b1020');
    for (let x = 0; x < 220; x += 2) {
      R(ctx, 50 + x, 72 + Math.sin(x / 220 * TAU * o.tf + o.t * 3) * o.ta * 32, 2, 2, '#2e7d32');
      R(ctx, 50 + x, 72 + Math.sin(x / 220 * TAU * o.f + o.t * 3) * o.a * 32, 2, 2, o.lock > 0 ? '#69f0ae' : '#ffd54f');
    }
    txt('FREQ', 40, 122, '#9fa8da', 6, 'center'); R(ctx, 70, 125, 180, 2, '#555'); R(ctx, 70 + (o.f - 0.6) / 4 * 180 - 3, 120, 6, 12, '#ffd54f');
    txt('SIZE', 40, 138, '#9fa8da', 6, 'center'); R(ctx, 70, 141, 180, 2, '#555'); R(ctx, 70 + (o.a - 0.15) / 0.95 * 180 - 3, 136, 6, 12, '#ffd54f');
  }
};

// ---- crank: wind a handle round and round to build up charge ----
MG.crank = {
  init(o) { o.charge = 0; o.ang = 0; o.last = null; o.pa = null; o.spin = 0; o.what = o.what || 'POWER'; },
  update(o, dt) {
    if (o.doneT != null) return;
    let add = 0;
    for (const k of ['left', 'right']) if (Input.pressed(k)) { if (o.last !== k) { add += 0.055; o.spin += Math.PI / 2; } o.last = k; }
    if (Input.pressed('a')) { add += 0.02; o.spin += Math.PI / 4; }
    const P = Input.ptr;
    if (P.down) {
      const a = Math.atan2(P.y - 92, P.x - 160);
      if (o.pa != null && dist(P.x, P.y, 160, 92) > 12) { let d = a - o.pa; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; if (d > 0) { add += d * 0.042; o.spin += d; } }
      o.pa = a;
    } else o.pa = null;
    Input.taps.length = 0;
    o.charge = clamp(o.charge + add - dt * 0.07, 0, 1);
    o.ang += (o.spin - o.ang) * Math.min(1, dt * 12);
    if (add > 0 && Math.random() < 0.5) Snd.tone(120 + o.charge * 500, 0.04, 'square', 0.05);
    if (o.charge >= 1) done(o);
  },
  draw(o) {
    panel(o.title || 'Crank it!', TIP('Drag in circles round the handle!', 'Press LEFT, RIGHT, LEFT, RIGHT to crank!'));
    const cx = 160, cy = 92, r = 30;
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#78909c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, TAU); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = o.ang * 0.5 + i / 12 * TAU; R(ctx, cx + Math.cos(a) * (r + 10) - 2, cy + Math.sin(a) * (r + 10) - 2, 4, 4, '#90a4ae'); }
    const hx = cx + Math.cos(o.ang) * r, hy = cy + Math.sin(o.ang) * r;
    ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#455a64'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fill();
    const c = o.charge, col = c > 0.8 ? '#69f0ae' : c > 0.4 ? '#ffd54f' : '#ff8a80';
    R(ctx, 236, 40, 14, 104, '#111'); R(ctx, 238, 42 + 100 * (1 - c), 10, 100 * c, col);
    txt(o.what, 243, 30, '#fff', 6.5, 'center'); txt(`${Math.floor(c * 100)}%`, 243, 148, col, 7, 'center');
    for (let i = 0; i < 6; i++) R(ctx, 80, 128 - i * 14, 10, 10, c > (i + 1) / 7 ? '#ffd54f' : '#37474f');
  }
};

// ---- catch: move the pot, catch the right stuff ----
const CATCH_GOOD = ['cheese', 'bread', 'tomato'], CATCH_BAD = ['sock', 'key', 'bolt'];
MG.catch = {
  init(o) { o.x = 160; o.items = []; o.got = 0; o.need = o.need || 8; o.sp = 0.4; o.flash = 0; },
  drawItem(it) {
    const x = it.x, y = it.y;
    if (it.k === 'cheese') drawIcon(x, y, 'cheese'); else if (it.k === 'key') blit(ctx, SPR.key, x - 8, y - 9);
    else if (it.k === 'bread') { R(ctx, x - 6, y - 4, 12, 9, '#d7a86e'); R(ctx, x - 5, y - 5, 10, 3, '#a1724a'); }
    else if (it.k === 'tomato') { ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); R(ctx, x - 1, y - 7, 2, 3, '#43a047'); }
    else if (it.k === 'sock') { R(ctx, x - 3, y - 6, 5, 9, '#9e9e9e'); R(ctx, x - 3, y + 2, 9, 4, '#9e9e9e'); R(ctx, x - 3, y - 6, 5, 2, '#e53935'); }
    else { R(ctx, x - 5, y - 2, 10, 4, '#78909c'); R(ctx, x - 2, y - 5, 4, 10, '#78909c'); }
  },
  update(o, dt) {
    o.flash = Math.max(0, o.flash - dt);
    const ax = Input.axis(); o.x += ax.x * 150 * dt; if (Input.ptr.down) o.x += clamp(Input.ptr.x - o.x, -180 * dt, 180 * dt); Input.taps.length = 0;
    o.x = clamp(o.x, 54, 266); o.sp -= dt;
    if (o.sp <= 0) { const good = Math.random() < 0.62; o.items.push({ x: rnd(56, 264), y: 30, k: pick(good ? CATCH_GOOD : CATCH_BAD), good, v: rnd(40, 62) + o.got * 3 }); o.sp = rnd(0.45, 0.85); }
    for (const it of o.items) {
      it.y += it.v * dt;
      if (it.y > 124 && it.y < 136 && Math.abs(it.x - o.x) < 20) { it.dead = true; if (it.good) { o.got++; sfx('pickup'); o.flash = 0.2; o.fc = '#69f0ae'; if (o.got >= o.need) done(o); } else { o.got = Math.max(0, o.got - 2); sfx('error'); FX.doShake(2); o.flash = 0.3; o.fc = '#ff5252'; } }
      if (it.y > 150) it.dead = true;
    }
    o.items = o.items.filter(it => !it.dead);
  },
  draw(o) {
    panel(o.title || 'Catch the ingredients', TIP('Drag the pot. Catch food, dodge socks, keys and bolts', 'Left/Right to move the pot. Catch food, dodge the rest'));
    for (const it of o.items) this.drawItem(it);
    R(ctx, o.x - 18, 128, 36, 14, o.flash ? o.fc : '#546e7a'); R(ctx, o.x - 20, 126, 40, 4, '#90a4ae'); R(ctx, o.x - 24, 130, 4, 3, '#90a4ae'); R(ctx, o.x + 20, 130, 4, 3, '#90a4ae');
    txt(`${o.got} / ${o.need}`, 160, 24, '#69f0ae', 8, 'center');
  }
};

// ---- scan: sweep the scanner to find hidden things ----
MG.scan = {
  init(o) { o.x = 160; o.y = 90; o.need = o.need || 3; o.found = 0; o.hid = []; while (o.hid.length < o.need) { const h = { x: rnd(60, 260), y: rnd(42, 132), got: false }; if (o.hid.every(q => dist(q.x, q.y, h.x, h.y) > 40)) o.hid.push(h); } o.t = 0; },
  update(o, dt) {
    o.t += dt; const ax = Input.axis(); o.x += ax.x * 90 * dt; o.y += ax.y * 90 * dt;
    if (Input.ptr.down) { o.x += clamp(Input.ptr.x - o.x, -200 * dt, 200 * dt); o.y += clamp(Input.ptr.y - o.y, -200 * dt, 200 * dt); }
    o.x = clamp(o.x, 50, 270); o.y = clamp(o.y, 36, 140);
    const tap = Input.eatTap();
    if (Input.pressed('a') || tap) {
      const h = o.hid.find(q => !q.got && dist(q.x, q.y, o.x, o.y) < 14);
      if (h) { h.got = true; o.found++; sfx('confirm'); if (o.found >= o.need) done(o); } else sfx('error');
    }
  },
  draw(o) {
    panel(o.title || 'Scan the area', TIP('Drag the scanner around. Tap when something lights up in it', 'Move the scanner. Press A when something lights up in it'));
    R(ctx, 44, 30, 232, 116, '#05070d');
    ctx.save(); ctx.beginPath(); ctx.arc(o.x, o.y, 24, 0, TAU); ctx.clip(); R(ctx, o.x - 24, o.y - 24, 48, 48, '#0d3b2a');
    for (let gx = 44; gx < 276; gx += 8) R(ctx, gx, 30, 1, 116, '#145c41'); for (let gy = 30; gy < 146; gy += 8) R(ctx, 44, gy, 232, 1, '#145c41');
    for (const h of o.hid) if (!h.got) { ctx.fillStyle = '#69f0ae'; ctx.beginPath(); ctx.arc(h.x, h.y, 4 + Math.sin(o.t * 6) * 1.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = '#69f0ae'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(o.x, o.y, 24, 0, TAU); ctx.stroke();
    for (const h of o.hid) if (h.got) { R(ctx, h.x - 3, h.y - 3, 6, 6, '#ffd54f'); }
    txt(`Found ${o.found} / ${o.need}`, 160, 150, '#69f0ae', 8, 'center');
  }
};

// ---- pump: mash to fill before it drains ----
MG.pump = {
  init(o) { o.v = 0.15; o.t = 0; o.hand = 0; o.limit = o.limit || 9; },
  update(o, dt) {
    o.t += dt; o.hand = Math.max(0, o.hand - dt * 5); o.v = Math.max(0, o.v - dt * (0.1 + o.t * 0.004));
    let n = Input.pressed('a') ? 1 : 0; for (const tp of Input.taps) n++; Input.taps.length = 0;
    if (n) { o.v = Math.min(1, o.v + 0.055 * n); o.hand = 1; Snd.tone(220 + o.v * 300, 0.04, 'square', 0.06); }
    if (o.v >= 1) done(o);
    if (o.t > o.limit && o.doneT == null) { o.t = 0; o.v = 0.15; sfx('error'); FX.doShake(2); o.msg = 'Too slow! Pump faster!'; }
  },
  draw(o) {
    panel(o.title || 'Pump it up', TIP('Tap as fast as you can to fill it before it drains', 'Mash A as fast as you can'));
    R(ctx, 120, 36, 40, 104, '#263238'); R(ctx, 124, 40 + 96 * (1 - o.v), 32, 96 * o.v, o.col || '#4fc3f7'); R(ctx, 124, 40, 32, 2, '#69f0ae');
    R(ctx, 190, 70 + o.hand * 24, 30, 8, '#90a4ae'); R(ctx, 202, 78 + o.hand * 24, 6, 40 - o.hand * 24, '#607d8b'); R(ctx, 184, 116, 42, 20, '#455a64');
    R(ctx, 70, 146, 180, 4, '#333'); R(ctx, 70, 146, 180 * clamp(1 - o.t / o.limit, 0, 1), 4, '#ff9800');
    if (o.msg && o.t < 1.5) txt(o.msg, 160, 24, '#ff8a80', 8, 'center');
  }
};

// ---- count: count the gold Keys that fly past ----
MG.count = {
  init(o) { this.setup(o); },
  setup(o) {
    o.items = []; let t = 0.4; o.n = 0;
    const total = ri(9, 13);
    for (let i = 0; i < total; i++) { const key = Math.random() < 0.55; if (key) o.n++; o.items.push({ t, y: rnd(46, 128), key, v: rnd(70, 110) }); t += rnd(0.35, 0.65); }
    o.end = t + 1.4; o.t = 0; o.phase = 'watch';
    const opts = new Set([o.n]); while (opts.size < 4) opts.add(Math.max(1, o.n + ri(-3, 3)));
    o.opts = [...opts].sort((a, c) => a - c); o.sel = 0;
  },
  update(o, dt) {
    o.t += dt;
    if (o.phase === 'watch') { Input.taps.length = 0; if (o.t > o.end) o.phase = 'answer'; return; }
    if (Input.pressed('left')) o.sel = (o.sel + 3) % 4; if (Input.pressed('right')) o.sel = (o.sel + 1) % 4;
    let pickI = Input.pressed('a') ? o.sel : -1;
    const tp = Input.eatTap(); if (tp) o.opts.forEach((v, i) => { if (inRect(tp, { x: 76 + i * 44, y: 100, w: 38, h: 26 })) pickI = i; });
    if (pickI >= 0) { if (o.opts[pickI] === o.n) done(o); else { sfx('error'); FX.doShake(2); o.msg = `Nope. Watch again!`; this.setup(o); } }
  },
  draw(o) {
    panel(o.title || 'Count the Keys', o.phase === 'watch' ? 'Count ONLY the gold Keys. Ignore the rocks.' : TIP('Tap the right number', 'Left/Right to choose, A to answer'));
    R(ctx, 44, 30, 232, 110, '#05060f');
    if (o.phase === 'watch') {
      ctx.save(); ctx.beginPath(); ctx.rect(44, 30, 232, 110); ctx.clip();
      for (const it of o.items) { const x = 290 - (o.t - it.t) * it.v; if (x < 30 || x > 300) continue; if (it.key) blit(ctx, SPR.key, x - 8, it.y - 9); else { ctx.fillStyle = '#6d6a73'; ctx.beginPath(); ctx.arc(x, it.y, 6, 0, TAU); ctx.fill(); } }
      ctx.restore();
    } else {
      txt('How many gold Keys?', 160, 70, '#ffd54f', 9, 'center');
      o.opts.forEach((v, i) => { box(76 + i * 44, 100, 38, 26, 'rgba(40,46,80,0.95)', !Input.touch && o.sel === i ? '#ffd54f' : '#7f93ff'); txt(String(v), 95 + i * 44, 107, '#fff', 10, 'center'); });
      if (o.msg) txt(o.msg, 160, 132, '#ff8a80', 7, 'center');
    }
  }
};
