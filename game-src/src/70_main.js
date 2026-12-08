// ================= MAIN: title, menus, settings, pause, credits, game loop =================
// THE 2017 SATURN INCIDENT - 3D EDITION
const EDITION = { name: '3D EDITION', version: 'v2.0' };
const CREDITS = ['THE 2017 SATURN INCIDENT', '3D EDITION', '', 'STARRING', 'Callum B. Cheese', 'Ahmed A. Alamin', 'Boyd O. Algo', 'Christopher T.', 'Anthony Was', '', 'AND INTRODUCING', 'The Keys', '',
  'BASED ON', 'The original 2017 Saturn Incident video', '', 'STORY', 'The 2017 Saturn Incident crew', '', 'GAME BUILT WITH', 'Claude', '', 'No keys were harmed in the making of this game.', '...Okay, LOTS of keys were harmed.', '', 'THANKS FOR PLAYING!'];
const ENDINGS = [['good', 'GOOD ENDING', 'Home with the crew', '#69f0ae'], ['alt', 'ALTERNATE ENDING', 'One came home', '#80deea'], ['bad', 'BAD ENDING', 'The keys win', '#ff5252']];
const ENDINGS2 = [['good', 'GOOD ENDING', 'Put it back', '#69f0ae'], ['alt', 'ALTERNATE ENDING', 'Still out there', '#80deea'], ['bad', 'BAD ENDING', 'Mission success?', '#ff5252'], ['secret', 'SECRET ENDING', 'Fresh air', '#ce93d8']];
const CREDITS2 = ['THE 2019 SATURN RETRIEVAL MISSION', '3D EDITION', '', 'STARRING', 'Callum B. Cheese', 'Thommas M.', 'Marcus K.', '', 'AND', 'Meshach', '(in the suitcase)', '', 'ALSO STARRING', 'MASA Control', 'Olly Voss', 'The Keys', '',
  'STORY', 'The Saturn Incident crew', '', 'GAME BUILT WITH', 'Claude', '', 'No suitcases were harmed in the making of this game.', '', 'THANKS FOR PLAYING!'];
