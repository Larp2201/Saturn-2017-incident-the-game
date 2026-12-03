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
      const img = por === 'key' ? SPR.keyPortrait : SPR[por].portrait;
      R(ctx, bx + 4, by + 4, 36, 39, '#1a2050'); ctx.drawImage(img, bx + 6, by + 12, 32, 24); tx = bx + 46;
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
      const cw = 168, ch = 14, cx = W - cw - 6, cy = by - d.choices.length * ch - 6;
      box(cx - 2, cy - 3, cw + 4, d.choices.length * ch + 5);
      d.crec = d.choices.map((c, i) => { const r = { x: cx, y: cy + i * ch, w: cw, h: ch - 1 }; if (i === d.sel) R(ctx, r.x, r.y, r.w, r.h, 'rgba(127,147,255,0.3)'); txt((i === d.sel ? '> ' : '  ') + c, r.x + 3, r.y + 3, i === d.sel ? '#ffd54f' : '#fff', 8); return r; });
    }
  },
  toast(text, col = '#a5ff8a') { this.toasts.push({ text, col, t: 2.4 }); },
  drawToasts() {
    this.toasts.forEach((t, i) => { ctx.globalAlpha = clamp(t.t * 2, 0, 1); setFont(8); const w = ctx.measureText(t.text).width + 14; box(W / 2 - w / 2, 22 + i * 16, w, 14, 'rgba(8,10,28,0.9)', t.col); txt(t.text, W / 2, 25 + i * 16, t.col, 8, 'center'); ctx.globalAlpha = 1; });
  },
  drawBoard() {
    const B = this.board; if (!B) return;
    R(ctx, 0, 0, W, H, '#000');
    const st = Story.status;
    CREW_ORDER.forEach((id, i) => {
      const y = 4 + i * 33, s = st[id] || 'alive';
      ctx.drawImage(SPR[id].portrait, 8, y + 2, 32, 24);
      if (s === 'dead') { ctx.fillStyle = 'rgba(255,0,0,0.45)'; ctx.fillRect(8, y + 2, 32, 24); }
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
function drawHUD() {
  const cx = World.cam.x, cy = World.cam.y;
  if (Story.hud) {
    const obj = Story.objective();
    setFont(7.5); const w = Math.max(92, ctx.measureText(obj || '').width + 12);
    box(2, 2, Math.min(w, 250), obj ? 25 : 14, 'rgba(8,10,28,0.8)', '#4a5aa8');
    txt(Story.clockText(), 6, 4, '#80deea', 7.5);
    if (obj) txt(obj, 6, 14, '#fff', 7.5);
    const tp = Story.targetPos();
    if (tp) {
      const sx = tp.x - cx, sy = tp.y - cy;
      if (sx > 8 && sx < W - 8 && sy > 30 && sy < H - 8) {
        const bob = Math.sin(World.t * 6) * 2; ctx.fillStyle = '#ffd54f';
        ctx.beginPath(); ctx.moveTo(sx - 4, sy - 26 + bob); ctx.lineTo(sx + 4, sy - 26 + bob); ctx.lineTo(sx, sy - 20 + bob); ctx.fill();
      } else {
        const px = World.player.x - cx, py = World.player.y - 8 - cy, a = Math.atan2(sy - py, sx - px);
        const ex = clamp(px + Math.cos(a) * 200, 14, W - 14), ey = clamp(py + Math.sin(a) * 200, 34, H - 14);
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(a); ctx.fillStyle = '#ffd54f';
        ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, -5); ctx.lineTo(-5, 5); ctx.fill(); ctx.restore();
      }
    }
  }
  if (World.roomT > 0 && World.room) { ctx.globalAlpha = clamp(World.roomT, 0, 1); txt(ROOMS[World.room][4], W / 2, 32, '#ffffff', 9, 'center'); ctx.globalAlpha = 1; }
  const n = World.near;
  if (n && !UI.dlg && !Script.busy) {
    const x = n.x - cx, y = n.y - cy; setFont(7); const w = ctx.measureText(n.label).width + 16;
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
    if (q.adj) { const r = m.rects[i]; q.adj(tp.x < r.x + r.w - 62 && tp.x > r.x + r.w - 100 ? -1 : 1); sfx('select'); } else { sfx('confirm'); q.fn(); }
    return;
  }
}
function menuDraw(m, x, y, w, rh = 15, sz = 8.5) {
  m.rects = [];
  m.items.forEach((it, i) => {
    const r = { x, y: y + i * rh, w, h: rh - 2 }; m.rects.push(r); const sel = i === m.sel;
    if (sel) R(ctx, r.x, r.y, r.w, r.h, 'rgba(127,147,255,0.28)');
    txt((sel ? '> ' : '  ') + it.label, x + 4, r.y + (rh - 2 - sz) / 2, it.dis ? '#5a5a6a' : (sel ? '#ffd54f' : '#ffffff'), sz);
    if (it.val) { const v = it.val(); txt('<', x + w - 92, r.y + (rh - 2 - sz) / 2, '#7f93ff', sz); txt(v, x + w - 52, r.y + (rh - 2 - sz) / 2, '#fff', sz, 'center'); txt('>', x + w - 14, r.y + (rh - 2 - sz) / 2, '#7f93ff', sz); }
  });
}
