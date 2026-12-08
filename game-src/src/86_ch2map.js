// ================= 2019 IN 3D: the MASA Two =================
// 47 x 28 tiles. Rooms above and below one long corridor, the bridge at the front (east) with the airlock above it.
const MASA2X_ROOMS = {
  engine: [2, 2, 10, 10, 'ENGINE ROOM', '#3a3b46'], quarters: [12, 2, 19, 10, 'CREW QUARTERS', '#2e4a7a'], mess: [21, 2, 28, 10, 'KITCHEN', '#7a4e32'],
  armory: [30, 2, 35, 10, 'WEAPONS LOCKER', '#3d4a5c'], airlock: [37, 2, 42, 6, 'AIRLOCK', '#4a4f57'],
  corridor: [2, 12, 37, 14, 'CORRIDOR', '#555b66'],
  cargo: [2, 16, 10, 25, 'CARGO HOLD', '#5d4a36'], systems: [12, 16, 20, 24, 'SYSTEMS ROOM', '#3f5245'], washroom: [22, 16, 28, 22, 'WASHROOM', '#7fa3b3'],
  bridge: [39, 8, 45, 20, 'BRIDGE', '#1e2a4a']
};
const MASA2X_DOORS = [
  [6, 11], [7, 11], [15, 11], [16, 11], [24, 11], [25, 11], [32, 11], [33, 11],
  [6, 15], [7, 15], [15, 15], [16, 15], [24, 15], [25, 15],
  [38, 12], [38, 13], [40, 7], [41, 7]
];
defMap('masa2x', {
  w: 47, h: 28,
  rooms: MASA2X_ROOMS,
  doors: MASA2X_DOORS.map(([x, y]) => [x, y, x === 38 || y === 7 ? 'bridge' : 'corridor']),
  doors3: MASA2X_DOORS.map(([x, y]) => ({ x, y, h: 2.4 })),
  windowRooms: [], sideWindow: null, pods: false,
  h3: { engine: 4.0, quarters: 3.0, mess: 3.0, armory: 3.0, airlock: 3.2, corridor: 3.0, cargo: 4.2, systems: 3.4, washroom: 2.8, bridge: 3.6 },
  style3: {
    engine: { wall: 'wall2', floor: 'floor', light: '#ffb070', bright: 1.15, amb: '#3a2a20' },
    quarters: { wall: 'wall', floor: 'rubber', light: '#ffe2b8', bright: 1.0, amb: '#2a2420' },
    mess: { wall: 'wall', floor: 'wood', light: '#ffd49a', bright: 1.1, amb: '#30241a' },
    armory: { wall: 'wall2', floor: 'floor', light: '#d6e2ff', bright: 1.0, amb: '#1e2230' },
    airlock: { wall: 'wallRed', floor: 'grate', light: '#ffcf7a', bright: 0.9, amb: '#22201a' },
    corridor: { wall: 'wall', floor: 'floor', light: '#ffd9b0', bright: 0.95, amb: '#22201e', lo: 1, tint: '#fff3e6' },
    cargo: { wall: 'wall2', floor: 'hangar', light: '#ffd9a0', bright: 0.8, amb: '#221c16', radius: 10 },
    systems: { wall: 'pipe', floor: 'grate', light: '#b8ffd0', bright: 0.9, amb: '#1a2a20' },
    washroom: { wall: 'padded', floor: 'tiles', light: '#e6f6ff', bright: 1.2, amb: '#2a3438', tint: '#eaf4f8' },
    bridge: { wall: 'wall2', floor: 'rubber', light: '#9cc6ff', bright: 1.0, amb: '#18203a' }
  },
  win3: [[13, 1], [14, 1], [17, 1], [18, 1], [22, 1], [26, 1], [46, 10], [46, 11], [46, 12], [46, 14], [46, 15], [46, 16], [46, 18], [43, 1], [3, 26], [5, 26], [8, 26]],
  furn() {
    // engine room
    F('reactor1', 'reactor', 3, 3, 2, 3, { label: 'Reactor' }); F('fuel_line', 'pipes', 6, 3, 3, 1, { label: 'Fuel line' });
    F('engine_wires', 'panel', 9, 2, 2, 1, { label: 'Wiring panel' }); F('heat_vent', 'vent', 3, 8, 2, 2, { solid: false, label: 'Heat vent', spotY: 9 * TS + 8 });
    F('ecrate', 'crate', 9, 9, 1, 1);
    // quarters
    F('bunk', 'bed', 12, 2, 2, 1, { label: 'Your bunk', color: '#c62828' }); F('bed_thommas', 'bed', 15, 2, 2, 1, { label: "Thommas's bunk", color: '#ef6c00' });
    F('bed_marcus', 'bed', 18, 2, 2, 1, { label: "Marcus's bunk", color: '#00897b' }); F('locker2', 'locker', 19, 7, 1, 2, { label: 'Locker' }); F('qtable', 'table', 14, 6, 2, 1);
    // kitchen
    F('kitchen', 'counter', 21, 2, 3, 1, { label: 'Kitchen' }); F('cupboard', 'locker', 25, 2, 1, 2, { label: 'Cupboard', spotY: 4 * TS + 6 });
    F('fridge', 'fridge', 28, 2, 1, 2, { label: 'Fridge', spotY: 4 * TS + 6 }); F('table', 'table', 23, 6, 2, 1); F('table2', 'table', 26, 8, 2, 1);
    // weapons locker
    F('weapons', 'gunrack', 30, 2, 4, 1, { label: 'Weapons locker' }); F('ammo_crate', 'crate', 34, 8, 2, 2, { label: 'Ammo crate', spotY: 7 * TS + 12 });
    // airlock
    F('airlock_ctl', 'console', 37, 2, 2, 1, { label: 'Airlock controls' }); F('airwin', 'hatch', 41, 2, 2, 1, { label: 'Outer hatch', spotY: 3 * TS + 12 });
    // cargo hold
    F('crate_a', 'crate', 2, 17, 2, 2, { label: 'Crates' }); F('crate_b', 'crate', 8, 23, 2, 2); F('crate_c', 'crate', 2, 23, 2, 2);
    F('cont1', 'container', 7, 17, 3, 2, { color: '#b23a2a' });
    F('hull_cargo', 'breach', 4, 25, 2, 1, { solid: false, label: 'Hull breach', on: false, spotY: 24 * TS + 8 });
    F('suitcase', 'suitcase', 5, 20, 1, 1, { label: 'Suitcase' });
    // systems room
    F('o2_scrub', 'scrubber', 12, 16, 2, 1, { label: 'Oxygen scrubbers' }); F('breakers', 'panel', 15, 16, 2, 1, { label: 'Breakers' });
    F('fuel_pump', 'console', 18, 16, 2, 1, { label: 'Fuel pump' }); F('tankA', 'tank', 12, 21, 2, 3); F('tankB', 'tank', 15, 21, 2, 3);
    // washroom
    F('shower', 'shower', 22, 16, 2, 2, { label: 'Shower', solid: false, spotY: 17 * TS + 8 }); F('sink', 'sink', 26, 16, 2, 1, { label: 'Sink' });
    // bridge
    F('helm', 'console', 41, 8, 3, 1, { label: 'Flight controls' }); F('nav', 'console', 44, 11, 2, 1, { label: 'Navigation' });
    F('comms', 'console', 44, 17, 2, 1, { label: 'Comms' }); F('chair', 'chair', 42, 14, 1, 1, { label: "Captain's chair" });
    F('status', 'console', 39, 19, 2, 1, { label: 'Crew status screen' });
  },
  lights3() {
    const L = [];
    const r = FURN.find(q => q.id === 'reactor1'); if (r) L.push({ x: (r.x + r.w / 2) * U3, y: 1.4, z: (r.y + r.h / 2) * U3, c: [0.2, 1.1, 0.5], r: 6, keep: true });
    for (const id of ['helm', 'nav', 'comms', 'status', 'fuel_pump', 'airlock_ctl']) { const f = FURN.find(q => q.id === id); if (f) L.push({ x: (f.x + f.w / 2) * U3, y: 1.4, z: (f.y + f.h) * U3 + 0.2, c: [0.15, 0.45, 0.8], r: 3.5, keep: true }); }
    const s = FURN.find(q => q.id === 'suitcase'); if (s && s.on !== false) L.push({ x: (s.x + 0.5 * s.w) * U3, y: 0.6, z: (s.y + 0.5 * s.h) * U3, c: [0.35, 0.1, 0.45], r: 2.5, keep: true });
    L.push({ x: 45 * TS * U3, y: 2.4, z: 14 * TS * U3, c: [0.25, 0.3, 0.55], r: 9, keep: true });
    return L;
  }
});

