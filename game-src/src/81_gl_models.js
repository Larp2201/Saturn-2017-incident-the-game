// ================= 3D MODELS: crew, keys, guns, furniture, the ship and planets =================
// Models face +X. A person is ~1.75m tall with their feet at y = 0.
const RGB3 = (h) => hexRGB(h);
const PEOPLE = {
  callum: { cap: [1.66, 1.85, 0.135], boots: '#cfd3d8' },
  boyd: { cap: [1.64, 1.87, 0.145], boots: '#cfd3d8' },
  chris: { cap: [1.68, 1.84, 0.13], boots: '#cfd3d8' },
  anthony: { cap: [1.68, 1.85, 0.135], boots: '#cfd3d8' },
  ahmed: { cap: [1.64, 1.9, 0.15], boots: '#cfd3d8' },
  thommas: { cap: [1.66, 1.86, 0.14], boots: '#cfd3d8' }, marcus: { cap: [1.67, 1.84, 0.135], boots: '#cfd3d8' },
  meshach: { cap: [1.7, 1.8, 0.125], suit: '#7b2b93', boots: '#2a1a30', glove: '#5a3a26' }, olly: { cap: [1.66, 1.86, 0.14], suit: '#f39c34', boots: '#5d4037' },
  masa: { cap: [1.68, 1.84, 0.13], suit: '#2c3e7a', boots: '#1a1a1a', glove: '#e6b99a' }, anchor: { cap: [1.66, 1.86, 0.135], suit: '#22346a', boots: '#1a1a1a', glove: '#e9be9c' },
  keyahmed: { face: 'ahmed', cap: [1.64, 1.9, 0.15], suit: '#7a4a9a', boots: '#3a2050', glove: '#ffd54f' }
};
// low-res textures for the crew, painted from the original video (FACES in 79_faces.js)
{
  const px = (t, w, h, get) => { const bw = t.s / w, bh = t.s / h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = get(x, y); if (c) t.C(Math.floor(x * bw), Math.floor(y * bh), Math.ceil(bw) + 1, Math.ceil(bh) + 1, c); } };
  const face = (id, fn) => (t) => {
    const F = FACES[id], b = atob(F.d); t.fill('#000', 0.12, 128);
    px(t, F.w, F.h, (x, y) => { const i = (y * F.w + x) * 3; let r = b.charCodeAt(i), g = b.charCodeAt(i + 1), bl = b.charCodeAt(i + 2); if (fn) [r, g, bl] = fn(r, g, bl, x, y); return `rgb(${r},${g},${bl})`; });
  };
  const side = (id) => (t) => {
    const F = FACES[id], H = hexRGB(F.hair), S = hexRGB(F.skin), c = (v, k) => `rgb(${Math.round(v[0] * 255 * k)},${Math.round(v[1] * 255 * k)},${Math.round(v[2] * 255 * k)})`;
    t.fill(c(S, 1), 0.12, 128);
    px(t, 12, 16, (x, y) => { const hair = y < 6 + (x > 8 ? 2 : 0) || (x > 9 && y < 10); if (hair) return c(H, 0.85 + 0.3 * hash(x, y)); if (x >= 4 && x <= 6 && y >= 7 && y <= 10) return c(S, 0.85); return c(S, 0.95 + 0.08 * hash(x + 3, y)); });
  };
  const suit = (fn) => (t) => { t.fill('#e9e9e5', 0.18, 128); px(t, 32, 32, (x, y) => { const f = fn(x, y); if (f) return f; const k = 0.9 + 0.1 * hash(x >> 1, y >> 1) - ((x * 7 + y * 3) % 11 === 0 ? 0.08 : 0); const v = Math.round(233 * k); return `rgb(${v},${v},${Math.round(v * 0.98)})`; }); };
  const flag = (x, y, x0, y0) => { const fx = x - x0, fy = y - y0; if (fx < 0 || fy < 0 || fx > 8 || fy > 5) return null; if (fx < 4 && fy < 3) return (fx + fy) % 2 ? '#e8ecf5' : '#22336b'; return fy % 2 ? '#f2f2f2' : '#c62828'; };
  const patch = (x, y, cx, cy) => { const d = Math.hypot(x - cx, y - cy); if (d > 3.6) return null; if (Math.abs((x - cx) - (y - cy) * -0.8) < 0.9 && d > 1) return '#d32f2f'; if (d < 1.4 && (x + y) % 2) return '#ffffff'; return '#1b3f9e'; };
  const add = [];
  for (const id of ['callum', 'boyd', 'chris', 'anthony', 'ahmed', 'thommas', 'marcus', 'meshach', 'masa', 'anchor', 'olly']) { add.push(['face_' + id, face(id)]); add.push(['side_' + id, side(id)]); }
  add.push(['face_keyahmed', face('ahmed', (r, g, b, x, y) => { if (y === 21 && (x === 6 || x === 7 || x === 16 || x === 17)) return [255, 40, 40]; const l = (r * 0.3 + g * 0.59 + b * 0.11) / 255 * 1.6 + 0.15; return [Math.min(255, 255 * l), Math.min(255, 196 * l), Math.min(255, 60 * l)]; })]);
  add.push(['side_keyahmed', (t) => { side('ahmed')(t); t.d.fillStyle = 'rgba(224,176,48,0.55)'; t.d.fillRect(t.x, t.y, t.s, t.s); }]);
  add.push(['hair', (t) => { t.fill('#ffffff', 0.08, 128); px(t, 16, 16, (x, y) => { const v = Math.round(255 * (0.78 + 0.22 * hash(x, y * 3))); return `rgb(${v},${v},${v})`; }); }]);
  add.push(['suitF', suit((x, y) => flag(x, y, 20, 5) || patch(x, y, 9, 9) || ((y === 26 || y === 27) && ((x >= 8 && x <= 11) || (x >= 20 && x <= 23)) ? '#1c2f66' : null) || (x === 15 && y > 2 && y < 24 ? '#c9c9c4' : null) || (y >= 30 ? '#b8bcc2' : null))]);
  add.push(['suitB', suit((x, y) => (y >= 30 ? '#b8bcc2' : null))]);
  add.push(['suitS', suit((x, y) => (y % 8 === 7 ? '#cfcfca' : null))]);
  add.push(['suitLeg', suit((x, y) => (y === 13 || y === 15 ? '#c4c4bf' : y >= 29 ? '#d8d8d4' : null))]);
  add.push(['boot', (t) => { t.fill('#d0d4d8', 0.3, 128); px(t, 16, 16, (x, y) => (y >= 13 ? '#3a3f47' : y === 6 ? '#9aa1aa' : null)); }]);
  add.push(['glove', (t) => { t.fill('#dfe2e6', 0.2, 128); px(t, 16, 16, (x, y) => (y < 3 ? '#1c2f66' : (x + y) % 5 === 0 ? '#c7cbd0' : null)); }]);
  Atlas.tiles.push(...add);
}
// a box whose every face shows its tile exactly once (faces: px = +X front of a person, nx back, pz/nz sides, py top, ny bottom)
Mesh.prototype.tbox = function (x0, y0, z0, x1, y1, z1, T, col = [1, 1, 1]) {
  const q = (a, b, c, d, tile, n) => { const t = TILE[tile] || TILE.plain; const U = 0.999; this.vert(a, n, [0, U], t, col); this.vert(b, n, [U, U], t, col); this.vert(c, n, [U, 0], t, col); this.vert(a, n, [0, U], t, col); this.vert(c, n, [U, 0], t, col); this.vert(d, n, [0, 0], t, col); };
  q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], T.px || T.all, [1, 0, 0]);
  q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], T.nx || T.all, [-1, 0, 0]);
  q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], T.pz || T.all, [0, 0, 1]);
  q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], T.nz || T.all, [0, 0, -1]);
  q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], T.py || T.all, [0, 1, 0]);
  q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], T.ny || T.all, [0, -1, 0]);
  return this;
};
const SHOULDER3 = 0.265;
const Models = {
  people: {}, cache: {},
  // blocky crew: textured boxes with their real faces on the front of the head
  person(id) {
    if (this.people[id]) return this.people[id];
    const P = PEOPLE[id] || PEOPLE.callum, fid = P.face || id, F = FACES[fid] || FACES.callum, hair = hexRGB(F.hair), suitC = P.suit ? hexRGB(P.suit) : [1, 1, 1];
    const boots = hexRGB(P.boots || '#cfd3d8'), glove = P.glove ? hexRGB(P.glove) : [1, 1, 1], key = id === 'keyahmed';
    const torso = new Mesh(), head = new Mesh(), armL = new Mesh(), armR = new Mesh(), legL = new Mesh(), legR = new Mesh();
    torso.tbox(-0.13, 0.84, -0.23, 0.13, 1.44, 0.23, { px: 'suitF', nx: 'suitB', pz: 'suitS', nz: 'suitS', py: 'suitS', ny: 'suitS' }, suitC);
    torso.tbox(-0.25, 0.96, -0.17, -0.13, 1.38, 0.17, { all: 'metal' }, key ? [0.5, 0.35, 0.2] : [0.85, 0.86, 0.9]); // life-support pack
    torso.tbox(-0.12, 1.43, -0.135, 0.12, 1.5, 0.135, { all: 'plain' }, key ? [0.6, 0.45, 0.1] : [0.11, 0.17, 0.36]); // neck ring
    const fT = 'face_' + (key ? 'keyahmed' : fid), sT = 'side_' + (key ? 'keyahmed' : fid);
    head.tbox(-0.12, 1.49, -0.12, 0.13, 1.81, 0.12, { px: fT, nx: 'hair', pz: sT, nz: sT, py: 'hair', ny: 'plain' }, [1, 1, 1]);
    const cap = P.cap || [1.66, 1.85, 0.135];
    head.tbox(-0.145, cap[0], -cap[2], 0.1, cap[1], cap[2], { all: 'hair' }, hair);
    head.tbox(-0.14, 1.52, -0.115, -0.125, cap[0], 0.115, { all: 'hair' }, hair); // back of the head
    for (const [m, s] of [[armL, -1], [armR, 1]]) {
      m.tbox(-0.07, 0.92, s * SHOULDER3 - 0.07, 0.07, 1.44, s * SHOULDER3 + 0.07, { all: 'suitS' }, suitC);
      m.tbox(-0.06, 0.8, s * SHOULDER3 - 0.06, 0.07, 0.93, s * SHOULDER3 + 0.06, { all: 'glove' }, glove);
    }
    for (const [m, s] of [[legL, -1], [legR, 1]]) {
      m.tbox(-0.09, 0.12, s * 0.1 - 0.085, 0.09, 0.86, s * 0.1 + 0.085, { all: 'suitLeg' }, suitC);
      m.tbox(-0.1, 0, s * 0.1 - 0.09, 0.15, 0.14, s * 0.1 + 0.09, { all: 'boot' }, boots);
    }
    const o = { torso: torso.upload(), head: head.upload(), armL: armL.upload(), armR: armR.upload(), legL: legL.upload(), legR: legR.upload() };
    return this.people[id] = o;
  },
  key() {
    if (this.cache.key) return this.cache.key;
    const m = new Mesh(), gold = [1, 1, 1];
    m.add(new Mesh().torus(0.17, 0.055, 14, 6, 'gold', gold), M4.T(0, 0.25, 0));
    m.box(-0.035, -0.32, -0.035, 0.035, 0.1, 0.035, 'gold', gold);
    m.box(0.035, -0.3, -0.03, 0.13, -0.24, 0.03, 'gold', gold); m.box(0.035, -0.19, -0.03, 0.1, -0.14, 0.03, 'gold', gold);
    m.box(-0.07, 0.1, -0.04, 0.07, 0.14, 0.04, 'gold', gold);
    for (const s of [-1, 1]) { m.sphere(s * 0.06, 0.28, 0.045, 0.035, 0.04, 0.02, 8, 5, 'glowW', [1, 1, 1]); m.sphere(s * 0.06, 0.28, 0.06, 0.015, 0.02, 0.012, 6, 4, 'glowR', [1, 1, 1]); }
    return this.cache.key = m.upload();
  },
  // things you hold, built in view space (x right, y up, -z forward)
  gun(name) {
    if (this.cache['gun_' + name]) return this.cache['gun_' + name];
    const m = new Mesh();
    gunBody(m, name);
    m.tbox(-0.045, -0.1, -0.03, 0.045, -0.01, 0.06, { all: 'glove' }, [1, 1, 1]);
    m.add(new Mesh().tbox(-0.06, 0, -0.06, 0.06, 0.36, 0.06, { all: 'suitS' }, [1, 1, 1]), M4.chain(M4.T(0.0, -0.08, 0.05), M4.RX(Math.PI / 2 - 0.1)));
    return this.cache['gun_' + name] = m.upload();
  },
  // the same gun on its own (no glove), for guns held by other people or lying on the floor
  gunW(name) {
    if (this.cache['gunw_' + name]) return this.cache['gunw_' + name];
    const m = new Mesh(); gunBody(m, name); return this.cache['gunw_' + name] = m.upload();
  },
  _gunOld(name) {
    const m = new Mesh(), dark = [0.25, 0.27, 0.3], wood = [0.55, 0.35, 0.2], steel = [0.6, 0.63, 0.68];
    if (name === 'shotgun') { m.box(-0.03, -0.03, -0.55, 0.03, 0.03, -0.05, 'metal', dark); m.add(new Mesh().cyl(0, -0.5, 0, 0.022, 0.022, 0.48, 8, 'metal', steel), M4.chain(M4.T(0, 0.035, -0.07), M4.RX(-Math.PI / 2))); m.box(-0.035, -0.06, -0.3, 0.035, -0.02, -0.15, 'wood', wood); m.box(-0.035, -0.12, -0.05, 0.035, 0.0, 0.18, 'wood', wood); }
    else if (name === 'freeze') { m.box(-0.04, -0.04, -0.4, 0.04, 0.04, 0.05, 'metal', [0.4, 0.5, 0.6]); for (let i = 0; i < 4; i++) m.add(new Mesh().torus(0.047, 0.006, 16, 6, 'glowB', [1, 1, 1]), M4.T(0, 0, -0.24 - i * 0.045)); m.add(new Mesh().cyl(0, 0, 0, 0.035, 0.05, 0.06, 12, 'metal', [0.75, 0.85, 0.95]), M4.chain(M4.T(0, 0, -0.4), M4.RX(-Math.PI / 2))); m.box(-0.03, -0.14, -0.02, 0.03, -0.04, 0.05, 'rubber', [0.3, 0.3, 0.3]); }
    else if (name === 'rocket') { m.add(new Mesh().cyl(0, -0.4, 0, 0.07, 0.07, 0.75, 10, 'metal', [0.35, 0.4, 0.3]), M4.chain(M4.T(0, 0, 0), M4.RX(-Math.PI / 2))); m.add(new Mesh().cyl(0, 0, 0, 0.06, 0.03, 0.08, 10, 'red', [1, 1, 1]), M4.chain(M4.T(0, 0, -0.45), M4.RX(-Math.PI / 2))); m.box(-0.025, -0.15, -0.05, 0.025, -0.05, 0.02, 'rubber', [0.3, 0.3, 0.3]); }
    else if (name === 'wrench') { m.box(-0.02, -0.02, -0.4, 0.02, 0.02, 0.05, 'metal', steel); m.box(-0.05, -0.02, -0.48, 0.05, 0.02, -0.4, 'metal', steel); m.box(-0.012, -0.03, -0.5, 0.012, 0.03, -0.44, 'metal', dark); m.box(-0.025, -0.025, -0.02, 0.025, 0.025, 0.08, 'rubber', [0.7, 0.15, 0.15]); }
    else if (name === 'flashlight') { m.tbox(-0.026, -0.026, -0.2, 0.026, 0.026, 0.03, { all: 'metal' }, dark); m.tbox(-0.038, -0.038, -0.26, 0.038, 0.038, -0.195, { all: 'metal' }, [0.4, 0.42, 0.46]); m.tbox(-0.03, -0.03, -0.264, 0.03, 0.03, -0.258, { all: 'glowW' }, [1, 1, 1]); m.tbox(-0.008, 0.026, -0.12, 0.008, 0.036, -0.06, { all: 'red' }, [1, 1, 1]); }
    else if (name === 'blaster') {
      m.add(new Mesh().cyl(0, -0.2, 0, 0.045, 0.045, 0.32, 10, 'metal', [0.3, 0.33, 0.4]), M4.RX(-Math.PI / 2));
      m.add(new Mesh().cyl(0, 0, 0, 0.03, 0.022, 0.16, 10, 'metal', steel), M4.chain(M4.T(0, 0.0, -0.3), M4.RX(-Math.PI / 2)));
      for (const sx of [-1, 1]) m.box(sx * 0.044, -0.012, -0.3, sx * 0.05, 0.012, -0.06, 'glowB', [1, 1, 1]);
      m.box(-0.012, 0.044, -0.3, 0.012, 0.05, -0.06, 'glowB', [1, 1, 1]);
      m.add(new Mesh().cyl(0, 0, 0, 0.03, 0.03, 0.012, 12, 'glowB', [1, 1, 1]), M4.chain(M4.T(0, 0, -0.462), M4.RX(-Math.PI / 2)));
      m.box(-0.03, -0.14, -0.02, 0.03, -0.03, 0.05, 'rubber', [0.3, 0.3, 0.3]);
    }
    else if (name === 'minigun') {
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; m.add(new Mesh().cyl(0, 0, 0, 0.014, 0.014, 0.5, 6, 'metal', steel), M4.chain(M4.T(Math.cos(a) * 0.04, Math.sin(a) * 0.04, -0.12), M4.RX(-Math.PI / 2))); }
      for (const z of [-0.2, -0.45]) m.add(new Mesh().cyl(0, 0, 0, 0.065, 0.065, 0.03, 12, 'metal', dark), M4.chain(M4.T(0, 0, z), M4.RX(-Math.PI / 2)));
      m.add(new Mesh().cyl(0, -0.1, 0, 0.08, 0.08, 0.2, 12, 'metal', [0.35, 0.37, 0.4]), M4.RX(-Math.PI / 2));
      m.box(-0.07, -0.16, -0.06, 0.0, -0.06, 0.08, 'metal', [0.5, 0.42, 0.2]);
      m.box(-0.03, -0.14, 0.0, 0.03, -0.04, 0.07, 'rubber', [0.3, 0.3, 0.3]);
    }
    return m;
  },
  // the MASA-1 seen from outside (nose towards +X), ~12m long
  ship() {
    if (this.cache.ship) return this.cache.ship;
    const m = new Mesh(), w = [1, 1, 1];
    m.add(new Mesh().cyl(0, -4, 0, 1.4, 1.4, 8, 16, 'hull', w), M4.RZ(-Math.PI / 2));
    m.add(new Mesh().cyl(0, 4, 0, 1.4, 0.2, 3, 16, 'hull', w), M4.RZ(-Math.PI / 2));
    m.add(new Mesh().cyl(0, 6.3, 0, 0.75, 0.25, 0.6, 12, 'glass', w, false), M4.RZ(-Math.PI / 2));
    for (const s of [-1, 1]) { m.box(-3, -0.2, s * 1.3, 1, 0.2, s * 3.6, 'hull', w); m.box(-3.4, -0.4, s * 3.4, -1, 0.4, s * 3.9, 'red', w); }
    m.box(-3.5, 1.2, -0.1, 0, 2.6, 0.1, 'hull', w);
    for (const [y, z] of [[0.6, 0.6], [0.6, -0.6], [-0.6, 0.6], [-0.6, -0.6]]) { m.add(new Mesh().cyl(0, 0, 0, 0.5, 0.35, 1, 10, 'metal', [0.6, 0.6, 0.65]), M4.chain(M4.T(-4, y, z), M4.RZ(Math.PI / 2))); m.add(new Mesh().cyl(0, 0, 0, 0.3, 0.3, 0.05, 10, 'glowO', w), M4.chain(M4.T(-5.02, y, z), M4.RZ(Math.PI / 2))); }
    for (let i = 0; i < 6; i++) m.box(-2 + i * 1.1, 0.7, 1.32, -1.5 + i * 1.1, 1.0, 1.42, 'glowB', w);
    return this.cache.ship = m.upload();
  },
  pod() {
    if (this.cache.pod) return this.cache.pod;
    const m = new Mesh(), w = [1, 1, 1];
    m.sphere(0, 0, 0, 0.9, 0.75, 0.75, 12, 8, 'hull', w); m.sphere(0.55, 0.15, 0, 0.35, 0.3, 0.45, 10, 6, 'glass', w);
    m.add(new Mesh().cyl(0, 0, 0, 0.35, 0.25, 0.35, 10, 'glowO', w), M4.chain(M4.T(-0.85, 0, 0), M4.RZ(Math.PI / 2)));
    return this.cache.pod = m.upload();
  }
};

