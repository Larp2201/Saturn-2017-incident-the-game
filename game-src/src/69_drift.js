// ================= ENDLESS DRIFT: build your own astronaut =================
const ASTRO = {
  suits: [['White', '#e8ecf2', '#a9b3c4', '#e53935'], ['Orange', '#ff9800', '#e65100', '#fff3e0'], ['Black', '#37474f', '#212121', '#ffd54f'], ['Blue', '#42a5f5', '#1565c0', '#ffffff'],
    ['Pink', '#f48fb1', '#c2185b', '#ffffff'], ['Green', '#66bb6a', '#2e7d32', '#ffeb3b'], ['Gold', '#ffd54f', '#c49000', '#5d4037'], ['Purple', '#9575cd', '#4527a0', '#80deea'], ['Red', '#e53935', '#8e0000', '#ffffff']],
  hairs: [['Black', '#161112'], ['Dark brown', '#3b2a20'], ['Brown', '#6d4c33'], ['Light brown', '#b48a62'], ['Ginger', '#c8743a'], ['Blonde', '#e6c35c'], ['White', '#e0e0e0'], ['Blue', '#42a5f5'], ['Pink', '#f06292'], ['Green', '#66bb6a']],
  styles: ['Short', 'Long', 'Spiky', 'Afro', 'Mohawk', 'Bald'],
  skins: [['Light', '#f6cfb0'], ['Fair', '#f1c6a0'], ['Medium', '#d9a37f'], ['Tan', '#b97f57'], ['Brown', '#8a5a3a'], ['Dark', '#5a3824']],
  visors: [['Gold', 'rgba(255,193,7,0.75)'], ['Blue', 'rgba(79,195,247,0.7)'], ['Green', 'rgba(105,240,174,0.7)'], ['Red', 'rgba(255,82,82,0.7)'], ['Purple', 'rgba(179,157,219,0.75)'], ['Clear', 'rgba(220,240,255,0.25)']]
};
function astroGet() {
  const d = { name: 'ASTRONAUT', suit: 0, hair: 1, style: 0, skin: 1, visor: 0 };
  if (!Save.d.astro) Save.d.astro = d; else for (const k in d) if (Save.d.astro[k] == null) Save.d.astro[k] = d[k];
  return Save.d.astro;
}
let ASTRO_CACHE = { key: '', spr: null };
function buildAstro(a) {
  const key = JSON.stringify(a); if (ASTRO_CACHE.key === key) return ASTRO_CACHE.spr;
  const S = ASTRO.suits[a.suit], P = { h: ASTRO.hairs[a.hair][1], s: ASTRO.skins[a.skin][1], c: S[3], w: S[1], g: S[2] }, pal = crewPal(P), st = ASTRO.styles[a.style];
  const rows = (d, extra) => { let r = SP_TOP[d].concat(extra || []); if (st === 'Bald' || st === 'Mohawk') r = r.map((ln, i) => i < 7 ? ln.replace(/h/g, 's') : ln); return r; };
  const paint = (c, d) => {
    const g = c.getContext('2d'), hc = P.h;
    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    if (st === 'Long') { if (d === 'down') { px(2, 5, 2, 5, hc); px(12, 5, 2, 5, hc); px(2, 10, 1, 1, '#141420'); px(13, 10, 1, 1, '#141420'); } else if (d === 'up') px(3, 6, 10, 4, hc); else px(9, 5, 3, 5, hc); }
    if (st === 'Spiky') { for (const x of [4, 7, 10]) { px(x, 0, 2, 1, hc); px(x + 0.5, -1, 1, 1, hc); } px(3, 0, 1, 1, '#141420'); px(12, 0, 1, 1, '#141420'); }
    if (st === 'Afro') { px(2, 0, 12, 3, hc); px(1, 1, 14, 2, hc); px(2, 3, 1, 2, hc); px(13, 3, 1, 2, hc); px(1, 0, 1, 1, '#141420'); px(14, 0, 1, 1, '#141420'); }
    if (st === 'Mohawk') { if (d === 'side') px(4, 0, 6, 2, hc); else px(7, 0, 2, 4, hc); }
  };
  const o = {};
  for (const d of ['down', 'up', 'side']) o[d] = [0, 1].map(f => { const c = mk(rows(d, SP_LEG[d][f]), pal); paint(c, d); return c; });
  o.portrait = mk(rows('down').slice(0, 12), pal); paint(o.portrait, 'down');
  ASTRO_CACHE = { key, spr: o }; return o;
}
// draws the astronaut at scale s with x,y = top-left of the 16x16 sprite
function drawAstro(g, x, y, s, a, opt = {}) {
  const spr = buildAstro(a), img = opt.portrait ? spr.portrait : spr.down[opt.frame || 0];
  g.imageSmoothingEnabled = false; g.drawImage(img, Math.round(x), Math.round(y), img.width * s, img.height * s);
  if (opt.helmet === false) return;
  const cx = x + 8 * s, cy = y + 4.5 * s, r = 6.8 * s;
  g.fillStyle = 'rgba(200,230,255,0.12)'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.strokeStyle = '#eceff1'; g.lineWidth = Math.max(1, s * 0.7); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  g.fillStyle = ASTRO.visors[a.visor][1]; g.beginPath(); g.ellipse(cx, cy + 0.1 * s, r * 0.74, r * 0.24, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(Math.round(cx - r * 0.5), Math.round(cy - r * 0.12), Math.max(1, s), Math.max(1, s * 0.8));
}

const KB_ROWS = ['ABCDEFGHIJ', 'KLMNOPQRST', 'UVWXYZ0123', '456789 .-!'];
MG.astro = {
  init(o) {
    const a = astroGet(), cyc = (k, list) => d => { a[k] = (a[k] + d + list.length) % list.length; Save.write(); };
    o.noComplete = true; o.kb = null;
    o.menu = makeMenu([
      { label: 'Name', val: () => a.name || '-', adj: () => this.openKb(o) },
      { label: 'Suit', val: () => ASTRO.suits[a.suit][0], adj: cyc('suit', ASTRO.suits) },
      { label: 'Hair colour', val: () => ASTRO.hairs[a.hair][0], adj: cyc('hair', ASTRO.hairs) },
      { label: 'Hair style', val: () => ASTRO.styles[a.style], adj: cyc('style', ASTRO.styles) },
      { label: 'Skin tone', val: () => ASTRO.skins[a.skin][0], adj: cyc('skin', ASTRO.skins) },
      { label: 'Visor', val: () => ASTRO.visors[a.visor][0], adj: cyc('visor', ASTRO.visors) },
      { label: 'Random look', fn: () => { a.suit = ri(0, ASTRO.suits.length - 1); a.hair = ri(0, ASTRO.hairs.length - 1); a.style = ri(0, ASTRO.styles.length - 1); a.skin = ri(0, ASTRO.skins.length - 1); a.visor = ri(0, ASTRO.visors.length - 1); Save.write(); } },
      { label: 'LAUNCH!', fn: () => { o.doneT = 0.01; o.res = 'win'; } }
    ]);
    o.menu.sel = 7; o.t = 0;
  },
  openKb(o) { o.kb = { r: 0, c: 0, rects: [] }; },
  kbPress(o, k) {
    const a = astroGet();
    if (k === 'DEL') a.name = a.name.slice(0, -1);
    else if (k === 'OK') { a.name = a.name.trim() || 'ASTRONAUT'; o.kb = null; }
    else if (a.name.length < 12) a.name += k;
    Save.write(); sfx('select');
  },
  update(o, dt) {
    o.t += dt;
    if (!o.kb) { menuUpdate(o.menu); return; }
    const K = o.kb, rows = KB_ROWS.length + 1;
    const rowLen = r => r < KB_ROWS.length ? KB_ROWS[r].length : 2;
    if (Input.pressed('up')) { K.r = (K.r + rows - 1) % rows; K.c = Math.min(K.c, rowLen(K.r) - 1); sfx('select'); }
    if (Input.pressed('down')) { K.r = (K.r + 1) % rows; K.c = Math.min(K.c, rowLen(K.r) - 1); sfx('select'); }
    if (Input.pressed('left')) { K.c = (K.c + rowLen(K.r) - 1) % rowLen(K.r); sfx('select'); }
    if (Input.pressed('right')) { K.c = (K.c + 1) % rowLen(K.r); sfx('select'); }
    const keyAt = (r, c) => r < KB_ROWS.length ? KB_ROWS[r][c] : (c === 0 ? 'DEL' : 'OK');
    if (Input.pressed('a')) this.kbPress(o, keyAt(K.r, K.c));
    const tp = Input.eatTap();
    if (tp) for (const q of K.rects) if (inRect(tp, q)) { K.r = q.r; K.c = q.c; this.kbPress(o, keyAt(q.r, q.c)); break; }
  },
  draw(o) {
    const a = astroGet();
    box(16, 6, 288, 168, 'rgba(6,8,24,0.97)', '#7f93ff');
    txt('BUILD YOUR ASTRONAUT', 160, 11, '#ffd54f', 9, 'center');
    for (let i = 0; i < 30; i++) R(ctx, 22 + (hash(i, 1) * 100), 26 + hash(i, 2) * 120, 1, 1, hash(i, 3) > 0.5 ? '#fff' : '#7f93ff');
    drawAstro(ctx, 30, 40 + Math.sin(o.t * 2) * 3, 5, a, { frame: Math.floor(o.t * 2) % 2 });
    txt(a.name, 70, 136, '#fff', 8, 'center');
    if (!o.kb) {
      menuDraw(o.menu, 126, 28, 170, 15, 7.5);
      txt(Input.touch ? 'Tap < > to change' : 'Up/Down to pick, Left/Right to change', 210, 156, '#9fa8da', 6.5, 'center');
      return;
    }
    const K = o.kb; K.rects = [];
    box(124, 26, 174, 128, 'rgba(14,18,44,0.98)', '#ffd54f');
    txt('TYPE A NAME', 211, 30, '#ffd54f', 8, 'center');
    R(ctx, 136, 42, 150, 13, '#000'); txt(a.name + (Math.floor(o.t * 3) % 2 ? '_' : ''), 140, 45, '#fff', 8);
    KB_ROWS.forEach((row, r) => [...row].forEach((ch, c) => {
      const q = { x: 132 + c * 16, y: 60 + r * 17, w: 14, h: 15, r, c }; K.rects.push(q);
      const sel = K.r === r && K.c === c; box(q.x, q.y, q.w, q.h, sel ? 'rgba(127,147,255,0.6)' : 'rgba(30,34,70,0.9)', sel ? '#ffd54f' : '#4a5aa8');
      txt(ch === ' ' ? '_' : ch, q.x + 7, q.y + 4, '#fff', 7, 'center');
    }));
    [['DEL', 0, 132], ['OK', 1, 214]].forEach(([lab, c, x]) => {
      const q = { x, y: 60 + KB_ROWS.length * 17, w: 76, h: 15, r: KB_ROWS.length, c }; K.rects.push(q);
      const sel = K.r === q.r && K.c === c; box(q.x, q.y, q.w, q.h, sel ? 'rgba(127,147,255,0.6)' : 'rgba(30,34,70,0.9)', sel ? '#ffd54f' : '#4a5aa8');
      txt(lab, q.x + 38, q.y + 4, lab === 'OK' ? '#69f0ae' : '#ff8a80', 7.5, 'center');
    });
  }
};

// the pilot badge in the Endless Drift HUD
{
  const _d = MG.fly.draw;
  MG.fly.draw = function (o) {
    _d.call(this, o);
    if (!o.endless) return;
    const a = astroGet(); box(4, 17, 66, 16, 'rgba(6,8,24,0.75)', '#4a5aa8');
    drawAstro(ctx, 5, 18.5, 1, a, { portrait: true });
    txt(a.name, 23, 21, '#fff', 6);
  };
}
Object.assign(Cut, {
  driftpilot(g, t, p) {
    R(g, 0, 0, W, H, '#05060f');
    for (let i = 0; i < 70; i++) { const x = (hash(i, 7) * W - t * (10 + hash(i, 8) * 30)) % W; R(g, (x + W) % W, hash(i, 9) * H, 1, 1, hash(i, 4) > 0.7 ? '#7f93ff' : '#fff'); }
    const a = astroGet(); drawAstro(g, 120, 78 + Math.sin(t * 1.5) * 4, 5, a, { frame: 0 });
  }
});
function* gDrift() {
  Story.ch = 3; Music.play('drift');
  Scene.set('space2', { day: 3, caption: 'ENDLESS DRIFT', sub: 'How long can you last on your own?' }); yield fadeIn(0.6); yield wait(1.6); yield fadeOut(0.4);
  for (let custom = true; ;) {
    if (custom) {
      Scene.set('black'); FX.fadeTo(0, 0.3); Music.play('drift');
      const r = yield mini('astro', {}); if (r === 'quit') { Game.toTitle(); return; }
      const a = astroGet();
      Scene.set('driftpilot', { caption: a.name, sub: 'Pilot of the drift ship. Good luck out there.' }); yield fadeIn(0.5); yield wait(1.8); yield fadeOut(0.4);
    }
    Music.play('drift');
    yield mini('fly', { theme: 'endless', endless: true, title: 'Endless Drift' });
    const o = Mini.lastO || {}, days = o.days || 1, a = astroGet();
    const list = (Save.d.drift || []).map(e => typeof e === 'number' ? { name: 'ASTRONAUT', days: e } : e).concat([{ name: a.name, days }]).sort((x, y) => y.days - x.days).slice(0, 5);
    Save.d.drift = list; Save.write();
    Scene.set('black'); FX.fadeTo(0, 0.3); Music.play('sad');
    yield say('none', `${a.name} drifted for ${days} day${days > 1 ? 's' : ''}.`);
    yield say('none', 'BEST DRIFTS: ' + list.map((e, i) => `${i + 1}. ${e.name} ${e.days}d`).join('   '));
    const c = yield ask('none', 'Again?', ['Fly again', 'Change your astronaut', 'Back to title']);
    if (c === 2) { Game.toTitle(); return; }
    custom = c === 1;
  }
}
