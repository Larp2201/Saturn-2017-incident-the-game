// ================= 3D LEVEL: turns the tile map into walls, floors, ceilings, lights and doors =================
const LV = {
  mesh: null, sig: '', lights: [], doors: [], windows: [],
  roomH(r) { const h = MAP.h3 && MAP.h3[r]; return h != null ? h : 3.2; },
  tileH(x, y) { const r = isFloor(x, y) ? GRID[y][x] : null; if (!r) return 0; const d = this.doorAt(x, y); return d ? Math.min(d.h, this.roomH(r)) : this.roomH(r); },
  doorAt(x, y) { return this.doorMap ? this.doorMap.get(x + ',' + y) : null; },
  build() {
    const sig = [MAP.id, Ship.damaged, Ship.pod1, Ship.pod2, FURN.filter(f => f.on === false).map(f => f.id).join(','), FURN.filter(f => f.dead || f.empty || f.turned || f.off).map(f => f.id + (f.off ? 'o' : '')).join(',')].join('|');
    if (sig === this.sig && this.mesh) return;
    this.sig = sig;
    // doors: group door tiles into doorways
    this.doorMap = new Map(); this.doors = [];
    const D = (MAP.doors3 || DOORS.map(([x, y]) => ({ x, y }))).map(d => Object.assign({}, d));
    const seen = new Set();
    for (const d of D) {
      const k = d.x + ',' + d.y; if (seen.has(k)) continue;
      const vert = isFloor(d.x, d.y - 1) && isFloor(d.x, d.y + 1); // passage runs north-south, panel spans east-west
      const group = [d]; seen.add(k);
      for (const e of D) { const ke = e.x + ',' + e.y; if (seen.has(ke)) continue; if (vert ? (e.y === d.y && Math.abs(e.x - d.x) === 1) : (e.x === d.x && Math.abs(e.y - d.y) === 1)) { group.push(e); seen.add(ke); } }
      const xs = group.map(g => g.x), ys = group.map(g => g.y), dr = { tiles: group, vert, x0: Math.min(...xs), x1: Math.max(...xs) + 1, y0: Math.min(...ys), y1: Math.max(...ys) + 1, h: d.h || 2.4, vent: !!d.vent, open: 0, kind: d.vent ? 'grate' : 'door' };
      this.doors.push(dr); for (const g of group) this.doorMap.set(g.x + ',' + g.y, dr);
    }
    const m = new Mesh(), W1 = [1, 1, 1], T = TS * U3; // 2m tiles
    const winSet = new Set((MAP.win3 || []).map(([x, y]) => x + ',' + y));
    this.windows = [];
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const r = isFloor(x, y) ? GRID[y][x] : null; if (!r) continue;
      const x0 = x * T, z0 = y * T, x1 = x0 + T, z1 = z0 + T, h = this.tileH(x, y), S3 = (MAP.style3 && MAP.style3[r]) || {};
      const fcol = S3.tint ? RGB3(S3.tint) : W1;
      m.quad([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], S3.floor || 'floor', 1, 1, fcol);
      const isLight = !this.doorAt(x, y) && S3.lights !== false && ((x + (S3.lo || 0)) % 3 === 1 && (y + (S3.lo || 0)) % 3 === 1);
      m.quad([x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1], isLight ? 'light' : (S3.ceil || 'ceil'), 1, 1, isLight ? (S3.lightTint ? RGB3(S3.lightTint) : W1) : fcol);
      // four sides
      for (const [dx, dy, a, b] of [[0, -1, [x0, z0], [x1, z0]], [0, 1, [x1, z1], [x0, z1]], [-1, 0, [x0, z1], [x0, z0]], [1, 0, [x1, z0], [x1, z1]]]) {
        const nx = x + dx, ny = y + dy, nf = isFloor(nx, ny), nh = nf ? this.tileH(nx, ny) : 0;
        const wallT = S3.wall || 'wall';
        if (!nf) {
          if (winSet.has(nx + ',' + ny)) { // a window: low wall, glass opening, top wall
            m.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0.9, b[1]], [a[0], 0.9, a[1]], wallT, 1, 0.45, fcol);
            m.quad([a[0], 2.4, a[1]], [b[0], 2.4, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], wallT, 1, (h - 2.4) / T, fcol);
            this.windows.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, dx, dy });
            // window sill and frame
            const ox = dx * 0.06, oz = dy * 0.06;
            m.quad([a[0] + ox, 0.9, a[1] + oz], [b[0] + ox, 0.9, b[1] + oz], [b[0] - ox * 3, 0.9, b[1] - oz * 3], [a[0] - ox * 3, 0.9, a[1] - oz * 3], 'metal', 1, 0.1, W1);
            continue;
          }
          m.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], wallT, 1, h / T, fcol);
          // skirting
          m.quad([a[0] - dx * 0.001, 0, a[1] - dy * 0.001], [b[0] - dx * 0.001, 0, b[1] - dy * 0.001], [b[0] - dx * 0.001, 0.15, b[1] - dy * 0.001], [a[0] - dx * 0.001, 0.15, a[1] - dy * 0.001], 'rubber', 1, 0.08, W1);
        } else if (nh < h) { // step wall above a lower neighbour (doorway headers, vents)
          m.quad([a[0], nh, a[1]], [b[0], nh, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], this.doorAt(nx, ny) && !this.doorAt(x, y) ? 'metal' : wallT, 1, (h - nh) / T, fcol);
        }
      }
    }
    // door frames (hazard trim around each doorway)
    for (const dr of this.doors) {
      const x0 = dr.x0 * T, x1 = dr.x1 * T, z0 = dr.y0 * T, z1 = dr.y1 * T, h = dr.h, mid = dr.vert ? (z0 + z1) / 2 : (x0 + x1) / 2;
      if (dr.vert) { m.box(x0, 0, mid - 0.25, x0 + 0.18, h, mid + 0.25, 'hazard', W1); m.box(x1 - 0.18, 0, mid - 0.25, x1, h, mid + 0.25, 'hazard', W1); m.box(x0, h - 0.15, mid - 0.25, x1, h, mid + 0.25, 'metal', W1); }
      else { m.box(mid - 0.25, 0, z0, mid + 0.25, h, z0 + 0.18, 'hazard', W1); m.box(mid - 0.25, 0, z1 - 0.18, mid + 0.25, h, z1, 'hazard', W1); m.box(mid - 0.25, h - 0.15, z0, mid + 0.25, h, z1, 'metal', W1); }
    }
    for (const f of FURN) if (f.on !== false || f.kind === 'stonedoor') furnMesh(m, f);
    if (MAP.extra3) MAP.extra3(m);
    this.mesh = m.upload();
    // lights: one on each ceiling light panel, coloured per room
    this.lights = [];
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const r = isFloor(x, y) ? GRID[y][x] : null; if (!r || this.doorAt(x, y)) continue;
      const S3 = (MAP.style3 && MAP.style3[r]) || {};
      if (S3.lights === false || !((x + (S3.lo || 0)) % 3 === 1 && (y + (S3.lo || 0)) % 3 === 1)) continue;
      const c = RGB3(S3.light || '#ffe9c4'), k = S3.bright || 1.1;
      this.lights.push({ x: (x + 0.5) * T, y: this.tileH(x, y) - 0.3, z: (y + 0.5) * T, c: [c[0] * k, c[1] * k, c[2] * k], r: S3.radius || 9, room: r });
    }
    for (const L of (MAP.lights3 ? MAP.lights3() : [])) this.lights.push(L);
    // door panels
    this.doorMesh = new Mesh().box(-0.5, 0, -0.07, 0.5, 1, 0.07, { side: 'door', top: 'metal' }, W1).upload();
    this.grateMesh = new Mesh().box(-0.5, 0, -0.05, 0.5, 1, 0.05, 'grate', W1).upload();
  },
  updateDoors(dt) {
    const who = World.allActors().filter(a => a.vis !== false);
    for (const dr of this.doors) {
      const cx = (dr.x0 + dr.x1) / 2 * TS, cy = (dr.y0 + dr.y1) / 2 * TS;
      const locked = dr.tiles.some(t => Ship.blocked.has(t.x + ',' + t.y));
      let near = false; if (!locked) for (const a of who) if (Math.abs(a.x - cx) < 30 && Math.abs(a.y - 6 - cy) < 30) near = true;
      if (!locked && Combat.active) for (const e of Combat.en) if (Math.abs(e.x - cx) < 24 && Math.abs(e.y - cy) < 24) near = true;
      const was = dr.open; dr.open = clamp(dr.open + (near ? 3 : -2) * dt, 0, 1); dr.locked = locked;
      if (was === 0 && dr.open > 0 && !dr.vent && World.player && dist(World.player.x, World.player.y, cx, cy) < 60) Snd.noise(0.25, 0.05, 900);
    }
  }
};