// ---- furniture: each map furniture kind becomes a little 3D model added to the level mesh ----
// f is in map pixels; x0..x1 / z0..z1 are metres.
function furnMesh(m, f) {
  const x0 = f.x * U3, z0 = f.y * U3, x1 = (f.x + f.w) * U3, z1 = (f.y + f.h) * U3, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, W1 = [1, 1, 1];
  const col = f.color ? RGB3(f.color) : W1, inset = 0.12;
  const K = f.kind;
  if (K === 'none' || K === 'vent' && false) return;
  switch (K) {
    case 'bed': m.box(x0 + inset, 0, z0 + inset, x1 - inset, 0.45, z1 - inset, 'metal', [0.7, 0.72, 0.76]); m.box(x0 + inset + 0.05, 0.45, z0 + inset + 0.05, x1 - inset - 0.05, 0.62, z1 - inset - 0.05, 'fabric', col); m.box(x0 + inset + 0.1, 0.62, z0 + inset + 0.1, x0 + 0.7, 0.75, z1 - inset - 0.1, 'fabric', [0.95, 0.95, 0.95]); m.box(x0 + inset, 0, z0 + inset, x1 - inset, 1.6, z0 + inset + 0.08, 'metal', [0.6, 0.62, 0.66]); break;
    case 'console': case 'labscan': { const h = 1.0; m.box(x0 + inset, 0, z0 + inset, x1 - inset, h, z1 - 0.3, 'metal', W1); m.box(x0 + inset, h - 0.02, z0 + inset, x1 - inset, h + 0.5, z0 + inset + 0.12, 'metal', W1); m.quad([x0 + inset + 0.08, h + 0.05, z0 + inset + 0.125], [x1 - inset - 0.08, h + 0.05, z0 + inset + 0.125], [x1 - inset - 0.08, h + 0.45, z0 + inset + 0.125], [x0 + inset + 0.08, h + 0.45, z0 + inset + 0.125], f.red ? 'screenR' : 'screen', 1, 1, W1); m.box(x0 + inset + 0.1, h, z0 + 0.4, x1 - inset - 0.1, h + 0.05, z1 - 0.32, 'screen', [0.5, 0.6, 0.7]); break; }
    case 'panel': m.box(x0 + inset, 0.2, z0, x1 - inset, 2.2, z0 + 0.25, 'metal', W1); m.box(x0 + inset + 0.1, 0.4, z0 + 0.25, x1 - inset - 0.1, 2.0, z0 + 0.28, 'screen', [0.6, 0.6, 0.6]); for (let i = 0; i < 6; i++) m.add(new Mesh().cyl(0, 0, 0, 0.03, 0.03, 0.6, 6, 'red', [0.3 + i * 0.1, 0.4, 0.9 - i * 0.1], false), M4.chain(M4.T(x0 + 0.4 + i * 0.5, 2.25, z0 + 0.15), M4.RZ(0.2))); break;
    case 'reactor': m.cyl(cx, 0, cz, w / 2 - 0.1, w / 2 - 0.1, 0.3, 12, 'metal', W1); m.cyl(cx, 0.3, cz, w / 2 - 0.35, w / 2 - 0.35, 2.2, 12, 'glowG', W1, false); for (let i = 0; i < 4; i++) m.cyl(cx, 0.4 + i * 0.6, cz, w / 2 - 0.25, w / 2 - 0.25, 0.08, 12, 'pipe', W1); m.cyl(cx, 2.5, cz, w / 2 - 0.1, w / 2 - 0.3, 0.4, 12, 'metal', W1); break;
    case 'gen': m.box(x0 + inset, 0, z0 + inset, x1 - inset, 1.5, z1 - inset, 'metal', [0.75, 0.7, 0.6]); m.box(x0 + 0.4, 1.5, z0 + 0.4, x1 - 0.4, 1.9, z1 - 0.4, 'pipe', W1); m.quad([x0 + 0.5, 0.5, z1 - inset + 0.005], [x1 - 0.5, 0.5, z1 - inset + 0.005], [x1 - 0.5, 1.2, z1 - inset + 0.005], [x0 + 0.5, 1.2, z1 - inset + 0.005], Ship.dark ? 'screenR' : 'screen', 1, 1, W1); m.box(x0 + inset - 0.02, 0.1, z0 + inset, x0 + inset, 1.4, z1 - inset, 'hazard', W1); break;
    case 'crate': m.box(x0 + inset, 0, z0 + inset, x1 - inset, Math.min(w, 1.5), z1 - inset, 'crate', W1); break;
    case 'locker': m.box(x0 + 0.05, 0, z0 + 0.05, x1 - 0.05, 2.1, z1 - 0.05, 'metal', [0.55, 0.65, 0.75]); m.box(x0 + 0.06, 1.0, z1 - 0.06, x1 - 0.06, 1.04, z1 - 0.04, 'metal', [0.3, 0.3, 0.3]); break;
    case 'plants': m.box(x0 + inset, 0, z0 + inset, x1 - inset, 0.7, z1 - inset, 'metal', [0.5, 0.55, 0.5]); m.box(x0 + inset + 0.05, 0.7, z0 + inset + 0.05, x1 - inset - 0.05, 0.75, z1 - inset - 0.05, 'rock', [0.5, 0.35, 0.2]); for (let i = 0; i < Math.round(w * 3); i++) m.sphere(x0 + 0.3 + i * (w - 0.6) / Math.max(1, Math.round(w * 3) - 1), 0.95 + hash(i, 5) * 0.2, cz + (hash(i, 6) - 0.5) * 0.6, 0.22, 0.3, 0.22, 7, 5, 'plant', W1); m.box(x0 + inset, 2.3, z0 + inset, x1 - inset, 2.4, z1 - inset, 'light', [1, 0.8, 1]); break;
    case 'labtable': m.box(x0 + inset, 0.85, z0 + inset, x1 - inset, 0.95, z1 - inset, 'tiles', W1); m.box(x0 + 0.2, 0, z0 + 0.2, x1 - 0.2, 0.85, z1 - 0.2, 'metal', W1); for (let i = 0; i < 3; i++) m.cyl(x0 + 0.5 + i * 0.5, 0.95, cz, 0.06, 0.04, 0.22, 8, 'glass', W1); break;
    case 'o2': m.cyl(cx, 0, cz, Math.min(w, d) / 2 - 0.08, Math.min(w, d) / 2 - 0.08, 2.0, 12, 'pipe', [0.6, 0.85, 1]); m.sphere(cx, 2.0, cz, Math.min(w, d) / 2 - 0.08, 0.3, Math.min(w, d) / 2 - 0.08, 12, 5, 'pipe', [0.6, 0.85, 1], 0, 0.5); break;
    case 'counter': m.box(x0, 0, z0 + 0.05, x1, 0.92, z1 - 0.05, 'metal', W1); m.box(x0, 0.92, z0, x1, 0.98, z1, 'tiles', [0.9, 0.9, 0.85]); m.box(x0 + 0.3, 0.98, cz - 0.25, x0 + 0.9, 1.05, cz + 0.25, 'metal', [0.2, 0.2, 0.2]); m.box(x0, 1.7, z0, x1, 2.3, z0 + 0.4, 'metal', [0.8, 0.8, 0.82]); break;
    case 'fridge': m.box(x0 + 0.05, 0, z0 + 0.05, x1 - 0.05, 2.0, z1 - 0.05, 'metal', [0.9, 0.92, 0.95]); m.box(x1 - 0.06, 0.9, z0 + 0.4, x1 - 0.03, 1.5, z0 + 0.45, 'metal', [0.3, 0.3, 0.3]); break;
    case 'chesstable': m.box(x0 + 0.3, 0.72, z0 + inset, x1 - 0.3, 0.8, z1 - inset, 'wood', W1); m.cyl(cx, 0, cz, 0.08, 0.08, 0.72, 8, 'metal', W1); m.box(cx - 0.3, 0.8, cz - 0.3, cx + 0.3, 0.82, cz + 0.3, 'chess', W1); for (let i = 0; i < 8; i++) m.cyl(cx - 0.25 + (i % 4) * 0.16, 0.82, cz + (i < 4 ? -0.22 : 0.22), 0.03, 0.02, 0.08, 6, 'plain', i < 4 ? [0.1, 0.1, 0.1] : [0.95, 0.95, 0.95]); break;
    case 'table': m.box(x0 + 0.2, 0.72, z0 + inset, x1 - 0.2, 0.8, z1 - inset, 'wood', W1); m.box(cx - 0.06, 0, cz - 0.06, cx + 0.06, 0.72, cz + 0.06, 'metal', W1); break;
    case 'tank': m.cyl(cx, 0, cz, w / 2 - 0.12, w / 2 - 0.12, 2.6, 12, 'pipe', [0.55, 0.75, 0.55]); m.cyl(cx, 2.6, cz, w / 2 - 0.12, 0.2, 0.4, 12, 'pipe', [0.55, 0.75, 0.55]); m.box(cx - 0.3, 1.0, z1 - 0.18, cx + 0.3, 1.5, z1 - 0.12, 'hazard', W1); break;
    case 'chair': m.cyl(cx, 0, cz, 0.25, 0.08, 0.45, 8, 'metal', W1); m.box(cx - 0.3, 0.45, cz - 0.3, cx + 0.3, 0.55, cz + 0.3, 'rubber', [0.6, 0.15, 0.15]); m.box(cx + 0.2, 0.55, cz - 0.3, cx + 0.3, 1.3, cz + 0.3, 'rubber', [0.6, 0.15, 0.15]); break;
    case 'pod': break; // pods are drawn separately so they can vanish
    case 'medbed': m.box(x0 + inset, 0, z0 + inset, x1 - inset, 0.8, z1 - inset, 'metal', W1); m.box(x0 + inset + 0.05, 0.8, z0 + inset + 0.05, x1 - inset - 0.05, 0.92, z1 - inset - 0.05, 'padded', W1); m.box(x0 + inset, 0.92, z0 + inset, x0 + inset + 0.1, 1.7, z1 - inset, 'metal', W1); m.quad([x0 + inset + 0.11, 1.2, z0 + 0.3], [x0 + inset + 0.11, 1.2, z1 - 0.3], [x0 + inset + 0.11, 1.6, z1 - 0.3], [x0 + inset + 0.11, 1.6, z0 + 0.3], 'screen', 1, 1, [0.6, 1, 0.7]); break;
    case 'scanner': m.cyl(cx, 0, cz, w / 2 - 0.1, w / 2 - 0.1, 0.15, 14, 'metal', W1); m.cyl(cx, 2.4, cz, w / 2 - 0.1, w / 2 - 0.1, 0.2, 14, 'metal', W1); for (let i = 0; i < 3; i++) m.add(new Mesh().torus(w / 2 - 0.2, 0.04, 16, 4, 'glowB', W1), M4.chain(M4.T(cx, 0.6 + i * 0.6, cz), M4.RX(Math.PI / 2))); break;
    case 'shuttle': m.box(x0 + 0.3, 0.4, z0 + 0.4, x1 - 0.3, 2.2, z1 - 0.4, 'hull', W1); m.box(x1 - 1.2, 1.3, z0 + 0.6, x1 - 0.31, 2.0, z1 - 0.6, 'glass', W1); for (const zz of [z0 + 0.7, z1 - 0.7]) for (const xx of [x0 + 0.8, x1 - 0.8]) m.cyl(xx, 0, zz, 0.12, 0.12, 0.4, 8, 'metal', W1); break;
    case 'container': m.box(x0 + 0.05, 0, z0 + 0.05, x1 - 0.05, 2.4, z1 - 0.05, 'metal', col); for (let i = 1; i < w / 0.5; i++) m.box(x0 + i * 0.5 - 0.03, 0.1, z1 - 0.06, x0 + i * 0.5 + 0.03, 2.3, z1 - 0.02, 'metal', col); break;
    case 'pipes': for (let i = 0; i < 3; i++) m.add(new Mesh().cyl(0, 0, 0, 0.1, 0.1, w, 8, 'pipe', W1, false), M4.chain(M4.T(x0, 0.4 + i * 0.35, cz), M4.RZ(-Math.PI / 2))); break;
    case 'core': m.cyl(cx, 0, cz, w / 2 - 0.2, w / 2 - 0.2, 0.5, 16, 'hazard', W1); m.cyl(cx, 0.5, cz, w / 2 - 0.8, w / 2 - 0.8, 5, 16, f.off ? 'metal' : 'glowG', W1, false); for (let i = 0; i < 5; i++) m.add(new Mesh().torus(w / 2 - 0.6, 0.08, 18, 5, 'metal', W1), M4.chain(M4.T(cx, 0.9 + i * 1.0, cz), M4.RX(Math.PI / 2))); break;
    case 'valve': m.cyl(cx, 0, cz, 0.18, 0.18, 6.5, 10, 'pipe', W1, false); m.add(new Mesh().cyl(0, 0, 0, 0.1, 0.1, 0.5, 8, 'pipe', W1), M4.chain(M4.T(cx, 1.1, cz), M4.RX(Math.PI / 2))); m.add(new Mesh().torus(0.28, 0.045, 14, 5, f.turned ? 'glowG' : 'red', W1), M4.T(cx, 1.1, cz + 0.55)); for (let i = 0; i < 4; i++) m.add(new Mesh().cyl(0, 0, 0, 0.02, 0.02, 0.5, 4, 'metal', W1, false), M4.chain(M4.T(cx, 1.1, cz + 0.55), M4.RZ(i * Math.PI / 4), M4.T(0, -0.25, 0))); break;
    case 'bench': m.box(x0 + inset, 0.42, z0 + 0.3, x1 - inset, 0.5, z1 - 0.3, 'metal', W1); m.box(x0 + 0.2, 0, cz - 0.05, x0 + 0.3, 0.42, cz + 0.05, 'metal', W1); m.box(x1 - 0.3, 0, cz - 0.05, x1 - 0.2, 0.42, cz + 0.05, 'metal', W1); break;
    case 'toolbox': m.box(x0 + 0.4, 0, z0 + 0.5, x1 - 0.4, 0.5, z1 - 0.5, 'red', W1); m.box(x0 + 0.5, 0.5, cz - 0.03, x1 - 0.5, 0.6, cz + 0.03, 'metal', W1); break;
    case 'ladder': for (let i = 0; i < 8; i++) m.box(x0 + 0.3, 0.3 + i * 0.35, z0 + 0.05, x1 - 0.3, 0.34 + i * 0.35, z0 + 0.12, 'metal', W1); m.box(x0 + 0.25, 0, z0, x0 + 0.32, 3, z0 + 0.12, 'metal', W1); m.box(x1 - 0.32, 0, z0, x1 - 0.25, 3, z0 + 0.12, 'metal', W1); break;
    case 'breach': if (f.on !== false) { m.box(x0, 0, z0, x1, 3.2, z0 + 0.1, 'scorch', W1); } break;
    default: m.box(x0 + inset, 0, z0 + inset, x1 - inset, 1.0, z1 - inset, 'metal', W1);
  }
}

// the shapes of a gun, in view space (x right, y up, -z forward)
function gunBody(m, name) { m.add(Models._gunOld(name), M4.S(1)); return m; }
