// ================= 3D EDITION: shared pieces the 2017 story still uses from the removed chapters =================
// The 3D edition is the 2017 story only. These stand in for systems that lived in the 2019-2023 chapters.
const Stealth = { active: false, hiding: false, start() {}, stop() {}, update() {}, drawHUD() {}, drawables() {}, afterDark() {} };
const NAME2 = {};
// fights that end when every Key is dead, and fights with a fixed number of Keys
{
  const _start = Combat.start, _spawn = Combat.spawnAt, _upd = Combat.update;
  Combat.start = function (cfg) { this.spawned = 0; _start.call(this, cfg); };
  Combat.spawnAt = function (x, y) { const r = _spawn.call(this, x, y); this.spawned = (this.spawned || 0) + 1; return r; };
  Combat.update = function (dt) {
    if (!this.active || this.over) return _upd.call(this, dt);
    const c = this.cfg, p = World.player;
    if (c.total && this.spawned >= c.total) c.max = 0;
    _upd.call(this, dt);
    if (this.over) return;
    if (c.killAll && this.t > 0.8 && !this.en.length && (!c.total || this.spawned >= c.total) && !this.boss) { this.over = true; this.result = 'win'; if (p) p.blink = false; }
  };
}
