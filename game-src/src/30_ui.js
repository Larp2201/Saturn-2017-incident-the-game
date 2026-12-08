// ================= UI: dialogue, crew status board, HUD, menus =================
const SPK = {
  callum: ['Callum B. Cheese', 'callum'], ahmed: ['Ahmed A. Alamin', 'ahmed'], boyd: ['Boyd O. Algo', 'boyd'], chris: ['Christopher T.', 'chris'],
  anthony: ['Anthony Was', 'anthony'], anchor: ['MASA News Anchor', 'anchor'], masa: ['MASA Control', 'masa'], keys: ['THE KEYS', 'key'],
  keyahmed: ['KEYS AHMED', 'keyahmed'], ship: ['SHIP COMPUTER', null], none: ['', null]
};
const NAME_COL = { callum: '#ff8a80', ahmed: '#9ccc65', boyd: '#64b5f6', chris: '#fff176', anthony: '#ffb74d', keys: '#ffd54f', keyahmed: '#ffd54f', ship: '#80deea', anchor: '#b39ddb', masa: '#80deea' };
const CREW_ORDER = ['boyd', 'chris', 'anthony', 'ahmed', 'callum'];

const UI = {
  dlg: null, toasts: [], board: null,
  open(who, text, opt = {}) {
    this.dlg = { who, text, shown: 0, choices: opt.choices || null, sel: 0, done: false, value: -1, t: 0, crec: [] };
    if (who === 'keys' || who === 'keyahmed') { sfx('keys'); if (/keys|algo/i.test(text)) speak(text.replace(/[.!]/g, ' ')); }
  },
  update(dt) {
    for (const t of this.toasts) t.t -= dt; this.toasts = this.toasts.filter(t => t.t > 0);
    const d = this.dlg; if (!d || d.done) return;
    d.t += dt;
    const spd = [28, 55, 110, 99999][SET().text] || 55, before = Math.floor(d.shown);
    d.shown = Math.min(d.text.length, d.shown + spd * dt);
    if (Math.floor(d.shown) > before && Math.floor(d.shown) % 3 === 0) sfx('blip');
    if (d.t < 0.15) { Input.taps.length = 0; return; }
    const full = d.shown >= d.text.length;
    if (d.choices && full) {
      if (Input.pressed('up')) { d.sel = (d.sel + d.choices.length - 1) % d.choices.length; sfx('select'); }
      if (Input.pressed('down')) { d.sel = (d.sel + 1) % d.choices.length; sfx('select'); }
    }
    const tap = Input.eatTap();
    if (!Input.pressed('a') && !tap) return;
    if (!full) { d.shown = d.text.length; return; }
    if (d.choices) {
      if (tap) { const i = d.crec.findIndex(r => inRect(tap, r)); if (i < 0) return; d.sel = i; }
      d.value = d.sel; sfx('confirm'); d.done = true;
    } else d.done = true;
  },
  draw() {
    const d = this.dlg; if (!d || d.done) return;
    const [name, por] = SPK[d.who] || [d.who, null];
    const bx = 4, by = H - 50, bw = W - 8, bh = 47;
    box(bx, by, bw, bh, d.who === 'keys' || d.who === 'keyahmed' ? 'rgba(40,6,6,0.94)' : undefined, d.who === 'keys' || d.who === 'keyahmed' ? '#ff5252' : undefined);
    let tx = bx + 7;
    if (por) {
      if (photoOf(por === 'key' ? 'key' : 'x') && por === 'key') drawPhoto('key', bx + 3, by + 3, 38, 41); else if (por !== 'key' && photoOf(d.who === 'keyahmed' ? 'keyahmed' : por)) drawPhoto(d.who === 'keyahmed' ? 'keyahmed' : por, bx + 5, by + 5, 34, 37); else ctx.drawImage(por === 'key' ? SPR.keyPortrait : SPR[por].portrait, bx + 6, by + 12, 32, 24); tx = bx + 46;
    }
    if (name) txt(name, tx, by + 4, NAME_COL[d.who] || '#ffd54f', 7.5);
    const lines = wrapText(d.text, bw - (tx - bx) - 8, 8);
    let n = Math.floor(d.shown);
    const shaky = d.who === 'keys' || d.who === 'keyahmed';
    lines.slice(0, 3).forEach((ln, i) => {
      const part = ln.slice(0, Math.max(0, n)); n -= ln.length + 1;
      txt(part, tx + (shaky ? rnd(-0.5, 0.5) : 0), by + 15 + i * 10 + (shaky ? rnd(-0.5, 0.5) : 0), shaky ? '#ffcdd2' : '#fff', 8);
    });
    if (d.shown >= d.text.length && !d.choices && Math.floor(performance.now() / 350) % 2) txt('v', bx + bw - 10, by + bh - 11, '#ffd54f', 8);
    if (d.choices && d.shown >= d.text.length) {
      setFont(8); const longest = Math.max(...d.choices.map(c => ctx.measureText('> ' + c).width)), cw = clamp(longest + 10, 168, W - 16), csz = fitSize('> ' + d.choices.reduce((m, c) => c.length > m.length ? c : m, ''), cw - 8, 8, 6.5);
      const ch = 14, cx = W - cw - 6, cy = by - d.choices.length * ch - 6;
      box(cx - 2, cy - 3, cw + 4, d.choices.length * ch + 5);
      d.crec = d.choices.map((c, i) => { const r = { x: cx, y: cy + i * ch, w: cw, h: ch - 1 }; if (i === d.sel) R(ctx, r.x, r.y, r.w, r.h, 'rgba(127,147,255,0.3)'); txt((i === d.sel ? '> ' : '  ') + c, r.x + 3, r.y + 3, i === d.sel ? '#ffd54f' : '#fff', csz); return r; });
    }
  },
  toast(text, col = '#a5ff8a') { this.toasts.push({ text, col, t: 2.4 }); },
  drawToasts() {
    this.toasts.forEach((t, i) => { ctx.globalAlpha = clamp(t.t * 2, 0, 1); setFont(8); const w = ctx.measureText(t.text).width + 14; box(W / 2 - w / 2, 34 + i * 16, w, 14, 'rgba(8,10,28,0.9)', t.col); txt(t.text, W / 2, 37 + i * 16, t.col, 8, 'center'); ctx.globalAlpha = 1; });
  },
  drawBoard() {
    const B = this.board; if (!B) return;
    R(ctx, 0, 0, W, H, '#000');
    const st = Story.status;
    CREW_ORDER.forEach((id, i) => {
      const y = 4 + i * 33, s = st[id] || 'alive';
      if (photoOf(id)) drawPhoto(id, 8, y + 1, 32, 26); else ctx.drawImage(SPR[id].portrait, 8, y + 2, 32, 24);
      if (s === 'dead') { ctx.fillStyle = 'rgba(255,0,0,0.45)'; ctx.fillRect(8, y + 1, 32, 26); }
      R(ctx, 8, y + 26, 32, 1, '#333');
      const lab = { alive: 'Status: alive', sleeping: 'Status: sleeping', unknown: 'Status: Unknown', dead: 'Status: dead', fighting: 'Status: fighting' }[s] || 'Status: ' + s;
      const col = { alive: '#5cff5c', sleeping: '#5cff5c', unknown: '#ffffff', dead: '#ff6b6b', fighting: '#ffb74d' }[s] || '#fff';
      const flash = B.hl === id && B.t < 1.2 && Math.floor(B.t * 8) % 2;
      if (!flash) txt(lab, 48, y + 3, col, 11, 'left', '#000');
      txt(SPK[id][0], W - 8, y + 6, '#fff', 7, 'right');
      if (B.caption && B.hl === id) txt(B.caption, 56, y + 17, '#fff', 8);
    });
    txt('2017 saturn incident', W - 8, H - 11, '#fff', 7, 'right');
    if (B.title) txt(B.title, 8, H - 11, '#ffd54f', 7);
    if (B.t > 0.8 && Math.floor(B.t * 2) % 2) txt('tap / A', W / 2, H - 11, '#777', 6.5, 'center');
  }
};
// the crew's real faces from the original video, as low-res photos (FACES in 79_faces.js)
const PHOTOS = {};
function photoOf(id) {
  if (PHOTOS[id] !== undefined) return PHOTOS[id];
  const src = typeof FACES !== 'undefined' && FACES[id === 'keyahmed' ? 'ahmed' : id]; if (!src) return PHOTOS[id] = null;
  const c = document.createElement('canvas'); c.width = src.w; c.height = src.h; const g = c.getContext('2d'), im = g.createImageData(src.w, src.h), b = atob(src.d);
  for (let i = 0; i < src.w * src.h; i++) { let r = b.charCodeAt(i * 3), gg = b.charCodeAt(i * 3 + 1), bl = b.charCodeAt(i * 3 + 2); if (id === 'keyahmed') { const l = (r * 0.3 + gg * 0.59 + bl * 0.11) / 255 * 1.6 + 0.15; r = Math.min(255, 255 * l); gg = Math.min(255, 196 * l); bl = Math.min(255, 60 * l); } im.data.set([r, gg, bl, 255], i * 4); }
  if (id === 'keyahmed') for (const x of [6, 7, 16, 17]) im.data.set([255, 40, 40, 255], (21 * src.w + x) * 4);
  g.putImageData(im, 0, 0); return PHOTOS[id] = c;
}
// a photo on the blue studio backdrop, like the status screen in the video
function drawPhoto(id, x, y, w, h) {
  const c = photoOf(id), k = Math.max(w / c.width, h / c.height), sw = w / k, sh = h / k;
  ctx.imageSmoothingEnabled = true; ctx.drawImage(c, (c.width - sw) / 2, Math.max(0, c.height - sh) * 0.6, sw, sh, x, y, w, h); ctx.imageSmoothingEnabled = false;
}
function say(who, text) { return { start() { UI.open(who, text); }, update() { if (UI.dlg && UI.dlg.done) { UI.dlg = null; return true; } return !UI.dlg; } }; }
function ask(who, text, choices) { return { start() { UI.open(who, text, { choices }); }, update() { if (UI.dlg && UI.dlg.done) { this.value = UI.dlg.value; UI.dlg = null; return true; } return false; } }; }
function* T(who, ...lines) { for (const l of lines) yield say(who, l); }
function board(caption = null, hl = null, title = null) {
  return { start() { UI.board = { caption, hl, title, t: 0 }; }, update(dt) {
    UI.board.t += dt; const tap = Input.eatTap();
    if (UI.board.t > 0.8 && (Input.pressed('a') || tap)) { UI.board = null; sfx('select'); return true; }
    return false;
  } };
}

