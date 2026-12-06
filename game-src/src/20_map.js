// ================= SHIPS: maps, furniture, collision, world drawing =================
const TS = 16; let MW = 40, MH = 22;
// The current map lives in these shared objects; loadMap() refills them in place.
const ROOMS = {}, DOORS = [], GRID = [], FURN = [], SPOTS = {}, MAPDEF = {};
let MAP = null;
const Ship = { pod1: true, pod2: true, damaged: false, dark: false, red: false, frost: false, blocked: new Set(), dirty: true };

function F(id, kind, tx, ty, tw, th, opt = {}) {
  const f = Object.assign({ id, kind, x: tx * TS, y: ty * TS, w: tw * TS, h: th * TS, solid: opt.solid !== false, on: true }, opt);
  FURN.push(f);
  if (opt.label) SPOTS[id] = { id, x: f.x + f.w / 2, y: opt.spotY != null ? opt.spotY : f.y + f.h + 6, label: opt.label, f };
  return f;
}
function defMap(id, d) { MAPDEF[id] = Object.assign({ id, windowRooms: [], sideWindow: null, pods: false }, d); }
function loadMap(id) {
  const d = MAPDEF[id]; MAP = d;
  for (const k in ROOMS) delete ROOMS[k]; Object.assign(ROOMS, d.rooms);
  DOORS.length = 0; for (const x of d.doors) DOORS.push(x);
  MW = d.w || 40; MH = d.h || 22; if (MAPC.width !== MW * TS || MAPC.height !== MH * TS) { MAPC.width = MW * TS; MAPC.height = MH * TS; }
  GRID.length = 0; for (let y = 0; y < MH; y++) GRID.push(new Array(MW).fill(null));
  for (const k in ROOMS) { const [x1, y1, x2, y2] = ROOMS[k]; for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) GRID[y][x] = k; }
  for (const [x, y, r] of DOORS) GRID[y][x] = r;
  FURN.length = 0; for (const k in SPOTS) delete SPOTS[k];
  d.furn();
  Ship.blocked.clear(); Ship.dirty = true;
}
function useMap(id) { if (!MAP || MAP.id !== id) loadMap(id); }

