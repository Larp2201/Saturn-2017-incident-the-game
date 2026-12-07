// ================= 2027 MAPS: the MASA Five, and the Key palace on Venus =================
Object.assign(FURN_EXTRA, {
  acid(g, f) { const { x, y, w, h } = f; g.fillStyle = '#6a7a10'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, TAU); g.fill(); g.fillStyle = '#b5e03a'; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2 - 3, h / 2 - 3, 0, 0, TAU); g.fill(); R(g, x + w / 3, y + h / 3, 3, 2, '#eaff9a'); },
  keyhut(g, f) { const { x, y, w, h } = f; R(g, x + 2, y + 8, w - 4, h - 8, '#8a6408'); poly(g, '#e0b030', [x, y + 10, x + w / 2, y - 4, x + w, y + 10]); R(g, x + w / 2 - 4, y + h - 10, 8, 10, '#2a1608'); blit(g, SPR.key, x + w / 2 - 8, y - 6); },
  pillar(g, f) { const { x, y, w, h } = f; R(g, x + 3, y - 8, w - 6, h + 8, '#b8860b'); R(g, x + 3, y - 8, 3, h + 8, '#ffd66e'); R(g, x + 1, y - 10, w - 2, 4, '#ffd54f'); R(g, x + 1, y + h - 4, w - 2, 4, '#8a6408'); },
  banner(g, f) { const { x, y } = f; R(g, x + 3, y - 6, 10, 18, '#b71c1c'); poly(g, '#b71c1c', [x + 3, y + 12, x + 8, y + 16, x + 13, y + 12]); blit(g, SPR.key, x, y - 4); },
  brazier(g, f) { const { x, y } = f; R(g, x + 4, y + 6, 8, 8, '#5d4037'); g.fillStyle = Math.floor(World.t * 8 + x) % 2 ? '#ff9800' : '#ffd54f'; g.beginPath(); g.ellipse(x + 8, y + 4, 4, 6, 0, 0, TAU); g.fill(); },
  bigdoor(g, f) { if (f.on === false) { R(g, f.x, f.y, f.w, f.h, '#120a04'); return; } const { x, y, w, h } = f; R(g, x, y - 4, w, h + 4, '#4e342e'); R(g, x + 2, y - 2, w - 4, h, '#a07020'); R(g, x + w / 2 - 1, y, 2, h - 2, '#4e342e'); blit(g, SPR.key, x + w / 2 - 8, y + h / 2 - 8); for (let i = 0; i < (f.tries || 0); i++) R(g, x + 2 + (i % 3) * 4, y + 2 + Math.floor(i / 3) * 4, 2, 2, '#ff5252'); },
  keythrone(g, f) { drawKeyThrone(g, f.x + f.w / 2, f.y + f.h, 0.75, World.t); },
  spears(g, f) { const { x, y, w } = f; for (let i = 0; i < w / 6; i++) { R(g, x + 2 + i * 6, y, 1, 14, '#5d4037'); R(g, x + 1 + i * 6, y - 2, 3, 3, '#cfd8dc'); } }
});

// the MASA Five is the same model again, in gold
defMap('masa5', Object.assign({}, MAPDEF.masa4, {
  id: 'masa5',
  rooms: Object.fromEntries(Object.entries(MAPDEF.masa2.rooms).map(([k, v]) => [k, v.slice(0, 5).concat([{ quarters: '#5a4a1f', mess: '#6a4a3a', armory: '#4a4430', airlock: '#55513f', bridge: '#3a3014', corridor: '#605a48', cargo: '#5a4a36', systems: '#4f4a30', washroom: '#a8a084', engine: '#403c2e' }[k] || v[5]])])),
  planetSize() { return 4 + Story.day * 3; }
}));

