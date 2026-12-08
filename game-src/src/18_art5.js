// ================= ART for 2027: The Venus Mission =================
track('venus', 96, [
  ['square', 0.06, 'A4 - C5 E5 - C5 A4 - G4 - B4 D5 - B4 G4 - F4 - A4 C5 - A4 F4 - E4 - G#4 B4 - - - -'],
  ['triangle', 0.19, 'A2 - E2 - A2 - E2 - G2 - D2 - G2 - D2 - F2 - C2 - F2 - C2 - E2 - B1 - E2 - - -'],
  ['drum', 0.14, 'k . . h s . h . k . k h s . h .']]);
track('regent', 84, [
  ['sawtooth', 0.08, 'D2 - - - D2 - - - D#2 - - - D2 - - - C2 - - - C2 - - - A#1 - - - A1 - - -'],
  ['square', 0.05, 'D5 - - - F5 - - - A5 - - - G#5 - - - G5 - - - F5 - - - E5 - - - C#5 - - -'],
  ['drum', 0.24, 'k . . . s . . . k . k . s . . .']]);

// ---- people ----
Object.assign(CREW_PAL, {
  dj: { h: '#d2601a', s: '#f7d3b8', c: '#5c6bc0' },
  dj_civ: { h: '#d2601a', s: '#f7d3b8', c: '#ffffff', w: '#5c6bc0', g: '#283593', b: '#212121' }
});
CREW_PAL.shadow = { h: '#0a0604', s: '#140c08', c: '#0a0604', w: '#140c08', g: '#0a0604', b: '#0a0604', m: '#140c08', e: '#ffd54f' };
for (const id of ['dj', 'dj_civ', 'shadow']) SPR[id] = buildCrew(id);
SPR.regent = { portrait: (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 12; const g = c.getContext('2d'); g.drawImage(SPR.ahmed.portrait, 0, 0); g.fillStyle = '#e0a830'; g.fillRect(4, 0, 8, 1); g.fillRect(4, 0, 1, 2); g.fillRect(7, 0, 2, 2); g.fillRect(11, 0, 1, 2); g.fillStyle = '#ffd54f'; g.fillRect(5, 5, 1, 1); g.fillRect(10, 5, 1, 1); g.fillStyle = '#e6e9ef'; g.fillRect(2, 10, 12, 2); return c; })() };
{ // DJ's freckles
  for (const c of [...SPR.dj.down, SPR.dj.portrait, ...SPR.dj_civ.down, SPR.dj_civ.portrait]) { const g = c.getContext('2d'); g.fillStyle = '#c8784a'; g.fillRect(5, 6, 1, 1); g.fillRect(10, 6, 1, 1); }
}
// royal guard Keys: still yellow Keys, with a red helmet and a spear
SPR.guardkey = (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 16; const g = c.getContext('2d'); g.drawImage(SPR.key, 0, 0); g.fillStyle = '#b71c1c'; g.fillRect(4, 0, 8, 2); g.fillRect(3, 1, 10, 1); g.fillStyle = '#ffd54f'; g.fillRect(7, -1, 2, 1); g.fillStyle = '#5d4037'; g.fillRect(14, 2, 1, 13); g.fillStyle = '#cfd8dc'; g.fillRect(13, 0, 3, 2); return c; })();
// the Key Emperor: a giant Key with a crown and a red robe
SPR.emperor = (() => { const c = document.createElement('canvas'); c.width = 20; c.height = 26; const g = c.getContext('2d'); g.fillStyle = '#8e1b1b'; g.fillRect(1, 9, 18, 17); g.fillStyle = '#c62828'; g.fillRect(3, 9, 14, 16); g.drawImage(SPR.key, 2, 6); g.drawImage(SPR.crown, 7, 1); g.drawImage(SPR.crown, 8, 2); return c; })();

// Grand Regent Ahmed: a proper pixel sprite (32x44), drawn on a fixed grid and outlined
const REGENT_PAL = { k: '#100a0e', h: '#1c1416', s: '#8d5a3b', S: '#6b3f27', l: '#ad7350', y: '#ffd54f', m: '#3c2418', g: '#e0a830', G: '#ffe08a', d: '#9a6a14',
  a: '#353c55', A: '#56608a', b: '#20253a', w: '#eef0f4', W: '#bfc5cf', v: '#8e96a4', r: '#c62828', R: '#ff6b5a' };