// ---- MASA-1: the 2017 ship (and, in 2019, the wreck) ----
defMap('masa1', {
  rooms: {
    engine: [1, 1, 8, 20, 'ENGINE ROOM', '#3a3b46'], quarters: [10, 1, 18, 7, 'CREW QUARTERS', '#2e4a7a'], lab: [20, 1, 28, 7, 'LAB', '#c9d3d8'],
    podbay: [30, 1, 38, 7, 'POD BAY', '#4a4f57'], corridor: [10, 9, 29, 12, 'CORRIDOR', '#555b66'], mess: [10, 14, 18, 20, 'MESS HALL', '#7a4e32'],
    fuel: [20, 14, 28, 20, 'FUEL STORAGE', '#3f5245'], bridge: [31, 9, 38, 20, 'BRIDGE', '#1e2a4a']
  },
  doors: [[9, 10, 'corridor'], [9, 11, 'corridor'], [14, 8, 'corridor'], [15, 8, 'corridor'], [24, 8, 'corridor'], [25, 8, 'corridor'], [14, 13, 'corridor'], [15, 13, 'corridor'],
    [24, 13, 'corridor'], [25, 13, 'corridor'], [30, 10, 'corridor'], [30, 11, 'corridor'], [34, 8, 'bridge'], [35, 8, 'bridge']],
  windowRooms: ['quarters', 'lab', 'podbay'], sideWindow: { x: 39, y0: 10, y1: 19 }, pods: true,
  furn() {
    // engine room
    F('reactor1', 'reactor', 2, 2, 2, 3, { label: 'Reactor' }); F('reactor2', 'reactor', 5, 2, 2, 3, { label: 'Reactor' });
    F('engine_wires', 'panel', 7, 7, 2, 1, { label: 'Wiring panel' });
    F('heat_vent', 'vent', 2, 10, 2, 2, { solid: false, label: 'Heat vent', spotY: 11 * TS });
    F('gen1', 'gen', 2, 16, 2, 2, { label: 'Generator 1' }); F('gen2', 'gen', 5, 16, 2, 2, { label: 'Generator 2' });
    F('crate', 'crate', 7, 19, 2, 2);
    // quarters
    F('bed_boyd', 'bed', 10, 1, 2, 1, { label: "Boyd's bunk", color: '#1e88e5' }); F('bed_chris', 'bed', 13, 1, 2, 1, { label: "Christopher's bunk", color: '#fbc02d' });
    F('bunk', 'bed', 16, 1, 2, 1, { label: 'Your bunk', color: '#c62828' }); F('bed_anthony', 'bed', 10, 6, 2, 1, { label: "Anthony's bunk", color: '#ef6c00' });
    F('bed_ahmed', 'bed', 17, 6, 2, 1, { label: "Ahmed's bunk", color: '#2e7d32' }); F('locker', 'locker', 18, 1, 1, 2);
    // lab
    F('lab_plants', 'plants', 20, 1, 3, 1, { label: 'Plant beds' }); F('lab_samples', 'console', 26, 1, 2, 1, { label: 'Sample scanner' });
    F('labtable', 'labtable', 23, 4, 2, 1, { label: 'Lab bench' }); F('lab_o2', 'o2', 28, 4, 1, 2, { label: 'Oxygen tank', spotY: 5 * TS + 8 });
    // pod bay
    F('pod1', 'pod', 31, 1, 2, 3, { label: 'Escape pod 1', dyn: true }); F('pod2', 'pod', 36, 1, 2, 3, { label: 'Escape pod 2', dyn: true });
    F('podwin', 'none', 33, 1, 3, 1, { solid: false, label: 'Window', spotY: 1 * TS + 10 });
    // mess hall
    F('kitchen', 'counter', 10, 14, 3, 1, { label: 'Kitchen' }); F('fridge', 'fridge', 18, 14, 1, 2, { label: 'Fridge', spotY: 16 * TS + 6 });
    F('chess', 'chesstable', 12, 17, 2, 1, { label: 'Chess table' }); F('table', 'table', 16, 17, 2, 1);
    // fuel storage
    F('fuel_pump', 'console', 20, 14, 2, 1, { label: 'Fuel pump' }); F('fuel_gauge', 'console', 27, 14, 2, 1, { label: 'Fuel gauge' });
    F('tank1', 'tank', 20, 17, 2, 3); F('tank2', 'tank', 23, 17, 2, 3); F('tank3', 'tank', 26, 17, 2, 3);
    // bridge
    F('nav', 'console', 37, 10, 2, 1, { label: 'Navigation' }); F('comms', 'console', 37, 18, 2, 1, { label: 'Comms' });
    F('chair', 'chair', 35, 14, 1, 1, { label: "Captain's chair" }); F('systems', 'console', 31, 19, 2, 1, { label: 'Ship systems' });
  },
  damageArt(g) {
    R(g, 31 * TS, 0, 2 * TS, 14, '#05060f'); R(g, 31 * TS + 6, 3, 1, 1, '#fff'); R(g, 31 * TS + 20, 8, 1, 1, '#fff');
    R(g, 31 * TS - 2, 12, 36, 3, '#ff6f00');
    for (let i = 0; i < 14; i++) R(g, 30 * TS + hash(i, 1) * 120, TS + hash(i, 2) * 90, 3 + hash(i, 3) * 5, 2 + hash(i, 4) * 3, pick(['#6b7280', '#3d4466', '#cfd8dc', '#111']));
    for (let i = 0; i < 8; i++) R(g, 10 * TS + hash(i, 5) * 300, 9 * TS + hash(i, 6) * 60, 4, 2, '#2a2a2a');
  }
});

