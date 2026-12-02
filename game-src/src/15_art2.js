// ================= ART for 2019: the retrieval mission =================
// ---- music ----
track('ship2', 104, [
  ['square', 0.07, 'E5 - G5 - A5 - G5 E5 D5 - E5 - - - . . C5 - D5 - E5 - G5 - A5 - - - G5 - - -'],
  ['triangle', 0.2, 'A2 - A2 - E3 - A2 - F2 - F2 - C3 - F2 - C2 - C2 - G2 - C2 - G2 - G2 - D3 - G2 -'],
  ['drum', 0.14, 'k . h . s . h . k k h . s . h h']]);
track('stealth', 64, [
  ['triangle', 0.16, 'D2 - - - - - - - D2 - - - Eb2 - - -'],
  ['square', 0.025, '. . . . A5 . . . . . . . . . . . . . . . . . Bb5 . . . . . . . . .'],
  ['drum', 0.16, 'k . . . . . . . . . k . . . . .']]);
track('meshach', 168, [
  ['sawtooth', 0.08, 'E2 E2 G2 E2 A2 E2 Bb2 A2 E2 E2 G2 E2 D3 C3 B2 G2'],
  ['square', 0.07, 'E5 - . E5 G5 - E5 - . . D5 - E5 - . . E5 - . E5 G5 - A5 - Bb5 - A5 - G5 - E5 -'],
  ['drum', 0.24, 'k h s h k k s h']]);
track('planet', 84, [
  ['triangle', 0.14, 'C5 - Eb5 - G5 - Bb5 - Ab5 - - - G5 - - - F5 - Ab5 - C6 - Bb5 - G5 - - - - - - -'],
  ['triangle', 0.18, 'C3 - - - - - - - Ab2 - - - - - - - F2 - - - - - - - G2 - - - - - - -']]);
track('drift', 126, [
  ['square', 0.06, 'A4 C5 E5 A5 G5 E5 C5 E5 F4 A4 C5 F5 E5 C5 A4 C5 G4 B4 D5 G5 F5 D5 B4 D5 E4 G#4 B4 E5 D5 B4 G#4 B4'],
  ['triangle', 0.2, 'A2 - - - - - - - F2 - - - - - - - G2 - - - - - - - E2 - - - - - - -'],
  ['drum', 0.16, 'k . h . s . h h']]);

// ---- the 2019 crew ----
Object.assign(CREW_PAL, {
  thommas: { h: '#e0702a', s: '#f6cfb0', c: '#ff7043' },
  marcus: { h: '#e0c76b', s: '#f4caa6', c: '#26a69a' },
  meshach: { h: '#140e0c', s: '#5c3a24', c: '#8e24aa', w: '#e8ecf2' },
  olly: { h: '#6d4c41', s: '#f1c6a0', c: '#ff9800', w: '#ffb74d', g: '#e65100' }
});
for (const id of ['thommas', 'marcus', 'meshach', 'olly']) SPR[id] = buildCrew(id);
SPR.meshachHit = SPR.keyHitBig;

function still(img) { return { down: [img, img], up: [img, img], side: [img, img], portrait: img }; }
SPR.suitcase = still(mk([
  '.....kkkkkk.....', '.....k....k.....', '..kkkkkkkkkkkk..', '.kpppppppppppppk', '.kpqqqqqqqqqqqpk', '.kpppppppppppppk', '.kpyypppppppyypk',
  '.kpppppppppppppk', '.kpqqqqqqqqqqqpk', '.kpppppppppppppk', '.kpppppppppppppk', '..kkkkkkkkkkkkk.', '..kk.........kk.'],
  { k: '#1a1020', p: '#6a1b9a', q: '#8e24aa', y: '#ffd54f' }));
