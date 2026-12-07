// ================= MAIN: title, settings, pause, credits, game loop =================
const CREDITS = ['THE 2017 SATURN INCIDENT', '', 'STARRING', 'Callum B. Cheese', 'Ahmed A. Alamin', 'Boyd O. Algo', 'Christopher T.', 'Anthony Was', '', 'AND INTRODUCING', 'The Keys', '',
  'STORY', 'The 2017 Saturn Incident crew', '', 'GAME BUILT WITH', 'Claude', '', 'No keys were harmed in the making of this game.', '...Okay, LOTS of keys were harmed.', '', 'THANKS FOR PLAYING!'];
const ENDINGS = [['good', 'GOOD ENDING', 'Home with the crew', '#69f0ae'], ['alt', 'ALTERNATE ENDING', 'One came home', '#80deea'], ['bad', 'BAD ENDING', 'The keys win', '#ff5252']];
const ENDINGS2 = [['good', 'GOOD ENDING', 'Put it back', '#69f0ae'], ['alt', 'ALTERNATE ENDING', 'Still out there', '#80deea'], ['bad', 'BAD ENDING', 'Mission success?', '#ff5252'], ['secret', 'SECRET ENDING', 'Fresh air', '#ce93d8']];
const CREDITS2 = ['THE 2019 SATURN RETRIEVAL MISSION', '', 'STARRING', 'Callum B. Cheese', 'Thommas M.', 'Marcus K.', '', 'AND', 'Meshach', '(in a suitcase)', '', 'SPECIAL APPEARANCE', 'The Keys', '',
  'STORY', 'The Saturn Incident crew', '', 'GAME BUILT WITH', 'Claude', '', 'No suitcases were harmed in the making of this game.', '', 'THANKS FOR PLAYING!'];
const ENDINGS3 = [['keys', 'THE KEYS ARE GONE', "Marcus' last page", '#69f0ae'], ['pluto', 'PLUTO', 'Left on Pluto', '#80deea'], ['king', "CALLUM'S GOOD END", 'King of Saturn', '#ffd54f'], ['worker', "CALLUM'S BAD END", 'Just a worker', '#ffa726']];
const CREDITS3 = ['CALLUM RESURRECTION', '2021', '', 'STARRING', 'Zombie Callum B. Cheese', 'Junior Tf.', 'Thommas M.', 'Marcus K.', 'Meshach', '', 'AND', 'Lord Keyth', 'The Key citizens of Saturn', '',
  'STORY', 'The Saturn Incident crew', '', 'GAME BUILT WITH', 'Claude', '', 'Marcus read every page.', '', 'THANKS FOR PLAYING!'];
const ENDINGS4 = [['ahmed', 'THE END?', 'Ahmed walks again', '#ce93d8']];
const CREDITS4 = ['THE MERCURY MISSION', '2023', '', 'STARRING', 'Thommas M.', 'Junior Tf.', 'Ollie', 'Blake', '', 'AND', 'The Boss', 'Gary, Nan, Kev, Tina', 'Dave (and his keys)', '', 'SPECIAL APPEARANCE', 'The Key Abomination', 'Ahmed A. Alamin', '',
  'IN MEMORY OF', 'Marcus K.', 'Callum B. Cheese (some of him)', '', 'STORY', 'The Saturn Incident crew', '', 'GAME BUILT WITH', 'Claude', '', 'THANKS FOR PLAYING!'];
const ENDINGS5 = [['regent', 'THE END?', 'All hail the Grand Regent', '#ffd54f']];
const CREDITS5 = ['THE VENUS MISSION', '2027', '', 'STARRING', 'Derek "DJ" Burke', 'Thommas M.', 'Junior Tf.', 'Ollie', 'Blake', '', 'AND', 'The Boss', 'Emperor Keyzar', 'The Royal Key Guard', '',
  'INTRODUCING', 'Grand Regent Ahmed', 'Protector of Keys', '', 'IN MEMORY OF', "Ollie's arm", '', 'STORY', 'The Saturn Incident crew', '', 'GAME BUILT WITH', 'Claude', '', 'THANKS FOR PLAYING!'];
