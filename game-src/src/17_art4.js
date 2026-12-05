// ================= ART for 2023: The Mercury Mission =================
track('earth', 118, [
  ['square', 0.07, 'C5 - E5 G5 - E5 C5 - D5 - F5 A5 - F5 D5 - E5 - G5 C6 - G5 E5 - F5 - D5 - B4 - - -'],
  ['triangle', 0.2, 'C3 - G2 - C3 - G2 - D3 - A2 - D3 - A2 - E3 - B2 - E3 - B2 - F3 - C3 - G3 - - -'],
  ['drum', 0.16, 'k . h . s . h . k k h . s . h .']]);
track('caves', 60, [
  ['triangle', 0.17, 'E2 - - - - - - - F2 - - - - - - - E2 - - - - - - - D#2 - - - - - - -'],
  ['square', 0.025, '. . . . B4 . . . . . . . C5 . . . . . . . B4 . . . . . . . A#4 . . .'],
  ['drum', 0.1, 'k . . . . . . . . . . . k . . .']]);
track('ritual', 72, [
  ['triangle', 0.15, 'D4 - F4 - E4 - D4 - C#4 - - - D4 - - - D4 - F4 - G4 - F4 - E4 - - - C#4 - - -'],
  ['triangle', 0.16, 'D2 - - - - - - - A1 - - - - - - - Bb1 - - - - - - - A1 - - - - - - -'],
  ['drum', 0.12, 'k . . . k . . . k . . . k . s .']]);
track('abom', 160, [
  ['sawtooth', 0.09, 'C2 C2 C#2 C2 G2 C2 F#2 C2 C2 C2 C#2 C2 Bb2 A2 G#2 G2'],
  ['square', 0.06, 'C5 - - C#5 - - G5 - F#5 - - - D#5 - C5 - C5 - - C#5 - - Bb5 - A5 - G#5 - G5 - F#5 -'],
  ['drum', 0.26, 'k k s h k h s s']]);

// ---- people ----
Object.assign(CREW_PAL, {
  ollie: { h: '#3b2a20', s: '#f2cfb3', c: '#26a69a' },
  blake: { h: '#141012', s: '#f4cdb0', c: '#ff7043' },
  ollie_civ: { h: '#3b2a20', s: '#f2cfb3', c: '#ffffff', w: '#4fc3f7', g: '#37474f', b: '#212121' },
  blake_civ: { h: '#141012', s: '#f4cdb0', c: '#fdd835', w: '#424242', g: '#212121', b: '#eceff1' },
  thommas_civ: { h: '#e0702a', s: '#f6cfb0', c: '#ffffff', w: '#6d4c41', g: '#3e2723', b: '#212121' },
  junior_civ: { h: '#b48a62', s: '#f2c9a5', c: '#ffffff', w: '#7e57c2', g: '#37474f', b: '#212121' },
  boss: { h: '#9e9e9e', s: '#e0ac85', c: '#ffffff', w: '#263238', g: '#37474f', b: '#111' },
  gary: { h: '#5d4037', s: '#f1c6a0', c: '#ffeb3b', w: '#e53935', g: '#1565c0', b: '#212121' },
  nan: { h: '#eeeeee', s: '#f6d7c0', c: '#f8bbd0', w: '#9575cd', g: '#5e35b1', b: '#4e342e' },
  dave: { h: '#212121', s: '#d9a37f', c: '#cfd8dc', w: '#8d6e63', g: '#4e342e', b: '#212121' },
  kev: { h: '#c8743a', s: '#f6cfb0', c: '#ffffff', w: '#2e7d32', g: '#1b5e20', b: '#eceff1' },
  tina: { h: '#e6c35c', s: '#c68e65', c: '#ffffff', w: '#ec407a', g: '#212121', b: '#eceff1' }
});
// a perm: Junior-sized hair with curls, plus one extra pixel of curls on top
function addPerm(o, hair) {
  const dark = hair === '#141012' ? '#3a3437' : '#1e140f', hr = parseInt(hair.slice(1, 3), 16);
  const texture = (g, y0, y1) => { for (let y = y0; y <= y1; y++) for (let x = 2; x < 14; x++) if ((x + y) % 3 === 0) { const d = g.getImageData(x, y, 1, 1).data; if (d[3] && Math.abs(d[0] - hr) < 8) { g.fillStyle = dark; g.fillRect(x, y, 1, 1); } } };
  const bumps = d => d === 'side' ? [5, 6, 8, 9] : [5, 6, 8, 9, 10];
  for (const d of ['down', 'up', 'side']) o[d] = o[d].map(c => {
    const n = document.createElement('canvas'); n.width = 16; n.height = 17; const g = n.getContext('2d');
    g.drawImage(c, 0, 1); g.fillStyle = hair; for (const x of bumps(d)) g.fillRect(x, 0, 1, 1);
    g.fillStyle = dark; g.fillRect(bumps(d)[1], 0, 1, 1); texture(g, 1, 4); return n;
  });
  { const g = o.portrait.getContext('2d'); g.fillStyle = hair; for (const x of bumps('down')) g.fillRect(x, 0, 1, 1); texture(g, 0, 3); }
  return o;
}
for (const id of ['ollie', 'blake', 'ollie_civ', 'blake_civ', 'thommas_civ', 'junior_civ', 'boss', 'gary', 'nan', 'dave', 'kev', 'tina']) SPR[id] = buildCrew(id);
addPerm(SPR.ollie, CREW_PAL.ollie.h); addPerm(SPR.ollie_civ, CREW_PAL.ollie.h); addPerm(SPR.blake, CREW_PAL.blake.h); addPerm(SPR.blake_civ, CREW_PAL.blake.h);
{ // Nan's bun and Gary's bald patch
  for (const c of [...SPR.nan.down, SPR.nan.portrait]) { const g = c.getContext('2d'); g.fillStyle = '#eeeeee'; g.fillRect(6, 0, 4, 1); g.fillStyle = '#bdbdbd'; g.fillRect(7, 0, 2, 1); }
  for (const c of [...SPR.gary.down, SPR.gary.portrait]) { const g = c.getContext('2d'); g.fillStyle = '#f1c6a0'; g.fillRect(5, 1, 6, 2); }
}
SPR.cultkey = mk(KEY_ROWS, { k: '#0d0614', y: '#4527a0', o: '#2a1660', r: '#ff40ff', w: '#e1bee7' });
SPR.darkorb = mk(['..kkk..', '.kpppk.', 'kpwpppk', 'kpppppk', 'kpppppk', '.kpppk.', '..kkk..'], { k: '#1a0026', p: '#9c27b0', w: '#ea80fc' });
SPR.urn = mk(['.kkkk.', 'kggggk', '.kggk.', 'kggggk', 'kggggk', 'kggggk', '.kkkk.'], { k: '#3e2723', g: '#90a4ae' });