// ---- HUD while exploring ----
// ---- the guide: works out the walking route to the next task (through doors, round furniture) ----
const Guide = {
  key: '', path: null,
  walk(tx, ty) {
    if (!isFloor(tx, ty) || Ship.blocked.has(tx + ',' + ty)) return false;
    return !solidAt(tx * TS + 8, ty * TS + 11);
  },
  route(px, py, gx, gy) {
    const sx = Math.floor(px / TS), sy = Math.floor((py - 2) / TS), ex = Math.floor(gx / TS), ey = Math.floor((gy - 2) / TS);
    const key = [sx, sy, ex, ey, MAP && MAP.id, Ship.blocked.size].join(',');
    if (key === this.key) return this.path;
    this.key = key; this.path = null;
    const prev = new Map(), q = [[sx, sy]], id = (x, y) => y * MW + x, goalOk = this.walk(ex, ey); prev.set(id(sx, sy), -1);
    let end = null;
    for (let h = 0; h < q.length; h++) {
      const [x, y] = q[h];
      if ((x === ex && y === ey) || (!goalOk && Math.abs(x - ex) + Math.abs(y - ey) <= 1)) { end = [x, y]; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = id(nx, ny);
        if (prev.has(k) || !this.walk(nx, ny)) continue;
        prev.set(k, id(x, y)); q.push([nx, ny]);
      }
    }
    if (!end) return null;
    const out = []; let k = id(end[0], end[1]);
    while (k !== -1) { out.push({ x: (k % MW) * TS + 8, y: Math.floor(k / MW) * TS + 10 }); k = prev.get(k); }
    out.reverse(); out.push({ x: gx, y: gy - 2 });
    return this.path = out;
  }
};
function hudObjective(obj) {
  // fit the task text inside its box: smaller font first, then two lines
  let sz = 7.5; setFont(sz); let lines = [obj];
  if (ctx.measureText(obj).width > 270) { sz = 6.5; setFont(sz); if (ctx.measureText(obj).width > 270) lines = wrapText(obj, 270, sz).slice(0, 2); }
  setFont(sz); const w = Math.max(92, ...lines.map(l => ctx.measureText(l).width + 12));
  return { sz, lines, w: Math.min(w, 284) };
}
function drawHUD() {
  const cx = World.cam.x, cy = World.cam.y;
  if (Story.hud) {
    const obj = Story.objective(), O = obj ? hudObjective(obj) : null, bh = !O ? 14 : O.lines.length > 1 ? 32 : 25;
    box(2, 2, O ? O.w : 92, bh, 'rgba(8,10,28,0.8)', '#4a5aa8');
    txt(Story.clockText(), 6, 4, '#80deea', 7.5);
    if (O) O.lines.forEach((l, i) => txt(l, 6, 14 + i * 8, '#fff', O.sz));
    const tp = Story.targetPos(), p = World.player;
    if (tp && p && !Combat.active) {
      const path = Guide.route(p.x, p.y, tp.x, tp.y);
      const sx = tp.x - cx, sy = tp.y - cy, onScreen = sx > 8 && sx < W - 8 && sy > 30 && sy < H - 8;
      if (path && path.length > 2) {
        const pulse = World.t * 6;
        for (let i = 1; i < Math.min(path.length - 1, 18); i++) {
          const q = path[i]; ctx.globalAlpha = clamp(0.85 - i * 0.04, 0.2, 0.85) * (0.6 + 0.4 * Math.sin(pulse - i * 0.8));
          R(ctx, Math.round(q.x - cx - 1.5), Math.round(q.y - cy - 1.5), 3, 3, '#ffd54f');
        }
        ctx.globalAlpha = 1;
      }
      if (onScreen) {
        const bob = Math.sin(World.t * 6) * 2; ctx.fillStyle = '#ffd54f';
        ctx.beginPath(); ctx.moveTo(sx - 4, sy - 26 + bob); ctx.lineTo(sx + 4, sy - 26 + bob); ctx.lineTo(sx, sy - 20 + bob); ctx.fill();
      }
      if (!onScreen || (path && path.length > 6)) {
        // arrow beside the player, pointing along the route (a few tiles ahead)
        const look = path ? path[Math.min(path.length - 1, 3)] : tp;
        const px = p.x - cx, py = p.y - 9 - cy, a = Math.atan2(look.y - 9 - cy - py, look.x - cx - px);
        const ex = px + Math.cos(a) * 17, ey = py + Math.sin(a) * 15;
        ctx.save(); ctx.translate(Math.round(ex), Math.round(ey)); ctx.rotate(a);
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -6); ctx.lineTo(-5, 6); ctx.fill();
        ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.moveTo(6.5, 0); ctx.lineTo(-4, -4.5); ctx.lineTo(-4, 4.5); ctx.fill(); ctx.restore();
      }
    }
  }
  if (World.roomT > 0 && World.room && !Combat.wheel && !(Combat.active && Combat.boss)) { const ty = 36 + UI.toasts.length * 16; ctx.globalAlpha = clamp(World.roomT, 0, 1); txt(ROOMS[World.room][4], W / 2, ty, '#ffffff', 9, 'center'); ctx.globalAlpha = 1; }
  const n = World.near;
  if (n && !UI.dlg && !Script.busy) {
    const x = n.x - cx; let y = n.y - cy; setFont(7); const w = ctx.measureText(n.label).width + 16;
    const minY = 50 + UI.toasts.length * 16; if ((Story.hud || UI.toasts.length) && y - 12 < minY - 14) y = Math.max(y, minY);
    box(Math.round(x - w / 2), Math.round(y - 12), w, 11, 'rgba(8,10,28,0.88)', '#ffd54f');
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(x - w / 2 + 6, y - 6.5, 3.5, 0, TAU); ctx.fill();
    txt('A', x - w / 2 + 6, y - 10, '#000', 5.5, 'center', null); txt(n.label, x - w / 2 + 12, y - 10, '#fff', 7);
  }
}
function drawPad() {
  if (!Input.touch || !Input.pad) return;
  ctx.globalAlpha = 0.4;
  const j = Input.joy, ox = j ? j.ox : 48, oy = j ? j.oy : 134;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox, oy, 22, 0, TAU); ctx.stroke();
  let kx = ox, ky = oy; if (j) { const dx = j.x - j.ox, dy = j.y - j.oy, m = Math.hypot(dx, dy) || 1, k = Math.min(1, 22 / m); kx = ox + dx * k; ky = oy + dy * k; }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(kx, ky, 9, 0, TAU); ctx.fill();
  const armed = Combat.active && Combat.cfg.armed;
  ctx.fillStyle = Input.vt.a ? '#ffd54f' : (armed ? '#ff5252' : '#ffffff'); ctx.beginPath(); ctx.arc(Input.A.x, Input.A.y, Input.A.r, 0, TAU); ctx.fill();
  ctx.fillStyle = Input.vt.b ? '#ffd54f' : '#ffffff'; ctx.beginPath(); ctx.arc(Input.B.x, Input.B.y, Input.B.r, 0, TAU); ctx.fill();
  ctx.globalAlpha = 0.9;
  txt(armed ? 'FIRE' : 'A', Input.A.x, Input.A.y - 4.5, '#000', armed ? 7 : 9, 'center', null);
  txt('B', Input.B.x, Input.B.y - 4, '#000', 8, 'center', null);
  if (Input.gunOn) { ctx.globalAlpha = 0.5; ctx.fillStyle = Input.vt.gun ? '#ffd54f' : '#80deea'; ctx.beginPath(); ctx.arc(Input.G.x, Input.G.y, Input.G.r, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.9; txt('GUN', Input.G.x, Input.G.y - 3.5, '#000', 6, 'center', null); }
  ctx.globalAlpha = 1;
}
function drawPauseBtn() {
  const P = Input.P; ctx.globalAlpha = 0.7; box(P.x, P.y, P.w, P.h, 'rgba(8,10,28,0.7)', '#7f93ff');
  R(ctx, P.x + 8, P.y + 4, 3, 9, '#fff'); R(ctx, P.x + 14, P.y + 4, 3, 9, '#fff'); ctx.globalAlpha = 1;
}

