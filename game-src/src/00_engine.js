'use strict';
// ================= ENGINE: screen, input, audio, save, helpers =================
const W = 320, H = 180, TAU = Math.PI * 2;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const BUF = document.createElement('canvas'); BUF.width = W; BUF.height = H;
const b = BUF.getContext('2d');
let S = 1, OX = 0, OY = 0, ROT = false;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = window.innerWidth, h = window.innerHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  ROT = h > w * 1.1; // portrait phone: draw the game sideways so it still fills the screen
  const sw = ROT ? cv.height : cv.width, sh = ROT ? cv.width : cv.height;
  S = Math.min(sw / W, sh / H);
  OX = (sw - W * S) / 2; OY = (sh - H * S) / 2;
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 250));
resize();

function baseTransform() {
  if (ROT) ctx.setTransform(0, 1, -1, 0, cv.width, 0); else ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.transform(S, 0, 0, S, OX, OY);
  ctx.imageSmoothingEnabled = false;
}
function toLogical(cx, cy) {
  const r = cv.getBoundingClientRect();
  const px = (cx - r.left) * cv.width / r.width, py = (cy - r.top) * cv.height / r.height;
  let x, y; if (ROT) { x = py; y = cv.width - px; } else { x = px; y = py; }
  return { x: (x - OX) / S, y: (y - OY) / S };
}

// ---------- helpers ----------
const clamp = (v, a, c) => v < a ? a : v > c ? c : v;
const lerp = (a, c, t) => a + (c - a) * t;
const rnd = (a, c) => a + Math.random() * (c - a);
const ri = (a, c) => Math.floor(rnd(a, c + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
function inCirc(p, c, extra = 6) { return Math.hypot(p.x - c.x, p.y - c.y) < c.r + extra; }
function inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

// ---------- input ----------
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'a', Enter: 'a', KeyZ: 'a', KeyJ: 'a', KeyE: 'a', KeyX: 'b', Escape: 'b', KeyK: 'b', Backspace: 'b', KeyQ: 'b', KeyP: 'pause', KeyC: 'gun', KeyG: 'gun', KeyR: 'gun', Tab: 'gun' };
const Input = {
  kb: {}, hit: {}, vt: {}, btn: {}, last: {}, taps: [], ups: [], ptr: { x: 0, y: 0, down: false }, ptrs: new Map(), joy: null,
  touch: false, pad: false,
  A: { x: 289, y: 140, r: 18 }, B: { x: 252, y: 160, r: 12 }, P: { x: 294, y: 1, w: 25, h: 17 }, G: { x: 300, y: 104, r: 12 }, gunOn: false,
  update() {
    this.last = Object.assign({}, this.btn);
    for (const k of ['left', 'right', 'up', 'down', 'a', 'b', 'pause', 'gun']) this.btn[k] = !!(this.kb[k] || this.vt[k] || this.hit[k]);
    this.hit = {};
    if (!this.pad) { this.joy = null; }
  },
  end() { this.taps.length = 0; this.ups.length = 0; },
  pressed(k) { return !!this.btn[k] && !this.last[k]; },
  held(k) { return !!this.btn[k]; },
  eatTap() { return this.taps.shift() || null; },
  axis() {
    let x = 0, y = 0;
    if (this.kb.left) x -= 1; if (this.kb.right) x += 1; if (this.kb.up) y -= 1; if (this.kb.down) y += 1;
    if (this.joy) {
      const dx = this.joy.x - this.joy.ox, dy = this.joy.y - this.joy.oy, m = Math.hypot(dx, dy);
      if (m > 3) { const k = Math.min(1, m / 20); x += dx / m * k; y += dy / m * k; }
    }
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    return { x, y };
  }
};
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); Snd.unlock();
  if (e.pointerType !== 'mouse') Input.touch = true;
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const p = toLogical(e.clientX, e.clientY); let role = 'tap';
  if (Input.pad && Input.touch) {
    if (inCirc(p, Input.A)) { role = 'a'; Input.vt.a = true; }
    else if (inCirc(p, Input.B)) { role = 'b'; Input.vt.b = true; }
    else if (Input.gunOn && inCirc(p, Input.G)) { role = 'gun'; Input.vt.gun = true; }
    else if (p.x < W * 0.55 && !inRect(p, Input.P) && !Input.joy) { role = 'joy'; Input.joy = { id: e.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y }; }
  }
  Input.ptrs.set(e.pointerId, role);
  Input.taps.push({ x: p.x, y: p.y, role });
  Input.ptr = { x: p.x, y: p.y, down: true };
}, { passive: false });
cv.addEventListener('pointermove', e => {
  const p = toLogical(e.clientX, e.clientY);
  if (Input.joy && Input.joy.id === e.pointerId) {
    Input.joy.x = p.x; Input.joy.y = p.y;
    const dx = p.x - Input.joy.ox, dy = p.y - Input.joy.oy, m = Math.hypot(dx, dy);
    if (m > 26) { Input.joy.ox = p.x - dx / m * 26; Input.joy.oy = p.y - dy / m * 26; } // joystick follows your thumb
  }
  if (Input.ptrs.has(e.pointerId) || e.pointerType === 'mouse') { Input.ptr.x = p.x; Input.ptr.y = p.y; }
}, { passive: false });
function ptrEnd(e) {
  const p = toLogical(e.clientX, e.clientY), role = Input.ptrs.get(e.pointerId);
  Input.ptrs.delete(e.pointerId);
  if (role === 'a') Input.vt.a = false;
  if (role === 'b') Input.vt.b = false;
  if (role === 'gun') Input.vt.gun = false;
  if (Input.joy && Input.joy.id === e.pointerId) Input.joy = null;
  Input.ups.push({ x: p.x, y: p.y, role });
  if (Input.ptrs.size === 0) Input.ptr.down = false;
}
cv.addEventListener('pointerup', ptrEnd); cv.addEventListener('pointercancel', ptrEnd);
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { const k = KEYMAP[e.code]; Snd.unlock(); if (k) { if (!e.repeat) Input.hit[k] = true; Input.kb[k] = true; e.preventDefault(); } });
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) Input.kb[k] = false; });
addEventListener('blur', () => { Input.kb = {}; Input.vt = {}; Input.joy = null; });

