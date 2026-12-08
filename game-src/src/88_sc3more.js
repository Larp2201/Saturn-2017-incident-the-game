// ================= MORE 3D SCENES: the news studio, the funeral, and everything in the 2019 chapter =================
// (the 2D picture scenes are gone: every story scene is now rendered in 3D)
const SC3M = {
  once(key, build) { if (!this[key]) { const m = new Mesh(); build(m); this[key] = m.upload(); } return this[key]; },
  // a little holographic planet that sits in a scene (Saturn on the studio screen, Jupiter over Io...)
  holoPlanet(V, x, y, z, r, tex, rings, t, tint) {
    V.useFlat(); const gl = GL3.gl; gl.disable(gl.CULL_FACE);
    const M = M4.chain(M4.T(x, y, z), M4.RY(t * 0.3), M4.RZ(0.35), M4.S(r));
    V.drawF(V.planet, M, tex, tint || [1, 1, 1, 1]);
    if (rings) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); V.drawF(V.ring, M4.chain(M, M4.RX(0.08)), V.ringTex, [1, 1, 1, 0.9]); gl.depthMask(true); gl.disable(gl.BLEND); }
    gl.enable(gl.CULL_FACE);
    if (V.lastLit) V.useLit(V.lastLit[0], V.lastLit[1]);
  },
  scr: []
};
// project world points to the screen for 2D labels drawn over a 3D scene
function scrOf(x, y, z) { const v = View3D.project(x, y, z); return v.z > 0 ? v : null; }

