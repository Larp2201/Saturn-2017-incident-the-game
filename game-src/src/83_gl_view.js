// ================= 3D VIEW: first-person play for the 2017 chapter =================
// flat-shaded textured meshes (sky, planets, rings, sprites)
class FMesh {
  constructor() { this.v = []; this.buf = null; this.count = 0; }
  vert(p, u, c) { this.v.push(p[0], p[1], p[2], u[0], u[1], c[0], c[1], c[2], c[3] == null ? 1 : c[3]); }
  sphere(r, su, sv, colFn) { for (let i = 0; i < su; i++) for (let j = 0; j < sv; j++) { const P = (a, b) => { const th = a / su * TAU, ph = b / sv * Math.PI, p = [Math.cos(th) * Math.sin(ph) * r, Math.cos(ph) * r, Math.sin(th) * Math.sin(ph) * r]; return { p, u: [a / su, b / sv], c: colFn ? colFn(p) : [1, 1, 1, 1] }; }; const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), Dd = P(i, j + 1); for (const q of [A, C, B, A, Dd, C]) this.vert(q.p, q.u, q.c); } return this; }
  ring(r0, r1, seg, col) { for (let i = 0; i < seg; i++) { const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU, P = (r, a, u) => ({ p: [Math.cos(a) * r, 0, Math.sin(a) * r], u: [u, 0.5] }); const A = P(r0, a0, 0), B = P(r1, a0, 1), C = P(r1, a1, 1), Dd = P(r0, a1, 0); for (const q of [A, B, C, A, C, Dd]) this.vert(q.p, q.u, col); } return this; }
  upload() { const gl = GL3.gl; this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.v), gl.STATIC_DRAW); this.count = this.v.length / 9; this.v = null; return this; }
}
function canvasTex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const gl = GL3.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }

