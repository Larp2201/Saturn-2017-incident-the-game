// ================= STORY: 2021 - Callum Resurrection =================
Object.assign(SPK, { junior: ['Junior Tf.', 'junior'], zcallum: ['Zombie Callum', 'zcallum'], keyth: ['Lord Keyth', 'key'], citizen: ['Key citizen', 'key'] });
Object.assign(NAME_COL, { junior: '#b39ddb', zcallum: '#c5e1a5', keyth: '#ffd54f', citizen: '#ffe082' });
Object.assign(NAME2, { junior: 'Junior', zcallum: 'Callum' });
Object.assign(STATUS_COL, { dead: '#ff6b6b', undead: '#c5e1a5', escaped: '#80deea', plotting: '#c5e1a5', 'left on pluto': '#ffffff', worker: '#ffa726', king: '#ffd54f' });
const RANKS = ['Zombie', 'Mine Worker', 'Foreman', 'Captain', 'Governor', 'KING OF SATURN'];
const C3 = {
  side: 'junior', hull: 100, anger: {}, credits: 20, ammo: 30, snacks: 0, flags: {}, apol: {}, status: {}, guns: [], rockets: 0, sat: {},
  reset(side) {
    Object.assign(this, { side: side || 'junior', hull: 100, anger: { thommas: 0, marcus: 0, meshach: 0 }, credits: 20, ammo: 30, snacks: 0, flags: {}, apol: {}, guns: [], rockets: 0,
      sat: { gold: 20, approval: 10, rank: 1, speech: 0, strength: 0, handouts: 0 } });
    this.resetStatus();
  },
  resetStatus() { this.status = this.side === 'callum' ? { zcallum: 'plotting', thommas: 'alive', marcus: 'alive', meshach: 'alive', junior: 'alive' } : { thommas: 'alive', marcus: 'alive', meshach: 'alive', junior: 'alive' }; },
  snapshot() { const { side, hull, anger, credits, ammo, snacks, flags, guns, rockets, sat } = this; return JSON.parse(JSON.stringify({ side, hull, anger, credits, ammo, snacks, flags, guns, rockets, sat })); },
  restore(s) { this.reset(s && s.side); if (s) Object.assign(this, JSON.parse(JSON.stringify(s))); this.resetStatus(); },
  planetSize() { return Story.day === 4 ? 26 : 2 + Story.day * 1.5; },
  damage(n, why) { if (n <= 0) return; this.hull = Math.max(0, this.hull - n); UI.toast(`Hull -${n}%` + (why ? ` (${why})` : ''), '#ff8a80'); },
  credit(n) { this.credits += n; UI.toast(`+${n} credits`, '#ffd54f'); },
  rival() { return 35 + Story.day * 6; },
  share() { const a = this.sat.approval, k = this.rival(); return Math.round(a / Math.max(1, a + k) * 100); },
  gold(n) { this.sat.gold = Math.max(0, this.sat.gold + n); UI.toast(`${n > 0 ? '+' : ''}${n} gold`, '#ffd54f'); },
  approve(n) { this.sat.approval = clamp(this.sat.approval + n, 0, 100); UI.toast(`Approval ${n > 0 ? '+' : ''}${n}%  (polls: you ${this.share()}%)`, n > 0 ? '#a5ff8a' : '#ff8a80'); },
  hudText() { return this.side === 'callum' ? `   GOLD ${this.sat.gold}   POLLS ${this.share()}%` : `   HULL ${this.hull}%   AMMO ${Math.floor(this.ammo)}`; }
};
function addAnger3(id, n) {
  if (C3.anger[id] == null || !n) return;
  C3.anger[id] = clamp(C3.anger[id] + n, 0, 100);
  UI.toast(`${NAME2[id]} anger ${n > 0 ? '+' : ''}${n}  (${C3.anger[id]}/100)`, n > 0 ? '#ff8a80' : '#a5ff8a');
}
function unlock3(id) { Save.d.endings3 = Save.d.endings3 || {}; Save.d.endings3[id] = true; Save.d.cp3 = null; Save.write(); }
const me3 = () => C3.side === 'callum' ? 'zcallum' : 'junior';

// ---------------- the status screen for 2021 ----------------
{
  const _db = UI.drawBoard;
  UI.drawBoard = function () {
    if (Story.ch !== 4) return _db.call(this);
    const B = this.board; if (!B) return;
    R(ctx, 0, 0, W, H, '#000');
    const rows = C3.side === 'callum' && !C3.flags.attacked ? ['zcallum'] : ['thommas', 'marcus', 'meshach', 'junior'].concat(C3.side === 'callum' ? ['zcallum'] : []);
    const rh = rows.length > 4 ? 30 : 38;
    rows.forEach((id, i) => {
      const y = 4 + i * rh, s = C3.status[id] || 'alive';
      ctx.drawImage(SPR[id].portrait, 8, y + 2, 36, 27);
      const tint = s === 'dead' ? 'rgba(255,0,0,0.5)' : s === 'unarmed' ? 'rgba(255,140,0,0.5)' : null;
      if (tint) { ctx.fillStyle = tint; ctx.fillRect(8, y + 2, 36, 27); }
      const flash = B.hl === id && B.t < 1.2 && Math.floor(B.t * 8) % 2;
      if (!flash) txt('Status: ' + s, 52, y + 3, STATUS_COL[s] || '#fff', rows.length > 4 ? 10 : 11, 'left', '#000');
      txt(SPK[id][0], W - 8, y + 5, '#fff', 7, 'right');
      if (C3.anger[id] != null && C3.side === 'junior') { const a = C3.anger[id], col = a > 60 ? '#ff5252' : a > 30 ? '#ffd54f' : '#69f0ae'; txt('Anger', W - 96, y + 18, '#9fa8da', 6.5); R(ctx, W - 70, y + 19, 62, 5, '#333'); R(ctx, W - 70, y + 19, 62 * a / 100, 5, col); }
      if (B.caption && B.hl === id) txt(B.caption, 60, y + 19, '#fff', 8);
    });
    if (C3.side === 'callum') {
      const S = C3.sat, y0 = rows.length > 1 ? 4 + rows.length * rh : 50;
      if (rows.length === 1) {
        txt(`Rank: ${RANKS[S.rank]}`, 52, 52, '#ffd54f', 9); txt(`Gold: ${S.gold}`, 52, 68, '#ffe082', 8);
        txt(`Approval: ${S.approval}%`, 52, 82, '#a5ff8a', 8);
        txt('POLLS', 52, 100, '#9fa8da', 7); const sh = C3.share(); R(ctx, 52, 110, 200, 8, '#7e57c2'); R(ctx, 52, 110, 200 * sh / 100, 8, '#c5e1a5'); R(ctx, 151, 108, 1, 12, '#fff');
        txt(`You ${sh}%`, 52, 121, '#c5e1a5', 7); txt(`Lord Keyth ${100 - sh}%`, 252, 121, '#ce93d8', 7, 'right');
      }
      txt('2021 callum resurrection', W - 8, H - 11, '#fff', 7, 'right');
    } else {
      const hc = C3.hull > 60 ? '#fff' : C3.hull > 30 ? '#ffa726' : '#ff5252';
      txt(`MASA Three: hull ${C3.hull}%`, 8, H - 20, hc, 7);
      txt('2021 callum resurrection', W - 8, H - 11, '#fff', 7, 'right');
    }
    if (B.title) txt(B.title, 8, H - 11, '#ffd54f', 7);
    if (B.t > 0.8 && Math.floor(B.t * 2) % 2) txt('tap / A', W / 2, H - 11, '#777', 6.5, 'center');
  };
}

