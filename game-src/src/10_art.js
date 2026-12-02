// ================= ART: music, sprites, scenery =================
// ---- music tracks (each token = an 8th note, '-' holds, '.' rests) ----
track('title', 120, [
  ['square', 0.10, 'C5 - G4 - C5 E5 G5 - F5 - E5 - D5 - - - A4 - F4 - A4 C5 F5 - E5 - D5 - C5 - - -'],
  ['triangle', 0.22, 'C3 - C3 - C3 - C3 - G2 - G2 - G2 - G2 - F2 - F2 - F2 - F2 - G2 - G2 - C3 - C3 -'],
  ['drum', 0.18, 'k . h . s . h . k . h . s . h h']]);
track('ship', 90, [
  ['triangle', 0.12, 'A4 C5 E5 C5 F4 A4 C5 A4 G4 B4 D5 B4 E4 G4 B4 G4'],
  ['triangle', 0.18, 'A2 - - - F2 - - - G2 - - - E2 - - -'],
  ['square', 0.04, 'E5 - - - - - - - D5 - - - B4 - - - C5 - - - - - - - B4 - - - G4 - - -']]);
track('tense', 70, [
  ['sawtooth', 0.07, 'A2 - - - A2 - - - Bb2 - - - A2 - - -'],
  ['square', 0.045, 'E5 - - F5 - - E5 - . . . . . . . . D#5 - - E5 - - . . . . . . . . . .'],
  ['drum', 0.22, 'k . . . . . . . k . . . . . . .']]);
track('danger', 150, [
  ['square', 0.09, 'A2 A2 A3 A2 A2 A2 A3 A2 F2 F2 F3 F2 G2 G2 G3 G2'],
  ['square', 0.07, 'A4 - C5 - E5 - D5 C5 B4 - - - E4 - - - F4 - A4 - C5 - B4 A4 G#4 - - - E4 - - -'],
  ['drum', 0.22, 'k h s h k k s h']]);
track('boss', 160, [
  ['sawtooth', 0.08, 'E2 E3 E2 E3 E2 E3 G2 A2 E2 E3 E2 E3 E2 E3 Bb2 B2'],
  ['square', 0.08, 'E5 - E5 G5 - E5 D5 - E5 - B4 - - - - - E5 - E5 G5 - A5 G5 - E5 - D5 - B4 - - -'],
  ['drum', 0.26, 'k h s h k h s s']]);
track('sad', 66, [
  ['triangle', 0.18, 'A4 - - - G4 - F4 - E4 - - - - - - - F4 - - - E4 - D4 - C4 - - - E4 - - -'],
  ['triangle', 0.14, 'A2 - - - - - - - F2 - - - - - - - D2 - - - - - - - E2 - - - - - - -']]);
track('news', 132, [
  ['square', 0.09, 'G4 C5 E5 G5 - E5 G5 - A5 - G5 - E5 - - - F5 E5 D5 C5 - D5 E5 - C5 - - - . . . .'],
  ['triangle', 0.2, 'C3 - G2 - C3 - G2 - F2 - C3 - F2 - C3 - D3 - G2 - D3 - G2 - C3 - G2 - C3 - - -'],
  ['drum', 0.18, 'k h s h k h s h']]);
track('victory', 110, [
  ['square', 0.09, 'C5 - E5 - G5 - C6 - - - G5 - C6 - - - A5 - F5 - A5 - C6 - B5 - G5 - D6 - - -'],
  ['triangle', 0.2, 'C3 - C3 - C3 - C3 - E3 - E3 - E3 - E3 - F3 - F3 - F3 - F3 - G3 - G3 - G3 - G3 -'],
  ['drum', 0.18, 'k h s h k h s h']]);
track('bad', 80, [
  ['sawtooth', 0.06, 'E4 - - - F4 - - - E4 - - - D#4 - - -'],
  ['square', 0.07, 'E2 - E2 - E2 - E2 - F2 - F2 - E2 - E2 -'],
  ['drum', 0.2, 'k . . . k . . . k . . . k . s .']]);