const View3D = {
  on: false, yaw: 0, pitch: 0, bob: 0, bobT: 0, moving: false, keys: new Set(), look: null, locked: false, flash: false, flashUser: null,
  muzzle: 0, kick: 0, swing: 0, hurtT: 0, fires: [], ghost: null, scare: null, eye: [0, 1.6, 0], VP: null, P: null, V: null, t: 0, res: 1,
  FL: { x: 300, y: 78, r: 11 }, RUN: { x: 256, y: 122, r: 11 },
  stam: 1, restT: 0, exhausted: false, sprinting: false, runLock: false, ranThisFrame: false, fovK: 0, gapS: 2, hitT: 0, killT: 0, prevHits: 0, prevKills: 0, lock: null,
  active() { return (Story.ch === 1 || Story.ch === 2) && Game.mode === 'play' && (Scene.bg === 'ship' || !!SC3[Scene.bg]) && this.ready(); },
  ready() { if (this.failed) return false; if (!GL3.ok && !GL3.init()) { this.failed = true; return false; } if (!this.sky) this.initRes(); return true; },
  initRes() {
    this.sky = new FMesh().sphere(400, 24, 12).upload();
    this.skyTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#02030a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = hash(i, 1) * w, y = (0.25 + hash(i, 2) * 0.5) * h, r = 80 + hash(i, 3) * 160, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${40 + hash(i, 4) * 60},${30 + hash(i, 5) * 40},${70 + hash(i, 6) * 90},0.1)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 2200; i++) { const b = hash(i, 9), s = b > 0.985 ? 2 : 1; g.fillStyle = `rgba(255,255,255,${0.3 + b * 0.7})`; g.fillRect(hash(i, 7) * w, hash(i, 8) * h, s, s); } });
    this.dayTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a2a66'); gr.addColorStop(0.45, '#5aa0e6'); gr.addColorStop(0.5, '#cfe6f7'); gr.addColorStop(0.55, '#7a8a6a'); gr.addColorStop(1, '#3a4a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    this.satTex = canvasTex(256, 128, (g, w, h) => { const cols = ['#e8d3a0', '#d9b77a', '#c9a065', '#e6cf9b', '#b8915c', '#ead9ae', '#cfae73']; for (let y = 0; y < h; y++) { g.fillStyle = cols[Math.floor((y / h * 22 + Math.sin(y * 0.7) * 0.8 + 22) % cols.length)]; g.fillRect(0, y, w, 1); } });
    this.goldTex = canvasTex(256, 128, (g, w, h) => { for (let y = 0; y < h; y++) { g.fillStyle = ['#ffd54f', '#e0b030', '#ffca28', '#c49000'][Math.floor(y / 9) % 4]; g.fillRect(0, y, w, 1); } });
    this.ringTex = canvasTex(256, 4, (g, w) => { for (let x = 0; x < w; x++) { const a = (0.25 + 0.5 * Math.abs(Math.sin(x * 0.11)) + 0.25 * hash(x, 3)) * (x < 20 || x > w - 10 ? 0.2 : 1) * (x > 150 && x < 165 ? 0.1 : 1); g.fillStyle = `rgba(230,210,170,${a})`; g.fillRect(x, 0, 1, 4); } });
    this.earthTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#1e5aa8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = hash(i, 2) > 0.4 ? '#3d8b3d' : '#c2a46a'; g.beginPath(); g.ellipse(hash(i, 3) * w, (0.2 + hash(i, 4) * 0.6) * h, 6 + hash(i, 5) * 20, 4 + hash(i, 6) * 10, 0, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 50; i++) g.fillRect(hash(i, 7) * w, hash(i, 8) * h, 12 + hash(i, 9) * 20, 2); });
    this.marsTex = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#b5512b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.fillStyle = hash(i, 2) > 0.5 ? '#8a3a1e' : '#d07040'; g.fillRect(hash(i, 3) * w, hash(i, 4) * h, 4 + hash(i, 5) * 12, 2 + hash(i, 6) * 5); } });
    this.dotTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    this.planet = new FMesh().sphere(1, 24, 14, p => { const l = clamp(0.25 + 0.85 * Math.max(0, (p[0] * -0.6 + p[1] * 0.3 + p[2] * 0.5)), 0.12, 1); return [l, l, l, 1]; }).upload();
    this.ring = new FMesh().ring(1.25, 2.3, 48, [1, 1, 1, 1]).upload();
    this.bbBuf = GL3.gl.createBuffer(); this.bbData = new Float32Array(9 * 6 * 1200);
  },

  // ---------------- input ----------------
  bindInput() {
    if (this.bound) return; this.bound = true;
    addEventListener('keydown', e => { this.keys.add(e.code); if (e.code === 'KeyF' && this.on) this.toggleFlash(); });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    cv.addEventListener('pointerdown', e => {
      if (!this.on || !this.canLook()) return;
      const p = toLogical(e.clientX, e.clientY);
      if (e.pointerType === 'mouse') {
        if (!this.locked && !this.noLock && cv.requestPointerLock && !Mini.active && !UI.dlg) { try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => { this.lockFailed(); }); } catch (_) { this.lockFailed(); } }
        if (!this.locked) this.mdrag = { x: e.clientX, y: e.clientY, moved: 0, t: performance.now() };
        return;
      }
      if (inCirc(p, this.FL)) { this.toggleFlash(); return; }
      if (Scene.bg === 'ship' && inCirc(p, this.RUN)) { this.runLock = !this.runLock; sfx('select'); return; }
      if (p.x > W * 0.45 && !inCirc(p, this.RUN) && !inCirc(p, Input.A) && !inCirc(p, Input.B) && !(Input.gunOn && inCirc(p, Input.G)) && !inRect(p, Input.P) && !this.look) this.look = { id: e.pointerId, x: p.x, y: p.y };
    });
    cv.addEventListener('pointermove', e => {
      // no mouse lock (some browsers and embedded pages): hold the button and drag to look
      if (this.mdrag && e.pointerType === 'mouse' && !this.locked && (e.buttons & 1) && this.on && this.canLook()) { const dx = e.clientX - this.mdrag.x, dy = e.clientY - this.mdrag.y, s = 0.0045 * (Save.d.settings.look3d || 5) / 5; this.yaw += dx * s; this.pitch = clamp(this.pitch - dy * s * (Save.d.settings.invY ? -1 : 1), -1.1, 1.1); this.mdrag.x = e.clientX; this.mdrag.y = e.clientY; this.mdrag.moved += Math.abs(dx) + Math.abs(dy); }
      if (this.look && this.look.id === e.pointerId) { const p = toLogical(e.clientX, e.clientY); if (Math.abs(p.x - this.look.x) > 60 || Math.abs(p.y - this.look.y) > 60) { this.look.x = p.x; this.look.y = p.y; return; } const k = (Save.d.settings.look3d || 5) / 5; this.yaw += (p.x - this.look.x) * 0.018 * k; this.pitch = clamp(this.pitch - (p.y - this.look.y) * 0.014 * k * (Save.d.settings.invY ? -1 : 1), -1.1, 1.1); this.look.x = p.x; this.look.y = p.y; }
    });
    const end = e => { if (this.look && this.look.id === e.pointerId) this.look = null; if (e.pointerType === 'mouse' && this.mdrag) { if (this.noLock && this.on && this.mdrag.moved < 6 && performance.now() - this.mdrag.t < 450 && this.canLook()) Input.hit.a = true; this.mdrag = null; } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    document.addEventListener('pointerlockerror', () => this.lockFailed());
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === cv; this.skipMoves = 2; if (!this.locked) Input.kb.a = false; });
    addEventListener('focus', () => { this.skipMoves = 2; });
    document.addEventListener('mousemove', e => {
      if (!(this.locked && this.on && this.canLook())) return;
      if (this.skipMoves > 0) { this.skipMoves--; return; }
      let mx = ROT ? -e.movementY : e.movementX, my = ROT ? -e.movementX : e.movementY;
      // some browsers send one huge jump when the mouse is captured or the window regains focus: ignore it
      if (Math.abs(mx) > 160 || Math.abs(my) > 160) return;
      const s = 0.0024 * (Save.d.settings.look3d || 5) / 5; this.yaw += mx * s; this.pitch = clamp(this.pitch - my * s * (Save.d.settings.invY ? -1 : 1), -1.1, 1.1);
    });
    document.addEventListener('mousedown', e => { if (this.locked && e.button === 0) Input.kb.a = Input.hit.a = true; });
    document.addEventListener('mouseup', e => { if (this.locked && e.button === 0) Input.kb.a = false; });
  },
  lockFailed() { if (this.noLock) return; this.noLock = true; if (this.on) UI.toast('Hold the mouse button and drag to look. Click = use', '#ffd54f'); },
  canLook() { return Scene.bg === 'ship' && !(World.player && World.player.hidden) && !Mini.active && !UI.board && !Game.paused; },
  toggleFlash() { this.flashUser = !this.flashOn(); sfx('select'); },
  flashOn() { if (this.flashUser != null) return this.flashUser; return Ship.dark || this.roomDark(); },
  roomDark() { const r = World.room, S = MAP && MAP.style3 && MAP.style3[r]; return !!(S && S.lights === false); },

  // ---------------- update ----------------
  axes() {
    const K = this.keys; let f = 0, s = 0, turn = 0;
    if (K.has('KeyW') || K.has('ArrowUp')) f += 1; if (K.has('KeyS') || K.has('ArrowDown')) f -= 1;
    if (K.has('KeyA')) s -= 1; if (K.has('KeyD')) s += 1;
    if (K.has('ArrowLeft')) turn -= 1; if (K.has('ArrowRight')) turn += 1;
    const run = K.has('ShiftLeft') || K.has('ShiftRight') || this.runLock;
    if (Input.joy) { const dx = Input.joy.x - Input.joy.ox, dy = Input.joy.y - Input.joy.oy, m = Math.hypot(dx, dy); if (m > 3) { const k = Math.min(1, m / 20); s += dx / m * k; f -= dy / m * k; } }
    return { f, s, turn, run };
  },
  // move with wall sliding: brushing a wall or a door frame keeps your speed along it instead of sticking
  slide(p, dx, dy, sp) {
    const okX = boxFree(p.x + dx, p.y, 4, 10); if (okX) p.x += dx;
    const okY = boxFree(p.x, p.y + dy, 4, 10); if (okY) p.y += dy;
    if (!okX && okY && Math.abs(dy) > sp * 0.15) { const e = Math.sign(dy) * Math.max(0, sp * 0.9 - Math.abs(dy)); if (e && boxFree(p.x, p.y + e, 4, 10)) p.y += e; }
    else if (!okY && okX && Math.abs(dx) > sp * 0.15) { const e = Math.sign(dx) * Math.max(0, sp * 0.9 - Math.abs(dx)); if (e && boxFree(p.x + e, p.y, 4, 10)) p.x += e; }
    else if (!okX && !okY) {
      // walking into the edge of a doorway: nudge sideways into the gap
      for (const k of [1, 2, 3, 4, 5, 6]) {
        if (Math.abs(dy) >= Math.abs(dx)) { for (const sx of [k, -k]) if (boxFree(p.x + sx, p.y + dy, 4, 10)) { p.x += Math.sign(sx) * Math.min(Math.abs(sx), sp * 0.8); return; } }
        else { for (const sy of [k, -k]) if (boxFree(p.x + dx, p.y + sy, 4, 10)) { p.y += Math.sign(sy) * Math.min(Math.abs(sy), sp * 0.8); return; } }
      }
    }
    else if (!okX && Math.abs(dx) > Math.abs(dy)) { for (const sy of [1, 2, 3, 4, 5, 6]) for (const d of [sy, -sy]) if (boxFree(p.x + dx, p.y + d, 4, 10)) { p.y += Math.sign(d) * Math.min(Math.abs(d), sp * 0.8); return; } }
    else if (!okY && Math.abs(dy) > Math.abs(dx)) { for (const sx of [1, 2, 3, 4, 5, 6]) for (const d of [sx, -sx]) if (boxFree(p.x + d, p.y + dy, 4, 10)) { p.x += Math.sign(d) * Math.min(Math.abs(d), sp * 0.8); return; } }
  },
  // if a cutscene or a spawn ever leaves you inside furniture, step out to the nearest clear spot
  unstick(p) {
    if (!p || boxFree(p.x, p.y, 4, 10)) return;
    for (let r = 2; r <= 48; r += 2) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (boxFree(x, y, 4, 10)) { p.x = x; p.y = y; return; } }
  },
  move(dt) {
    const p = World.player, A = this.axes(); this.unstick(p);
    this.yaw += A.turn * 2.4 * dt;
    let dx = Math.cos(this.yaw) * A.f - Math.sin(this.yaw) * A.s, dy = Math.sin(this.yaw) * A.f + Math.cos(this.yaw) * A.s;
    const m = Math.hypot(dx, dy); this.moving = m > 0.05;
    if (this.moving) {
      // sprint: hold Shift (or tap RUN on a phone); it runs on stamina
      this.sprinting = A.run && !this.exhausted && this.stam > 0 && A.f > -0.2;
      if (this.sprinting) { this.ranThisFrame = true; this.stam = Math.max(0, this.stam - dt * 0.2); this.restT = 0.9; if (this.stam <= 0) { this.exhausted = true; this.sprinting = false; sfx('back'); } }
      const sp = (Combat.active ? 34 : 30) * (this.sprinting ? 1.8 : 1) * Math.min(1, m) * dt; dx = dx / m * sp; dy = dy / m * sp;
      this.slide(p, dx, dy, sp);
      this.bobT += dt * (this.sprinting ? 13 : 9); p.anim += dt;
    }
    p.moving = this.moving;
    const a = ((this.yaw % TAU) + TAU) % TAU; p.dir = a < Math.PI / 4 || a > 7 * Math.PI / 4 ? 'right' : a < 3 * Math.PI / 4 ? 'down' : a < 5 * Math.PI / 4 ? 'left' : 'up';
  },
  update(dt) {
    this.t += dt; this.muzzle = Math.max(0, this.muzzle - dt); this.kick = Math.max(0, this.kick - dt * 6); this.swing = Math.max(0, this.swing - dt * 4); this.hurtT = Math.max(0, this.hurtT - dt);
    this.bob = this.moving ? Math.sin(this.bobT) * (this.sprinting ? 0.055 : 0.035) : this.bob * 0.85;
    if (!this.ranThisFrame) { this.sprinting = false; this.restT -= dt; if (this.restT <= 0) this.stam = Math.min(1, this.stam + dt * 0.3); if (this.exhausted && this.stam > 0.35) this.exhausted = false; }
    this.ranThisFrame = false;
    this.fovK += ((this.sprinting && this.moving ? 1 : 0) - this.fovK) * Math.min(1, dt * 6);
    // reticle: spreads while you move, run or shoot; flashes when you land a hit
    const gap = 1.8 + (this.moving ? 0.9 : 0) + (this.sprinting ? 1.6 : 0) + this.kick * 2.4 + this.swing * 1.4;
    this.gapS += (gap - this.gapS) * Math.min(1, dt * 14);
    this.hitT = Math.max(0, this.hitT - dt); this.killT = Math.max(0, this.killT - dt);
    if (Combat.active) {
      const hits = Combat.en.reduce((n, e) => n + (e.flash > 0.07 ? 1 : 0), 0) + (Combat.boss && Combat.boss.flash > 0.05 ? 1 : 0);
      if (hits > this.prevHits) this.hitT = 0.2; this.prevHits = hits;
      if (Combat.kills > this.prevKills) this.killT = 0.3; this.prevKills = Combat.kills;
      this.lock = Combat.cfg.armed && !Combat.over && World.player ? this.target(true) : null;
    } else { this.prevHits = 0; this.prevKills = 0; this.lock = null; }
    if (this.locked && (Mini.active || Game.paused || UI.board || (UI.dlg && UI.dlg.choices) || Scene.bg !== 'ship') && document.exitPointerLock) document.exitPointerLock();
    if (this.ghost) { this.ghost.t -= dt; if (this.ghost.t <= 0) this.ghost = null; }
    if (this.scare) this.scare.t += dt;
    if (Ship.flicker > 0) Ship.flicker -= dt;
    if (Scene.bg !== 'ship') return;
    LV.build(); LV.updateDoors(dt);
    // during conversations, turn to look at whoever is talking
    const free = !Script.busy;
    if (!free || UI.dlg) {
      const who = UI.dlg && UI.dlg.who, n = who && (World.npcs[who] || (who === 'keyahmed' && World.npcs.ahmed));
      const p = World.player;
      if (n && n.vis && p && dist(n.x, n.y, p.x, p.y) < 90 && !(UI.dlg.text || '').startsWith('(radio)')) { const ty = Math.atan2(n.y - p.y, n.x - p.x); let d = ty - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, dt * 4); this.pitch += (-0.08 - this.pitch) * Math.min(1, dt * 3); }
      else if (p && p.moving && this.lastP) { const mx = p.x - this.lastP.x, my = p.y - this.lastP.y; if (Math.hypot(mx, my) > 0.2) { const ty = Math.atan2(my, mx); let d = ty - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, dt * 5); } }
    }
    if (World.player) this.lastP = { x: World.player.x, y: World.player.y };
  },
  // what you are looking at that you can use
  findNear() {
    const p = World.player; if (!p) return null; let best = null, bs = 1e9;
    const px = p.x, py = p.y - 6, fx = Math.cos(this.yaw), fy = Math.sin(this.yaw);
    const consider = (tx, ty, d, maxD, obj) => { if (d > maxD) return; const ax = tx - px, ay = ty - py, l = Math.hypot(ax, ay) || 1, cos = (ax * fx + ay * fy) / l; if (cos < 0.72 && d > 10) return; const sc = d + (1 - cos) * 60; if (sc < bs) { bs = sc; best = obj; } };
    for (const id in SPOTS) {
      const s = SPOTS[id]; if (s.f.on === false) continue;
      if ((id === 'pod1' && !Ship.pod1) || (id === 'pod2' && !Ship.pod2)) continue;
      const f = s.f, nx = clamp(px, f.x, f.x + f.w), ny = clamp(py, f.y, f.y + f.h), dRect = f.kind === 'none' ? dist(px, py, s.x, s.y) : Math.hypot(px - nx, py - ny);
      consider(f.kind === 'none' ? s.x : f.x + f.w / 2, f.kind === 'none' ? s.y - 10 : f.y + f.h / 2, Math.min(dRect, dist(p.x, p.y, s.x, s.y)), f.kind === 'none' ? 28 : 20, { kind: 'spot', id, x: s.x, y: s.y, label: s.label });
    }
    for (const id in World.npcs) { const n = World.npcs[id]; if (!n.vis || n.noTalk) continue; const d = dist(px, py, n.x, n.y - 6); consider(n.x, n.y - 6, d, n.reach || 24, { kind: n.dead ? 'body' : 'npc', id, x: n.x, y: n.y, label: n.dead ? '...' : (n.label || 'Talk') }); }
    return best;
  },
  target(lockOnly) { // aim where you look, with a little help
    const p = World.player, px = p.x, py = p.y - 7, melee = Combat.cfg && Combat.cfg.melee; let best = null, ba = 0.2;
    const check = (x, y, r, e, h) => { const d = dist(x, y, px, py); if (d > (melee ? 34 : 190)) return; const a = Math.abs(Math.atan2(Math.sin(Math.atan2(y - py, x - px) - this.yaw), Math.cos(Math.atan2(y - py, x - px) - this.yaw))); if (a < ba + r / Math.max(d, 1)) { ba = a; best = { x, y, e, h }; } };
    for (const e of Combat.en) check(e.x, e.y - 7, 6, e, 1.15);
    if (Combat.boss && Combat.boss.hp > 0 && Combat.boss.state !== 'blink') check(Combat.boss.x, Combat.boss.y - 14, 12, Combat.boss, 1.7);
    if (lockOnly) return best;
    return best || { x: px + Math.cos(this.yaw) * 120, y: py + Math.sin(this.yaw) * 120 };
  },

  // ---------------- rendering ----------------
  setupFrame() {
    const gl = GL3.gl, q = [0.5, 0.75, 1][(Save.d.settings.q3d != null ? Save.d.settings.q3d : 1)] * this.res;
    const w = Math.round(clamp(W * S * q, 320, 1280)), h = Math.round(w * H / W);
    GL3.resize(w, h); gl.viewport(0, 0, w, h);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.depthMask(true);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  },
  camera(eye, yaw, pitch, fov = 1.22) {
    this.eye = eye; this.camYaw = yaw; this.camPitch = pitch;
    this.P = M4.persp(fov, GL3.w / GL3.h, 0.05, 900);
    this.V = M4.chain(M4.RX(-pitch), M4.RY(yaw + Math.PI / 2), M4.T(-eye[0], -eye[1], -eye[2]));
    this.VP = M4.mul(this.P, this.V);
  },
  useLit(lights, opt = {}) {
    this.lastLit = [lights, opt];
    const gl = GL3.gl, L = GL3.lit, u = L.u; gl.useProgram(L.p);
    gl.uniformMatrix4fv(u.uVP, false, opt.VP || this.VP);
    const lp = new Float32Array(24), lc = new Float32Array(32), n = Math.min(8, lights.length);
    for (let i = 0; i < n; i++) { const l = lights[i]; lp.set([l.x, l.y, l.z], i * 3); lc.set([l.c[0], l.c[1], l.c[2], l.r], i * 4); }
    gl.uniform3fv(u.uLP, lp); gl.uniform4fv(u.uLC, lc); gl.uniform1i(u.uNL, n);
    const amb = opt.amb || [0.05, 0.055, 0.07]; gl.uniform3fv(u.uAmb, amb); gl.uniform3fv(u.uEye, opt.eye || this.eye);
    const fl = opt.flash; gl.uniform3fv(u.uFP, fl ? fl.p : [0, 0, 0]); gl.uniform3fv(u.uFD, fl ? fl.d : [0, 0, 1]); gl.uniform4fv(u.uFC, fl ? [fl.c[0], fl.c[1], fl.c[2], fl.r] : [0, 0, 0, 0]);
    gl.uniform3fv(u.uFog, opt.fog || [0.01, 0.012, 0.02]); gl.uniform1f(u.uFogD, opt.fogD != null ? opt.fogD : 0.045);
    gl.uniform4fv(u.uTint, [1, 1, 1, 0]); gl.uniform1f(u.uEmitK, opt.emit != null ? opt.emit : 1); gl.uniform3fv(u.uCol, [1, 1, 1]);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, Atlas.D); gl.uniform1i(u.uD, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, Atlas.Nm); gl.uniform1i(u.uNm, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, Atlas.E); gl.uniform1i(u.uE, 2);
    for (let i = 0; i < 5; i++) gl.enableVertexAttribArray(i);
  },
  drawMesh(mesh, M, tint, col) {
    if (!mesh || !mesh.count) return;
    const gl = GL3.gl, u = GL3.lit.u;
    gl.uniformMatrix4fv(u.uM, false, M || M4.ident());
    gl.uniform4fv(u.uTint, tint || [1, 1, 1, 0]); gl.uniform3fv(u.uCol, col || [1, 1, 1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 52, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 52, 12); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 52, 24); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 52, 32); gl.vertexAttribPointer(4, 3, gl.FLOAT, false, 52, 40);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  },
  useFlat() { const gl = GL3.gl; gl.useProgram(GL3.flat.p); gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i); },
  drawF(fm, M, tex, col = [1, 1, 1, 1], VP) {
    const gl = GL3.gl, u = GL3.flat.u;
    gl.uniformMatrix4fv(u.uVP, false, VP || this.VP); gl.uniformMatrix4fv(u.uM, false, M);
    gl.uniform1f(u.uUseTex, tex ? 1 : 0); gl.uniform4fv(u.uCol, col);
    if (tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.uTex, 0); }
    gl.bindBuffer(gl.ARRAY_BUFFER, fm.buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 36, 20);
    gl.drawArrays(gl.TRIANGLES, 0, fm.count);
  },
  drawSky(tex, planets) {
    const gl = GL3.gl; this.useFlat(); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    this.drawF(this.sky, M4.T(this.eye[0], this.eye[1], this.eye[2]), tex || this.skyTex);
    for (const pl of planets || []) {
      const M = M4.chain(M4.T(this.eye[0] + pl.x, this.eye[1] + pl.y, this.eye[2] + pl.z), M4.RY(pl.spin || 0), M4.RZ(pl.tilt || 0), M4.S(pl.r));
      this.drawF(this.planet, M, pl.tex);
      if (pl.rings) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); this.drawF(this.ring, M4.chain(M, M4.RX(0.08)), this.ringTex, [1, 1, 1, 0.9]); gl.disable(gl.BLEND); }
    }
    gl.depthMask(true); gl.enable(gl.CULL_FACE);
  },
  // billboards: glows, bullets, sparks
  beginBB() { this.bbN = 0; },
  bb(x, y, z, size, c) {
    if (this.bbN >= 1200) return;
    const V = this.V, rx = [V[0], V[4], V[8]], ry = [V[1], V[5], V[9]], o = this.bbN * 54, d = this.bbData;
    const corner = (sx, sy, u, v, k) => { const b = o + k * 9; d[b] = x + (rx[0] * sx + ry[0] * sy) * size; d[b + 1] = y + (rx[1] * sx + ry[1] * sy) * size; d[b + 2] = z + (rx[2] * sx + ry[2] * sy) * size; d[b + 3] = u; d[b + 4] = v; d[b + 5] = c[0]; d[b + 6] = c[1]; d[b + 7] = c[2]; d[b + 8] = c[3]; };
    corner(-1, -1, 0, 1, 0); corner(1, -1, 1, 1, 1); corner(1, 1, 1, 0, 2); corner(-1, -1, 0, 1, 3); corner(1, 1, 1, 0, 4); corner(-1, 1, 0, 0, 5);
    this.bbN++;
  },
  flushBB() {
    if (!this.bbN) return; const gl = GL3.gl; this.useFlat();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bbBuf); gl.bufferData(gl.ARRAY_BUFFER, this.bbData.subarray(0, this.bbN * 54), gl.DYNAMIC_DRAW);
    const u = GL3.flat.u; gl.uniformMatrix4fv(u.uVP, false, this.VP); gl.uniformMatrix4fv(u.uM, false, M4.ident()); gl.uniform1f(u.uUseTex, 1); gl.uniform4fv(u.uCol, [1, 1, 1, 1]);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.dotTex); gl.uniform1i(u.uTex, 0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 36, 20);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    gl.drawArrays(gl.TRIANGLES, 0, this.bbN * 6);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE); this.bbN = 0;
  },
  drawPerson(who, x, z, yaw, o = {}) {
    const P = Models.person(PEOPLE[who] ? who : 'callum'), s = o.scale || 1;
    let base = M4.chain(M4.T(x, o.lift || 0, z), M4.RY(-yaw), M4.S(s));
    if (o.dead) base = M4.chain(base, M4.T(0.85, 0.12, 0), M4.RZ(Math.PI / 2));
    const sw = o.dead ? 0 : (o.swing || 0), tint = o.tint;
    const pivot = (px, py, pz, R) => M4.chain(base, M4.T(px, py, pz), R, M4.T(-px, -py, -pz));
    this.drawMesh(P.torso, base, tint);
    this.drawMesh(P.head, o.talk ? pivot(0, 1.45, 0, M4.RZ(Math.sin(this.t * 14) * 0.08)) : o.look ? pivot(0, 1.45, 0, M4.RY(o.look)) : base, tint);
    this.drawMesh(P.armL, pivot(0, 1.4, -SHOULDER3, M4.RZ(sw + (o.armUp || 0))), tint); this.drawMesh(P.armR, pivot(0, 1.4, SHOULDER3, M4.RZ(-sw + (o.armUp || 0))), tint);
    this.drawMesh(P.legL, pivot(0, 0.88, -0.09, M4.RZ(-sw * 0.8)), tint); this.drawMesh(P.legR, pivot(0, 0.88, 0.09, M4.RZ(sw * 0.8)), tint);
  },
  dirYaw(d) { return { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[d] || 0; },
  gatherLights() {
    const t = this.t, ex = this.eye[0], ez = this.eye[2], out = [];
    for (const L of LV.lights) {
      const d = Math.hypot(L.x - ex, L.z - ez); if (d > L.r + 14) continue;
      let c = L.c, k = 1;
      if (L.flicker || Ship.flicker > 0) k *= hash(Math.floor(t * 14), L.x + L.z) > 0.45 ? 1 : 0.05;
      if (Ship.dark && !L.keep) { if ((Math.round(L.x + L.z) % 2) !== 0) continue; c = [0.35, 0.04, 0.03]; k = 0.8; }
      else if (Ship.red && !L.keep) { const s = 0.55 + 0.45 * Math.sin(t * 5 + L.x * 0.3); c = [c[0] * 0.3 + 1.1 * s, c[1] * 0.15, c[2] * 0.12]; }
      out.push({ x: L.x, y: L.y, z: L.z, c: [c[0] * k, c[1] * k, c[2] * k], r: L.r, s: (c[0] + c[1] + c[2]) * k / (1 + d * d * 0.05) });
    }
    for (const L of this.dyn) out.push(Object.assign({ s: 100 }, L));
    out.sort((a, b) => b.s - a.s);
    return out.slice(0, 8);
  },

  render() {
    const gl = GL3.gl; this.setupFrame();
    if (Scene.bg !== 'ship') { if (SC3[Scene.bg]) SC3[Scene.bg](Scene.t, Scene.p); return; }
    const p = World.player; if (!p) return;
    const hh = LV.tileH(Math.floor(p.x / TS), Math.floor((p.y - 6) / TS)) || 3.2, eyeH = Math.min(1.62, hh - 0.32);
    this.camera([p.x * U3, eyeH + this.bob - (p.dead ? 1.3 : 0), (p.y - 6) * U3], this.yaw, this.pitch, (Save.d.settings.fov ? 1.38 : 1.22) + this.fovK * 0.09);
    // dynamic lights
    this.dyn = [];
    if (this.muzzle > 0) this.dyn.push({ x: this.eye[0] + Math.cos(this.yaw) * 0.6, y: this.eye[1] - 0.2, z: this.eye[2] + Math.sin(this.yaw) * 0.6, c: [2.2, 1.6, 0.8], r: 7 });
    if (Combat.active && Combat.boss) { const B = Combat.boss; this.dyn.push({ x: B.x * U3, y: 2.2, z: (B.y - 10) * U3, c: [1.6, 1.2, 0.3], r: 7 }); }
    for (const q of Combat.pel || []) if (q.rocket) this.dyn.push({ x: q.x * U3, y: 1.3, z: q.y * U3, c: [1.5, 0.8, 0.2], r: 4 });
    for (const f of this.fires) this.dyn.push({ x: f.x * U3, y: 0.8, z: (f.y - 6) * U3, c: [2.2 * (0.8 + 0.2 * Math.sin(this.t * 23 + f.x)), 0.9, 0.2], r: 7 });
    if (this.boom > 0) { this.boom -= 1 / 60; this.dyn.push({ x: this.boomP[0], y: 1.5, z: this.boomP[1], c: [3, 1.8, 0.6], r: 9 }); }
    const lights = this.gatherLights();
    const dark = Ship.dark || this.roomDark(), fl = this.flashOn();
    const flash = fl ? { p: [this.eye[0] + Math.cos(this.yaw) * 0.2, this.eye[1] - 0.15, this.eye[2] + Math.sin(this.yaw) * 0.2], d: norm3([Math.cos(this.yaw) * Math.cos(this.pitch - 0.1), Math.sin(this.pitch - 0.1), Math.sin(this.yaw) * Math.cos(this.pitch - 0.1)]), c: [2.6, 2.5, 2.2], r: 24 } : null;
    const sat = Math.min(40, 2 + Story.day * 3.2);
    this.drawSky(null, [{ x: 300, y: 20, z: -120, r: sat, tex: this.satTex, rings: true, tilt: 0.35, spin: this.t * 0.01 }]);
    const S3 = MAP.style3 && MAP.style3[World.room] || {};
    this.useLit(lights, { flash, amb: dark ? [0.012, 0.012, 0.018] : (S3.amb ? RGB3(S3.amb).map(v => v * 0.25) : [0.05, 0.055, 0.07]), fog: dark ? [0, 0, 0] : [0.012, 0.014, 0.022], fogD: dark ? 0.09 : 0.04, emit: dark ? 0.6 : 1 });
    this.drawMesh(LV.mesh, M4.ident());
    // doors
    for (const dr of LV.doors) {
      const T2 = TS * U3, x0 = dr.x0 * T2, x1 = dr.x1 * T2, z0 = dr.y0 * T2, z1 = dr.y1 * T2, span = dr.vert ? x1 - x0 : z1 - z0, half = span / 2, sl = dr.open * (half - 0.05), mesh = dr.vent ? LV.grateMesh : LV.doorMesh, h = dr.h;
      const tint = dr.locked ? [1.3, 0.5, 0.5, 0] : null;
      if (dr.vent) { if (dr.open > 0.9) continue; const M = dr.vert ? M4.chain(M4.T((x0 + x1) / 2, 0, (z0 + z1) / 2), M4.S(span, h * (1 - dr.open), 1)) : M4.chain(M4.T((x0 + x1) / 2, 0, (z0 + z1) / 2), M4.RY(Math.PI / 2), M4.S(span, h * (1 - dr.open), 1)); this.drawMesh(mesh, M, tint); continue; }
      for (const sgn of [-1, 1]) {
        const off = sgn * (half / 2 + sl);
        const M = dr.vert ? M4.chain(M4.T((x0 + x1) / 2 + off, 0, (z0 + z1) / 2), M4.S(half, h - 0.15, 1)) : M4.chain(M4.T((x0 + x1) / 2, 0, (z0 + z1) / 2 + off), M4.RY(Math.PI / 2), M4.S(half, h - 0.15, 1));
        this.drawMesh(mesh, M, tint);
      }
    }
    // escape pods
    for (const id of ['pod1', 'pod2']) { const f = FURN.find(q => q.id === id); if (!f || !Ship[id]) continue; this.drawMesh(Models.pod(), M4.chain(M4.T((f.x + f.w / 2) * U3, 1.0, (f.y + f.h / 2) * U3), M4.RY(Math.PI / 2), M4.S(1.15))); }
    // people
    for (const id in World.npcs) {
      const n = World.npcs[id]; if (!n.vis || n.img) continue;
      if (n.ry3 == null) n.ry3 = this.dirYaw(n.dir);
      let want = this.dirYaw(n.dir);
      if (n.lx3 != null && Math.hypot(n.x - n.lx3, n.y - n.ly3) > 0.15) want = Math.atan2(n.y - n.ly3, n.x - n.lx3);
      n.lx3 = n.x; n.ly3 = n.y;
      let d = Math.atan2(Math.sin(want - n.ry3), Math.cos(want - n.ry3)); n.ry3 += d * Math.min(1, 1 / 60 * 8);
      const talk = UI.dlg && (UI.dlg.who === n.id || (UI.dlg.who === 'keyahmed' && n.who === 'keyahmed'));
      this.drawPerson(n.who, n.x * U3, (n.y - 6) * U3, n.ry3, { swing: n.moving ? Math.sin(n.anim * 9) * 0.55 : 0, talk, dead: n.dead, armUp: n.gun ? -1.2 : 0 });
    }
    // the medbay body scan: a hologram over the scanner, with something key-shaped inside
    if (this.holo) {
      const h = this.holo, hx = h.x * U3, hz = h.y * U3, spin = this.t * 0.8;
      this.drawPerson('ahmed', hx, hz, spin, { tint: [0.15, 0.6, 1.0, 0.18], lift: 0.25 });
      this.drawMesh(Models.key(), M4.chain(M4.T(hx, 1.45, hz), M4.RY(-spin), M4.RZ(Math.sin(this.t * 3) * 0.15), M4.S(0.75)), [1, 0.85, 0.3, 0.35 + 0.25 * Math.abs(Math.sin(this.t * 5))]);
    }
    if (typeof C2S !== 'undefined' && C2S.active) C2S.draw3(this);
    // combat
    this.beginBB();
    if (typeof C2S !== 'undefined' && C2S.active) C2S.drawBB(this);
    if (this.holo) { const h = this.holo; for (let i = 0; i < 10; i++) this.bb(h.x * U3 + Math.sin(this.t * 2 + i) * 0.35, 0.3 + ((this.t * 0.6 + i / 10) % 1) * 2.0, h.y * U3 + Math.cos(this.t * 2 + i) * 0.35, 0.05, [0.4, 0.85, 1, 0.8]); this.bb(h.x * U3, 1.45, h.y * U3, 0.35, [1, 0.8, 0.2, 0.45]); }
    if (Combat.active) {
      const K = Models.key();
      for (const e of Combat.en) {
        const x = e.x * U3, z = (e.y - 7) * U3, y = 1.15 + Math.sin(this.t * 4 + e.x) * 0.1, face = Math.atan2(this.eye[2] - z, this.eye[0] - x);
        this.drawMesh(K, M4.chain(M4.T(x, y, z), M4.RY(-face + Math.PI / 2), M4.RZ(Math.sin(this.t * 3 + e.y) * 0.2), M4.S(1.5)), e.flash > 0 ? [1, 1, 1, 0.6] : e.frozen > 0 ? [0.6, 0.8, 1.3, 0.1] : null);
        this.bb(x, y + 0.42, z, 0.22, [1, 0.3, 0.2, 0.35]);
      }
      const B = Combat.boss;
      if (B && B.hp > 0 && B.state !== 'blink') {
        const bx = B.x * U3, bz = (B.y - 8) * U3, face = Math.atan2(p.y - B.y, p.x - B.x);
        if (Combat.cfg.bossType === 'meshach3') Combat.draw3(this, bx, bz, face);
        else this.drawPerson('keyahmed', bx, bz, face, { scale: 1.35, swing: Math.sin(this.t * 6) * 0.3, armUp: B.state === 'tele' || B.state === 'spiral' ? -1.6 : 0, tint: B.flash > 0 ? [1, 1, 1, 0.5] : null });
        if (Combat.cfg.bossType !== 'meshach3') for (let i = 0; i < 6; i++) { const a = this.t * 1.5 + i / 6 * TAU; this.drawMesh(K, M4.chain(M4.T(bx + Math.cos(a) * 1.3, 1.6 + Math.sin(a * 2) * 0.3, bz + Math.sin(a) * 1.3), M4.RY(-a), M4.S(1.1))); }
        if (Combat.cfg.bossType !== 'meshach3') this.bb(bx, 2.2, bz, 1.6, [1, 0.8, 0.2, 0.25]);
      }
      for (const q of Combat.pel) { const c = hexRGB(q.col || '#fff59d'); this.bb(q.x * U3, 1.3, q.y * U3, q.rocket ? 0.35 : q.big ? 0.22 : 0.12, [c[0], c[1], c[2], 1]); }
      for (const q of Combat.ep) { if (q.hidden) continue; const c = q.col ? hexRGB(q.col) : null; this.bb(q.x * U3, q.h3 || 1.3, q.y * U3, q.sz || 0.22, c ? [c[0], c[1], c[2], 1] : q.bolt ? [1, 0.3, 0.3, 1] : [1, 0.75, 0.2, 1]); }
      if (Combat.drawBB3) Combat.drawBB3(this);
      for (const k of Combat.picks) { if (k.t < 3 && Math.floor(k.t * 8) % 2) continue; const y = 0.45 + Math.sin(this.t * 5 + k.x) * 0.08; if (k.ammo) { this.bb(k.x * U3, y, (k.y - 4) * U3, 0.2, [1, 0.85, 0.3, 1]); this.bb(k.x * U3, y, (k.y - 4) * U3, 0.5, [1, 0.8, 0.2, 0.3]); } else { this.bb(k.x * U3 - 0.07, y + 0.05, (k.y - 4) * U3, 0.13, [1, 0.25, 0.35, 1]); this.bb(k.x * U3 + 0.07, y + 0.05, (k.y - 4) * U3, 0.13, [1, 0.25, 0.35, 1]); this.bb(k.x * U3, y - 0.05, (k.y - 4) * U3, 0.13, [1, 0.25, 0.35, 1]); this.bb(k.x * U3, y, (k.y - 4) * U3, 0.55, [1, 0.3, 0.4, 0.3]); } }
      for (const r of Combat.rain || []) if (r.t > 0) this.bb(r.x * U3, 0.05, r.y * U3, 0.9, [1, 0.2, 0.1, 0.4 + 0.3 * Math.sin(this.t * 20)]); else this.bb(r.x * U3, 0.6, r.y * U3, 0.8, [1, 0.8, 0.2, 0.8]);
    }
    if (this.ghost || this.scare) { this.useLit(lights, { flash, amb: dark ? [0.012, 0.012, 0.018] : [0.05, 0.055, 0.07], fog: dark ? [0, 0, 0] : [0.012, 0.014, 0.022], fogD: dark ? 0.09 : 0.04, emit: 1 });
  if (this.ghost) { const g = this.ghost; this.drawPerson('keyahmed', g.x * U3, (g.y - 6) * U3, Math.atan2(p.y - g.y, p.x - g.x), { tint: [0, 0, 0, 0] }); }
  if (this.scare) { const k = Math.min(1, this.scare.t / 0.45), fx = Math.cos(this.yaw), fz = Math.sin(this.yaw), d = 3.2 - k * 3; this.drawMesh(Models.key(), M4.chain(M4.T(this.eye[0] + fx * d, this.eye[1] - 0.1, this.eye[2] + fz * d), M4.RY(-this.yaw + Math.PI / 2), M4.RZ(Math.sin(this.t * 30) * 0.3), M4.S(2.5))); } }
    for (const f of this.fires) for (let i = 0; i < 14; i++) { const k = (this.t * 1.6 + i / 14) % 1, x = f.x * U3 + Math.sin(i * 7.3 + this.t * 3) * 0.3 * (1 - k), z = (f.y - 6) * U3 + Math.cos(i * 3.1) * 0.3 * (1 - k); this.bb(x, 0.1 + k * 1.6, z, 0.35 * (1 - k * 0.6), k < 0.5 ? [1, 0.55 + k * 0.6, 0.15, 0.9] : [0.35, 0.33, 0.32, (1 - k) * 0.6]); }
    for (const q of Parts.list) { if (q.ui) continue; const c = hexRGB(q.col && q.col[0] === '#' ? q.col : '#ffffff'), a = clamp(q.life / q.max * 1.5, 0, 1); this.bb(q.x * U3, q.h3 != null ? q.h3 : 1.1, q.y * U3, 0.06 * (q.size || 1) + 0.04, [c[0], c[1], c[2], a]); }
    // the guide: glowing dots on the floor along the route to your next task
    const tp = Story.hud && Story.targetPos ? Story.targetPos() : null;
    if (tp && !Combat.active) {
      const path = Guide.route(p.x, p.y, tp.x, tp.y);
      if (path) for (let i = 1; i < Math.min(path.length, 22); i++) { const q = path[i], a = (0.5 + 0.5 * Math.sin(this.t * 5 - i * 0.7)) * clamp(1 - i / 22, 0.2, 1); this.bb(q.x * U3, 0.06, (q.y - 6) * U3, 0.16, [1, 0.85, 0.3, a]); }
      this.bb(tp.x * U3, 2.4 + Math.sin(this.t * 4) * 0.1, (tp.y - 10) * U3, 0.22, [1, 0.85, 0.3, 1]);
    }
    this.flushBB();
    // what you are holding
    let held = null;
    if (p.gun && Combat.active && Combat.cfg.armed && !Combat.cfg.melee) held = ({ shotgun: 1, freeze: 1, rocket: 1, blaster: 1, minigun: 1 }[Arms.cur] ? Arms.cur : 'shotgun');
    else if (Combat.active && Combat.cfg.melee) held = 'wrench';
    else if (p.gun) held = ({ shotgun: 1, freeze: 1, rocket: 1, blaster: 1, minigun: 1 }[Arms.cur] ? Arms.cur : 'shotgun');
    else if (fl) held = 'flashlight';
    if (held && !p.dead) {
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const sway = this.moving ? Math.sin(this.bobT) * 0.012 : 0, kick = this.kick * 0.08, sw = this.swing;
      const M = M4.chain(M4.T(0.2 + sway, -0.2 + Math.abs(sway) - kick * 0.3, -0.38 + kick), M4.RX(kick * 0.6 + (held === 'wrench' ? -sw * 1.6 : 0)), M4.RY(held === 'wrench' ? 0.4 - sw : 0.04));
      this.useLit([{ x: 0.5, y: 0.6, z: 0.4, c: [0.9, 0.9, 0.95], r: 4 }], { VP: this.P, eye: [0, 0, 0], amb: dark ? [0.15, 0.15, 0.18] : [0.35, 0.35, 0.38], fogD: 0 });
      this.drawMesh(Models.gun(held), M);
    }
  },

  // ---------------- 2D overlay (HUD) ----------------
  drawHUD() {
    Combat.drawHUD();
    const p = World.player;
    if (Story.hud) {
      const obj = Story.objective(), O = obj ? hudObjective(obj) : null, bh = !O ? 14 : O.lines.length > 1 ? 32 : 25;
      box(2, 2, O ? O.w : 92, bh, 'rgba(8,10,28,0.7)', '#4a5aa8'); txt(Story.clockText(), 6, 4, '#80deea', 7.5);
      if (O) O.lines.forEach((l, i) => txt(l, 6, 14 + i * 8, '#fff', O.sz));
      // marker for the task, projected onto the screen
      const tp = Story.targetPos ? Story.targetPos() : null;
      if (tp && this.VP && !Combat.active) {
        const v = this.project(tp.x * U3, 1.6, (tp.y - 6) * U3), dd = Math.round(dist(p.x, p.y, tp.x, tp.y) * U3);
        if (v.z > 0 && v.x > 12 && v.x < W - 12 && v.y > 30 && v.y < H - 12) { ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.moveTo(v.x - 4, v.y - 6); ctx.lineTo(v.x + 4, v.y - 6); ctx.lineTo(v.x, v.y); ctx.fill(); txt(dd + 'm', v.x, v.y - 15, '#ffd54f', 6, 'center'); }
        else { let a = Math.atan2(v.y - H / 2, v.x - W / 2); if (v.z <= 0) a += Math.PI; const ex = W / 2 + Math.cos(a) * 70, ey = H / 2 + Math.sin(a) * 60; ctx.save(); ctx.translate(ex, ey); ctx.rotate(a); ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-4, -5); ctx.lineTo(-4, 5); ctx.fill(); ctx.restore(); }
      }
    }
    this.drawBubbles();
    if (!Mini.active && !UI.dlg && !UI.board && p && !p.dead) this.drawReticle();
    // what you can use
    if (World.near && !UI.dlg && !Mini.active) {
      const n = World.near, label = n.label; setFont(7.5); const w = ctx.measureText(label).width + 26, x = W / 2 - w / 2, y = H / 2 + 18;
      box(x, y, w, 14, 'rgba(8,10,28,0.85)', '#ffd54f'); ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(x + 8, y + 7, 4.5, 0, TAU); ctx.fill(); txt(Input.touch ? 'A' : 'E', x + 8, y + 4, '#000', 6.5, 'center', null); txt(label, x + 16, y + 3.5, '#fff', 7.5);
    }
    if (HOLD3.cur) { const h = HOLD3.cur; box(90, 120, 140, 26, 'rgba(8,10,28,0.88)', '#ffd54f'); txt(Input.touch ? h.label : h.label.replace('hold A', 'hold E'), 160, 123, '#fff', 7, 'center'); R(ctx, 96, 135, 128, 6, '#333'); R(ctx, 96, 135, 128 * clamp(h.p, 0, 1), 6, '#69f0ae'); }
    if (World.roomT > 0 && World.room && !(Combat.active && Combat.boss)) { const ty = 36 + UI.toasts.length * 16; ctx.globalAlpha = clamp(World.roomT, 0, 1); txt(ROOMS[World.room][4], W / 2, ty, '#ffffff', 9, 'center'); ctx.globalAlpha = 1; }
    if (this.hurtT > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 200); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(255,0,0,${this.hurtT})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (this.stam < 0.999 && Scene.bg === 'ship' && !UI.dlg) { const w = 52, x = W / 2 - w / 2, y = H - 9; R(ctx, x - 1, y - 1, w + 2, 4, 'rgba(0,0,0,0.55)'); R(ctx, x, y, w * this.stam, 2, this.exhausted ? '#ff8a80' : '#80deea'); txt(this.exhausted ? 'OUT OF BREATH' : 'STAMINA', W / 2, y - 8, this.exhausted ? '#ff8a80' : 'rgba(200,230,240,0.8)', 5, 'center', null); }
    if (Input.touch && Input.pad && !Mini.active && !UI.board && Scene.bg === 'ship') { const R2 = this.RUN, on = this.runLock; ctx.globalAlpha = 0.85; ctx.fillStyle = on ? 'rgba(128,222,234,0.65)' : 'rgba(20,24,40,0.6)'; ctx.beginPath(); ctx.arc(R2.x, R2.y, R2.r, 0, TAU); ctx.fill(); ctx.strokeStyle = on ? '#80deea' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.8; ctx.stroke(); txt('RUN', R2.x, R2.y - 2.5, on ? '#000' : '#fff', 5, 'center', null); ctx.globalAlpha = 1; }
    if (Input.touch && Input.pad && !Mini.active && !UI.board) { const on = this.flashOn(); ctx.globalAlpha = 0.85; ctx.fillStyle = on ? 'rgba(255,240,180,0.6)' : 'rgba(20,24,40,0.6)'; ctx.beginPath(); ctx.arc(this.FL.x, this.FL.y, this.FL.r, 0, TAU); ctx.fill(); txt('LIGHT', this.FL.x, this.FL.y - 2.5, on ? '#000' : '#fff', 5, 'center', null); ctx.globalAlpha = 1; }
    else if (!Input.touch && this.firstHint !== true && Scene.bg === 'ship' && Story.hud) { this.firstHint = true; UI.toast('Click to look. WASD to move. Shift = sprint. F = flashlight', '#ffd54f'); }
  },
  drawReticle() {
    const cx = W / 2, cy = H / 2, lock = this.lock, use = World.near && !lock, g = this.gapS, L = 2.6;
    const col = lock ? '#ff5252' : use ? '#ffd54f' : '#ffffff';
    ctx.save(); ctx.lineCap = 'butt';
    const seg = (a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); };
    const cross = () => { seg(cx - g - L, cy, cx - g, cy); seg(cx + g, cy, cx + g + L, cy); seg(cx, cy - g - L, cx, cy - g); seg(cx, cy + g, cx, cy + g + L); };
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 1.4; cross(); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(cx - 0.75, cy - 0.75, 1.5, 1.5);
    ctx.strokeStyle = col; ctx.lineWidth = 0.6; cross(); ctx.fillStyle = col; ctx.fillRect(cx - 0.4, cy - 0.4, 0.8, 0.8);
    // hit marker
    if (this.hitT > 0 || this.killT > 0) { const k = Math.max(this.hitT / 0.2, this.killT / 0.3), r0 = 3.2, r1 = 6.2; ctx.strokeStyle = this.killT > 0 ? `rgba(255,82,82,${k})` : `rgba(255,255,255,${k})`; ctx.lineWidth = 0.8; for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) seg(cx + sx * r0, cy + sy * r0, cx + sx * r1, cy + sy * r1); }
    // brackets round whatever your shots will hit
    if (lock && this.VP) { const boss = lock.e === Combat.boss, v = boss ? this.project(lock.e.x * U3, 2.0, (lock.e.y - 8) * U3) : this.project(lock.x * U3, 1.38, lock.y * U3); if (v.z > 0.2) { const s = clamp(26 / v.z, 4, 18), q = s * 0.45; ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 0.8; for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { seg(v.x + sx * s, v.y + sy * s, v.x + sx * (s - q), v.y + sy * s); seg(v.x + sx * s, v.y + sy * s, v.x + sx * s, v.y + sy * (s - q)); } } }
    ctx.restore();
  },
  // speech bubbles over the crew, and the Keys' shouting, placed in the 3D world
  drawBubbles() {
    const p = World.player; if (!p || !this.VP || Scene.bg !== 'ship') return;
    for (const id in World.npcs) {
      const n = World.npcs[id], b = n.bubble; if (!b || !n.vis || n.dead) continue; const d = dist(n.x, n.y, p.x, p.y) * U3; if (d > 9) continue;
      const v = this.project(n.x * U3, 2.12, (n.y - 6) * U3); if (v.z < 0.3) continue;
      setFont(6); const w = ctx.measureText(b.text).width + 6; ctx.globalAlpha = clamp(b.t * 2, 0, 1) * clamp(1.5 - d / 9, 0, 1);
      box(v.x - w / 2, v.y - 9, w, 9, 'rgba(255,255,255,0.88)', '#90a4ae'); txt(b.text, v.x, v.y - 7.5, '#263238', 6, 'center', null); ctx.globalAlpha = 1;
    }
    for (const f of Combat.floaters || []) {
      if (f.x3 == null) { const B = Combat.boss; f.x3 = f.x; f.z3 = f.y + (B && Math.abs(f.x - B.x) < 3 ? 44 : 22); f.t0 = f.t; }
      const v = this.project(f.x3 * U3, 2.0 + (f.t0 - f.t) * 0.35, (f.z3 - 7) * U3); if (v.z < 0.3) continue;
      ctx.globalAlpha = clamp(f.t * 1.5, 0, 1); txt(f.text, v.x, v.y, '#ffd54f', fitSize(f.text, 150, 7.5, 5), 'center'); ctx.globalAlpha = 1;
    }
  },
  // render a 3D scene for the menus (title, chapter select, endings, credits)
  renderScene(name, t, p) { this.setupFrame(); SC3[name](t, p || {}); },
  project(x, y, z) { const v = this.VP, cx = v[0] * x + v[4] * y + v[8] * z + v[12], cy = v[1] * x + v[5] * y + v[9] * z + v[13], cw = v[3] * x + v[7] * y + v[11] * z + v[15]; return { x: (cx / cw * 0.5 + 0.5) * W, y: (0.5 - cy / cw * 0.5) * H, z: cw }; }
};

