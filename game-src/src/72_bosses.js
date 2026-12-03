// ================= BOSSES THAT FIGHT BACK: armour, rage, new attacks, a proper title card =================
{
  const _start = Combat.start;
  Combat.start = function (cfg) {
    _start.call(this, cfg);
    if (this.boss) {
      Object.assign(this.boss, { armor: 1, phase: this.boss.phase || 1 });
      Story.banner = { text: cfg.bossName || 'KEYS AHMED', sub: 'BOSS FIGHT', t: 1.6 };
      sfx('alarm'); FX.doShake(3);
    }
  };
}

// ---- Keys Ahmed: shielded while spinning or teleporting, tougher in phase 3 ----
{
  const _u = Combat.updAhmed;
  Combat.updAhmed = function (dt) {
    _u.call(this, dt);
    const B = this.boss; if (!B) return;
    B.armor = (B.state === 'spiral' || B.state === 'blink') ? 0.4 : B.phase === 3 ? 0.8 : 1;
  };
}

// ---- Meshach: angrier when hurt, rings of bolts and aimed bursts on top of his normal shots ----
{
  const _u = Combat.updMeshach;
  Combat.updMeshach = function (dt) {
    _u.call(this, dt);
    const B = this.boss, p = World.player; if (!B || this.over || B.phase !== 'shoot') return;
    const f = B.hp / B.max, rage = f < 0.6;
    if (rage && !B.rage) { B.rage = true; this.floaters.push({ x: B.x, y: B.y - 44, t: 2, text: 'NOW I\'M ANGRY!' }); FX.doShake(5); sfx('keys'); }
    B.phase2 = rage ? 2 : 1;
    B.st2 = (B.st2 == null ? 2.2 : B.st2) - dt;
    if (B.st2 <= 0) {
      if (Math.random() < 0.5) { const n = rage ? 16 : 12; for (let i = 0; i < n; i++) { const a = i / n * TAU + B.anim; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 75, vy: Math.sin(a) * 75, a: 0, life: 3, bolt: true }); } this.floaters.push({ x: B.x, y: B.y - 44, t: 1.2, text: 'SUITCASE SPIN!' }); }
      else { B.burst = rage ? 5 : 3; B.bt = 0; }
      Snd.tone(500, 0.12, 'square', 0.1, 150); B.st2 = rage ? 1.8 : 2.6;
    }
    if (B.burst > 0) { B.bt -= dt; if (B.bt <= 0) { B.burst--; B.bt = 0.14; const a = Math.atan2(p.y - 7 - (B.y - 14), p.x - B.x); this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, a: 0, life: 2.5, bolt: true }); Snd.tone(900, 0.05, 'square', 0.07); } }
    B.armor = rage ? 0.85 : 1;
  };
}