const ENDINGS_ALL = ENDINGS.length + ENDINGS2.length + ENDINGS3.length + ENDINGS4.length + ENDINGS5.length;
const endFound = () => ENDINGS.filter(e => Save.d.endings[e[0]]).length + ENDINGS2.filter(e => (Save.d.endings2 || {})[e[0]]).length + ENDINGS3.filter(e => (Save.d.endings3 || {})[e[0]]).length + ENDINGS4.filter(e => (Save.d.endings4 || {})[e[0]]).length + ENDINGS5.filter(e => (Save.d.endings5 || {})[e[0]]).length;
function* gStart() { C1.reset(); yield fadeOut(0.5); yield* gIntro(); }
function* gContinue(cp) {
  C1.restore(cp && cp.state); yield fadeOut(0.5);
  if (!cp || cp.stage === 'intro') yield* gIntro();
  else if (cp.stage === 'day') yield* gDay(cp.day || 1);
  else if (cp.stage === 'anthony') yield* gAnthonyFight(true);
  else if (cp.stage === 'callum') yield* gCallumFind(true);
  else if (cp.stage === 'boss') yield* gToBoss(true);
}
const Game = {
  mode: 'title', paused: false, pending: null, menu: null, pmenu: null, smenu: null, showSettings: false, settingsFrom: null, confirm: null, credits: { y: 0 }, t: 0,
  clearPlay() { Script.clear(); Combat.stop(); Stealth.stop(); Story.zeroG = false; UI.dlg = null; UI.board = null; Mini.active = false; Story.hud = false; Story.clockOn = false; Story.banner = null; this.paused = false; Input.pad = false; Parts.list = []; },
  toTitle(now) { const f = () => { this.clearPlay(); this.mode = 'title'; this.buildTitle(); Music.play('title'); FX.fadeTo(0, 0.8); Scene.set('black'); }; if (now) f(); else this.pending = f; },
  restart(fn, ...a) { this.pending = () => { this.clearPlay(); this.mode = 'play'; Script.run(fn, ...a); }; },
  openCredits(fromEnd, ch = 1) { this.pending = () => { this.clearPlay(); this.mode = 'credits'; this.credits = { y: H + 6, lines: ch === 5 ? CREDITS5 : ch === 4 ? CREDITS4 : ch === 3 ? CREDITS3 : ch === 2 ? CREDITS2 : CREDITS }; Music.play(fromEnd ? 'victory' : 'title'); FX.fadeTo(0, 0.6); }; },
  buildTitle() {
    const has = !!(Save.d.cp || Save.d.cp2 || Save.d.cp3 || Save.d.cp4 || Save.d.cp5);
    this.menu = makeMenu([
      { label: 'New Game', fn: () => this.openChapters() }, { label: 'Continue', dis: !has, fn: () => this.cont() },
      { label: 'Settings', fn: () => this.openSettings('title') }, { label: 'Endings', fn: () => { this.mode = 'endings'; } },
      { label: 'Credits', fn: () => this.openCredits(false) }]);
    this.menu.sel = has ? 1 : 0;
  },
  openChapters() {
    this.mode = 'chapters';
    this.cmenu = makeMenu([
      { label: '2017: The Saturn Incident', fn: () => this.newGame(1) }, { label: '2019: The Retrieval Mission', fn: () => this.newGame(2) },
      { label: '2021: Callum Resurrection', fn: () => this.newGame(4) }, { label: '2023: The Mercury Mission', fn: () => this.newGame(5) }, { label: '2027: The Venus Mission', fn: () => this.newGame(6) },
      { label: 'Endless Drift (solo)', fn: () => { this.clearPlay(); this.mode = 'play'; Script.run(gDrift); } }, { label: 'Test mode: play any day', fn: () => this.openTest() }, { label: 'Back', fn: () => { this.mode = 'title'; } }]);
  },
  newGame(ch = 1) { const cp = ch === 6 ? Save.d.cp5 : ch === 5 ? Save.d.cp4 : ch === 4 ? Save.d.cp3 : ch === 2 ? Save.d.cp2 : Save.d.cp; if (cp) this.confirm = { text: `Start ${ch === 6 ? '2027' : ch === 5 ? '2023' : ch === 4 ? '2021' : ch === 2 ? '2019' : '2017'} from the beginning? Your saved progress in it will be replaced.`, yes: () => this.startNew(ch), sel: 0 }; else this.startNew(ch); },
  startNew(ch = 1) { this.clearPlay(); this.mode = 'play'; if (ch === 6) { Save.d.cp5 = null; Save.d.lastCh = 6; Save.write(); Story.ch = 6; Script.run(gC5Start); } else if (ch === 5) { Save.d.cp4 = null; Save.d.lastCh = 5; Save.write(); Story.ch = 5; Script.run(gC4Start); } else if (ch === 4) { Save.d.cp3 = null; Save.d.lastCh = 4; Save.write(); Story.ch = 4; Script.run(gC3Start); } else if (ch === 2) { Save.d.cp2 = null; Save.d.lastCh = 2; Save.write(); Story.ch = 2; Script.run(gC2Start); } else { Save.d.cp = null; Save.d.lastCh = 1; Save.write(); Story.ch = 1; Script.run(gStart); } },
  cont() {
    const L = Save.d.lastCh, pickCh = (L === 6 && Save.d.cp5) ? 6 : (L === 5 && Save.d.cp4) ? 5 : (L === 4 && Save.d.cp3) ? 4 : (L === 2 && Save.d.cp2) ? 2 : (L === 1 && Save.d.cp) ? 1 : Save.d.cp ? 1 : Save.d.cp2 ? 2 : Save.d.cp3 ? 4 : Save.d.cp4 ? 5 : 6;
    if (pickCh === 6) { this.cont5(true); return; } if (pickCh === 5) { this.cont4(true); return; } if (pickCh === 4) { this.cont3(true); return; } if (pickCh === 2) { this.cont2(true); return; } const cp = Save.d.cp; this.clearPlay(); this.mode = 'play'; Story.ch = 1; Script.run(gContinue, cp); },
  cont5(now) { const f = () => { this.clearPlay(); this.mode = 'play'; Story.ch = 6; Script.run(gC5Continue, Save.d.cp5); }; if (now) f(); else this.pending = f; },
  cont4(now) { const f = () => { this.clearPlay(); this.mode = 'play'; Story.ch = 5; Script.run(gC4Continue, Save.d.cp4); }; if (now) f(); else this.pending = f; },
  cont3(now) { const f = () => { this.clearPlay(); this.mode = 'play'; Story.ch = 4; Script.run(gC3Continue, Save.d.cp3); }; if (now) f(); else this.pending = f; },
  cont2(now) { const f = () => { this.clearPlay(); this.mode = 'play'; Story.ch = 2; Script.run(gC2Continue, Save.d.cp2); }; if (now) f(); else this.pending = f; },
  openSettings(from) {
    this.settingsFrom = from; this.showSettings = true;
    const items = [
      { label: 'Music', val: () => String(SET().music), adj: d => { SET().music = clamp(SET().music + d, 0, 10); Snd.vol(); Save.write(); } },
      { label: 'Sound FX', val: () => String(SET().sfx), adj: d => { SET().sfx = clamp(SET().sfx + d, 0, 10); Snd.vol(); Save.write(); } },
      { label: 'Text speed', val: () => ['Slow', 'Normal', 'Fast', 'Instant'][SET().text], adj: d => { SET().text = (SET().text + d + 4) % 4; Save.write(); } },
      { label: 'Monster voices', val: () => SET().voices ? 'On' : 'Off', adj: () => { SET().voices = !SET().voices; Save.write(); if (SET().voices) speak('keys keys keys'); } },
      { label: 'Screen shake', val: () => SET().shake ? 'On' : 'Off', adj: () => { SET().shake = !SET().shake; Save.write(); } },
      { label: 'Day length', val: () => SET().dayLen + ' min', adj: d => { const o = [5, 10, 20]; let i = o.indexOf(SET().dayLen); i = ((i < 0 ? 0 : i) + d + 3) % 3; SET().dayLen = o[i]; Save.write(); } }
    ];
    if (from === 'title') items.push({ label: 'Erase save data', fn: () => { this.confirm = { text: 'Erase your saved game and endings? This cannot be undone.', sel: 0, yes: () => { const s = SET(); Save.d = Save.def(); Save.d.settings = s; Save.write(); this.buildTitle(); UI.toast('Save data erased', '#ff8a80'); } }; } });
    items.push({ label: 'Back', fn: () => this.closeSettings() });
    this.smenu = makeMenu(items);
  },
  closeSettings() { this.showSettings = false; if (this.settingsFrom === 'title') this.buildTitle(); },
  pause() {
    if (this.mode !== 'play' || this.paused) return; this.paused = true; sfx('select'); Input.pad = false; Input.vt = {};
    const crew = (Story.ch === 2 || Story.ch === 4 || Story.ch === 1 || Story.ch === 5 || Story.ch === 6) && Scene.bg === 'ship' && !Stealth.active && !Combat.active ? [{ label: 'Crew status', fn: () => { this.paused = false; Script.run(function* () { yield board(null, null, 'CREW STATUS'); }); } }] : [];
    this.pmenu = makeMenu([{ label: 'Resume', fn: () => { this.paused = false; } }, ...crew, { label: 'Settings', fn: () => this.openSettings('pause') },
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
    if (this.mode === 'endings') { if (Input.pressed('a') || Input.pressed('b') || Input.eatTap()) { this.mode = 'title'; sfx('back'); } return; }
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
  drawTitleBG() {
    const g = b; R(g, 0, 0, W, H, '#05060f'); drawStars(g, this.t * 12); drawSaturn(g, 248, 72, 28);
    drawShip(g, ((this.t * 22) % (W + 160)) - 90, 128 + Math.sin(this.t) * 4, this.t);
    for (let i = 0; i < 3; i++) { const x = 150 + ((this.t * (8 + i * 5) + i * 60) % 190); blit(g, SPR.key, W + 150 - x, 112 + i * 18 + Math.sin(this.t * 2 + i) * 4); }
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
    if (bg === 'hq' && p.box) txt('MISSION SUCCESS', 270, 94, '#69f0ae', 6, 'center');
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
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
    const n = this.smenu.items.length, h = n * 15 + 26, y = (H - h) / 2;
    box(40, y, 240, h); txt('SETTINGS', 160, y + 5, '#ffd54f', 9, 'center');
    menuDraw(this.smenu, 46, y + 19, 228, 15, 8);
  },
  drawConfirm() {
    const c = this.confirm; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
    box(50, 52, 220, 76, undefined, '#ffd54f');
    wrapText(c.text, 200, 8).forEach((l, i) => txt(l, 160, 60 + i * 11, '#fff', 8, 'center'));
    c.rn = { x: 78, y: 104, w: 70, h: 17 }; c.ry = { x: 172, y: 104, w: 70, h: 17 };
    box(c.rn.x, c.rn.y, c.rn.w, c.rn.h, c.sel === 0 ? 'rgba(127,147,255,0.4)' : 'rgba(20,20,40,0.9)'); txt('No', c.rn.x + 35, c.rn.y + 4.5, '#fff', 8, 'center');
    box(c.ry.x, c.ry.y, c.ry.w, c.ry.h, c.sel === 1 ? 'rgba(255,82,82,0.5)' : 'rgba(20,20,40,0.9)', '#ff5252'); txt('Yes', c.ry.x + 35, c.ry.y + 4.5, '#fff', 8, 'center');
  },
  draw() {
    if (this.mode === 'play') { if (Scene.bg === 'ship') World.draw(); else { Cut.draw(Scene.bg, Scene.t, Scene.p); Parts.draw(b, 0, 0); } }
    else this.drawTitleBG();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    baseTransform(); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    const sx = FX.shake ? rnd(-FX.shake, FX.shake) : 0, sy = FX.shake ? rnd(-FX.shake, FX.shake) : 0;
    ctx.drawImage(BUF, sx, sy, W, H);
    if (this.mode === 'play') {
      if (Scene.bg === 'ship') { Combat.drawHUD(); Stealth.drawHUD(); drawHUD(); } else this.drawSceneText();
      if (Story.banner) { const B = Story.banner; ctx.globalAlpha = clamp(B.t * 2, 0, 1); box(40, 58, 240, 48, 'rgba(8,10,28,0.9)', '#ffd54f'); txt(B.text, 160, 64, '#ffd54f', 16, 'center'); txt(B.sub, 160, 88, '#fff', 8.5, 'center'); ctx.globalAlpha = 1; }
      if (FX.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${FX.fade})`; ctx.fillRect(0, 0, W, H); }
      if (FX.flash > 0) { ctx.globalAlpha = Math.min(1, FX.flash); ctx.fillStyle = FX.flashC; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      UI.drawCloseup(); UI.draw(); Mini.draw(); UI.drawBoard(); UI.drawToasts(); drawPad();
      if (!Mini.active && !UI.board) { drawPauseBtn(); if (this.testing) txt('TEST', Input.P.x - 4, Input.P.y + 5, '#ff8a80', 6.5, 'right'); }
      if (this.paused) { ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, W, H); box(90, 46, 140, 72); txt('PAUSED', 160, 51, '#ffd54f', 10, 'center'); menuDraw(this.pmenu, 96, 66, 128, 16, 8.5); }
    } else if (this.mode === 'title') {
      txt('THE 2017', 18, 12, '#ff8a80', 10); txt('SATURN', 16, 24, '#ffd54f', 28, 'left', '#7a3b00'); txt('INCIDENT', 16, 52, '#ffd54f', 28, 'left', '#7a3b00');
      txt('+ 2019 RETRIEVAL MISSION', 18, 82, '#80deea', 6.5); txt('+ 2021 CALLUM RESURRECTION', 18, 89, '#c5e1a5', 6.5); txt('+ 2023 THE MERCURY MISSION', 18, 96, '#ce93d8', 6.5); txt('+ 2027 VENUS', 120, 96, '#ffd54f', 6.5);
      box(14, 105, 112, 72, 'rgba(8,10,28,0.75)', '#4a5aa8'); menuDraw(this.menu, 16, 107, 108, 14, 8.5);
      txt(`Endings found: ${endFound()}/${ENDINGS_ALL}`, W - 6, H - 11, '#9fa8da', 7, 'right');
      if (!Snd.ac) txt('Tap anywhere for sound', W - 6, H - 22, '#ffd54f', 7, 'right');
    } else if (this.mode === 'chapters') {
      txt('NEW GAME', 160, 14, '#ffd54f', 16, 'center'); txt('Pick a mission', 160, 36, '#9fa8da', 8, 'center');
      box(50, 44, 220, 122, 'rgba(8,10,28,0.85)', '#4a5aa8'); menuDraw(this.cmenu, 54, 46, 212, 14.5, 8.5);
      txt('Play them in order: 2017, 2019, 2021, 2023, then 2027.', 160, 169, '#9fa8da', 6.5, 'center');
    } else if (this.mode === 'endings') {
      box(12, 6, 296, 168); txt('ENDINGS', 160, 10, '#ffd54f', 10, 'center');
      [['2017', '#ff8a80', ENDINGS, Save.d.endings || {}], ['2019', '#80deea', ENDINGS2, Save.d.endings2 || {}], ['2021', '#c5e1a5', ENDINGS3, Save.d.endings3 || {}], ['2023', '#ce93d8', ENDINGS4, Save.d.endings4 || {}], ['2027', '#ffd54f', ENDINGS5, Save.d.endings5 || {}]].forEach(([yr, col, list, got], c) => {
        const x = 18 + c * 58; txt(yr, x, 24, col, 8);
        list.forEach((e, i) => { const y = 36 + i * 24, g = got[e[0]], a = g ? e[1] : '??????', b = g ? e[2] : 'Not found yet'; txt(a, x, y, g ? e[3] : '#555', fitSize(a, 55, 6.5, 4.5)); txt(b, x, y + 9, g ? '#ddd' : '#555', fitSize(b, 55, 6, 4.5)); });
      });
      const best = (Save.d.drift || [])[0]; txt(`Chess wins vs Boyd: ${Save.d.chessWins || 0}`, 20, 136, '#64b5f6', 7); txt(`Endless Drift best: ${best ? (best.days != null ? best.days : best) : 0} days`, 166, 136, '#ffd54f', 7);
      txt('tap / B to go back', 160, 156, '#777', 7, 'center');
    } else if (this.mode === 'test') { this.drawTest();
    } else if (this.mode === 'credits') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
      (this.credits.lines || CREDITS).forEach((l, i) => { const y = this.credits.y + i * 13; if (y > -12 && y < H) txt(l, 160, y, /^[A-Z !.]+$/.test(l) && l.length > 3 ? '#ffd54f' : '#fff', /^[A-Z !.]+$/.test(l) && l.length > 3 ? 9 : 8, 'center'); });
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