// ---------------- 3D cutscenes for the 2017 chapter ----------------
const SC3 = {
  // title screen: the MASA-1 drifting towards a huge Saturn, a few Keys tumbling past
  title(t) {
    const V = View3D, a = 2.3 + Math.sin(t * 0.05) * 0.25, R0 = 13;
    const eye = [Math.cos(a) * R0 + 1, 1.6 + Math.sin(t * 0.13) * 0.6, Math.sin(a) * R0], look = Math.atan2(-eye[2], 1 - eye[0]) - 0.42;
    V.camera(eye, look, -0.04, 0.95);
    const fx = Math.cos(look), fz = Math.sin(look), at = (fw, side, up, r, o) => Object.assign({ x: fx * fw - fz * side, y: up, z: fz * fw + fx * side, r }, o);
    V.drawSky(null, [at(300, 110, 30, 95, { tex: V.satTex, rings: true, tilt: 0.38, spin: t * 0.01 })]);
    V.useLit([{ x: 60, y: 30, z: -40, c: [1.45, 1.35, 1.2], r: 400 }, { x: -30, y: -10, z: 30, c: [0.12, 0.16, 0.32], r: 400 }, { x: -6, y: 0.6, z: 0, c: [2.2, 1.1, 0.4], r: 6 }], { amb: [0.1, 0.1, 0.14], fogD: 0 });
    const M = M4.chain(M4.T(Math.sin(t * 0.3) * 0.15, Math.sin(t * 0.7) * 0.2, 0), M4.RY(0.15 + Math.sin(t * 0.1) * 0.05), M4.RX(Math.sin(t * 0.4) * 0.04));
    V.drawMesh(Models.ship(), M); V.drawMesh(Models.pod(), M4.chain(M, M4.T(-1, 1.7, 0.8), M4.S(0.5)));
    const K = Models.key();
    for (let i = 0; i < 5; i++) { const k = ((t * 0.035 + i / 5) % 1), x = 18 - k * 34, z = -4 + hash(i, 2) * 10 - 3, y = (hash(i, 3) - 0.5) * 6; V.drawMesh(K, M4.chain(M4.T(x, y, z), M4.RY(t * (0.4 + hash(i, 4))), M4.RZ(t * 0.7 + i), M4.S(2.2))); }
    V.beginBB(); for (const [y, z] of [[0.6, 0.6], [0.6, -0.6], [-0.6, 0.6], [-0.6, -0.6]]) for (let i = 0; i < 4; i++) V.bb(-5.2 - i * 0.6, y + Math.sin(t * 30 + i) * 0.05, z, 0.5 - i * 0.08, [1, 0.6, 0.2, 0.7 - i * 0.15]);
    for (let i = 0; i < 60; i++) { const x = ((hash(i, 1) * 200 - t * 8) % 200 + 200) % 200 - 100; V.bb(x, (hash(i, 2) - 0.5) * 60, (hash(i, 3) - 0.5) * 60, 0.12, [0.8, 0.85, 1, 0.45]); }
    V.flushBB();
  },
  space(t, p) {
    const V = View3D, gl = GL3.gl, d = p.day || 1, a = t * 0.12 + 0.6;
    V.camera([Math.cos(a) * 22, 4 + Math.sin(t * 0.2) * 2, Math.sin(a) * 22], Math.atan2(-Math.sin(a) * 22, -Math.cos(a) * 22), -0.15, 1.0);
    const planets = [], fx = -Math.cos(a), fz = -Math.sin(a), at = (fw, side, up, r, o) => Object.assign({ x: fx * fw - fz * side, y: up, z: fz * fw + fx * side, r }, o);
    if (d <= 2) planets.push(at(-200, 120, -40, 40 - d * 10, { tex: V.earthTex }));
    if (d >= 3 && d <= 5) planets.push(at(250, -150, -20, 16 - Math.abs(d - 4) * 4, { tex: V.marsTex }));
    planets.push(at(300, 70, 25, Math.min(70, 4 + d * d * 0.6), { tex: p.gold ? V.goldTex : V.satTex, rings: true, tilt: 0.35, spin: t * 0.02 }));
    V.drawSky(null, planets);
    V.useLit([{ x: 40, y: 30, z: 60, c: [1.4, 1.35, 1.25], r: 400 }, { x: -30, y: -10, z: -30, c: [0.15, 0.18, 0.35], r: 400 }], { amb: [0.12, 0.12, 0.16], fogD: 0.0 });
    const M = M4.chain(M4.T(0, Math.sin(t * 0.8) * 0.3, 0), M4.RX(Math.sin(t * 0.5) * 0.05), M4.RZ(0.05));
    V.drawMesh(Models.ship(), M);
    if (p.pod1 !== false) V.drawMesh(Models.pod(), M4.chain(M, M4.T(-1, 1.7, 0.8), M4.S(0.5)));
    V.beginBB(); for (const [y, z] of [[0.6, 0.6], [0.6, -0.6], [-0.6, 0.6], [-0.6, -0.6]]) for (let i = 0; i < 4; i++) V.bb(-5.2 - i * 0.6, y + Math.sin(t * 30 + i) * 0.05, z, 0.5 - i * 0.08, [1, 0.6, 0.2, 0.7 - i * 0.15]);
    for (let i = 0; i < 40; i++) { const x = ((hash(i, 1) * 200 - t * 30) % 200 + 200) % 200 - 100; V.bb(x, (hash(i, 2) - 0.5) * 60, (hash(i, 3) - 0.5) * 60, 0.15, [0.8, 0.85, 1, 0.5]); }
    V.flushBB();
  },
  launch(t, p) {
    const V = View3D, h = (p.h || 0) * 0.25, shake = p.shake ? Math.sin(t * 60) * 0.03 : 0;
    V.camera([18 + shake, 2 + h * 0.15, 26], Math.atan2(-26, -18), clamp(0.25 + h * 0.012, 0.2, 1.2), 1.1);
    V.drawSky(V.dayTex, []);
    V.useLit([{ x: 60, y: 120, z: 80, c: [1.5, 1.45, 1.35], r: 600 }, { x: 0, y: 2, z: 0, c: p.fire ? [3, 1.6, 0.4] : [0, 0, 0], r: p.fire ? 40 : 1 }], { amb: [0.35, 0.38, 0.45], fog: [0.75, 0.82, 0.9], fogD: 0.006 });
    if (!this.pad) { const m = new Mesh(); m.box(-200, -0.1, -200, 200, 0, 200, 'hangar', [0.6, 0.65, 0.6], 0.05); m.box(-8, 0, -8, 8, 1.2, 8, 'metal', [0.7, 0.7, 0.72], 0.3); m.box(4, 1.2, -1.5, 6, 26, 1.5, { side: 'hazard', top: 'metal' }, [0.85, 0.3, 0.2], 0.2); for (let i = 0; i < 8; i++) m.box(0.8, 3 + i * 3, -0.3, 4, 3.4 + i * 3, 0.3, 'metal', [0.8, 0.3, 0.2]); m.box(-60, 0, -80, -20, 18, -50, 'wall', [0.85, 0.85, 0.9], 0.2); m.box(-62, 18, -82, -18, 20, -48, 'metal', [0.3, 0.4, 0.7]); this.pad = m.upload(); }
    V.drawMesh(this.pad, M4.ident());
    const M = M4.chain(M4.T(0, 1.2 + 5 + h, 0), M4.RZ(Math.PI / 2), M4.S(0.8));
    V.drawMesh(Models.ship(), M);
    V.beginBB();
    if (p.fire) for (let i = 0; i < 26; i++) { const k = (t * 3 + i * 0.13) % 1; V.bb(rnd(-1.5, 1.5) * (1 + k), 1.2 + h - k * 6, rnd(-1.5, 1.5) * (1 + k), 1.2 + k * 3, k < 0.3 ? [1, 0.8, 0.3, 0.9 - k] : [0.7, 0.7, 0.7, 0.5 - k * 0.4]); }
    V.flushBB();
  },
  crash(t, p) {
    const V = View3D;
    V.camera([-4, 2.5, 16], -Math.PI / 2 + 0.25, 0.05, 1.0);
    V.drawSky(null, [{ x: 300, y: 30, z: -100, r: 55, tex: V.satTex, rings: true, tilt: 0.35 }]);
    V.useLit([{ x: 40, y: 30, z: 60, c: [1.4, 1.35, 1.25], r: 400 }, { x: 2, y: 2, z: 2, c: p.hole ? [3, 1.2, 0.3] : [0, 0, 0], r: 16 }], { amb: [0.12, 0.12, 0.16], fogD: 0 });
    V.drawMesh(Models.ship(), M4.chain(M4.T(0, 0, 0), M4.RY(0.3)));
    if (p.podVisible) { const px = (p.podx - 120) / 18, py = (72 - p.pody) / 12; V.drawMesh(Models.pod(), M4.chain(M4.T(2 + px, 1.6 + py, 1 + px * 0.4), M4.RY(p.podx > 300 ? Math.PI : 0), M4.S(0.5))); }
    V.beginBB(); for (const q of Parts.list) { const c = hexRGB(q.col && q.col[0] === '#' ? q.col : '#ffffff'); V.bb(2 + (q.x - 130) / 15, 1.6 - (q.y - 84) / 15, 1.5, 0.3, [c[0], c[1], c[2], clamp(q.life / q.max * 1.5, 0, 1)]); } if (p.hole) for (let i = 0; i < 6; i++) V.bb(2 + Math.sin(t * 3 + i) * 0.3, 1.5 + i * 0.15, 1.6, 0.6, [1, 0.5, 0.1, 0.4]); V.flushBB();
  },
  podhome(t, p) {
    const V = View3D;
    V.camera([-6 - t * 0.5, 1.5, 8], -1.2, 0, 1.0);
    V.drawSky(null, [{ x: 200, y: 20, z: -150, r: 30, tex: V.satTex, rings: true, tilt: 0.35 }, { x: -250, y: -30, z: -60, r: 18, tex: V.earthTex }]);
    V.useLit([{ x: 40, y: 30, z: 60, c: [1.4, 1.35, 1.25], r: 400 }], { amb: [0.12, 0.12, 0.16], fogD: 0 });
    V.drawMesh(Models.ship(), M4.chain(M4.T(18 + t * 0.4, -2, -18), M4.RY(0.6)));
    V.drawMesh(Models.pod(), M4.chain(M4.T(-t * 1.6, 0, 0), M4.RY(Math.PI)));
    V.beginBB(); for (let i = 0; i < 5; i++) V.bb(-t * 1.6 + 1 + i * 0.4, 0, 0, 0.35 - i * 0.05, [1, 0.6, 0.2, 0.6 - i * 0.1]); V.flushBB();
  },
  good(t, p) {
    const V = View3D, a = t * 0.06;
    V.camera([Math.cos(a) * 16, 3, Math.sin(a) * 16 + 6], Math.atan2(-Math.sin(a) * 16 - 6, -Math.cos(a) * 16), -0.05, 1.0);
    V.drawSky(null, [{ x: 160, y: 10, z: -60, r: 90, tex: V.satTex, rings: true, tilt: 0.3, spin: t * 0.01 }]);
    V.useLit([{ x: 40, y: 30, z: 60, c: [1.4, 1.35, 1.25], r: 400 }], { amb: [0.14, 0.13, 0.12], fogD: 0 });
    V.drawMesh(Models.ship(), M4.RY(0.4));
  },
  bad(t, p) {
    const V = View3D, a = t * 0.05;
    V.camera([Math.cos(a) * 18, 4, Math.sin(a) * 18], Math.atan2(-Math.sin(a) * 18, -Math.cos(a) * 18) + 0.3, 0.05, 1.0);
    V.drawSky(null, [{ x: 150, y: 20, z: -70, r: 90, tex: V.goldTex, rings: true, tilt: 0.3, spin: t * 0.02 }]);
    V.useLit([{ x: 60, y: 10, z: -30, c: [1.8, 1.4, 0.4], r: 400 }], { amb: [0.12, 0.1, 0.05], fogD: 0 });
    V.drawMesh(Models.ship(), M4.chain(M4.RY(0.4), M4.RZ(0.3)));
    V.beginBB(); for (let i = 0; i < 30; i++) { const k = (t * 0.2 + hash(i, 1)) % 1; V.bb(Math.cos(i) * 10 * k + 2, Math.sin(i * 2) * 5, Math.sin(i) * 10 * k, 0.4, [1, 0.8, 0.2, 1 - k]); } V.flushBB();
  }
};

