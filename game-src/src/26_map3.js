// ================= 2021 MAPS: the MASA Three, and the Key city on Saturn =================
Object.assign(FURN_EXTRA, {
  coffin(g, f) { const { x, y } = f; R(g, x + 2, y + 1, 28, 14, '#3e2723'); R(g, x + 4, y + 3, 24, 10, '#5d4037'); R(g, x + 14, y + 4, 2, 8, '#ffd54f'); R(g, x + 11, y + 7, 8, 2, '#ffd54f'); },
  throne(g, f) { const { x, y } = f; R(g, x, y, 32, 30, '#c9a227'); R(g, x + 4, y + 4, 24, 22, '#b71c1c'); R(g, x - 2, y - 6, 6, 12, '#c9a227'); R(g, x + 28, y - 6, 6, 12, '#c9a227'); R(g, x + 12, y - 4, 8, 6, '#ffd54f'); },
  gold(g, f) { const { x, y, w } = f; for (let i = 0; i < w / 10; i++) blit(g, SPR.goldPile, x + i * 10, y + 8); },
  stall(g, f) { const { x, y, w } = f; R(g, x, y + 6, w, 10, '#6d4c41'); for (let i = 0; i < w / 8; i++) R(g, x + i * 8, y, 8, 6, i % 2 ? '#ffd54f' : '#7e57c2'); R(g, x + 4, y + 8, 6, 4, '#ffd54f'); R(g, x + w - 10, y + 8, 6, 4, '#cfd8dc'); },
  ballot(g, f) { blit(g, SPR.ballot, f.x + 3, f.y + 4); },
  podium(g, f) { const { x, y } = f; R(g, x + 4, y + 2, 24, 14, '#5d4037'); R(g, x + 6, y, 20, 4, '#8d6e63'); R(g, x + 13, y + 6, 6, 6, '#ffd54f'); },
  anvil(g, f) { const { x, y } = f; R(g, x + 4, y + 6, 24, 6, '#424242'); R(g, x + 10, y + 12, 12, 4, '#212121'); R(g, x + 2, y + 4, 8, 4, '#616161'); R(g, x + 26, y - 6, 6, 16, '#ff6f00'); R(g, x + 27, y - 4, 4, 4, '#ffd54f'); },
  statue(g, f) { const { x, y } = f; R(g, x + 4, y + 18, 24, 10, '#5d5d66'); g.drawImage(SPR.key, x, y - 14, 32, 32); },
  dummy(g, f) { const { x, y } = f; for (let i = 0; i < f.w / 16; i++) { R(g, x + i * 16 + 7, y + 2, 2, 14, '#8d6e63'); R(g, x + i * 16 + 3, y + 2, 10, 8, '#d7a86e'); R(g, x + i * 16 + 6, y + 4, 4, 3, '#e53935'); } },
  telescope(g, f) { const { x, y } = f; R(g, x + 6, y + 8, 4, 8, '#455a64'); R(g, x + 2, y + 2, 18, 6, '#90a4ae'); R(g, x + 18, y + 1, 4, 8, '#cfd8dc'); },
  cart(g, f) { const { x, y } = f; R(g, x + 2, y + 4, 26, 9, '#6d4c41'); R(g, x + 4, y + 2, 22, 4, '#ffd54f'); R(g, x + 5, y + 13, 5, 3, '#212121'); R(g, x + 20, y + 13, 5, 3, '#212121'); }
});

// the MASA Three is the same model as the MASA Two, with purple trim
defMap('masa3', Object.assign({}, MAPDEF.masa2, {
  id: 'masa3',
  rooms: Object.fromEntries(Object.entries(MAPDEF.masa2.rooms).map(([k, v]) => [k, v.slice(0, 5).concat([{ quarters: '#4a2e7a', mess: '#6a4a3a', armory: '#3d3a5c', airlock: '#4f4a5a', bridge: '#2a1e4a', corridor: '#5b5566', cargo: '#5a4a46', systems: '#3f4a52', washroom: '#8a9fb3', engine: '#3a3646' }[k] || v[5]])])),
  planetSize() { return C3.planetSize(); },
  furn() { MAPDEF.masa2.furn(); const c = FURN.find(f => f.id === 'crate_a'); if (c) { c.label = 'Cargo crates'; SPOTS.crate_a = { id: 'crate_a', x: c.x + c.w / 2, y: c.y + c.h + 6, label: 'Cargo crates', f: c }; } }
}));

defMap('keycity', {
  rooms: {
    crypt: [1, 1, 7, 9, 'CRYPT', '#2a1f2e'], market: [9, 1, 16, 7, 'GOLD MARKET', '#5a4410'], council: [18, 1, 25, 7, 'COUNCIL HALL', '#3a1f4a'],
    treasury: [27, 1, 31, 7, 'TREASURY', '#4a3a10'], dock: [33, 1, 38, 7, 'RING DOCK', '#2e3a4a'], plaza: [9, 9, 28, 12, 'KEY PLAZA', '#6a5320'],
    mines: [1, 12, 7, 20, 'GOLD MINES', '#3a2a14'], barracks: [10, 14, 19, 20, 'BARRACKS', '#3a2e2e'], forge: [21, 14, 28, 20, 'KEY FORGE', '#4a2a14'],
    throne: [30, 9, 38, 20, 'THRONE HALL', '#4a1a2a']
  },
  doors: MAPDEF.masa2.doors.map(d => [d[0], d[1], d[2] === 'bridge' ? 'throne' : d[2] === 'corridor' ? 'plaza' : d[2]]),
  windowRooms: ['dock', 'market'], sideWindow: { x: 39, y0: 10, y1: 19 }, pods: false,
  planetSize() { return 30; },
  furn() {
    F('bunk', 'coffin', 2, 2, 2, 1, { label: 'Your coffin' }); F('candles', 'anvil', 5, 6, 2, 1, { solid: false });
    F('stall', 'stall', 9, 1, 4, 1, { label: 'Market stall' }); F('gold_m', 'gold', 14, 1, 2, 1, { label: 'Gold pile' });
    F('podium', 'podium', 20, 1, 2, 1, { label: 'Election board' }); F('ballot', 'ballot', 23, 1, 1, 1, { label: 'Ballot box' });
    F('safe', 'locker', 27, 1, 1, 2, { label: 'Old treasury safe', spotY: 3 * TS + 6 }); F('gold_t', 'gold', 29, 4, 3, 1, { label: 'Treasure' });
    F('telescope', 'telescope', 35, 2, 2, 1, { label: 'Ring telescope' }); F('ringwin', 'none', 33, 1, 2, 1, { solid: false, label: 'Window', spotY: 1 * TS + 12 });
    F('statue', 'statue', 18, 10, 2, 2, { label: 'Statue of the Great Key' });
    F('ore', 'gold', 1, 14, 3, 1, { label: 'Gold ore' }); F('cart', 'cart', 4, 18, 2, 1, { label: 'Mine cart' }); F('pump_m', 'pipe', 5, 13, 2, 3, { label: 'Mine pump' });
    F('dummies', 'dummy', 10, 14, 4, 1, { label: 'Training dummies' }); F('rack', 'gunrack', 16, 14, 3, 1, { label: 'Key weapons' });
    F('anvil', 'anvil', 21, 14, 2, 1, { label: 'Key forge' }); F('forge_pipes', 'pipe', 26, 14, 2, 3, { label: 'Forge pipes' });
    F('throne_seat', 'throne', 34, 15, 2, 2, { label: 'The throne' }); F('radio', 'console', 31, 10, 2, 1, { label: 'Ring radio' });
  }
});