// ---------------- the opening (both sides) ----------------
function* gC3Start() {
  Story.ch = 4; C3.reset('junior'); yield fadeOut(0.5);
  Scene.set('tether', {}); Music.play('sad'); yield fadeIn(1);
  yield banner('2019', 'Outside the MASA Two', 2.2);
  yield say('none', 'At the end of the 2019 mission, Callum was left tethered to the outside of the MASA Two.');
  yield say('zcallum', '(muffled) Thommas... let me in... Thommas!');
  sfx('door'); Scene.p.snap = true; Scene.p.snapT = Scene.t; FX.doShake(3);
  yield say('none', 'Then the tether snapped.');
  yield wait(2.5);
  yield say('none', 'Callum B. Cheese drifted away into the dark. His air ran out somewhere between Saturn and the stars.');
  yield fadeOut(1.2); Scene.set('black'); FX.fadeTo(0, 0.5); Music.stop();
  yield say('none', 'Two years later.');
  Scene.set('keysfind', {}); Music.play('undead'); yield fadeIn(1.2);
  sfx('keys'); yield say('keys', '*click... click... click...*');
  Scene.p.close = true;
  yield say('keys', 'CALLUM B. CHEESE. WE FOUND YOU.');
  yield say('keys', 'DO YOU WANT TO COME BACK?');
  const c = yield ask('zcallum', '...', ['Yes', 'Yes']);
  yield say('keys', c === 0 ? 'GOOD.' : 'ALSO GOOD.');
  Scene.p.wake = true; Scene.p.gold = true; FX.doFlash('#ffd54f', 1); sfx('explode'); FX.doShake(6);
  yield wait(1.2);
  yield say('zcallum', '...I remember everything. The airlock. The tether. Thommas.');
  yield say('zcallum', 'They left me out there.');
  yield fadeOut(1);
  Scene.set('c3title', { caption: 'CALLUM RESURRECTION', sub: '2021' }); Music.play('zboss'); yield fadeIn(0.8); yield wait(2.6); yield fadeOut(0.8);
  yield* gC3Choose();
}
function* gC3Choose() {
  Story.ch = 4; Story.checkpoint('choose');
  Scene.set('choose', { sel: -1 }); Music.play('undead'); yield fadeIn(0.6);
  const c = yield ask('none', 'Who do you want to play as?', ['Zombie Callum (the villain)', 'Junior Tf. (the new astronaut)']);
  Scene.p.sel = c; sfx('confirm'); yield wait(0.8); yield fadeOut(0.6);
  const keep = C3.flags; C3.reset(c === 0 ? 'callum' : 'junior'); C3.flags = keep;
  if (c === 0) yield* gCRWake(); else yield* gJBriefing();
}