// ---------------- hooks into the game ----------------
{
  View3D.bindInput();
  const _upd = World.update;
  World.update = function (dt, free) {
    if (!View3D.on) return _upd.call(this, dt, free);
    const p = this.player;
    if (free && p && !p.hidden) View3D.move(dt);
    const ax = Input.axis; Input.axis = () => ({ x: 0, y: 0 }); const mv = p && p.moving;
    try { _upd.call(this, dt, free); } finally { Input.axis = ax; }
    if (p) p.moving = mv;
    // in a fight, A still uses whatever you are looking at (breakers, valves)
    if (free && p && !p.hidden && Combat.active && Combat.cfg.armed) { const n = View3D.findNear(); this.near = n && n.kind === 'spot' ? n : null; if (this.near && Input.pressed('a')) { const nn = this.near; this.near = null; Story.interact(nn); } }
  };
  const _near = World.findNear;
  World.findNear = function () { return View3D.on ? View3D.findNear() : _near.call(this); };
  const _tg = Combat.target;
  Combat.target = function () { return View3D.on && World.player ? View3D.target() : _tg.call(this); };
  const _fire = Combat.fire;
  Combat.fire = function () { const r = _fire.call(this); if (View3D.on) { if (this.cfg.melee) View3D.swing = 1; else { View3D.muzzle = 0.06; View3D.kick = 1; } } return r; };
  const _hurt = Combat.hurt;
  Combat.hurt = function (...a) { const hp = this.hp; const r = _hurt.apply(this, a); if (View3D.on && this.hp < hp) View3D.hurtT = 0.6; return r; };
  const _boom = Combat.boom;
  if (_boom) Combat.boom = function (x, y) { if (View3D.on) { View3D.boom = 0.25; View3D.boomP = [x * U3, y * U3]; } return _boom.call(this, x, y); };
  const _pa = Parts.add;
  Parts.add = function (...a) { const n0 = this.list.length; _pa.apply(this, a); const ui = Mini.active; for (let i = n0; i < this.list.length; i++) { const q = this.list[i]; if (ui) { q.ui = true; continue; } q.h3 = rnd(0.9, 1.6); q.vh3 = rnd(-0.5, 2.5); } };
  // in 3D, the flat sparks belong to the minigames only
  const _pd = Parts.draw;
  Parts.draw = function (g, ox, oy) { if (!View3D.on) return _pd.call(this, g, ox, oy); const all = this.list; this.list = all.filter(q => q.ui); try { _pd.call(this, g, ox, oy); } finally { this.list = all; } };
  const _md = Mini.draw;
  Mini.draw = function () { _md.call(this); if (View3D.on && this.active && this.type !== 'trace' && Parts.list.some(q => q.ui)) Parts.draw(ctx, 0, 0); };
  const _pu = Parts.update;
  Parts.update = function (dt) { _pu.call(this, dt); for (const q of this.list) if (q.h3 != null) { q.h3 = Math.max(0.02, q.h3 + q.vh3 * dt); q.vh3 -= 5 * dt; } };
  const _gu = Game.updPlay;
  Game.updPlay = function (dt) { View3D.on = View3D.active(); _gu.call(this, dt); if (View3D.on) View3D.update(dt); else if (View3D.locked && document.exitPointerLock) document.exitPointerLock(); };
}