// ---- static map art (cached) ----
const MAPC = document.createElement('canvas'); MAPC.width = MW * TS; MAPC.height = MH * TS;
function hash(x, y) { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }
function drawFloor(g, x, y, room) {
  const px = x * TS, py = y * TS, base = ROOMS[room][5];
  if (MAP.floor && MAP.floor(g, x, y, room, px, py, base) !== false) return;
  R(g, px, py, TS, TS, base);
  if (room === 'lab') { R(g, px, py, TS, 1, '#aab6bc'); R(g, px, py, 1, TS, '#aab6bc'); R(g, px + 8, py, 1, TS, '#b8c3c8'); R(g, px, py + 8, TS, 1, '#b8c3c8'); }
  else if (room === 'mess') { for (let i = 0; i < 4; i++) R(g, px, py + i * 4, TS, 1, '#6a4228'); R(g, px + (hash(x, y) > 0.5 ? 5 : 11), py, 1, TS, '#6a4228'); }
  else if (room === 'quarters') { R(g, px + 3, py + 3, 1, 1, '#35548a'); R(g, px + 11, py + 9, 1, 1, '#35548a'); R(g, px, py, TS, 1, '#29436e'); }
  else if (room === 'bridge') { R(g, px, py, TS, 1, '#263559'); R(g, px, py, 1, TS, '#263559'); R(g, px + 7, py + 7, 2, 2, '#2c3d66'); }
  else { R(g, px, py, TS, 1, 'rgba(0,0,0,0.25)'); R(g, px, py, 1, TS, 'rgba(0,0,0,0.25)'); R(g, px + 2, py + 2, 1, 1, 'rgba(255,255,255,0.12)'); R(g, px + 13, py + 13, 1, 1, 'rgba(255,255,255,0.12)'); }
  if (room === 'corridor' && (y === 10 || y === 11)) R(g, px, py + (y === 10 ? 15 : 0), TS, 1, '#e0b030');
}
function isFloor(x, y) { return y >= 0 && y < MH && x >= 0 && x < MW && !!GRID[y][x]; }
function drawWall(g, x, y) {
  const px = x * TS, py = y * TS;
  if (MAP.wall) { MAP.wall(g, x, y, px, py); return; }
  if (isFloor(x, y + 1)) {
    R(g, px, py, TS, TS, '#3d4466'); R(g, px, py, TS, 4, '#262a42'); R(g, px, py + 10, TS, 1, '#4b537a'); R(g, px, py + 14, TS, 2, '#22263a');
    const room = GRID[y + 1][x];
    if (y === 0 && MAP.windowRooms.includes(room) && (x % 4 === 1 || x % 4 === 2)) {
      R(g, px + 2, py + 4, 12, 7, '#05060f'); R(g, px + 2 + Math.floor(hash(x, 1) * 10), py + 5 + Math.floor(hash(x, 2) * 5), 1, 1, '#fff');
      R(g, px + 2 + Math.floor(hash(x, 3) * 10), py + 5 + Math.floor(hash(x, 4) * 5), 1, 1, '#9fb4ff'); R(g, px + 1, py + 3, 14, 1, '#7f93ff');
    }
  } else {
    R(g, px, py, TS, TS, '#1b1d2d');
    if (isFloor(x - 1, y)) R(g, px, py, 2, TS, '#2e3350');
    if (isFloor(x + 1, y)) R(g, px + 14, py, 2, TS, '#2e3350');
    if (isFloor(x, y - 1)) R(g, px, py, TS, 2, '#2e3350');
  }
}
function drawFurn(g, f) {
  const { x, y, w, h } = f;
  switch (f.kind) {
    case 'reactor': R(g, x + 2, y + 4, 28, 44, '#4a505c'); R(g, x + 4, y + 2, 24, 42, '#8a93a6'); R(g, x + 6, y + 2, 3, 42, '#b0b8c8'); R(g, x + 4, y, 24, 4, '#6b7280');
      R(g, x + 10, y + 10, 12, 24, '#0a3a44'); R(g, x + 11, y + 12, 10, 20, '#00e5ff'); R(g, x + 14, y + 14, 4, 16, '#b2ffff'); for (let i = 0; i < 4; i++) R(g, x + i * 8, y + 40, 4, 8, i % 2 ? '#fdd835' : '#222'); break;
    case 'panel': R(g, x + 2, y, w - 4, 13, '#2b2f3a'); R(g, x + 2, y, w - 4, 2, '#4a5060');
      ['#e53935', '#1e88e5', '#fdd835', '#43a047'].forEach((c, i) => { R(g, x + 6 + i * 6, y + 4, 2, 7, c); }); R(g, x + 26, y + 3, 2, 2, '#ff5252'); break;
    case 'vent': R(g, x + 2, y + 2, 28, 28, '#24272f'); for (let i = 0; i < 7; i++) R(g, x + 4, y + 4 + i * 4, 24, 2, '#3c414e'); break;
    case 'gen': R(g, x + 1, y + 2, 30, 28, '#3e4a35'); R(g, x + 1, y + 2, 30, 3, '#5d6d4f'); R(g, x + 5, y + 9, 12, 12, '#1d2419'); R(g, x + 9, y + 12, 4, 6, '#8bc34a'); R(g, x + 22, y + 8, 4, 4, '#43a047'); R(g, x + 22, y + 15, 4, 4, '#fdd835'); break;
    case 'crate': R(g, x + 2, y + 2, 28, 26, '#8d6e4a'); R(g, x + 2, y + 2, 28, 2, '#a98a63'); R(g, x + 15, y + 2, 2, 26, '#6d5236'); R(g, x + 2, y + 14, 28, 2, '#6d5236'); break;
    case 'bed': R(g, x, y + 1, 32, 14, '#5d4037'); R(g, x + 2, y + 3, 28, 10, '#eceff1'); R(g, x + 3, y + 4, 7, 8, '#ffffff'); R(g, x + 12, y + 3, 18, 10, f.color || '#3949ab'); R(g, x + 12, y + 3, 18, 1, 'rgba(255,255,255,0.3)'); break;
    case 'locker': R(g, x + 1, y, 14, 30, '#78909c'); R(g, x + 1, y, 14, 2, '#90a4ae'); R(g, x + 7, y + 2, 1, 28, '#546e7a'); R(g, x + 4, y + 12, 2, 3, '#cfd8dc'); R(g, x + 10, y + 12, 2, 3, '#cfd8dc'); break;
    case 'plants': R(g, x, y + 4, w, 12, '#5d4037'); R(g, x, y + 4, w, 2, '#795548');
      for (let i = 0; i < 8; i++) { R(g, x + 3 + i * 6, y + 2, 3, 5, '#43a047'); R(g, x + 2 + i * 6, y, 2, 3, '#66bb6a'); if (i % 3 === 0) R(g, x + 4 + i * 6, y, 2, 2, '#f06292'); } break;
    case 'console': R(g, x + 2, y + 6, w - 4, 10, '#37474f'); R(g, x + 2, y + 6, w - 4, 2, '#546e7a'); R(g, x + 5, y, w - 10, 8, '#0d1b2a');
      R(g, x + 7, y + 2, w - 16, 1, '#4fc3f7'); R(g, x + 7, y + 4, (w - 16) * 0.6, 1, '#4fc3f7'); R(g, x + 6, y + 10, 3, 2, '#e53935'); R(g, x + 11, y + 10, 3, 2, '#43a047'); R(g, x + 16, y + 10, 3, 2, '#fdd835'); break;
    case 'labtable': R(g, x, y + 2, 32, 11, '#eceff1'); R(g, x, y + 2, 32, 2, '#ffffff'); R(g, x + 2, y + 13, 2, 3, '#90a4ae'); R(g, x + 28, y + 13, 2, 3, '#90a4ae');
      R(g, x + 6, y - 2, 3, 6, '#80deea'); R(g, x + 12, y - 1, 3, 5, '#ce93d8'); R(g, x + 20, y - 3, 4, 7, '#a5d6a7'); break;
    case 'o2': R(g, x + 3, y, 10, 30, '#1565c0'); R(g, x + 4, y, 2, 30, '#42a5f5'); R(g, x + 5, y - 2, 6, 3, '#90a4ae'); R(g, x + 5, y + 12, 6, 5, '#fff'); R(g, x + 6, y + 13, 1, 3, '#1565c0'); R(g, x + 9, y + 13, 1, 3, '#1565c0'); break;
    case 'pod': for (let i = 0; i < 8; i++) R(g, x + i * 4, y + 46, 2, 4, '#fdd835'); R(g, x - 2, y - 2, w + 4, 2, '#fdd835'); break;
    case 'counter': R(g, x, y + 2, w, 13, '#8d6e63'); R(g, x, y + 2, w, 3, '#bcaaa4'); R(g, x + 4, y + 3, 6, 2, '#212121'); R(g, x + 12, y + 3, 6, 2, '#212121'); R(g, x + 30, y + 3, 10, 2, '#90caf9'); break;
    case 'fridge': R(g, x + 1, y, 14, 30, '#eceff1'); R(g, x + 1, y + 11, 14, 1, '#b0bec5'); R(g, x + 12, y + 4, 1, 5, '#90a4ae'); R(g, x + 12, y + 15, 1, 8, '#90a4ae'); break;
    case 'chesstable': R(g, x + 2, y + 2, 28, 12, '#5d4037'); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) R(g, x + 8 + i * 2, y + 4 + j * 2, 2, 2, (i + j) % 2 ? '#3e2723' : '#d7ccc8');
      R(g, x - 2, y + 4, 4, 6, '#795548'); R(g, x + 30, y + 4, 4, 6, '#795548'); break;
    case 'table': R(g, x + 2, y + 2, 28, 12, '#6d4c41'); R(g, x + 6, y + 5, 6, 4, '#eceff1'); R(g, x + 20, y + 5, 6, 4, '#eceff1'); R(g, x + 8, y + 6, 2, 2, '#ffb74d'); break;
    case 'tank': R(g, x + 3, y + 2, 26, 44, '#2e7d32'); R(g, x + 6, y + 2, 4, 44, '#4caf50'); R(g, x + 3, y, 26, 3, '#90a4ae'); R(g, x + 3, y + 18, 26, 4, '#fdd835'); R(g, x + 3, y + 20, 26, 1, '#222'); break;
    case 'chair': R(g, x + 3, y + 1, 10, 13, '#b71c1c'); R(g, x + 3, y + 1, 10, 3, '#e53935'); R(g, x + 1, y + 6, 2, 6, '#333'); R(g, x + 13, y + 6, 2, 6, '#333'); break;
    default: if (typeof FURN_EXTRA !== 'undefined' && FURN_EXTRA[f.kind]) FURN_EXTRA[f.kind](g, f);
  }
}
function drawMap() {
  const g = MAPC.getContext('2d'); g.clearRect(0, 0, MAPC.width, MAPC.height);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (GRID[y][x]) drawFloor(g, x, y, GRID[y][x]); else drawWall(g, x, y); }
  for (const [x, y, r] of DOORS) { const px = x * TS, py = y * TS; if (MAP.door) { MAP.door(g, x, y, r, px, py); continue; } R(g, px, py, TS, TS, '#555b66'); R(g, px + 3, py + 3, 10, 10, '#4a4f59'); }
  const sw = MAP.sideWindow;
  if (sw) {
    const n = sw.y1 - sw.y0 + 1;
    R(g, sw.x * TS, sw.y0 * TS, TS, n * TS, '#05060f');
    for (let i = 0; i < 30; i++) R(g, sw.x * TS + 2 + Math.floor(hash(i, 7) * 12), sw.y0 * TS + Math.floor(hash(i, 9) * n * TS), 1, 1, hash(i, 3) > 0.5 ? '#fff' : '#9fb4ff');
    R(g, sw.x * TS, sw.y0 * TS, 1, n * TS, '#7f93ff');
  }
  for (const f of FURN) if (f.kind !== 'none') drawFurn(g, f);
  if (Ship.damaged && MAP.damageArt) MAP.damageArt(g);
  if (MAP.extraArt) MAP.extraArt(g);
  Ship.dirty = false;
}

