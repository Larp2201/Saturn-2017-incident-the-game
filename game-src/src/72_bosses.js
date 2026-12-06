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
