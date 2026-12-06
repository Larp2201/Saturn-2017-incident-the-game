// ================= 2017 IN 3D: how the MASA-1 looks inside =================
Object.assign(MAPDEF.masa1, {
  h3: { engine: 4.2, podbay: 3.6, corridor: 3.0, bridge: 3.4, quarters: 3.0, lab: 3.2, mess: 3.0, fuel: 3.6 },
  style3: {
    engine: { wall: 'wall2', floor: 'floor', light: '#ffb070', bright: 1.2, amb: '#3a2a20' },
    quarters: { wall: 'wall', floor: 'rubber', light: '#ffe2b8', bright: 1.0, amb: '#2a2420' },
    lab: { wall: 'wall', floor: 'tiles', light: '#e6f2ff', bright: 1.3, amb: '#2a3038', tint: '#e8eef4' },
    podbay: { wall: 'wall2', floor: 'hangar', light: '#c9defa', bright: 1.0, amb: '#20262e' },
    corridor: { wall: 'wall', floor: 'floor', light: '#d6e2ff', bright: 0.9, amb: '#1e2230', lo: 1 },
    mess: { wall: 'wall', floor: 'wood', light: '#ffd49a', bright: 1.1, amb: '#30241a' },
    fuel: { wall: 'wall2', floor: 'floor', light: '#b8ffd0', bright: 0.9, amb: '#1a2a20' },
    bridge: { wall: 'wall2', floor: 'rubber', light: '#9cc6ff', bright: 1.0, amb: '#18203a' }
  },
  win3: [[11, 0], [14, 0], [17, 0], [21, 0], [24, 0], [27, 0], [33, 0], [34, 0], [35, 0], [39, 11], [39, 12], [39, 14], [39, 15], [39, 17], [39, 18]],
  lights3() {
    const T = TS * U3, L = [];
    for (const id of ['reactor1', 'reactor2']) { const f = FURN.find(q => q.id === id); if (f) L.push({ x: (f.x + f.w / 2) * U3, y: 1.4, z: (f.y + f.h / 2) * U3, c: [0.2, 1.1, 0.5], r: 6, keep: true }); }
    for (const id of ['nav', 'comms', 'systems', 'lab_samples', 'fuel_pump', 'fuel_gauge']) { const f = FURN.find(q => q.id === id); if (f) L.push({ x: (f.x + f.w / 2) * U3, y: 1.4, z: (f.y + f.h) * U3 + 0.2, c: [0.15, 0.45, 0.8], r: 3.5, keep: true }); }
    return L;
  }
});