// ---- collision ----
function solidAt(px, py) {
  const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
  if (!isFloor(tx, ty) || Ship.blocked.has(tx + ',' + ty)) return true;
  for (const f of FURN) {
    if (!f.solid || f.on === false) continue;
    if (f.kind === 'pod' && ((f.id === 'pod1' && !Ship.pod1) || (f.id === 'pod2' && !Ship.pod2))) continue;
    if (px >= f.x && px < f.x + f.w && py >= f.y && py < f.y + f.h) return true;
  }
  return false;
}
function boxFree(x, y, hw = 4, hh = 3) { return !solidAt(x - hw, y - hh) && !solidAt(x + hw, y - hh) && !solidAt(x - hw, y) && !solidAt(x + hw, y); }
function moveActor(a, dx, dy) { if (boxFree(a.x + dx, a.y)) a.x += dx; if (boxFree(a.x, a.y + dy)) a.y += dy; }
function roomAt(px, py) { const tx = Math.floor(px / TS), ty = Math.floor(py / TS); return isFloor(tx, ty) ? GRID[ty][tx] : null; }
function tileC(tx, ty) { return { x: tx * TS + 8, y: ty * TS + 12 }; }

// ---- actors ----
function makeActor(id, who, tx, ty, dir = 'down') { return { id, who, x: tx * TS + 8, y: ty * TS + 12, dir, anim: 0, moving: false, vis: true, dead: false }; }
function drawActor(g, a, ox, oy) {
  if (!a.vis) return; if (a.blink && Math.floor(performance.now() / 80) % 2) return;
  const x = Math.round(a.x - ox), y = Math.round(a.y - oy);
  if (a.img) { blit(g, a.img, x - Math.floor(a.img.width / 2), y - a.img.height); return; }
  const s = SPR[a.who];
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x - 5, y - 1, 10, 2);
  if (a.dead) { g.save(); g.translate(x, y - 4); g.rotate(-Math.PI / 2); g.drawImage(s.side[0], -8, -8); g.restore(); return; }
  const fr = a.moving ? (Math.floor(a.anim * 8) % 2) : 0;
  const d = (a.dir === 'left' || a.dir === 'right') ? 'side' : a.dir;
  const im = s[d][fr]; blit(g, im, x - 8, y - im.height, a.dir === 'right');
  if (a.who === 'keyahmed') blit(g, SPR.crown, x - 3, y - 21);
  if (a.gun) { const gi = a.gunImg || SPR.shotgun; blit(g, gi, a.dir === 'left' ? x - gi.width : x, y - 8, a.dir === 'left'); }
}
function moveTo(a, tx, ty, spd = 52) {
  return { update(dt) {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    if (d < 1.5) { a.x = tx; a.y = ty; a.moving = false; return true; }
    const s = Math.min(d, spd * dt); a.x += dx / d * s; a.y += dy / d * s; a.moving = true; a.anim += dt;
    a.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    return false;
  } };
}
function face(a, dir) { a.dir = dir; }