// ---- crew sprites (16x16) ----
const SP_TOP = {
  down: ['....kkkkkkkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhsssssshhk..', '..khsesssseshk..', '..khsesssseshk..', '...ksssmmsssk...',
    '...kwwwccwwwk...', '..kwwwwccwwwwk..', '.kswwwwccwwwwsk.', '.kswwgwwwwgwwsk.', '..kwwwwwwwwwwk..', '..kggggddggggk..'],
  up: ['....kkkkkkkk....', '...khhhhhhhhk...', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '..kshhhhhhhhsk..', '...khhhhhhhhk...',
    '...kwwwwwwwwk...', '..kwwggggggwwk..', '.kswwggggggwwsk.', '.kswwggggggwwsk.', '..kwwwwwwwwwwk..', '..kggggddggggk..'],
  side: ['....kkkkkkk.....', '...khhhhhhhk....', '..khhhhhhhhhk...', '..kssshhhhhhk...', '..ksesshhhhhk...', '..ksesssshhhk...', '...kssssshhk....',
    '....kwwccwwk....', '...kwwwccwwwk...', '...kwwswwwwggk..', '...kwwswwwwggk..', '...kwwwwwwwwk...', '...kggddggggk...']
};
const LEG_F = [['...kwwwkkwwwk...', '...kwwk..kwwk...', '...kbbk..kbbk...'], ['...kwwwkkwwwk...', '..kwwk....kwwk..', '..kbbk....kbbk..']];
const SP_LEG = { down: LEG_F, up: LEG_F, side: [['....kwwwwwk.....', '....kwwkwwk.....', '...kbbkkbbk.....'], ['....kwwwwwk.....', '...kwwk.kwwk....', '..kbbk...kbbk...']] };
const CREW_PAL = {
  callum: { h: '#3b2a20', s: '#f1c6a0', c: '#e53935' },
  ahmed: { h: '#161112', s: '#6b4428', c: '#43a047' },
  boyd: { h: '#c8743a', s: '#f6cfb0', c: '#1e88e5' },
  chris: { h: '#8a6a4a', s: '#f3c9a8', c: '#fdd835', glasses: true },
  anthony: { h: '#e6c35c', s: '#f4caa6', c: '#fb8c00' },
  keyahmed: { h: '#161112', s: '#c9a227', c: '#ffd54f', e: '#ff2a2a', w: '#4a2a5e', g: '#2e1a3e', b: '#1a1020', m: '#5a0000' },
  anchor: { h: '#5a3a22', s: '#e0ac85', c: '#ffffff', w: '#283593', g: '#1a237e', b: '#111' },
  masa: { h: '#9e9e9e', s: '#d9a37f', c: '#4fc3f7', w: '#455a64', g: '#263238' }
};
function crewPal(p) { return { k: '#141420', e: p.e || '#141420', h: p.h, s: p.s, c: p.c, w: p.w || '#e8ecf2', g: p.g || '#a9b3c4', d: '#5d6470', b: p.b || '#4a505c', m: p.m || '#b5654f' }; }
function addGlasses(c, dir) {
  const g = c.getContext('2d'); g.fillStyle = '#2a2a2a';
  if (dir === 'down') { g.fillRect(4, 3, 3, 1); g.fillRect(9, 3, 3, 1); g.fillRect(7, 4, 2, 1); g.fillStyle = 'rgba(170,220,255,0.55)'; g.fillRect(4, 4, 3, 2); g.fillRect(9, 4, 3, 2); }
  else if (dir === 'side') { g.fillRect(3, 3, 3, 1); g.fillStyle = 'rgba(170,220,255,0.55)'; g.fillRect(3, 4, 3, 2); }
}
const SPR = {};
function buildCrew(id) {
  const P = CREW_PAL[id], pal = crewPal(P), o = {};
  for (const d of ['down', 'up', 'side']) o[d] = [0, 1].map(f => { const c = mk(SP_TOP[d].concat(SP_LEG[d][f]), pal); if (P.glasses) addGlasses(c, d); return c; });
  o.portrait = mk(SP_TOP.down.slice(0, 12), pal); if (P.glasses) addGlasses(o.portrait, 'down');
  return o;
}
for (const id in CREW_PAL) SPR[id] = buildCrew(id);