// ---------- save ----------
const Save = {
  key: 'saturn2017_3d_save_v1', d: null,
  def() { return { settings: { music: 6, sfx: 8, text: 1, voices: true, shake: true, dayLen: 10, q3d: 1, look3d: 5, fov: 0, invY: false }, cp: null, endings: {}, chessWins: 0, lastCh: 1 }; },
  load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) {}
    if (!s) try { const old = JSON.parse(localStorage.getItem('saturn2017_save_v1') || 'null'); if (old && old.settings) { const k = {}; for (const n of ['music', 'sfx', 'text', 'voices', 'shake', 'q3d', 'look3d']) if (n in old.settings) k[n] = old.settings[n]; s = { settings: k }; } } catch (e) {}
    this.d = Object.assign(this.def(), s || {});
    this.d.settings = Object.assign(this.def().settings, (s && s.settings) || {});
  },
  write() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) {} }
};
Save.load();
const SET = () => Save.d.settings;

// ---------- audio ----------
const Snd = {
  ac: null, master: null, mus: null, sfx: null, noiseBuf: null,
  unlock() {
    if (this.ac) { if (this.ac.state !== 'running') { try { this.ac.resume(); } catch (e) {} } return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ac = new AC();
      this.master = this.ac.createGain(); this.master.connect(this.ac.destination);
      this.mus = this.ac.createGain(); this.mus.connect(this.master);
      this.sfx = this.ac.createGain(); this.sfx.connect(this.master);
      const n = this.ac.createBuffer(1, this.ac.sampleRate, this.ac.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = n;
      const s = this.ac.createBufferSource(); s.buffer = this.ac.createBuffer(1, 1, 22050); s.connect(this.master); s.start(0);
      this.vol();
      Music.next = this.ac.currentTime + 0.05;
    } catch (e) { this.ac = null; }
  },
  vol() { if (!this.ac) return; this.mus.gain.value = SET().music / 10 * 0.35; this.sfx.gain.value = SET().sfx / 10 * 0.6; },
  t() { return this.ac ? this.ac.currentTime : 0; },
  tone(f, d, type = 'square', v = 0.3, slide = null, when = 0, dest = null, env = 'pluck') {
    if (!this.ac) return; const t = when || this.ac.currentTime;
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + d);
    if (env === 'hold') { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.setValueAtTime(v, t + d * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + d); }
    else { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); }
    o.connect(g); g.connect(dest || this.sfx); o.start(t); o.stop(t + d + 0.03);
  },
  noise(d, v = 0.3, freq = 2000, ftype = 'lowpass', when = 0, dest = null, sweep = null) {
    if (!this.ac || !this.noiseBuf) return; const t = when || this.ac.currentTime;
    const s = this.ac.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ac.createBiquadFilter(); f.type = ftype; f.frequency.setValueAtTime(freq, t);
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + d);
    const g = this.ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(f); f.connect(g); g.connect(dest || this.sfx); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.03);
  }
};
const SFX = {
  blip() { Snd.tone(1100, 0.025, 'square', 0.05); },
  select() { Snd.tone(620, 0.06, 'square', 0.13, 900); },
  confirm() { const t = Snd.t(); Snd.tone(660, 0.07, 'square', 0.14, null, t); Snd.tone(990, 0.12, 'square', 0.14, null, t + 0.07); },
  back() { Snd.tone(520, 0.09, 'square', 0.12, 300); },
  error() { Snd.tone(140, 0.22, 'sawtooth', 0.18); },
  task() { const t = Snd.t(); [523, 659, 784, 1047].forEach((f, i) => Snd.tone(f, 0.12, 'square', 0.13, null, t + i * 0.07)); },
  door() { Snd.noise(0.18, 0.12, 1800, 'bandpass'); },
  shoot() { Snd.noise(0.22, 0.45, 1500, 'lowpass', 0, null, 150); Snd.tone(170, 0.14, 'square', 0.18, 55); },
  hit() { Snd.tone(320, 0.07, 'square', 0.14, 120); },
  hurt() { Snd.tone(240, 0.3, 'sawtooth', 0.25, 70); Snd.noise(0.15, 0.2, 900); },
  kill() { Snd.tone(900, 0.08, 'square', 0.1, 1500); Snd.noise(0.12, 0.15, 3500, 'highpass'); },
  explode() { Snd.noise(1.4, 0.7, 900, 'lowpass', 0, null, 50); Snd.tone(90, 0.9, 'sawtooth', 0.3, 30); },
  alarm() { const t = Snd.t(); for (let i = 0; i < 4; i++) Snd.tone(i % 2 ? 620 : 880, 0.19, 'square', 0.12, null, t + i * 0.21); },
  keys() { const t = Snd.t(); for (let i = 0; i < 3; i++) { Snd.tone(110 - i * 8, 0.25, 'sawtooth', 0.12, 80, t + i * 0.22); Snd.tone(1200 + i * 60, 0.05, 'square', 0.04, 900, t + i * 0.22); } },
  pickup() { const t = Snd.t(); Snd.tone(880, 0.07, 'square', 0.12, null, t); Snd.tone(1320, 0.1, 'square', 0.12, null, t + 0.06); },
  flicker() { Snd.noise(0.3, 0.2, 400, 'lowpass'); Snd.tone(60, 0.3, 'square', 0.08); },
  tap() { const t = Snd.t(); for (let i = 0; i < 3; i++) Snd.noise(0.05, 0.3, 600, 'bandpass', t + i * 0.35); },
  scratch() { const t = Snd.t(); for (let i = 0; i < 5; i++) Snd.noise(0.12, 0.15, 3000, 'bandpass', t + i * 0.13, null, 1500); },
  rumble() { Snd.noise(2.5, 0.5, 300, 'lowpass', 0, null, 60); },
  win() { const t = Snd.t(); [523, 659, 784, 659, 784, 1047].forEach((f, i) => Snd.tone(f, 0.16, 'square', 0.13, null, t + i * 0.12)); },
  lose() { const t = Snd.t(); [392, 349, 311, 262].forEach((f, i) => Snd.tone(f, 0.3, 'triangle', 0.2, null, t + i * 0.25)); },
  heart() { const t = Snd.t(); Snd.tone(70, 0.12, 'sine', 0.4, 40, t); Snd.tone(70, 0.12, 'sine', 0.3, 40, t + 0.2); },
  chess() { Snd.noise(0.05, 0.25, 900, 'bandpass'); }
};
function sfx(n) { if (SFX[n]) try { SFX[n](); } catch (e) {} }
function speak(text, pitch = 0.1, rate = 0.75) {
  if (!SET().voices || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.pitch = pitch; u.rate = rate; u.volume = Math.min(1, SET().sfx / 10); speechSynthesis.speak(u); } catch (e) {}
}