Object.assign(SC3, {
  // MASA NEWS 24: the anchor at the desk, a guest beside them, Saturn turning on the big screen
  news(t, p) {
    const V = View3D;
    V.camera([0, 1.55, 3.4], -Math.PI / 2, -0.05, 1.05);
    V.drawSky(null, []);
    const studio = SC3M.once('studio', m => {
      m.box(-8, -0.1, -6, 8, 0, 8, 'rubber', [0.16, 0.2, 0.42]);
      m.box(-8, 0, -4.2, 8, 5, -4, 'wall', [0.2, 0.28, 0.62]);
      for (let i = -7; i <= 7; i += 2) m.box(i - 0.04, 0, -4.0, i + 0.04, 5, -3.9, 'metal', [0.35, 0.45, 0.8]);
      m.box(-3.0, 0, -1.0, -0.6, 0.85, -0.55, 'metal', [0.25, 0.35, 0.7]); m.box(-3.05, 0.85, -1.05, -0.55, 0.92, -0.5, 'metal', [0.9, 0.92, 0.95]);
      m.box(-2.4, 0.2, -0.56, -1.2, 0.7, -0.54, 'glowB', [1, 1, 1]);
      m.box(0.7, 0, -0.9, 2.2, 0.85, -0.55, 'metal', [0.25, 0.35, 0.7]); m.box(0.65, 0.85, -0.95, 2.25, 0.92, -0.5, 'metal', [0.9, 0.92, 0.95]);
      m.box(0.4, 1.0, -3.95, 3.9, 3.6, -3.85, 'metal', [0.12, 0.12, 0.14]); m.box(0.55, 1.15, -3.86, 3.75, 3.45, -3.8, 'screen', [0.15, 0.18, 0.35]);
      m.box(-8, 4.6, -4, 8, 5, 8, 'ceil', [0.4, 0.4, 0.45]);
    });
    V.useLit([{ x: -1.6, y: 3.6, z: 1.5, c: [1.5, 1.45, 1.35], r: 14 }, { x: 2.2, y: 2.3, z: -2.6, c: p.glitch ? [1.6, 0.2, 0.15] : [0.5, 0.6, 1.4], r: 7 }, { x: 0, y: 4, z: 4, c: [0.6, 0.6, 0.7], r: 14 }], { amb: [0.22, 0.22, 0.28], fogD: 0 });
    V.drawMesh(studio, M4.ident());
    const talk = id => p.talker === id || (UI.dlg && UI.dlg.who === id);
    V.drawPerson('anchor', -1.8, -1.35, Math.PI / 2 + 0.3, { talk: talk('anchor'), lift: 0 });
    if (p.guest) V.drawPerson(p.guest, 1.45, -1.3, Math.PI / 2 - 0.35, { talk: talk(p.guest) });
    const sat = p.glitch ? V.goldTex : V.satTex;
    SC3M.holoPlanet(V, 2.15, 2.5, -3.6, 0.55, sat, true, t, p.glitch ? [1.3, 0.6 + 0.4 * Math.sin(t * 20), 0.4, 1] : null);
    if (p.glitch) { const K = Models.key(); V.useLit([{ x: 2, y: 3, z: -2, c: [2, 0.6, 0.3], r: 6 }], { amb: [0.3, 0.2, 0.2], fogD: 0 }); for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.57; V.drawMesh(K, M4.chain(M4.T(2.15 + Math.cos(a) * 0.9, 2.3 + Math.sin(a * 1.3) * 0.4, -3.5), M4.RY(a), M4.S(0.8))); } }
  },
  // a small cemetery on Earth: four headstones in the grass, a grey sky
  funeral(t, p) {
    const V = View3D;
    V.camera([0, 1.5, 6.2], -Math.PI / 2, -0.08, 0.95);
    V.drawSky(V.dayTex, []);
    const yard = SC3M.once('yard', m => {
      m.box(-60, -0.1, -60, 60, 0, 60, 'plant', [0.32, 0.5, 0.26]);
      for (let i = 0; i < 4; i++) { const x = -3 + i * 2; m.box(x - 0.45, 0, -0.15, x + 0.45, 1.0, 0.15, 'plain', [0.86, 0.87, 0.89]); m.cyl(x, 1.0, 0, 0.45, 0.45, 0.3, 12, 'plain', [0.86, 0.87, 0.89]); m.box(x - 0.6, 0, 0.15, x + 0.6, 0.06, 1.6, 'rock', [0.35, 0.28, 0.2]); }
      for (let i = 0; i < 14; i++) m.cyl(-14 + i * 2.2, 0, -14 - (i % 3), 0.18, 0.18, 5 + (i % 4), 6, 'wood', [0.3, 0.22, 0.15]);
      for (let i = 0; i < 14; i++) m.sphere(-14 + i * 2.2, 5.5 + (i % 4), -14 - (i % 3), 1.4, 1.2, 1.4, 8, 5, 'plant', [0.22, 0.38, 0.2]);
    });
    V.useLit([{ x: 4, y: 12, z: 14, c: [1.3, 1.28, 1.22], r: 120 }], { amb: [0.45, 0.46, 0.5], fog: [0.62, 0.68, 0.74], fogD: 0.025 });
    V.drawMesh(yard, M4.ident());
    V.beginBB(); for (let i = 0; i < 4; i++) { const x = -3 + i * 2; for (let k = 0; k < 4; k++) V.bb(x - 0.3 + k * 0.2, 0.12, 0.6, 0.06, [[1, 0.4, 0.5, 1], [1, 0.9, 0.3, 1], [0.7, 0.5, 1, 1], [1, 1, 1, 1]][k]); } V.flushBB();
    SC3M.scr = (p.graves || []).map((_, i) => scrOf(-3 + i * 2, 0.65, 0.16));
  },
  // MASA HQ: the briefing room, the crew around the table, the boss at the screen
  hq(t, p) {
    const V = View3D;
    V.camera([0, 2.6, 6.4], -Math.PI / 2, -0.25, 1.0);
    V.drawSky(null, []);
    const room = SC3M.once('hqroom', m => {
      m.box(-8, -0.1, -5, 8, 0, 9, 'floor', [0.55, 0.58, 0.65]); m.box(-8, 0, -4.2, 8, 4, -4, 'wall', [0.7, 0.75, 0.85]);
      m.box(-2.6, 0.75, -1.4, 2.6, 0.85, 1.2, 'wood', [0.6, 0.45, 0.3]); for (const [x, z] of [[-2.3, -1.1], [2.3, -1.1], [-2.3, 0.9], [2.3, 0.9]]) m.box(x - 0.06, 0, z - 0.06, x + 0.06, 0.75, z + 0.06, 'metal', [0.6, 0.6, 0.6]);
      m.box(-2.2, 1.0, -3.95, 2.2, 3.4, -3.85, 'metal', [0.12, 0.12, 0.14]); m.box(-2.05, 1.15, -3.86, 2.05, 3.25, -3.8, 'screen', [0.15, 0.2, 0.4]);
      m.box(-7, 0, -3.9, -5.5, 1.0, -3.2, 'crate', [0.9, 0.9, 0.9]); m.box(-8, 3.9, -4, 8, 4.1, 9, 'ceil', [0.6, 0.6, 0.65]);
    });
    V.useLit([{ x: 0, y: 3.6, z: 0, c: [1.5, 1.45, 1.35], r: 12 }, { x: 0, y: 2.2, z: -3, c: [0.4, 0.6, 1.3], r: 6 }, { x: 0, y: 3, z: 5, c: [0.7, 0.7, 0.75], r: 12 }], { amb: [0.25, 0.25, 0.3], fogD: 0 });
    V.drawMesh(room, M4.ident());
    SC3M.holoPlanet(V, 0, 2.2, -3.6, 0.6, V.satTex, true, t);
    const talk = id => p.talker === id || (UI.dlg && UI.dlg.who === id);
    if (p.boss !== false) V.drawPerson('masa', -2.9, -2.6, Math.PI / 2, { talk: talk('masa') });
    const crew = p.crew || ['callum', 'thommas', 'marcus'], spots = [[-1.6, 1.8], [0, 1.9], [1.6, 1.8], [2.9, 0.2], [-2.9, 0.2]];
    crew.forEach((id, i) => { const [x, z] = spots[i] || [0, 2]; V.drawPerson(id, x, z, -Math.PI / 2 + (x * 0.12), { talk: talk(id) }); });
    if (p.suitcase) V.drawMesh(SC3M.once('case', m => { m.box(-0.3, 0, -0.18, 0.3, 1.0, 0.18, 'fabric', [0.45, 0.12, 0.55]); m.box(-0.32, 0.45, -0.2, 0.32, 0.52, 0.2, 'metal', [0.85, 0.7, 0.2]); m.box(-0.15, 1.0, -0.03, 0.15, 1.12, 0.03, 'metal', [0.2, 0.2, 0.2]); }), M4.T(p.sx != null ? (p.sx - 236) / 30 + 3.4 : 3.4, 0, 1.5));
    if (p.box) V.drawMesh(SC3M.once('rbox', m => { m.box(-0.4, 0.85, -0.3, 0.4, 1.4, 0.3, 'metal', [0.3, 0.3, 0.32]); m.box(-0.3, 1.4, -0.2, 0.3, 1.6, 0.2, 'red', [1, 0.45, 0.1]); }), M4.ident());
  },
  // flying in space: the ship you're on, with whatever is out the window
  space2(t, p) {
    const V = View3D, d = p.day || 1, a = t * 0.12 + 0.6;
    V.camera([Math.cos(a) * 22, 4 + Math.sin(t * 0.2) * 2, Math.sin(a) * 22], Math.atan2(-Math.sin(a) * 22, -Math.cos(a) * 22), -0.15, 1.0);
    const fx = -Math.cos(a), fz = -Math.sin(a), at = (fw, side, up, r, o) => Object.assign({ x: fx * fw - fz * side, y: up, z: fz * fw + fx * side, r }, o);
    const planets = [];
    if (p.planet === 'mars') planets.push(at(220, -60, -10, 45, { tex: V.marsTex, spin: t * 0.02 }));
    else if (p.planet === 'jupiter') planets.push(at(240, -40, 0, 70, { tex: SC3M.jupTex || (SC3M.jupTex = canvasTex(256, 128, (g, w, h) => { const cols = ['#d7a86e', '#c4884e', '#e8c99a', '#b0703c', '#f0dcb0']; for (let y = 0; y < h; y++) { g.fillStyle = cols[Math.floor((y / h * 14 + Math.sin(y * 0.4) * 0.6 + 14)) % cols.length]; g.fillRect(0, y, w, 1); } g.fillStyle = '#b5482a'; g.beginPath(); g.ellipse(w * 0.6, h * 0.62, 14, 7, 0, 0, TAU); g.fill(); })), spin: t * 0.03 }), at(140, 60, 20, 6, { tex: V.marsTex }));
    else if (d <= 1) planets.push(at(-200, 120, -40, 30, { tex: V.earthTex }));
    planets.push(at(300, 70, 25, Math.min(70, 4 + d * d * 2.2), { tex: V.satTex, rings: true, tilt: 0.35, spin: t * 0.02 }));
    V.drawSky(null, planets);
    V.useLit([{ x: 40, y: 30, z: 60, c: [1.4, 1.35, 1.25], r: 400 }, { x: -30, y: -10, z: -30, c: [0.15, 0.18, 0.35], r: 400 }], { amb: [0.12, 0.12, 0.16], fogD: 0 });
    const M = M4.chain(M4.T(0, Math.sin(t * 0.8) * 0.3, 0), M4.RX(Math.sin(t * 0.5) * 0.05), M4.RZ(0.05));
    V.drawMesh(Models.ship(), M, [1.05, 0.88, 0.72, 0.02]);
    V.beginBB(); for (const [y, z] of [[0.6, 0.6], [0.6, -0.6], [-0.6, 0.6], [-0.6, -0.6]]) for (let i = 0; i < 4; i++) V.bb(-5.2 - i * 0.6, y + Math.sin(t * 30 + i) * 0.05, z, 0.5 - i * 0.08, [1, 0.6, 0.2, 0.7 - i * 0.15]);
    for (let i = 0; i < 40; i++) { const x = ((hash(i, 1) * 200 - t * 30) % 200 + 200) % 200 - 100; V.bb(x, (hash(i, 2) - 0.5) * 60, (hash(i, 3) - 0.5) * 60, 0.15, [0.8, 0.85, 1, 0.5]); }
    V.flushBB();
  },
  // Saturn's rings: the frozen 2017 ship, and the MASA Two beside it
  rings(t, p) {
    const V = View3D, a = 0.4 + Math.sin(t * 0.08) * 0.15;
    V.camera([Math.cos(a) * 26, 6, Math.sin(a) * 26], Math.atan2(-Math.sin(a) * 26, -Math.cos(a) * 26) + 0.12, -0.12, 1.0);
    V.drawSky(null, [{ x: -60, y: -70, z: -160, r: 120, tex: V.satTex, rings: true, tilt: 0.15, spin: t * 0.005 }]);
    V.useLit([{ x: 60, y: 40, z: 40, c: [1.3, 1.25, 1.15], r: 400 }, { x: -20, y: -30, z: -40, c: [0.4, 0.35, 0.25], r: 400 }], { amb: [0.12, 0.12, 0.15], fogD: 0 });
    V.drawMesh(Models.ship(), M4.chain(M4.T(-3, -1 + Math.sin(t * 0.3) * 0.2, -4), M4.RY(0.9), M4.RZ(0.4), M4.RX(t * 0.02)), [0.75, 0.9, 1.15, 0.12]);
    if (p.ship !== false) V.drawMesh(Models.ship(), M4.chain(M4.T(p.mx != null ? p.mx : 7, 1.5 + Math.sin(t * 0.7) * 0.2, 4), M4.RY(-0.3), M4.S(0.8)), [1.05, 0.88, 0.72, 0.02]);
    const K = Models.key(); V.useLit([{ x: 0, y: 5, z: 0, c: [1.3, 1.1, 0.5], r: 40 }], { amb: [0.2, 0.18, 0.1], fogD: 0 });
    for (let i = 0; i < (p.swarm ? 26 : 8); i++) { const k = (t * (p.swarm ? 0.12 : 0.03) + hash(i, 2)) % 1, x = -16 + k * 32, y = (hash(i, 3) - 0.5) * 10, z = (hash(i, 4) - 0.5) * 18 - 4; V.drawMesh(K, M4.chain(M4.T(x, y, z), M4.RY(t * (0.5 + hash(i, 5))), M4.RZ(t + i), M4.S(1.6))); }
    V.beginBB(); for (let i = 0; i < 140; i++) { const x = ((hash(i, 6) * 80 + t * 1.5) % 80) - 40; V.bb(x, -4 + (hash(i, 7) - 0.5) * 2, (hash(i, 8) - 0.5) * 60, 0.08 + hash(i, 9) * 0.15, [0.9, 0.88, 0.8, 0.7]); } V.flushBB();
  },
  // Mars: red dust, a rover driving in a circle, and something tall in the storm
  mars(t, p) {
    const V = View3D;
    V.camera([0, 1.7, 9], -Math.PI / 2, -0.1, 1.0);
    if (!SC3M.marsSky) SC3M.marsSky = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a1a10'); gr.addColorStop(0.45, '#c47a4a'); gr.addColorStop(0.5, '#e0a070'); gr.addColorStop(0.55, '#8a4020'); gr.addColorStop(1, '#5a2010'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    V.drawSky(SC3M.marsSky, []);
    const ground = SC3M.once('marsg', m => { m.box(-90, -0.1, -90, 90, 0, 90, 'rock', [0.75, 0.38, 0.22]); for (let i = 0; i < 30; i++) m.sphere((hash(i, 1) - 0.5) * 60, 0, -5 - hash(i, 2) * 50, 0.5 + hash(i, 3) * 2, 0.4 + hash(i, 4) * 1.2, 0.5 + hash(i, 3) * 2, 8, 4, 'rock', [0.6, 0.3, 0.18], 0, 0.5); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; m.box(Math.cos(a) * 4 - 0.1, 0.005, -6 + Math.sin(a) * 2.5 - 0.1, Math.cos(a) * 4 + 0.1, 0.02, -6 + Math.sin(a) * 2.5 + 0.1, 'rock', [0.45, 0.2, 0.12]); } });
    const storm = p.storm ? 1 : 0;
    V.useLit([{ x: 30, y: 40, z: 30, c: [1.4, 1.1, 0.9], r: 300 }], { amb: [0.3, 0.2, 0.16], fog: [0.6, 0.32, 0.18], fogD: storm ? 0.12 : 0.02 });
    V.drawMesh(ground, M4.ident());
    const ra = t * 0.6, rx = Math.cos(ra) * 4, rz = -6 + Math.sin(ra) * 2.5;
    V.drawMesh(SC3M.once('rover', m => { m.box(-0.6, 0.35, -0.4, 0.6, 0.75, 0.4, 'metal', [0.85, 0.85, 0.8]); m.box(-0.1, 0.75, -0.05, 0.1, 1.5, 0.05, 'metal', W3); m.box(-0.25, 1.5, -0.15, 0.25, 1.7, 0.15, 'metal', [0.7, 0.7, 0.7]); for (const [x, z] of [[-0.5, -0.45], [0, -0.45], [0.5, -0.45], [-0.5, 0.45], [0, 0.45], [0.5, 0.45]]) m.cyl(x, 0.2, z, 0.2, 0.2, 0.12, 10, 'rubber', [0.2, 0.2, 0.2]); }), M4.chain(M4.T(rx, 0, rz), M4.RY(-ra - Math.PI / 2)));
    if (p.storm) { V.drawPerson('keyahmed', 2.5, -12, Math.PI / 2, { tint: [0, 0, 0, 0], scale: 1.6 }); }
    V.beginBB(); for (let i = 0; i < (storm ? 160 : 30); i++) { const x = ((hash(i, 1) * 40 - t * (storm ? 9 : 2)) % 40 + 40) % 40 - 20; V.bb(x, hash(i, 2) * 4, (hash(i, 3) - 0.5) * 20 - 2, storm ? 0.4 : 0.1, [0.9, 0.55, 0.35, storm ? 0.35 : 0.5]); } V.flushBB();
  },
  // Rock 19: a lonely asteroid with a vending machine on it
  rock19(t, p) {
    const V = View3D;
    V.camera([0, 1.7, 7], -Math.PI / 2, -0.05, 1.0);
    V.drawSky(null, [{ x: 200, y: 30, z: -200, r: 25, tex: V.satTex, rings: true, tilt: 0.35 }]);
    const rock = SC3M.once('rock19', m => { m.sphere(0, -14, -3, 16, 14, 16, 18, 10, 'rock', [0.45, 0.42, 0.4]); for (let i = 0; i < 12; i++) m.sphere((hash(i, 5) - 0.5) * 14, 0, -3 - hash(i, 6) * 8, 0.4 + hash(i, 7), 0.3 + hash(i, 8) * 0.6, 0.4 + hash(i, 7), 8, 4, 'rock', [0.35, 0.33, 0.32], 0, 0.5); m.box(-0.8, 0, -2.6, 0.8, 2.4, -1.8, 'metal', [0.75, 0.15, 0.15]); m.box(-0.6, 0.9, -1.8, 0.3, 2.1, -1.76, 'glass', [0.7, 0.9, 1]); m.box(0.4, 1.3, -1.8, 0.65, 2.0, -1.76, 'screen', [0.6, 1, 0.6]); m.box(-0.6, 0.2, -1.8, 0.6, 0.55, -1.76, 'metal', [0.15, 0.15, 0.15]); });
    V.useLit([{ x: 20, y: 20, z: 30, c: [1.3, 1.25, 1.2], r: 200 }, { x: 0, y: 1.6, z: -1.2, c: [0.6, 1.2, 0.6], r: 4 }], { amb: [0.12, 0.12, 0.15], fogD: 0 });
    V.drawMesh(rock, M4.ident());
    V.drawPerson('callum', -2.2, 0.2, -Math.PI / 2 + 0.6, {}); V.drawPerson('thommas', 1.9, 0.4, -Math.PI / 2 - 0.6, { talk: UI.dlg && UI.dlg.who === 'thommas' });
  },
  // Io: the dark relay station under Jupiter, and a pod blasting off for Earth
  io(t, p) {
    const V = View3D;
    V.camera([0, 2.2, 10], -Math.PI / 2, 0.05, 1.0);
    V.drawSky(null, [{ x: 40, y: 80, z: -200, r: 90, tex: SC3M.jupTex || V.satTex, spin: t * 0.01 }]);
    const st = SC3M.once('io', m => { m.box(-90, -0.1, -90, 90, 0, 90, 'rock', [0.85, 0.75, 0.35]); m.box(-4, 0, -6, 4, 3, -2, 'hull', [0.75, 0.78, 0.82]); m.cyl(5.5, 0, -4, 1.4, 1.4, 4, 12, 'metal', [0.6, 0.62, 0.65]); m.box(-1, 0, -2.05, 1, 2.3, -1.95, 'door', [1, 1, 1]); m.box(-0.2, 3, -4.2, 0.2, 7, -3.8, 'metal', [0.7, 0.7, 0.7]); m.cyl(0, 7, -4, 1.2, 0.2, 0.3, 12, 'metal', [0.8, 0.8, 0.8]); });
    V.useLit([{ x: 30, y: 40, z: 30, c: p.dark ? [0.5, 0.45, 0.3] : [1.2, 1.1, 0.8], r: 200 }, { x: 0, y: 2, z: -1.5, c: Math.floor(t * 2) % 2 ? [1.4, 0.2, 0.1] : [0.2, 0, 0], r: 5 }], { amb: [0.08, 0.07, 0.05], fogD: 0 });
    V.drawMesh(st, M4.ident());
    if (p.pod) { const k = p.podk || 0; V.drawMesh(Models.pod(), M4.chain(M4.T(5.5 + k * 4, 4 + k * 30, -4 - k * 10), M4.RX(-0.4), M4.S(0.8))); V.beginBB(); for (let i = 0; i < 8; i++) V.bb(5.5 + k * 4, 3.4 + k * 30 - i * 0.4, -4 - k * 10, 0.5 - i * 0.05, [1, 0.6, 0.2, 0.7 - i * 0.08]); V.flushBB(); }
  },
  // out of the window: someone floating past the hull
  outside(t, p) {
    const V = View3D;
    V.camera([-2, 1.5, 9], -Math.PI / 2 + 0.15, 0, 1.0);
    V.drawSky(null, [{ x: 180, y: 20, z: -200, r: 70, tex: V.satTex, rings: true, tilt: 0.35, spin: t * 0.01 }]);
    V.useLit([{ x: 40, y: 30, z: 60, c: [1.4, 1.35, 1.25], r: 400 }], { amb: [0.14, 0.14, 0.18], fogD: 0 });
    V.drawMesh(Models.ship(), M4.chain(M4.T(0, -2.2, -3), M4.RY(0.1), M4.S(1.4)), [1.05, 0.88, 0.72, 0.02]);
    const who = p.who || 'callum', k = p.fling ? t * 0.6 : 0;
    V.drawPerson(who, -1 + Math.sin(t * 0.5) * 0.8 + k * 6, -2 - k * 8, t * (p.fling ? 3 : 0.6), { lift: 0.6 + Math.sin(t * 0.7) * 0.4 + k * 2, swing: Math.sin(t * 3) * 0.5 });
    if (p.tether) { V.beginBB(); for (let i = 0; i < 16; i++) V.bb(-1 + i * 0.12, 1.2 - i * 0.18, -2.5, 0.04, [0.9, 0.9, 0.9, 0.9]); V.flushBB(); }
  }
});
const W3 = [1, 1, 1];
// labels over the 3D scenes (headstone names follow the stones)
{
  const _st = Game.drawSceneText;
  Game.drawSceneText = function () {
    const p = Scene.p, bg = Scene.bg;
    if (bg === 'funeral' && View3D.on && p.graves) {
      const g = p.graves; Scene.p = Object.assign({}, p, { graves: null }); _st.call(this); Scene.p = p;
      g.forEach((nm, i) => { const v = SC3M.scr[i]; if (v) txt(nm, v.x, v.y - 3, '#263238', fitSize(nm, 26, 4.5, 2.6), 'center', null); });
      return;
    }
    if (bg === 'news' && View3D.on) {
      const lab = p.label; Scene.p = Object.assign({}, p, { label: ' ' }); _st.call(this); Scene.p = p;
      const v = scrOf(2.15, 3.75, -3.6); if (v) txt(lab || (p.glitch ? 'K E Y S' : 'TO SATURN!'), v.x, v.y, p.glitch ? '#ff5252' : '#ffd54f', 8, 'center');
      return;
    }
    return _st.call(this);
  };
}
