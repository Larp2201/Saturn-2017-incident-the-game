// ================= ART for 2021: Callum Resurrection =================
track('undead', 70, [
  ['triangle', 0.18, 'D3 - - - F3 - - - E3 - - - C#3 - - - D3 - - - A2 - - - Bb2 - - - A2 - - -'],
  ['square', 0.03, '. . A5 . . . . . . . Bb5 . . . . . . . A5 . . . G#5 . . . . . . . . .'],
  ['drum', 0.14, 'k . . . . . . . k . . . . . . .']]);
track('keycity', 112, [
  ['square', 0.07, 'D5 - D5 F5 A5 - F5 - G5 - E5 - C5 - D5 - D5 - D5 F5 A5 - D6 - C6 - A5 - G5 - A5 -'],
  ['triangle', 0.2, 'D3 - A2 - D3 - A2 - C3 - G2 - C3 - G2 - Bb2 - F2 - Bb2 - F2 - A2 - E2 - A2 - E2 -'],
  ['drum', 0.18, 'k . h . s . h . k . h k s . h .']]);
track('pluto', 76, [
  ['triangle', 0.13, 'E5 - - - B4 - - - G5 - - - F#5 - - - E5 - - - D5 - - - B4 - - - - - - -'],
  ['triangle', 0.16, 'E3 - - - - - - - C3 - - - - - - - G2 - - - - - - - B2 - - - - - - -']]);
track('zboss', 150, [
  ['sawtooth', 0.08, 'D2 D2 F2 D2 G#2 D2 A2 G#2 D2 D2 F2 D2 C3 B2 A2 F2'],
  ['square', 0.06, 'D5 - F5 D5 - - G#5 - A5 - - - G#5 F5 D5 - D5 - F5 D5 - - C6 - B5 - A5 - G#5 - F5 -'],
  ['drum', 0.25, 'k h s h k k s s']]);

Object.assign(CREW_PAL, {
  zcallum: { h: '#2b2018', s: '#8fae86', c: '#5a1a1a', w: '#8e978e', g: '#59645a', e: '#ffd54f', m: '#3a1414', b: '#2c2f2c' },
  junior: { h: '#b48a62', s: '#f2c9a5', c: '#7e57c2' },
  keyth: { h: '#7a5c00', s: '#e0b030', c: '#ab47bc', e: '#ff2a2a', w: '#6a1b9a', g: '#4a148c', b: '#2a1a00', m: '#5a0000' }
});
for (const id of ['zcallum', 'junior', 'keyth']) SPR[id] = buildCrew(id);
{ // cracks on zombie Callum's suit
  for (const d of ['down', 'side']) for (const c of SPR.zcallum[d]) { const g = c.getContext('2d'); g.fillStyle = '#2c2f2c'; g.fillRect(5, 9, 1, 2); g.fillRect(10, 11, 2, 1); g.fillStyle = '#7a1010'; g.fillRect(9, 9, 1, 1); }
}
SPR.citizen = mk(KEY_ROWS, { k: '#2a1a00', y: '#d4a628', o: '#8f6512', r: '#ff2020', w: '#ffffff' });
SPR.citizen2 = mk(KEY_ROWS, { k: '#2a1a00', y: '#c0c4cc', o: '#80858f', r: '#2a7fff', w: '#ffffff' });
SPR.lordKeyth = (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 22; const g = c.getContext('2d'); g.drawImage(SPR.key, 0, 6); g.drawImage(SPR.crown, 5, 0); g.fillStyle = '#111'; g.fillRect(9, 9, 3, 3); g.fillStyle = '#cfd8dc'; g.fillRect(10, 10, 1, 1); return c; })();
SPR.pickaxe = mk(['kkkkkk..', '.kggggk.', '...kwk..', '...kwk..', '...kwk..', '...kk...'], { k: '#111', g: '#9e9e9e', w: '#8b5a2b' });
SPR.goldPile = mk(['....kk....', '...kyyk...', '..kyyoyk..', '.kyoyyyyk.', 'kyyyyoyyyk', 'kkkkkkkkkk'], { k: '#5a3a00', y: '#ffd54f', o: '#ffb300' });
SPR.ballot = mk(['kkkkkkkkkk', 'kwwkkkkwwk', 'kwwwwwwwwk', 'kwppppppwk', 'kwppppppwk', 'kwwwwwwwwk', 'kkkkkkkkkk'], { k: '#111', w: '#eceff1', p: '#7e57c2' });