// ---------- music: tiny chiptune sequencer ----------
const NOTE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
function nf(tok) { const m = /^([A-G])([#b]?)(\d)$/.exec(tok); if (!m) return 0; let n = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3]) - 4) * 12; return 440 * Math.pow(2, n / 12); }
const TRACKS = {};
function track(name, bpm, chans) { TRACKS[name] = { bpm, ch: chans.map(c => ({ w: c[0], v: c[1], seq: c[2].trim().split(/\s+/) })) }; }
const Music = {
  name: null, cur: null, step: 0, next: 0,
  play(name) { if (this.name === name) return; this.name = name; this.cur = TRACKS[name] || null; this.step = 0; if (Snd.ac) this.next = Snd.ac.currentTime + 0.08; },
  stop() { this.name = null; this.cur = null; },
  update() {
    if (!Snd.ac || !this.cur) return; const tr = this.cur, spb = 60 / tr.bpm / 2;
    if (this.next < Snd.ac.currentTime - 0.5) this.next = Snd.ac.currentTime + 0.05;
    while (this.next < Snd.ac.currentTime + 0.2) {
      for (const ch of tr.ch) {
        const L = ch.seq.length, tok = ch.seq[this.step % L];
        if (!tok || tok === '.' || tok === '-') continue;
        let len = 1; while (ch.seq[(this.step + len) % L] === '-' && len < 32) len++;
        const t = this.next;
        if (ch.w === 'drum') {
          if (tok === 'k') Snd.tone(150, 0.12, 'sine', ch.v * 1.6, 40, t, Snd.mus);
          else if (tok === 's') Snd.noise(0.1, ch.v, 1800, 'highpass', t, Snd.mus);
          else if (tok === 'h') Snd.noise(0.03, ch.v * 0.6, 7000, 'highpass', t, Snd.mus);
        } else Snd.tone(nf(tok), spb * len * 0.95, ch.w, ch.v, null, t, Snd.mus, 'hold');
      }
      this.step++; this.next += spb;
    }
  }
};

// ---------- drawing helpers ----------
const FONT = 'ui-monospace,"SF Mono",Menlo,Consolas,"Roboto Mono","Courier New",monospace';
function setFont(sz) { ctx.font = `bold ${sz}px ${FONT}`; }
function txt(s, x, y, col = '#fff', sz = 8, al = 'left', sh = '#000') {
  setFont(sz); ctx.textAlign = al; ctx.textBaseline = 'top';
  if (sh) { ctx.fillStyle = sh; ctx.fillText(s, x + 0.7, y + 0.7); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
// the biggest font size (down to a floor) at which s fits in maxW
function fitSize(s, maxW, sz, min = 6) { for (; sz > min; sz -= 0.5) { setFont(sz); if (ctx.measureText(String(s)).width <= maxW) return sz; } return min; }
function wrapText(s, maxW, sz) {
  setFont(sz); const out = [];
  for (const para of String(s).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}
function box(x, y, w, h, fill = 'rgba(8,10,28,0.93)', border = '#7f93ff') {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function mk(rows, pal) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < rows[y].length; x++) { const col = pal[rows[y][x]]; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } }
  return c;
}
function blit(g, img, x, y, flip = false, sc = 1) {
  x = Math.round(x); y = Math.round(y); g.imageSmoothingEnabled = false;
  if (flip) { g.save(); g.translate(x + img.width * sc, y); g.scale(-1, 1); g.drawImage(img, 0, 0, img.width * sc, img.height * sc); g.restore(); }
  else g.drawImage(img, x, y, img.width * sc, img.height * sc);
}

// ---------- screen effects & particles ----------
const FX = {
  fade: 1, ft: 0, fs: 2, shake: 0, flash: 0, flashC: '#fff',
  fadeTo(a, s) { this.ft = a; this.fs = Math.abs(a - this.fade) / Math.max(0.01, s); },
  update(dt) {
    if (this.fade < this.ft) this.fade = Math.min(this.ft, this.fade + this.fs * dt);
    else if (this.fade > this.ft) this.fade = Math.max(this.ft, this.fade - this.fs * dt);
    this.shake = Math.max(0, this.shake - dt * 18); this.flash = Math.max(0, this.flash - dt * 2.2);
  },
  doShake(m) { if (SET().shake) this.shake = Math.max(this.shake, m); },
  doFlash(c = '#fff', a = 1) { this.flashC = c; this.flash = a; }
};
const Parts = {
  list: [],
  add(x, y, n, col, spd = 40, life = 0.6, size = 1, grav = 0) {
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(spd * 0.3, spd); this.list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(life * 0.5, life), max: life, col: Array.isArray(col) ? pick(col) : col, size, grav }); }
  },
  update(dt) { for (const p of this.list) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; p.vx *= 0.97; p.vy *= 0.97; p.life -= dt; } this.list = this.list.filter(p => p.life > 0); },
  draw(g, ox = 0, oy = 0) { for (const p of this.list) { g.globalAlpha = clamp(p.life / p.max * 1.6, 0, 1); g.fillStyle = p.col; g.fillRect(Math.round(p.x - ox), Math.round(p.y - oy), p.size, p.size); } g.globalAlpha = 1; }
};

