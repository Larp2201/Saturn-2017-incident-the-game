// ================= 3D ENGINE: WebGL renderer for the 2017 chapter =================
// Map pixels -> metres: one 16px tile is 2m. World X = map x, world Z = map y, Y is up.
const U3 = 1 / 8;
const M4 = {
  ident() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(fy, asp, n, f) { const t = 1 / Math.tan(fy / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; },
  T(x, y, z) { const m = M4.ident(); m[12] = x; m[13] = y; m[14] = z; return m; },
  S(x, y = x, z = x) { const m = M4.ident(); m[0] = x; m[5] = y; m[10] = z; return m; },
  RX(a) { const m = M4.ident(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
  RY(a) { const m = M4.ident(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
  RZ(a) { const m = M4.ident(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
  // chain: M4.chain(T(..), RY(..), S(..)) = T*RY*S
  chain(...ms) { let o = ms[0]; for (let i = 1; i < ms.length; i++) o = M4.mul(o, ms[i]); return o; },
  apply(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; }
};

const VS_LIT = `
attribute vec3 aP; attribute vec3 aN; attribute vec2 aU; attribute vec2 aT; attribute vec3 aC;
uniform mat4 uVP; uniform mat4 uM;
varying vec3 vW; varying vec3 vN; varying vec2 vU; varying vec2 vT; varying vec3 vC;
void main() { vec4 w = uM * vec4(aP, 1.0); vW = w.xyz; vN = (uM * vec4(aN, 0.0)).xyz; vU = aU; vT = aT; vC = aC; gl_Position = uVP * w; }`;
const FS_LIT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uD; uniform sampler2D uNm; uniform sampler2D uE;
uniform vec3 uLP[8]; uniform vec4 uLC[8]; uniform int uNL;
uniform vec3 uAmb; uniform vec3 uEye;
uniform vec3 uFP; uniform vec3 uFD; uniform vec4 uFC;
uniform vec3 uFog; uniform float uFogD; uniform vec4 uTint; uniform float uEmitK; uniform vec3 uCol;
varying vec3 vW; varying vec3 vN; varying vec2 vU; varying vec2 vT; varying vec3 vC;
void main() {
  vec2 uv = (vT + 0.02 + fract(vU) * 0.96) / 8.0;
  vec4 d = texture2D(uD, uv); vec3 base = d.rgb * vC * uCol; float spec = d.a;
  vec3 nm = texture2D(uNm, uv).xyz * 2.0 - 1.0;
  vec3 N = normalize(vN);
  vec3 T = abs(N.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), N));
  vec3 B = cross(N, T);
  N = normalize(T * nm.x + B * nm.y + N * nm.z);
  vec3 V = normalize(uEye - vW);
  vec3 col = base * uAmb;
  for (int i = 0; i < 8; i++) {
    if (i >= uNL) break;
    vec3 L = uLP[i] - vW; float dd = length(L); L /= dd;
    float att = clamp(1.0 - dd / uLC[i].a, 0.0, 1.0); att *= att;
    float nl = max(dot(N, L), 0.0);
    vec3 H = normalize(L + V); float sp = pow(max(dot(N, H), 0.0), 40.0) * spec * 1.5;
    col += (base * nl + sp * nl) * uLC[i].rgb * att;
  }
  if (uFC.a > 0.0) {
    vec3 L = uFP - vW; float dd = length(L); L /= dd;
    float cone = smoothstep(0.78, 0.95, dot(-L, uFD)) * 0.85 + smoothstep(0.6, 0.8, dot(-L, uFD)) * 0.15;
    float att = clamp(1.0 - dd / uFC.a, 0.0, 1.0); att *= att; att *= smoothstep(0.0, 9.0, dd) * 0.55 + 0.45;
    float nl = max(dot(N, L), 0.0); vec3 H = normalize(L + V); float sp = pow(max(dot(N, H), 0.0), 40.0) * spec * 1.5;
    vec3 fl = (base * nl + sp * nl) * uFC.rgb * att * cone; col += fl / (1.0 + fl * 0.5);
  }
  col += texture2D(uE, uv).rgb * vC * uEmitK;
  float dist = length(uEye - vW);
  float fog = 1.0 - exp(-uFogD * uFogD * dist * dist);
  col = mix(col, uFog, clamp(fog, 0.0, 1.0));
  col = col * uTint.rgb + vec3(uTint.a);
  gl_FragColor = vec4(col, 1.0);
}`;
const VS_FLAT = `
attribute vec3 aP; attribute vec2 aU; attribute vec4 aC4;
uniform mat4 uVP; uniform mat4 uM;
varying vec2 vU; varying vec4 vC;
void main() { vU = aU; vC = aC4; gl_Position = uVP * uM * vec4(aP, 1.0); }`;
const FS_FLAT = `
precision mediump float;
uniform sampler2D uTex; uniform float uUseTex; uniform vec4 uCol;
varying vec2 vU; varying vec4 vC;
void main() { vec4 t = uUseTex > 0.5 ? texture2D(uTex, vU) : vec4(1.0); gl_FragColor = t * vC * uCol; }`;

const GL3 = {
  cv: null, gl: null, ok: false, w: 640, h: 360, scale: 1,
  init() {
    if (this.cv) return this.ok;
    this.cv = document.createElement('canvas');
    let gl = null;
    try { gl = this.cv.getContext('webgl', { antialias: false, alpha: false, depth: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }) || this.cv.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (!gl) { this.ok = false; return false; }
    this.gl = gl;
    this.lit = this.program(VS_LIT, FS_LIT, ['aP', 'aN', 'aU', 'aT', 'aC']);
    this.flat = this.program(VS_FLAT, FS_FLAT, ['aP', 'aU', 'aC4']);
    Atlas.build(gl);
    this.ok = !!(this.lit && this.flat);
    return this.ok;
  },
  program(vs, fs, attrs) {
    const gl = this.gl, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error('shader', gl.getShaderInfoLog(o)); return null; } return o; };
    const p = gl.createProgram(), v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs); if (!v || !f) return null;
    gl.attachShader(p, v); gl.attachShader(p, f); attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('link', gl.getProgramInfoLog(p)); return null; }
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i), name = info.name.replace(/\[0\]$/, ''); u[name] = gl.getUniformLocation(p, info.name); }
    return { p, u, attrs: attrs.length };
  },
  resize(w, h) { if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.w = w; this.h = h; }
};

// ---- mesh builder: lit meshes have pos, normal, uv (tiles repeat), tile index, colour ----
class Mesh {
  constructor() { this.p = []; this.n = []; this.u = []; this.t = []; this.c = []; this.buf = null; this.count = 0; }
  vert(p, n, u, t, c) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u[0], u[1]); this.t.push(t[0], t[1]); this.c.push(c[0], c[1], c[2]); }
  // quad a,b,c,d counter-clockwise seen from the front; uv size in tile repeats
  quad(a, b, c, d, tile, us = 1, vs = 1, col = [1, 1, 1], nrm) {
    const n = nrm || norm3(cross3(sub3(b, a), sub3(d, a)));
    const t = TILE[tile] || TILE.plain;
    this.vert(a, n, [0, vs], t, col); this.vert(b, n, [us, vs], t, col); this.vert(c, n, [us, 0], t, col);
    this.vert(a, n, [0, vs], t, col); this.vert(c, n, [us, 0], t, col); this.vert(d, n, [0, 0], t, col);
  }
  tri(a, b, c, na, nb, nc, tile, col) { const t = TILE[tile] || TILE.plain; this.vert(a, na, [0, 0], t, col); this.vert(b, nb, [0.5, 0], t, col); this.vert(c, nc, [0.5, 0.5], t, col); }
  // axis-aligned box; tiles: one name or {top, bottom, side}; per-metre texture scale
  box(x0, y0, z0, x1, y1, z1, tiles, col = [1, 1, 1], tex = 1) {
    const tt = typeof tiles === 'string' ? { top: tiles, bottom: tiles, side: tiles } : tiles, sx = (x1 - x0) * tex, sy = (y1 - y0) * tex, sz = (z1 - z0) * tex;
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], tt.top || tt.side, sx, sz, col);
    if (tt.bottom !== false) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], tt.bottom || tt.side, sx, sz, col);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], tt.front || tt.side, sx, sy, col);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], tt.back || tt.side, sx, sy, col);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], tt.right || tt.side, sz, sy, col);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], tt.left || tt.side, sz, sy, col);
    return this;
  }
  // smooth cylinder / cone along Y
  cyl(cx, y0, cz, r0, r1, h, seg, tile, col = [1, 1, 1], caps = true) {
    const t = TILE[tile] || TILE.plain;
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const p00 = [cx + c0 * r0, y0, cz + s0 * r0], p10 = [cx + c1 * r0, y0, cz + s1 * r0], p01 = [cx + c0 * r1, y0 + h, cz + s0 * r1], p11 = [cx + c1 * r1, y0 + h, cz + s1 * r1];
      const sl = (r0 - r1) / h, n0 = norm3([c0, sl, s0]), n1 = norm3([c1, sl, s1]), u0 = i / seg * 2, u1 = (i + 1) / seg * 2;
      this.vert(p00, n0, [u0, 1], t, col); this.vert(p01, n0, [u0, 0], t, col); this.vert(p11, n1, [u1, 0], t, col);
      this.vert(p00, n0, [u0, 1], t, col); this.vert(p11, n1, [u1, 0], t, col); this.vert(p10, n1, [u1, 1], t, col);
      if (caps) {
        if (r1 > 0) { const c = [cx, y0 + h, cz]; this.vert(c, [0, 1, 0], [0.5, 0.5], t, col); this.vert(p11, [0, 1, 0], [0.5 + c1 * 0.5, 0.5 + s1 * 0.5], t, col); this.vert(p01, [0, 1, 0], [0.5 + c0 * 0.5, 0.5 + s0 * 0.5], t, col); }
        if (r0 > 0) { const c = [cx, y0, cz]; this.vert(c, [0, -1, 0], [0.5, 0.5], t, col); this.vert(p00, [0, -1, 0], [0.5 + c0 * 0.5, 0.5 + s0 * 0.5], t, col); this.vert(p10, [0, -1, 0], [0.5 + c1 * 0.5, 0.5 + s1 * 0.5], t, col); }
      }
    }
    return this;
  }
  // smooth ellipsoid (low-poly sphere)
  sphere(cx, cy, cz, rx, ry, rz, segU, segV, tile, col = [1, 1, 1], vFrom = 0, vTo = 1) {
    const t = TILE[tile] || TILE.plain, P = (i, j) => { const th = i / segU * TAU, ph = (vFrom + (vTo - vFrom) * j / segV) * Math.PI, sy = Math.cos(ph), r = Math.sin(ph); return { p: [cx + Math.cos(th) * r * rx, cy + sy * ry, cz + Math.sin(th) * r * rz], n: norm3([Math.cos(th) * r / rx, sy / ry, Math.sin(th) * r / rz]), u: [i / segU * 2, j / segV] }; };
    for (let i = 0; i < segU; i++) for (let j = 0; j < segV; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      this.vert(a.p, a.n, a.u, t, col); this.vert(b.p, b.n, b.u, t, col); this.vert(c.p, c.n, c.u, t, col);
      this.vert(a.p, a.n, a.u, t, col); this.vert(c.p, c.n, c.u, t, col); this.vert(d.p, d.n, d.u, t, col);
    }
    return this;
  }
  // torus in the XY plane (for keys)
  torus(R, r, segA, segB, tile, col) {
    const t = TILE[tile] || TILE.plain, P = (i, j) => { const a = i / segA * TAU, b = j / segB * TAU, cx = Math.cos(a), sx = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return { p: [cx * (R + r * cb), sx * (R + r * cb), r * sb], n: [cx * cb, sx * cb, sb] }; };
    for (let i = 0; i < segA; i++) for (let j = 0; j < segB; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); this.vert(a.p, a.n, [0, 0], t, col); this.vert(b.p, b.n, [1, 0], t, col); this.vert(c.p, c.n, [1, 1], t, col); this.vert(a.p, a.n, [0, 0], t, col); this.vert(c.p, c.n, [1, 1], t, col); this.vert(d.p, d.n, [0, 1], t, col); }
    return this;
  }
  // add another mesh transformed by matrix m
  add(o, m) {
    for (let i = 0; i < o.p.length / 3; i++) {
      const p = M4.apply(m, o.p[i * 3], o.p[i * 3 + 1], o.p[i * 3 + 2]), nn = [m[0] * o.n[i * 3] + m[4] * o.n[i * 3 + 1] + m[8] * o.n[i * 3 + 2], m[1] * o.n[i * 3] + m[5] * o.n[i * 3 + 1] + m[9] * o.n[i * 3 + 2], m[2] * o.n[i * 3] + m[6] * o.n[i * 3 + 1] + m[10] * o.n[i * 3 + 2]];
      this.p.push(...p); this.n.push(...norm3(nn)); this.u.push(o.u[i * 2], o.u[i * 2 + 1]); this.t.push(o.t[i * 2], o.t[i * 2 + 1]); this.c.push(o.c[i * 3], o.c[i * 3 + 1], o.c[i * 3 + 2]);
    }
    return this;
  }
  upload() {
    const gl = GL3.gl, n = this.p.length / 3, data = new Float32Array(n * 13);
    for (let i = 0; i < n; i++) { const o = i * 13; data.set(this.p.slice(i * 3, i * 3 + 3), o); data.set(this.n.slice(i * 3, i * 3 + 3), o + 3); data[o + 6] = this.u[i * 2]; data[o + 7] = this.u[i * 2 + 1]; data[o + 8] = this.t[i * 2]; data[o + 9] = this.t[i * 2 + 1]; data.set(this.c.slice(i * 3, i * 3 + 3), o + 10); }
    if (this.buf) gl.deleteBuffer(this.buf);
    this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    this.count = n; this.p = this.n = this.u = this.t = this.c = null;
    return this;
  }
}
function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm3(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

// ---- procedural texture atlas: 8x8 tiles of 128px; diffuse (alpha = shininess), normals (from a height map), glow ----
const TILE = {};
const Atlas = {
  N: 8, S: 128, spec: [],
  tiles: [
    ['plain', (t) => { t.fill('#ffffff', 0.35, 128); }],
    ['wall', (t) => { t.fill('#8a93a3', 0.55, 150); t.noise(16, 0.08); t.panels(2, 2, 3, '#6d7584'); t.rivets(10, '#b7c0cf'); t.stripe(0, 112, 128, 6, '#4b5262', 60); t.grime(0.25); }],
    ['wall2', (t) => { t.fill('#7c8698', 0.5, 150); t.noise(16, 0.07); t.panels(1, 4, 2, '#5f6878'); t.vent(34, 78, 60, 28); t.rivets(8, '#aab3c2'); t.grime(0.2); }],
    ['floor', (t) => { t.fill('#4f5560', 0.6, 140); t.diamond(); t.panels(2, 2, 3, '#2f343c'); t.grime(0.3); }],
    ['tiles', (t) => { t.fill('#d9e0e6', 0.7, 150); t.panels(4, 4, 2, '#9aa5ae'); t.noise(10, 0.05); t.grime(0.1); }],
    ['ceil', (t) => { t.fill('#5d6472', 0.3, 140); t.panels(2, 2, 3, '#3e4450'); t.vent(20, 20, 88, 20); t.rivets(6, '#7d8594'); }],
    ['light', (t) => { t.fill('#dfe9f2', 0.2, 140); t.panels(1, 1, 6, '#9aa7b4'); t.glow(10, 10, 108, 108, '#fff8e8'); }],
    ['door', (t) => { t.fill('#9aa3b0', 0.6, 150); t.panels(1, 2, 3, '#6b7381'); t.hazard(0, 0, 128, 14); t.hazard(0, 114, 128, 14); t.stripe(60, 14, 8, 100, '#4a505c', 40); t.glowRect(58, 56, 12, 4, '#4fc3f7'); }],
    ['metal', (t) => { t.fill('#5a606c', 0.65, 140); t.brushed(); t.panels(1, 1, 3, '#3c414b'); t.rivets(4, '#8c94a2'); }],
    ['screen', (t) => { t.fill('#0d1b2a', 0.9, 128); t.screen('#4fc3f7'); }],
    ['screenR', (t) => { t.fill('#2a0d0d', 0.9, 128); t.screen('#ff5252'); }],
    ['wood', (t) => { t.fill('#7a4e32', 0.35, 128); t.planks(); }],
    ['hazard', (t) => { t.fill('#222', 0.5, 128); t.hazard(0, 0, 128, 128); t.grime(0.25); }],
    ['pipe', (t) => { t.fill('#7d8796', 0.7, 140); t.bands(); }],
    ['fabric', (t) => { t.fill('#e8e8e8', 0.05, 128); t.noise(18, 0.08); t.folds(); }],
    ['rubber', (t) => { t.fill('#26282d', 0.2, 120); t.dots(); }],
    ['grate', (t) => { t.fill('#2c3036', 0.5, 100); t.slats(); }],
    ['rust', (t) => { t.fill('#6b5446', 0.3, 128); t.noise(30, 0.2); t.grime(0.6); t.scorch(); }],
    ['crate', (t) => { t.fill('#7d6a4a', 0.25, 140); t.crate(); }],
    ['glowG', (t) => { t.fill('#0e2a1a', 0.8, 128); t.glow(0, 0, 128, 128, '#69f0ae'); t.lines('#2e7d32'); }],
    ['glowB', (t) => { t.fill('#0e1a2a', 0.8, 128); t.glow(0, 0, 128, 128, '#4fc3f7'); t.lines('#1565c0'); }],
    ['plant', (t) => { t.fill('#2e7d32', 0.3, 128); t.leaves(); }],
    ['gold', (t) => { t.fill('#e0b030', 1.0, 128); t.noise(10, 0.06); }],
    ['hangar', (t) => { t.fill('#3c4048', 0.55, 140); t.panels(2, 2, 3, '#25282e'); t.stripe(0, 56, 128, 10, '#e0b020', 0); t.grime(0.35); }],
    ['padded', (t) => { t.fill('#cfd8dc', 0.3, 160); t.quilt(); }],
    ['window', (t) => { t.fill('#000000', 0.0, 128); }],
    ['red', (t) => { t.fill('#c62828', 0.4, 128); t.noise(8, 0.05); }],
    ['wallRed', (t) => { t.fill('#8a93a3', 0.55, 150); t.noise(16, 0.08); t.panels(2, 2, 3, '#6d7584'); t.stripe(0, 100, 128, 12, '#b71c1c', 60); t.rivets(10, '#b7c0cf'); t.grime(0.25); }],
    ['chess', (t) => { t.fill('#eeeeee', 0.5, 128); t.checker('#222'); }],
    ['glowY', (t) => { t.fill('#2a200a', 0.8, 128); t.glow(0, 0, 128, 128, '#ffd54f'); }],
    ['scorch', (t) => { t.fill('#2b2b2b', 0.2, 128); t.noise(40, 0.3); t.scorch(); }],
    ['rock', (t) => { t.fill('#5d5550', 0.2, 128); t.noise(40, 0.25); }],
    ['glowR', (t) => { t.fill('#ff1744', 0.8, 128); t.glow(0, 0, 128, 128, '#ff1744'); }],
    ['glowW', (t) => { t.fill('#ffffff', 0.8, 128); t.glow(0, 0, 128, 128, '#ffffff'); }],
    ['glowO', (t) => { t.fill('#ff9100', 0.8, 128); t.glow(0, 0, 128, 128, '#ff9100'); }],
    ['hull', (t) => { t.fill('#d7dde5', 0.6, 150); t.panels(2, 3, 2, '#a9b3c4'); t.rivets(8, '#eceff1'); t.stripe(0, 60, 128, 8, '#e53935', 140); t.grime(0.1); }],
    ['glass', (t) => { t.fill('#9ad8ff', 1.0, 128); t.glow(0, 0, 128, 128, '#13293d'); }]
  ],
  build(gl) {
    const N = this.N, S = this.S, Z = N * S;
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = Z; return c; };
    const D = mk(), Hh = mk(), E = mk(), dg = D.getContext('2d'), hg = Hh.getContext('2d'), eg = E.getContext('2d');
    hg.fillStyle = 'rgb(128,128,128)'; hg.fillRect(0, 0, Z, Z); eg.fillStyle = '#000'; eg.fillRect(0, 0, Z, Z);
    this.tiles.forEach(([name, fn], i) => {
      const tx = i % N, ty = Math.floor(i / N); TILE[name] = [tx, ty];
      const t = new TilePainter(dg, hg, eg, tx * S, ty * S, S, i); fn(t); this.spec[i] = t.spec;
    });
    // normal map from the height map
    const hd = hg.getImageData(0, 0, Z, Z).data, nimg = hg.createImageData(Z, Z), nd = nimg.data, h = (x, y) => hd[(((y + Z) % Z) * Z + ((x + Z) % Z)) * 4] / 255;
    for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) {
      const tx0 = x - (x % S), ty0 = y - (y % S), cx = (xx) => tx0 + ((xx - tx0 + S) % S), cy = (yy) => ty0 + ((yy - ty0 + S) % S);
      const dx = (h(cx(x + 1), y) - h(cx(x - 1), y)) * 3, dy = (h(x, cy(y + 1)) - h(x, cy(y - 1))) * 3, n = norm3([-dx, dy, 1]), o = (y * Z + x) * 4;
      nd[o] = (n[0] * 0.5 + 0.5) * 255; nd[o + 1] = (n[1] * 0.5 + 0.5) * 255; nd[o + 2] = (n[2] * 0.5 + 0.5) * 255; nd[o + 3] = 255;
    }
    // diffuse colour with shininess in alpha, uploaded as raw bytes so the colours stay exact
    const dimg = dg.getImageData(0, 0, Z, Z), dd = dimg.data;
    for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) dd[(y * Z + x) * 4 + 3] = Math.round((this.spec[Math.floor(y / S) * N + Math.floor(x / S)] || 0) * 255);
    const eimg = eg.getImageData(0, 0, Z, Z);
    const up = (src) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (src instanceof Uint8ClampedArray) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Z, Z, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(src.buffer)); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    this.D = up(dd); this.Nm = up(nd); this.E = up(eimg.data);
  }
};
// paints one tile: colour + shininess (diffuse alpha), height (for normals), and glow
class TilePainter {
  constructor(d, h, e, x, y, s, seed) { Object.assign(this, { d, h, e, x, y, s, seed, spec: 0.5 }); }
  r(i) { return hash(i, this.seed * 7 + 3); }
  fill(col, spec, height) { this.spec = spec; this.d.fillStyle = col; this.d.fillRect(this.x, this.y, this.s, this.s); this.h.fillStyle = `rgb(${height},${height},${height})`; this.h.fillRect(this.x, this.y, this.s, this.s); }
  H(x, y, w, h, v) { this.h.fillStyle = `rgb(${v},${v},${v})`; this.h.fillRect(this.x + x, this.y + y, w, h); }
  C(x, y, w, h, col) { this.d.fillStyle = col; this.d.fillRect(this.x + x, this.y + y, w, h); }
  G(x, y, w, h, col) { this.e.fillStyle = col; this.e.fillRect(this.x + x, this.y + y, w, h); }
  noise(n, a) { for (let i = 0; i < n * 20; i++) { const x = this.r(i) * this.s, y = this.r(i + 999) * this.s, v = this.r(i + 555); this.d.fillStyle = v > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; this.d.fillRect(this.x + x, this.y + y, 2, 2); } }
  panels(nx, ny, gap, col) { const w = this.s / nx, h = this.s / ny; for (let i = 0; i <= nx; i++) { this.C(i * w - gap / 2, 0, gap, this.s, col); this.H(i * w - gap / 2, 0, gap, this.s, 70); } for (let j = 0; j <= ny; j++) { this.C(0, j * h - gap / 2, this.s, gap, col); this.H(0, j * h - gap / 2, this.s, gap, 70); } }
  rivets(n, col) { const s = this.s; for (const [x, y] of [[8, 8], [s - 10, 8], [8, s - 10], [s - 10, s - 10], [s / 2 - 1, 8], [s / 2 - 1, s - 10], [8, s / 2 - 1], [s - 10, s / 2 - 1]].slice(0, n)) { this.C(x, y, 3, 3, col); this.H(x, y, 3, 3, 220); } }
  stripe(x, y, w, h, col, height) { this.C(x, y, w, h, col); this.H(x, y, w, h, height); }
  vent(x, y, w, h) { this.C(x, y, w, h, '#2a2e36'); this.H(x, y, w, h, 60); for (let i = 3; i < h; i += 5) { this.C(x + 2, y + i, w - 4, 2, '#4a505c'); this.H(x + 2, y + i, w - 4, 2, 150); } }
  grime(a) { for (let i = 0; i < 12; i++) { const x = this.r(i + 50) * this.s, y = this.r(i + 80) * this.s, r = 6 + this.r(i + 90) * 18, g = this.d.createRadialGradient(this.x + x, this.y + y, 0, this.x + x, this.y + y, r); g.addColorStop(0, `rgba(20,16,12,${a * 0.6})`); g.addColorStop(1, 'rgba(20,16,12,0)'); this.d.fillStyle = g; this.d.fillRect(this.x + x - r, this.y + y - r, r * 2, r * 2); }
    const g2 = this.d.createLinearGradient(0, this.y + this.s * 0.8, 0, this.y + this.s); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, `rgba(0,0,0,${a * 0.5})`); this.d.fillStyle = g2; this.d.fillRect(this.x, this.y + this.s * 0.8, this.s, this.s * 0.2); }
  diamond() { for (let y = 0; y < this.s; y += 8) for (let x = (y / 8) % 2 * 4; x < this.s; x += 8) { this.C(x, y, 4, 2, '#6a717c'); this.H(x, y, 4, 2, 200); } }
  light() {}
  glow(x, y, w, h, col) { this.C(x, y, w, h, col); this.G(x, y, w, h, col); }
  glowRect(x, y, w, h, col) { this.C(x, y, w, h, col); this.G(x, y, w, h, col); }
  hazard(x, y, w, h) { this.d.save(); this.d.beginPath(); this.d.rect(this.x + x, this.y + y, w, h); this.d.clip(); this.d.fillStyle = '#e0b020'; this.d.fillRect(this.x + x, this.y + y, w, h); this.d.fillStyle = '#1a1a1a'; for (let i = -h; i < w + h; i += 16) { this.d.beginPath(); this.d.moveTo(this.x + x + i, this.y + y); this.d.lineTo(this.x + x + i + 8, this.y + y); this.d.lineTo(this.x + x + i + 8 + h, this.y + y + h); this.d.lineTo(this.x + x + i + h, this.y + y + h); this.d.fill(); } this.d.restore(); this.H(x, y, w, h, 150); }
  brushed() { for (let y = 0; y < this.s; y += 2) { this.d.fillStyle = `rgba(255,255,255,${this.r(y) * 0.06})`; this.d.fillRect(this.x, this.y + y, this.s, 1); } }
  screen(col) { for (let i = 0; i < 9; i++) { const w = 20 + this.r(i) * 80; this.G(10, 12 + i * 12, w, 4, col); this.C(10, 12 + i * 12, w, 4, col); } this.G(96, 14, 22, 22, col); this.C(96, 14, 22, 22, col); this.H(0, 0, this.s, this.s, 128); }
  planks() { for (let i = 0; i < 8; i++) { this.C(0, i * 16, this.s, 1, '#5a3a22'); this.H(0, i * 16, this.s, 1, 60); this.C(this.r(i) * this.s, i * 16, 1, 16, '#5a3a22'); } this.noise(20, 0.06); }
  bands() { for (let i = 0; i < 4; i++) { this.C(0, i * 32 + 12, this.s, 6, '#4f5866'); this.H(0, i * 32 + 12, this.s, 6, 200); } }
  folds() { for (let i = 0; i < 6; i++) { this.H(0, i * 22, this.s, 6, 110); } }
  dots() { for (let y = 4; y < this.s; y += 10) for (let x = 4; x < this.s; x += 10) { this.H(x, y, 4, 4, 180); this.C(x, y, 4, 4, '#33363c'); } }
  slats() { for (let y = 0; y < this.s; y += 10) { this.C(0, y, this.s, 5, '#4a505c'); this.H(0, y, this.s, 5, 200); } }
  scorch() { const g = this.d.createRadialGradient(this.x + 64, this.y + 64, 4, this.x + 64, this.y + 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); this.d.fillStyle = g; this.d.fillRect(this.x, this.y, this.s, this.s); }
  crate() { this.panels(1, 1, 8, '#5a4a32'); this.d.strokeStyle = '#5a4a32'; this.d.lineWidth = 6; this.d.beginPath(); this.d.moveTo(this.x + 6, this.y + 6); this.d.lineTo(this.x + 122, this.y + 122); this.d.moveTo(this.x + 122, this.y + 6); this.d.lineTo(this.x + 6, this.y + 122); this.d.stroke(); this.hazard(40, 54, 48, 20); }
  lines(col) { for (let i = 0; i < 8; i++) this.C(0, i * 16 + 7, this.s, 2, col); }
  leaves() { for (let i = 0; i < 60; i++) { const x = this.r(i) * 120, y = this.r(i + 7) * 120; this.C(x, y, 8, 5, this.r(i + 3) > 0.5 ? '#66bb6a' : '#1b5e20'); this.H(x, y, 8, 5, 200); } }
  quilt() { for (let y = 0; y < this.s; y += 32) for (let x = 0; x < this.s; x += 32) { this.H(x + 2, y + 2, 28, 28, 190); this.C(x, y, 32, 2, '#90a4ae'); this.C(x, y, 2, 32, '#90a4ae'); } }
  checker(col) { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) this.C(x * 16, y * 16, 16, 16, col); }

}