const KEY_ROWS = ['.....kkkkkk.....', '...kkyyyyyykk...', '..kyyyyyyyyyyk..', '.kyyrryyyyrryyk.', '.kyyrkyyyyrkyyk.', '.kyyyyyyyyyyyyk.', '.kyykwkwkwkwyyk.', '..kyyowkwkwoyk..',
  '...kkyyyyyykk...', '......kyok......', '......kyokkk....', '......kyoyyk....', '......kyokkk....', '......kyok......', '......kyoyyk....', '......kkkkkk....'];
const KEY_PAL = { k: '#2a1a00', y: '#e0b030', o: '#a87818', r: '#ff2020', w: '#ffffff' };
SPR.key = mk(KEY_ROWS, KEY_PAL);
SPR.keyHit = mk(KEY_ROWS, { k: '#fff', y: '#fff', o: '#fff', r: '#fff', w: '#fff' });
SPR.keyPortrait = mk(KEY_ROWS.slice(0, 12), KEY_PAL);
SPR.proj = mk(['.kk....', 'kyyk...', 'kyykkkk', '.kkyoyk', '....k.k'], KEY_PAL);
SPR.heart = mk(['.rr.rr.', 'rprrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#e53935', p: '#ffb3b3' });
SPR.heartE = mk(['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#3a3a4a' });
SPR.shotgun = mk(['............kk', 'kkkkkkkkkkkkkk', 'kggggggggwwwwk', 'kkkkkkkkkkwwk.', '.........kwwk.', '..........kk..'], { k: '#111', g: '#666', w: '#8b5a2b' });
SPR.crown = mk(['k.k.k', 'kykyk', 'kyyyk', 'kkkkk'], { k: '#2a1a00', y: '#ffd54f' });

// ---- chess pieces (12x12) ----
const CHESS_ROWS = {
  p: ['............', '............', '.....kk.....', '....kffk....', '....kffk....', '.....kk.....', '....kffk....', '....kffk....', '...kffffk...', '..kffffffk..', '..kkkkkkkk..', '............'],
  r: ['............', '..kk.kk.kk..', '..kffffffk..', '..kkffffkk..', '...kffffk...', '...kffffk...', '...kffffk...', '...kffffk...', '..kffffffk..', '..kffffffk..', '..kkkkkkkk..', '............'],
  n: ['............', '.....kk.....', '....kffk....', '...kfffkk...', '..kffkfffk..', '..kffffffk..', '...kkkfffk..', '.....kfffk..', '....kffffk..', '...kffffffk.', '...kkkkkkkk.', '............'],
  b: ['............', '.....kk.....', '....kffk....', '...kffkfk...', '...kfkffk...', '...kffffk...', '....kffk....', '....kffk....', '...kffffk...', '..kffffffk..', '..kkkkkkkk..', '............'],
  q: ['............', '.k..k..k..k.', '.kfkkffkkfk.', '..kffffffk..', '...kffffk...', '....kffk....', '....kffk....', '...kffffk...', '..kffffffk..', '..kffffffk..', '..kkkkkkkk..', '............'],
  k: ['.....kk.....', '....kffk....', '.....kk.....', '...kkffkk...', '..kffffffk..', '..kffffffk..', '...kffffk...', '....kffk....', '...kffffk...', '..kffffffk..', '..kkkkkkkk..', '............']
};
SPR.chessW = {}; SPR.chessB = {};
for (const k in CHESS_ROWS) { SPR.chessW[k] = mk(CHESS_ROWS[k], { k: '#101018', f: '#f5f0e6' }); SPR.chessB[k] = mk(CHESS_ROWS[k], { k: '#000', f: '#34343f' }); }