// ---------- script runner (cutscenes are generator functions) ----------
const Script = {
  stack: [],
  run(fn, ...args) { const fr = { g: fn(...args), w: null }; this.stack.push(fr); this.step(fr); return fr; },
  step(fr, val) {
    let r; try { r = fr.g.next(val); } catch (e) { console.error(e); r = { done: true }; }
    if (r.done) { const i = this.stack.indexOf(fr); if (i >= 0) this.stack.splice(i, 1); return; }
    fr.w = r.value || null; if (fr.w && fr.w.start) fr.w.start();
  },
  update(dt) {
    for (let guard = 0; guard < 20; guard++) {
      const fr = this.stack[this.stack.length - 1]; if (!fr) return;
      if (!fr.w) { this.step(fr); continue; }
      if (fr.w.update(dt)) { const v = fr.w.value; fr.w = null; this.step(fr, v); dt = 0; continue; }
      return;
    }
  },
  get top() { return this.stack[this.stack.length - 1]; },
  get busy() { const t = this.top; return !!t && !(t.w && t.w.free); },
  clear() { this.stack = []; }
};
const wait = s => ({ t: s, update(dt) { return (this.t -= dt) <= 0; } });
const until = f => ({ update: () => !!f() });
const freeRoam = f => ({ free: true, update: () => !!f() });
const fadeOut = (s = 0.6) => ({ start() { FX.fadeTo(1, s); }, update() { return FX.fade >= 1; } });
const fadeIn = (s = 0.6) => ({ start() { FX.fadeTo(0, s); }, update() { return FX.fade <= 0; } });
