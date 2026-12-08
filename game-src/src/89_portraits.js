// ================= PORTRAITS: rendered from each person's 3D head, with no background =================
const Portraits3D = {
  cache: {},
  get(id) {
    if (this.cache[id] !== undefined) return this.cache[id];
    if ((!PEOPLE[id] && id !== 'key') || !View3D.ready()) return null;
    try { this.cache[id] = this.render(id); } catch (e) { console.error(e); this.cache[id] = null; }
    return this.cache[id];
  },
  render(id) {
    const gl = GL3.gl, V = View3D, N = 128;
    GL3.resize(Math.max(GL3.w || 0, N), Math.max(GL3.h || 0, N));
    gl.viewport(0, 0, N, N); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, N, N);
    gl.clearColor(1, 0, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    const eye = [0.62, 1.6, 0.2], yaw = Math.atan2(-0.2, -0.62);
    const sw = GL3.w, sh = GL3.h; GL3.w = N; GL3.h = N;
    V.camera(eye, yaw, -0.02, 0.42);
    GL3.w = sw; GL3.h = sh;
    V.useLit([{ x: 1.2, y: 2.2, z: 0.9, c: [1.5, 1.42, 1.3], r: 6 }, { x: 0.8, y: 1.4, z: -1.0, c: [0.45, 0.5, 0.7], r: 6 }, { x: -1, y: 2, z: 0, c: [0.6, 0.6, 0.7], r: 5 }], { amb: [0.3, 0.3, 0.34], fogD: 0, emit: 1 });
    if (id === 'key') V.drawMesh(Models.key(), M4.chain(M4.T(0, 1.62, 0), M4.RY(Math.PI / 2 - 0.3), M4.S(0.42)));
    else V.drawPerson(id, 0, 0, 0, {});
    // copy it out and key out the magenta background
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
    g.imageSmoothingEnabled = true; g.drawImage(GL3.cv, 0, GL3.cv.height - N, N, N, 0, 0, 64, 64);
    const im = g.getImageData(0, 0, 64, 64), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2], m = Math.min(r, b) - gg; if (m > 60) d[i + 3] = 0; else if (m > 20) { d[i + 3] = Math.round(255 * (1 - (m - 20) / 40)); d[i] = Math.min(r, gg + 40); d[i + 2] = Math.min(b, gg + 40); } }
    g.putImageData(im, 0, 0);
    return c;
  }
};
{
  const _po = photoOf;
  photoOf = function (id) { const p = Portraits3D.get(id === 'keyahmed' ? 'keyahmed' : id); return p || _po(id); };
  drawPhoto = function (id, x, y, w, h) {
    const c = photoOf(id); if (!c) return;
    const k = Math.min(w / c.width, h / c.height) * 1.08, dw = c.width * k, dh = c.height * k;
    ctx.imageSmoothingEnabled = true; ctx.drawImage(c, x + (w - dw) / 2, y + h - dh, dw, dh); ctx.imageSmoothingEnabled = false;
  };
}