// ---- world (exploring the ship) ----
const DARK = document.createElement('canvas'); DARK.width = W; DARK.height = H; const dg = DARK.getContext('2d');
const World = {
  player: null, npcs: {}, cam: { x: 0, y: 0 }, room: null, roomT: 0, near: null, t: 0, marker: null,
  reset() { this.npcs = {}; this.near = null; this.room = null; },
  allActors() { return [this.player, ...Object.values(this.npcs)].filter(Boolean); },
  snapCam() { const p = this.player; this.cam.x = clamp(p.x - W / 2, 0, MW * TS - W); this.cam.y = clamp(p.y - 8 - H / 2, 0, MH * TS - H); },
  update(dt, free) {
    this.t += dt; const p = this.player; if (!p) return;
    if (free && !p.hidden) {
      const a = Input.axis(), spd = 62;
      if (Story.zeroG) {
        p.vx = (p.vx || 0) * Math.pow(0.4, dt) + a.x * 160 * dt; p.vy = (p.vy || 0) * Math.pow(0.4, dt) + a.y * 160 * dt;
        const sp = Math.hypot(p.vx, p.vy); if (sp > 85) { p.vx *= 85 / sp; p.vy *= 85 / sp; }
        const ox = p.x, oy = p.y; moveActor(p, p.vx * dt, p.vy * dt); if (Math.abs(p.x - ox) < 0.01) p.vx *= -0.5; if (Math.abs(p.y - oy) < 0.01) p.vy *= -0.5;
        p.moving = sp > 6; p.anim += dt * 0.5; if (a.x || a.y) { if (Math.abs(a.x) > Math.abs(a.y)) p.dir = a.x < 0 ? 'left' : 'right'; else p.dir = a.y < 0 ? 'up' : 'down'; }
      } else if (a.x || a.y) {
        moveActor(p, a.x * spd * dt, a.y * spd * dt); p.moving = true; p.anim += dt;
        if (Math.abs(a.x) > Math.abs(a.y)) p.dir = a.x < 0 ? 'left' : 'right'; else p.dir = a.y < 0 ? 'up' : 'down';
      } else p.moving = false;
      const r = roomAt(p.x, p.y);
      if (r && r !== this.room) { this.room = r; this.roomT = 2.2; Story.enterRoom(r); }
    }
    this.roomT = Math.max(0, this.roomT - dt);
    this.near = free && !p.hidden && !(Combat.active && Combat.cfg.armed) ? this.findNear() : null;
    if (this.near && Input.pressed('a')) { const n = this.near; this.near = null; Story.interact(n); }
    const tx = clamp(p.x - W / 2, 0, MW * TS - W), ty = clamp(p.y - 8 - H / 2, 0, MH * TS - H);
    const k = Math.min(1, dt * 7); this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k;
  },
  findNear() {
    const p = this.player; let best = null, bd = 1e9;
    for (const id in SPOTS) {
      const s = SPOTS[id]; if (s.f.on === false) continue;
      if ((id === 'pod1' && !Ship.pod1) || (id === 'pod2' && !Ship.pod2)) continue;
      const d = dist(p.x, p.y, s.x, s.y); if (d < 15 && d < bd) { bd = d; best = { kind: 'spot', id, x: s.x, y: s.y - 14, label: s.label }; }
    }
    for (const id in this.npcs) {
      const n = this.npcs[id]; if (!n.vis || n.noTalk) continue;
      const d = dist(p.x, p.y, n.x, n.y); if (d < (n.reach || 20) && d < bd) { bd = d; best = { kind: n.dead ? 'body' : 'npc', id, x: n.x, y: n.y - (n.img ? n.img.height + 8 : 22), label: n.dead ? '...' : (n.label || 'Talk') }; }
    }
    return best;
  },
  draw() {
    if (Ship.dirty) drawMap();
    const g = b, cx = Math.round(this.cam.x), cy = Math.round(this.cam.y);
    R(g, 0, 0, W, H, '#0a0b14'); g.drawImage(MAPC, -cx, -cy);
    const sw = MAP.sideWindow;
    if (sw) { g.save(); g.beginPath(); g.rect(sw.x * TS - cx + 1, sw.y0 * TS - cy, TS - 1, (sw.y1 - sw.y0 + 1) * TS); g.clip(); drawSaturn(g, sw.x * TS + 10 - cx, (sw.y0 + sw.y1) / 2 * TS - cy, MAP.planetSize ? MAP.planetSize() : 2 + Story.day * 0.9); g.restore(); }
    for (const id of MAP.pods ? ['pod1', 'pod2'] : []) {
      if (!Ship[id]) continue; const f = FURN.find(q => q.id === id), x = f.x - cx, y = f.y - cy;
      R(g, x + 2, y + 6, 28, 40, '#cfd8dc'); R(g, x + 6, y + 2, 20, 6, '#cfd8dc'); R(g, x + 4, y + 6, 4, 40, '#eceff1'); R(g, x + 10, y + 10, 12, 9, '#4fc3f7');
      R(g, x + 12, y + 11, 3, 2, '#e1f5fe'); R(g, x + 8, y + 24, 16, 18, '#b0bec5'); R(g, x + 14, y + 30, 4, 4, '#e53935'); R(g, x + 2, y + 44, 28, 2, '#90a4ae');
    }
    if (Math.floor(this.t * 2) % 2) for (const f of FURN) if (f.kind === 'console') R(g, f.x + 6 - cx, f.y + 10 - cy, 3, 2, '#ff8a80');
    for (const k of Ship.blocked) { const [tx, ty] = k.split(',').map(Number); g.globalAlpha = 0.5 + Math.sin(this.t * 8) * 0.2; R(g, tx * TS - cx, ty * TS - cy, TS, TS, '#ff1744'); g.globalAlpha = 1; }
    const list = this.allActors().map(a => ({ y: a.dead ? a.y - 8 : a.y, d: () => drawActor(g, a, cx, cy) }));
    Combat.drawables(list, g, cx, cy);
    list.sort((a, c) => a.y - c.y); for (const e of list) e.d();
    Combat.drawTop(g, cx, cy);
    Parts.draw(g, cx, cy);
    if (Ship.frost) { g.fillStyle = 'rgba(120,180,255,0.16)'; g.fillRect(0, 0, W, H); }
    if (Ship.red) { g.fillStyle = `rgba(255,0,20,${0.1 + 0.08 * Math.sin(this.t * 4)})`; g.fillRect(0, 0, W, H); }
    if (Ship.dark) {
      const p = this.player, px = p.x - cx, py = p.y - 8 - cy;
      dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, W, H); dg.fillStyle = `rgba(2,3,10,${Ship.darkA || 0.94})`; dg.fillRect(0, 0, W, H);
      dg.globalCompositeOperation = 'destination-out';
      const hole = (hx, hy, r) => { const gr = dg.createRadialGradient(hx, hy, Math.min(6, r / 3), hx, hy, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = gr; dg.beginPath(); dg.arc(hx, hy, r, 0, TAU); dg.fill(); };
      hole(px, py, (Ship.darkR || 58) + Math.sin(this.t * 9) * 1.5);
      for (const L of (MAP.lights ? MAP.lights() : [])) if (L.x - cx > -L.r && L.x - cx < W + L.r && L.y - cy > -L.r && L.y - cy < H + L.r) hole(L.x - cx, L.y - cy, L.r + Math.sin(this.t * 3 + L.x) * 2);
      dg.globalCompositeOperation = 'source-over';
      g.drawImage(DARK, 0, 0);
    }
    Stealth.afterDark(g, cx, cy);
  }
};

loadMap('masa1');
