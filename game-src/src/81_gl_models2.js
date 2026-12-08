// ================= ROUNDER PEOPLE: modelled heads and faces, rounded suits, jointed limbs =================
// Replaces the old blocky crew (a photo stuck on a box). Front of a person = +X, up = +Y, sides = Z.
const LOOKS = {
  callum: { hair: 'messy', glasses: false }, ahmed: { hair: 'curly' }, boyd: { hair: 'swoop', glasses: true }, chris: { hair: 'short', glasses: true },
  anthony: { hair: 'swoop' }, thommas: { hair: 'messy', freckles: true, eye: '#3e6b2a' }, marcus: { hair: 'side', glasses: true, eye: '#2f5e8c' },
  meshach: { hair: 'buzz', beard: true }, masa: { hair: 'side', glasses: true }, anchor: { hair: 'side' }, olly: { hair: 'messy' },
  keyahmed: { hair: 'curly', eye: '#ffd54f', glow: true }
};
{
  const C = h => hexRGB(h), mix = (a, b, k) => a.map((v, i) => v * (1 - k) + b[i] * k);
  Models.person = function (id) {
    if (this.people[id]) return this.people[id];
    const P = PEOPLE[id] || PEOPLE.callum, fid = P.face || id, F = FACES[fid] || FACES.callum, L = LOOKS[id] || LOOKS[fid] || { hair: 'short' };
    const key = id === 'keyahmed';
    let skin = C(F.skin || '#e0b090'), hair = C(F.hair || '#3a2a20');
    if (key) { skin = mix(skin, [1, 0.78, 0.25], 0.55); }
    const suit = P.suit ? C(P.suit) : [0.93, 0.94, 0.95], suitD = suit.map(v => v * 0.8), trim = key ? [0.85, 0.65, 0.15] : [0.12, 0.2, 0.45];
    const boots = C(P.boots || '#cfd3d8'), glove = P.glove ? C(P.glove) : [0.96, 0.96, 0.97], eye = C(L.eye || '#3b2a20'), lip = mix(skin, [0.55, 0.2, 0.18], 0.45), skinD = skin.map(v => v * 0.82);
    const torso = new Mesh(), headOut = new Mesh(), head = new Mesh(), armL = new Mesh(), armR = new Mesh(), legL = new Mesh(), legR = new Mesh();
    // ---- torso: a rounded suit, belt, chest patch, flag, life-support pack ----
    torso.sphere(0, 1.17, 0, 0.13, 0.27, 0.19, 14, 10, 'plain', suit);                            // chest and belly
    torso.sphere(0, 1.33, 0, 0.13, 0.1, 0.235, 14, 8, 'plain', suit);                             // broad shoulders
    for (const s of [-1, 1]) torso.sphere(0, 1.36, s * 0.2, 0.085, 0.075, 0.085, 10, 6, 'plain', suit);
    torso.cyl(0, 0.9, 0, 0.15, 0.165, 0.26, 14, 'plain', suit, false);
    torso.sphere(0, 0.93, 0, 0.15, 0.09, 0.175, 14, 6, 'plain', suit);
    torso.add(new Mesh().torus(0.19, 0.022, 18, 5, 'plain', trim), M4.chain(M4.T(0, 0.98, 0), M4.S(0.8, 1, 0.93), M4.RX(Math.PI / 2)));          // belt
    torso.add(new Mesh().cyl(0, 0, 0, 0.05, 0.05, 0.012, 14, 'plain', key ? [0.9, 0.7, 0.15] : [0.11, 0.25, 0.62]), M4.chain(M4.T(0.122, 1.26, -0.08), M4.RZ(-Math.PI / 2)));
    torso.add(new Mesh().cyl(0, 0, 0, 0.02, 0.02, 0.014, 10, 'plain', [0.85, 0.15, 0.15]), M4.chain(M4.T(0.129, 1.26, -0.08), M4.RZ(-Math.PI / 2)));
    if (!key) { torso.box(0.11, 1.24, 0.04, 0.135, 1.3, 0.12, 'plain', [0.8, 0.15, 0.15]); torso.box(0.111, 1.27, 0.04, 0.136, 1.3, 0.075, 'plain', [0.15, 0.2, 0.5]); }
    else { torso.add(Models.keyMesh(0.5), M4.chain(M4.T(0.14, 1.2, 0), M4.RY(Math.PI / 2))); }
    for (const s of [-1, 1]) torso.cyl(-0.165, 0.98, s * 0.08, 0.07, 0.07, 0.38, 10, 'metal', key ? [0.5, 0.35, 0.2] : [0.82, 0.84, 0.88]);   // twin air tanks
    torso.add(new Mesh().torus(0.095, 0.03, 16, 6, 'plain', trim), M4.chain(M4.T(0, 1.47, 0), M4.RX(Math.PI / 2)));                                          // neck ring
    // ---- head ----
    const HY = 1.62;
    head.cyl(0, 1.44, 0, 0.05, 0.05, 0.1, 10, 'plain', skinD);                                       // neck
    head.sphere(0, HY, 0, 0.105, 0.125, 0.1, 16, 12, 'plain', skin);                                // skull
    head.sphere(0.035, HY - 0.07, 0, 0.065, 0.055, 0.08, 12, 8, 'plain', skin);                      // jaw and chin
    for (const s of [-1, 1]) head.sphere(-0.005, HY + 0.0, s * 0.098, 0.022, 0.032, 0.014, 8, 6, 'plain', skinD); // ears
    head.sphere(0.103, HY - 0.012, 0, 0.018, 0.024, 0.016, 8, 6, 'plain', skinD);                    // nose
    for (const s of [-1, 1]) {
      const ez = s * 0.04;
      head.sphere(0.083, HY + 0.018, ez, 0.012, 0.016, 0.022, 10, 6, 'plain', key ? [1, 0.95, 0.6] : [0.97, 0.96, 0.94]);   // eye white
      head.sphere(0.094, HY + 0.018, ez, 0.006, 0.011, 0.011, 8, 6, key ? 'glowY' : 'plain', eye);                       // iris
      head.sphere(0.099, HY + 0.018, ez, 0.003, 0.005, 0.005, 6, 4, 'plain', [0.04, 0.03, 0.03]);                        // pupil
      head.add(new Mesh().box(-0.005, -0.006, -0.026, 0.005, 0.006, 0.026, 'plain', hair.map(v => v * 0.8)), M4.chain(M4.T(0.096, HY + 0.05, ez), M4.RX(s * -0.12))); // brow
    }
    head.box(0.096, HY - 0.06, -0.026, 0.104, HY - 0.052, 0.026, 'plain', lip);                     // mouth
    if (L.glasses) for (const s of [-1, 1]) { head.add(new Mesh().torus(0.026, 0.004, 14, 4, 'plain', [0.12, 0.12, 0.13]), M4.chain(M4.T(0.108, HY + 0.018, s * 0.042), M4.RY(Math.PI / 2))); head.box(0.1, HY + 0.016, -0.016, 0.106, HY + 0.021, 0.016, 'plain', [0.12, 0.12, 0.13]); head.box(0.02, HY + 0.016, s * 0.068 - 0.003, 0.108, HY + 0.021, s * 0.068 + 0.003, 'plain', [0.12, 0.12, 0.13]); }
    if (L.freckles) for (const [y, z] of [[-0.005, 0.03], [0, 0.05], [-0.01, 0.065], [-0.005, -0.03], [0, -0.05], [-0.01, -0.065]]) head.sphere(0.096, HY + y, z, 0.002, 0.004, 0.004, 4, 3, 'plain', [0.65, 0.35, 0.2]);
    if (L.beard) head.sphere(0.04, HY - 0.075, 0, 0.07, 0.06, 0.085, 12, 8, 'plain', hair.map(v => v * 1.2 + 0.02), 0.4, 1);
    // hair, by style
    const H = hair;
    if (L.hair === 'buzz') head.sphere(-0.004, HY + 0.012, 0, 0.11, 0.13, 0.104, 16, 10, 'plain', H, 0, 0.42);
    else if (L.hair === 'curly') { head.sphere(-0.01, HY + 0.02, 0, 0.12, 0.14, 0.114, 16, 10, 'plain', H, 0, 0.45); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU * 3.3, r = 0.1 - (i % 4) * 0.01; head.sphere(-0.01 + Math.cos(a) * 0.06, HY + 0.1 + (i % 3) * 0.012, Math.sin(a) * r, 0.035, 0.03, 0.035, 6, 4, 'plain', H.map(v => v * (0.85 + 0.15 * (i % 2)))); } }
    else {
      head.sphere(-0.008, HY + 0.018, 0, 0.115, 0.134, 0.109, 16, 10, 'plain', H, 0, 0.44);
      head.sphere(-0.06, HY - 0.01, 0, 0.07, 0.12, 0.1, 10, 8, 'plain', H, 0, 0.6);                 // back of the head
      if (L.hair === 'messy') for (let i = 0; i < 9; i++) head.sphere(0.03 - (i % 3) * 0.05, HY + 0.12 + (i % 2) * 0.012, -0.06 + Math.floor(i / 3) * 0.06, 0.035, 0.025, 0.03, 6, 4, 'plain', H.map(v => v * (0.9 + 0.2 * (i % 2))));
      if (L.hair === 'swoop') head.add(new Mesh().sphere(0, 0, 0, 0.06, 0.03, 0.1, 10, 6, 'plain', H), M4.chain(M4.T(0.07, HY + 0.09, 0.02), M4.RX(0.3)));
      if (L.hair === 'side') { head.box(0.04, HY + 0.075, -0.09, 0.1, HY + 0.1, 0.02, 'plain', H); head.sphere(0.05, HY + 0.1, -0.03, 0.06, 0.025, 0.08, 10, 5, 'plain', H.map(v => v * 1.1)); }
      if (L.hair === 'short') head.sphere(0.06, HY + 0.085, 0, 0.05, 0.03, 0.09, 10, 5, 'plain', H);
    }
    // ---- arms: shoulder, upper arm, elbow, forearm, glove ----
    for (const [m, s] of [[armL, -1], [armR, 1]]) {
      const z = s * SHOULDER3;
      m.sphere(0, 1.36, z, 0.075, 0.075, 0.075, 10, 8, 'plain', suit);
      m.cyl(0, 1.12, z, 0.058, 0.066, 0.25, 10, 'plain', suit, false);
      m.sphere(0, 1.12, z, 0.058, 0.058, 0.058, 8, 6, 'plain', suitD);
      m.cyl(0, 0.9, z, 0.05, 0.056, 0.22, 10, 'plain', suit, false);
      m.cyl(0, 0.86, z, 0.058, 0.058, 0.06, 10, 'plain', trim);
      m.sphere(0.01, 0.82, z, 0.048, 0.055, 0.042, 10, 6, 'plain', glove);
    }
    // ---- legs: thigh, knee, shin, rounded boot ----
    for (const [m, s] of [[legL, -1], [legR, 1]]) {
      const z = s * 0.1;
      m.cyl(0, 0.5, z, 0.07, 0.085, 0.4, 10, 'plain', suit, false);
      m.sphere(0.01, 0.5, z, 0.072, 0.06, 0.072, 8, 6, 'plain', suitD);
      m.cyl(0, 0.14, z, 0.062, 0.07, 0.36, 10, 'plain', suit, false);
      m.cyl(0.02, 0, z, 0.08, 0.075, 0.16, 12, 'plain', boots);
      m.sphere(0.07, 0.05, z, 0.07, 0.05, 0.07, 10, 5, 'plain', boots, 0, 0.5);
      m.box(-0.07, 0, z - 0.075, 0.14, 0.02, z + 0.075, 'plain', boots.map(v => v * 0.6));
    }
    headOut.add(head, M4.chain(M4.T(0, 1.47, 0), M4.S(1.16), M4.T(0, -1.47, 0)));
    const o = { torso: torso.upload(), head: headOut.upload(), armL: armL.upload(), armR: armR.upload(), legL: legL.upload(), legR: legR.upload() };
    return this.people[id] = o;
  };
  // a smoother Key: round bow with eye sockets, a shaft, and cut teeth
  Models.keyMesh = function (sc = 1) {
    const m = new Mesh(), g = [1, 1, 1], S = v => v * sc;
    m.add(new Mesh().torus(S(0.17), S(0.06), 22, 10, 'gold', g), M4.T(0, S(0.25), 0));
    m.add(new Mesh().cyl(0, 0, 0, S(0.13), S(0.13), S(0.06), 18, 'gold', [0.75, 0.6, 0.25]), M4.chain(M4.T(0, S(0.25), -S(0.03)), M4.RX(Math.PI / 2)));
    m.cyl(0, S(-0.33), 0, S(0.04), S(0.045), S(0.48), 12, 'gold', g);
    m.cyl(0, S(0.08), 0, S(0.07), S(0.05), S(0.05), 12, 'gold', g);
    m.box(S(0.035), S(-0.31), S(-0.03), S(0.14), S(-0.24), S(0.03), 'gold', g); m.box(S(0.035), S(-0.2), S(-0.03), S(0.105), S(-0.14), S(0.03), 'gold', g);
    m.sphere(0, S(-0.33), 0, S(0.045), S(0.03), S(0.045), 10, 5, 'gold', g);
    for (const s of [-1, 1]) { m.sphere(s * S(0.055), S(0.28), S(0.05), S(0.035), S(0.04), S(0.02), 10, 6, 'glowW', [1, 1, 1]); m.sphere(s * S(0.055), S(0.28), S(0.066), S(0.015), S(0.02), S(0.012), 8, 5, 'glowR', [1, 1, 1]); }
    m.box(S(-0.07), S(0.17), S(0.05), S(0.07), S(0.19), S(0.07), 'plain', [0.1, 0.05, 0.05]);
    for (let i = 0; i < 5; i++) m.box(S(-0.06 + i * 0.026), S(0.175), S(0.06), S(-0.05 + i * 0.026), S(0.2), S(0.075), 'plain', [1, 1, 1]);
    return m;
  };
  Models.key = function () { return this.cache.key2 || (this.cache.key2 = Models.keyMesh(1).upload()); };
}