// ---- Zombie Callum: three phases, crate throws, and a rage mode where bullets barely scratch him ----
{
  const _u = Combat.updZC;
  Combat.updZC = function (dt) {
    const B = this.boss, p = World.player, f = B.hp / B.max;
    if (f < 0.3 && B.phase < 3) { B.phase = 3; B.rageT = 0.5; this.floaters.push({ x: B.x, y: B.y - 46, t: 2.4, text: 'THE KEYS MADE ME STRONGER!' }); FX.doShake(8); FX.doFlash('#c5e1a5', 0.5); sfx('explode'); for (let i = 0; i < 3; i++) this.spawnAt(B.x + rnd(-20, 20), B.y + rnd(-8, 10)); }
    else if (f < 0.6 && B.phase < 2) B.phase = 2;
    // rage: every few seconds in phase 3 he glows red, moves faster and shrugs off damage
    if (B.phase === 3) {
      B.rageT -= dt;
      if (!B.raging && B.rageT <= 0) { B.raging = 3; this.floaters.push({ x: B.x, y: B.y - 46, t: 1.2, text: 'RAAAGH!' }); sfx('keys'); FX.doShake(4); }
      if (B.raging) { B.raging -= dt; if (B.raging <= 0) { B.raging = 0; B.rageT = 5; } }
    }
    _u.call(this, B.raging ? dt * 1.45 : dt);
    if (!this.boss || this.over) return;
    B.armor = B.raging ? 0.4 : B.phase === 3 ? 0.9 : 1;
    // crate throws from phase 2
    if (B.phase >= 2 && B.state !== 'dash' && B.state !== 'leap') {
      B.tt = (B.tt == null ? 2.5 : B.tt) - dt;
      if (B.tt <= 0) {
        const a0 = Math.atan2(p.y - 7 - (B.y - 14), p.x - B.x), n = B.phase === 3 ? 5 : 3;
        for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.28; this.ep.push({ x: B.x, y: B.y - 16, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95, a: 0, life: 2.8, crate: true }); }
        this.floaters.push({ x: B.x, y: B.y - 46, t: 1, text: 'CATCH!' }); Snd.noise(0.12, 0.12, 400); B.tt = B.phase === 3 ? 2.4 : 3.4;
      }
    }
  };
  const _d = Combat.drawZC;
  Combat.drawZC = function (g, cx, cy) {
    const B = this.boss;
    if (B && B.raging) { const x = Math.round(B.x - cx), y = Math.round(B.y - cy - 14); g.fillStyle = `rgba(255,40,40,${0.25 + 0.15 * Math.sin(World.t * 20)})`; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); }
    _d.call(this, g, cx, cy);
  };
}

// ---- the crew fight back properly when zombie Callum attacks ----
{
  const _u = Combat.updFoes;
  Combat.updFoes = function (dt) {
    _u.call(this, dt);
    const p = World.player;
    for (const f of this.foes || []) {
      if (f.down || f.flee) continue;
      f.sp = (f.sp == null ? rnd(1.5, 3) : f.sp) - dt;
      if (f.sp > 0) continue;
      const a = Math.atan2(p.y - 7 - (f.y - 8), p.x - f.x);
      if (f.who === 'thommas') { for (let i = -1; i <= 1; i++) this.ep.push({ x: f.x, y: f.y - 8, vx: Math.cos(a + i * 0.2) * 130, vy: Math.sin(a + i * 0.2) * 130, a: 0, life: 2.5, bolt: true }); f.sp = 2.6; }
      else if (f.who === 'meshach') { f.kx += Math.cos(a) * 260; f.ky += Math.sin(a) * 260; this.floaters.push({ x: f.x, y: f.y - 26, t: 0.9, text: 'CHARGE!' }); f.sp = 3.2; }
      else { for (let i = 0; i < 6; i++) { const b = i / 6 * TAU; this.ep.push({ x: f.x, y: f.y - 8, vx: Math.cos(b) * 90, vy: Math.sin(b) * 90, a: 0, life: 2, bolt: true }); } f.sp = 3.6; }
      Snd.tone(800, 0.06, 'square', 0.06, 250);
    }
    if (this.foes) for (const f of this.foes) if (!f.down && !f.flee && f.who === 'meshach' && Math.hypot(f.kx, f.ky) > 80 && dist(f.x, f.y, p.x, p.y) < 14) this.hurt(p.x - f.x, p.y - f.y, dist(f.x, f.y, p.x, p.y));
  };
}

// ---- phase markers on every boss health bar ----
{
  const _hud = Combat.drawHUD;
  Combat.drawHUD = function () {
    _hud.call(this);
    const B = this.boss; if (!this.active || !B) return;
    if (this.cfg.bossType === 'zcallum') txt(B.raging ? 'RAGE! Dodge!' : `PHASE ${B.phase || 1}/3`, W / 2 + 80, 20, B.raging ? '#ff5252' : B.phase === 3 ? '#ff8a80' : '#ffd54f', 6, 'right');
    if (this.cfg.bossType === 'meshach' && B.phase === 'shoot') txt(B.rage ? 'ANGRY' : 'PHASE 2/2', W / 2 + 80, 20, B.rage ? '#ff5252' : '#ffd54f', 6, 'right');
    if (B.armor < 0.5) txt('SHIELDED', W / 2 - 80, 20, '#90caf9', 6);
  };
}