// ---- new furniture for the 3D level ----
{
  const _fm = furnMesh;
  furnMesh = function (m, f) {
    const x0 = f.x * U3, z0 = f.y * U3, x1 = (f.x + f.w) * U3, z1 = (f.y + f.h) * U3, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, W1 = [1, 1, 1];
    switch (f.kind) {
      case 'gunrack':
        m.box(x0 + 0.05, 0, z0 + 0.05, x1 - 0.05, 2.2, z0 + 0.45, 'metal', [0.35, 0.42, 0.5]);
        if (!f.empty) for (let i = 0; i < Math.floor(w / 0.6); i++) { const gx = x0 + 0.35 + i * 0.6; m.box(gx, 0.7, z0 + 0.46, gx + 0.08, 1.7, z0 + 0.56, 'metal', [0.6, 0.62, 0.66]); m.box(gx - 0.05, 1.5, z0 + 0.46, gx + 0.13, 1.65, z0 + 0.58, 'glowB', W1); }
        return;
      case 'scrubber':
        m.box(x0 + 0.1, 0, z0 + 0.05, x1 - 0.1, 1.8, z1 - 0.1, 'metal', [0.45, 0.55, 0.6]);
        for (let i = 0; i < 5; i++) m.box(x0 + 0.3 + i * (w - 0.6) / 5, 0.4, z1 - 0.12, x0 + 0.45 + i * (w - 0.6) / 5, 1.5, z1 - 0.08, 'grate', W1);
        m.box(x1 - 0.45, 1.55, z1 - 0.12, x1 - 0.25, 1.7, z1 - 0.06, f.broken ? 'red' : 'glowG', W1); return;
      case 'shower':
        m.box(x0 + 0.05, 0, z0 + 0.05, x1 - 0.05, 0.1, z1 - 0.05, 'tiles', [0.8, 0.9, 1]);
        m.box(x0 + 0.05, 0, z0 + 0.05, x0 + 0.12, 2.3, z1 - 0.05, 'glass', [0.8, 0.95, 1]); m.box(x0 + 0.05, 0, z0 + 0.05, x1 - 0.05, 2.3, z0 + 0.12, 'glass', [0.8, 0.95, 1]);
        m.cyl(cx, 2.1, cz, 0.18, 0.12, 0.08, 10, 'metal', W1); return;
      case 'sink':
        m.box(x0 + 0.2, 0, z0 + 0.1, x1 - 0.2, 0.85, z1 - 0.15, 'metal', [0.9, 0.92, 0.95]); m.box(x0 + 0.3, 0.85, z0 + 0.15, x1 - 0.3, 0.92, z1 - 0.2, 'tiles', W1);
        m.box(x0 + 0.3, 1.2, z0 + 0.02, x1 - 0.3, 2.0, z0 + 0.06, 'glass', [0.7, 0.85, 1]); return;
      case 'suitcase': {
        if (f.on === false) return;
        m.box(x0 + 0.25, 0, z0 + 0.35, x1 - 0.25, 1.1, z1 - 0.35, 'fabric', [0.45, 0.12, 0.55]);
        m.box(x0 + 0.27, 0.48, z0 + 0.33, x1 - 0.27, 0.56, z1 - 0.33, 'metal', [0.85, 0.7, 0.2]);
        m.box(cx - 0.18, 1.1, cz - 0.04, cx + 0.18, 1.25, cz + 0.04, 'metal', [0.2, 0.2, 0.2]);
        m.box(x0 + 0.3, 0.8, z1 - 0.36, x0 + 0.38, 0.88, z1 - 0.33, 'plain', [0.05, 0.05, 0.05]); return;
      }
      case 'hatch':
        m.box(x0, 0, z0, x1, 3.0, z0 + 0.15, 'hazard', W1); m.box(x0 + 0.3, 0.3, z0 + 0.15, x1 - 0.3, 2.7, z0 + 0.22, 'metal', [0.5, 0.55, 0.6]);
        m.cyl(cx, 1.5, z0 + 0.22, 0.35, 0.35, 0.08, 14, 'red', W1); return;
      case 'recorder':
        if (f.on === false) return;
        m.box(x0 + 0.5, 0, z0 + 0.5, x1 - 0.5, 0.9, z1 - 0.5, 'metal', [0.3, 0.3, 0.32]);
        m.box(x0 + 0.6, 0.9, z0 + 0.6, x1 - 0.6, 1.25, z1 - 0.6, 'red', [1, 0.45, 0.1]); return;
      case 'hidelocker':
        m.box(x0 + 0.1, 0, z0 + 0.1, x1 - 0.1, 2.2, z1 - 0.1, 'metal', [0.45, 0.52, 0.58]); m.box(x0 + 0.2, 1.7, z1 - 0.12, x1 - 0.2, 1.8, z1 - 0.08, 'grate', W1); return;
    }
    return _fm(m, f);
  };
}