function drawShip4(g, x, y, t, o = {}) { // MASA Four: teal stripes and a sun shield
  drawShip(g, x, y, t, Object.assign({ pod1: false, pod2: false }, o));
  x = Math.round(x); y = Math.round(y);
  poly(g, '#26a69a', [x + 54, y + 8, x + 74, y + 15, x + 54, y + 22]);
  R(g, x + 8, y + 12, 10, 2, '#80cbc4'); R(g, x, y + 17, 54, 1, '#26a69a'); R(g, x + 56, y + 4, 3, 22, '#ffb74d');
}
function drawSun(g, cx, cy, r, t) {
  const gr = g.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.6); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(0.4, 'rgba(255,170,40,0.9)'); gr.addColorStop(1, 'rgba(255,80,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r * 1.6, 0, TAU); g.fill();
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  for (let i = 0; i < 6; i++) { const a = t * 0.3 + i; g.fillStyle = 'rgba(255,200,80,0.5)'; g.beginPath(); g.arc(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6, r * 0.18, 0, TAU); g.fill(); }
}
function drawMercury(g, cx, cy, r) {
  g.fillStyle = '#8d8a86'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.fillStyle = '#6d6a66'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(cx + (hash(i, 31) - 0.5) * r * 1.3, cy + (hash(i, 32) - 0.5) * r * 1.3, r * (0.08 + hash(i, 33) * 0.12), 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(cx + r * 0.35, cy + r * 0.2, r, 0, TAU); g.fill();
}

Object.assign(Cut, {
  c4title(g, t, p) {
    R(g, 0, 0, W, H, '#0b0503'); drawStars(g, t * 4); drawSun(g, -10, 90, 70, t); drawMercury(g, 240, 110, 34);
    g.drawImage(SPR.thommas.down[Math.floor(t * 2) % 2], 122, 96, 48, 48);
  },
  hq4(g, t, p) {
    Cut.briefing(g, t, Object.assign({}, p, { suitcase: false }));
    R(g, 96, 14, 128, 70, '#f5f5f5'); drawMercury(g, 140, 48, 18);
    g.strokeStyle = '#e53935'; g.lineWidth = 2; g.beginPath(); g.moveTo(170, 30); g.lineTo(190, 70); g.moveTo(190, 30); g.lineTo(170, 70); g.stroke();
    for (let i = 0; i < 4; i++) blit(g, SPR.key, 196 + (i % 2) * 10, 30 + i * 9);
    R(g, 30, 84, 190, 40, '#2a2f44'); R(g, 20, 118, 280, 10, '#5d4037');
    const bob = w => p.talker === w ? Math.round(Math.sin(t * 14)) : 0;
    blit(g, SPR.boss.down[0], 236, 84 + bob('boss'), false, 2);
    const crew = p.civ ? ['thommas', 'junior', 'ollie_civ', 'blake_civ'] : ['thommas', 'junior', 'ollie', 'blake'];
    crew.forEach((id, i) => { const who = id.replace('_civ', ''); const im = SPR[id].down[0]; blit(g, im, 24 + i * 50, 122 - im.height * 2 + bob(who), false, 2); });
  },
  space4(g, t, p) {
    R(g, 0, 0, W, H, '#07040a'); drawStars(g, t * 30);
    const k = clamp((p.day || 1) / 4, 0, 1); drawSun(g, 300, 40, 14 + k * 26, t);
    if (p.day >= 3) drawMercury(g, 250, 120, 10 + (p.day - 2) * 10);
    drawShip4(g, 90 + Math.sin(t * 0.8) * 4, 92 + Math.sin(t * 1.3) * 3, t, p);
  },
  mercury(g, t, p) {
    R(g, 0, 0, W, H, '#0b0503'); drawStars(g, t); drawSun(g, 30, 30, 34, t);
    R(g, 0, 118, W, 62, '#7a7672'); for (let i = 0; i < 16; i++) { g.fillStyle = '#625f5b'; g.beginPath(); g.ellipse(hash(i, 41) * W, 126 + hash(i, 42) * 50, 4 + hash(i, 43) * 10, 2 + hash(i, 44) * 3, 0, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(255,140,40,0.12)'; g.fillRect(0, 0, W, H);
    R(g, 236, 120, 50, 22, '#1a1412'); g.fillStyle = '#0a0706'; g.beginPath(); g.ellipse(261, 124, 22, 12, 0, Math.PI, TAU); g.fill();
    drawShip4(g, p.shipX != null ? p.shipX : 40, p.shipY != null ? p.shipY : 98, t, { noFlame: !p.flying });
    (p.crew || []).forEach((id, i) => { const im = SPR[id].side[Math.floor(t * 6 + i) % 2]; blit(g, im, (p.cx != null ? p.cx : 140) + i * 18, 144 - im.height); });
  },
  mwindow(g, t, p) {
    R(g, 0, 0, W, H, '#11131f'); R(g, 50, 16, 220, 130, '#0b0503');
    g.save(); g.beginPath(); g.rect(50, 16, 220, 130); g.clip(); drawStars(g, t); drawSun(g, 70, 30, 22, t);
    R(g, 50, 104, 220, 42, '#7a7672'); for (let i = 0; i < 9; i++) { g.fillStyle = '#625f5b'; g.beginPath(); g.ellipse(60 + hash(i, 51) * 200, 110 + hash(i, 52) * 30, 3 + hash(i, 53) * 8, 2, 0, 0, TAU); g.fill(); }
    if (p.ahmed) {
      const x = p.ahmedX != null ? p.ahmedX : 120, fr = Math.floor(t * 4) % 2;
      g.fillStyle = 'rgba(156,39,176,0.25)'; g.beginPath(); g.arc(x + 8, 96, 14, 0, TAU); g.fill();
      blit(g, SPR.ahmed.side[fr], x, 84, false, 1.5);
      if (Math.floor(t * 2) % 2) { R(g, x + 8, 89, 2, 1, '#ea80fc'); }
    }
    g.restore();
    R(g, 46, 12, 228, 4, '#26a69a'); R(g, 46, 146, 228, 4, '#26a69a'); R(g, 46, 12, 4, 138, '#26a69a'); R(g, 270, 12, 4, 138, '#26a69a');
    if (p.crew) p.crew.forEach((id, i) => { const im = SPR[id].up[0]; blit(g, im, 110 + i * 26, 174 - im.height); });
  }
});