// Venus: the landing site, the acid fields, the Key barracks, and the palace
defMap('venus', {
  rooms: {
    pad: [1, 1, 8, 8, 'LANDING SITE', '#a8742c'], swamp: [9, 3, 20, 6, 'ACID FIELDS', '#8a6a1e'], barracks: [21, 1, 30, 8, 'KEY BARRACKS', '#5a3a14'],
    steps: [24, 9, 26, 12, 'PALACE STEPS', '#b8902e'], hall: [10, 13, 31, 20, 'PALACE HALL', '#6b5320'], throne: [1, 10, 8, 20, 'THRONE ROOM', '#4a1a10']
  },
  doors: [[9, 15, 'hall'], [9, 16, 'hall'], [9, 17, 'hall']],
  planetSize() { return 0; },
  floor(g, x, y, room, px, py, base) {
    R(g, px, py, TS, TS, base);
    if (room === 'pad' || room === 'swamp') { const k = hash(x, y); if (k > 0.6) R(g, px + 2 + k * 8, py + 4, 4, 2, 'rgba(0,0,0,0.15)'); if (k < 0.15) R(g, px + 6, py + 9, 2, 2, '#c8e04a'); }
    else if (room === 'hall' || room === 'steps') { if ((x + y) % 2) R(g, px, py, TS, TS, 'rgba(255,214,110,0.12)'); R(g, px, py, TS, 1, 'rgba(0,0,0,0.2)'); R(g, px, py, 1, TS, 'rgba(0,0,0,0.2)'); if (room === 'hall' && y >= 16 && y <= 17) R(g, px, py, TS, TS, '#8e1b1b'); }
    else if (room === 'throne') { if (x >= 3 && x <= 6) R(g, px, py, TS, TS, '#7a1010'); if ((x + y) % 2) R(g, px, py, TS, TS, 'rgba(255,200,80,0.06)'); }
    else { R(g, px, py, TS, 1, 'rgba(0,0,0,0.25)'); if (y % 2) R(g, px + 8, py, 1, TS, 'rgba(0,0,0,0.25)'); else R(g, px, py, 1, TS, 'rgba(0,0,0,0.25)'); }
  },
  wall(g, x, y, px, py) {
    const below = y + 1 < MH ? GRID[y + 1][x] : null;
    if (below === 'hall' || below === 'throne' || below === 'steps') { R(g, px, py, TS, TS, '#5a3c10'); R(g, px, py + 2, TS, 1, '#8a6408'); R(g, px, py + 12, TS, 4, '#3a2608'); if (x % 3 === 0) R(g, px + 6, py + 4, 4, 6, '#ffd54f'); return; }
    if (below === 'barracks') { R(g, px, py, TS, TS, '#3a2410'); R(g, px, py + 12, TS, 4, '#2a1608'); return; }
    R(g, px, py, TS, TS, '#c07a24'); const k = hash(x * 3, y * 7); g.fillStyle = 'rgba(255,220,140,0.35)'; g.beginPath(); g.ellipse(px + 4 + k * 8, py + 6, 6, 2, 0, 0, TAU); g.fill();
    if (below) { R(g, px, py + 12, TS, 4, '#7a4a14'); }
  },
  door(g, x, y, r, px, py) { R(g, px, py, TS, TS, '#6b5320'); },
  furn() {
    F('ship5', 'crate', 2, 1, 3, 2, { label: 'The MASA Five' });
    F('acid1', 'acid', 11, 3, 2, 1); F('acid2', 'acid', 15, 5, 3, 1); F('acid3', 'acid', 18, 3, 1, 1); F('acid4', 'acid', 5, 6, 2, 1);
    F('hut1', 'keyhut', 22, 1, 2, 2); F('hut2', 'keyhut', 28, 1, 2, 2); F('hut3', 'keyhut', 22, 6, 2, 2); F('hut4', 'keyhut', 28, 6, 2, 2);
    F('spears1', 'spears', 25, 1, 2, 1, { label: 'Spear rack' }); F('brz1', 'brazier', 26, 4, 1, 1, { solid: false });
    F('pil1', 'pillar', 12, 13, 1, 1); F('pil2', 'pillar', 17, 13, 1, 1); F('pil3', 'pillar', 22, 13, 1, 1); F('pil4', 'pillar', 28, 13, 1, 1);
    F('pil5', 'pillar', 12, 20, 1, 1); F('pil6', 'pillar', 17, 20, 1, 1); F('pil7', 'pillar', 22, 20, 1, 1); F('pil8', 'pillar', 28, 20, 1, 1);
    F('ban1', 'banner', 14, 13, 1, 1, { solid: false }); F('ban2', 'banner', 20, 13, 1, 1, { solid: false }); F('ban3', 'banner', 26, 13, 1, 1, { solid: false });
    F('brz2', 'brazier', 10, 14, 1, 1, { solid: false }); F('brz3', 'brazier', 10, 19, 1, 1, { solid: false });
    const bd = F('bigdoor', 'bigdoor', 9, 15, 1, 3, { label: 'The great door' }); SPOTS.bigdoor = { id: 'bigdoor', x: 10 * TS + 8, y: 16 * TS + 10, label: 'The great door', f: bd };
    F('throneseat', 'keythrone', 3, 11, 3, 3, { solid: true });
    F('brz4', 'brazier', 1, 11, 1, 1, { solid: false }); F('brz5', 'brazier', 7, 11, 1, 1, { solid: false });
    F('ban4', 'banner', 2, 10, 1, 1, { solid: false }); F('ban5', 'banner', 6, 10, 1, 1, { solid: false });
  }
});