function drawShip3(g, x, y, t, o = {}) { // MASA Three: purple stripes
  drawShip(g, x, y, t, Object.assign({ pod1: false, pod2: false }, o));
  x = Math.round(x); y = Math.round(y);
  poly(g, '#7e57c2', [x + 54, y + 8, x + 74, y + 15, x + 54, y + 22]);
  R(g, x + 8, y + 12, 10, 2, '#b39ddb'); R(g, x, y + 17, 54, 1, '#7e57c2');
}
function drawKeyCity(g, t, cx, base) {
  for (let i = 0; i < 9; i++) {
    const x = cx - 120 + i * 30, h = 40 + (i % 3) * 18 + (i === 4 ? 30 : 0);
    R(g, x, base - h, 18, h, i % 2 ? '#8d6e1a' : '#a07c1c'); R(g, x + 2, base - h + 4, 14, 2, '#ffd54f');
    g.fillStyle = '#e0b030'; g.beginPath(); g.arc(x + 9, base - h - 6, 7, 0, TAU); g.fill(); R(g, x + 6, base - h - 8, 6, 3, '#5a3a00');
    for (let w = 0; w < h / 12 - 1; w++) if (hash(i, w) > 0.4) R(g, x + 7, base - h + 12 + w * 12, 4, 5, Math.floor(t * 2 + i + w) % 7 ? '#ffe082' : '#5a3a00');
  }
}