SPR.blaster = mk(['..........', 'kkkkkkkkk.', 'kccggggggk', 'kkkkkwwkk.', '.....kwk..', '.....kk...'], { k: '#111', c: '#4fc3f7', g: '#90a4ae', w: '#37474f' });
SPR.deo = mk(['.kk.', 'kwwk', 'kbbk', 'kbbk', 'kbbk', 'kbbk', 'kbbk', '.kk.'], { k: '#111', w: '#eceff1', b: '#42a5f5' });
SPR.recorder = mk(['kkkkkkkkkk', 'koooooooook'.slice(0, 10), 'kowwwwwwok', 'kowkkkkwok', 'kowwwwwwok', 'kooooooook', 'kkkkkkkkkk'], { k: '#111', o: '#ff6f00', w: '#fff3e0' });
SPR.bolt = mk(['.cc.', 'cwwc', 'cwwc', '.cc.'], { c: '#ab47bc', w: '#f3e5f5' });
SPR.ammo = mk(['.kkkk.', 'kyyyyk', 'kyookk', 'kyyyyk', '.kkkk.'], { k: '#111', y: '#ffd54f', o: '#ff6f00' });

// ---- the ships, outside ----
function drawShip2(g, x, y, t, o = {}) { // MASA Two: orange stripes, teal nose
  drawShip(g, x, y, t, Object.assign({ pod1: false, pod2: false }, o));
  x = Math.round(x); y = Math.round(y);
  poly(g, '#26a69a', [x + 54, y + 8, x + 74, y + 15, x + 54, y + 22]);
  R(g, x + 8, y + 12, 10, 2, '#ff7043'); R(g, x, y + 17, 54, 1, '#ff7043');
  R(g, x + 40, y + 9, 1, 12, '#cfd8dc');
}
function drawWreck(g, x, y, t) { // the frozen 2017 ship
  drawShip(g, x, y, t, { pod1: false, hole: true, noFlame: true });
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = 'rgba(180,220,255,0.35)'; g.fillRect(x - 4, y + 6, 80, 18);
  for (let i = 0; i < 10; i++) R(g, x + hash(i, 4) * 70, y + 6 + hash(i, 5) * 18, 3, 1, '#e3f2fd');
  if (Math.floor(t * 2) % 2) R(g, x + 66, y + 14, 2, 2, '#ff5252');
}
function drawJupiter(g, cx, cy, r) {
  g.fillStyle = '#d7a86e'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
  const bands = ['#e8c99a', '#b9804a', '#f0dcb8', '#a8693a', '#e6c290', '#c78f57'];
  for (let i = -6; i < 6; i++) R(g, cx - r, cy + i * r * 0.18, r * 2, r * 0.12, bands[(i + 12) % bands.length]);
  g.fillStyle = '#b5432c'; g.beginPath(); g.ellipse(cx + r * 0.3, cy + r * 0.35, r * 0.2, r * 0.11, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(cx + r * 0.45, cy - r, r, r * 2);
  g.restore();
}

// ---- cutscene backdrops ----
Object.assign(Cut, {
  briefing(g, t, p) {
    R(g, 0, 0, W, H, '#1c2233'); for (let x = 0; x < W; x += 20) R(g, x, 0, 1, 120, '#232a3f');
    R(g, 0, 120, W, 60, '#2a2f44'); R(g, 0, 120, W, 2, '#3a4260');
    R(g, 96, 14, 128, 70, '#f5f5f5'); R(g, 96, 14, 128, 2, '#bdbdbd'); R(g, 158, 84, 4, 36, '#555');
    drawSaturn(g, 160, 48, 11); g.strokeStyle = '#e53935'; g.lineWidth = 2; g.beginPath(); g.ellipse(160, 50, 34, 12, -0.28, 0, TAU); g.stroke();
    R(g, 102, 20, 28, 2, '#1e88e5'); R(g, 102, 25, 20, 2, '#1e88e5'); R(g, 196, 74, 22, 2, '#e53935');
    R(g, 230, 20, 70, 40, '#0b1020'); R(g, 232, 22, 66, 36, '#0d2238'); if (p.beep && Math.floor(t * 2) % 2) R(g, 262, 36, 4, 4, '#ff6f00');
    blit(g, SPR.recorder, 258, 34);
    R(g, 20, 118, 280, 10, '#5d4037'); R(g, 20, 118, 280, 2, '#795548');
    const bob = w => p.talker === w ? Math.round(Math.sin(t * 14)) : 0;
    blit(g, SPR.callum.down[0], 40, 90 + bob('callum'), false, 2);
    blit(g, SPR.thommas.down[0], 110, 90 + bob('thommas'), false, 2);
    blit(g, SPR.marcus.down[0], 176, 90 + bob('marcus'), false, 2);
    if (p.suitcase) blit(g, SPR.suitcase.portrait, p.sx || 236, 112, false, 2);
    R(g, 0, 160, W, 20, '#0d47a1'); R(g, 0, 160, 70, 20, '#ffffff');
  },
  space2(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 30);
    if (p.planet === 'mars') { g.fillStyle = '#c1440e'; g.beginPath(); g.arc(250, 60, 26, 0, TAU); g.fill(); R(g, 232, 50, 20, 4, '#9a3409'); }
    else if (p.planet === 'jupiter') drawJupiter(g, 255, 58, 34);
    else drawSaturn(g, 262, 52, 4 + (p.day || 1) * 3);
    drawShip2(g, 110 + Math.sin(t * 0.8) * 4, 92 + Math.sin(t * 1.3) * 3, t, p);
  },
  mars(g, t, p) {
    R(g, 0, 0, W, 90, '#e8a87c'); R(g, 0, 60, W, 30, '#d98c5f');
    for (let i = 0; i < 6; i++) { g.fillStyle = '#b5532a'; g.beginPath(); g.arc(30 + i * 60, 96, 40 + (i % 2) * 14, Math.PI, TAU); g.fill(); }
    R(g, 0, 96, W, 84, '#c1440e'); for (let i = 0; i < 40; i++) R(g, hash(i, 1) * W, 100 + hash(i, 2) * 80, 2 + hash(i, 3) * 4, 1, '#9a3409');
    const rx = 160 + Math.cos(t * 0.8) * 70, ry = 134 + Math.sin(t * 0.8) * 18;
    R(g, rx - 10, ry - 8, 20, 8, '#cfd8dc'); R(g, rx - 12, ry, 6, 4, '#333'); R(g, rx + 6, ry, 6, 4, '#333'); R(g, rx - 2, ry - 14, 2, 6, '#90a4ae'); R(g, rx - 4, ry - 16, 6, 3, '#455a64');
    if (p.storm) { g.fillStyle = `rgba(200,110,60,${0.35 + 0.15 * Math.sin(t * 3)})`; g.fillRect(0, 0, W, H); if (Math.floor(t * 1.5) % 3 === 0) { R(g, 260, 70, 6, 40, 'rgba(40,10,5,0.5)'); R(g, 258, 62, 10, 10, 'rgba(40,10,5,0.5)'); } }
    blit(g, SPR.callum.side[0], 60, 140); blit(g, SPR.marcus.side[0], 40, 142);
  },
  rock19(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 4);
    g.fillStyle = '#5d5d66'; g.beginPath(); g.ellipse(160, 168, 170, 60, 0, Math.PI, TAU); g.fill();
    for (let i = 0; i < 12; i++) { g.fillStyle = '#4a4a52'; g.beginPath(); g.arc(30 + hash(i, 1) * 260, 128 + hash(i, 2) * 30, 4 + hash(i, 3) * 6, 0, TAU); g.fill(); }
    R(g, 140, 64, 40, 64, '#c62828'); R(g, 144, 68, 22, 46, '#0d1b2a'); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) R(g, 147 + c * 7, 71 + r * 11, 5, 7, pick(['#ffd54f', '#4fc3f7', '#69f0ae', '#ff8a80']));
    R(g, 168, 72, 8, 14, '#90a4ae'); R(g, 144, 116, 22, 6, '#212121'); if (Math.floor(t * 3) % 2) R(g, 140, 62, 40, 2, '#ffeb3b');
    blit(g, SPR.thommas.side[0], 196, 112); blit(g, SPR.callum.side[0], 106, 112, true);
  },
  io(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 2); drawJupiter(g, 70, 50, 64);
    R(g, 0, 120, W, 60, '#d4c85a'); for (let i = 0; i < 18; i++) { g.fillStyle = pick(['#b8a83a', '#e6dc84', '#9c6a2a']); g.beginPath(); g.arc(hash(i, 6) * W, 130 + hash(i, 7) * 44, 3 + hash(i, 8) * 6, 0, TAU); g.fill(); }
    R(g, 180, 84, 100, 40, '#78909c'); R(g, 180, 84, 100, 4, '#90a4ae'); R(g, 220, 64, 20, 20, '#607d8b'); R(g, 228, 54, 4, 10, '#b0bec5');
    for (let i = 0; i < 5; i++) R(g, 188 + i * 18, 96, 10, 6, p.dark ? '#1a1a1a' : '#4fc3f7');
    if (Math.floor(t * 2) % 2) R(g, 276, 86, 3, 3, '#ff5252');
    if (p.pod) drawPod(g, p.podx, p.pody, t, true);
  },
  rings(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 6); drawSaturn(g, 260, 40, 44);
    for (let i = 0; i < 26; i++) { const x = ((hash(i, 1) * W - t * (10 + hash(i, 2) * 30)) % W + W) % W; g.fillStyle = '#cfe3f0'; g.beginPath(); g.arc(x, 90 + hash(i, 3) * 80, 1 + hash(i, 4) * 4, 0, TAU); g.fill(); }
    drawWreck(g, p.wx != null ? p.wx : 180, 110, t);
    if (p.ship) drawShip2(g, p.sx, p.sy, t, { boost: p.boost || 0 });
  },
  hq(g, t, p) {
    R(g, 0, 0, W, H, '#1c2233'); R(g, 0, 120, W, 60, '#2a2f44');
    R(g, 96, 14, 128, 70, '#f5f5f5'); drawSaturn(g, 160, 48, 11);
    R(g, 20, 118, 280, 10, '#5d4037');
    const row = p.crew || ['callum', 'thommas', 'marcus']; row.forEach((id, i) => blit(g, SPR[id].down[0], 40 + i * 70, 90, false, 2));
    if (p.box) { R(g, 250, 104, 40, 14, '#263238'); blit(g, SPR.recorder, 264, 106); }
  },
  fling(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 8); drawSaturn(g, 270, 40, 20);
    drawShip2(g, 40, 70, t, { noFlame: false });
    const k = Math.min(1, t / 6), x = 120 + k * 190, y = 80 - k * 30;
    g.save(); g.translate(x, y); g.rotate(t * 3); g.drawImage(SPR.meshach.down[0], -8, -8); g.restore();
  },
  outside(g, t, p) { // secret ending: Callum floating past the window
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 3);
    R(g, 20, 20, 280, 140, '#2b2f44'); R(g, 60, 40, 200, 90, '#05060f'); g.save(); g.beginPath(); g.rect(60, 40, 200, 90); g.clip(); drawStars(g, t * 3);
    const x = 40 + (t * 18) % 260; g.save(); g.translate(x, 86); g.rotate(Math.sin(t) * 0.6); g.drawImage(SPR.callum.down[0], -8, -8); g.restore();
    R(g, 60, 86, x - 60, 1, '#cfd8dc'); g.restore();
    R(g, 58, 38, 204, 2, '#7f93ff'); R(g, 58, 130, 204, 2, '#7f93ff');
    blit(g, SPR.thommas.up[0], 110, 140); blit(g, SPR.meshach.up[0], 180, 140); if (p.deo) blit(g, SPR.deo, 198, 134);
  }
});