// ======================================================================
// JUNIOR'S SIDE
// ======================================================================
const DLG3 = {
  thommas: ["Welcome aboard, Junior. Rule one: don't touch anything that looks like a key.", "Meshach's been talking to his suitcase again. That's not normal.", "We'll be past Saturn by tomorrow. Nothing's going to happen. Probably.", "That was Callum at the window. We left him out there. This is on me.", "Meshach is driving me MAD. And all that whispering... something's off with him."],
  marcus: ["I've read the Pluto manual three times. Chapter one is called 'Do Not Stop At Saturn'.", "The radio keeps clicking. I hate it when it clicks.", "Saturn's out the window. I'm not looking at it.", "He was tapping on the glass with a KEY, Junior.", "Just get us to Pluto. Please."],
  meshach: ["I get a real seat this time. A REAL one.", "What? I'm not whispering. I'm... humming.", "Don't look in my suitcase. It's personal. It's snacks.", "Why does Thommas keep looking at me like that?", "Thommas keeps staring at me. Why is he staring at me?"]
};
const REACT3 = {
  thommas: { punch: ["OI! Watch it, kid!", "Do that again and you're walking to Pluto.", "That's it. I'm keeping score."], insult: ["Bold, for a rookie.", "Wow. Okay, Junior."], sorry: ["Yeah, alright. We're good."], snack: ["Crisps! You're alright, Junior."], angry: ["Not now, kid."] },
  marcus: { punch: ["WHY?!", "I'm writing this in my report.", "Page 40. No punching."], insult: ["Rude.", "Noted."], sorry: ["Apology logged."], snack: ["...Fine. These are good."], angry: ["Go away, Junior."] },
  meshach: { punch: ["Mate. I spent nine days in a suitcase. You think THAT hurts?", "Careful, rookie.", "Right. Now I'm annoyed."], insult: ["Says the new guy.", "Whatever, Junior."], sorry: ["Yeah, yeah."], snack: ["SNACKS! Finally someone gets it."], angry: ["Leave me alone."] }
};
function* gC3Talk(id) {
  const n = World.npcs[id], p = World.player; if (!n) return;
  const old = n.dir; faceTo(n, p); faceTo(p, n);
  const task = Story.tasks.find(t => !t.done && t.spot === 'npc:' + id && Story.avail(t));
  if (task) { yield* task.run(); Story.taskDone(task); C3.credit(5); n.dir = old; return; }
  const opts = ['Talk', 'Punch', 'Insult', 'Apologise']; if (C3.snacks > 0) opts.push(`Give snacks (${C3.snacks})`); opts.push('Leave');
  const c = yield ask('junior', `${NAME2[id]}  (anger ${C3.anger[id]}/100)`, opts), o = opts[c] || 'Leave', R3 = REACT3[id];
  if (o === 'Talk') { if (C3.anger[id] > 60) yield say(id, pick(R3.angry)); else { const L = DLG3[id]; yield say(id, L[Math.min(L.length - 1, Story.day - 1 + (Story.talkIdx[id] || 0) % 2)]); Story.talkIdx[id] = (Story.talkIdx[id] || 0) + 1; } }
  else if (o === 'Punch') { sfx('hurt'); FX.doShake(4); Parts.add(n.x, n.y - 10, 8, ['#fff', '#ffd54f'], 50, 0.3); const dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy) || 1; for (let i = 0; i < 4; i++) moveActor(n, dx / d * 3, dy / d * 3); yield wait(0.2); yield say(id, R3.punch[Math.min(2, Math.floor(C3.anger[id] / 35))]); addAnger3(id, 20); }
  else if (o === 'Insult') { yield say('junior', pick(INSULTS)); yield say(id, pick(R3.insult)); addAnger3(id, 10); }
  else if (o === 'Apologise') { if (C3.apol[id] === Story.day) yield say(id, "You already said sorry today."); else { C3.apol[id] = Story.day; yield say('junior', 'Sorry.'); yield say(id, pick(R3.sorry)); addAnger3(id, -10); } }
  else if (o.startsWith('Give snacks')) { C3.snacks--; yield say(id, R3.snack[0]); addAnger3(id, -15); }
  n.dir = old;
}
const FLAVOR3 = Object.assign({}, FLAVOR2, {
  bed_thommas: "Thommas's bunk. He's pinned up a photo of Meshach with a big question mark on it.", bed_marcus: "Marcus's bunk. The Pluto manual. Chapter 1: Do Not Stop At Saturn.",
  bunk: null, kitchen: 'The kitchen. Someone has written NO KEYS ALLOWED in ketchup.', helm: 'Flight controls. The sticker says "MINE". Thommas moved ships and took the sticker.',
  nav: 'Course: PLUTO. Via: SATURN. Marcus has underlined SATURN three times.', crate_a: 'Cargo crates. One of them is labelled MESHACH: DO NOT OPEN.'
});
function* gC3Spot(id) {
  const S = Story, task = S.tasks.find(t => !t.done && t.spot === id && S.avail(t));
  if (task) { yield* gC3DoTask(task); return; }
  if (C3.side === 'callum') { yield* gCRSpot(id); return; }
  if (id === 'bunk') { yield* gBunk(); return; }
  if (id === 'status') { yield board(null, null, 'CREW STATUS'); return; }
  if (id === 'ammo_crate') { if (C3.flags.crateDay === S.day) { yield say('junior', 'Empty until tomorrow.'); return; } C3.flags.crateDay = S.day; C3.ammo += 8; sfx('pickup'); UI.toast('+8 ammo', '#ffd54f'); return; }
  if (id === 'shower') { yield say('junior', 'A quick space shower. Mostly mist.'); return; }
  const f = FLAVOR3[id]; if (f) yield* inspect(id, 'junior', f);
}
function* gC3DoTask(task) {
  if (task.kind === 'story' || task.kind === 'talk') { yield* task.run(); Story.taskDone(task); if (C3.side === 'callum') { C3.gold(task.gold || 10); C3.approve(3); } else C3.credit(5); return; }
  const res = yield mini(task.kind, Object.assign({ title: task.text, day: Story.day }, task.opt || {}));
  if (res === 'win') { Story.taskDone(task); if (C3.side === 'callum') { C3.gold(task.gold || 10); C3.approve(task.appr || 3); } else C3.credit(5); if (task.post) yield* task.post(); }
}
function* gC3Interact(n) {
  if (n.kind === 'npc' || n.kind === 'body') {
    const a = World.npcs[n.id];
    if (a && a.prop) { yield* (C3PROPS[a.prop] || C2PROPS[a.prop] || function* () {})(a); return; }
    if (C3.side === 'callum') { yield say(n.id, '...'); return; }
    yield* gC3Talk(n.id); return;
  }
  yield* gC3Spot(n.id);
}
const C3PROPS = {
  mesh_case: function* () {
    yield say('junior', "Meshach's suitcase. It's... humming?");
    const c = yield ask('junior', 'Open it?', ['Open it', 'Leave it']);
    if (c === 0) { yield say('meshach', "OI! That's PRIVATE, rookie!"); addAnger3('meshach', 10); C3.flags.peeked = true; }
  },
  citizen: function* (a) { yield* gCitizen(a); },
  keyth: function* () { yield* gKeythTalk(); }
};
function* gJGetGuns() {
  const p = World.player; p.gun = true; Arms.rockets = 0; Arms.set(['blaster', 'shotgun']); sfx('pickup');
  UI.toast('Got a blaster and a shotgun!', '#ffd54f');
  yield say('junior', 'A blaster and a shotgun. My first space guns! They share the same ammo.');
}
function* gJHeavy() {
  yield say('junior', 'The heavy weapons crate. Unlocked!'); Arms.give('minigun'); Arms.give('rocket', 3); Arms.give('laser');
}
function* gJCook() { yield say('junior', 'Dinner is served! Space cheese toasties, Callum-style.'); yield say('marcus', "...Please don't say his name."); addAnger3('thommas', -15); addAnger3('marcus', -15); addAnger3('meshach', -15); }
const J3DAYS = {
  1: { music: 'ship2', sub: 'Next stop: Pluto', npcs: { thommas: [34, 12, 'up'], marcus: [4, 10, 'down'], meshach: [20, 4, 'down'] }, case: [3, 15],
    tasks: [{ id: 'a', spot: 'weapons', text: 'Get your guns (Weapons Locker)', kind: 'story', run: gJGetGuns },
      { id: 'b', spot: 'nav', text: 'Enter the Pluto course code (Bridge)', kind: 'keypad', opt: { len: 5 } },
      { id: 'c', spot: 'kitchen', text: 'Cook dinner for the crew (Kitchen)', kind: 'catch', post: gJCook },
      { id: 'd', spot: 'comms', text: "Tune in MASA's signal (Bridge)", kind: 'align' }],
    intro: function* () { yield say('ship', 'Welcome aboard the MASA Three, Astronaut Tf. Tip: open the crew status screen from the pause menu.'); } },
  2: { music: 'ship2', sub: 'The suitcase', npcs: { thommas: [13, 4, 'down'], marcus: [12, 16, 'up'], meshach: [3, 14, 'down'] }, case: [2, 16],
    tasks: [{ id: 'a', spot: 'o2_scrub', text: 'Reroute the oxygen pipes (Systems Room)', kind: 'pipes' },
      { id: 'b', spot: 'crate_a', text: 'Sort the cargo (Cargo Hold)', kind: 'sort' },
      { id: 'c', spot: 'fuel_pump', text: 'Pump fuel into the tanks (Systems Room)', kind: 'pump', opt: { col: '#8bc34a' } }],
    events: [{ at: 0.35, fn: function* () { yield say('none', 'From the cargo hold, you hear Meshach whispering.'); yield say('meshach', '(whispering) Yes... yes... nearly there... nobody suspects a thing...'); yield say('junior', '...Meshach?'); yield say('meshach', "Oh! Junior. I was just... talking to my snacks."); } }] },
  3: { music: 'tense', sub: 'The clicking', npcs: { thommas: [35, 15, 'left'], marcus: [5, 8, 'up'], meshach: [24, 16, 'up'] }, case: [4, 18],
    tasks: [{ id: 'a', spot: 'engine_wires', text: 'Weld the engine casing (Engine Room)', kind: 'trace' },
      { id: 'b', spot: 'nav', text: 'Match the star charts (Bridge)', kind: 'match' },
      { id: 'c', spot: 'heat_vent', text: 'Keep the reactor steady (Engine Room)', kind: 'balance' }],
    events: [{ at: 0.5, fn: function* () { yield say('marcus', '(radio) Junior... the radio is clicking. Click. Click. Click.'); yield say('thommas', "(radio) It's probably f-"); yield say('marcus', "(radio) DON'T say it."); } }] },
  4: { music: 'tense', sub: 'Passing Saturn', npcs: { thommas: [13, 4, 'down'], marcus: [37, 15, 'left'], meshach: [6, 16, 'left'] }, case: [2, 16],
    tasks: [{ id: 'a', spot: 'o2_scrub', text: 'Find the clogged filters (Systems Room)', kind: 'scan' },
      { id: 'b', spot: 'weapons', text: 'Crack the heavy weapons crate (Weapons Locker)', kind: 'dial', post: gJHeavy },
      { id: 'c', spot: 'airwin', text: 'Count the Keys outside (Airlock window)', kind: 'count' }],
    intro: function* () { yield say('marcus', "There it is. Saturn. Don't look at it. Don't anybody look at it."); } },
  5: { music: 'danger', sub: 'Callum', npcs: { thommas: [34, 12, 'up'], marcus: [12, 16, 'up'], meshach: [20, 4, 'down'] }, case: [3, 15],
    tasks: [{ id: 'p1', spot: 'breakers', text: 'Stamp out the sparking breakers (Systems Room)', kind: 'whack', opt: { what: 'spark' }, problem: true },
      { id: 'p2', spot: 'engine_wires', text: 'Rewire the cracked circuit (Engine Room)', kind: 'wires', problem: true }],
    intro: function* () { sfx('alarm'); yield say('ship', 'WARNING. HULL DAMAGE. SOMETHING IS CLIMBING ON THE OUTSIDE OF THE SHIP.'); yield say('thommas', "Fix what you can, Junior. And keep your gun close."); },
    events: [{ at: 0.4, fn: function* () { C3.flags.callumNow = true; } }] }
};
function setupC3Ship(day, px = 10, py = 3) {
  const S = Story; S.day = day; S.clock = 480; S.dayDone = false; S.tasks = []; S.events = []; S.roomTrig = {}; S.talkIdx = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = null; S.mode = null; S.zeroG = false; S.speaker = 'junior';
  useMap('masa3'); Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.damaged = false; Ship.blocked.clear(); Ship.dirty = true;
  const br = FURN.find(q => q.id === 'hull_cargo'); if (br) br.on = false;
  Combat.stop(); Stealth.stop(); Parts.list = []; World.reset();
  World.player = makeActor('player', 'junior', px, py, 'down');
  if (C3.guns && C3.guns.length) { World.player.gun = true; Arms.rockets = C3.rockets || 0; Arms.set(C3.guns); }
  C3.resetStatus();
  const D = J3DAYS[Math.min(5, Math.max(1, day))];
  for (const id in D.npcs) if (!(C3.flags.leftMeshach && id === 'meshach') && !(C3.flags.marcusGone && id === 'marcus')) World.npcs[id] = makeActor(id, id, ...D.npcs[id]);
  prop('mesh_case', 'mesh_case', ...D.case, SPR.suitcase.portrait, "Meshach's suitcase");
  World.snapCam();
}
function* gJTravel(n, extra = {}) {
  Scene.set('space3', Object.assign({ day: n, caption: `DAY ${n}`, sub: n === 4 ? 'Passing Saturn' : n >= 6 ? (C3.flags.path === 'keys' ? 'Turning back to Saturn' : 'Pluto ahead') : `${7 - n} days to Pluto`, planet: n === 4 || n === 5 ? 'saturn' : n >= 6 ? (C3.flags.path === 'keys' ? 'saturn' : 'pluto') : null }, extra));
  Music.play(n >= 3 ? 'tense' : 'ship2'); yield fadeIn(0.8); yield wait(2.2); yield fadeOut(0.6);
}
function* gJBriefing() {
  Story.ch = 4; C3.side = 'junior'; Story.checkpoint('jbrief');
  Scene.set('hq3', {}); Music.play('tense'); yield fadeIn(1);
  yield banner('MASA HQ', '2021. The first crewed mission to Pluto.', 2.4);
  yield* T2('masa', 'Seven days to Pluto. Your route goes right past Saturn.');
  yield* T2('marcus', 'Past Saturn. Of course it does.');
  yield* T2('thommas', "Relax. Callum's not out there any more.");
  yield* T2('marcus', "That's exactly what worries me.");
  yield* T2('meshach', 'Do I get a seat this time?');
  yield* T2('masa', 'You get a seat.');
  yield* T2('meshach', '...A real one?');
  yield* T2('junior', 'Junior Tf., reporting for duty! My first mission!');
  yield* T2('thommas', "Welcome to the crew, kid. Rule one: don't touch anything that looks like a key.");
  yield fadeOut(1);
  Music.stop(); Scene.set('launch', { h: 0, ry: 0, label: 'MASA THREE' }); yield fadeIn(0.8);
  yield say('masa', 'MASA Three, you are GO for launch.');
  for (const n of ['3', '2', '1']) { Scene.p.big = n; Snd.tone(440, 0.2, 'square', 0.15); yield wait(0.7); }
  Scene.p.big = 'LIFTOFF!'; Scene.p.fire = true; Scene.p.shake = true; sfx('rumble'); FX.doShake(4);
  yield wait(1); Scene.p.big = null; Music.play('title'); yield tween(Scene.p, { h: 520, ry: -40 }, 3.2); yield fadeOut(0.8);
  yield* gJDay(1);
}
function* gJDay(n) {
  if (n === 6) { yield* (C3.flags.path === 'keys' ? gJKeys() : gJPlutoDay()); return; }
  Story.checkpoint('jday', { day: n });
  yield* gJTravel(n);
  const D = J3DAYS[n];
  setupC3Ship(n); Scene.set('ship'); Story.hud = true; Story.mode = 'day'; Story.clockOn = true; Music.play(D.music);
  for (const t of D.tasks) Story.tasks.push(Object.assign({ done: false }, t));
  Story.events = (D.events || []).map(e => Object.assign({ fired: false }, e));
  yield fadeIn(0.6); yield banner(`DAY ${n}`, D.sub, 2.2);
  if (D.intro) yield* D.intro();
  yield freeRoam(() => Story.dayDone || C3.flags.callumNow || C3.hull <= 0);
  Story.clockOn = false; Story.mode = null; Story.hud = false;
  if (C3.hull <= 0) { yield* gJHullFail(); return; }
  if (n === 5) { yield* gJBoss(false); return; }
  for (const t of Story.tasks) if (t.problem && !t.done) C3.damage(8, 'unfixed');
  yield fadeOut(1);
  if (n === 3) { if (!(yield* gJKeyFight(1))) return; }
  if (n === 4) yield* gJTap();
  FX.fadeTo(0, 0.01); Scene.set('black'); C3.status.junior = 'sleeping';
  yield board(null, null, `DAY ${n} COMPLETE`); C3.status.junior = 'alive'; FX.fadeTo(1, 0.01);
  yield* gJDay(n + 1);
}
function* gJHullFail() {
  Music.play('bad'); yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.4); sfx('explode');
  yield say('none', 'The MASA Three breaks apart. Keep the hull patched!');
  const c = yield ask('none', 'Try again?', ['Retry from the last checkpoint', 'Back to title']);
  if (c === 0) Game.cont3(); else Game.toTitle();
}
const J_VENTS = [[3, 7], [4, 14], [12, 10], [26, 11], [11, 16], [19, 4], [22, 17], [33, 16]];
function* gJKeyFight(num) {
  for (;;) {
    setupC3Ship(Story.day, 20, 10); delete World.npcs.thommas; delete World.npcs.meshach; delete World.npcs.marcus;
    World.npcs.thommas = makeActor('thommas', 'thommas', 37, 12, 'left'); World.npcs.marcus = makeActor('marcus', 'marcus', 37, 16, 'left'); World.npcs.meshach = makeActor('meshach', 'meshach', 36, 18, 'left');
    if (!Arms.owned.length || !World.player.gun) { World.player.gun = true; Arms.set(['blaster', 'shotgun']); }
    if (C3.ammo < 20) C3.ammo = 20;
    Scene.set('ship'); Ship.red = true; Story.hud = true; Story.clockLabel = `DAY ${Story.day}  NIGHT`; Story.obj = 'Fight off the Keys!';
    Music.play('danger'); FX.fadeTo(0, 0.5); yield wait(0.5);
    yield banner('KEY ATTACK', 'They found the MASA Three', 2);
    yield say('thommas', 'KEYS! In the vents! Junior, you\'ve got the guns!');
    UI.toast(Input.touch ? 'Hold FIRE to shoot, tap GUN to switch guns' : 'Hold A to shoot, C to switch guns', '#ffd54f');
    Combat.start({ armed: true, hp: 6, dur: 45, durLabel: 'FIGHT OFF THE KEYS', spawns: J_VENTS, max: 9, rate: t => Math.max(0.8, 2 - t * 0.03), enemyHp: 3, heartChance: 0.14 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result, left = Combat.en.length; Combat.stop(); Ship.red = false; Story.hud = false; Story.obj = null;
    if (res === 'time') { sfx('win'); C3.damage(6 + left * 2, 'Key attack'); yield fadeOut(0.8); return true; }
    yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.3); Music.play('bad');
    yield say('none', 'The Keys overwhelmed Junior...');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']);
    if (c !== 0) { Game.toTitle(); return false; }
    FX.fadeTo(1, 0.01);
  }
}
function* gJTap() {
  Scene.set('black'); FX.fadeTo(0, 0.4); Music.play('undead');
  yield say('none', 'Night 4. Everyone else is asleep. Junior is on watch by the airlock window.');
  Scene.set('window', { junior: true }); yield fadeIn(0.8);
  yield wait(1.2);
  for (let i = 0; i < 3; i++) { Snd.tone(300, 0.06, 'square', 0.12); yield wait(0.25); }
  yield say('none', '*tap.* *tap.* *tap.*');
  yield say('junior', '...Hello?');
  Scene.p.callum = true; Scene.p.rise = -60; yield tween(Scene.p, { rise: 0 }, 1.4); sfx('keys'); FX.doShake(5); FX.doFlash('#ff0000', 0.4);
  yield say('none', "A face presses against the glass. Grey-green skin. Glowing eyes. In his hand: a key. He's tapping on the window with it.");
  for (let i = 0; i < 3; i++) { Snd.tone(300, 0.06, 'square', 0.14); yield wait(0.3); }
  yield say('junior', 'THOMMAS! THOMMAS, WAKE UP!');
  yield say('thommas', "What? What is it- ...no. No no no. That's CALLUM.");
  yield say('zcallum', '(mouthing through the glass) LET. ME. IN.');
  Scene.p.crack = true; sfx('hurt'); FX.doShake(6);
  yield say('marcus', 'He cracked the glass. He cracked the GLASS with his HAND.');
  yield wait(0.6); Scene.p.callum = false; sfx('door');
  yield say('none', 'And then he was gone.');
  yield say('meshach', "...Why was he looking at Thommas like that?");
  yield say('thommas', '...No reason.');
  yield say('thommas', 'Everyone sleeps with a gun tonight.');
  yield fadeOut(1);
}

// ---- Day 5: Callum comes aboard ----
function* gJBoss(fromSave) {
  Story.ch = 4; Story.day = 5; Story.checkpoint('jboss');
  for (;;) {
    setupC3Ship(5, 34, 16); Story.hud = false; Story.clockLabel = 'DAY 5'; Scene.set('ship'); Ship.red = true;
    World.npcs.thommas = makeActor('thommas', 'thommas', 37, 12, 'left'); World.npcs.marcus = makeActor('marcus', 'marcus', 37, 18, 'left'); World.npcs.meshach = makeActor('meshach', 'meshach', 31, 18, 'right');
    if (!World.player.gun) { World.player.gun = true; Arms.set(['blaster', 'shotgun']); }
    if (C3.ammo < 30) C3.ammo = 30;
    FX.fadeTo(0, 0.4); Music.play('danger'); sfx('explode'); FX.doShake(8); FX.doFlash('#fff', 0.8);
    yield say('none', 'The airlock door bursts open.');
    const zc = makeActor('zc', 'zcallum', 35, 9, 'down'); World.npcs.zc = zc;
    yield say('zcallum', 'Hello, Thommas.');
    yield say('thommas', 'Callum... mate... about the airlock...');
    yield say('zcallum', 'You left me OUT THERE.');
    yield say('zcallum', 'And you. The new one. Out of my way.');
    yield say('junior', "I'm not moving!");
    delete World.npcs.zc; Music.play('zboss');
    UI.toast(Input.touch ? 'Tap GUN to switch guns. Rockets hit hardest!' : 'C to switch guns. Rockets hit hardest!', '#ffd54f');
    Combat.start({ armed: true, hp: 8, boss: true, bossType: 'zcallum', bossName: 'ZOMBIE CALLUM', bx: zc.x, by: zc.y, bossHp: 130, spawns: [], max: 5, heartChance: 0.12, enemyHp: 2 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop(); Ship.red = false;
    if (res === 'win') break;
    yield* gC3King('junior'); return;
  }
  Music.play('victory');
  yield say('none', 'Zombie Callum staggers back towards the airlock.');
  yield say('thommas', 'NOW, Junior! The big red button!');
  sfx('rumble'); FX.doShake(6);
  yield say('zcallum', 'This... isn\'t... OVER...');
  yield say('none', 'The airlock blows open. Callum is sucked out into space. Again.');
  Music.play('tense');
  yield say('marcus', "He'll be back. The Keys will bring him back. They ALWAYS come back.");
  yield say('thommas', 'Then we finish this. We go to Saturn and we end the Keys. Or we run, and we make it to Pluto.');
  const c = yield ask('junior', 'What do we do?', ['Go after the Keys on Saturn', 'Leave the Keys. Fly on to Pluto']);
  C3.flags.path = c === 0 ? 'keys' : 'pluto';
  yield say('junior', c === 0 ? "We finish it. For everyone they've ever taken." : "We came here to get to Pluto. So we're getting to Pluto.");
  yield fadeOut(1);
  yield* gJDay(6);
}

// ---- path A: go after the Keys (Marcus doesn't make it) ----
function* gJKeys() {
  Story.ch = 4; Story.day = 6; Story.checkpoint('jkeys');
  yield* gJTravel(6);
  Scene.set('keycity', { ship: true, sx: -80, sy: 60 }); Music.play('danger'); yield fadeIn(0.6);
  yield tween(Scene.p, { sx: 120, sy: 90 }, 2.2); Scene.p.boom = true; sfx('explode'); FX.doShake(6);
  yield say('thommas', 'Hold on! Landing right in the middle of their city!');
  yield fadeOut(0.6);
  for (;;) {
    const S = Story; S.tasks = []; S.events = []; S.obj = 'Survive while Marcus sets the bomb!'; S.target = null; S.clockLabel = 'SATURN';
    useMap('keycity'); Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.blocked.clear(); Ship.dirty = true;
    Combat.stop(); World.reset(); World.player = makeActor('player', 'junior', 20, 11, 'up'); World.player.gun = true; Arms.set(C3.guns && C3.guns.length ? C3.guns : ['blaster', 'shotgun']);
    World.npcs.marcus = makeActor('marcus', 'marcus', 34, 16, 'up'); World.npcs.thommas = makeActor('thommas', 'thommas', 22, 11, 'left'); World.npcs.meshach = makeActor('meshach', 'meshach', 18, 12, 'right');
    World.snapCam(); Scene.set('ship'); Story.hud = true; if (C3.ammo < 40) C3.ammo = 40; if (Arms.rockets < 2) Arms.rockets = 2;
    FX.fadeTo(0, 0.4); Music.play('meshach');
    yield banner('THE KEY CITY', 'Hold them off!', 2);
    yield say('marcus', "I'm taking the bomb to the throne hall. Keep them off me!");
    Combat.start({ armed: true, hp: 8, dur: 55, durLabel: 'PROTECT MARCUS', spawns: [[3, 5], [12, 4], [22, 4], [4, 16], [14, 17], [24, 17], [35, 4]], max: 13, rate: t => Math.max(0.5, 1.5 - t * 0.02), enemyHp: 4, heartChance: 0.18 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop(); Story.hud = false;
    if (res === 'time') break;
    Music.play('bad'); yield say('none', 'The Keys overwhelmed Junior...');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']); if (c !== 0) { Game.toTitle(); return; }
  }
  Music.play('sad');
  yield say('marcus', "(radio) The bomb's set... but the timer's broken. Someone has to hold the switch down.");
  yield say('junior', "Marcus, no! We'll figure something out!");
  yield say('marcus', "(radio) Page one of the manual, Junior. 'Do not stop at Saturn.' We stopped. So I'm finishing it.");
  yield say('thommas', 'Marcus...');
  yield say('marcus', '(radio) Go. Get to the ship. Tell MASA I read every page.');
  yield fadeOut(0.8);
  Scene.set('keycity', { ship: true, sx: 120, sy: 90 }); yield fadeIn(0.4);
  yield tween(Scene.p, { sx: 340, sy: 10 }, 2); Scene.p.boom = true; sfx('explode'); FX.doShake(10); FX.doFlash('#fff', 1.2);
  yield wait(1.5);
  yield say('none', 'The Key city goes up in a gold flash. The Keys are gone. Every last one.');
  C3.status.marcus = 'dead'; C3.flags.marcusGone = true;
  yield fadeOut(1);
  Scene.set('black'); FX.fadeTo(0, 0.01); yield board(null, 'marcus', 'MARCUS K.');
  yield* gJTravel(7, { caption: 'DAY 7', sub: 'Going home', planet: null });
  Scene.set('funeral', { graves: ['Marcus K.'] }); Music.play('sad'); yield fadeIn(1);
  yield say('anchor', 'The MASA Three returned to Earth today. The Keys are gone, for good.');
  yield say('anchor', 'Astronaut Marcus K. gave his life to end them.');
  yield say('thommas', 'He read every page. Every single one.');
  yield say('junior', 'Rest easy, Marcus.');
  yield fadeOut(1.2);
  unlock3('keys'); Music.play('victory');
  yield endCard('THE KEYS ARE GONE', "2021 ending: Marcus' last page", '#69f0ae');
  Game.openCredits(true, 3);
}

// ---- path B: fly on to Pluto (Meshach gets left there) ----
function* gJPlutoDay() {
  Story.ch = 4; Story.day = 6; Story.checkpoint('jpluto');
  yield* gJTravel(6);
  setupC3Ship(6); Scene.set('ship'); Story.hud = true; Story.mode = 'day'; Story.clockOn = true; Music.play('tense');
  World.npcs.thommas = makeActor('thommas', 'thommas', 13, 4, 'down'); World.npcs.marcus = makeActor('marcus', 'marcus', 34, 12, 'up'); World.npcs.meshach = makeActor('meshach', 'meshach', 3, 14, 'down');
  for (const t of [{ id: 'a', spot: 'fuel_line', text: 'Seal the fuel line (Engine Room)', kind: 'fill', opt: { col: '#8bc34a' } },
    { id: 'b', spot: 'comms', text: 'Send a report to MASA (Bridge)', kind: 'simon', opt: { len: 5 } },
    { id: 'c', spot: 'npc:thommas', text: 'Talk to Thommas (Crew Quarters)', kind: 'talk', run: gJSuspect }]) Story.tasks.push(Object.assign({ done: false }, t));
  yield fadeIn(0.6); yield banner('DAY 6', 'Who was plotting?', 2.2);
  yield freeRoam(() => Story.dayDone);
  Story.clockOn = false; Story.mode = null; Story.hud = false; yield fadeOut(1);
  yield* gJPluto();
}
function* gJSuspect() {
  yield say('thommas', 'Junior. Close the door. I need to tell you something.');
  yield say('thommas', "Meshach. He snores. He eats ALL the snacks. He takes up two seats. He talks to a SUITCASE.");
  yield say('thommas', "Seven days stuck in a tin can with him. I've had enough.");
  yield say('junior', "...That's not a reason to leave someone on a planet.");
  yield say('thommas', "Fine. Then here's a reason. He's been whispering to that suitcase since day one. 'Nearly there. Nobody suspects a thing.'");
  if (C3.flags.peeked) yield say('thommas', 'And he went mad when you went near it. Why?');
  yield say('thommas', "He's plotting with the Keys. Probably. Definitely. Close enough.");
  yield say('junior', 'Are you sure?');
  yield say('thommas', "Sure enough. When we land on Pluto... he's staying there.");
}
function* gJPluto() {
  Story.checkpoint('jpluto2');
  yield* gJTravel(7, { caption: 'DAY 7', sub: 'Pluto', planet: 'pluto' });
  Scene.set('pluto', {}); Music.play('pluto'); yield fadeIn(1);
  yield banner('PLUTO', 'The first humans to land here', 2.4);
  yield say('junior', "We made it. We actually made it to Pluto!");
  yield say('thommas', 'And now the hard bit. Meshach. You stay here.');
  yield say('meshach', 'WHAT?!');
  yield say('thommas', "The whispering. The suitcase. You've been plotting with the Keys this whole time.");
  yield say('meshach', 'I was talking to my SNACKS! I name them! That one was called Nearly-There!');
  yield say('marcus', '...That is weirdly believable.');
  yield say('thommas', "Not believable enough. Back to the ship, everyone.");
  yield say('thommas', '(quietly, to Junior) Honestly? I just needed a break from him.');
  Scene.p.crew = ['meshach']; Scene.p.sad = true; Scene.p.flying = true; sfx('rumble');
  yield tween(Scene.p, { shipX: 330, shipY: 10 }, 3);
  C3.status.meshach = 'left on pluto'; C3.flags.leftMeshach = true;
  yield say('meshach', 'Nine days in a suitcase. Now THIS.');
  yield say('meshach', '...At least I brought snacks.');
  yield fadeOut(1.2);
  Scene.set('black'); FX.fadeTo(0, 0.01); yield board(null, 'meshach', 'MESHACH');
  unlock3('pluto'); Music.play('sad');
  yield endCard('PLUTO', '2021 ending: Left on Pluto', '#80deea');
  Game.openCredits(true, 3);
}

// ======================================================================
// CALLUM'S SIDE
// ======================================================================
const CR_DAYS = {
  1: { sub: 'Rank: Mine Worker', tasks: [
    { id: 'a', spot: 'ore', text: 'Sort the gold ore (Gold Mines)', kind: 'sort', gold: 12 },
    { id: 'b', spot: 'pump_m', text: 'Pump the flooded mine (Gold Mines)', kind: 'pump', opt: { col: '#8d6e63' } },
    { id: 'c', spot: 'cart', text: 'Push the cart along the track (Gold Mines)', kind: 'trace' }] },
  2: { sub: 'Rank: Foreman', tasks: [
    { id: 'a', spot: 'anvil', text: 'Hammer a new Key while it glows (Key Forge)', kind: 'timing', opt: { need: 3 }, gold: 14 },
    { id: 'b', spot: 'stall', text: "Match the traders' goods (Gold Market)", kind: 'match' },
    { id: 'c', spot: 'dummies', text: 'Train the Key guards (Barracks)', kind: 'whack', opt: { what: 'key' }, appr: 5 }] },
  3: { sub: 'The radio', tasks: [
    { id: 'a', spot: 'safe', text: 'Crack the old treasury safe (Treasury)', kind: 'dial', gold: 30 },
    { id: 'b', spot: 'radio', text: 'Tune the ring radio (Throne Hall)', kind: 'align', post: gCRRadio },
    { id: 'c', spot: 'forge_pipes', text: 'Fix the forge pipes (Key Forge)', kind: 'pipes' }] },
  4: { sub: 'Election day: Captain', tasks: [
    { id: 'a', spot: 'telescope', text: 'Watch for the MASA Three (Ring Dock)', kind: 'scan' },
    { id: 'b', spot: 'rack', text: 'Unlock the Key armoury (Barracks)', kind: 'keypad' },
    { id: 'c', spot: 'statue', text: "Steady the wobbling statue (Key Plaza)", kind: 'balance', appr: 6 }] },
  5: { sub: 'Tomorrow they pass the rings', tasks: [
    { id: 'a', spot: 'cart', text: 'Crank the mine lift back up (Gold Mines)', kind: 'crank', opt: { what: 'LIFT' } },
    { id: 'b', spot: 'podium', text: 'Practise your big speech (Council Hall)', kind: 'simon', opt: { len: 5 }, appr: 6 },
    { id: 'c', spot: 'stall', text: "Rewire the market's gold lamps (Gold Market)", kind: 'wires' }] },
  7: { sub: 'Election day: KING', tasks: [] }
};
const CITIZEN_LINES = ["Is it true you came back from the dead? Cool.", "Lord Keyth taxes our gold. All of it.", "My cousin is a door key. He's very boring.", "Vote? Maybe. What's in it for me?", "Click. Click. Sorry. Habit.", "Did you really punch a crate into dust?", "Lord Keyth says zombies can't be king. Is that a rule?"];
function setupCity(day, px = 3, py = 4) {
  const S = Story; S.day = day; S.clock = 480; S.dayDone = false; S.tasks = []; S.events = []; S.roomTrig = {}; S.talkIdx = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = null; S.mode = null; S.zeroG = false; S.speaker = 'zcallum';
  useMap('keycity'); Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.damaged = false; Ship.blocked.clear(); Ship.dirty = true;
  Combat.stop(); Stealth.stop(); Parts.list = []; World.reset();
  World.player = makeActor('player', 'zcallum', px, py, 'down'); C3.resetStatus();
  const spots = [[12, 10], [24, 11], [13, 5], [22, 5], [4, 15], [14, 18], [24, 18], [32, 12]];
  spots.forEach((s, i) => { if (hash(i, day) < 0.75) prop('cit' + i, 'citizen', s[0], s[1], i % 3 ? SPR.citizen : SPR.citizen2, 'Talk', { reach: 18, wander: true }); });
  prop('keyth', 'keyth', 34, 13, SPR.lordKeyth, 'Lord Keyth', { reach: 22 });
  World.snapCam();
}
function* gCitizen(a) {
  yield say('citizen', pick(CITIZEN_LINES));
  const opts = ['Ask for their vote', 'Hand out 15 gold', 'Punch them', 'Leave'], c = yield ask('zcallum', `Approval ${C3.sat.approval}%  |  Polls: you ${C3.share()}%`, opts);
  if (c === 0) { if (a.asked === Story.day) yield say('citizen', 'You already asked me today. Click.'); else { a.asked = Story.day; const yes = Math.random() < 0.4 + C3.sat.approval / 200; yield say('citizen', yes ? 'Alright, zombie. You have my vote.' : "Hmm. I'll think about it."); if (yes) C3.approve(2); } }
  else if (c === 1) { if (C3.sat.gold < 15) yield say('zcallum', "I don't have 15 gold."); else if (C3.sat.handouts >= 2) yield say('citizen', "Everyone's had gold today. Try tomorrow."); else { C3.gold(-15); C3.sat.handouts++; yield say('citizen', 'GOLD! Long live the zombie!'); C3.approve(5); } }
  else if (c === 2) { sfx('hurt'); FX.doShake(5); Parts.add(a.x, a.y - 8, 10, ['#ffd54f', '#fff'], 60, 0.4); yield say('citizen', 'OW! SUPER STRENGTH! THAT WAS UNCALLED FOR!'); C3.approve(-6); }
}
function* gKeythTalk() {
  const L = { 1: "A zombie in MY city? Fine. Start in the mines. Nobody beats Lord Keyth.", 2: 'Foreman? How cute. The crown is still MINE.', 3: "I hear you've been listening to the radio. Revenge is a waste of gold.", 4: "Election today. The Keys love me. Click.", 5: 'Tomorrow you chase your little friends? Go on. I will be here. Being king.', 6: 'Back so soon?', 7: 'Today the crown stays on my head. Forever.' };
  yield say('keyth', L[Story.day] || L[7]);
}
function* gCRSpot(id) {
  const S = C3.sat;
  if (id === 'bunk') { yield* gBunk(); return; }
  if (id === 'podium') {
    const opts = []; if (S.speech !== Story.day) opts.push('Give a speech'); if (S.strength !== Story.day) opts.push('Show your super strength'); opts.push('Check the polls', 'Leave');
    const c = yield ask('zcallum', `Rank: ${RANKS[S.rank]}  |  Gold ${S.gold}  |  Polls: you ${C3.share()}%`, opts), o = opts[c];
    if (o === 'Give a speech') {
      S.speech = Story.day;
      const lines = ['I came back from the dead FOR YOU!', 'More gold! Fewer Lord Keyths!', 'I will crush my enemies BARE-HANDED!', 'Um. Hello. Vote for me. Please.'];
      const pickL = yield ask('zcallum', 'Pick your speech:', lines);
      yield say('zcallum', lines[pickL]); const gain = [6, 8, 5, -3][pickL];
      yield say('citizen', gain > 4 ? 'KEYS KEYS KEYS! CHEESE! CHEESE! CHEESE!' : gain > 0 ? '*polite clicking*' : '*awkward silence*'); C3.approve(gain);
    } else if (o === 'Show your super strength') {
      S.strength = Story.day; sfx('explode'); FX.doShake(8); Parts.add(World.player.x, World.player.y - 10, 30, ['#795548', '#ffd54f', '#fff'], 90, 0.7);
      yield say('none', 'Callum punches a boulder into dust. The crowd goes wild.'); C3.approve(5);
    } else if (o === 'Check the polls') yield board(null, null, 'THE POLLS');
    return;
  }
  if (id === 'throne_seat') { yield* inspect(id, 'zcallum', S.rank >= 5 ? 'My throne.' : 'Lord Keyth\'s throne. Not for long.'); return; }
  if (id === 'ballot' && Story.day === 7) { const c = yield ask('zcallum', `Polls: you ${C3.share()}%, Lord Keyth ${100 - C3.share()}%. Close the vote now?`, ['Close the vote!', 'Not yet, win more votes']); if (c === 0) C3.flags.voteNow = true; return; }
  if (id === 'ballot') { yield* inspect(id, 'zcallum', `The ballot box. Polls today: you ${C3.share()}%, Lord Keyth ${100 - C3.share()}%.`); return; }
  const CRF = { gold_m: "Gold. Saturn's made of the stuff.", gold_t: "The Key treasury. Lord Keyth's been keeping it all.", ore: 'Gold ore. Heavy. Not for me.', telescope: 'Through the telescope: the rings. And beyond them, the path to Pluto.', ringwin: 'Saturn\'s rings, up close. Gold dust everywhere.', statue: 'The Great Key. It wobbles in the wind.', dummies: 'Training dummies. One of them looks a bit like Thommas.', anvil: 'The Key forge. Hot.', radio: 'The ring radio. It picks up MASA transmissions.', rack: 'Key weapons. Pointy.', stall: 'Market stall. Gold for sale. Everything is gold.', pump_m: 'The mine pump.', cart: 'A mine cart full of gold.', forge_pipes: 'Forge pipes. They hiss.', safe: 'The old treasury safe.' };
  if (CRF[id]) yield* inspect(id, 'zcallum', CRF[id]);
}
function* gCRRadio() {
  yield say('masa', '(radio) ...MASA Three, crew of four: Thommas, Marcus, Meshach and Junior Tf.... passing Saturn in three days...');
  yield say('zcallum', 'Thommas. Meshach. Marcus. And some new kid.');
  yield say('zcallum', "They're coming right past my planet.");
}
function* gCRWake() {
  Story.ch = 4; C3.side = 'callum'; Story.checkpoint('cwake');
  setupCity(1, 3, 4); Scene.set('ship'); Music.play('undead'); World.player.dir = 'down';
  FX.fadeTo(0, 1); yield wait(1);
  yield banner('SATURN', 'The Key city', 2.2);
  yield say('zcallum', '...A coffin. In a crypt. On Saturn. Of course.');
  yield say('keys', 'WELCOME HOME, ZOMBIE CHEESE.');
  yield say('keyth', "(from the throne hall) So the Keys dragged you back. I am Lord Keyth, ruler of Saturn.");
  yield say('keyth', "You want power? Start in the mines like everyone else. Win elections. Rise through the ranks. Nobody... beats... Lord Keyth.");
  yield say('zcallum', 'We will see about that.');
  UI.toast('Do jobs for gold, win votes at the Council Hall podium, and beat Lord Keyth by Day 7.', '#ffd54f');
  yield* gCRDay(1, true);
}
function* gCRDay(n, skipTravel) {
  if (n === 6) { yield* gCRAttack(false); return; }
  if (n === 7) { yield* gCRFinal(false); return; }
  Story.checkpoint('cday', { day: n });
  if (!skipTravel) {
    Scene.set('keycity', { caption: `DAY ${n}`, sub: CR_DAYS[n].sub }); Music.play('keycity'); yield fadeIn(0.8); yield wait(2); yield fadeOut(0.6);
    setupCity(n, 3, 4); Scene.set('ship'); FX.fadeTo(0, 0.6);
  }
  Music.play('keycity'); Story.hud = true; Story.mode = 'day'; Story.clockOn = true;
  for (const t of CR_DAYS[n].tasks) Story.tasks.push(Object.assign({ done: false }, t));
  yield banner(`DAY ${n}`, CR_DAYS[n].sub, 2.2);
  if (n === 1) yield say('zcallum', 'Rule one of politics: do the jobs, give the speeches, hand out the gold.');
  yield freeRoam(() => Story.dayDone);
  Story.clockOn = false; Story.mode = null; Story.hud = false;
  yield fadeOut(1); FX.fadeTo(0, 0.01); Scene.set('black');
  const S = C3.sat;
  if (n === 1 && S.gold >= 30) { S.rank = 2; yield say('keyth', 'Hmph. Fine. You are a Foreman now.'); }
  else if (n === 1) { S.rank = 2; yield say('keyth', "You barely did anything. You're a Foreman anyway. We're short of Foremen."); }
  if (n === 4) yield* gCRElection('CAPTAIN');
  if (n === 5) { yield say('zcallum', 'Tomorrow the MASA Three passes the rings.'); yield say('zcallum', "And I'll be waiting."); }
  yield board(null, null, `DAY ${n} COMPLETE`);
  FX.fadeTo(1, 0.01);
  yield* gCRDay(n + 1);
}
function* gCRElection(title) {
  Scene.set('coronation', { bow: false, crownY: -20 }); FX.fadeTo(0, 0.5); Music.play('tense');
  yield say('keyth', `ELECTION FOR ${title}! The votes are in. Somebody count them!`);
  yield mini('count', { title: 'Count the gold votes for Callum!' });
  const sh = C3.share(), win = sh > 50;
  yield say('citizen', `The results: Zombie Callum ${sh}%. Lord Keyth ${100 - sh}%.`);
  if (title === 'CAPTAIN') {
    if (win) { C3.sat.rank = 3; sfx('win'); yield say('zcallum', 'Captain Cheese. Has a nice ring to it.'); yield say('keyth', '...A lucky win. It will not happen again.'); C3.gold(25); C3.approve(6); }
    else { sfx('lose'); yield say('keyth', 'HA! Back to work, Foreman.'); yield say('zcallum', 'This is not over.'); }
  }
  return win;
}

// ---- Day 6: the ambush ----
function* gCRAttack(fromSave) {
  Story.ch = 4; Story.day = 6; Story.checkpoint('cattack');
  Scene.set('window', { callum: false }); Music.play('undead'); FX.fadeTo(0, 0.6); yield wait(0.6);
  yield banner('DAY 6', 'The MASA Three passes the rings', 2.2);
  yield say('none', 'The Keys carry Callum up through the rings to the MASA Three. He floats up to the window.');
  Scene.p.callum = true; Scene.p.rise = -60; yield tween(Scene.p, { rise: 0 }, 1.2);
  for (let i = 0; i < 3; i++) { Snd.tone(300, 0.06, 'square', 0.14); yield wait(0.3); }
  yield say('none', '*tap.* *tap.* *tap.* Callum taps on the glass with a key.');
  yield say('junior', '(inside) ...Hello?');
  Scene.p.crack = true; sfx('explode'); FX.doShake(8); FX.doFlash('#fff', 0.8);
  yield say('zcallum', 'KNOCK KNOCK.');
  yield fadeOut(0.5);
  for (;;) {
    setupC3Ship(6, 35, 9); Story.speaker = 'zcallum'; World.npcs = {}; World.player = makeActor('player', 'zcallum', 35, 9, 'down'); World.player.gun = false; World.snapCam();
    Scene.set('ship'); Ship.red = true; Story.hud = false; FX.fadeTo(0, 0.4); Music.play('zboss');
    yield say('thommas', "CALLUM?! Everyone, shoot him!"); yield say('marcus', "I'm getting to the escape pod! Sorry, everyone!");
    UI.toast(Input.touch ? 'Tap FIRE to punch. Super strength!' : 'A to punch. Super strength!', '#c5e1a5');
    Combat.start({ armed: true, melee: true, hp: 11, spawns: [], max: 0, heartChance: 0, foes: [
      { who: 'thommas', tx: 30, ty: 14, hp: 22, lines: ['I SAID SORRY!', 'BACK OFF, MATE!', 'IT WAS AN ACCIDENT!'] },
      { who: 'meshach', tx: 34, ty: 18, hp: 26, lines: ['GET OFF THE SHIP!', 'YOU STINK, ZOMBIE!', 'NOT MY SNACKS!'] },
      { who: 'junior', tx: 37, ty: 13, hp: 18, lines: ['I NEVER EVEN MET YOU!', 'GET OFF OUR SHIP!', 'STAY BACK!'] },
      { who: 'marcus', tx: 33, ty: 17, hp: 99, flee: true, fx: 6, fy: 15 }] });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop(); Ship.red = false;
    if (res === 'win') break;
    Music.play('bad'); yield say('none', 'The crew blasts Callum back out of the window.'); C3.approve(-5);
    const c = yield ask('none', 'Try again?', ['Retry the attack', 'Back to title']); if (c !== 0) { Game.toTitle(); return; }
  }
  C3.flags.attacked = true; C3.status.thommas = C3.status.meshach = C3.status.junior = 'dead'; C3.status.marcus = 'escaped';
  Music.play('undead');
  yield say('none', 'Silence on the MASA Three. Only Marcus got away, in the escape pod.');
  yield say('zcallum', "Run, Marcus. Tell them what happens when you leave someone out there.");
  yield fadeOut(1); FX.fadeTo(0, 0.01); Scene.set('black');
  yield board(null, null, 'THE MASA THREE');
  yield say('none', 'Back on Saturn, the Keys heard what Callum did. The whole city is talking.'); C3.approve(20);
  if (C3.sat.rank >= 3) { C3.sat.rank = 4; yield say('citizen', 'The council has made you GOVERNOR! One step from the crown!'); }
  yield* gCRDay(7);
}

// ---- Day 7: the crown ----
function* gCRFinal(fromSave) {
  Story.ch = 4; Story.day = 7; Story.checkpoint('cfinal');
  setupCity(7, 21, 5); Scene.set('ship'); Music.play('keycity'); FX.fadeTo(0, 0.6);
  yield banner('DAY 7', 'Election day: KING', 2.4);
  yield say('keyth', "Today the Keys choose their king. I'll be in the throne hall. Being king. While I still can.");
  UI.toast('Last chance! Win votes before you go to the ballot box.', '#ffd54f');
  Story.hud = true; Story.mode = 'free'; Story.obj = 'Win votes, then go to the ballot box (Council Hall)'; Story.target = 'ballot';
  C3.flags.voteNow = false;
  yield freeRoam(() => C3.flags.voteNow);
  Story.hud = false;
  const win = yield* gCRElection('KING');
  if (win) yield* gC3King('callum'); else yield* gCRWorker();
}
function* gCRWorker() {
  yield fadeOut(0.8);
  Scene.set('mine', { keyth: true }); Music.play('sad'); yield fadeIn(1);
  yield say('keyth', "Lord Keyth remains king! Back to the mines, zombie. Forever.");
  yield say('none', 'Callum B. Cheese. Came back from the dead. Lost the election.');
  yield say('zcallum', '...Still better than floating outside the MASA Two.');
  C3.status.zcallum = 'worker';
  yield fadeOut(1.2);
  Scene.set('black'); FX.fadeTo(0, 0.01); yield board(null, 'zcallum', 'SATURN');
  unlock3('worker'); Music.play('bad');
  yield endCard("CALLUM'S BAD ENDING", '2021 ending: Just a worker', '#ffa726');
  Game.openCredits(true, 3);
}

// ---- Callum's good ending (also what happens if Junior loses) ----
function* gC3King(from) {
  if (from === 'junior') {
    Music.play('bad'); FX.doFlash('#ff0000', 0.8); yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.4);
    yield say('none', 'Junior went down. Then Callum turned to the others.');
    yield say('none', 'With his bare hands and his super strength, he finished his old friends. All but one.');
    C3.status.thommas = C3.status.meshach = C3.status.junior = 'dead'; C3.status.marcus = 'escaped';
    yield board(null, 'marcus', 'MASA THREE');
    yield say('none', 'Marcus made it to the escape pod. He was the only one left to tell the tale.');
  }
  C3.status.zcallum = 'king';
  yield fadeOut(0.8);
  Scene.set('coronation', { bow: true, crownY: -20 }); Music.play('keycity'); yield fadeIn(1);
  yield say('keys', 'KEYS KEYS KEYS! ALL HAIL KING CHEESE!');
  yield tween(Scene.p, { crownY: 56 }, 2.2); sfx('win'); FX.doFlash('#ffd54f', 0.6);
  yield say('zcallum', 'Callum B. Cheese. Astronaut. Zombie. KING OF SATURN.');
  yield fadeOut(1);
  Scene.set('news', { talker: null, glitch: true, tick: 'BREAKING: ONE SURVIVOR FROM THE MASA THREE   *   MARCUS K. RETURNS TO EARTH   *   "HE IS KING OF SATURN NOW"   *   ', label: 'KING CHEESE' }); Music.play('news'); yield fadeIn(0.8);
  yield* N('anchor', 'Astronaut Marcus K. has returned to Earth. He is the only survivor of the MASA Three.');
  yield say('marcus', 'He came through the window. With his bare hands. He had a key.');
  yield say('marcus', "He's the King of Saturn now. And he's never coming back down.");
  yield fadeOut(1.2);
  unlock3('king'); Music.play('victory');
  yield endCard("CALLUM'S GOOD ENDING", '2021 ending: King of Saturn', '#ffd54f');
  Game.openCredits(true, 3);
}

// ---- starting and continuing ----
function* gC3Continue(cp) {
  Story.ch = 4; C3.restore(cp && cp.state); yield fadeOut(0.5);
  const st = cp ? cp.stage : 'choose';
  const M = { jbrief: gJBriefing, jboss: gJBoss, jkeys: gJKeys, jpluto: gJPlutoDay, jpluto2: gJPluto, cwake: gCRWake, cattack: gCRAttack, cfinal: gCRFinal };
  if (st === 'jday') yield* gJDay(cp.day || 1);
  else if (st === 'cday') { setupCity(cp.day || 1, 3, 4); Scene.set('ship'); FX.fadeTo(0, 0.6); yield* gCRDay(cp.day || 1, true); }
  else if (M[st]) yield* M[st](true);
  else yield* gC3Choose();
}
