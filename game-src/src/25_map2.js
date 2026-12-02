// ================= MASA TWO: the 2019 ship =================
const FURN_EXTRA = {
  pipe(g, f) { const { x, y } = f; R(g, x + 4, y, 8, f.h, '#6d4c41'); R(g, x + 20, y, 8, f.h, '#6d4c41'); R(g, x + 5, y, 2, f.h, '#8d6e63'); R(g, x + 21, y, 2, f.h, '#8d6e63');
    for (let i = 0; i < 4; i++) R(g, x + 2, y + 6 + i * 11, 28, 3, '#9e9e9e'); R(g, x + 12, y + 18, 8, 8, '#fdd835'); },
  gunrack(g, f) { const { x, y, w } = f; R(g, x, y + 1, w, 14, '#263238'); R(g, x, y + 1, w, 2, '#455a64');
    for (let i = 0; i < 4; i++) { if (f.empty) continue; R(g, x + 5 + i * 11, y + 4, 2, 9, '#90a4ae'); R(g, x + 4 + i * 11, y + 4, 4, 3, '#4fc3f7'); } },
  scrubber(g, f) { const { x, y, w } = f; R(g, x + 2, y + 1, w - 4, 14, '#455a64'); for (let i = 0; i < 5; i++) R(g, x + 5 + i * 5, y + 4, 3, 8, '#263238'); R(g, x + w - 8, y + 3, 4, 4, f.broken ? '#ff5252' : '#69f0ae'); },
  shower(g, f) { const { x, y } = f; R(g, x, y, 32, 30, '#b3e5fc'); R(g, x, y, 32, 2, '#e1f5fe'); R(g, x + 14, y + 2, 4, 3, '#90a4ae'); for (let i = 0; i < 5; i++) R(g, x + 6 + i * 5, y + 8 + (i % 2) * 6, 1, 4, '#4fc3f7'); R(g, x, y + 28, 32, 2, '#81d4fa'); },
  sink(g, f) { const { x, y } = f; R(g, x + 4, y + 4, 24, 10, '#eceff1'); R(g, x + 8, y + 6, 16, 5, '#b0bec5'); R(g, x + 15, y, 2, 5, '#90a4ae'); R(g, x + 6, y - 10, 20, 9, '#cfd8dc'); R(g, x + 8, y - 8, 16, 5, '#e1f5fe'); },
  breach(g, f) { if (!f.on) return; const { x, y } = f; R(g, x - 2, y + 2, 20, 12, '#05060f'); R(g, x + 3, y + 5, 1, 1, '#fff'); R(g, x + 11, y + 9, 1, 1, '#9fb4ff'); R(g, x - 3, y + 1, 22, 2, '#ff6f00'); R(g, x - 3, y + 13, 22, 1, '#ff6f00'); }
};

