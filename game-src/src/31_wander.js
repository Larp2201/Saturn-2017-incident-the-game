// ================= WANDERING CREW: crewmates walk about and do their own thing during free time =================
function findPath(px, py, gx, gy, maxN = 900) {
  const sx = Math.floor(px / TS), sy = Math.floor((py - 2) / TS), ex = Math.floor(gx / TS), ey = Math.floor((gy - 2) / TS);
  const id = (x, y) => y * MW + x, prev = new Map(), q = [[sx, sy]]; prev.set(id(sx, sy), -1); let end = null;
  for (let h = 0; h < q.length && h < maxN; h++) {
    const [x, y] = q[h]; if (x === ex && y === ey) { end = [x, y]; break; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = id(nx, ny);
      if (prev.has(k) || !Guide.walk(nx, ny)) continue; prev.set(k, id(x, y)); q.push([nx, ny]);
    }
  }
  if (!end) return null;
  const out = []; let k = id(end[0], end[1]);
  while (k !== -1) { out.push({ x: (k % MW) * TS + 8, y: Math.floor(k / MW) * TS + 12 }); k = prev.get(k); }
  return out.reverse();
}
const ACT_BY_KIND = { bed: 'zzz', coffin: 'zzz', counter: 'munch', fridge: 'munch', locker: 'rummage', console: 'beep boop', panel: 'beep boop', gunrack: 'click', chesstable: 'hmm...', plants: 'la la la',
  shower: 'splash', sink: 'splash', table: 'munch', reactor: 'tap tap', gen: 'tap tap', tank: 'knock', crate: 'rummage', scrubber: 'sniff', labtable: 'hmm...', telescope: 'ooh', stall: 'haggle', gold: 'shiny', statue: 'ooh', podium: 'ahem', anvil: 'clang', dummy: 'hyah!' };
const IDLE_LINES = ['hmm', '...', '*yawn*', '*whistles*', 'la la', '*stretch*'];
const Wander = {
  on: true,
  active() { return Scene.bg === 'ship' && !Combat.active && !Stealth.active && !Mini.active && (Story.mode === 'day' || Story.wander); },
  stays(id, n) {
    if (n.dead || !n.vis || n.hidden || n.noWander || n.follow != null || (n.prop && !n.wander) || n.kind === 'body') return true;
    if (Story.tasks.some(t => !t.done && t.spot === 'npc:' + id)) return true;
    if (Story.target === 'npc:' + id) return true;
    if (Story.ch === 1 && id === 'boyd' && Story.tasks.some(t => !t.done && t.kind === 'chess')) return true;
    return false;
  },
  pickGoal(n) {
    if (n.prop) { // citizens drift around near where they started
      for (let i = 0; i < 12; i++) { const tx = Math.floor((n.hx || n.x) / TS) + ri(-4, 4), ty = Math.floor((n.hy || n.y) / TS) + ri(-3, 3); if (Guide.walk(tx, ty)) return { x: tx * TS + 8, y: ty * TS + 12, act: null }; }
      return null;
    }
    const spots = Object.values(SPOTS).filter(s => s.id !== 'bunk' && !/^pod|airwin|podwin|ringwin|hide|status|ballot/.test(s.id) && s.f && s.f.on !== false && Guide.walk(Math.floor(s.x / TS), Math.floor((s.y - 2) / TS)));
    if (!spots.length || Math.random() < 0.15) return null;
    const s = pick(spots); return { x: s.x, y: s.y, act: ACT_BY_KIND[s.f.kind] || pick(IDLE_LINES), face: 'up' };
  },
  update(dt) {
    if (!this.on || !this.active()) { for (const id in World.npcs) { const n = World.npcs[id]; if (n.wpath) { n.moving = false; } } return; }
    for (const id in World.npcs) {
      const n = World.npcs[id];
      if (this.stays(id, n)) { if (n.wpath) { n.wpath = null; n.moving = false; } continue; }
      if (n.hx == null) { n.hx = n.x; n.hy = n.y; }
      n.wt = (n.wt == null ? rnd(1, 4) : n.wt) - dt;
      if (n.wpath && n.wpath.length) {
        const q = n.wpath[0], dx = q.x - n.x, dy = q.y - n.y, d = Math.hypot(dx, dy), sp = (n.prop ? 18 : 26) * dt;
        if (d <= sp) { n.x = q.x; n.y = q.y; n.wpath.shift(); }
        else { n.x += dx / d * sp; n.y += dy / d * sp; n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); }
        n.moving = true; n.anim = (n.anim || 0) + dt;
        if (!n.wpath.length) { n.wpath = null; n.moving = false; if (n.goal) { if (n.goal.face) n.dir = n.goal.face; n.bubble = n.goal.act ? { text: n.goal.act, t: rnd(2.5, 4) } : null; } n.wt = rnd(4, 9); }
        continue;
      }
      if (n.wt > 0) { if (!n.prop && Math.random() < dt * 0.15) n.dir = pick(['left', 'right', 'down', 'up']); continue; }
      const g = this.pickGoal(n);
      if (!g) { n.wt = rnd(3, 7); if (!n.prop && Math.random() < 0.5) n.bubble = { text: pick(IDLE_LINES), t: 2 }; continue; }
      const path = findPath(n.x, n.y, g.x, g.y);
      if (path && path.length > 1 && path.length < 60) { path[path.length - 1] = { x: g.x, y: g.y }; n.wpath = path.slice(1); n.goal = g; n.bubble = null; }
      else n.wt = rnd(2, 5);
    }
    for (const id in World.npcs) { const b = World.npcs[id].bubble; if (b) { b.t -= dt; if (b.t <= 0) World.npcs[id].bubble = null; } }
  },
  draw() {
    if (!this.active()) return;
    const cx = World.cam.x, cy = World.cam.y;
    for (const id in World.npcs) {
      const n = World.npcs[id], b = n.bubble; if (!b || !n.vis) continue;
      const x = Math.round(n.x - cx), y = Math.round(n.y - cy - (n.img ? n.img.height + 6 : 24)); if (x < -20 || x > W + 20 || y < 30 || y > H) continue;
      setFont(6); const w = ctx.measureText(b.text).width + 6; ctx.globalAlpha = clamp(b.t * 2, 0, 1);
      R(ctx, x - w / 2, y - 7, w, 8, 'rgba(255,255,255,0.9)'); R(ctx, x - 1, y + 1, 2, 2, 'rgba(255,255,255,0.9)');
      txt(b.text, x, y - 6.5, '#263238', 6, 'center', null); ctx.globalAlpha = 1;
    }
  }
};
{
  const _u = World.update;
  World.update = function (dt, free) { _u.call(this, dt, free); if (free) Wander.update(dt); };
  const _hud = drawHUD;
  drawHUD = function () { Wander.draw(); _hud(); };
}
