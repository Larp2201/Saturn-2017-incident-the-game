// ================= MINIGAMES: wires, timing, memory, fill, chess =================
const EXIT_R = { x: W - 30, y: 4, w: 26, h: 16 };
const Mini = {
  active: false, type: null, o: null, result: null,
  start(type, opt = {}) { this.active = true; this.type = type; this.result = null; this.o = Object.assign({}, opt); this.lastO = this.o; MG[type].init(this.o); Input.taps.length = 0; },
  finish(res) { this.result = res; this.active = false; Input.taps.length = 0; },
  update(dt) {
    if (!this.active) return; const o = this.o;
    o.resignAsk = Math.max(0, (o.resignAsk || 0) - dt);
    const tp = Input.taps[0], exitTap = tp && inRect(tp, EXIT_R);
    if (exitTap) Input.eatTap();
    if ((exitTap || Input.pressed('b')) && o.doneT == null) {
      if (this.type === 'chess' && !o.over) { if (o.resignAsk > 0) { sfx('back'); this.finish('resign'); } else { o.resignAsk = 2.5; o.msg = 'Resign? Press B or X again.'; sfx('select'); } return; }
      sfx('back'); this.finish('quit'); return;
    }
    if (o.doneT != null) { o.doneT -= dt; Input.taps.length = 0; if (o.doneT <= 0) this.finish(o.res || 'win'); return; }
    MG[this.type].update(o, dt);
  },
  draw() {
    if (!this.active) return; const o = this.o;
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, H);
    MG[this.type].draw(o);
    box(EXIT_R.x, EXIT_R.y, EXIT_R.w, EXIT_R.h, 'rgba(60,10,10,0.9)', '#ff5252'); txt('X', EXIT_R.x + 13, EXIT_R.y + 4, '#fff', 8, 'center');
    if (o.doneT != null && this.type !== 'chess' && !o.noComplete && o.res !== 'lose' && o.res !== 'over') { box(90, 76, 140, 26, 'rgba(10,40,10,0.95)', '#69f0ae'); txt('TASK COMPLETE!', 160, 84, '#69f0ae', 10, 'center'); }
  }
};
function panel(title, sub) { box(30, 6, 260, 168); if (title) txt(title, 160, 12, '#ffd54f', fitSize(title, 244, 9), 'center'); if (sub) txt(sub, 160, 158, '#9fa8da', fitSize(sub, 250, 7, 5.5), 'center'); }
const MG = {};