// ---- generic menus ----
function makeMenu(items) { return { items, sel: 0, rects: [] }; }
function menuUpdate(m) {
  const n = m.items.length, ok = i => !m.items[i].dis;
  if (Input.pressed('up')) { do { m.sel = (m.sel + n - 1) % n; } while (!ok(m.sel)); sfx('select'); }
  if (Input.pressed('down')) { do { m.sel = (m.sel + 1) % n; } while (!ok(m.sel)); sfx('select'); }
  const it = m.items[m.sel];
  if (it.adj && (Input.pressed('left') || Input.pressed('right'))) { it.adj(Input.pressed('left') ? -1 : 1); sfx('select'); }
  if (Input.pressed('a') && !it.dis) { if (it.adj) { it.adj(1); sfx('select'); } else { sfx('confirm'); it.fn(); } return; }
  const tp = Input.eatTap();
  if (tp) for (let i = 0; i < m.rects.length; i++) if (inRect(tp, m.rects[i]) && !m.items[i].dis) {
    m.sel = i; const q = m.items[i];
    if (q.adj) { const r = m.rects[i]; q.adj(tp.x < r.x + r.w - 52 && tp.x > r.x + r.w - 90 ? -1 : 1); sfx('select'); } else { sfx('confirm'); q.fn(); }
    return;
  }
}
// one menu row in the 3D edition style: gold bar and fade on the selected row, values in cyan
function menuRow(it, r, sel, sz) {
  const ty = r.y + (r.h - sz) / 2;
  if (sel) { const g = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0); g.addColorStop(0, 'rgba(255,213,79,0.3)'); g.addColorStop(1, 'rgba(255,213,79,0)'); ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.fillStyle = '#ffd54f'; ctx.fillRect(r.x, r.y, 1.5, r.h); }
  txt(it.label, r.x + 6, ty, it.dis ? '#4f5566' : sel ? '#ffd54f' : '#e8ecf5', sz);
  if (it.sub) txt(it.sub, r.x + r.w - 3, r.y + (r.h - 5.5) / 2, it.dis ? '#3f4556' : sel ? '#80deea' : '#6f86a8', 5.5, 'right', null);
  if (it.val) { const v = it.val(); txt('<', r.x + r.w - 72, ty, '#80deea', sz); txt(v, r.x + r.w - 40, ty, '#fff', sz, 'center'); txt('>', r.x + r.w - 12, ty, '#80deea', sz); }
}
function menuDraw(m, x, y, w, rh = 15, sz = 8.5) {
  m.rects = [];
  m.items.forEach((it, i) => { const r = { x, y: y + i * rh, w, h: rh - 1.5 }; m.rects.push(r); menuRow(it, r, i === m.sel, sz); });
}
