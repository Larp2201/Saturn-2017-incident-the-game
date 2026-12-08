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

// Grand Regent Ahmed: a 40x58 pixel sprite with rounded shapes, soft coloured outlines and animation frames
const RP = { K: '#0e0a0c', h: '#16100f', s: '#8a5536', S: '#6a3c24', D: '#4a2816', l: '#a8704a', L: '#c48c62', y: '#ffd54f', Y: '#fff6c2',
  a: '#39405c', A: '#5a6590', B: '#8592c2', b: '#252a40', n: '#161928', g: '#d9a02c', G: '#ffe08a', d: '#8f6212', e: '#5a3a06',
  w: '#f1f3f6', W: '#c6ccd6', v: '#959dac', V: '#666d7c', r: '#c62828', q: '#6e1010' };
const RP_DARK = { s: 'D', S: 'D', l: 'S', L: 'S', D: 'K', h: 'K', y: 'd', Y: 'd', a: 'n', A: 'b', B: 'a', b: 'n', n: 'K', g: 'd', G: 'g', d: 'e', e: 'K', w: 'W', W: 'v', v: 'V', V: 'K', r: 'q', q: 'K' };
function regentGrid(pose, f) {
  const Wd = 40, Ht = 58, G = Array.from({ length: Ht }, () => Array(Wd).fill(null));
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < Wd && y < Ht) G[y][x] = c; };
  const row = (y, x0, x1, c) => { for (let x = Math.round(x0); x <= Math.round(x1); x++) set(x, y, c); };
  const oval = (cx, cy, rx, ry, c, hi, lo) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const k = ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2; if (k <= 1) set(x, y, hi && x - cx < -rx * 0.3 && y - cy < 0 ? hi : lo && (x - cx > rx * 0.4 || y - cy > ry * 0.5) ? lo : c); } };
  const sit = pose === 'sit', walk = pose === 'walk';
  const br = (pose === 'stand' || sit) && (f === 1 || f === 2) ? -1 : 0;            // breathing
  const bob = walk && (f === 1 || f === 3) ? -1 : 0;
  const oy = (sit ? 9 : 0) + br + bob;                                               // upper body offset
  const ph = f * 1.57 + (walk ? 1 : 0);
  // ---- cape: the old MASA suit, hanging from his shoulders ----
  const cTop = 15 + oy, cBot = sit ? 56 : 55;
  for (let y = cTop; y <= cBot + 1; y++) {
    const k = (y - cTop) / (cBot - cTop), sway = Math.round(Math.sin(ph + y * 0.18) * k * (walk ? 2 : 1.2));
    const x0 = 20 - 9 - k * 9 + sway, x1 = 19 + 9 + k * 9 + sway;
    for (let x = Math.round(x0); x <= Math.round(x1); x++) {
      const hem = cBot + Math.round(Math.sin(x * 0.55 + ph * 1.3));
      if (y > hem) continue;
      const u = (x - x0) / (x1 - x0);
      let c = u < 0.08 ? 'W' : u > 0.9 ? 'V' : u > 0.78 ? 'v' : 'w';
      for (const fu of [0.25, 0.47, 0.66]) if (Math.abs(u - (fu + Math.sin(ph + fu * 9) * 0.03) ) < 0.018 + k * 0.012) c = u > 0.6 ? 'v' : 'W';
      if (y === hem) c = c === 'w' ? 'W' : 'v';
      set(x, y, c);
    }
  }
  { const px = Math.round(20 - 9 - 0.75 * 9) + 3, py = Math.round(cTop + 0.72 * (cBot - cTop)); row(py, px, px + 4, 'r'); row(py + 1, px, px + 4, 'r'); row(py + 2, px, px + 4, 'q'); row(py + 1, px + 1, px + 3, 'w'); }
  // ---- legs ----
  const leg = (x0, top, len, lift) => {
    const bot = top + len - lift;
    for (let y = top; y <= bot; y++) { const t = (y - top) / len, w = t < 0.45 ? 5 : 4, xx = x0 + (t < 0.45 ? 0 : 0.5); row(y, xx, xx + w - 1, 'a'); set(xx, y, 'A'); set(xx + w - 1, y, 'b'); }
    const kn = top + Math.round(len * 0.45) - Math.round(lift / 2); row(kn, x0, x0 + 4, 'G'); row(kn + 1, x0, x0 + 4, 'g'); row(kn + 2, x0 + 1, x0 + 3, 'd');
    const by = bot + 1; row(by, x0, x0 + 4, 'G'); row(by + 1, x0 - 1, x0 + 5, 'g'); row(by + 2, x0 - 1, x0 + 5, 'g'); row(by + 3, x0, x0 + 5, 'd');
  };
  if (sit) {
    for (let y = 42; y <= 45; y++) { row(y, 12, 27, 'a'); set(12, y, 'A'); set(27, y, 'b'); } row(42, 13, 26, 'A');
    for (const kx of [13, 22]) { oval(kx + 2.5, 46, 2.6, 1.6, 'g', 'G', 'd'); }
    leg(14, 48, 5, 0); leg(22, 48, 5, 0);
  } else {
    const liftL = walk && f === 0 ? 3 : 0, liftR = walk && f === 2 ? 3 : 0;
    leg(14, 40 + bob, 13 - bob, liftL); leg(21, 40 + bob, 13 - bob, liftR);
  }
  // ---- hips and belt ----
  for (let y = 36 + oy; y <= 40 + oy; y++) { const w = 7 + (y - 36 - oy) * 0.4; row(y, 20 - w, 19 + w, 'b'); set(20 - w, y, 'a'); }
  row(40 + oy, 13, 26, 'g'); row(36 + oy, 19, 20, 'g'); for (let y = 37 + oy; y <= 40 + oy; y++) { set(19, y, 'd'); set(20, y, 'n'); }
  row(33 + oy, 13, 26, 'G'); row(34 + oy, 13, 26, 'g'); row(35 + oy, 13, 26, 'd'); oval(19.5, 34 + oy, 1.6, 1.4, 'G', null, 'd');
  // ---- torso: broad chest tapering to the waist ----
  for (let y = 17 + oy; y <= 32 + oy; y++) {
    const t = (y - 17 - oy) / 15, hw = 10 - t * 3.2, x0 = 20 - hw, x1 = 19 + hw;
    row(y, x0, x1, 'a'); set(x0, y, 'A'); set(x0 + 1, y, 'A'); set(x1, y, 'b'); set(x1 - 1, y, t > 0.3 ? 'b' : 'a');
    if (t < 0.4) { set(x0 + 2, y, 'B'); if (t < 0.2) set(x0 + 3, y, 'B'); }
  }
  for (let y = 21 + oy; y <= 25 + oy; y++) set(19.5 + (y % 2 ? 0 : 0), y, 'b');
  row(27 + oy, 17, 22, 'b'); row(30 + oy, 17, 22, 'b'); set(19, 28 + oy, 'b'); set(20, 31 + oy, 'b');
  for (let i = 0; i <= 6; i++) { set(13 + i, 18 + oy + i, 'g'); set(26 - i, 18 + oy + i, 'g'); }                  // gold chevron
  oval(19.5, 27 + oy, 1.6, 1.4, 'G', null, 'd'); set(19, 27 + oy, 'a'); set(20, 27 + oy, 'a'); row(29 + oy, 19, 20, 'G'); set(21, 30 + oy, 'G'); // key sigil
  // the suit's sleeves, knotted across his chest
  row(15 + oy, 12, 27, 'w'); row(16 + oy, 11, 28, 'W');
  for (let i = 0; i < 6; i++) { set(13 + i, 17 + oy + i, 'w'); set(14 + i, 17 + oy + i, 'W'); set(26 - i, 17 + oy + i, 'w'); set(25 - i, 17 + oy + i, 'v'); }
  oval(19.5, 23 + oy, 2.2, 1.3, 'w', null, 'W'); set(18, 25 + oy, 'w'); set(21, 25 + oy, 'W'); set(17, 26 + oy, 'W'); set(22, 26 + oy, 'v');
  // shoulder plates
  oval(9.5, 18 + oy, 3.4, 2.4, 'g', 'G', 'd'); oval(29.5, 18 + oy, 3.4, 2.4, 'g', 'G', 'd');
  // ---- arms ----
  const swing = walk ? (f === 0 ? 1 : f === 2 ? -1 : 0) : 0;
  const armDown = (x, side, sw) => {
    for (let y = 20 + oy; y <= 28 + oy; y++) { row(y, x, x + 3, 'a'); set(side < 0 ? x : x + 3, y, side < 0 ? 'A' : 'b'); }
    for (let y = 29 + oy; y <= 33 + oy; y++) { const xx = x + (side < 0 ? -1 : 1) * 0 + sw; row(y, xx, xx + 3, 'a'); set(side < 0 ? xx : xx + 3, y, side < 0 ? 'A' : 'b'); }
    row(33 + oy, x + sw, x + 3 + sw, 'G'); row(34 + oy, x + sw, x + 3 + sw, 'g'); row(35 + oy, x + sw, x + 3 + sw, 'd');
    oval(x + 1.5 + sw, 37.5 + oy, 2, 1.8, 's', 'l', 'S');
  };
  const armRest = (x, side) => { // seated: forearm out to the armrest
    for (let y = 20 + oy; y <= 27 + oy; y++) { row(y, x, x + 3, 'a'); set(side < 0 ? x : x + 3, y, side < 0 ? 'A' : 'b'); }
    const hx = side < 0 ? x - 4 : x + 4; for (let y = 28 + oy; y <= 31 + oy; y++) row(y, Math.min(x, hx), Math.max(x, hx) + 3, 'a');
    row(31 + oy, hx, hx + 3, 'g'); oval(hx + 1.5, 33 + oy, 2, 1.6, 's', 'l', 'S');
  };
  if (sit) { armRest(7, -1); armRest(29, 1); }
  else armDown(7, -1, swing);
  if (pose === 'grab') { const sh = f % 2; for (let y = 6; y <= 19 + oy; y++) { row(y, 30 + sh, 33 + sh, 'a'); set(30 + sh, y, 'A'); } row(9, 30 + sh, 33 + sh, 'G'); row(10, 30 + sh, 33 + sh, 'g'); oval(31.5 + sh, 4, 2.5, 2.4, 's', 'l', 'S'); }
  else if (pose === 'punch' && f === 0) { for (let y = 20 + oy; y <= 25 + oy; y++) { row(y, 28, 31, 'a'); set(31, y, 'b'); } oval(27.5, 26 + oy, 2.3, 2, 's', 'l', 'S'); row(24 + oy, 27, 30, 'g'); }
  else if (pose === 'punch') { for (let y = 20 + oy; y <= 23 + oy; y++) { row(y, 30, 35, 'a'); set(y === 20 + oy ? 32 : 40, y, 'A'); } row(20 + oy, 30, 35, 'A'); row(20 + oy, 33, 35, 'G'); for (let y = 21 + oy; y <= 23 + oy; y++) row(y, 33, 35, 'g'); oval(37.5, 21.5 + oy, 1.8, 2.3, 's', 'l', 'S'); }
  else if (!sit) armDown(29, 1, -swing);
  // ---- neck and head ----
  row(13 + oy, 18, 21, 'S'); row(14 + oy, 18, 21, 'S'); set(21, 13 + oy, 'D'); set(21, 14 + oy, 'D');
  const HW = { 3: 4, 4: 6, 5: 8, 6: 8, 7: 8, 8: 8, 9: 8, 10: 8, 11: 6, 12: 4 };
  for (const yy in HW) { const y = +yy + oy, w = HW[yy], x0 = 20 - w / 2, x1 = 19 + w / 2; row(y, x0, x1, 's'); set(x0, y, 'l'); set(x1, y, 'S'); }
  set(17, 9 + oy, 'L'); set(17, 10 + oy, 'l'); set(22, 10 + oy, 'S');
  row(3 + oy, 18, 21, 'h'); row(4 + oy, 17, 22, 'h'); row(5 + oy, 16, 23, 'h'); set(16, 6 + oy, 'h'); set(23, 6 + oy, 'h');
  set(15, 8 + oy, 'l'); set(15, 9 + oy, 's'); set(24, 8 + oy, 'S'); set(24, 9 + oy, 'D');
  row(7 + oy, 17, 18, 'h'); row(7 + oy, 21, 22, 'h'); set(18, 8 + oy, 'h'); set(21, 8 + oy, 'h');   // brows, angled in
  const blink = (pose === 'sit' || pose === 'stand') && f === 3;
  if (blink) { row(8 + oy, 17, 18, 'S'); row(8 + oy, 21, 22, 'S'); } else { set(17, 8 + oy, 'Y'); set(18, 8 + oy, 'y'); set(21, 8 + oy, 'y'); set(22, 8 + oy, 'Y'); set(18, 8 + oy, 'y'); }
  set(20, 9 + oy, 'S'); set(20, 10 + oy, 'D'); set(19, 10 + oy, 'S');
  row(11 + oy, 18, 21, 'D'); set(18, 12 + oy, 'S'); set(21, 12 + oy, 'S');
  // crown
  row(2 + oy, 16, 23, 'G'); row(3 + oy, 16, 23, 'g'); set(16, 3 + oy, 'd'); set(23, 3 + oy, 'd');
  set(16, 1 + oy, 'g'); set(16, 0 + oy, 'g'); set(23, 1 + oy, 'g'); set(23, 0 + oy, 'g'); set(18, 1 + oy, 'g'); set(21, 1 + oy, 'g');
  row(0 + oy, 19, 20, 'G'); row(1 + oy, 19, 20, 'r'); if (oy < 0) row(-1 + oy, 19, 20, 'G');
  // ---- soft coloured outline: each edge is a darker shade of what it touches ----
  const out = [];
  for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) {
    if (G[y][x]) continue;
    let nb = null; for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < Ht && xx >= 0 && xx < Wd && G[yy][xx] && !G[yy][xx].startsWith('_')) { nb = G[yy][xx]; break; } }
    if (nb) out.push([x, y, nb]);
  }
  for (const [x, y, nb] of out) G[y][x] = '_' + (RP_DARK[nb] || 'K');
  return G;
}
function renderRegent(G, mode) {
  const c = document.createElement('canvas'); c.width = 40; c.height = 58; const g = c.getContext('2d');
  for (let y = 0; y < 58; y++) for (let x = 0; x < 40; x++) {
    let k = G[y][x]; if (!k) continue; const edge = k[0] === '_'; if (edge) k = k.slice(1);
    let col = RP[k];
    if (mode === 'shadow') col = (k === 'y' || k === 'Y') && !edge ? '#ffd54f' : edge ? '#c8902e' : '#1a1016';
    else if (mode === 'flash') { const n = parseInt(col.slice(1), 16); const r = Math.min(255, (n >> 16) + 130), gg = Math.min(255, ((n >> 8) & 255) + 130), b = Math.min(255, (n & 255) + 130); col = `rgb(${r},${gg},${b})`; }
    g.fillStyle = col; g.fillRect(x, y, 1, 1);
  }
  return c;
}
SPR.regentPose = {};
for (const [pose, n] of [['stand', 4], ['walk', 4], ['sit', 4], ['grab', 2], ['punch', 2]]) {
  SPR.regentPose[pose] = [];
  for (let f = 0; f < n; f++) { const G = regentGrid(pose, f); SPR.regentPose[pose].push({ base: renderRegent(G), shadow: renderRegent(G, 'shadow'), flash: renderRegent(G, 'flash') }); }
}
SPR.regent.portrait = (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 12; const g = c.getContext('2d'); g.fillStyle = '#2a1a10'; g.fillRect(0, 0, 16, 12); g.drawImage(SPR.regentPose.stand[0].base, 12, 0, 16, 12, 0, 0, 16, 12); return c; })();
// x = centre, y = feet. He is drawn at a whole-number scale so his pixels stay square, and animates with t
function drawRegent(g, x, y, s, t, o = {}) {
  let pose = 'stand', f = Math.floor(t * 1.8) % 4;
  if (o.punch) { pose = 'punch'; f = o.punch < 0.5 ? 0 : 1; }
  else if (o.grab) { pose = 'grab'; f = Math.floor(t * 14) % 2; }
  else if (o.walk) { pose = 'walk'; f = Math.floor(t * 7) % 4; }
  else if (o.sit) { pose = 'sit'; f = Math.floor(t * 1.5) % 4; }
  const fr = SPR.regentPose[pose][f], img = o.shadow ? fr.shadow : o.flash ? fr.flash : fr.base;
  const k = Math.max(1, Math.round(s * 0.75));
  g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (o.flip) g.scale(-1, 1);
  g.drawImage(img, -20 * k, -58 * k, 40 * k, 58 * k); g.restore();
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
      drawKeyThrone(g, 240, 148, 1.55, t);
      if (p.ahmedOn !== false && !p.ax) drawRegent(g, 240, 144, 1.3, t, { sit: true, eyeCol: p.eyes });
      g.restore();
    } else if (!p.door) {
      R(g, 172, 26, 136, 124, '#8a6408'); R(g, 176, 30, 62, 116, '#a07020'); R(g, 242, 30, 62, 116, '#a07020'); R(g, 238, 26, 4, 124, '#4e342e');
      g.drawImage(SPR.key, 216, 70, 48, 48);
      for (let i = 0; i < (p.tries || 0); i++) R(g, 180 + i * 8, 136, 5, 5, '#ff5252');
      if (p.rumble) FX.doShake(1);
    }
    if (p.ax) drawRegent(g, p.ax, p.ay || 156, 1.3, t, { grab: p.grab, punch: p.punch, walk: p.awalk, flip: p.aflip !== false });
    const crew = p.crew || C5CREW;
    crew.forEach((id, i) => {
      const c = (p.pos && p.pos[id]) || {}, x = c.x != null ? c.x : 30 + i * 26, y = c.y != null ? c.y : 158;
      if (c.gone) return;
      const im = SPR[id].side[c.walk ? Math.floor(t * 6 + i) % 2 : 0];
      g.save(); g.translate(Math.round(x), Math.round(y)); if (c.rot) g.rotate(c.rot); if (c.down) g.rotate(-Math.PI / 2); if (!c.left) g.scale(-1, 1);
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