const ENDINGS_ALL = ENDINGS.length + ENDINGS2.length;
const endFound = () => ENDINGS.filter(e => Save.d.endings[e[0]]).length + ENDINGS2.filter(e => (Save.d.endings2 || {})[e[0]]).length;
const STAGE2 = { briefing: 'MASA HQ', arrive: 'DAY 5 SATURN', wreck: 'THE 2017 SHIP', swarm: 'THE RINGS', meshach: 'MESHACH' };
const STAGE_NAMES = { intro: 'The opening', crash10: 'Day 10: the crash', anthony10: "Anthony's last stand", vents10: 'Day 10: the vents', find10: 'Day 10: the pod bay', gun10: "Day 10: Anthony's gun", reactor10: 'Day 10: the reactor', nest10: 'Day 10: the nest', boss10: 'Day 10: Keys Ahmed' };
function saveLabel() { if ((Save.d.lastCh || 1) === 2 && Save.d.cp2) { const c = Save.d.cp2; return '2019 ' + (c.stage === 'day' ? 'DAY ' + (c.day || 1) : STAGE2[c.stage] || ''); } const cp = Save.d.cp; if (!cp) return ''; if (cp.stage === 'day') return 'DAY ' + (cp.day || 1); return (STAGE_NAMES[cp.stage] || '').replace(/^Day 10: /, 'DAY 10 '); }
// sci-fi panel: dark glass, thin cyan edge, gold corner brackets
function panel2(x, y, w, h, title, accent = '#ffd54f') {
  ctx.fillStyle = 'rgba(5,8,20,0.88)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(128,222,234,0.35)'; ctx.lineWidth = 0.6; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.strokeStyle = accent; ctx.lineWidth = 1; const c = 5;
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx + sx * c, cy + sy * 0.5); ctx.lineTo(cx + sx * 0.5, cy + sy * 0.5); ctx.lineTo(cx + sx * 0.5, cy + sy * c); ctx.stroke(); }
  if (title) { txt(title, x + 8, y + 5, accent, 8.5); R(ctx, x + 8, y + 16, w - 16, 0.6, 'rgba(128,222,234,0.3)'); }
}
const Game = {
  mode: 'title', paused: false, pending: null, menu: null, pmenu: null, smenu: null, showSettings: false, settingsFrom: null, confirm: null, credits: { y: 0 }, t: 0,
  clearPlay() { Script.clear(); Combat.stop(); Story.zeroG = false; UI.dlg = null; UI.board = null; Mini.active = false; Story.hud = false; Story.clockOn = false; Story.banner = null; this.paused = false; Input.pad = false; Parts.list = []; },
  toTitle(now) { const f = () => { this.clearPlay(); this.mode = 'title'; this.buildTitle(); Music.play('title'); FX.fadeTo(0, 0.8); Scene.set('black'); }; if (now) f(); else this.pending = f; },
  restart(fn, ...a) { this.pending = () => { this.clearPlay(); this.mode = 'play'; Story.ch = 1; Script.run(fn, ...a); }; },
  restart2(fn, ...a) { this.pending = () => { this.clearPlay(); this.mode = 'play'; Story.ch = 2; Script.run(fn, ...a); }; },
  cont2(now) { const f = () => { this.clearPlay(); this.mode = 'play'; Story.ch = 2; Script.run(gC2Continue, Save.d.cp2); }; if (now) f(); else this.pending = f; },
  openCredits(fromEnd, ch) { this.pending = () => { this.clearPlay(); this.mode = 'credits'; this.credits = { y: H + 6, lines: ch === 2 ? CREDITS2 : CREDITS }; Music.play(fromEnd ? 'victory' : 'title'); FX.fadeTo(0, 0.6); }; },
  buildTitle() {
    const has = !!(Save.d.cp || Save.d.cp2);
    this.menu = makeMenu([
      { label: 'Continue', sub: saveLabel(), dis: !has, fn: () => this.cont() },
      { label: 'New Game', fn: () => this.newGame() },
      { label: 'Chapter Select', fn: () => this.openTest() },
      { label: 'Settings', fn: () => this.openSettings('title') },
      { label: 'Endings', sub: `${endFound()}/${ENDINGS_ALL}`, fn: () => { this.mode = 'endings'; } },
      { label: 'Credits', fn: () => this.openCredits(false) }]);
    this.menu.sel = has ? 0 : 1;
  },
  newGame() { this.mode = 'chapters'; this.cmenu = makeMenu([{ label: 'Chapter 1: The 2017 Saturn Incident', fn: () => this.newCh(1) }, { label: 'Chapter 2: The 2019 Retrieval Mission', fn: () => this.newCh(2) }, { label: 'Back', fn: () => { this.mode = 'title'; } }]); },
  newCh(ch) { const has = ch === 2 ? Save.d.cp2 : Save.d.cp; this.mode = 'title'; if (has) this.confirm = { text: `Start Chapter ${ch} again? Your saved progress in it will be replaced.`, yes: () => this.startNew(ch), sel: 0 }; else this.startNew(ch); },
  startNew(ch = 1) { this.clearPlay(); this.mode = 'play'; if (ch === 2) { Save.d.cp2 = null; Save.d.lastCh = 2; Save.write(); Story.ch = 2; Script.run(gC2Start); return; } Save.d.cp = null; Save.d.lastCh = 1; Save.write(); Story.ch = 1; Script.run(gStart); },
  cont() { if ((Save.d.lastCh === 2 && Save.d.cp2) || (!Save.d.cp && Save.d.cp2)) { this.cont2(true); return; } this.clearPlay(); this.mode = 'play'; Story.ch = 1; Script.run(gContinue, Save.d.cp); },
  openSettings(from) {
    this.settingsFrom = from; this.showSettings = true;
    const items = [
      { label: 'Music', val: () => String(SET().music), adj: d => { SET().music = clamp(SET().music + d, 0, 10); Snd.vol(); Save.write(); } },
      { label: 'Sound FX', val: () => String(SET().sfx), adj: d => { SET().sfx = clamp(SET().sfx + d, 0, 10); Snd.vol(); Save.write(); } },
      { label: 'Text speed', val: () => ['Slow', 'Normal', 'Fast', 'Instant'][SET().text], adj: d => { SET().text = (SET().text + d + 4) % 4; Save.write(); } },
      { label: 'Day length', val: () => SET().dayLen + ' min', adj: d => { const o = [5, 10, 20]; let i = o.indexOf(SET().dayLen); i = ((i < 0 ? 1 : i) + d + 3) % 3; SET().dayLen = o[i]; Save.write(); } },
      { label: '3D quality', val: () => ['Low', 'Medium', 'High'][SET().q3d != null ? SET().q3d : 1], adj: d => { SET().q3d = ((SET().q3d != null ? SET().q3d : 1) + d + 3) % 3; Save.write(); } },
      { label: 'Look speed', val: () => String(SET().look3d || 5), adj: d => { SET().look3d = clamp((SET().look3d || 5) + d, 1, 10); Save.write(); } },
      { label: 'Field of view', val: () => SET().fov ? 'Wide' : 'Normal', adj: () => { SET().fov = SET().fov ? 0 : 1; Save.write(); } },
      { label: 'Invert look', val: () => SET().invY ? 'On' : 'Off', adj: () => { SET().invY = !SET().invY; Save.write(); } },
      { label: 'Screen shake', val: () => SET().shake ? 'On' : 'Off', adj: () => { SET().shake = !SET().shake; Save.write(); } },
      { label: 'Monster voices', val: () => SET().voices ? 'On' : 'Off', adj: () => { SET().voices = !SET().voices; Save.write(); if (SET().voices) speak('keys keys keys'); } }
    ];
    if (from === 'title') items.push({ label: 'Erase save data', fn: () => { this.confirm = { text: 'Erase your saved game and endings? This cannot be undone.', sel: 0, yes: () => { const s = SET(); Save.d = Save.def(); Save.d.settings = s; Save.write(); this.buildTitle(); UI.toast('Save data erased', '#ff8a80'); } }; } });
    items.push({ label: 'Back', fn: () => this.closeSettings() });
    this.smenu = makeMenu(items);
  },
  closeSettings() { this.showSettings = false; if (this.settingsFrom === 'title') this.buildTitle(); },
  pause() {
    if (this.mode !== 'play' || this.paused) return; this.paused = true; sfx('select'); Input.pad = false; Input.vt = {};
    const crew = Scene.bg === 'ship' && !Combat.active ? [{ label: 'Crew status', fn: () => { this.paused = false; Script.run(function* () { yield board(null, null, 'CREW STATUS'); }); } }] : [];
    this.pmenu = makeMenu([{ label: 'Resume', fn: () => { this.paused = false; } }, ...crew, { label: 'Settings', fn: () => this.openSettings('pause') },
      { label: 'Restart checkpoint', dis: Story.ch === 2 ? !Save.d.cp2 : !Save.d.cp, fn: () => { this.confirm = { text: 'Go back to your last checkpoint?', sel: 0, yes: () => Story.ch === 2 ? this.cont2() : this.restart(gContinue, Save.d.cp) }; } },
      { label: 'Quit to title', fn: () => { this.confirm = { text: 'Quit to the title screen? Continue will start you from your last checkpoint.', sel: 0, yes: () => this.toTitle(true) }; } }]);
  },
  updConfirm() {
    const c = this.confirm;
    if (Input.pressed('left') || Input.pressed('right')) { c.sel ^= 1; sfx('select'); }
    if (Input.pressed('b')) { this.confirm = null; sfx('back'); return; }
    if (Input.pressed('a')) { this.confirm = null; sfx('confirm'); if (c.sel === 1) c.yes(); return; }
    const tp = Input.eatTap();
    if (tp && c.ry && inRect(tp, c.ry)) { this.confirm = null; sfx('confirm'); c.yes(); }
    else if (tp && c.rn && inRect(tp, c.rn)) { this.confirm = null; sfx('back'); }
  },
  update(dt) {
    this.t += dt;
    if (this.confirm) { this.updConfirm(); return; }
    if (this.showSettings) { if (Input.pressed('b')) { this.closeSettings(); sfx('back'); } else menuUpdate(this.smenu); return; }
    if (this.mode === 'title') { Input.pad = false; menuUpdate(this.menu); return; }
    if (this.mode === 'chapters') { Input.pad = false; if (Input.pressed('b')) { this.mode = 'title'; sfx('back'); return; } menuUpdate(this.cmenu); return; }
    if (this.mode === 'endings') { if (Input.pressed('left') || Input.pressed('right')) { this.endPage = (this.endPage || 0) ^ 1; sfx('select'); return; } if (Input.pressed('a') || Input.pressed('b')) { this.mode = 'title'; sfx('back'); return; } const tp = Input.eatTap(); if (tp) { if (tp.y > 140 && tp.x > 200) { this.endPage = (this.endPage || 0) ^ 1; sfx('select'); } else { this.mode = 'title'; sfx('back'); } } return; }
    if (this.mode === 'credits') { const L = this.credits.lines || CREDITS; this.credits.y -= dt * 16; if (Input.pressed('a') || Input.pressed('b') || Input.eatTap() || this.credits.y < -L.length * 13 - 10) this.toTitle(true); return; }
    if (this.mode === 'play') this.updPlay(dt);
  },
  updPlay(dt) {
    if (this.paused) { if (Input.pressed('b') || Input.pressed('pause')) { this.paused = false; sfx('back'); return; } menuUpdate(this.pmenu); return; }
    if (!Mini.active && !UI.board) {
      const i = Input.taps.findIndex(t => inRect(t, Input.P));
      if (i >= 0 || Input.pressed('pause')) { if (i >= 0) Input.taps.splice(i, 1); this.pause(); return; }
    }
    Scene.t += dt;
    const free = Scene.bg === 'ship' && !Script.busy && !Mini.active && !UI.dlg && !UI.board;
    if (free && Input.pressed('b') && !(Combat.active && Combat.cfg.armed)) { this.pause(); return; }
    Input.pad = free;
    UI.update(dt); Mini.update(dt);
    if (Scene.bg === 'ship') { World.update(dt, free); if (free) Combat.update(dt); }
    Story.update(dt, free);
    Parts.update(dt);
    Script.update(dt);
  },
  // the menus sit over a live 3D shot of the MASA-1 heading for Saturn
  drawTitleBG() {
    if (View3D.ready()) { View3D.renderScene('title', this.t, {}); return true; }
    const g = b; R(g, 0, 0, W, H, '#05060f'); drawStars(g, this.t * 12); drawSaturn(g, 248, 72, 28);
    drawShip(g, ((this.t * 22) % (W + 160)) - 90, 128 + Math.sin(this.t) * 4, this.t);
    return false;
  },
  drawSceneText() {
    const p = Scene.p, bg = Scene.bg, t = Scene.t;
    if (bg === 'news') {
      box(6, 6, 34, 13, '#b71c1c', '#ff8a80'); txt('LIVE', 23, 8.5, '#fff', 8, 'center', null);
      txt('MASA NEWS 24', 46, 8.5, '#fff', 8); txt(p.label || (p.glitch ? 'K E Y S' : 'TO SATURN!'), 240, 74, p.glitch ? '#ff5252' : '#ffd54f', 8, 'center');
      txt('MASA 24', 32, 166, '#b71c1c', 8, 'center', null);
      ctx.save(); ctx.beginPath(); ctx.rect(64, 160, W - 64, 20); ctx.clip();
      const tick = p.tick || (p.glitch ? 'KEYS KEYS KEYS KEYS KEYS KEYS KEYS KEYS KEYS KEYS KEYS ' : 'BREAKING: MASA SENDS FIVE ASTRONAUTS TO SATURN   *   LAUNCH TOMORROW AT 08:00   *   CREW: CHEESE, ALGO, T., WAS, ALAMIN   *   ');
      setFont(8); const w = ctx.measureText(tick).width; const x = 70 - ((t * 32) % w);
      txt(tick, x, 166, '#fff', 8); txt(tick, x + w, 166, '#fff', 8); ctx.restore();
    }
    if (bg === 'launch') { txt(p.label || 'MASA-1', 160, 10, '#fff', 8, 'center'); if (p.big) txt(p.big, 160, 60, '#ffd54f', p.big.length > 2 ? 24 : 32, 'center'); }
    if (bg === 'funeral' && p.graves) p.graves.forEach((nm, i) => txt(nm, 28 + i * 58 + 15, 112, '#fff', fitSize(nm, 56, 6.5, 5), 'center'));
    if (bg === 'black' && p.endTitle) {
      txt(p.endTitle, 160, 62, p.endCol || '#fff', 20, 'center'); txt(p.endSub || '', 160, 92, '#ddd', 8.5, 'center');
      if (t > 2 && Math.floor(t * 2) % 2) txt('tap / A to continue', 160, 140, '#777', 7, 'center');
    }
    if (p.caption || p.sub) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, p.caption ? 24 : 50, W, p.sub ? (p.caption ? 44 : 16) : 26); }
    if (p.caption) txt(p.caption, 160, 30, '#ffd54f', fitSize(p.caption, 300, 18, 10), 'center');
    if (p.sub) txt(p.sub, 160, 54, '#ffffff', fitSize(p.sub, 308, 8.5, 6), 'center');
  },
  drawSettings() {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
    const n = this.smenu.items.length, rh = 12.5, h = n * rh + 26, y = Math.max(4, (H - h) / 2);
    panel2(46, y, 228, h, 'SETTINGS'); menuDraw(this.smenu, 52, y + 21, 216, rh, 7.5);
  },
  drawConfirm() {
    const c = this.confirm; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
    panel2(50, 52, 220, 76, null, '#ff8a80');
    wrapText(c.text, 200, 8).forEach((l, i) => txt(l, 160, 62 + i * 11, '#fff', 8, 'center'));
    c.rn = { x: 78, y: 104, w: 70, h: 15 }; c.ry = { x: 172, y: 104, w: 70, h: 15 };
    box(c.rn.x, c.rn.y, c.rn.w, c.rn.h, c.sel === 0 ? 'rgba(128,222,234,0.3)' : 'rgba(20,20,40,0.9)', c.sel === 0 ? '#80deea' : '#455a64'); txt('No', c.rn.x + 35, c.rn.y + 3.5, '#fff', 8, 'center');
    box(c.ry.x, c.ry.y, c.ry.w, c.ry.h, c.sel === 1 ? 'rgba(255,82,82,0.45)' : 'rgba(20,20,40,0.9)', '#ff5252'); txt('Yes', c.ry.x + 35, c.ry.y + 3.5, '#fff', 8, 'center');
  },
  drawLogo(x, y, sc = 1) {
    txt('THE 2017', x + 2, y, '#ff8a80', 8 * sc);
    txt('SATURN', x, y + 9 * sc, '#ffd54f', 25 * sc, 'left', '#6a3000'); txt('INCIDENT', x, y + 31 * sc, '#ffd54f', 25 * sc, 'left', '#6a3000');
    const bw = 62 * sc; box(x + 2, y + 59 * sc, bw, 10 * sc, '#b71c1c', '#ff8a80'); txt(EDITION.name, x + 2 + bw / 2, y + 60.8 * sc, '#fff', 6.5 * sc, 'center', null);
  },
  drawTitle() {
    const g = ctx.createLinearGradient(0, 0, 190, 0); g.addColorStop(0, 'rgba(0,0,0,0.82)'); g.addColorStop(0.75, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 190, H);
    this.drawLogo(14, 10);
    menuDraw(this.menu, 12, 87, 132, 13, 8.5);
    txt(`${EDITION.version}  ${EDITION.name}`, W - 5, H - 9, 'rgba(159,168,218,0.8)', 5.5, 'right', null);
    if (!Snd.ac) txt('Tap anywhere for sound', W - 5, H - 19, '#ffd54f', 6.5, 'right');
    else if (!Input.touch) txt('WASD move  Mouse look  Shift sprint  E use  F light', W - 5, H - 19, 'rgba(200,210,240,0.55)', 5.5, 'right', null);
  },
  drawEndings() {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, W, H);
    const pg = this.endPage || 0, list = pg ? ENDINGS2 : ENDINGS, got0 = pg ? (Save.d.endings2 || {}) : Save.d.endings, rh = pg ? 26 : 34;
    panel2(30, 12, 260, 156, pg ? 'ENDINGS: CHAPTER 2 (2019)' : 'ENDINGS: CHAPTER 1 (2017)');
    list.forEach((e, i) => {
      const got = got0[e[0]], y = 34 + i * rh; box(40, y, 240, rh - 4, got ? 'rgba(20,30,50,0.8)' : 'rgba(15,15,25,0.8)', got ? e[3] : '#37474f');
      txt(got ? e[1] : '? ? ? ? ? ?', 48, y + 4, got ? e[3] : '#555', 8.5); txt(got ? e[2] : 'Not found yet', 48, y + 16, got ? '#ddd' : '#555', 6.5);
      txt(`${i + 1}/${list.length}`, 272, y + 4, '#607d8b', 6.5, 'right');
    });
    if (!pg) txt(`Chess wins vs Boyd: ${Save.d.chessWins || 0}`, 40, 140, '#64b5f6', 7);
    txt('B: back', 40, 156, '#777', 6.5); txt(pg ? '< Chapter 1' : 'Chapter 2 >', 280, 156, '#ffd54f', 6.5, 'right');
  },
  draw() {
    const v3 = this.mode === 'play' && (View3D.on = View3D.active());
    let gl = v3;
    if (v3) View3D.render(); else if (this.mode === 'play') { if (Scene.bg === 'ship') World.draw(); else { Cut.draw(Scene.bg, Scene.t, Scene.p); Parts.draw(b, 0, 0); } }
    else gl = this.drawTitleBG();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    baseTransform(); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    const sx = FX.shake ? rnd(-FX.shake, FX.shake) : 0, sy = FX.shake ? rnd(-FX.shake, FX.shake) : 0;
    if (gl) { ctx.imageSmoothingEnabled = true; ctx.drawImage(GL3.cv, sx, sy, W, H); ctx.imageSmoothingEnabled = false; } else ctx.drawImage(BUF, sx, sy, W, H);
    if (this.mode === 'play') {
      if (Scene.bg === 'ship') { if (v3) View3D.drawHUD(); else { Combat.drawHUD(); drawHUD(); } } else this.drawSceneText();
      if (Story.banner) { const B = Story.banner; ctx.globalAlpha = clamp(B.t * 2, 0, 1); panel2(40, 58, 240, 48); txt(B.text, 160, 64, '#ffd54f', 16, 'center'); txt(B.sub, 160, 88, '#fff', 8.5, 'center'); ctx.globalAlpha = 1; }
      if (FX.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${FX.fade})`; ctx.fillRect(0, 0, W, H); }
      if (FX.flash > 0) { ctx.globalAlpha = Math.min(1, FX.flash); ctx.fillStyle = FX.flashC; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      UI.drawCloseup(); UI.draw(); Mini.draw(); UI.drawBoard(); UI.drawToasts(); drawPad();
      if (!Mini.active && !UI.board) { drawPauseBtn(); if (this.testing) txt('CHAPTER SELECT', Input.P.x + Input.P.w / 2, Input.P.y + Input.P.h + 2, '#80deea', 4.5, 'center'); }
      if (this.paused) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); const n = this.pmenu.items.length, h = n * 14 + 26; panel2(92, (H - h) / 2, 136, h, 'PAUSED'); menuDraw(this.pmenu, 98, (H - h) / 2 + 21, 124, 14, 8); }
    } else if (this.mode === 'title') this.drawTitle();
    else if (this.mode === 'endings') this.drawEndings();
    else if (this.mode === 'chapters') { this.drawTitle(); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H); panel2(40, 46, 240, 82, 'NEW GAME: PICK A CHAPTER'); menuDraw(this.cmenu, 48, 68, 224, 15, 8); }
    else if (this.mode === 'test') this.drawTest();
    else if (this.mode === 'credits') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
      (this.credits.lines || CREDITS).forEach((l, i) => { const y = this.credits.y + i * 13; if (y > -12 && y < H) txt(l, 160, y, /^[A-Z0-9 !.]+$/.test(l) && l.length > 3 ? '#ffd54f' : '#fff', /^[A-Z0-9 !.]+$/.test(l) && l.length > 3 ? 9 : 8, 'center'); });
    }
    if (this.mode !== 'play' && FX.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${FX.fade})`; ctx.fillRect(0, 0, W, H); }
    if (this.showSettings) this.drawSettings();
    if (this.confirm) this.drawConfirm();
    if (this.mode !== 'play') UI.drawToasts();
    ctx.restore();
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (Snd.ac) try { Snd.ac.suspend(); } catch (e) {} if (Game.mode === 'play') Game.pause(); }
  else if (Snd.ac) try { Snd.ac.resume(); } catch (e) {}
});
Game.toTitle(true);
let lastT = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000)); lastT = now;
  try {
    if (Game.pending) { const f = Game.pending; Game.pending = null; f(); }
    Input.update(); Music.update(); FX.update(dt);
    Game.update(dt); Game.draw(); Input.end();
  } catch (e) { console.error(e); Input.end(); }
}
requestAnimationFrame(frame);
window.__game = { Game, Story, Script, World, Combat, Mini, Scene, Save, UI, FX };
