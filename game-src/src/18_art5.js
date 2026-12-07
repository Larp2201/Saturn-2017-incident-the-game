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

// Grand Regent Ahmed: black and gold armour, a crown, and the old white MASA suit worn as a cape (sleeves knotted at his chest)
function drawRegent(g, x, y, s, t, o = {}) {
  if (o.flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); drawRegent(g, x, y, s, t, Object.assign({}, o, { flip: false })); g.restore(); return; }
  const u = s, Rr = (ax, ay, aw, ah, c) => R(g, x + ax * u, y + ay * u, aw * u, ah * u, c);
  let skin = '#7a4c30', skinD = '#5e3922', dark = '#18181e', dark2 = '#2c2c36', gold = '#e0a830', goldL = '#ffd66e', white = '#e6e9ef', fold = '#a9b0bb';
  if (o.shadow) { skin = skinD = dark = dark2 = gold = goldL = white = fold = '#0a0604'; }
  const sit = !!o.sit, top = sit ? -30 : -34;
  // cape
  if (!o.noCape) {
    g.fillStyle = white; g.beginPath(); g.moveTo(x - 8 * u, y + (top + 8) * u); g.lineTo(x + 8 * u, y + (top + 8) * u); g.lineTo(x + 14 * u, y); g.lineTo(x - 14 * u, y); g.closePath(); g.fill();
    for (let i = -3; i <= 3; i++) { g.strokeStyle = fold; g.lineWidth = Math.max(1, u * 0.6); g.beginPath(); g.moveTo(x + i * 2 * u, y + (top + 10) * u); g.lineTo(x + i * 4 * u, y - u); g.stroke(); }
    Rr(-14, -1, 28, 1, fold);
    if (!o.shadow) { Rr(-12, -9, 5, 3, '#c62828'); Rr(-11.5, -8, 4, 1, white); }
  }
  // legs / lap
  if (sit) { Rr(-6, -12, 12, 4, dark); Rr(-6, -8, 4, 7, dark2); Rr(2, -8, 4, 7, dark2); Rr(-7, -2, 5, 2, gold); Rr(2, -2, 5, 2, gold); }
  else { Rr(-5, -12, 4, 10, dark2); Rr(1, -12, 4, 10, dark2); Rr(-5, -12, 1, 10, '#3d3d4a'); Rr(-6, -3, 5, 3, gold); Rr(1, -3, 5, 3, gold); Rr(-6, -3, 5, 0.6, goldL); Rr(1, -3, 5, 0.6, goldL); }
  // torso
  const ty = top + 8;
  Rr(-6, ty, 12, (sit ? -12 : -12) - ty, dark); Rr(-6, ty, 1.5, -12 - ty, dark2);
  Rr(-6, -16, 12, 1.5, gold); Rr(-6, -16, 12, 0.5, goldL);
  if (!o.shadow) { Rr(-1.5, ty + 5, 3, 2.5, '#ffd54f'); Rr(-0.5, ty + 7.5, 1, 3, '#ffd54f'); }
  // knotted sleeves of the MASA suit
  g.fillStyle = white; g.beginPath(); g.moveTo(x - 8 * u, y + (ty - 1) * u); g.lineTo(x - 5 * u, y + (ty - 1) * u); g.lineTo(x + 1 * u, y + (ty + 4) * u); g.lineTo(x - 1 * u, y + (ty + 5.5) * u); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x + 8 * u, y + (ty - 1) * u); g.lineTo(x + 5 * u, y + (ty - 1) * u); g.lineTo(x - 1 * u, y + (ty + 4) * u); g.lineTo(x + 1 * u, y + (ty + 5.5) * u); g.closePath(); g.fill();
  Rr(-1.5, ty + 3, 3, 2.5, o.shadow ? '#0a0604' : '#d7dbe3');
  Rr(-9, ty - 1.5, 18, 2, o.shadow ? '#0a0604' : '#d7dbe3');
  // arms
  if (o.punch) { Rr(6, ty + 1, 4, 3, dark); Rr(10, ty + 1, 7 * o.punch + 1, 3, dark); Rr(10 + 7 * o.punch, ty + 0.5, 3, 4, skin); }
  else if (o.grab) { Rr(6, ty - 6, 3, 8, dark); Rr(6, ty - 9, 3, 3, skin); }
  else { Rr(6, ty, 3, -16 - ty + 6, dark); Rr(6, -12, 3, 2, skin); }
  if (sit && !o.punch && !o.grab) { Rr(6, -13, 3, 2, skin); }
  Rr(-9, ty, 3, -16 - ty + 6, dark); Rr(-9, -12, 3, 2, skin);
  // head
  const hy = top;
  Rr(-3, hy, 6, 7, skin); Rr(-3, hy, 1, 7, skinD); Rr(-3.3, hy - 1, 6.6, 1.6, '#120e0e');
  const eye = o.eyeCol || '#ffd54f';
  Rr(-2, hy + 2.5, 1.4, 0.8, eye); Rr(0.8, hy + 2.5, 1.4, 0.8, eye);
  Rr(-1.5, hy + 5, 3, 0.6, '#3a2216');
  // crown
  g.fillStyle = gold; g.beginPath(); g.moveTo(x - 3.4 * u, y + (hy - 1) * u); g.lineTo(x - 3 * u, y + (hy - 4) * u); g.lineTo(x - 1.6 * u, y + (hy - 2) * u); g.lineTo(x, y + (hy - 5) * u); g.lineTo(x + 1.6 * u, y + (hy - 2) * u); g.lineTo(x + 3 * u, y + (hy - 4) * u); g.lineTo(x + 3.4 * u, y + (hy - 1) * u); g.closePath(); g.fill();
  if (!o.shadow) Rr(-0.5, hy - 2.6, 1, 1, '#e53935');
  if (o.flash) { g.globalAlpha = 0.5; Rr(-9, hy - 4, 18, -hy + 4, '#fff'); g.globalAlpha = 1; }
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