MG.wires = {
  init(o) { o.cols = ['#e53935', '#1e88e5', '#fdd835', '#43a047']; o.right = [0, 1, 2, 3].sort(() => Math.random() - 0.5); o.conn = [-1, -1, -1, -1]; o.side = 0; o.cur = 0; o.selL = -1; o.drag = null; },
  L(i) { return { x: 78, y: 44 + i * 26 }; }, Rr(j) { return { x: 242, y: 44 + j * 26 }; },
  hit(p, f) { for (let i = 0; i < 4; i++) { const q = f(i); if (Math.abs(p.x - q.x) < 18 && Math.abs(p.y - q.y) < 12) return i; } return -1; },
  tryConn(o, i, j) {
    if (i < 0 || j < 0) return;
    if (o.conn.includes(j)) { sfx('error'); return; }
    if (o.right[j] === i) { o.conn[i] = j; sfx('confirm'); Parts.add(this.Rr(j).x + 160, this.Rr(j).y, 0, '#fff'); }
    else { sfx('error'); FX.doShake(2); }
  },
  update(o) {
    if (Input.pressed('up')) { o.cur = (o.cur + 3) % 4; sfx('select'); }
    if (Input.pressed('down')) { o.cur = (o.cur + 1) % 4; sfx('select'); }
    if (Input.pressed('a')) {
      if (o.side === 0) { if (o.conn[o.cur] < 0) { o.selL = o.cur; o.side = 1; sfx('select'); } }
      else { this.tryConn(o, o.selL, o.cur); o.side = 0; o.cur = Math.max(0, o.selL); o.selL = -1; }
    }
    for (const tp of Input.taps) {
      const li = this.hit(tp, this.L), rj = this.hit(tp, this.Rr.bind(this));
      if (li >= 0 && o.conn[li] < 0) { o.drag = li; o.selL = li; sfx('select'); }
      else if (rj >= 0 && o.selL >= 0) { this.tryConn(o, o.selL, rj); o.selL = -1; o.drag = null; }
    }
    Input.taps.length = 0;
    for (const up of Input.ups) if (o.drag != null) { const rj = this.hit(up, this.Rr.bind(this)); if (rj >= 0) { this.tryConn(o, o.drag, rj); o.selL = -1; } o.drag = null; }
    if (o.conn.every(c => c >= 0)) { o.doneT = 0.9; sfx('task'); }
  },
  draw(o) {
    panel(o.title || 'Connect the matching wires', Input.touch ? 'Drag (or tap) a wire on the left, then its colour on the right' : 'Up/Down to pick, A to grab, A to plug in');
    R(ctx, 56, 30, 208, 112, '#1b1f2a'); R(ctx, 56, 30, 208, 2, '#2e3442');
    for (let i = 0; i < 4; i++) {
      const l = this.L(i), r = this.Rr(i);
      R(ctx, l.x - 22, l.y - 4, 18, 8, o.cols[i]); R(ctx, l.x - 4, l.y - 3, 6, 6, '#cfd8dc');
      R(ctx, r.x + 4, r.y - 4, 18, 8, o.cols[o.right[i]]); R(ctx, r.x - 2, r.y - 3, 6, 6, '#cfd8dc');
      if (o.conn[i] >= 0) { const q = this.Rr(o.conn[i]); ctx.strokeStyle = o.cols[i]; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    }
    if (o.selL >= 0) {
      const l = this.L(o.selL); ctx.strokeStyle = o.cols[o.selL]; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(l.x, l.y);
      if (o.drag != null && Input.ptr.down) ctx.lineTo(Input.ptr.x, Input.ptr.y); else if (o.side === 1) { const q = this.Rr(o.cur); ctx.lineTo(q.x, q.y); } else ctx.lineTo(l.x + 12, l.y);
      ctx.stroke();
    }
    if (!Input.touch) { const q = o.side === 0 ? this.L(o.cur) : this.Rr(o.cur); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(q.x - 26, q.y - 8, 52, 16); }
  }
};

MG.timing = {
  init(o) { o.pos = 0; o.dir = 1; o.spd = o.speed || 0.85; o.hits = 0; o.need = o.need || 3; o.flash = 0; this.zone(o); },
  zone(o) { const w = o.zw || 0.17; o.z0 = rnd(0.08, 0.92 - w); o.z1 = o.z0 + w; },
  update(o, dt) {
    o.pos += o.dir * o.spd * dt; if (o.pos > 1) { o.pos = 1; o.dir = -1; } if (o.pos < 0) { o.pos = 0; o.dir = 1; }
    o.flash = Math.max(0, o.flash - dt);
    const tap = Input.eatTap();
    if (Input.pressed('a') || tap) {
      if (o.pos >= o.z0 && o.pos <= o.z1) { o.hits++; sfx('confirm'); o.flash = 0.3; o.fc = '#43a047'; this.zone(o); o.spd *= 1.12; if (o.hits >= o.need) { o.doneT = 0.9; sfx('task'); } }
      else { sfx('error'); FX.doShake(2); o.flash = 0.3; o.fc = '#e53935'; }
    }
  },
  draw(o) {
    panel(o.title || 'Timing!', Input.touch ? 'Tap anywhere when the marker is in the green' : 'Press A when the marker is in the green');
    const x0 = 52, w = 216, y = 82;
    R(ctx, x0 - 2, y - 2, w + 4, 20, o.flash ? o.fc : '#555'); R(ctx, x0, y, w, 16, '#1b1f2a');
    R(ctx, x0 + o.z0 * w, y, (o.z1 - o.z0) * w, 16, '#2e7d32'); R(ctx, x0 + o.z0 * w, y, (o.z1 - o.z0) * w, 2, '#66bb6a');
    R(ctx, x0 + o.pos * w - 1.5, y - 5, 3, 26, '#ffffff');
    for (let i = 0; i < o.need; i++) R(ctx, 160 - o.need * 8 + i * 16 + 3, 116, 10, 10, i < o.hits ? '#69f0ae' : '#333');
    if (o.icon) txt(o.icon, 160, 40, '#80deea', 9, 'center');
  }
};

MG.simon = {
  P: [{ x: 160, y: 58 }, { x: 196, y: 92 }, { x: 160, y: 126 }, { x: 124, y: 92 }], COL: ['#e53935', '#1e88e5', '#fdd835', '#43a047'], DIM: ['#5a1a1a', '#14365a', '#5a5216', '#18401a'], F: [330, 392, 494, 587],
  init(o) { o.n = o.len || 4; o.seq = []; for (let i = 0; i < o.n; i++) o.seq.push(ri(0, 3)); o.phase = 'show'; o.i = 0; o.tt = 0.8; o.lit = -1; o.inp = 0; o.litT = 0; },
  update(o, dt) {
    if (o.phase === 'show') {
      Input.taps.length = 0; o.tt -= dt;
      if (o.tt <= 0) {
        if (o.lit >= 0) { o.lit = -1; o.tt = 0.16; }
        else if (o.i < o.seq.length) { o.lit = o.seq[o.i++]; Snd.tone(this.F[o.lit], 0.3, 'square', 0.14); o.tt = 0.42; }
        else { o.phase = 'input'; o.inp = 0; }
      }
      return;
    }
    o.litT -= dt; if (o.litT <= 0) o.lit = -1;
    let k = -1;
    if (Input.pressed('up')) k = 0; if (Input.pressed('right')) k = 1; if (Input.pressed('down')) k = 2; if (Input.pressed('left')) k = 3;
    const tp = Input.eatTap(); if (tp) for (let i = 0; i < 4; i++) if (Math.abs(tp.x - this.P[i].x) < 18 && Math.abs(tp.y - this.P[i].y) < 17) k = i;
    if (k < 0) return;
    o.lit = k; o.litT = 0.2; Snd.tone(this.F[k], 0.2, 'square', 0.14);
    if (k === o.seq[o.inp]) { o.inp++; if (o.inp >= o.seq.length) { o.doneT = 0.9; sfx('task'); } }
    else { sfx('error'); FX.doShake(3); o.phase = 'show'; o.i = 0; o.tt = 1.0; o.lit = -1; o.wrong = 1.0; }
  },
  draw(o) {
    panel(o.title || 'Repeat the pattern', Input.touch ? 'Watch the lights, then tap them in the same order' : 'Watch, then repeat with the arrow keys');
    for (let i = 0; i < 4; i++) { const p = this.P[i]; R(ctx, p.x - 16, p.y - 15, 32, 30, '#000'); R(ctx, p.x - 15, p.y - 14, 30, 28, o.lit === i ? this.COL[i] : this.DIM[i]); }
    txt(o.phase === 'show' ? 'Watch...' : `Your turn! ${o.inp}/${o.seq.length}`, 160, 88, o.phase === 'show' ? '#aaa' : '#fff', 8, 'center');
    if (!Input.touch) { txt('UP', 160, 54, '#fff', 6, 'center'); txt('RIGHT', 196, 89, '#fff', 6, 'center'); txt('DOWN', 160, 123, '#fff', 6, 'center'); txt('LEFT', 124, 89, '#fff', 6, 'center'); }
  }
};

MG.fill = {
  init(o) { o.lv = 0; o.z0 = o.z0 || 0.62; o.z1 = o.z1 || 0.8; o.rate = o.rate || 0.36; o.col = o.col || '#4fc3f7'; o.was = false; o.msg = ''; o.lock = false; o.tick = 0; },
  update(o, dt) {
    Input.taps.length = 0;
    let hold = Input.held('a') || Input.ptr.down;
    if (o.lock) { if (!hold) o.lock = false; hold = false; }
    if (hold) {
      o.lv += o.rate * dt; o.tick -= dt; if (o.tick <= 0) { o.tick = 0.09; Snd.tone(200 + o.lv * 600, 0.05, 'triangle', 0.08); }
      if (o.lv >= 1) { o.lv = 0; o.msg = 'Overflow! Try again.'; sfx('error'); FX.doShake(3); o.lock = true; }
    } else if (o.was) {
      if (o.lv >= o.z0 && o.lv <= o.z1) { o.doneT = 0.9; sfx('task'); o.msg = 'Perfect!'; }
      else if (o.lv > 0.02) { o.msg = o.lv < o.z0 ? 'Not enough! Try again.' : 'Too much! Try again.'; sfx('error'); o.lv = 0; }
    }
    o.was = hold;
  },
  draw(o) {
    panel(o.title || 'Fill it up', Input.touch ? 'Hold your finger down, let go inside the yellow lines' : 'Hold A, let go inside the yellow lines');
    const x = 135, y = 34, w = 50, h = 112;
    R(ctx, x - 3, y - 3, w + 6, h + 6, '#90a4ae'); R(ctx, x, y, w, h, '#101318');
    const lh = h * clamp(o.lv, 0, 1); R(ctx, x, y + h - lh, w, lh, o.col); R(ctx, x, y + h - lh, w, 2, '#ffffff');
    R(ctx, x - 8, y + h - o.z1 * h, w + 16, 1.5, '#fdd835'); R(ctx, x - 8, y + h - o.z0 * h, w + 16, 1.5, '#fdd835');
    if (o.msg) txt(o.msg, 240, 80, o.msg === 'Perfect!' ? '#69f0ae' : '#ff8a80', 8, 'center');
    box(212, 110, 60, 30, Input.ptr.down || Input.held('a') ? 'rgba(80,80,20,0.9)' : 'rgba(30,30,60,0.9)', '#ffd54f'); txt('HOLD', 242, 120, '#ffd54f', 9, 'center');
  }
};

// ---- chess (you are white, Boyd is black) ----
const CH = {
  val: { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 },
  init() { const s = 'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR'; return { b: s.split('').map(c => c === '.' ? '' : c), w: true, cr: { K: 1, Q: 1, k: 1, q: 1 } }; },
  white(c) { return !!c && c === c.toUpperCase(); },
  gen(st, side, caps) {
    const B = st.b, mv = [];
    for (let i = 0; i < 64; i++) {
      const c = B[i]; if (!c || this.white(c) !== side) continue;
      const r = i >> 3, f = i & 7, t = c.toLowerCase();
      const add = to => { const tc = B[to]; if (tc && this.white(tc) === side) return false; if (!caps || tc) mv.push({ f: i, t: to, cap: tc }); return !tc; };
      if (t === 'p') {
        const dir = side ? -1 : 1, r1 = r + dir;
        if (r1 >= 0 && r1 < 8) {
          const to = r1 * 8 + f;
          if (!B[to] && !caps) { mv.push({ f: i, t: to }); const st0 = side ? 6 : 1, to2 = (r + 2 * dir) * 8 + f; if (r === st0 && !B[to2]) mv.push({ f: i, t: to2 }); }
          for (const df of [-1, 1]) { const ff = f + df; if (ff < 0 || ff > 7) continue; const to2 = r1 * 8 + ff, tc = B[to2]; if (tc && this.white(tc) !== side) mv.push({ f: i, t: to2, cap: tc }); }
        }
      } else if (t === 'n') { for (const [dr, df] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) { const rr = r + dr, ff = f + df; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) add(rr * 8 + ff); } }
      else if (t === 'k') { for (let dr = -1; dr <= 1; dr++) for (let df = -1; df <= 1; df++) { if (!dr && !df) continue; const rr = r + dr, ff = f + df; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) add(rr * 8 + ff); } }
      else {
        const dirs = t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dr, df] of dirs) { let rr = r + dr, ff = f + df; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { if (!add(rr * 8 + ff)) break; rr += dr; ff += df; } }
      }
    }
    return mv;
  },
  attacked(st, sq, by) {
    const B = st.b, r = sq >> 3, f = sq & 7, P = by ? 'P' : 'p', N = by ? 'N' : 'n', K = by ? 'K' : 'k', Rk = by ? 'R' : 'r', Bi = by ? 'B' : 'b', Q = by ? 'Q' : 'q';
    const pr = by ? r + 1 : r - 1;
    for (const df of [-1, 1]) { const ff = f + df; if (pr >= 0 && pr < 8 && ff >= 0 && ff < 8 && B[pr * 8 + ff] === P) return true; }
    for (const [dr, df] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) { const rr = r + dr, ff = f + df; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && B[rr * 8 + ff] === N) return true; }
    for (let dr = -1; dr <= 1; dr++) for (let df = -1; df <= 1; df++) { if (!dr && !df) continue; const rr = r + dr, ff = f + df; if (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && B[rr * 8 + ff] === K) return true; }
    const ray = (dirs, a, c) => { for (const [dr, df] of dirs) { let rr = r + dr, ff = f + df; while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) { const x = B[rr * 8 + ff]; if (x) { if (x === a || x === c) return true; break; } rr += dr; ff += df; } } return false; };
    return ray([[1, 0], [-1, 0], [0, 1], [0, -1]], Rk, Q) || ray([[1, 1], [1, -1], [-1, 1], [-1, -1]], Bi, Q);
  },
  inCheck(st, side) { const k = st.b.indexOf(side ? 'K' : 'k'); return k >= 0 && this.attacked(st, k, !side); },
  make(st, m) {
    const b = st.b.slice(), c = b[m.f]; b[m.t] = c; b[m.f] = ''; const cr = Object.assign({}, st.cr);
    if (c === 'P' && (m.t >> 3) === 0) b[m.t] = 'Q'; if (c === 'p' && (m.t >> 3) === 7) b[m.t] = 'q';
    if (m.castle) { if (m.t === 62) { b[61] = 'R'; b[63] = ''; } if (m.t === 58) { b[59] = 'R'; b[56] = ''; } if (m.t === 6) { b[5] = 'r'; b[7] = ''; } if (m.t === 2) { b[3] = 'r'; b[0] = ''; } }
    if (c === 'K') { cr.K = 0; cr.Q = 0; } if (c === 'k') { cr.k = 0; cr.q = 0; }
    if (m.f === 63 || m.t === 63) cr.K = 0; if (m.f === 56 || m.t === 56) cr.Q = 0; if (m.f === 7 || m.t === 7) cr.k = 0; if (m.f === 0 || m.t === 0) cr.q = 0;
    return { b, w: !st.w, cr };
  },
  legal(st) {
    const side = st.w, out = [];
    for (const m of this.gen(st, side, false)) if (!this.inCheck(this.make(st, m), side)) out.push(m);
    const B = st.b, A = s => this.attacked(st, s, !side);
    if (side) {
      if (st.cr.K && B[60] === 'K' && B[63] === 'R' && !B[61] && !B[62] && !A(60) && !A(61) && !A(62)) out.push({ f: 60, t: 62, castle: 1 });
      if (st.cr.Q && B[60] === 'K' && B[56] === 'R' && !B[59] && !B[58] && !B[57] && !A(60) && !A(59) && !A(58)) out.push({ f: 60, t: 58, castle: 1 });
    } else {
      if (st.cr.k && B[4] === 'k' && B[7] === 'r' && !B[5] && !B[6] && !A(4) && !A(5) && !A(6)) out.push({ f: 4, t: 6, castle: 1 });
      if (st.cr.q && B[4] === 'k' && B[0] === 'r' && !B[3] && !B[2] && !B[1] && !A(4) && !A(3) && !A(2)) out.push({ f: 4, t: 2, castle: 1 });
    }
    return out;
  },
  evaluate(st) {
    let s = 0;
    for (let i = 0; i < 64; i++) {
      const c = st.b[i]; if (!c) continue; const t = c.toLowerCase(), w = this.white(c), r = i >> 3, f = i & 7;
      let v = this.val[t]; const center = (3.5 - Math.abs(3.5 - f)) + (3.5 - Math.abs(3.5 - r));
      if (t === 'n' || t === 'b') v += center * 4; if (t === 'p') v += (w ? 6 - r : r - 1) * 6 + (f >= 2 && f <= 5 ? 4 : 0); if (t === 'q') v += center;
      s += w ? v : -v;
    }
    return s;
  },
  quiet(st, a, bt, d) {
    const stand = (st.w ? 1 : -1) * this.evaluate(st); if (d === 0) return stand; if (stand >= bt) return stand; if (stand > a) a = stand;
    for (const m of this.gen(st, st.w, true)) { const n = this.make(st, m); if (this.inCheck(n, st.w)) continue; const sc = -this.quiet(n, -bt, -a, d - 1); if (sc >= bt) return sc; if (sc > a) a = sc; }
    return a;
  },
  search(st, depth, a, bt) {
    if (depth === 0) return this.quiet(st, a, bt, 2);
    const ms = this.legal(st); if (!ms.length) return this.inCheck(st, st.w) ? -99999 - depth : 0;
    ms.sort((x, y) => (y.cap ? this.val[y.cap.toLowerCase()] : 0) - (x.cap ? this.val[x.cap.toLowerCase()] : 0));
    for (const m of ms) { const sc = -this.search(this.make(st, m), depth - 1, -bt, -a); if (sc >= bt) return sc; if (sc > a) a = sc; }
    return a;
  },
  best(st, depth = 2) {
    const ms = this.legal(st).sort(() => Math.random() - 0.5); let best = null, bs = -1e9;
    for (const m of ms) { const sc = -this.search(this.make(st, m), depth - 1, -1e9, 1e9) + rnd(0, 10); if (sc > bs) { bs = sc; best = m; } }
    return best;
  }
};
const BOYD_CHESS = {
  1: ["Ready to lose, Cheese?", "I've never lost a game in space.", "Bold move. Wrong, but bold."],
  2: ["Did you hear tapping on the hull earlier?", "Concentrate, Callum.", "Your bishop looks nervous."],
  4: ["Someone moved my pieces into the shape of a key last night...", "I don't like this, Callum.", "Who keeps whispering my name?"],
  def: ["Your move, Cheese.", "Interesting...", "Checkmate is coming!", "I had a dream about keys. Weird."]
};
MG.chess = {
  BX: 12, BY: 16, SQ: 18,
  init(o) { o.st = CH.init(); o.sel = -1; o.cur = 52; o.moves = []; o.turn = 'you'; o.msg = "You're white. Tap a piece, then where it goes."; o.think = 0; o.over = null; o.last = null; o.ply = 0; o.lines = BOYD_CHESS[o.day] || BOYD_CHESS.def; },
  sqAt(p) { const c = Math.floor((p.x - this.BX) / this.SQ), r = Math.floor((p.y - this.BY) / this.SQ); return c >= 0 && c < 8 && r >= 0 && r < 8 ? r * 8 + c : -1; },
  update(o, dt) {
    if (o.over) { o.overT -= dt; const t = Input.eatTap(); if (o.overT <= 0 || (o.overT < 2 && (Input.pressed('a') || t))) { o.doneT = 0.01; o.res = o.over; } return; }
    if (o.turn === 'boyd') { Input.taps.length = 0; o.think -= dt; if (o.think <= 0) { const m = CH.best(o.st, 2); if (m) this.doMove(o, m); } return; }
    if (Input.pressed('left')) o.cur = (o.cur & ~7) | (((o.cur & 7) + 7) & 7); if (Input.pressed('right')) o.cur = (o.cur & ~7) | (((o.cur & 7) + 1) & 7);
    if (Input.pressed('up')) o.cur = (o.cur + 56) & 63; if (Input.pressed('down')) o.cur = (o.cur + 8) & 63;
    if (Input.pressed('a')) this.click(o, o.cur);
    const tp = Input.eatTap(); if (tp) { const s = this.sqAt(tp); if (s >= 0) { o.cur = s; this.click(o, s); } }
  },
  click(o, sq) {
    if (o.sel >= 0) { const m = o.moves.find(m => m.t === sq); if (m) { this.doMove(o, m); return; } }
    const c = o.st.b[sq];
    if (c && CH.white(c)) { o.sel = sq; o.moves = CH.legal(o.st).filter(m => m.f === sq); sfx('select'); } else { o.sel = -1; o.moves = []; }
  },
  doMove(o, m) {
    o.st = CH.make(o.st, m); o.last = m; o.sel = -1; o.moves = []; o.ply++; sfx('chess');
    const nxt = CH.legal(o.st), chk = CH.inCheck(o.st, o.st.w);
    if (!nxt.length) {
      if (chk) { o.over = o.st.w ? 'lose' : 'win'; o.msg = o.st.w ? 'Checkmate! Boyd wins. "GG, Cheese."' : 'CHECKMATE! You beat Boyd!'; }
      else { o.over = 'draw'; o.msg = "Stalemate! It's a draw."; }
      o.overT = 4; sfx(o.over === 'win' ? 'win' : 'lose'); return;
    }
    if (o.ply >= 200) { o.over = 'draw'; o.msg = 'Draw - that took forever!'; o.overT = 4; return; }
    if (o.st.w) { o.turn = 'you'; o.msg = chk ? 'Check! Protect your king!' : (Math.random() < 0.35 ? pick(o.lines) : 'Your move.'); }
    else { o.turn = 'boyd'; o.think = 0.7; o.msg = chk ? 'Check! Boyd is sweating...' : 'Boyd is thinking...'; }
  },
  draw(o) {
    box(4, 4, W - 8, H - 8);
    const { BX, BY, SQ } = this;
    R(ctx, BX - 2, BY - 2, SQ * 8 + 4, SQ * 8 + 4, '#3e2723');
    for (let i = 0; i < 64; i++) {
      const r = i >> 3, c = i & 7, x = BX + c * SQ, y = BY + r * SQ;
      R(ctx, x, y, SQ, SQ, (r + c) % 2 ? '#a5734a' : '#ecd9b8');
      if (o.last && (o.last.f === i || o.last.t === i)) R(ctx, x, y, SQ, SQ, 'rgba(255,235,59,0.35)');
      if (o.sel === i) R(ctx, x, y, SQ, SQ, 'rgba(76,175,80,0.55)');
      const p = o.st.b[i]; if (p) { const img = (CH.white(p) ? SPR.chessW : SPR.chessB)[p.toLowerCase()]; ctx.drawImage(img, x + 3, y + 3, 12, 12); }
      if (o.moves.some(m => m.t === i)) { ctx.fillStyle = 'rgba(30,120,40,0.7)'; ctx.beginPath(); ctx.arc(x + SQ / 2, y + SQ / 2, p ? 7 : 3, 0, TAU); ctx.fill(); }
    }
    if (!Input.touch && o.turn === 'you' && !o.over) { ctx.strokeStyle = '#2196f3'; ctx.lineWidth = 1.5; ctx.strokeRect(BX + (o.cur & 7) * SQ + 0.75, BY + (o.cur >> 3) * SQ + 0.75, SQ - 1.5, SQ - 1.5); }
    const px = 172;
    R(ctx, px, 22, 36, 30, '#1a2050'); ctx.drawImage(SPR.boyd.portrait, px + 2, 25, 32, 24);
    txt('Boyd O. Algo', px + 42, 24, NAME_COL.boyd, 8); txt('Chess champion', px + 42, 35, '#9fa8da', 6.5); txt('(black)', px + 42, 44, '#9fa8da', 6.5);
    box(px, 58, 138, 64, 'rgba(20,24,50,0.95)', '#4a5aa8');
    wrapText(o.msg, 128, 7.5).slice(0, 6).forEach((l, i) => txt(l, px + 5, 62 + i * 10, o.over === 'win' ? '#69f0ae' : '#fff', 7.5));
    txt('You: Callum (white)', px, 128, '#ff8a80', 7);
    txt('Tap X or press B to resign', px, 140, '#777', 6.5);
    if (o.over) txt('Tap to continue', px, 152, '#ffd54f', 7.5);
  }
};