Object.assign(Cut, {
  tether(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 3); drawSaturn(g, 270, 40, 18);
    drawShip2(g, 30, 70, t);
    const k = p.snap ? Math.min(1, (t - (p.snapT || 0)) / 8) : 0, x = 130 + k * 160, y = 86 - k * 40, sc = 1 - k * 0.6;
    if (!p.snap) { g.strokeStyle = '#cfd8dc'; g.lineWidth = 1; g.beginPath(); g.moveTo(96, 86); g.quadraticCurveTo(114, 96 + Math.sin(t * 2) * 6, x, y - 6); g.stroke(); }
    else { R(g, 96, 86, 8, 1, '#cfd8dc'); }
    g.save(); g.translate(x, y); g.rotate(t * (p.snap ? 1.2 : 0.3)); g.scale(sc, sc); g.drawImage(SPR.callum.down[0], -8, -8); g.restore();
  },
  keysfind(g, t, p) {
    R(g, 0, 0, W, H, '#07050e'); drawStars(g, t * 2); drawSaturn(g, 160, 150, 70, p.gold);
    const cx = 160, cy = 78;
    for (let i = 0; i < 7; i++) { const a = t * 0.8 + i / 7 * TAU, r = p.close ? 26 : 44 + Math.sin(t + i) * 6; blit(g, SPR.key, cx + Math.cos(a) * r * 1.3 - 8, cy + Math.sin(a) * r * 0.6 - 9); }
    g.save(); g.translate(cx, cy); g.rotate(p.wake ? 0 : Math.sin(t * 0.5) * 0.4); g.drawImage(p.wake ? SPR.zcallum.down[0] : SPR.callum.down[0], -16, -16, 32, 32); g.restore();
    if (p.wake && Math.floor(t * 3) % 2) { R(g, cx - 6, cy - 6, 3, 2, '#ffd54f'); R(g, cx + 4, cy - 6, 3, 2, '#ffd54f'); }
  },
  c3title(g, t, p) {
    R(g, 0, 0, W, H, '#05030a'); drawStars(g, t * 4); drawSaturn(g, 250, 120, 40, true);
    g.drawImage(SPR.zcallum.down[Math.floor(t * 2) % 2], 30, 70, 64, 64);
    if (Math.floor(t * 2) % 3) { R(g, 46, 88, 6, 3, '#ffd54f'); R(g, 70, 88, 6, 3, '#ffd54f'); }
  },
  choose(g, t, p) {
    R(g, 0, 0, 160, H, '#1a1006'); R(g, 160, 0, 160, H, '#060a1a'); drawKeyCity(g, t, 80, 150); R(g, 0, 150, 160, 30, '#3a2a06');
    g.save(); g.beginPath(); g.rect(160, 0, 160, H); g.clip(); drawStars(g, t * 10); drawShip3(g, 200, 70, t); g.restore();
    g.drawImage(SPR.zcallum.down[0], 56, 104, 48, 48); g.drawImage(SPR.junior.down[0], 216, 104, 48, 48);
    R(g, 159, 0, 2, H, '#fff');
    if (p.sel === 0) { g.strokeStyle = '#ffd54f'; g.lineWidth = 2; g.strokeRect(4, 4, 152, H - 8); } else if (p.sel === 1) { g.strokeStyle = '#80deea'; g.lineWidth = 2; g.strokeRect(164, 4, 152, H - 8); }
  },
  window(g, t, p) {
    R(g, 0, 0, W, H, '#11131f'); R(g, 50, 16, 220, 130, '#05060f');
    g.save(); g.beginPath(); g.rect(50, 16, 220, 130); g.clip(); drawStars(g, t * 4); drawSaturn(g, 230, 50, 30);
    if (p.callum) {
      const tap = Math.max(0, Math.sin(t * 9)) * 2, x = 140, y = 70 - (p.rise != null ? p.rise : 0);
      g.drawImage(SPR.zcallum.down[0], x - 32, y - 20, 64, 64);
      R(g, x - 16, y + 8 - 32, 0, 0, '#000');
      if (Math.floor(t * 3) % 2) { R(g, x - 16, y + 4, 6, 4, '#ffd54f'); R(g, x + 10, y + 4, 6, 4, '#ffd54f'); }
      g.save(); g.translate(x + 38, y + 30 - tap * 3); g.rotate(-0.5); g.drawImage(SPR.key, -8, -8, 16, 16); g.restore();
      R(g, x + 30, y + 34 - tap * 3, 10, 8, '#8fae86');
    }
    g.restore();
    R(g, 46, 12, 228, 4, '#7f93ff'); R(g, 46, 146, 228, 4, '#7f93ff'); R(g, 46, 12, 4, 138, '#7f93ff'); R(g, 270, 12, 4, 138, '#7f93ff');
    if (p.crack) { g.strokeStyle = '#cfd8dc'; g.lineWidth = 1; g.beginPath(); g.moveTo(170, 96); g.lineTo(182, 84); g.lineTo(178, 70); g.moveTo(182, 84); g.lineTo(196, 88); g.stroke(); }
    if (p.junior) blit(g, SPR.junior.up[0], 152, 158, false, 1);
  },
  pluto(g, t, p) {
    R(g, 0, 0, W, H, '#070a14'); drawStars(g, t * 1.5);
    g.fillStyle = '#9e8f80'; g.beginPath(); g.arc(270, 36, 14, 0, TAU); g.fill();
    R(g, 0, 118, W, 62, '#d9cfc4'); g.fillStyle = '#efe7df'; g.beginPath(); g.ellipse(120, 140, 90, 24, 0, 0, TAU); g.fill();
    for (let i = 0; i < 14; i++) { g.fillStyle = '#bfb2a6'; g.beginPath(); g.arc(hash(i, 2) * W, 124 + hash(i, 3) * 50, 2 + hash(i, 4) * 5, 0, TAU); g.fill(); }
    drawShip3(g, p.shipX != null ? p.shipX : 190, p.shipY != null ? p.shipY : 96, t, { noFlame: !p.flying });
    const crew = p.crew || ['junior', 'thommas', 'marcus', 'meshach'];
    crew.forEach((id, i) => blit(g, SPR[id][id === 'meshach' && p.sad ? 'up' : 'down'][0], 60 + i * 24, 132));
  },
  keycity(g, t, p) {
    R(g, 0, 0, W, H, '#2a0f3a'); for (let i = 0; i < 40; i++) R(g, hash(i, 1) * W, hash(i, 2) * 90, 1, 1, '#ffe9c4');
    g.strokeStyle = '#c9a76b'; g.lineWidth = 3; g.beginPath(); g.ellipse(160, 150, 220, 30, 0, Math.PI, TAU); g.stroke();
    drawKeyCity(g, t, 160, 150); R(g, 0, 150, W, 30, '#4a3206');
    if (p.boom) for (let i = 0; i < 6; i++) { const x = 60 + hash(i, Math.floor(t * 4)) * 200, y = 70 + hash(i, 9) * 70; g.fillStyle = pick(['#ff9800', '#ffd54f', '#fff']); g.beginPath(); g.arc(x, y, 3 + Math.random() * 8, 0, TAU); g.fill(); }
    if (p.ship) drawShip3(g, p.sx, p.sy, t, { boost: 1 });
  },
  coronation(g, t, p) {
    R(g, 0, 0, W, H, '#2a1238'); R(g, 0, 120, W, 60, '#4a2a10'); R(g, 140, 60, 40, 120, '#b71c1c');
    R(g, 136, 50, 48, 60, '#c9a227'); R(g, 140, 54, 40, 52, '#ffd54f'); R(g, 136, 40, 6, 14, '#c9a227'); R(g, 178, 40, 6, 14, '#c9a227');
    g.drawImage(SPR.zcallum.down[0], 144, 62, 32, 32); g.drawImage(SPR.crown, 154, p.crownY != null ? p.crownY : 56, 10, 8);
    for (let i = 0; i < 10; i++) { const x = 20 + i * 30 + (i > 4 ? 40 : 0), y = 140 + (i % 2) * 10; blit(g, SPR.citizen, x - 8, y - 16 + (p.bow ? Math.abs(Math.sin(t * 3 + i)) * 4 : 0)); }
  },
  mine(g, t, p) {
    R(g, 0, 0, W, H, '#1a1208'); for (let i = 0; i < 30; i++) R(g, hash(i, 5) * W, hash(i, 6) * 120, 6, 3, '#2a1e0e');
    R(g, 0, 130, W, 50, '#3a2a12'); for (let i = 0; i < 8; i++) blit(g, SPR.goldPile, 20 + i * 38, 120 + (i % 2) * 8);
    const sw = Math.sin(t * 5); g.drawImage(SPR.zcallum.side[Math.floor(t * 4) % 2], 140, 98, 32, 32);
    g.save(); g.translate(170, 108); g.rotate(-0.8 + sw * 0.8); g.drawImage(SPR.pickaxe, 0, -6, 16, 12); g.restore();
    if (sw > 0.95) Parts.add(180, 124, 3, ['#ffd54f', '#fff'], 30, 0.3);
    if (p.keyth) { blit(g, SPR.lordKeyth, 250, 96, false, 2); }
  },
  hq3(g, t, p) {
    Cut.briefing(g, t, Object.assign({}, p, { suitcase: false }));
    R(g, 30, 84, 190, 40, '#2a2f44'); R(g, 20, 118, 280, 10, '#5d4037');
    const bob = w => p.talker === w ? Math.round(Math.sin(t * 14)) : 0;
    ['junior', 'thommas', 'marcus', 'meshach'].forEach((id, i) => blit(g, SPR[id].down[0], 30 + i * 56, 90 + bob(id), false, 2));
  },
  space3(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 30);
    if (p.planet === 'saturn') drawSaturn(g, 250, 60, 34); else if (p.planet === 'pluto') { g.fillStyle = '#cfc4b8'; g.beginPath(); g.arc(262, 52, 12, 0, TAU); g.fill(); } else drawSaturn(g, 262, 52, 3 + (p.day || 1) * 2);
    drawShip3(g, 110 + Math.sin(t * 0.8) * 4, 92 + Math.sin(t * 1.3) * 3, t, p);
  }
});
