// ================= 2017 IN 3D: the bigger MASA-1 =================
// 62 x 36 tiles. Vents along the top, rooms either side of a long corridor, maintenance tunnel at the bottom,
// bridge and observation deck at the front (east).
const MASA1X_ROOMS = {
  vents: [2, 1, 31, 1, 'VENTS', '#2a2e36'],
  engine: [2, 3, 11, 13, 'ENGINE ROOM', '#3a3b46'], quarters: [13, 3, 22, 13, 'CREW QUARTERS', '#2e4a7a'], medbay: [24, 3, 31, 13, 'MEDBAY', '#cfd8dc'],
  lab: [33, 3, 42, 13, 'LAB', '#c9d3d8'], podbay: [44, 3, 53, 13, 'POD BAY', '#4a4f57'],
  corridor: [2, 15, 27, 17, 'AFT CORRIDOR', '#555b66'], corridor2: [28, 15, 53, 17, 'FORE CORRIDOR', '#555b66'],
  reactor: [2, 19, 11, 30, 'REACTOR CORE', '#263238'], mess: [13, 19, 22, 27, 'MESS HALL', '#7a4e32'], fuel: [24, 19, 31, 27, 'FUEL STORAGE', '#3f5245'],
  cargo: [33, 19, 42, 30, 'CARGO HOLD', '#4a4038'], hangar: [44, 19, 53, 33, 'HANGAR', '#3c4048'],
  maint: [2, 32, 42, 33, 'MAINTENANCE TUNNEL', '#2a2c30'],
  bridge: [55, 9, 60, 23, 'BRIDGE', '#1e2a4a'], obs: [55, 3, 60, 7, 'OBSERVATION DECK', '#1a2238']
};
const MASA1X_DOORS = [
  [6, 14], [7, 14], [17, 14], [18, 14], [27, 14], [28, 14], [37, 14], [38, 14], [48, 14], [49, 14],
  [6, 18], [7, 18], [17, 18], [18, 18], [27, 18], [28, 18], [37, 18], [38, 18], [48, 18], [49, 18],
  [54, 16], [54, 17], [57, 8], [58, 8],
  [5, 2, 'vent'], [17, 2, 'vent'], [28, 2, 'vent'], [6, 31, 'hatch'], [38, 31, 'hatch']
];
defMap('masa1x', {
  w: 62, h: 36,
  rooms: MASA1X_ROOMS,
  doors: MASA1X_DOORS.map(([x, y]) => [x, y, doorRoom1x(x, y)]),
  doors3: MASA1X_DOORS.map(([x, y, k]) => ({ x, y, vent: !!k, h: k === 'vent' ? 1.3 : k === 'hatch' ? 1.5 : 2.4 })),
  windowRooms: [], sideWindow: null, pods: true,
  h3: { vents: 1.4, maint: 1.7, engine: 4.2, podbay: 3.8, corridor: 3.0, corridor2: 3.0, bridge: 3.4, obs: 3.6, quarters: 3.0, medbay: 3.0, lab: 3.2, mess: 3.0, fuel: 3.8, reactor: 6.5, cargo: 4.2, hangar: 7 },
  style3: {
    vents: { wall: 'grate', floor: 'grate', ceil: 'metal', lights: false, amb: '#101418' },
    maint: { wall: 'pipe', floor: 'grate', ceil: 'metal', lights: false, amb: '#101418' },
    engine: { wall: 'wall2', floor: 'floor', light: '#ffb070', bright: 1.2, amb: '#3a2a20' },
    quarters: { wall: 'wall', floor: 'rubber', light: '#ffe2b8', bright: 1.0, amb: '#2a2420' },
    medbay: { wall: 'padded', floor: 'tiles', light: '#e9fff4', bright: 1.25, amb: '#2a3430', tint: '#eef6f2' },
    lab: { wall: 'wall', floor: 'tiles', light: '#e6f2ff', bright: 1.3, amb: '#2a3038', tint: '#e8eef4' },
    podbay: { wall: 'wall2', floor: 'hangar', light: '#c9defa', bright: 1.0, amb: '#20262e' },
    corridor: { wall: 'wall', floor: 'floor', light: '#d6e2ff', bright: 0.9, amb: '#1e2230', lo: 1 },
    corridor2: { wall: 'wallRed', floor: 'floor', light: '#d6e2ff', bright: 0.9, amb: '#1e2230', lo: 1 },
    reactor: { wall: 'pipe', floor: 'grate', light: '#7dffb0', bright: 0.7, amb: '#10261a', radius: 11 },
    mess: { wall: 'wall', floor: 'wood', light: '#ffd49a', bright: 1.1, amb: '#30241a' },
    fuel: { wall: 'wall2', floor: 'floor', light: '#b8ffd0', bright: 0.9, amb: '#1a2a20' },
    cargo: { wall: 'wall2', floor: 'hangar', light: '#ffd9a0', bright: 0.75, amb: '#221c16', radius: 10 },
    hangar: { wall: 'wall2', floor: 'hangar', light: '#ffcf7a', bright: 1.0, amb: '#22201a', radius: 13 },
    bridge: { wall: 'wall2', floor: 'rubber', light: '#9cc6ff', bright: 1.0, amb: '#18203a' },
    obs: { wall: 'wall', floor: 'rubber', light: '#8aa8ff', bright: 0.45, amb: '#141a30' }
  },
  win3: [[34, 2], [36, 2], [39, 2], [41, 2], [45, 2], [46, 2], [47, 2], [48, 2], [49, 2], [50, 2], [51, 2], [52, 2],
    [56, 2], [57, 2], [58, 2], [59, 2], [61, 4], [61, 5], [61, 6], [61, 10], [61, 11], [61, 13], [61, 14], [61, 16], [61, 17], [61, 19], [61, 20], [61, 22],
    [46, 34], [48, 34], [50, 34], [52, 34], [14, 28], [17, 28], [20, 28]],
  furn() {
    // engine room
    F('reactor1', 'reactor', 3, 4, 2, 3, { label: 'Reactor' }); F('reactor2', 'reactor', 6, 4, 2, 3, { label: 'Reactor' });
    F('engine_wires', 'panel', 9, 3, 2, 1, { label: 'Wiring panel' });
    F('heat_vent', 'vent', 3, 9, 2, 2, { solid: false, label: 'Heat vent', spotY: 10 * TS + 8 });
    F('gen1', 'gen', 6, 10, 2, 2, { label: 'Generator 1' }); F('gen2', 'gen', 9, 10, 2, 2, { label: 'Generator 2' });
    F('toolbox', 'toolbox', 10, 7, 1, 1, { label: 'Toolbox' }); F('crate', 'crate', 2, 12, 1, 1);
    // quarters
    F('bed_boyd', 'bed', 13, 3, 2, 1, { label: "Boyd's bunk", color: '#1e88e5' }); F('bed_chris', 'bed', 16, 3, 2, 1, { label: "Christopher's bunk", color: '#fbc02d' });
    F('bunk', 'bed', 19, 3, 2, 1, { label: 'Your bunk', color: '#c62828' }); F('bed_anthony', 'bed', 13, 12, 2, 1, { label: "Anthony's bunk", color: '#ef6c00' });
    F('bed_ahmed', 'bed', 20, 12, 2, 1, { label: "Ahmed's bunk", color: '#2e7d32' }); F('locker', 'locker', 22, 3, 1, 2, { label: 'Locker' }); F('qtable', 'table', 16, 8, 2, 1);
    // medbay
    F('medbed1', 'medbed', 24, 4, 2, 1, { label: 'Medical bed' }); F('medbed2', 'medbed', 24, 7, 2, 1); F('scanner', 'scanner', 28, 5, 2, 2, { label: 'Body scanner' });
    F('medcab', 'locker', 31, 9, 1, 2, { label: 'Medicine cabinet' }); F('medpc', 'console', 26, 12, 2, 1, { label: 'Medical computer' });
    // lab
    F('lab_plants', 'plants', 33, 3, 3, 1, { label: 'Plant beds' }); F('lab_samples', 'console', 40, 3, 2, 1, { label: 'Sample scanner' });
    F('labtable', 'labtable', 36, 7, 2, 1, { label: 'Lab bench' }); F('lab_o2', 'o2', 42, 8, 1, 2, { label: 'Oxygen tank', spotY: 9 * TS + 8 }); F('labtable2', 'labtable', 39, 11, 2, 1);
    // pod bay
    F('pod1', 'pod', 45, 4, 2, 3, { label: 'Escape pod 1', dyn: true }); F('pod2', 'pod', 51, 4, 2, 3, { label: 'Escape pod 2', dyn: true });
    F('podwin', 'none', 48, 3, 2, 1, { solid: false, label: 'Window', spotY: 3 * TS + 12 }); F('podpc', 'console', 47, 11, 2, 1, { label: 'Pod launch console' });
    // reactor core
    F('core', 'core', 5, 22, 4, 4, { label: 'Reactor core' });
    F('valve1', 'valve', 2, 20, 1, 1, { label: 'Coolant valve A' }); F('valve2', 'valve', 10, 21, 1, 1, { label: 'Coolant valve B' }); F('valve3', 'valve', 4, 28, 1, 1, { label: 'Coolant valve C' });
    F('ladder', 'ladder', 11, 25, 1, 1);
    // mess hall
    F('kitchen', 'counter', 13, 19, 3, 1, { label: 'Kitchen' }); F('fridge', 'fridge', 22, 19, 1, 2, { label: 'Fridge', spotY: 21 * TS + 6 });
    F('chess', 'chesstable', 15, 23, 2, 1, { label: 'Chess table' }); F('table', 'table', 19, 23, 2, 1); F('table2', 'table', 19, 26, 2, 1);
    // fuel storage
    F('fuel_pump', 'console', 24, 19, 2, 1, { label: 'Fuel pump' }); F('fuel_gauge', 'console', 30, 19, 2, 1, { label: 'Fuel gauge' });
    F('tank1', 'tank', 24, 24, 2, 3); F('tank2', 'tank', 27, 24, 2, 3); F('tank3', 'tank', 30, 24, 2, 3);
    // cargo hold
    F('cont1', 'container', 33, 20, 3, 2, { color: '#b23a2a' }); F('cont2', 'container', 37, 20, 3, 2, { color: '#2a6ab2' }); F('cont3', 'container', 33, 27, 3, 2, { color: '#3a8a3a' });
    F('cont4', 'container', 37, 27, 2, 2, { color: '#b28a2a' }); F('cargo_crates', 'crate', 41, 23, 2, 2, { label: 'Cargo crates' }); F('cargopc', 'console', 40, 19, 2, 1, { label: 'Cargo manifest' });
    // hangar
    F('shuttle', 'shuttle', 46, 24, 5, 6, { label: 'Shuttle' }); F('hangarpc', 'console', 52, 19, 2, 1, { label: 'Hangar controls' }); F('hcrate', 'crate', 44, 31, 2, 2); F('htools', 'toolbox', 52, 32, 1, 1);
    // maintenance tunnel
    F('breaker1', 'panel', 14, 32, 1, 1, { label: 'Breaker box' }); F('breaker2', 'panel', 30, 32, 1, 1, { label: 'Breaker box' });
    // bridge + observation deck
    F('nav', 'console', 59, 10, 2, 1, { label: 'Navigation' }); F('comms', 'console', 59, 21, 2, 1, { label: 'Comms' });
    F('chair', 'chair', 57, 15, 1, 1, { label: "Captain's chair" }); F('systems', 'console', 55, 21, 2, 1, { label: 'Ship systems' });
    F('obs_bench', 'bench', 56, 5, 3, 1, { label: 'Bench' }); F('obs_win', 'none', 58, 3, 2, 1, { solid: false, label: 'Window', spotY: 3 * TS + 12 });
  },
  lights3() {
    const L = [];
    for (const id of ['reactor1', 'reactor2']) { const f = FURN.find(q => q.id === id); if (f) L.push({ x: (f.x + f.w / 2) * U3, y: 1.4, z: (f.y + f.h / 2) * U3, c: [0.2, 1.1, 0.5], r: 6, keep: true }); }
    const core = FURN.find(q => q.id === 'core'); if (core) L.push({ x: (core.x + core.w / 2) * U3, y: 3, z: (core.y + core.h / 2) * U3, c: core.off ? [0, 0, 0] : [0.3, 1.6, 0.7], r: 14, keep: true });
    for (const id of ['nav', 'comms', 'systems', 'lab_samples', 'fuel_pump', 'fuel_gauge', 'medpc', 'podpc', 'cargopc', 'hangarpc']) { const f = FURN.find(q => q.id === id); if (f) L.push({ x: (f.x + f.w / 2) * U3, y: 1.4, z: (f.y + f.h) * U3 + 0.2, c: [0.15, 0.45, 0.8], r: 3.5, keep: true }); }
    // dim blue light through the observation windows
    L.push({ x: 58 * TS * U3, y: 2.5, z: 4 * TS * U3, c: [0.25, 0.3, 0.55], r: 9, keep: true });
    return L;
  }
});
function doorRoom1x(x, y) {
  const inRoom = (tx, ty) => { for (const k in MASA1X_ROOMS) { const r = MASA1X_ROOMS[k]; if (tx >= r[0] && tx <= r[2] && ty >= r[1] && ty <= r[3]) return k; } return null; };
  if (y === 14 || y === 18) return x <= 27 ? 'corridor' : 'corridor2';
  if (y === 2) return inRoom(x, 3); if (y === 31) return inRoom(x, 30);
  if (x === 54) return 'corridor2'; if (y === 8) return 'bridge';
  return 'corridor';
}
