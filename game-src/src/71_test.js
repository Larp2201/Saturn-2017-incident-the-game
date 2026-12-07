// ================= TEST MODE: jump straight into any day or part of any chapter =================
// Test runs never replace your real saves: they're backed up when you start and put back at the title screen.
function* gTest2Stops(which, nextDay) {
  Story.ch = 2; Story.day = nextDay - 1; yield fadeOut(0.3);
  if (C2.hasBlaster) { Arms.rockets = C2.rockets || 0; Arms.set(C2.guns.length ? C2.guns : ['blaster', 'laser']); }
  if (which === 'belt') { yield* gC2Flight('belt', 'Fly through the asteroid belt', 30); yield* gC2Stop('rock19'); yield* gC2Stop('io'); }
  else yield* gC2Stop(which);
  yield* gC2Day(nextDay);
}
const TEST_PARTS = {
  1: [['Day 1: Launch day', { stage: 'day', day: 1 }], ['Day 2: Something is tapping', { stage: 'day', day: 2 }], ['Day 3: Who ate the food?', { stage: 'day', day: 3 }],
    ['Day 4: Comms are down', { stage: 'day', day: 4 }], ['Day 5: Oxygen leak', { stage: 'day', day: 5 }], ['Day 6: Blackout', { stage: 'day', day: 6 }],
    ['Day 7: The last day', { stage: 'day', day: 7 }], ["Anthony's last stand", { stage: 'anthony' }], ['Callum alone on the ship', { stage: 'callum' }], ['BOSS: Keys Ahmed', { stage: 'boss' }]],
  2: [['Briefing + launch', null], ['Day 1', { stage: 'day', day: 1 }], ['Day 2 (+ Key attack 1)', { stage: 'day', day: 2 }], ['Stop: Mars', { stop: 'mars', next: 3 }],
    ['Day 3', { stage: 'day', day: 3 }], ['Asteroid belt, Rock 19 + Io', { stop: 'belt', next: 4 }], ['Day 4 (+ Key attack 2)', { stage: 'day', day: 4 }],
    ['Arriving at Saturn', { stage: 'arrive' }], ['Sneak through the 2017 ship', { stage: 'wreck' }], ['Escape the rings (Key swarm)', { stage: 'swarm' }], ['BOSS: Meshach', { stage: 'meshach' }]],
  4: [['Opening: the tether snaps', { start: true }], ['Junior: Day 1', { stage: 'jday', day: 1 }], ['Junior: Day 2', { stage: 'jday', day: 2 }], ['Junior: Day 3 (+ Key attack)', { stage: 'jday', day: 3 }],
    ['Junior: Day 4 (window tap)', { stage: 'jday', day: 4 }], ['Junior: Day 5', { stage: 'jday', day: 5 }], ['BOSS: Zombie Callum', { stage: 'jboss' }],
    ['Junior: Key city attack', { stage: 'jkeys' }], ['Junior: Day 6 to Pluto', { stage: 'jpluto' }], ['Junior: Landing on Pluto', { stage: 'jpluto2' }],
    ['Callum: Day 1 (mines)', { stage: 'cday', day: 1, cw: true }], ['Callum: Day 2', { stage: 'cday', day: 2 }], ['Callum: Day 3', { stage: 'cday', day: 3 }],
    ['Callum: Day 4 (Captain vote)', { stage: 'cday', day: 4 }], ['Callum: Day 5', { stage: 'cday', day: 5 }], ['Callum: Day 6 ambush', { stage: 'cattack' }], ['Callum: Day 7 King vote', { stage: 'cfinal' }]]
};
// a sensible save state for wherever you jump in
function testState2(cp) {
  const st = cp ? cp.stage : 'briefing', d = cp && cp.day || 0, late = ['arrive', 'wreck', 'swarm', 'meshach'].includes(st);
  const s = { hull: 100, anger: { thommas: 0, marcus: 0 }, credits: 20 + d * 10, ammo: 30, snacks: 1, brassKey: false, hasBlaster: d >= 2 || late || !!(cp && cp.stop), flags: {}, guns: [], rockets: 0 };
  if (s.hasBlaster) s.guns = ['blaster', 'laser'];
  if (late || d >= 4) s.guns.push('freeze');
  if (late) { s.ammo = 40; s.rockets = 3; }
  return s;
}
function testState3(cp) {
  const st = cp.stage, d = cp.day || 0, junior = st[0] === 'j';
  const s = { side: junior ? 'junior' : 'callum', hull: 100, anger: { thommas: 0, marcus: 0, meshach: 0 }, credits: 20, ammo: 30, snacks: 0, flags: {}, guns: [], rockets: 0,
    sat: { gold: 20, approval: 10, rank: 1, speech: 0, strength: 0, handouts: 0 } };
  if (junior) {
    if (d >= 2 || !d) s.guns = ['blaster', 'shotgun'];
    if (d >= 5 || !d) { s.guns.push('minigun', 'laser'); s.rockets = 3; s.ammo = 40; }
    if (st === 'jkeys') s.flags.path = 'keys';
    if (st === 'jpluto' || st === 'jpluto2') s.flags.path = 'pluto';
  } else {
    const day = st === 'cattack' ? 6 : st === 'cfinal' ? 7 : d;
    Object.assign(s.sat, { gold: 20 + (day - 1) * 18, approval: Math.min(70, 10 + (day - 1) * 11), rank: day >= 7 ? 4 : day >= 5 ? 3 : day >= 2 ? 2 : 1 });
    if (st === 'cfinal') s.flags.attacked = true;
  }
  return s;
}
Object.assign(Game, {
  testing: false, testBak: null,
  openTest() {
    this.mode = 'test'; this.tch = null;
    this.tmenu = makeMenu([
      { label: '2017: The Saturn Incident', fn: () => this.openTestParts(1) }, { label: '2019: The Retrieval Mission', fn: () => this.openTestParts(2) },
      { label: '2021: Callum Resurrection', fn: () => this.openTestParts(4) }, { label: '2023: The Mercury Mission', fn: () => this.openTestParts(5) }, { label: '2027: The Venus Mission', fn: () => this.openTestParts(6) }, { label: 'Back', fn: () => this.openChapters() }]);
  },
  openTestParts(ch) {
    this.tch = ch;
    this.tmenu = makeMenu(TEST_PARTS[ch].map(([label, cp]) => ({ label, fn: () => this.startTest(ch, cp) })).concat([{ label: 'Back', fn: () => this.openTest() }]));
  },
  startTest(ch, cp) {
    if (!this.testing) { this.testBak = { cp: Save.d.cp, cp2: Save.d.cp2, cp3: Save.d.cp3, cp4: Save.d.cp4, cp5: Save.d.cp5, lastCh: Save.d.lastCh }; this.testing = true; }
    this.clearPlay(); this.mode = 'play'; Story.ch = ch;
    if (ch === 6) { const c = Object.assign({ state: testState5(cp) }, cp); Save.d.cp5 = c; Save.d.lastCh = 6; Script.run(gC5Continue, c); }
    else if (ch === 5) { const c = Object.assign({ state: testState4(cp) }, cp); Save.d.cp4 = c; Save.d.lastCh = 5; Script.run(gC4Continue, c); }
    else if (ch === 1) { Save.d.cp = cp; Save.d.lastCh = 1; Script.run(gContinue, cp); }
    else if (ch === 2) {
      const st = testState2(cp);
      if (cp && cp.stop) { C2.restore(st); Story.ch = 2; Save.d.cp2 = { stage: 'day', day: cp.next, state: st }; Script.run(gTest2Stops, cp.stop, cp.next); }
      else { const c = cp ? Object.assign({ state: st }, cp) : null; Save.d.cp2 = c; Save.d.lastCh = 2; Script.run(gC2Continue, c); }
    } else {
      if (cp.start) { Save.d.cp3 = null; Script.run(gC3Start); return; }
      const c = Object.assign({ state: testState3(cp) }, cp); Save.d.cp3 = c; Save.d.lastCh = 4; Script.run(gC3Continue, c);
    }
  },
  drawTest() {
    txt('TEST MODE', 160, 8, '#ff8a80', 14, 'center');
    txt(this.tch ? 'Pick a part to jump into' : 'Pick a chapter', 160, 26, '#9fa8da', 7.5, 'center');
    box(40, 38, 240, 124, 'rgba(8,10,28,0.92)', '#ff8a80');
    menuDrawScroll(this.tmenu, 44, 42, 232, 14, 7.5, 8);
    const m = this.tmenu; this.tscroll = { up: { x: 258, y: 38, w: 22, h: 20 }, dn: { x: 258, y: 142, w: 22, h: 20 } };
    if (m.off > 0) txt('^', 269, 42, '#ffd54f', 9, 'center');
    if (m.off + 8 < m.items.length) txt('v', 269, 148, '#ffd54f', 9, 'center');
    txt("Test runs don't change your saved games.", 160, 166, '#777', 6.5, 'center');
  },
  endTest() { if (!this.testing) return; Object.assign(Save.d, this.testBak); this.testing = false; this.testBak = null; Save.write(); }
});
{
  const _toTitle = Game.toTitle;
  Game.toTitle = function (now) { this.endTest(); return _toTitle.call(this, now); };
  const _upd = Game.update;
  Game.update = function (dt) {
    if (this.mode === 'test' && !this.confirm && !this.showSettings) {
      this.t += dt; Input.pad = false;
      if (Input.pressed('b')) { sfx('back'); if (this.tch) this.openTest(); else this.openChapters(); return; }
      const tp = Input.taps[0];
      if (tp && this.tscroll) { if (inRect(tp, this.tscroll.up)) { Input.eatTap(); this.tmenu.sel = Math.max(0, this.tmenu.sel - 1); sfx('select'); return; } if (inRect(tp, this.tscroll.dn)) { Input.eatTap(); this.tmenu.sel = Math.min(this.tmenu.items.length - 1, this.tmenu.sel + 1); sfx('select'); return; } }
      menuUpdate(this.tmenu); return;
    }
    return _upd.call(this, dt);
  };
}
function menuDrawScroll(m, x, y, w, rh, sz, rows) {
  m.off = clamp(m.off || 0, Math.max(0, m.sel - rows + 1), m.sel); m.off = Math.min(m.off, Math.max(0, m.items.length - rows));
  m.rects = m.items.map(() => ({ x: -999, y: -999, w: 0, h: 0 }));
  for (let i = m.off; i < Math.min(m.items.length, m.off + rows); i++) {
    const it = m.items[i], r = { x, y: y + (i - m.off) * rh, w: w - 22, h: rh - 2 }; m.rects[i] = r; const sel = i === m.sel;
    if (sel) R(ctx, r.x, r.y, r.w, r.h, 'rgba(255,138,128,0.25)');
    txt((sel ? '> ' : '  ') + it.label, x + 4, r.y + (rh - 2 - sz) / 2, sel ? '#ffd54f' : '#fff', sz);
  }
}
