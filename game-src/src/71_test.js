// ================= CHAPTER SELECT: jump straight into any day or part of the story =================
// Runs from here never replace your real save: it's backed up when you start and put back at the title screen.
const TEST_PARTS = {};
Object.assign(Game, {
  testing: false, testBak: null,
  openTest() {
    this.mode = 'test'; this.tch = 0;
    this.tmenu = makeMenu([{ label: 'Chapter 1: The 2017 Saturn Incident', fn: () => this.openTestParts(1) }, { label: 'Chapter 2: The 2019 Retrieval Mission', fn: () => this.openTestParts(2) }, { label: 'Back', fn: () => { this.mode = 'title'; } }]);
  },
  openTestParts(ch) {
    this.tch = ch;
    this.tmenu = makeMenu((TEST_PARTS[ch] || []).map(([label, cp]) => ({ label, fn: () => this.startTest(cp, ch) })).concat([{ label: 'Back', fn: () => this.openTest() }]));
  },
  startTest(cp, ch = 1) {
    if (!this.testing) { this.testBak = { cp: Save.d.cp, cp2: Save.d.cp2, lastCh: Save.d.lastCh }; this.testing = true; }
    this.clearPlay(); this.mode = 'play'; Story.ch = ch;
    if (ch === 2) { const c = Object.assign({ state: testState2(cp) }, cp); Save.d.cp2 = c; Save.d.lastCh = 2; Script.run(gC2Continue, c); return; }
    Save.d.cp = cp; Save.d.lastCh = 1; Script.run(gContinue, cp);
  },
  drawTest() {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
    panel2(34, 8, 252, 164, this.tch ? `CHAPTER SELECT: ${this.tch === 2 ? '2019' : '2017'}` : 'CHAPTER SELECT');
    txt(this.tch ? 'Jump into any day or part of the story' : 'Pick a chapter', 278, 7.5, '#80deea', 5.5, 'right', null);
    menuDrawScroll(this.tmenu, 40, 29, 240, 12, 7.5, 10);
    const m = this.tmenu; this.tscroll = { up: { x: 258, y: 26, w: 26, h: 20 }, dn: { x: 258, y: 140, w: 26, h: 20 } };
    if (m.off > 0) txt('^', 271, 30, '#ffd54f', 9, 'center');
    if (m.off + 10 < m.items.length) txt('v', 271, 142, '#ffd54f', 9, 'center');
    txt("Playing from here won't change your saved game.", 160, 160, '#607d8b', 6, 'center');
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
      if (Input.pressed('b')) { sfx('back'); if (this.tch) this.openTest(); else this.mode = 'title'; return; }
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
    const it = m.items[i], r = { x, y: y + (i - m.off) * rh, w: w - 26, h: rh - 1.5 }; m.rects[i] = r; menuRow(it, r, i === m.sel, sz);
  }
}
