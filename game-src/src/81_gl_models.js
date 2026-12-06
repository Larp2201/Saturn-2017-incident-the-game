// ================= 3D MODELS: crew, keys, guns, furniture, the ship and planets =================
// Models face +X. A person is ~1.75m tall with their feet at y = 0.
const RGB3 = (h) => hexRGB(h);
const PEOPLE = {
  callum: { suit: '#e8ecf2', trim: '#a9b3c4', acc: '#e53935', skin: '#f1c6a0', hair: '#3b2a20', style: 'short', boots: '#4a505c' },
  boyd: { suit: '#e8ecf2', trim: '#a9b3c4', acc: '#1e88e5', skin: '#f6cfb0', hair: '#c8743a', style: 'messy', boots: '#4a505c' },
  chris: { suit: '#e8ecf2', trim: '#a9b3c4', acc: '#fdd835', skin: '#f3c9a8', hair: '#8a6a4a', style: 'side', glasses: true, boots: '#4a505c' },
  anthony: { suit: '#e8ecf2', trim: '#a9b3c4', acc: '#fb8c00', skin: '#f4caa6', hair: '#e6c35c', style: 'slick', boots: '#4a505c' },
  ahmed: { suit: '#e8ecf2', trim: '#a9b3c4', acc: '#43a047', skin: '#6b4428', hair: '#161112', style: 'short', beard: true, boots: '#4a505c' },
  keyahmed: { suit: '#4a2a5e', trim: '#2e1a3e', acc: '#ffd54f', skin: '#c9a227', hair: '#161112', style: 'short', beard: true, boots: '#1a1020', eyes: 'glowR' }
};
const Models = {
  people: {}, cache: {},
  person(id) {
    if (this.people[id]) return this.people[id];
    const P = PEOPLE[id] || PEOPLE.callum, suit = RGB3(P.suit), trim = RGB3(P.trim), acc = RGB3(P.acc), skin = RGB3(P.skin), hair = RGB3(P.hair), boots = RGB3(P.boots);
    const part = () => new Mesh();
    const torso = part(), head = part(), armL = part(), armR = part(), legL = part(), legR = part();
    // torso: tapered, slightly flattened front-to-back
    const tor = new Mesh().cyl(0, 0.86, 0, 0.17, 0.21, 0.56, 10, 'plain', suit, true);
    torso.add(tor, M4.S(0.75, 1, 1));
    torso.add(new Mesh().cyl(0, 0.86, 0, 0.175, 0.175, 0.07, 10, 'plain', trim, false), M4.S(0.76, 1, 1.01)); // belt
    torso.box(0.13, 1.18, -0.05, 0.165, 1.34, 0.05, 'plain', acc); // chest stripe
    torso.box(0.12, 1.30, 0.08, 0.16, 1.36, 0.15, 'plain', acc); // shoulder patch
    torso.sphere(0, 1.42, 0, 0.14, 0.08, 0.2, 10, 4, 'plain', suit, 0, 0.5); // shoulders
    torso.cyl(0, 1.42, 0, 0.055, 0.05, 0.1, 8, 'plain', skin, false); // neck
    // head
    head.sphere(0, 1.62, 0, 0.115, 0.135, 0.11, 12, 8, 'plain', skin);
    head.sphere(0.105, 1.58, 0, 0.02, 0.025, 0.02, 6, 4, 'plain', skin); // nose
    head.sphere(0, 1.61, 0.112, 0.02, 0.035, 0.02, 6, 4, 'plain', skin); head.sphere(0, 1.61, -0.112, 0.02, 0.035, 0.02, 6, 4, 'plain', skin); // ears
    const eyeT = P.eyes || 'plain', eyeC = P.eyes ? [1, 1, 1] : [0.08, 0.08, 0.1];
    head.sphere(0.1, 1.64, 0.04, 0.016, 0.018, 0.016, 6, 4, eyeT, eyeC); head.sphere(0.1, 1.64, -0.04, 0.016, 0.018, 0.016, 6, 4, eyeT, eyeC);
    head.box(0.098, 1.535, -0.03, 0.112, 1.545, 0.03, 'plain', [0.45, 0.2, 0.18]); // mouth
    const capTo = { short: 0.42, messy: 0.48, side: 0.45, slick: 0.4 }[P.style] || 0.42;
    head.sphere(-0.008, 1.625, 0, 0.125, 0.145, 0.12, 12, 6, 'plain', hair, 0, capTo);
    if (P.style === 'messy') for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; head.sphere(Math.cos(a) * 0.08 - 0.01, 1.74 + hash(i, 3) * 0.03, Math.sin(a) * 0.08, 0.04, 0.04, 0.04, 6, 4, 'plain', hair); }
    if (P.style === 'side') head.box(0.04, 1.69, -0.11, 0.11, 1.73, 0.06, 'plain', hair);
    if (P.style === 'slick') head.box(-0.12, 1.6, -0.11, -0.05, 1.7, 0.11, 'plain', hair);
    if (P.beard) head.sphere(0.05, 1.53, 0, 0.07, 0.06, 0.1, 8, 4, 'plain', hair, 0.3, 1);
    if (P.glasses) { const gC = [0.12, 0.12, 0.14]; head.box(0.115, 1.63, 0.015, 0.125, 1.66, 0.075, 'plain', gC); head.box(0.115, 1.63, -0.075, 0.125, 1.66, -0.015, 'plain', gC); head.box(0.115, 1.645, -0.015, 0.125, 1.652, 0.015, 'plain', gC); }
    // arms hang from the shoulder pivot at (0, 1.4, ±0.2)
    for (const [m, s] of [[armL, -1], [armR, 1]]) {
      m.cyl(0, 0.92, s * 0.215, 0.05, 0.065, 0.5, 8, 'plain', suit, true);
      m.cyl(0, 0.9, s * 0.215, 0.052, 0.052, 0.06, 8, 'plain', acc, false);
      m.sphere(0, 0.86, s * 0.215, 0.045, 0.055, 0.04, 8, 5, 'plain', skin);
    }
    // legs from the hip pivot at (0, 0.88, ±0.09)
    for (const [m, s] of [[legL, -1], [legR, 1]]) {
      m.cyl(0, 0.1, s * 0.09, 0.07, 0.09, 0.8, 8, 'plain', suit, true);
      m.box(-0.08, 0, s * 0.09 - 0.065, 0.13, 0.12, s * 0.09 + 0.065, 'plain', boots);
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
    const m = new Mesh(), dark = [0.25, 0.27, 0.3], wood = [0.55, 0.35, 0.2], steel = [0.6, 0.63, 0.68];
    if (name === 'shotgun') { m.box(-0.03, -0.03, -0.55, 0.03, 0.03, -0.05, 'metal', dark); m.add(new Mesh().cyl(0, -0.5, 0, 0.022, 0.022, 0.48, 8, 'metal', steel), M4.chain(M4.T(0, 0.035, -0.07), M4.RX(-Math.PI / 2))); m.box(-0.035, -0.06, -0.3, 0.035, -0.02, -0.15, 'wood', wood); m.box(-0.035, -0.12, -0.05, 0.035, 0.0, 0.18, 'wood', wood); }
    else if (name === 'freeze') { m.box(-0.04, -0.04, -0.4, 0.04, 0.04, 0.05, 'metal', [0.4, 0.5, 0.6]); for (let i = 0; i < 3; i++) m.add(new Mesh().torus(0.05, 0.012, 10, 4, 'glowB', [1, 1, 1]), M4.T(0, 0, -0.15 - i * 0.08)); m.box(-0.03, -0.14, -0.02, 0.03, -0.04, 0.05, 'rubber', [0.3, 0.3, 0.3]); }
    else if (name === 'rocket') { m.add(new Mesh().cyl(0, -0.4, 0, 0.07, 0.07, 0.75, 10, 'metal', [0.35, 0.4, 0.3]), M4.chain(M4.T(0, 0, 0), M4.RX(-Math.PI / 2))); m.add(new Mesh().cyl(0, 0, 0, 0.06, 0.03, 0.08, 10, 'red', [1, 1, 1]), M4.chain(M4.T(0, 0, -0.45), M4.RX(-Math.PI / 2))); m.box(-0.025, -0.15, -0.05, 0.025, -0.05, 0.02, 'rubber', [0.3, 0.3, 0.3]); }
    else if (name === 'wrench') { m.box(-0.02, -0.02, -0.4, 0.02, 0.02, 0.05, 'metal', steel); m.box(-0.05, -0.02, -0.48, 0.05, 0.02, -0.4, 'metal', steel); m.box(-0.012, -0.03, -0.5, 0.012, 0.03, -0.44, 'metal', dark); m.box(-0.025, -0.025, -0.02, 0.025, 0.025, 0.08, 'rubber', [0.7, 0.15, 0.15]); }
    else if (name === 'flashlight') { m.add(new Mesh().cyl(0, -0.2, 0, 0.025, 0.035, 0.24, 8, 'metal', dark), M4.RX(-Math.PI / 2)); m.add(new Mesh().cyl(0, 0, 0, 0.026, 0.026, 0.005, 8, 'glowW', [1, 1, 1]), M4.chain(M4.T(0, 0, -0.205), M4.RX(-Math.PI / 2))); }
    const hand = RGB3('#f1c6a0'), sleeve = RGB3('#e8ecf2');
    m.sphere(0.0, -0.06, 0.02, 0.05, 0.045, 0.06, 8, 5, 'plain', hand);
    m.add(new Mesh().cyl(0, 0, 0, 0.06, 0.07, 0.35, 8, 'plain', sleeve), M4.chain(M4.T(0.0, -0.08, 0.05), M4.RX(Math.PI / 2 - 0.1)));
    return this.cache['gun_' + name] = m.upload();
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