// ---- stars, planets, ships ----
const STARS = []; for (let i = 0; i < 150; i++) STARS.push({ x: rnd(0, W), y: rnd(0, H), z: rnd(0.15, 1), c: pick(['#ffffff', '#cfd8ff', '#ffe9c4', '#9fb4ff']) });
function drawStars(g, ox = 0, tint = null) {
  for (const s of STARS) { const x = ((s.x - ox * s.z) % W + W) % W; g.fillStyle = tint || s.c; g.globalAlpha = 0.35 + s.z * 0.65; g.fillRect(Math.round(x), Math.round(s.y), s.z > 0.85 ? 2 : 1, 1); }
  g.globalAlpha = 1;
}
function drawSaturn(g, cx, cy, r, gold = false) {
  const ring = gold ? '#ffd54f' : '#dcc690', ring2 = gold ? '#b8860b' : '#a88a5a';
  g.save(); g.translate(cx, cy); g.rotate(-0.28);
  const rings = (a0, a1) => {
    g.lineWidth = Math.max(1, r * 0.2); g.strokeStyle = ring2; g.beginPath(); g.ellipse(0, 0, r * 2.0, r * 0.5, 0, a0, a1); g.stroke();
    g.lineWidth = Math.max(1, r * 0.12); g.strokeStyle = ring; g.beginPath(); g.ellipse(0, 0, r * 1.62, r * 0.4, 0, a0, a1); g.stroke();
  };
  rings(Math.PI, TAU);
  g.fillStyle = gold ? '#e6b422' : '#d9b46a'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  for (let i = -4; i <= 4; i++) { g.fillStyle = (i % 2) ? (gold ? '#c99a10' : '#c49a52') : (gold ? '#ffe680' : '#ead19a'); g.fillRect(-r, i * r * 0.24 - r * 0.06, r * 2, r * 0.11); }
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(r * 0.42, -r, r, r * 2);
  g.restore();
  rings(0, Math.PI);
  g.restore();
}
function drawEarth(g, cx, cy, r) {
  g.fillStyle = '#1e6fd0'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
  g.fillStyle = '#3fa34d'; g.fillRect(cx - r * 0.6, cy - r * 0.5, r * 0.7, r * 0.5); g.fillRect(cx + r * 0.1, cy + r * 0.1, r * 0.6, r * 0.45); g.fillRect(cx - r * 0.3, cy + r * 0.5, r * 0.3, r * 0.3);
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(cx - r, cy - r * 0.95, r * 2, r * 0.2);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(cx + r * 0.4, cy - r, r, r * 2);
  g.restore();
}
function poly(g, col, pts) { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
function drawShip(g, x, y, t, o = {}) { // side view, facing right, ~76x30
  x = Math.round(x); y = Math.round(y);
  const fl = 6 + Math.sin(t * 40) * 2 + (o.boost || 0);
  if (!o.noFlame) { R(g, x - 6 - fl, y + 11, fl, 8, '#ff8f00'); R(g, x - 4 - fl * 0.6, y + 13, fl * 0.6, 4, '#fff59d'); }
  poly(g, '#b71c1c', [x + 2, y + 8, x + 14, y + 8, x - 2, y - 1]);
  poly(g, '#b71c1c', [x + 2, y + 22, x + 14, y + 22, x - 2, y + 31]);
  R(g, x - 5, y + 10, 6, 10, '#555b66');
  R(g, x, y + 8, 54, 14, '#e8ecf2'); R(g, x, y + 18, 54, 4, '#a9b3c4'); R(g, x, y + 8, 54, 1, '#ffffff');
  poly(g, '#e53935', [x + 54, y + 8, x + 74, y + 15, x + 54, y + 22]);
  for (let i = 0; i < 4; i++) R(g, x + 24 + i * 6, y + 11, 3, 3, '#4fc3f7');
  R(g, x + 8, y + 12, 10, 2, '#1e88e5');
  if (o.pod1 !== false) { R(g, x + 30, y + 3, 13, 5, '#cfd8dc'); R(g, x + 31, y + 4, 3, 2, '#4fc3f7'); }
  if (o.pod2 !== false) { R(g, x + 30, y + 22, 13, 5, '#cfd8dc'); R(g, x + 31, y + 23, 3, 2, '#4fc3f7'); }
  if (o.hole) { R(g, x + 30, y + 7, 12, 6, '#1a1a1a'); R(g, x + 32, y + 8, 3, 2, '#ff6f00'); }
}
function drawPod(g, x, y, t, flame = true) {
  x = Math.round(x); y = Math.round(y);
  if (flame) R(g, x - 5 - Math.sin(t * 50) * 2, y + 1, 5, 3, '#ff9800');
  R(g, x, y, 12, 5, '#cfd8dc'); R(g, x + 8, y + 1, 3, 2, '#4fc3f7'); R(g, x, y + 4, 12, 1, '#90a4ae'); R(g, x + 12, y + 1, 2, 3, '#e53935');
}
function drawRocketV(g, x, y) { // vertical launch rocket, ~16x64, (x,y)=top center
  x = Math.round(x); y = Math.round(y);
  poly(g, '#e53935', [x, y, x + 8, y + 14, x - 8, y + 14]);
  R(g, x - 8, y + 14, 16, 44, '#e8ecf2'); R(g, x + 3, y + 14, 5, 44, '#b0bccb');
  R(g, x - 3, y + 22, 6, 6, '#4fc3f7'); R(g, x - 8, y + 38, 16, 3, '#1e88e5');
  R(g, x - 14, y + 40, 6, 20, '#cfd8dc'); R(g, x + 8, y + 40, 6, 20, '#cfd8dc');
  poly(g, '#b71c1c', [x - 14, y + 40, x - 14, y + 34, x - 8, y + 40]); poly(g, '#b71c1c', [x + 14, y + 40, x + 14, y + 34, x + 8, y + 40]);
  poly(g, '#b71c1c', [x - 8, y + 50, x - 16, y + 62, x - 8, y + 58]); poly(g, '#b71c1c', [x + 8, y + 50, x + 16, y + 62, x + 8, y + 58]);
  R(g, x - 6, y + 58, 12, 4, '#555b66');
}

// ---- cutscene backdrops (drawn into the pixel buffer) ----
const Cut = {
  draw(name, t, p) {
    const g = b; const f = Cut[name]; R(g, 0, 0, W, H, '#000'); if (f) f(g, t, p || {});
  },
  space(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 30);
    const day = p.day || 1; drawSaturn(g, 262, 52, 5 + day * 2.6, false);
    drawShip(g, 110 + Math.sin(t * 0.8) * 4, 92 + Math.sin(t * 1.3) * 3, t, p);
  },
  news(g, t, p) {
    R(g, 0, 0, W, H, '#14204a');
    for (let x = 0; x < W; x += 24) R(g, x, 0, 10, 160, '#182657');
    R(g, 176, 14, 128, 74, '#0a0f24'); R(g, 178, 16, 124, 70, '#05060f');
    g.save(); g.beginPath(); g.rect(178, 16, 124, 70); g.clip(); drawStars(g, t * 10); drawSaturn(g, 250, 50, 13, !!p.glitch); g.restore();
    R(g, 0, 128, W, 52, '#0c1330');
    const bobA = p.talker === 'anchor' ? Math.round(Math.sin(t * 14)) : 0, bobC = p.talker === 'callum' ? Math.round(Math.sin(t * 14)) : 0;
    blit(g, SPR.anchor.down[0], 40, 82 + bobA, false, 2);
    R(g, 10, 112, 120, 30, '#2b2f55'); R(g, 10, 112, 120, 3, '#5a62a8'); R(g, 50, 120, 40, 10, '#1e88e5');
    blit(g, SPR.callum.down[0], 222, 84 + bobC, false, 2);
    R(g, 216, 114, 44, 40, '#3b4170'); R(g, 216, 114, 44, 3, '#6a74c0'); R(g, 228, 124, 20, 12, '#e8ecf2'); R(g, 232, 128, 12, 4, '#1e88e5');
    R(g, 237, 106, 2, 10, '#222'); R(g, 236, 104, 4, 3, '#444');
    R(g, 0, 160, W, 20, '#b71c1c'); R(g, 0, 160, 64, 20, '#ffffff');
  },
  launch(g, t, p) {
    const h = p.h || 0, k = clamp(h / 400, 0, 1);
    const sky = (a, c) => { const A = parseInt(a.slice(1), 16), C = parseInt(c.slice(1), 16); const m = (s) => Math.round(lerp((A >> s) & 255, (C >> s) & 255, k)); return `rgb(${m(16)},${m(8)},${m(0)})`; };
    R(g, 0, 0, W, 60, sky('#3d8fd6', '#02030a')); R(g, 0, 60, W, 60, sky('#6bb6ea', '#05060f')); R(g, 0, 120, W, 60, sky('#a6d6f5', '#0a0c18'));
    if (k > 0.3) { g.globalAlpha = (k - 0.3) / 0.7; drawStars(g, 0); g.globalAlpha = 1; }
    const gy = 150 + h;
    if (gy < H + 40) {
      R(g, 0, gy, W, 60, '#4c7a3a'); R(g, 0, gy, W, 3, '#6aa04f'); R(g, 120, gy - 6, 80, 8, '#7d8590');
      for (let i = 0; i < 9; i++) R(g, 176, gy - 90 + i * 10, 14, 2, '#c62828'); R(g, 176, gy - 92, 2, 92, '#c62828'); R(g, 188, gy - 92, 2, 92, '#c62828');
      R(g, 166, gy - 70, 12, 2, '#c62828');
    }
    const ry = 80 + (p.ry || 0);
    drawRocketV(g, 160 + (p.shake ? rnd(-1, 1) : 0), ry);
    if (p.fire) {
      const L = 10 + Math.random() * 8; R(g, 152, ry + 62, 16, L, '#ff8f00'); R(g, 156, ry + 62, 8, L * 0.7, '#fff59d');
      if (Math.random() < 0.8) Parts.add(160 + rnd(-8, 8), ry + 70, 1, ['#eeeeee', '#cccccc', '#bbbbbb'], 25, 1.4, 2);
    }
  },
  crash(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 4); drawSaturn(g, 280, 40, 22);
    g.save(); g.translate(60, 70); g.scale(2, 2); drawShip(g, 0, 0, t, { pod1: false, hole: p.hole }); g.restore();
    if (p.podVisible) drawPod(g, p.podx, p.pody, t, true);
  },
  good(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 2); drawSaturn(g, 205, 80, 42);
    g.fillStyle = '#9e8f7a'; g.beginPath(); g.arc(60, 205, 80, 0, TAU); g.fill();
    R(g, 58, 112, 1, 18, '#ddd'); R(g, 59, 112, 12, 8, '#1e88e5'); R(g, 61, 114, 8, 4, '#fff');
    blit(g, SPR.callum.side[0], 36, 112, true);
    drawShip(g, 110 + t * 4, 26, t, { pod1: false });
  },
  funeral(g, t, p) {
    R(g, 0, 0, W, 50, '#f6a25e'); R(g, 0, 50, W, 30, '#f0c27a'); R(g, 0, 80, W, 40, '#ffd9a0');
    g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(160, 98, 18, 0, TAU); g.fill();
    R(g, 0, 112, W, 68, '#3f7a3a'); R(g, 0, 112, W, 4, '#5a9a4a');
    const graves = p.graves || [];
    graves.forEach((nm, i) => { const x = 28 + i * 58, y = 120; R(g, x, y + 4, 30, 26, '#8d9aa8'); g.fillStyle = '#8d9aa8'; g.beginPath(); g.arc(x + 15, y + 5, 15, Math.PI, TAU); g.fill(); R(g, x + 4, y + 28, 22, 4, '#2f5a2a'); R(g, x + 3, y + 30, 3, 2, '#e53935'); R(g, x + 24, y + 30, 3, 2, '#fdd835'); });
    blit(g, SPR.callum.up[0], 150, 150);
  },
  podhome(g, t, p) {
    R(g, 0, 0, W, H, '#05060f'); drawStars(g, -t * 25); drawEarth(g, 50, 90, 26);
    drawSaturn(g, 300, 30, 9); drawShip(g, 230 + t * 3, 40, t, { pod1: false, pod2: false, hole: true, noFlame: true });
    drawPod(g, 200 - t * 18, 100, t, true);
  },
  bad(g, t, p) {
    R(g, 0, 0, W, H, '#1a0508'); drawStars(g, t * 3, '#ff6b6b'); drawSaturn(g, 160, 80, 38, true);
    for (let i = 0; i < 12; i++) { const a = t * 0.6 + i * TAU / 12; blit(g, SPR.key, 160 + Math.cos(a) * 110 - 8, 80 + Math.sin(a) * 34 - 8); }
    blit(g, SPR.keyahmed.down[0], 136, 120, false, 3); blit(g, SPR.crown, 152, 112, false, 3);
  },
  podcrash(g, t, p) { R(g, 0, 0, W, H, '#05060f'); drawStars(g, t * 50); drawPod(g, 150, 88, t, true); },
  black() {}
};
