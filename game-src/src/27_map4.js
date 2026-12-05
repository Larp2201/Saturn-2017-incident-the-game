// ================= 2023 MAPS: the high street, the MASA Four, and the caves under Mercury =================
Object.assign(FURN_EXTRA, {
  sofa(g, f) { const { x, y, w } = f; R(g, x, y + 2, w, 12, '#6a1b9a'); R(g, x, y, w, 5, '#8e24aa'); R(g, x - 2, y + 2, 4, 12, '#4a148c'); R(g, x + w - 2, y + 2, 4, 12, '#4a148c'); },
  tv(g, f) { const { x, y, w } = f; R(g, x + 2, y + 2, w - 4, 11, '#111'); R(g, x + 4, y + 4, w - 8, 7, '#1e3a5f'); R(g, x + w / 2 - 2, y + 13, 4, 3, '#333'); },
  ctable(g, f) { const { x, y, w } = f; R(g, x + 2, y + 3, w - 4, 10, '#5d4037'); R(g, x + 2, y + 3, w - 4, 2, '#795548'); if (!f.empty) blit(g, SPR.urn, x + 6, y - 3); R(g, x + 16, y + 6, 8, 3, f.lines ? '#cfd8dc' : '#9e9e9e'); },
  tree(g, f) { const { x, y } = f; R(g, x + 12, y + 18, 8, 14, '#5d4037'); g.fillStyle = '#2e7d32'; g.beginPath(); g.arc(x + 16, y + 12, 14, 0, TAU); g.fill(); g.fillStyle = '#43a047'; g.beginPath(); g.arc(x + 12, y + 8, 8, 0, TAU); g.fill(); },
  bench(g, f) { const { x, y, w } = f; R(g, x + 1, y + 4, w - 2, 4, '#8d6e63'); R(g, x + 1, y + 9, w - 2, 3, '#6d4c41'); R(g, x + 3, y + 12, 2, 4, '#333'); R(g, x + w - 5, y + 12, 2, 4, '#333'); },
  fountain(g, f) { const { x, y } = f; g.fillStyle = '#90a4ae'; g.beginPath(); g.ellipse(x + 16, y + 18, 15, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#4fc3f7'; g.beginPath(); g.ellipse(x + 16, y + 18, 12, 8, 0, 0, TAU); g.fill(); R(g, x + 14, y + 4, 4, 12, '#b0bec5'); R(g, x + 15, y + 1, 2, 4, '#e1f5fe'); },
  arcade(g, f) { const { x, y } = f; R(g, x + 1, y, 14, 30, '#1a237e'); R(g, x + 3, y + 3, 10, 9, '#000'); R(g, x + 4, y + 4, 8, 7, hash(x, y) > 0.5 ? '#e040fb' : '#00e5ff'); R(g, x + 3, y + 15, 10, 4, '#283593'); R(g, x + 5, y + 16, 2, 2, '#ff5252'); R(g, x + 9, y + 16, 2, 2, '#ffd54f'); },
  lamp(g, f) { const { x, y } = f; R(g, x + 7, y - 10, 2, 24, '#37474f'); R(g, x + 4, y - 12, 8, 3, '#263238'); R(g, x + 5, y - 9, 6, 2, '#fff59d'); },
  busstop(g, f) { const { x, y, w } = f; R(g, x, y, w, 3, '#1565c0'); R(g, x + 2, y + 3, 2, 12, '#90a4ae'); R(g, x + w - 4, y + 3, 2, 12, '#90a4ae'); R(g, x + 6, y + 6, w - 12, 5, 'rgba(180,220,255,0.4)'); },
  bin(g, f) { const { x, y } = f; R(g, x + 3, y + 3, 10, 12, '#2e7d32'); R(g, x + 2, y + 2, 12, 3, '#1b5e20'); },
  weights(g, f) { const { x, y, w } = f; R(g, x + 2, y + 6, w - 4, 2, '#9e9e9e'); R(g, x + 2, y + 2, 4, 10, '#212121'); R(g, x + w - 6, y + 2, 4, 10, '#212121'); R(g, x + 4, y + 10, w - 8, 4, '#455a64'); },
  treadmill(g, f) { const { x, y, w } = f; R(g, x + 2, y + 6, w - 4, 8, '#212121'); R(g, x + 3, y + 8, w - 6, 4, '#424242'); R(g, x + w - 6, y - 4, 3, 12, '#9e9e9e'); R(g, x + w - 9, y - 5, 8, 3, '#00e5ff'); },
  gate(g, f) { const { x, y, w } = f; R(g, x, y + 2, w, 12, '#0d1b3a'); R(g, x + 2, y + 4, w - 4, 8, '#1e88e5'); txtOn(g, 'MASA', x + w / 2, y + 5, '#fff'); },
  // caves
  rock(g, f) { const { x, y, w, h } = f; g.fillStyle = '#4e423a'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2 + 2, w / 2, h / 2, 0, 0, TAU); g.fill(); g.fillStyle = '#6a5a4e'; g.beginPath(); g.ellipse(x + w / 2 - 3, y + h / 2 - 1, w / 3, h / 3, 0, 0, TAU); g.fill(); },
  crystal(g, f) { const { x, y } = f; const c = f.col || '#ea80fc'; poly(g, c, [x + 8, y - 6, x + 12, y + 8, x + 8, y + 14, x + 4, y + 8]); poly(g, '#ffffff', [x + 8, y - 4, x + 9, y + 6, x + 8, y + 10]); poly(g, c, [x + 13, y + 2, x + 15, y + 10, x + 12, y + 12]); },
  nest(g, f) { const { x, y, w } = f; g.fillStyle = '#3e2a12'; g.beginPath(); g.ellipse(x + w / 2, y + 10, w / 2, 7, 0, 0, TAU); g.fill(); for (let i = 0; i < w / 10; i++) { g.fillStyle = '#ffd54f'; g.beginPath(); g.ellipse(x + 6 + i * 10, y + 7, 4, 5, 0, 0, TAU); g.fill(); R(g, x + 5 + i * 10, y + 5, 2, 2, '#ff5252'); } },
  lava(g, f) { const { x, y, w, h } = f; R(g, x + 2, y + 2, w - 4, h - 4, '#bf360c'); R(g, x + 4, y + 4, w - 8, h - 8, '#ff6d00'); for (let i = 0; i < w / 8; i++) R(g, x + 4 + i * 8, y + 4 + (i % 2) * 6, 3, 2, '#ffd180'); },
  keywall(g, f) { if (f.on === false) return; const { x, y, w, h } = f; R(g, x, y, w, h, '#3e2a12'); for (let i = 0; i < w / 8; i++) for (let j = 0; j < h / 8; j++) blit(g, SPR.key, x + i * 8 - 4, y + j * 8 - 6); },
  stonedoor(g, f) { if (f.on === false) { R(g, f.x, f.y, f.w, 3, '#5d4e44'); return; } const { x, y, w, h } = f; R(g, x, y, w, h, '#5d4e44'); R(g, x + 2, y + 2, w - 4, h - 4, '#6d5d52'); R(g, x + w / 2 - 1, y + 4, 2, h - 8, '#2a1f1a'); R(g, x + 3, y + h / 2 - 3, 4, 6, '#ea80fc'); },
  circle(g, f) { const { x, y, w, h } = f; g.strokeStyle = f.dead ? '#4a3a52' : '#d500f9'; g.lineWidth = 2; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2 - 2, h / 2 - 2, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 3, h / 3, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5, b = -Math.PI / 2 + (i + 1) * TAU * 2 / 5; g.beginPath(); g.moveTo(x + w / 2 + Math.cos(a) * (w / 2 - 3), y + h / 2 + Math.sin(a) * (h / 2 - 3)); g.lineTo(x + w / 2 + Math.cos(b) * (w / 2 - 3), y + h / 2 + Math.sin(b) * (h / 2 - 3)); g.stroke(); } },
  altar(g, f) { const { x, y, w } = f; R(g, x, y + 4, w, 12, '#3a2e44'); R(g, x, y + 4, w, 2, '#5e4a70'); R(g, x + 2, y + 16, 4, 6, '#2a2032'); R(g, x + w - 6, y + 16, 4, 6, '#2a2032');
    if (!f.empty) { g.save(); g.translate(x + w / 2, y + 4); g.rotate(-Math.PI / 2); g.drawImage(SPR.ahmed.side[0], -8, -8); g.restore(); } },
  candles(g, f) { const { x, y } = f; for (const [dx, h] of [[3, 8], [8, 11], [12, 6]]) { R(g, x + dx, y + 14 - h, 2, h, '#eceff1'); R(g, x + dx, y + 12 - h, 2, 2, '#ffab40'); } }
});
function txtOn(g, s, x, y, col) { g.font = `bold 6px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = col; g.fillText(s, x, y); }

const STREET_OUT = ['park', 'road', 'market', 'alley', 'hqgate'];
defMap('street', {
  rooms: {
    flat: [1, 1, 8, 8, "THOMMAS'S FLAT", '#795548'], park: [10, 1, 21, 8, 'PARK', '#43a047'], chips: [23, 1, 29, 8, 'CHIP SHOP', '#cfd8dc'], arcade: [31, 1, 38, 8, 'ARCADE', '#2a1b5e'],
    road: [1, 10, 38, 12, 'HIGH STREET', '#616161'], market: [1, 14, 10, 20, 'MARKET', '#a1887f'], alley: [12, 14, 18, 20, 'BACK ALLEY', '#455a64'], gym: [20, 14, 28, 20, 'GYM', '#b0bec5'], hqgate: [30, 14, 38, 20, 'MASA HQ', '#1e2a4a']
  },
  doors: [[4, 9, 'road'], [5, 9, 'road'], [15, 9, 'road'], [16, 9, 'road'], [26, 9, 'road'], [34, 9, 'road'], [35, 9, 'road'], [5, 13, 'road'], [6, 13, 'road'], [15, 13, 'road'], [24, 13, 'road'], [34, 13, 'road'], [35, 13, 'road']],
  planetSize() { return 0; },
  floor(g, x, y, room, px, py, base) {
    if (room === 'road') {
      if (y === 11) { R(g, px, py, TS, TS, '#424242'); if (x % 3 === 0) R(g, px + 2, py + 7, 10, 2, '#eeeeee'); }
      else { R(g, px, py, TS, TS, '#9e9e9e'); R(g, px, py, TS, 1, '#bdbdbd'); R(g, px, py, 1, TS, '#bdbdbd'); }
      return;
    }
    R(g, px, py, TS, TS, base);
    if (room === 'park') { if (hash(x, y) > 0.6) R(g, px + 3 + hash(y, x) * 8, py + 4, 1, 3, '#2e7d32'); if (hash(x + 3, y) > 0.85) R(g, px + 6, py + 9, 2, 2, '#fff176'); }
    else if (room === 'flat') { for (let i = 0; i < 4; i++) R(g, px, py + i * 4, TS, 1, '#6d4c41'); }
    else if (room === 'chips') { if ((x + y) % 2) R(g, px, py, TS, TS, '#eceff1'); }
    else if (room === 'arcade') { R(g, px + 7, py + 7, 2, 2, hash(x, y) > 0.5 ? '#e040fb' : '#00e5ff'); }
    else { R(g, px, py, TS, 1, 'rgba(0,0,0,0.2)'); R(g, px, py, 1, TS, 'rgba(0,0,0,0.2)'); }
  },
  wall(g, x, y, px, py) {
    const below = y + 1 < MH ? GRID[y + 1][x] : null;
    if (below === 'road' || (below && STREET_OUT.includes(below) && below !== 'park')) { R(g, px, py, TS, TS, '#8d4b3a'); for (let i = 0; i < 4; i++) R(g, px + (i % 2 ? 0 : 8), py + i * 4, 8, 1, '#6d3528'); R(g, px, py + 3, TS, 1, '#6d3528'); if (x % 4 === 1) { R(g, px + 3, py + 4, 10, 8, '#90caf9'); R(g, px + 3, py + 4, 10, 1, '#fff'); } return; }
    if (below === 'park') { R(g, px, py, TS, TS, '#1b5e20'); R(g, px + 2, py + 4, 4, 4, '#2e7d32'); R(g, px + 9, py + 8, 4, 4, '#2e7d32'); return; }
    if (below) { R(g, px, py, TS, TS, { flat: '#a1887f', chips: '#e57373', arcade: '#1a1040', gym: '#78909c' }[below] || '#5d4037'); R(g, px, py + 13, TS, 3, 'rgba(0,0,0,0.3)'); return; }
    R(g, px, py, TS, TS, '#3a3540'); if ((x + y) % 2) R(g, px + 2, py + 2, 12, 12, '#423c49');
  },
  door(g, x, y, r, px, py) { R(g, px, py, TS, TS, '#9e9e9e'); R(g, px, py, 2, TS, '#5d4037'); R(g, px + 14, py, 2, TS, '#5d4037'); },
  furn() {
    F('bed4', 'bed', 6, 1, 2, 1, { label: "Thommas's bed", color: '#ef6c00' }); F('sofa', 'sofa', 1, 3, 3, 1, { label: 'Sofa' }); F('tv', 'tv', 1, 6, 2, 1, { label: 'Telly' });
    F('urn', 'ctable', 4, 4, 2, 1, { label: 'Coffee table' });
    F('tree1', 'tree', 10, 1, 2, 2); F('tree2', 'tree', 20, 1, 2, 2); F('tree3', 'tree', 10, 6, 2, 2); F('fountain', 'fountain', 15, 3, 2, 2, { label: 'Fountain' });
    F('bench1', 'bench', 13, 7, 2, 1, { label: 'Bench', solid: false }); F('bench2', 'bench', 18, 6, 2, 1, { label: 'Bench', solid: false });
    F('chipcounter', 'counter', 23, 1, 5, 1, { label: 'Chip counter' }); F('chipfridge', 'fridge', 29, 1, 1, 2, { label: 'Drinks fridge', spotY: 3 * TS + 6 }); F('chiptable', 'table', 24, 5, 2, 1, { label: 'Table' });
    for (let i = 0; i < 4; i++) F('arcade' + i, 'arcade', 31 + i * 2, 1, 1, 2, { label: 'Arcade machine', spotY: 3 * TS + 6 });
    F('lamp1', 'lamp', 8, 10, 1, 1, { solid: false }); F('lamp2', 'lamp', 22, 10, 1, 1, { solid: false }); F('lamp3', 'lamp', 31, 10, 1, 1, { solid: false });
    F('busstop', 'busstop', 11, 12, 3, 1, { solid: false, label: 'Bus stop' });
    F('stall1', 'stall', 2, 15, 4, 1, { label: 'Fruit stall' }); F('stall2', 'stall', 7, 15, 3, 1, { label: 'Key cutting stall' }); F('mcrate', 'crate', 2, 18, 2, 2);
    F('bin1', 'bin', 12, 14, 1, 1, { label: 'Bins' }); F('bin2', 'bin', 18, 19, 1, 1);
    F('weights1', 'weights', 21, 15, 2, 1, { label: 'Weights' }); F('weights2', 'weights', 25, 15, 2, 1); F('tread1', 'treadmill', 21, 18, 2, 1, { label: 'Treadmill' }); F('tread2', 'treadmill', 25, 18, 2, 1);
    F('hqgate', 'gate', 32, 19, 5, 1, { label: 'MASA HQ entrance', solid: false, spotY: 19 * TS + 10 });
  }
});

// the MASA Four is the same model again, with teal trim
defMap('masa4', Object.assign({}, MAPDEF.masa2, {
  id: 'masa4',
  rooms: Object.fromEntries(Object.entries(MAPDEF.masa2.rooms).map(([k, v]) => [k, v.slice(0, 5).concat([{ quarters: '#1f5a5a', mess: '#6a4a3a', armory: '#2f4a4a', airlock: '#4a5551', bridge: '#14363a', corridor: '#55605e', cargo: '#5a4a46', systems: '#3a4f4a', washroom: '#86a8a8', engine: '#38403e' }[k] || v[5]])])),
  windowRooms: ['quarters', 'mess', 'airlock'],
  planetSize() { return 4 + Story.day * 3; },
  furn() { MAPDEF.masa2.furn(); const c = FURN.find(f => f.id === 'crate_a'); if (c) { c.label = 'Cargo crates'; SPOTS.crate_a = { id: 'crate_a', x: c.x + c.w / 2, y: c.y + c.h + 6, label: 'Cargo crates', f: c }; } }
}));

// the caves under Mercury
defMap('caves', {
  rooms: {
    mouth: [1, 1, 7, 6, 'CAVE MOUTH', '#5d5550'], tun1: [8, 3, 15, 4, 'TUNNEL', '#4a403a'], hatch: [16, 1, 26, 8, 'KEY HATCHERY', '#4a3b2a'], shaft: [20, 9, 21, 12, 'SHAFT', '#3e332c'],
    magma: [8, 13, 26, 20, 'MAGMA CAVERN', '#3a2420'], tun2: [27, 16, 29, 17, 'TUNNEL', '#3b2c24'], ritual: [30, 3, 38, 20, 'RITUAL CHAMBER', '#1f1028']
  },
  doors: [],
  planetSize() { return 0; },
  floor(g, x, y, room, px, py, base) {
    R(g, px, py, TS, TS, base);
    const k = hash(x, y); if (k > 0.55) R(g, px + 2 + k * 8, py + 3 + hash(y, x) * 8, 3, 2, 'rgba(0,0,0,0.25)'); if (k < 0.2) R(g, px + 5, py + 9, 2, 1, 'rgba(255,255,255,0.08)');
    if (room === 'ritual' && (x + y) % 2) R(g, px, py, TS, TS, 'rgba(120,40,160,0.08)');
  },
  wall(g, x, y, px, py) {
    R(g, px, py, TS, TS, '#1e1714'); const k = hash(x * 3, y * 7);
    R(g, px + k * 6, py + 2, 6, 5, '#2c221d'); R(g, px + 4 + k * 4, py + 9, 7, 5, '#251c18');
    if (y + 1 < MH && GRID[y + 1][x]) { R(g, px, py + 12, TS, 4, '#3a2d26'); R(g, px, py + 15, TS, 1, '#120d0b'); }
  },
  lights() {
    const L = [{ x: 4 * TS, y: 2 * TS, r: 70 }];
    for (const f of FURN) { if (f.kind === 'crystal') L.push({ x: f.x + 8, y: f.y + 6, r: 40 }); else if (f.kind === 'lava') L.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, r: 50 }); else if (f.kind === 'nest') L.push({ x: f.x + f.w / 2, y: f.y + 8, r: 28 }); else if (f.kind === 'candles' || (f.kind === 'circle' && !f.dead)) L.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, r: f.kind === 'circle' ? 70 : 26 }); }
    return L;
  },
  furn() {
    F('rock1', 'rock', 2, 4, 2, 1); F('rock2', 'rock', 5, 1, 1, 1); F('crys1', 'crystal', 6, 5, 1, 1, { solid: false });
    F('gate1', 'keywall', 13, 3, 1, 2, { label: 'A wall of Keys' });
    F('nest1', 'nest', 17, 2, 3, 1); F('nest2', 'nest', 22, 2, 3, 1); F('nest3', 'nest', 17, 6, 3, 1); F('nest4', 'nest', 23, 6, 3, 1); F('crys2', 'crystal', 25, 4, 1, 1, { solid: false, col: '#80deea' });
    F('gate2', 'keywall', 20, 10, 2, 1, { label: 'A wall of Keys' });
    F('lava1', 'lava', 11, 15, 3, 2); F('lava2', 'lava', 18, 17, 4, 2); F('lava3', 'lava', 23, 14, 2, 2); F('rock3', 'rock', 9, 19, 2, 1); F('rock4', 'rock', 15, 13, 1, 1);
    F('crys3', 'crystal', 8, 13, 1, 1, { solid: false }); F('crys4', 'crystal', 16, 19, 1, 1, { solid: false, col: '#80deea' }); F('crys5', 'crystal', 26, 19, 1, 1, { solid: false });
    const g3 = F('gate3', 'stonedoor', 28, 16, 1, 2, { label: 'Stone door' }); SPOTS.gate3 = { id: 'gate3', x: 27 * TS + 8, y: 17 * TS + 10, label: 'Stone door', f: g3 };
    F('circle', 'circle', 32, 9, 5, 5, { solid: false }); F('altar', 'altar', 33, 4, 3, 1, { label: 'Altar' });
    F('cand1', 'candles', 31, 4, 1, 1, { solid: false }); F('cand2', 'candles', 37, 4, 1, 1, { solid: false }); F('cand3', 'candles', 31, 16, 1, 1, { solid: false }); F('cand4', 'candles', 37, 16, 1, 1, { solid: false });
    F('crys6', 'crystal', 30, 19, 1, 1, { solid: false }); F('crys7', 'crystal', 38, 19, 1, 1, { solid: false });
  }
});