function buildRegent(pose) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 44; const g = c.getContext('2d');
  const P = (x, y, w, h, k) => { g.fillStyle = REGENT_PAL[k] || k; g.fillRect(x, y, w, h); };
  const sit = pose === 'sit', dy = sit ? 5 : 0;
  // cape: the old MASA suit, hanging from his shoulders
  const capeBot = sit ? 43 : 42;
  for (let y = 13 + dy; y <= capeBot; y++) {
    const f = (y - 13 - dy) / (capeBot - 13 - dy), half = Math.round(8 + f * 7), x0 = 16 - half, x1 = 15 + half;
    P(x0, y, x1 - x0 + 1, 1, 'w'); P(x0, y, 1, 1, 'W'); P(x1 - 1, y, 2, 1, 'v');
    for (const fx of [-0.55, -0.2, 0.2, 0.55]) P(Math.round(16 + fx * half), y, 1, 1, 'W');
  }
  P(1, capeBot, 30, 1, 'v');
  P(3, 31 + dy, 5, 3, 'r'); P(4, 32 + dy, 3, 1, 'w');
  // legs
  if (sit) {
    P(9, 36, 14, 3, 'a'); P(9, 36, 14, 1, 'A');
    for (const lx of [10, 18]) { P(lx, 39, 4, 2, 'a'); P(lx, 39, 1, 2, 'A'); P(lx - 1, 41, 6, 3, 'g'); P(lx - 1, 41, 6, 1, 'G'); }
  } else {
    for (const lx of [11, 17]) { P(lx, 31, 4, 9, 'a'); P(lx, 31, 1, 9, 'A'); P(lx + 3, 31, 1, 9, 'b'); P(lx, 35, 4, 1, 'b'); P(lx - 1, 40, 6, 4, 'g'); P(lx - 1, 40, 6, 1, 'G'); P(lx - 1, 43, 6, 1, 'd'); }
  }
  // torso
  P(10, 14 + dy, 12, 17, 'a'); P(10, 14 + dy, 2, 17, 'A'); P(20, 14 + dy, 2, 17, 'b');
  P(11, 21 + dy, 10, 1, 'g'); // chest trim
  P(14, 23 + dy, 4, 3, 'G'); P(15, 24 + dy, 2, 1, 'a'); P(15, 26 + dy, 2, 2, 'G'); P(17, 27 + dy, 1, 1, 'G'); // key sigil
  P(10, 29 + dy, 12, 2, 'g'); P(10, 29 + dy, 12, 1, 'G'); P(15, 29 + dy, 2, 2, 'd'); // belt
  // the suit's sleeves, knotted across his chest
  P(8, 12 + dy, 16, 2, 'w'); P(8, 13 + dy, 16, 1, 'W');
  for (let i = 0; i < 6; i++) { P(9 + i, 14 + dy + i, 2, 1, 'w'); P(21 - i, 14 + dy + i, 2, 1, 'w'); P(9 + i, 15 + dy + i, 1, 1, 'W'); P(22 - i, 15 + dy + i, 1, 1, 'W'); }
  P(14, 19 + dy, 4, 2, 'w'); P(15, 20 + dy, 2, 1, 'W');
  // shoulder plates
  for (const sx of [6, 22]) { P(sx, 13 + dy, 4, 3, 'g'); P(sx, 13 + dy, 4, 1, 'G'); P(sx, 15 + dy, 4, 1, 'd'); }
  // arms
  const arm = (ax, side) => { P(ax, 16 + dy, 3, 10, 'a'); P(ax, 16 + dy, 1, 10, side < 0 ? 'A' : 'a'); P(ax, 24 + dy, 3, 2, 'g'); P(ax, 26 + dy, 3, 3, 's'); P(ax + (side < 0 ? 0 : 2), 26 + dy, 1, 3, 'S'); };
  arm(6, -1);
  if (pose === 'grab') { P(23, 2, 3, 12, 'a'); P(23, 2, 1, 12, 'A'); P(23, 3, 3, 2, 'g'); P(22, 0, 5, 3, 's'); P(22, 0, 1, 3, 'S'); }
  else if (pose === 'punch') { P(22, 17 + dy, 7, 3, 'a'); P(22, 17 + dy, 7, 1, 'A'); P(26, 17 + dy, 2, 3, 'g'); P(28, 16 + dy, 4, 5, 's'); P(28, 20 + dy, 4, 1, 'S'); }
  else arm(23, 1);
  // neck + head
  P(14, 11 + dy, 4, 2, 'S');
  P(12, 4 + dy, 8, 8, 's'); P(12, 4 + dy, 1, 8, 'S'); P(19, 4 + dy, 1, 8, 'S'); P(13, 5 + dy, 1, 5, 'l');
  P(12, 3 + dy, 8, 2, 'h'); P(12, 5 + dy, 1, 2, 'h'); P(19, 5 + dy, 1, 2, 'h');
  P(13, 6 + dy, 2, 1, 'h'); P(17, 6 + dy, 2, 1, 'h'); // brows, angled down to the middle
  P(14, 6 + dy, 1, 1, 'h'); P(17, 6 + dy, 1, 1, 'h');
  P(13, 7 + dy, 2, 1, 'y'); P(17, 7 + dy, 2, 1, 'y');
  P(15, 8 + dy, 2, 2, 'S'); P(14, 10 + dy, 4, 1, 'm'); P(13, 11 + dy, 6, 1, 'S');
  // crown
  P(12, 2 + dy, 8, 2, 'g'); P(12, 2 + dy, 8, 1, 'G'); P(12, 3 + dy, 8, 1, 'd');
  P(12, 0 + dy, 1, 2, 'g'); P(19, 0 + dy, 1, 2, 'g'); P(15, -1 + dy, 2, 3, 'g'); P(15, 0 + dy, 2, 1, 'r'); P(13, 1 + dy, 1, 1, 'g'); P(18, 1 + dy, 1, 1, 'g');
  // outline every edge so he reads clearly at any size
  const id = g.getImageData(0, 0, 32, 44), D = id.data, op = (x, y) => x >= 0 && y >= 0 && x < 32 && y < 44 && D[(y * 32 + x) * 4 + 3] > 0, out = [];
  for (let y = 0; y < 44; y++) for (let x = 0; x < 32; x++) if (!op(x, y) && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1))) out.push([x, y]);
  for (const [x, y] of out) P(x, y, 1, 1, 'k');
  return c;
}
function regentVariant(src, kind) { // 'shadow' = silhouette with a gold rim and glowing eyes; 'flash' = hit flash
  const c = document.createElement('canvas'); c.width = 32; c.height = 44; const g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const id = g.getImageData(0, 0, 32, 44), D = id.data, A = i => D[i * 4 + 3] > 0;
  for (let y = 0; y < 44; y++) for (let x = 0; x < 32; x++) {
    const i = y * 32 + x; if (!A(i)) continue;
    const eye = D[i * 4] === 255 && D[i * 4 + 1] === 213 && D[i * 4 + 2] === 79;
    if (kind === 'flash') { D[i * 4] = Math.min(255, D[i * 4] + 140); D[i * 4 + 1] = Math.min(255, D[i * 4 + 1] + 140); D[i * 4 + 2] = Math.min(255, D[i * 4 + 2] + 140); continue; }
    if (eye) continue;
    const edge = x === 0 || y === 0 || !A(i - 1) || !A(i - 32);
    const [r, gg, b] = edge ? [200, 150, 60] : [24, 16, 22];
    D[i * 4] = r; D[i * 4 + 1] = gg; D[i * 4 + 2] = b;
  }
  g.putImageData(id, 0, 0); return c;
}
SPR.regentPose = {};
for (const pose of ['stand', 'sit', 'grab', 'punch']) { const base = buildRegent(pose); SPR.regentPose[pose] = { base, shadow: regentVariant(base, 'shadow'), flash: regentVariant(base, 'flash') }; }
SPR.regent.portrait = (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 12; const g = c.getContext('2d'); g.fillStyle = '#2a1a10'; g.fillRect(0, 0, 16, 12); g.drawImage(SPR.regentPose.stand.base, 8, 0, 16, 12, 0, 0, 16, 12); return c; })();
// x = centre, y = feet. s is the old size knob; he is drawn at a whole-number scale so his pixels stay square
function drawRegent(g, x, y, s, t, o = {}) {
  const pose = o.punch ? 'punch' : o.grab ? 'grab' : o.sit ? 'sit' : 'stand';
  const set = SPR.regentPose[pose], img = o.shadow ? set.shadow : o.flash ? set.flash : set.base;
  const k = Math.max(1, Math.round(s * 0.9)), dx = Math.round(x), dy = Math.round(y);
  g.save(); g.imageSmoothingEnabled = false; g.translate(dx, dy); if (o.flip) g.scale(-1, 1);
  g.drawImage(img, -16 * k, -44 * k, 32 * k, 44 * k); g.restore();
}
// a golden throne built out of Keys
function drawKeyThrone(g, cx, base, s, t) {
  const glow = g.createRadialGradient(cx, base - 30 * s, 4, cx, base - 30 * s, 46 * s); glow.addColorStop(0, 'rgba(255,214,90,0.35)'); glow.addColorStop(1, 'rgba(255,214,90,0)');
  g.fillStyle = glow; g.fillRect(cx - 50 * s, base - 80 * s, 100 * s, 90 * s);
  R(g, cx - 16 * s, base - 14 * s, 32 * s, 14 * s, '#b8860b'); R(g, cx - 16 * s, base - 14 * s, 32 * s, 2 * s, '#ffd66e'); R(g, cx - 18 * s, base - 2 * s, 36 * s, 3 * s, '#8a6408');
  for (let i = 0; i < 15; i++) {
    const a = Math.PI + i / 14 * Math.PI, r = 20 * s + (i % 2) * 3 * s, kx = cx + Math.cos(a) * r, ky = base - 18 * s + Math.sin(a) * r * 1.25;
    g.save(); g.translate(kx, ky); g.rotate(a + Math.PI / 2 + Math.sin(i * 1.7) * 0.25); g.drawImage(SPR.key, -8 * s * 0.7, -8 * s * 0.7, 16 * s * 0.7, 16 * s * 0.7); g.restore();
  }
  for (let i = 0; i < 6; i++) { const kx = cx - 14 * s + i * 5.5 * s; g.save(); g.translate(kx, base - 6 * s); g.rotate(Math.PI / 2 + (i % 2 ? 0.3 : -0.3)); g.drawImage(SPR.key, -5 * s, -5 * s, 10 * s, 10 * s); g.restore(); }
  for (const sx of [-1, 1]) { g.save(); g.translate(cx + sx * 24 * s, base - 46 * s); g.drawImage(SPR.key, -6 * s, -6 * s, 12 * s, 12 * s); g.restore(); }
  if (Math.floor(t * 3) % 2) R(g, cx - 1 * s, base - 50 * s, 2 * s, 2 * s, '#fffde7');
}
function drawShip5(g, x, y, t, o = {}) { // MASA Five: gold stripes and an acid shield
  drawShip(g, x, y, t, Object.assign({ pod1: false, pod2: false }, o));
  x = Math.round(x); y = Math.round(y);
  poly(g, '#ffb300', [x + 54, y + 8, x + 74, y + 15, x + 54, y + 22]);
  R(g, x + 8, y + 12, 10, 2, '#ffe082'); R(g, x, y + 17, 54, 1, '#ffb300'); R(g, x + 2, y + 3, 50, 1, '#9ccc65');
}
function drawVenus(g, cx, cy, r, t = 0) {
  g.fillStyle = '#e8c56a'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? 'rgba(255,236,170,0.55)' : 'rgba(196,140,50,0.45)'; g.beginPath(); g.ellipse(cx + Math.sin(t * 0.2 + i) * r * 0.2, cy - r + i * r * 0.32, r * 1.2, r * 0.1, 0.15, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(cx + r * 0.38, cy + r * 0.2, r, 0, TAU); g.fill();
  g.restore();
}
function drawMoon(g, cx, cy, r) {
  g.fillStyle = '#cfd2d6'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.fillStyle = '#a7abb1'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(cx + (hash(i, 81) - 0.5) * r * 1.2, cy + (hash(i, 82) - 0.5) * r * 1.2, r * (0.1 + hash(i, 83) * 0.12), 0, TAU); g.fill(); }
}
function drawEarth(g, cx, cy, r) {
  g.fillStyle = '#1e66c8'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip(); g.fillStyle = '#43a047';
  for (const [ox, oy, rr] of [[-0.3, -0.2, 0.35], [0.3, 0.25, 0.3], [0.1, -0.5, 0.2]]) { g.beginPath(); g.arc(cx + ox * r, cy + oy * r, rr * r, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.arc(cx + r * 0.35, cy + r * 0.15, r, 0, TAU); g.fill(); g.restore();
}
function venusSky(g, t) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5a2a08'); gr.addColorStop(0.6, '#c07a24'); gr.addColorStop(1, '#e8b050'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 8; i++) { const cx = ((i * 61 + t * (6 + i % 3 * 4)) % (W + 80)) - 40; g.fillStyle = 'rgba(255,210,120,0.35)'; g.beginPath(); g.ellipse(cx, 20 + i * 9, 40, 6, 0, 0, TAU); g.fill(); }
}
const C5CREW = ['dj', 'thommas', 'junior', 'ollie', 'blake'];

Object.assign(Cut, {
  c5title(g, t, p) {
    R(g, 0, 0, W, H, '#0a0603'); drawStars(g, t * 4); drawVenus(g, 240, 100, 44, t); drawMoon(g, 60, 40, 10);
    g.drawImage(SPR.dj.down[Math.floor(t * 2) % 2], 110, 96, 48, 48);
  },
  // 2025: Ahmed arrives on Venus and kneels to the Key Emperor
  c5prologue(g, t, p) {
    R(g, 0, 0, W, H, '#1a0c04'); for (let i = 0; i < 6; i++) R(g, 20 + i * 52, 10, 10, 130, '#3a2410');
    R(g, 0, 130, W, 50, '#2a1608'); R(g, 120, 130, 80, 50, '#7a1010');
    const gl = g.createRadialGradient(160, 70, 4, 160, 70, 90); gl.addColorStop(0, 'rgba(255,200,80,0.25)'); gl.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    R(g, 138, 82, 44, 50, '#6d4c1a'); R(g, 134, 78, 52, 6, '#a07020');
    if (!p.emperorGone) g.drawImage(SPR.emperor, 140, 60 + Math.round(Math.sin(t * 2)), 40, 52);
    for (let i = 0; i < 6; i++) { const side = i < 3 ? -1 : 1, k = i % 3; blit(g, SPR.guardkey, 160 + side * (50 + k * 30) - 8, 116 - k * 4, side > 0, 2); }
    const ax = p.ax != null ? p.ax : 150;
    if (p.kneel) blit(g, SPR.shadow.up[0], ax, 136, false, 2); else blit(g, SPR.shadow.up[Math.floor(t * 4) % 2], ax, 132, false, 2);
    if (p.medal) { R(g, ax + 13, 146, 6, 6, '#ffd54f'); }
  },
  // 2027: Ahmed kills the Emperor and takes the crown
  c5coup(g, t, p) {
    Cut.c5prologue(g, t, Object.assign({}, p, { emperorGone: p.k > 0.5, kneel: false, ax: p.seated ? -99 : p.ax }));
    if (p.k > 0 && p.k <= 0.5) { g.fillStyle = `rgba(255,255,255,${p.k})`; g.fillRect(0, 0, W, H); }
    if (p.k > 0.5) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; R(g, 160 + Math.cos(a) * (p.k - 0.5) * 140, 90 + Math.sin(a) * (p.k - 0.5) * 80, 3, 3, '#e0b030'); } }
    if (p.seated) drawRegent(g, 160, 128, 2.2, t, { sit: true, shadow: true });
  },
  hq5(g, t, p) {
    Cut.briefing(g, t, Object.assign({}, p, { suitcase: false }));
    R(g, 96, 14, 128, 70, '#f5f5f5'); drawVenus(g, 134, 46, 18, t); drawMoon(g, 196, 46, 12);
    txtOn(g, 'VENUS', 134, 68, '#b26a00'); txtOn(g, 'MOON', 196, 62, '#455a64');
    g.strokeStyle = '#e53935'; g.lineWidth = 2; g.beginPath(); g.arc(196, 46, 16, 0, TAU); g.stroke(); txtOn(g, 'AHMED?', 196, 72, '#e53935');
    R(g, 30, 84, 190, 40, '#2a2f44'); R(g, 20, 118, 280, 10, '#5d4037');
    const bob = w => p.talker === w ? Math.round(Math.sin(t * 14)) : 0;
    blit(g, SPR.boss.down[0], 250, 84 + bob('boss'), false, 2);
    (p.civ ? ['dj_civ', 'thommas', 'junior', 'ollie', 'blake'] : C5CREW).forEach((id, i) => { const who = id.replace('_civ', ''); const im = SPR[id].down[0]; blit(g, im, 14 + i * 44, 122 - im.height * 2 + bob(who), false, 2); });
  },
  space5(g, t, p) {
    R(g, 0, 0, W, H, '#07040a'); drawStars(g, t * 30);
    const day = p.day || 1; drawVenus(g, 262, 60, 6 + day * 7, t);
    drawShip5(g, 90 + Math.sin(t * 0.8) * 4, 92 + Math.sin(t * 1.3) * 3, t, p);
  },
  venus(g, t, p) {
    venusSky(g, t);
    R(g, 0, 118, W, 62, '#9a6a2a'); for (let i = 0; i < 14; i++) { g.fillStyle = '#7a5020'; g.beginPath(); g.ellipse(hash(i, 91) * W, 126 + hash(i, 92) * 50, 5 + hash(i, 93) * 10, 2 + hash(i, 94) * 2, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 4; i++) { g.fillStyle = '#b5e03a'; g.beginPath(); g.ellipse(40 + i * 80, 160 - (i % 2) * 12, 16, 4, 0, 0, TAU); g.fill(); }
    // the Key palace on the horizon
    R(g, 220, 70, 70, 50, '#6d4c1a'); R(g, 230, 50, 12, 70, '#8a6408'); R(g, 268, 50, 12, 70, '#8a6408'); poly(g, '#ffd54f', [228, 50, 236, 36, 244, 50]); poly(g, '#ffd54f', [266, 50, 274, 36, 282, 50]); R(g, 246, 96, 18, 24, '#2a1608');
    drawShip5(g, p.shipX != null ? p.shipX : 40, p.shipY != null ? p.shipY : 98, t, { noFlame: !p.flying });
    (p.crew || []).forEach((id, i) => { const im = SPR[id].side[Math.floor(t * 6 + i) % 2]; blit(g, im, (p.cx != null ? p.cx : 120) + i * 18, 144 - im.height, true); });
  },
  // the great door, the crew in front of it, and what's behind it
  throne(g, t, p) {
    R(g, 0, 0, W, H, '#1a1006'); for (let i = 0; i < 3; i++) R(g, 10 + i * 56, 0, 12, 150, '#3a2810');
    R(g, 0, 150, W, 30, '#3a2610'); for (let x = 0; x < W; x += 20) R(g, x, 150, 1, 30, '#2a1a08'); R(g, 0, 150, 170, 30, '#6b5320');
    // the doorway (x 170..310)
    R(g, 166, 20, 148, 132, '#5a3c10'); R(g, 170, 24, 140, 128, '#120804');
    if (p.doorGone) {
      g.save(); g.beginPath(); g.rect(170, 24, 140, 128); g.clip();
      R(g, 170, 24, 140, 128, '#2a0c06'); R(g, 214, 120, 52, 32, '#7a1010');
      for (const sx of [186, 294]) { R(g, sx - 2, 70, 4, 26, '#5d4037'); g.fillStyle = Math.floor(t * 8) % 2 ? '#ff9800' : '#ffd54f'; g.beginPath(); g.ellipse(sx, 68, 4, 6, 0, 0, TAU); g.fill(); }
      drawKeyThrone(g, 240, 148, 1.2, t);
      if (p.ahmedOn !== false && !p.ax) drawRegent(g, 240, 144, 1.3, t, { sit: true, eyeCol: p.eyes });
      g.restore();
    } else if (!p.door) {
      R(g, 172, 26, 136, 124, '#8a6408'); R(g, 176, 30, 62, 116, '#a07020'); R(g, 242, 30, 62, 116, '#a07020'); R(g, 238, 26, 4, 124, '#4e342e');
      g.drawImage(SPR.key, 216, 70, 48, 48);
      for (let i = 0; i < (p.tries || 0); i++) R(g, 180 + i * 8, 136, 5, 5, '#ff5252');
      if (p.rumble) FX.doShake(1);
    }
    if (p.ax) drawRegent(g, p.ax, p.ay || 156, 1.3, t, { sit: false, grab: p.grab, punch: p.punch, flip: p.aflip !== false, eyeCol: p.eyes });
    const crew = p.crew || C5CREW;
    crew.forEach((id, i) => {
      const c = (p.pos && p.pos[id]) || {}, x = c.x != null ? c.x : 30 + i * 26, y = c.y != null ? c.y : 158;
      if (c.gone) return;
      const im = SPR[id].side[c.walk ? Math.floor(t * 6 + i) % 2 : 0];
      g.save(); g.translate(Math.round(x), Math.round(y)); if (c.rot) g.rotate(c.rot); if (c.down) g.rotate(-Math.PI / 2); g.scale(-1, 1);
      g.drawImage(im, -16, -32, 32, 32);
      if (c.noArm) { R(g, -10, -16, 6, 10, '#1a1006'); R(g, -6, -16, 2, 2, '#b71c1c'); }
      if (c.hole) { R(g, -4, -14, 7, 5, '#1a1006'); R(g, -5, -15, 1, 7, '#b71c1c'); R(g, 3, -15, 1, 7, '#b71c1c'); }
      g.restore();
    });
    if (p.door) { const d = p.door; g.save(); g.translate(d.x, d.y); g.rotate(d.r || 0); R(g, -68, -62, 136, 124, '#8a6408'); R(g, -64, -58, 128, 116, '#a07020'); R(g, -2, -62, 4, 124, '#4e342e'); g.drawImage(SPR.key, -24, -24, 48, 48); g.restore(); }
    if (p.smoke) { g.fillStyle = `rgba(90,80,70,${p.smoke})`; g.fillRect(0, 0, W, H); }
  },
  // the volley: the crew thrown off Venus, all the way home
  volley(g, t, p) {
    const k = p.k || 0;
    if (k < 0.5) { venusSky(g, t); R(g, 0, 150 + k * 200, W, 40, '#9a6a2a'); }
    else { R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 80); drawEarth(g, 160 + (1 - k) * 200, 90, 10 + (k - 0.5) * 120); }
    (p.who || ['dj', 'thommas', 'junior', 'ollie']).forEach((id, i) => {
      const x = 60 + i * 60 + Math.sin(t * 3 + i) * 10, y = 90 + Math.cos(t * 2 + i * 1.3) * 20;
      g.save(); g.translate(x, y); g.rotate(t * (4 + i)); g.drawImage(SPR[id].down[0], -16, -16, 32, 32); g.restore();
    });
  },
  earth5(g, t, p) {
    R(g, 0, 0, W, H, '#0b1026'); drawStars(g, 0); drawMoon(g, 270, 30, 12);
    R(g, 0, 120, W, 60, '#2e4a1e'); for (let i = 0; i < 30; i++) R(g, hash(i, 101) * W, 122 + hash(i, 102) * 56, 1, 3, '#3d6a24');
    g.fillStyle = '#1a1208'; g.beginPath(); g.ellipse(160, 140, 90, 18, 0, 0, TAU); g.fill(); g.fillStyle = '#2a1e10'; g.beginPath(); g.ellipse(160, 138, 80, 14, 0, 0, TAU); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(120,120,120,${0.25 - i * 0.03})`; g.beginPath(); g.arc(160 + Math.sin(t + i) * 10, 120 - i * 14 - (t * 8) % 14, 10 + i * 3, 0, TAU); g.fill(); }
    (p.crew || ['dj', 'thommas', 'junior', 'ollie']).forEach((id, i) => { const im = SPR[id].side[0]; g.save(); g.translate(100 + i * 36, 142); g.rotate(p.up && p.up.includes(id) ? 0 : Math.PI / 2); g.drawImage(im, -16, -32, 32, 32); g.restore(); });
  }
});
