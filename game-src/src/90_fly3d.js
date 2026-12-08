// ================= FLYING IN 3D: the flying minigame drawn as a real 3D scene =================
// The game rules stay the same (steer up and down, dodge, shoot Keys). Only the picture changes:
// a side-on 3D camera, rock / ice / junk / Key models, the MASA Two banking as you steer.
const FLY3 = {
  X: x => (x - 160) * 0.05, Y: y => (97 - y) * 0.05,
  rock(variant, ice) {
    const k = (ice ? 'ice' : 'rock') + variant; if (this[k]) return this[k];
    const m = new Mesh(), col = ice ? [0.82, 0.92, 1.0] : [0.48, 0.45, 0.5], col2 = ice ? [0.95, 0.98, 1] : [0.36, 0.34, 0.38];
    m.sphere(0, 0, 0, 1, 0.85, 0.9, 10, 7, ice ? 'glass' : 'rock', col);
    for (let i = 0; i < 5; i++) { const a = hash(i, variant + 3) * TAU, b = (hash(i, variant + 7) - 0.5) * 2; m.sphere(Math.cos(a) * 0.55, b * 0.45, Math.sin(a) * 0.55, 0.45 + hash(i, variant) * 0.25, 0.4, 0.45, 7, 5, ice ? 'glass' : 'rock', i % 2 ? col : col2); }
    return this[k] = m.upload();
  },
  junk() {
    if (this.junkM) return this.junkM; const m = new Mesh();
    m.box(-0.35, -0.3, -0.3, 0.35, 0.3, 0.3, 'hull', [0.75, 0.78, 0.82]);
    m.box(-1.3, -0.05, -0.45, -0.4, 0.05, 0.45, 'screen', [0.3, 0.5, 1]); m.box(0.4, -0.05, -0.45, 1.3, 0.05, 0.45, 'screen', [0.3, 0.5, 1]);
    m.cyl(0, 0.3, 0, 0.03, 0.03, 0.5, 6, 'metal', [0.8, 0.8, 0.8]); m.sphere(0, 0.82, 0, 0.2, 0.06, 0.2, 10, 4, 'metal', [0.85, 0.85, 0.85]);
    return this.junkM = m.upload();
  },
  fuel() {
    if (this.fuelM) return this.fuelM; const m = new Mesh();
    m.cyl(0, -0.35, 0, 0.22, 0.22, 0.7, 12, 'plain', [1, 0.84, 0.2]); m.cyl(0, 0.35, 0, 0.08, 0.08, 0.12, 8, 'metal', [0.6, 0.6, 0.6]); m.cyl(0, -0.08, 0, 0.225, 0.225, 0.12, 12, 'plain', [0.95, 0.45, 0.1]);
    return this.fuelM = m.upload();
  },
  render(o) {
    const V = View3D, t = o.t, X = this.X, Y = this.Y, gl = GL3.gl;
    V.camera([-1.6, 0.4, 9.6], -Math.PI / 2 + 0.17, -0.02, 0.98);
    const planets = [];
    if (o.th.saturn) planets.push({ x: 120, y: 40, z: -260, r: 60, tex: V.satTex, rings: true, tilt: 0.35, spin: t * 0.02 });
    else if (o.theme === 'junk') planets.push({ x: -80, y: -120, z: -200, r: 110, tex: V.earthTex, spin: t * 0.01 });
    else planets.push({ x: 200, y: 30, z: -300, r: 20, tex: V.satTex, rings: true, tilt: 0.35 });
    V.drawSky(null, planets);
    V.useLit([{ x: 30, y: 40, z: 60, c: [1.5, 1.45, 1.35], r: 400 }, { x: -40, y: -20, z: 20, c: [0.25, 0.3, 0.5], r: 400 }, { x: X(FLY_SHIP.x) - 1.5, y: Y(o.y), z: 0, c: [1.2, 0.7, 0.3], r: 4 }], { amb: [0.12, 0.12, 0.16], fogD: 0 });
    // the ship, banking as it climbs and dives
    const blink = o.inv > 0 && Math.floor(o.inv * 12) % 2;
    if (!blink) V.drawMesh(Models.ship(), M4.chain(M4.T(X(FLY_SHIP.x + FLY_SHIP.w / 2), Y(o.y), 0), M4.RZ(-o.vy * 0.0022), M4.RX(Math.sin(t * 2) * 0.06 - o.vy * 0.002), M4.S(0.19)), o.pulse > 0 ? [1.6, 0.6, 0.6, 0.2] : [1.05, 0.88, 0.72, 0.02]);
    for (const b of o.ob) {
      const x = X(b.x), y = Y(b.y), s = b.r * 0.05 * 1.25;
      if (b.kind === 'key') V.drawMesh(Models.key(), M4.chain(M4.T(x, y, 0), M4.RY(Math.PI / 2 + Math.sin(b.a) * 0.5), M4.RZ(Math.sin(b.a * 0.7) * 0.4), M4.S(1.25)));
      else if (b.kind === 'junk') V.drawMesh(this.junk(), M4.chain(M4.T(x, y, 0), M4.RZ(b.rot || 0), M4.RY((b.rot || 0) * 0.7), M4.S(s * 0.9)));
      else if (b.kind === 'fuel' || b.kind === 'repair') V.drawMesh(this.fuel(), M4.chain(M4.T(x, y, 0), M4.RY(t * 2), M4.RZ(0.3), M4.S(0.55)), b.kind === 'repair' ? [1, 1, 1, 0.3] : null);
      else V.drawMesh(this.rock(Math.floor(b.r) % 3, b.kind === 'ice'), M4.chain(M4.T(x, y, 0), M4.RZ(b.rot || 0), M4.RX((b.rot || 0) * 0.6), M4.S(s)));
    }
    V.beginBB();
    // engine glow, shots, sparks, speed dust
    const ex = X(FLY_SHIP.x) - 0.15, ey = Y(o.y);
    for (let i = 0; i < 5; i++) V.bb(ex - i * 0.18, ey + Math.sin(t * 40 + i) * 0.02, 0, 0.3 - i * 0.05, [1, 0.6, 0.2, 0.75 - i * 0.13]);
    for (const s of o.shots) V.bb(X(s.x), Y(s.y), 0, 0.14, [0.4, 0.85, 1, 1]);
    for (const b of o.ob) if (b.kind === 'fuel' || b.kind === 'repair') V.bb(X(b.x), Y(b.y), 0, 0.6, [1, 0.85, 0.3, 0.3]);
    for (const q of Parts.list) if (q.ui) { const c = hexRGB(q.col && q.col[0] === '#' ? q.col : '#ffffff'); V.bb(X(q.x), Y(q.y), 0.2, 0.08 * (q.size || 1) + 0.05, [c[0], c[1], c[2], clamp(q.life / q.max * 1.5, 0, 1)]); }
    const sp = o.th.speed * 0.05;
    for (let i = 0; i < 70; i++) { const x = ((hash(i, 1) * 40 - t * sp * (0.6 + hash(i, 4))) % 40 + 40) % 40 - 20; V.bb(x, (hash(i, 2) - 0.5) * 12, (hash(i, 3) - 0.5) * 16 - 3, 0.05 + hash(i, 5) * 0.05, [0.8, 0.85, 1, 0.55]); }
    V.flushBB();
  }
};
{
  // draw the 3D flight instead of the usual scene while the flying minigame is on
  const _r = View3D.render;
  View3D.render = function () { if (Mini.active && Mini.type === 'fly' && Mini.o) { this.setupFrame(); FLY3.render(Mini.o); Mini.o.gl3 = true; return; } return _r.call(this); };
  const _act = View3D.active;
  View3D.active = function () { if (Game.mode === 'play' && Mini.active && Mini.type === 'fly' && this.ready()) return true; return _act.call(this); };
  // the minigame then only draws its HUD over the 3D picture
  const _md = Mini.draw;
  Mini.draw = function () {
    if (!(this.active && this.type === 'fly' && this.o && this.o.gl3)) return _md.call(this);
    const o = this.o, d = MG.fly;
    if (o.theme === 'swarm') { ctx.fillStyle = `rgba(255,0,30,${0.08 + 0.05 * Math.sin(o.t * 6)})`; ctx.fillRect(0, 0, W, H); }
    const keep = Parts.list; Parts.list = []; const _R = R;
    try { d.drawHUD3(o); } finally { Parts.list = keep; }
    box(EXIT_R.x, EXIT_R.y, EXIT_R.w, EXIT_R.h, 'rgba(60,10,10,0.9)', '#ff5252'); txt('X', EXIT_R.x + 13, EXIT_R.y + 4, '#fff', 8, 'center');
    if (o.doneT != null && o.res !== 'lose' && o.res !== 'over') { box(90, 76, 140, 26, 'rgba(10,40,10,0.95)', '#69f0ae'); txt('TASK COMPLETE!', 160, 84, '#69f0ae', 10, 'center'); }
  };
  MG.fly.drawHUD3 = function (o) {
    box(4, 4, W - 40, 16, 'rgba(8,10,28,0.85)', '#4a5aa8');
    if (o.endless) {
      txt('DAY ' + o.days, 10, 8, '#ffd54f', 8);
      txt('HULL', 62, 8, '#fff', 7); R(ctx, 86, 9, 60, 5, '#333'); R(ctx, 86, 9, 60 * clamp(o.hull / 100, 0, 1), 5, o.hull > 40 ? '#69f0ae' : '#ff5252');
      txt('FUEL', 154, 8, '#fff', 7); R(ctx, 178, 9, 60, 5, '#333'); R(ctx, 178, 9, 60 * clamp(o.fuel / 100, 0, 1), 5, o.fuel > 30 ? '#fdd835' : '#ff5252');
    } else {
      txt(o.title || 'Fly!', 10, 8, '#ffd54f', fitSize(o.title || 'Fly!', 140, 7.5, 5.5));
      const k = clamp(o.t / o.dur, 0, 1); R(ctx, 160, 10, 70, 5, '#333'); R(ctx, 160, 10, 70 * k, 5, '#69f0ae');
      for (let i = 0; i < o.maxHits; i++) ctx.drawImage(i < o.maxHits - o.hits ? SPR.heart : SPR.heartE, 238 + i * 9, 8, 7, 6);
      if (o.res === 'lose') { box(80, 70, 160, 30, 'rgba(40,6,6,0.95)', '#ff5252'); txt('TOO MANY HITS!', 160, 80, '#ff8a80', 10, 'center'); }
    }
    if (o.t < 3.5) txt(Input.touch ? (o.canShoot ? 'Drag on the left to steer, touch the right side to shoot' : 'Drag your finger up and down to steer') : (o.canShoot ? 'Up/Down to steer, A to shoot' : 'Up/Down to steer'), 160, 160, '#fff', 7.5, 'center');
  };
}