defMap('masa2', {
  rooms: {
    engine: [1, 1, 7, 9, 'ENGINE ROOM', '#3a3b46'], quarters: [9, 1, 16, 7, 'CREW QUARTERS', '#2e4a7a'], mess: [18, 1, 25, 7, 'KITCHEN', '#7a4e32'],
    armory: [27, 1, 31, 7, 'WEAPONS LOCKER', '#3d4a5c'], airlock: [33, 1, 38, 7, 'AIRLOCK', '#4a4f57'], corridor: [9, 9, 28, 12, 'CORRIDOR', '#555b66'],
    cargo: [1, 12, 7, 20, 'CARGO HOLD', '#5d4a36'], systems: [10, 14, 19, 20, 'SYSTEMS ROOM', '#3f5245'], washroom: [21, 14, 28, 20, 'WASHROOM', '#7fa3b3'],
    bridge: [30, 9, 38, 20, 'BRIDGE', '#1e2a4a']
  },
  doors: [[8, 9, 'corridor'], [8, 12, 'corridor'], [12, 8, 'corridor'], [13, 8, 'corridor'], [21, 8, 'corridor'], [22, 8, 'corridor'], [28, 8, 'corridor'],
    [35, 8, 'bridge'], [36, 8, 'bridge'], [14, 13, 'corridor'], [15, 13, 'corridor'], [24, 13, 'corridor'], [25, 13, 'corridor'], [29, 10, 'corridor'], [29, 11, 'corridor']],
  windowRooms: ['quarters', 'mess', 'airlock'], sideWindow: { x: 39, y0: 10, y1: 19 }, pods: false,
  planetSize() { return C2.planetSize(); },
  furn() {
    F('reactor1', 'reactor', 2, 2, 2, 3, { label: 'Reactor' }); F('fuel_line', 'pipe', 5, 2, 2, 3, { label: 'Fuel line' });
    F('engine_wires', 'panel', 5, 7, 2, 1, { label: 'Wiring panel' }); F('heat_vent', 'vent', 2, 6, 2, 2, { solid: false, label: 'Heat vent', spotY: 7 * TS });
    F('bunk', 'bed', 9, 1, 2, 1, { label: 'Your bunk', color: '#c62828' }); F('bed_thommas', 'bed', 12, 1, 2, 1, { label: "Thommas's bunk", color: '#ef6c00' });
    F('bed_marcus', 'bed', 15, 1, 2, 1, { label: "Marcus's bunk", color: '#00897b' }); F('locker2', 'locker', 16, 5, 1, 2);
    F('kitchen', 'counter', 18, 1, 3, 1, { label: 'Kitchen' }); F('cupboard', 'locker', 22, 1, 1, 2, { label: 'Cupboard', spotY: 3 * TS + 6 });
    F('fridge', 'fridge', 25, 1, 1, 2, { label: 'Fridge', spotY: 3 * TS + 6 }); F('table', 'table', 20, 5, 2, 1);
    F('weapons', 'gunrack', 27, 1, 3, 1, { label: 'Weapons locker' }); F('ammo_crate', 'crate', 30, 5, 2, 2, { label: 'Ammo crate', spotY: 4 * TS + 8 });
    F('airlock_ctl', 'console', 33, 1, 2, 1, { label: 'Airlock controls' }); F('airwin', 'none', 36, 1, 2, 1, { solid: false, label: 'Outer hatch', spotY: 1 * TS + 12 });
    F('crate_a', 'crate', 1, 13, 2, 2); F('crate_b', 'crate', 5, 18, 2, 2); F('crate_c', 'crate', 1, 18, 2, 2);
    F('hull_cargo', 'breach', 3, 16, 1, 1, { solid: false, label: 'Hull breach', on: false });
    F('o2_scrub', 'scrubber', 10, 14, 2, 1, { label: 'Oxygen scrubbers' }); F('breakers', 'panel', 13, 14, 2, 1, { label: 'Breakers' });
    F('fuel_pump', 'console', 17, 14, 2, 1, { label: 'Fuel pump' }); F('tankA', 'tank', 10, 17, 2, 3); F('tankB', 'tank', 13, 17, 2, 3);
    F('shower', 'shower', 21, 14, 2, 2, { label: 'Shower' }); F('sink', 'sink', 25, 15, 2, 1, { label: 'Sink' });
    F('nav', 'console', 37, 10, 2, 1, { label: 'Navigation' }); F('helm', 'console', 33, 10, 3, 1, { label: 'Flight controls' });
    F('comms', 'console', 37, 18, 2, 1, { label: 'Comms' }); F('chair', 'chair', 34, 14, 1, 1, { label: "Captain's chair" });
    F('status', 'console', 31, 19, 2, 1, { label: 'Crew status screen' });
  },
  extraArt(g) { // outer airlock hatch on the right-hand wall
    R(g, 39 * TS, 2 * TS, TS, 4 * TS, '#263238'); for (let i = 0; i < 8; i++) R(g, 39 * TS + 2, 2 * TS + 4 + i * 8, 12, 3, i % 2 ? '#fdd835' : '#212121');
    R(g, 39 * TS, 2 * TS, 2, 4 * TS, '#ff7043');
  }
});
