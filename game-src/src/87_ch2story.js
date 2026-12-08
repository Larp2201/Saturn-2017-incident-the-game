// ================= CHAPTER 2 IN 3D: the 2019 Saturn Retrieval Mission =================
// Callum goes back with Thommas and Marcus on the MASA Two to pull the flight recorder out of the frozen 2017 ship.
// There's something in Thommas's suitcase.
Object.assign(SPK, { thommas: ['Thommas M.', 'thommas'], marcus: ['Marcus K.', 'marcus'], meshach: ['Meshach', 'meshach'], recorder: ['Flight recorder', null], olly: ['Olly Voss', 'olly'] });
Object.assign(NAME_COL, { thommas: '#ffab76', marcus: '#80cbc4', meshach: '#ce93d8', recorder: '#ff7043', olly: '#ffb74d' });
Object.assign(NAME2, { thommas: 'Thommas', marcus: 'Marcus', meshach: 'Meshach', callum: 'Callum' });

const C2 = {
  hull: 100, anger: { thommas: 0, marcus: 0 }, credits: 20, ammo: 30, snacks: 0, brassKey: false, flags: {}, apol: {},
  reset() { Object.assign(this, { hull: 100, anger: { thommas: 0, marcus: 0 }, credits: 20, ammo: 30, snacks: 0, brassKey: false, flags: {}, apol: {}, guns: ['shotgun'], rockets: 0 }); },
  snapshot() { const { hull, anger, credits, ammo, snacks, brassKey, flags, guns, rockets } = this; return JSON.parse(JSON.stringify({ hull, anger, credits, ammo, snacks, brassKey, flags, guns, rockets })); },
  restore(s) { this.reset(); if (s) Object.assign(this, JSON.parse(JSON.stringify(s))); },
  damage(n, why) { if (n <= 0) return; this.hull = Math.max(0, this.hull - n); UI.toast(`Hull -${n}%` + (why ? ` (${why})` : ''), '#ff8a80'); },
  credit(n) { this.credits += n; UI.toast(`+${n} credits`, '#ffd54f'); }
};
const C2_ORDER = ['thommas', 'marcus', 'meshach', 'callum'];
function c2Status(o) { Story.status = Object.assign({ thommas: 'alive', marcus: 'alive', meshach: C2.flags.meshachOut ? 'awake' : 'hidden', callum: 'alive' }, o || {}); }
function addAnger2(id, n) { if (C2.anger[id] == null || !n) return; C2.anger[id] = clamp(C2.anger[id] + n, 0, 100); UI.toast(`${NAME2[id]} anger ${n > 0 ? '+' : ''}${n}  (${C2.anger[id]}/100)`, n > 0 ? '#ff8a80' : '#a5ff8a'); }
function unlock2(id) { Save.d.endings2 = Save.d.endings2 || {}; Save.d.endings2[id] = true; Save.d.cp2 = null; Save.write(); }
const secretReady = () => C2.flags.noDeo && C2.anger.thommas >= 100 && !C2.flags.pastSecret;
function c2Gear(p) { p = p || World.player; if (!p) return; if (C2.flags.armed) { p.gun = true; Arms.rockets = C2.rockets || 0; Arms.set(C2.guns && C2.guns.length ? C2.guns : ['shotgun']); } }

// ---- chapter plumbing: saves, interactions, the crew status board ----
{
  const _cp = Story.checkpoint;
  Story.checkpoint = function (stage, extra = {}) { if (Story.ch !== 2) return _cp.call(this, stage, extra); Save.d.cp2 = Object.assign({ stage, state: C2.snapshot() }, extra); Save.d.lastCh = 2; Save.write(); };
  const _in = Story.interact;
  Story.interact = function (n) { if (Story.ch === 2) { Script.run(gC2Interact, n); return; } return _in.call(this, n); };
  const _db = UI.drawBoard;
  UI.drawBoard = function () {
    if (Story.ch !== 2) return _db.call(this);
    const keep = CREW_ORDER.slice(); CREW_ORDER.length = 0; CREW_ORDER.push(...C2_ORDER);
    try { _db.call(this); } finally { CREW_ORDER.length = 0; CREW_ORDER.push(...keep); }
    if (!this.board) return;
    C2_ORDER.forEach((id, i) => { if (C2.anger[id] == null) return; const y = 4 + i * 33, a = C2.anger[id], col = a > 60 ? '#ff5252' : a > 30 ? '#ffd54f' : '#69f0ae'; txt('Anger', W - 96, y + 17, '#9fa8da', 6.5); R(ctx, W - 70, y + 18, 62, 5, '#333'); R(ctx, W - 70, y + 18, 62 * a / 100, 5, col); });
    txt(`MASA Two hull: ${C2.hull}%`, 8, H - 12, C2.hull > 60 ? '#fff' : C2.hull > 30 ? '#ffa726' : '#ff5252', 7);
  };
  const _ct = Story.clockText;
  Story.clockText = function () { const s = _ct.call(this); return Story.ch === 2 && Story.mode === 'day' ? s.replace(/HULL \d+%/, `HULL ${C2.hull}%`) : s; };
}

// ---------------- talking (and punching) ----------------
const DLG2 = {
  1: { thommas: ["MASA Two handles like a dream. A slightly broken dream.", "Don't touch my suitcase. It's... snacks.", "I named my plant on Earth 'Saturn'. It died."],
       marcus: ["I've read the whole manual. Twice. Page 212 is about keys. It just says 'RUN'.", "Engine's purring. For now.", "Why is Thommas's suitcase warm?"] },
  2: { thommas: ["The recorder's beeping faster. Probably fine.", "Want some deodorant? No pressure. Okay, some pressure."],
       marcus: ["The beeping is speeding up. That's not normal.", "Don't take this the wrong way, Callum, but... shower."] },
  3: { thommas: ["Those Keys came out of the VENTS. Who designs vents like that?", "My suitcase is fine. Stop asking about my suitcase."],
       marcus: ["Half the ship's held together with tape now.", "Patch that breach before we lose more air."] },
  4: { thommas: ["Saturn tomorrow. I'm not scared. You're scared.", "If anything happens on that wreck, I'm coming in."],
       marcus: ["The fuel line had scratches on it. Key-shaped scratches.", "Tomorrow we get the recorder and go. No heroics."] }
};
const INSULTS2 = ["You fly like a shopping trolley.", "Your snack choices are a crime.", "You couldn't find Saturn with a map and a torch.", "You snore like a broken engine.", "I've seen better plans on a cereal box."];
const REACT2 = {
  thommas: { punch: ["OW! What was that for?!", "Do that again. I dare you.", "Right. That's it. I'm keeping score."], insult: ["Wow. Okay.", "Says the guy who STINKS.", "I'll remember that."],
    sorry: ["...Fine. Apology accepted.", "Yeah, yeah. We're good."], snack: ["Ooh, crisps! We're good, Cheese."], angry: ["Leave me alone, Callum.", "Not now."] },
  marcus: { punch: ["Really? REALLY?", "I'm writing this down.", "Page 40 of the manual says no punching."], insult: ["Rude.", "Noted. And ignored.", "I'm putting that in my report."],
    sorry: ["Okay. Thanks.", "Apology logged."], snack: ["...Okay, these are good. Fine."], angry: ["I'm busy. Go away.", "Not talking to you."] }
};
function* gC2Talk(id) {
  const n = World.npcs[id], p = World.player; if (!n) return;
  const old = n.dir; faceTo(n, p);
  const task = Story.tasks.find(t => !t.done && t.spot === 'npc:' + id && Story.avail(t));
  if (task) { yield* task.run(); Story.taskDone(task); C2.credit(5); n.dir = old; return; }
  if (!REACT2[id]) { yield say(id, '...'); return; }
  const opts = ['Talk', 'Punch', 'Insult', 'Apologise']; if (C2.snacks > 0) opts.push(`Give snacks (${C2.snacks})`); opts.push('Leave');
  const c = yield ask('callum', `${NAME2[id]}  (anger ${C2.anger[id]}/100)`, opts), o = opts[c] || 'Leave', R2 = REACT2[id];
  if (o === 'Talk') {
    if (C2.anger[id] > 60) yield say(id, pick(R2.angry));
    else { const L = (DLG2[Story.day] || DLG2[4])[id], i = Story.talkIdx[id] || 0; Story.talkIdx[id] = i + 1; yield say(id, L[i % L.length]); }
  } else if (o === 'Punch') {
    sfx('hurt'); FX.doShake(4); View3D.swing = 1; Parts.add(n.x, n.y - 10, 8, ['#fff', '#ffd54f'], 50, 0.3);
    const dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy) || 1; for (let i = 0; i < 4; i++) moveActor(n, dx / d * 3, dy / d * 3);
    yield wait(0.2); yield say(id, R2.punch[Math.min(2, Math.floor(C2.anger[id] / 35))]); addAnger2(id, 20);
  } else if (o === 'Insult') { yield say('callum', pick(INSULTS2)); yield say(id, pick(R2.insult)); addAnger2(id, 10); }
  else if (o === 'Apologise') {
    if (C2.apol[id] === Story.day) yield say(id, "You already said sorry today. Don't push it.");
    else { C2.apol[id] = Story.day; yield say('callum', 'Sorry, mate.'); yield say(id, pick(R2.sorry)); addAnger2(id, -10); }
  } else if (o.startsWith('Give snacks')) { C2.snacks--; yield say(id, R2.snack[0]); addAnger2(id, -15); }
  n.dir = old;
}

// ---------------- the MASA Two: spots and tasks ----------------
const FLAVOR2 = {
  reactor1: 'The reactor hums. MASA Two is newer than the old ship. Shinier. Same toast smell.', fuel_line: 'The fuel line. Do not lick.', engine_wires: 'All the wires look fine.',
  heat_vent: 'Warm air blows out of the vent. Something clicks deep inside it. Probably nothing.', bed_thommas: "Thommas's bunk. There's a drawing of a suitcase with a smiley face on it.",
  bed_marcus: "Marcus's bunk. Three copies of the MASA Two manual. All bookmarked.", kitchen: 'The kitchen. Someone has written CALLUM STINKS in ketchup.',
  fridge: 'Cheese. Lots of cheese. Someone at MASA thinks they are funny.', weapons: 'The weapons locker.', airlock_ctl: 'Airlock controls. There is a big red button. Do NOT press the big red button.',
  airwin: 'The outer hatch. Space is on the other side.', o2_scrub: 'The oxygen scrubbers are working.', breakers: 'All breakers are on.', fuel_pump: 'Fuel pump: standing by.',
  sink: 'You wash your hands. Thommas would be proud.', nav: 'Course locked: SATURN.', helm: 'Flight controls. Thommas has stuck a sticker on it that says "MINE".', comms: 'Comms are working.',
  chair: "The captain's chair. You sit in it. It squeaks.", locker2: 'Spare suits. One has CHEESE written on the back in marker.', crate_a: 'Crates of tinned cheese.'
};
const WRECK2 = {
  bed_boyd: "Boyd's bunk. His headphones are still hanging on the hook.", bed_chris: "Christopher's bunk. A mug with CHRISTY on it is frozen to the shelf.",
  bed_anthony: "Anthony's bunk. A half-finished crossword. Only one answer is filled in: SATURN.", bed_ahmed: "Ahmed's bunk. The wall is covered in tiny scratched keys.",
  chess: "Boyd's chess game. Still set up. One piece has been moved into the shape of a key.", fridge: 'The fridge. Frozen solid. So is the cheese.',
  kitchen: 'Frost on everything. The space-toaster is still switched on.', fuel_gauge: 'FUEL: 0%.', core: 'The reactor core. Dead. Cold.', podwin: "Through the window: the MASA Two, waiting. Thommas waves.",
  nav: 'Course: SATURN. Course: SATURN. Course: KEYS.', systems: 'ALL SYSTEMS: K E Y S', comms: 'Static. And under the static... clicking.', scanner: 'The body scanner. Dark.', shuttle: 'The shuttle. Frosted over.',
  bunk: 'Your old bunk. The 2017 crew photo is still taped above it: five grinning faces. Behind Ahmed\'s boot, on the hangar floor... something small and key-shaped.'
};
function* gC2Interact(n) {
  if (n.kind === 'npc' || n.kind === 'body') { yield* gC2Talk(n.id); return; }
  yield* gC2Spot(n.id);
}
function* gC2Spot(id) {
  const S = Story, task = S.tasks.find(t => !t.done && t.spot === id && S.avail(t));
  if (task) { yield* gC2DoTask(task); return; }
  if (MAP.id === 'masa1x') {
    if (id === 'lab_samples') { yield* gC2Override(); return; }
    if (id === 'recorder') { yield* gC2TakeRecorder(); return; }
    if (id.startsWith('hide')) { yield* gC2Hide(); return; }
    if (id === 'bunk') { yield say('none', WRECK2.bunk); yield say('callum', 'We were meant to be home in a week.'); Ship.flicker = 0.6; return; }
    yield* inspect(id, 'callum', WRECK2[id] || 'Everything is covered in frost.'); return;
  }
  if (id === 'suitcase') { yield* gC2Suitcase(); return; }
  if (id === 'bunk') {
    if (S.mode !== 'day') { yield say('callum', 'No time to sleep!'); return; }
    const left = S.tasks.filter(t => !t.done).length;
    if (left > 0) { const c = yield ask('callum', `I've still got ${left} task${left > 1 ? 's' : ''} to do. Sleep anyway?`, ['Keep working', 'Sleep anyway']); if (c !== 1) return; }
    S.dayDone = true; return;
  }
  if (id === 'status') { yield board(null, null, 'CREW STATUS'); return; }
  if (id === 'ammo_crate') { if (C2.flags.crateDay === S.day) { yield say('callum', 'Empty. MASA will restock it tomorrow.'); return; } C2.flags.crateDay = S.day; C2.snacks++; sfx('pickup'); UI.toast(`Found some snacks under the ammo: ${C2.snacks}`, '#ffd54f'); return; }
  if (id === 'weapons' && !C2.flags.armed) { yield* gC2GetGun(); return; }
  if (id === 'cupboard') {
    if (S.day >= 2 && C2.flags.noDeo) {
      const c = yield ask('callum', "The deodorant's in here. Thommas put it back. Very slowly.", ['Use it', 'Leave it']);
      if (c === 0) { C2.flags.noDeo = false; sfx('pickup'); yield say('callum', '*psssssht*'); yield say('marcus', '(radio) Oh thank goodness.'); addAnger2('marcus', -10); }
      return;
    }
    yield say('callum', S.day >= 2 ? 'Mugs, crisps, and a spare deodorant.' : 'Mugs and crisps. Thommas has labelled the crisps "DO NOT".'); return;
  }
  if (id === 'shower') {
    if (C2.flags.shower === S.day) { yield say('callum', "You're already squeaky clean."); return; }
    const c = yield ask('callum', 'Have a shower?', ['Yes', 'No']);
    if (c === 0) { C2.flags.shower = S.day; sfx('flicker'); yield say('callum', 'Ahhh. Space showers are mostly just mist. Still nice.'); if (C2.flags.noDeo) addAnger2('marcus', -5); }
    return;
  }
  const f = FLAVOR2[id]; if (f) yield* inspect(id, 'callum', f);
}
function* gC2DoTask(task) {
  if (task.kind === 'story' || task.kind === 'talk') { yield* task.run(); Story.taskDone(task); C2.credit(5); return; }
  if (task.kind === 'hold3') { const ok = yield* hFire(task.spot, task.label || 'Hold A'); if (ok) { Story.taskDone(task); C2.credit(5); if (task.post) yield* task.post(); } return; }
  const res = yield mini(task.kind, Object.assign({ title: task.text, day: Story.day }, task.opt || {}));
  if (res === 'win') { Story.taskDone(task); C2.credit(5); if (task.post) yield* task.post(); }
}
function* gC2GetGun() { const p = World.player; C2.flags.armed = true; C2.guns = ['shotgun']; c2Gear(p); sfx('pickup'); UI.toast('Got your MASA shotgun!', '#ffd54f'); yield say('callum', 'MASA shotgun. Rule one says: shoot anything that looks like a key.'); }
function* gC2Cooked() { yield say('callum', 'Dinner is served! Space cheese toasties.'); addAnger2('thommas', -15); addAnger2('marcus', -15); }
function* gC2StatusTut() { yield board(null, null, 'CREW STATUS'); yield say('ship', "This screen shows everyone's status, the hull, and how angry the crew are with you."); yield say('ship', 'Tip: punching the crew makes them angry. Angry crew stop helping. Choose wisely.'); }
function* gC2Restock() { if (!C2.flags.armed) yield* gC2GetGun(); C2.snacks++; sfx('pickup'); UI.toast('Snacks +1', '#ffd54f'); yield say('callum', "Shotgun shells and a bag of crisps. Something tells me I'm going to need both."); }
function* gC2SuitcaseTalk() {
  yield* T('callum', 'Thommas. The suitcase. What is actually in it?');
  yield* T('thommas', 'Snacks.');
  yield* T('callum', 'It moved across the cargo hold on its own.');
  yield* T('thommas', '...Heavy snacks.');
  yield* T('marcus', "(radio) I heard it say 'nine days'. Snacks don't talk, Thommas.");
  yield* T('thommas', 'These ones do. Next question.');
}
function* gC2Suitcase() {
  if (C2.flags.secretActive) { C2.flags.secretOpen = true; return; }
  const L = { 1: 'Heavy. Warm. Did it just move?', 2: "There's a tiny air hole cut in the side.", 3: 'You hear... chewing?', 4: "It whispers 'nine days'." };
  yield say('callum', L[Story.day] || L[4]);
  const c = yield ask('callum', 'Open it?', ['Open it', 'Leave it']);
  if (c === 0) { yield say('thommas', "(radio) OI! Don't touch my suitcase!"); addAnger2('thommas', 10); }
}

// ---------------- the ship days ----------------
const C2DAYS = {
  1: { music: 'ship', sub: 'Next stop: Saturn', npcs: { thommas: [42, 12, 'right'], marcus: [5, 7, 'up'] }, suitcase: [5, 20],
    tasks: [
      { id: 'a', spot: 'weapons', text: 'Get your shotgun (Weapons Locker)', kind: 'story', run: gC2GetGun },
      { id: 'b', spot: 'nav', text: 'Enter the launch course code (Bridge)', kind: 'keypad' },
      { id: 'c', spot: 'kitchen', text: 'Cook dinner for the crew (Kitchen)', kind: 'catch', post: gC2Cooked },
      { id: 'd', spot: 'status', text: 'Check the crew status screen (Bridge)', kind: 'story', run: gC2StatusTut }],
    intro: function* () { yield say('ship', 'Good morning, Commander Cheese. Welcome aboard the MASA Two.'); yield say('ship', 'Walk up to Thommas or Marcus to talk to them. Or punch them. Your choice.'); },
    events: [{ at: 0.5, fn: function* () { yield say('masa', '(radio) MASA Two, this is MASA Control. The recorder is still beeping. Every eleven minutes, like clockwork.'); yield say('callum', 'Copy that, MASA.'); } }] },
  2: { music: 'ship', sub: 'The deodorant incident', npcs: { thommas: [16, 6, 'down'], marcus: [14, 8, 'left'] }, suitcase: [7, 21], start: [17, 5],
    tasks: [
      { id: 'a', spot: 'o2_scrub', text: 'Reroute the oxygen pipes (Systems Room)', kind: 'pipes' },
      { id: 'b', spot: 'fuel_pump', text: 'Pump fuel into the tanks (Systems Room)', kind: 'pump', opt: { col: '#8bc34a' } },
      { id: 'c', spot: 'comms', text: "Tune in MASA's signal (Bridge)", kind: 'align' },
      { id: 'd', spot: 'ammo_crate', text: 'Restock the ammo crate (Weapons Locker)', kind: 'story', run: gC2Restock }],
    intro: function* () { yield* gC2Deodorant(); },
    events: [{ at: 0.45, fn: gC2BeepFaster }] },
  3: { music: 'tense', sub: 'Clean-up day', npcs: { thommas: [24, 4, 'down'], marcus: [17, 20, 'up'] }, suitcase: [4, 21],
    tasks: [
      { id: 'p1', spot: 'hull_cargo', text: 'PROBLEM: Weld the hull breach (Cargo Hold)', kind: 'hold3', label: 'Welding the breach... hold A', problem: true, post: function* () { const f = FURN.find(q => q.id === 'hull_cargo'); if (f) { f.on = false; Ship.dirty = true; LV.sig = ''; } } },
      { id: 'p2', spot: 'breakers', text: 'PROBLEM: Stamp out the sparking breakers (Systems Room)', kind: 'whack', opt: { what: 'spark' }, problem: true },
      { id: 'a', spot: 'nav', text: 'Steady the navigation gyro (Bridge)', kind: 'balance' },
      { id: 'b', spot: 'npc:thommas', text: 'Ask Thommas about his suitcase', kind: 'talk', run: gC2SuitcaseTalk }],
    setup() { const f = FURN.find(q => q.id === 'hull_cargo'); if (f) { f.on = true; LV.sig = ''; } startFire('hull_cargo', 5, 24); },
    intro: function* () { sfx('alarm'); yield say('ship', 'WARNING: HULL BREACH IN THE CARGO HOLD. BREAKERS TRIPPED.'); yield say('marcus', '(radio) The Keys tore the place up. Weld that breach before we lose more air!'); } },
  4: { music: 'tense', sub: 'Something scratched the fuel line', npcs: { thommas: [41, 16, 'left'], marcus: [8, 7, 'up'] }, suitcase: [6, 22],
    tasks: [
      { id: 'p1', spot: 'fuel_line', text: 'PROBLEM: Put out the fuel-line fire (Engine Room)', kind: 'hold3', label: 'Spraying the extinguisher... hold A', problem: true },
      { id: 'p2', spot: 'o2_scrub', text: 'Find the clogged filters (Systems Room)', kind: 'scan', problem: true },
      { id: 'a', spot: 'comms', text: 'Send a report to MASA (Bridge)', kind: 'simon', opt: { len: 5 } }],
    setup() { startFire('fuel_line', 7, 4); },
    intro: function* () {
      sfx('alarm'); yield say('ship', 'WARNING: FIRE IN THE ENGINE ROOM. FUEL LINE DAMAGED.');
      yield say('marcus', C2.flags.io ? '(radio) Those Keys on Io scratched up our fuel line. Now it is ON FIRE. Callum!' : '(radio) Something scratched the fuel line overnight. Key-shaped scratches. And now it is ON FIRE!');
    } }
};
const TRAVEL2 = { 1: '1.4 billion km to Saturn', 2: '1.2 billion km to go', 3: '900 million km to go', 4: '500 million km to go', 5: 'Saturn' };
function setupC2Ship(day, px, py) {
  const S = Story; S.day = day; S.clock = 480; S.dayDone = false; S.tasks = []; S.events = []; S.roomTrig = {}; S.talkIdx = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = null; S.mode = null; S.wander = false;
  const D = C2DAYS[clamp(day, 1, 4)];
  useMap('masa2x'); Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.damaged = false; Ship.blocked.clear(); Ship.dirty = true; Ship.flicker = 0;
  const br = FURN.find(q => q.id === 'hull_cargo'); if (br) br.on = false;
  const sc = FURN.find(q => q.id === 'suitcase');
  if (sc) { sc.on = !C2.flags.meshachOut; sc.x = D.suitcase[0] * TS; sc.y = D.suitcase[1] * TS; SPOTS.suitcase = { id: 'suitcase', x: sc.x + 8, y: sc.y + TS + 6, label: 'Suitcase', f: sc }; if (!sc.on) delete SPOTS.suitcase; }
  LV.sig = '';
  Combat.stop(); C2S.stop(); Parts.list = []; World.reset(); View3D.fires = []; View3D.ghost = null; View3D.holo = null; View3D.flashUser = null; HOLD3.cur = null;
  const st = D.start || [14, 4];
  World.player = makeActor('player', 'callum', px != null ? px : st[0], py != null ? py : st[1], 'down'); View3D.yaw = Math.PI / 2; View3D.pitch = 0;
  c2Gear();
  c2Status();
  for (const id in D.npcs) World.npcs[id] = makeActor(id, id, ...D.npcs[id]);
  World.snapCam();
}
function* gC2Travel(n, extra = {}) {
  Scene.set('space2', Object.assign({ day: n, caption: `DAY ${n}`, sub: TRAVEL2[n] }, extra)); Music.play(n >= 3 ? 'tense' : 'ship');
  yield fadeIn(0.8); yield wait(2.4); yield fadeOut(0.6);
}
function* gC2Day(n) {
  if (n > 4) { yield* gC2Arrive(false); return; }
  Story.ch = 2; Story.checkpoint('day', { day: n });
  yield* gC2Travel(n);
  const D = C2DAYS[n];
  setupC2Ship(n); Scene.set('ship'); Story.hud = true; Story.mode = 'day'; Story.clockOn = true; Music.play(D.music);
  for (const t of D.tasks) Story.tasks.push(Object.assign({ done: false }, t));
  Story.events = (D.events || []).map(e => Object.assign({ fired: false }, e));
  if (D.setup) D.setup();
  yield fadeIn(0.6);
  yield banner(`DAY ${n}`, D.sub, 2.2);
  if (D.intro) yield* D.intro();
  yield freeRoam(() => Story.dayDone || secretReady() || C2.hull <= 0);
  if (secretReady()) { yield* gC2Secret(); return; }
  Story.clockOn = false; Story.mode = null; Story.hud = false;
  for (const t of Story.tasks) if (t.problem && !t.done) C2.damage(8, 'unfixed: ' + t.text.replace(/^PROBLEM: /, '').replace(/ \(.*\)/, ''));
  if (C2.hull <= 0) { yield* gC2HullFail(); return; }
  yield fadeOut(1);
  if (n === 2) { if (!(yield* gC2KeyFight(1))) return; }
  if (n === 4) { if (!(yield* gC2KeyFight(2))) return; }
  if (C2.hull <= 0) { yield* gC2HullFail(); return; }
  FX.fadeTo(0, 0.01); Scene.set('black'); Story.status.callum = 'sleeping';
  Music.play(n >= 3 ? 'tense' : 'ship');
  yield board(null, null, `DAY ${n} COMPLETE`); Story.status.callum = 'alive';
  FX.fadeTo(1, 0.01);
  if (n === 2) yield* gC2Stop('mars');
  if (n === 3) { yield* gC2Flight('belt', 'Fly through the asteroid belt', 30); yield* gC2Stop('rock19'); yield* gC2Stop('io'); }
  if (C2.hull <= 0) { yield* gC2HullFail(); return; }
  yield* gC2Day(n + 1);
}
function* gC2HullFail() {
  Combat.stop(); C2S.stop(); Story.hud = false; Story.clockOn = false; Music.play('bad');
  yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.4);
  sfx('explode'); yield say('none', 'The MASA Two groans... creaks... and breaks apart.');
  yield say('none', 'Too much damage. Keep the hull patched!');
  const c = yield ask('none', 'Try again?', ['Retry from the last checkpoint', 'Back to title']);
  if (c === 0) Game.cont2(); else Game.toTitle();
}

// ---------------- events ----------------
function* gC2Deodorant() {
  const p = World.player, t = World.npcs.thommas, m = World.npcs.marcus;
  faceTo(t, p); faceTo(m, p);
  yield say('none', 'Thommas walks in holding a can of deodorant.');
  yield* T('thommas', 'Found this in the cupboard. Want it?');
  yield* T('marcus', 'Take it, Callum. You stink.');
  yield* T('callum', 'I do not stink.');
  yield* T('marcus', "The air filter's been whining since we launched.");
  const c = yield ask('callum', 'Take the deodorant?', ['Take it', 'No']);
  if (c === 0) { C2.flags.noDeo = false; sfx('pickup'); yield say('callum', '*psssssht*'); yield* T('marcus', 'Thank you.'); addAnger2('marcus', -10); addAnger2('thommas', -5); }
  else { C2.flags.noDeo = true; yield* T('thommas', '...Your loss.'); yield say('none', 'Thommas puts the can back in the cupboard. Very. Slowly.'); yield* T('marcus', 'Unbelievable.'); addAnger2('marcus', 10); }
}
function* gC2BeepFaster() {
  Music.play('tense');
  yield say('marcus', '(radio) Callum. You need to hear this.');
  for (let i = 0; i < 4; i++) { Snd.tone(1000, 0.1, 'sine', 0.15); yield wait(0.35); }
  yield say('marcus', "(radio) It's the recorder. It was beeping every eleven minutes. Now it's every eleven SECONDS.");
  yield say('callum', 'Since when?');
  yield say('marcus', '(radio) Since we launched.');
  sfx('scratch'); Ship.flicker = 0.5;
  yield say('none', 'Somewhere inside the walls, something clicks back.');
  yield say('thommas', "(radio) It's probably f-");
  yield say('callum', 'THOMMAS.');
  Music.play('ship');
}

// ---------------- Key attacks on the MASA Two ----------------
const C2VENTS = [[5, 13], [20, 13], [34, 13], [8, 6], [5, 24], [18, 22], [27, 5], [13, 9], [33, 5]];
function* gC2KeyFight(num) {
  const cfg = num === 1 ? { dur: 45, max: 7, rate: t => Math.max(0.9, 2.2 - t * 0.03), enemyHp: 3, dmg: 6 }
    : num === 2 ? { dur: 55, max: 10, rate: t => Math.max(0.6, 1.8 - t * 0.025), enemyHp: 4, dmg: 10 }
    : { dur: 45, max: 11, rate: t => Math.max(0.55, 1.5 - t * 0.02), enemyHp: 4, dmg: 8 };
  for (;;) {
    setupC2Ship(Story.day, 20, 13);
    World.npcs.thommas = makeActor('thommas', 'thommas', 36, 12, 'left'); World.npcs.marcus = makeActor('marcus', 'marcus', 36, 14, 'left');
    for (const id of ['thommas', 'marcus']) { World.npcs[id].gun = true; World.npcs[id].noTalk = true; }
    if (!C2.flags.armed) { C2.flags.armed = true; C2.guns = ['shotgun']; c2Gear(); }
    View3D.yaw = Math.PI; Scene.set('ship'); Ship.red = true; Story.hud = true; Story.clockLabel = num === 3 ? 'THE TRIP HOME' : `DAY ${Story.day}  NIGHT`; Story.obj = 'Fight off the Keys!'; Story.target = null;
    Music.play('danger'); FX.fadeTo(0, 0.5); yield wait(0.5);
    yield banner(`KEY ATTACK ${num === 3 ? 5 : num}`, num === 1 ? 'They came out of the vents' : num === 2 ? 'They followed the signal' : 'They followed you home', 2);
    sfx('alarm'); yield say('ship', 'INTRUDERS. INTRUDERS. KEYS IN THE VENTS.');
    yield say('callum', num === 1 ? "Rule one: don't touch anything that looks like a key. Rule two: SHOOT anything that looks like a key!" : 'Not again!');
    Combat.start({ armed: true, hp: 6, dur: cfg.dur, durLabel: 'FIGHT OFF THE KEYS', spawns: C2VENTS, max: cfg.max, rate: cfg.rate, enemyHp: cfg.enemyHp, heartChance: 0.14, speedMul: C2.brassKey ? 1.15 : 1 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result, left = Combat.en.length; Combat.stop(); Ship.red = false; Story.hud = false; Story.obj = null;
    if (res === 'time') { sfx('win'); yield say('ship', 'Intruders gone. Damage report incoming.'); C2.damage(cfg.dmg + left * 2, 'Key attack'); yield fadeOut(0.8); return true; }
    yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.3); Music.play('bad');
    yield say('none', 'The Keys overwhelmed Callum...');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']);
    if (c !== 0) { Game.toTitle(); return false; }
    FX.fadeTo(1, 0.01);
  }
}

// ---------------- flying ----------------
function* gC2Flight(theme, title, dur) {
  Scene.set(theme === 'rings' || theme === 'swarm' ? 'rings' : 'space2', { day: Story.day, swarm: theme === 'swarm' }); Music.play(theme === 'swarm' || theme === 'rings' ? 'danger' : 'ship'); yield fadeIn(0.5);
  let self = true;
  if (theme !== 'swarm') {
    const c = yield ask('thommas', theme === 'rings' ? "The rings are full of ice. And Keys. Want me to fly?" : 'Tricky bit coming up. Want me to fly?', ["I'll fly it", 'You fly, Thommas']);
    self = c === 0;
    if (self && C2.flags.thommasFlew) addAnger2('thommas', 5);
  }
  if (!self) {
    C2.flags.thommasFlew = true;
    yield say('thommas', 'Hold on to something. Not a key, though.');
    yield wait(1.2); const dmg = ri(0, theme === 'rings' ? 8 : 5);
    if (dmg > 2) { sfx('hurt'); FX.doShake(4); yield say('thommas', 'Bit of a scrape. Totally meant to do that.'); C2.damage(dmg, 'scrape'); }
    else yield say('thommas', 'Smooth as butter. You are welcome.');
    yield fadeOut(0.5); return;
  }
  for (let tries = 0; ; tries++) {
    if (tries === 2) yield say('marcus', "I've put all the spare power into the shields. You can take a few more hits now!");
    const r = yield mini('fly', Object.assign({ theme, title, dur }, tries >= 2 ? { maxHits: 9 } : {}));
    const hits = (Mini.lastO && Mini.lastO.hits) || 0;
    if (hits) C2.damage(hits * 3, 'collisions');
    if (r === 'win' || C2.hull <= 0) break;
    if (r === 'quit' && theme !== 'swarm') { yield say('thommas', "I'll take it from here."); C2.flags.thommasFlew = true; break; }
    yield say('marcus', r === 'lose' ? 'Too many hits! Go round again!' : "We can't stop now! Fly!");
  }
  yield fadeOut(0.5);
}

// ---------------- planet stops ----------------
function* gC2Stop(where) {
  const Q = { mars: ['marcus', 'Mars is right on our way. Stop for fuel and a look around?', 'Stop at Mars'],
    rock19: ['thommas', "There's an asteroid called Rock 19 up ahead. It's got a VENDING MACHINE on it. Stop?", 'Stop at Rock 19'],
    io: ['marcus', "MASA's relay station on Io went quiet a month ago. We could check on it.", 'Stop at Io'] }[where];
  Scene.set('space2', { day: Story.day, planet: where === 'mars' ? 'mars' : where === 'io' ? 'jupiter' : null }); Music.play('ship'); yield fadeIn(0.5);
  const c = yield ask(Q[0], Q[1], [Q[2], 'Keep flying']);
  yield fadeOut(0.5);
  if (c !== 0) return;
  if (where === 'mars') yield* gC2Mars(); else if (where === 'rock19') yield* gC2Rock19(); else yield* gC2Io();
}
function* gC2Mars() {
  Scene.set('mars', {}); Music.play('ship'); yield fadeIn(0.8);
  yield banner('MARS', 'The circling rover', 2);
  yield* T('marcus', "(radio) That rover's been dead since 2012.");
  yield* T('callum', "Doesn't look dead. It's driving in circles. And the tracks look like... a giant key.");
  let r; do { r = yield mini('timing', { title: 'Catch the rover and download its camera', speed: 1.05, need: 3 }); } while (r !== 'win' && r !== 'quit');
  if (r === 'win') { yield say('none', "The rover's last photo: the 2017 ship flying overhead on its way to Saturn..."); yield say('none', '...with something small and gold clinging to its hull.'); C2.credit(10); }
  Scene.p.storm = true; Music.play('tense'); sfx('rumble');
  yield say('none', 'A dust storm rolls in. Something tall walks through it.');
  yield* T('callum', 'Marcus... is that on your scanner?');
  yield* T('marcus', '(radio) Nothing on the scanner.');
  yield* T('callum', 'Then what is THAT?');
  yield wait(1); Scene.p.storm = false;
  yield* T('marcus', "(radio) Gone. Grab the fuel cells and get back here. Now.");
  C2.hull = Math.min(100, C2.hull + 6); UI.toast('Fuel cells: +6 hull repairs', '#69f0ae'); C2.flags.mars = true;
  yield fadeOut(0.8);
}
function* gC2Rock19() {
  Scene.set('rock19', {}); Music.play('ship'); yield fadeIn(0.8);
  yield banner('ROCK 19', 'The vending machine', 2);
  yield* T('callum', 'Who puts a vending machine on an asteroid?');
  yield* T('thommas', "Don't care. I'm getting crisps.");
  yield mini('shop', {});
  if (C2.brassKey && !C2.flags.keyLine) { C2.flags.keyLine = true; yield* T('callum', "A brass key. It's warm. Rule one says don't touch keys...", '...but it might open something on the 2017 ship. Keeping it.'); }
  C2.guns = Arms.owned.slice(); C2.rockets = Arms.rockets; C2.flags.rock = true; yield fadeOut(0.8);
}
function* gC2Io() {
  Scene.set('io', { dark: true }); Music.play('tense'); yield fadeIn(0.8);
  yield banner('IO', 'Relay Station Io-7', 2);
  yield say('none', "The station is dark. The control room is empty. The chief's chair is still spinning slowly.");
  yield say('none', 'Her log: "Day 31. The signal from Saturn is getting faster. So are the clicks."');
  yield say('none', 'A locker rattles. Inside: technician Olly Voss, shaking.');
  yield say('olly', "You're real? You're actually real?");
  yield* T('callum', "MASA. We're getting you out.");
  yield say('olly', 'They came out of the vents. Dana got everyone else into the escape pods. I missed mine.');
  sfx('keys'); yield say('keys', '*click... click... click...*');
  yield* T('callum', 'Marcus, hold the doors! Olly, to the last pod!');
  let r; do { r = yield mini('whack', { title: 'Smack the Keys off the doors while Olly runs!', what: 'key', need: 10 }); } while (r !== 'win' && r !== 'quit');
  Scene.p.pod = true; Scene.p.podk = 0; sfx('rumble');
  yield tween(Scene.p, { podk: 1 }, 2.4);
  yield say('none', 'The pod launches with Olly inside, waving, on its way to Earth.');
  C2.credit(10); C2.flags.io = true;
  yield say('olly', '(radio) Wait! I left you something by the door. Dana built it for the Keys. It freezes them solid.'); Arms.give('freeze'); C2.guns = Arms.owned.slice();
  yield say('none', "Back at the docking port, the lights die. When they come back on, there are key-shaped scratches all over the MASA Two's fuel line.");
  yield fadeOut(0.8);
}

// ---------------- the 2017 ship: sneaking past the Keys (first person) ----------------
// Keys walk set routes. If one sees you, the red bar fills. Running near a sleeping Key wakes it.
const C2S = {
  active: false, keys: [], alert: 0, caught: false,
  start(list) { this.active = true; this.alert = 0; this.caught = false; this.keys = list.map(k => Object.assign({ i: 0, anim: Math.random() * 6, dir: 0, wake: 0 }, k, { x: k.path[0].x, y: k.path[0].y })); },
  stop() { this.active = false; this.keys = []; this.alert = 0; },
  sees(k, p) {
    const d = dist(k.x, k.y, p.x, p.y); if (d > 62) return false;
    const ax = p.x - k.x, ay = p.y - k.y, cos = (ax * Math.cos(k.dir) + ay * Math.sin(k.dir)) / (d || 1);
    if (d > 20 && cos < 0.45) return false;
    for (let s = 1; s < 10; s++) { const x = k.x + ax * s / 10, y = k.y - 6 + ay * s / 10; if (!isFloor(Math.floor(x / TS), Math.floor(y / TS))) return false; }
    return true;
  },
  update(dt) {
    if (!this.active) return; const p = World.player; if (!p) return;
    let seen = false;
    for (const k of this.keys) {
      k.anim += dt;
      if (k.sleep) { if (!p.hidden && View3D.sprinting && dist(k.x, k.y, p.x, p.y) < 40) { k.wake += dt * 2.5; if (k.wake > 1) { k.sleep = false; k.spd = 26; k.path = [{ x: k.x, y: k.y }]; sfx('keys'); UI.toast('You woke one up!', '#ff8a80'); } } continue; }
      if (k.chase) { const a = Math.atan2(p.y - k.y, p.x - k.x); k.dir = a; moveActor(k, Math.cos(a) * k.spd * dt, Math.sin(a) * k.spd * dt); }
      else if (k.path.length > 1) {
        const tgt = k.path[k.i], dx = tgt.x - k.x, dy = tgt.y - k.y, d = Math.hypot(dx, dy);
        if (d < 2) k.i = (k.i + 1) % k.path.length; else { k.dir = Math.atan2(dy, dx); k.x += dx / d * Math.min(d, k.spd * dt); k.y += dy / d * Math.min(d, k.spd * dt); }
      } else k.dir += dt * 0.6;
      if (!p.hidden && this.sees(k, p)) seen = true;
    }
    const noise = View3D.sprinting ? 1.8 : 1;
    this.alert = clamp(this.alert + (seen ? dt * 0.9 * noise : -dt * 0.35), 0, 1);
    if (this.alert >= 1 && !this.caught) { this.caught = true; sfx('keys'); FX.doFlash('#ff0000', 0.6); }
  },
  draw3(V) {
    if (!this.active) return; const K = Models.key();
    for (const k of this.keys) {
      const x = k.x * U3, z = (k.y - 7) * U3;
      if (k.sleep) V.drawMesh(K, M4.chain(M4.T(x, 0.25, z), M4.RY(k.anim * 0.1), M4.RZ(Math.PI / 2), M4.S(1.3)), [0.55, 0.55, 0.6, 0]);
      else V.drawMesh(K, M4.chain(M4.T(x, 1.1 + Math.sin(k.anim * 4) * 0.08, z), M4.RY(-k.dir + Math.PI / 2), M4.RZ(Math.sin(k.anim * 3) * 0.2), M4.S(1.5)));
    }
  },
  drawBB(V) {
    if (!this.active) return;
    for (const k of this.keys) { const x = k.x * U3, z = (k.y - 7) * U3; if (k.sleep) { if (Math.floor(k.anim) % 3 === 0) V.bb(x, 0.8 + (k.anim % 1) * 0.6, z, 0.08, [0.8, 0.85, 1, 0.6]); continue; } V.bb(x + Math.cos(k.dir) * 0.25, 1.5, z + Math.sin(k.dir) * 0.25, 0.18, [1, 0.15, 0.1, 0.9]); for (let i = 1; i <= 4; i++) V.bb(x + Math.cos(k.dir) * i * 0.6, 0.05, z + Math.sin(k.dir) * i * 0.6, 0.18 + i * 0.12, [1, 0.2, 0.1, 0.18 - i * 0.03]); }
  },
  drawHUD() {
    if (!this.active) return; const a = this.alert;
    R(ctx, W / 2 - 50, 22, 100, 6, 'rgba(0,0,0,0.6)'); R(ctx, W / 2 - 49, 23, 98 * a, 4, a > 0.6 ? '#ff5252' : '#ffd54f');
    txt(World.player && World.player.hidden ? 'HIDING  (E to come out)' : a > 0.05 ? 'THEY CAN SEE YOU!' : 'SNEAKING', W / 2, 30, a > 0.05 ? '#ff8a80' : '#9fa8da', 6, 'center');
  }
};
{
  const _wu = World.update;
  World.update = function (dt, free) { _wu.call(this, dt, free); if (free && Story.ch === 2) C2S.update(dt); };
  const _hud = View3D.drawHUD;
  View3D.drawHUD = function () { _hud.call(this); if (Story.ch === 2) C2S.drawHUD(); };
}
function* gC2Hide() {
  const p = World.player; p.hidden = true; sfx('door'); FX.fadeTo(0.75, 0.2);
  yield wait(0.3);
  yield until(() => Input.pressed('a') || Input.eatTap() || C2S.caught);
  p.hidden = false; sfx('door'); FX.fadeTo(0, 0.2);
}
function setupWreck() {
  const S = Story; S.day = 5; S.tasks = []; S.events = []; S.roomTrig = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = 'THE 2017 SHIP'; S.mode = null; S.clockOn = false; S.wander = false;
  useMap('masa1x'); Ship.pod1 = false; Ship.pod2 = true; Ship.damaged = true; Ship.dark = true; Ship.frost = true; Ship.red = false; Ship.blocked.clear(); Ship.flicker = 0;
  const core = FURN.find(f => f.id === 'core'); if (core) core.off = true;
  if (!C2.flags.bridgeOpen) { Ship.blocked.add('54,16'); Ship.blocked.add('54,17'); }
  if (!FURN.find(f => f.id === 'recorder')) F('recorder', 'recorder', 58, 13, 1, 1, { label: 'Flight recorder' });
  [[31, 15], [41, 15], [51, 15], [20, 15], [35, 12], [47, 12]].forEach(([x, y], i) => { if (!FURN.find(f => f.id === 'hide' + i)) F('hide' + i, 'hidelocker', x, y, 1, 1, { label: 'Hide in locker' }); });
  Ship.dirty = true; LV.sig = '';
  Combat.stop(); Parts.list = []; World.reset(); View3D.fires = []; View3D.ghost = null; View3D.holo = null; HOLD3.cur = null;
  World.player = makeActor('player', 'callum', 50, 21, 'up'); View3D.yaw = -Math.PI / 2; View3D.pitch = 0; View3D.flashUser = true;
  c2Gear(); World.player.gun = false;
  c2Status({ callum: 'sneaking' }); C2.flags.gotRecorder = false;
  const P = (tx, ty) => ({ x: tx * TS + 8, y: ty * TS + 12 }), sp = C2.brassKey ? 20 : 16;
  C2S.start([
    { path: [P(29, 16), P(52, 16)], spd: sp + 2 },
    { path: [P(34, 5), P(41, 5), P(41, 10), P(34, 10)], spd: sp - 2 },
    { path: [P(45, 10), P(52, 10), P(52, 8), P(45, 8)], spd: sp },
    { path: [P(4, 16), P(26, 16)], spd: sp + 1 },
    { path: [P(56, 12)], sleep: true }, { path: [P(59, 18)], sleep: true }, { path: [P(56, 20)], sleep: true }
  ]);
  World.snapCam();
}
function* gC2Arrive(fromSave) {
  Story.ch = 2; C2.flags.pastSecret = true; Story.day = 5; Story.checkpoint('arrive');
  yield* gC2Travel(5, { caption: 'DAY 5', sub: 'Saturn' });
  Scene.set('rings', {}); Music.play('tense'); yield fadeIn(0.8);
  yield* T('marcus', '(radio) There it is. The 2017 ship.');
  yield* T('callum', 'MASA-1...');
  yield fadeOut(0.5);
  yield* gC2Flight('rings', 'Key attack 3: through the rings', 32);
  if (C2.hull <= 0) { yield* gC2HullFail(); return; }
  Scene.set('rings', { mx: 2 }); Music.play('tense'); yield fadeIn(0.6);
  yield* T('thommas', "I'll keep her steady out here. If anything goes wrong, I'm coming in.");
  yield* T('callum', 'If anything goes wrong, you fly home.');
  yield* T('thommas', "Yeah, I heard you. I'm coming in.");
  yield* T('marcus', "I'll open what I can from here. The rest is on you.");
  yield fadeOut(0.6);
  yield* gC2Wreck(false);
}
function* gC2Wreck(fromSave) {
  Story.ch = 2; Story.checkpoint('wreck');
  setupWreck(); Scene.set('ship'); Music.play('tense'); yield fadeIn(0.8);
  yield banner('THE 2017 SHIP', 'Sneak to the recorder', 2.2);
  yield* T('callum', "It's exactly how I left it. Just... colder.");
  yield say('marcus', "(radio) The recorder's signal is coming from the bridge. Stay out of the Keys' sight. Don't run near the sleeping ones.");
  UI.toast("Don't let the red bar fill. Hide in lockers!", '#ffd54f');
  Story.hud = true; Story.obj = C2.flags.bridgeOpen ? 'Get the recorder (Bridge)' : 'Get to the bridge'; Story.target = C2.flags.bridgeOpen ? 'recorder' : { x: 53 * TS + 8, y: 16 * TS + 12 };
  C2.flags.atDoor = false; Story.roomTrig = {};
  yield freeRoam(() => C2.flags.gotRecorder || C2S.caught || (!C2.flags.bridgeOpen && !C2.flags.atDoor && World.player.x > 51 * TS && roomAt(World.player.x, World.player.y) === 'corridor2'));
  if (C2S.caught) { yield* gC2Caught(); return; }
  if (!C2.flags.gotRecorder) {
    C2.flags.atDoor = true;
    if (C2.brassKey) { yield say('callum', 'The bridge door is jammed... but there is a tiny keyhole.'); yield say('callum', 'The brass key from Rock 19 fits PERFECTLY. That is not creepy at all.'); gC2OpenBridge(); }
    else { yield say('callum', 'The bridge door is jammed shut.'); yield say('marcus', "(radio) There's a backup door override in the lab. The sample scanner. Hurry."); Story.obj = 'Find the door override (Lab)'; Story.target = 'lab_samples'; }
    yield freeRoam(() => C2.flags.gotRecorder || C2S.caught);
    if (C2S.caught) { yield* gC2Caught(); return; }
  }
  yield* gC2Run();
}
function gC2OpenBridge() { C2.flags.bridgeOpen = true; Ship.blocked.delete('54,16'); Ship.blocked.delete('54,17'); sfx('door'); FX.doShake(2); Story.obj = 'Get the recorder (Bridge)'; Story.target = 'recorder'; }
function* gC2Override() {
  if (C2.flags.bridgeOpen) { yield say('callum', 'The override already worked.'); return; }
  const r = yield mini('dial', { title: 'Crack the bridge door override' }); if (r !== 'win') return;
  yield say('ship', 'Bridge doors: unlocked.'); gC2OpenBridge();
}
function* gC2TakeRecorder() {
  if (C2.flags.gotRecorder) return;
  yield say('callum', 'The recorder. Wrapped in sleeping Keys. Gently... gently...');
  let r; do { r = yield mini('wires', { title: 'Rewire the recorder free (quietly!)' }); if (C2S.caught) return; } while (r !== 'win');
  const f = FURN.find(q => q.id === 'recorder'); if (f) f.on = false; delete SPOTS.recorder; LV.sig = '';
  C2.flags.gotRecorder = true;
}
function* gC2Run() {
  Music.stop(); Story.hud = false; Story.status.callum = 'alive';
  yield say('none', 'The recorder comes loose. It beeps once and plays a final log.');
  yield say('recorder', "(Ahmed, 2017) If you're hearing this, you took it. It's not a recorder any more. It's the LOCK.");
  yield say('recorder', '(Ahmed, 2017) Take it out of the rings... and they ALL wake up.');
  sfx('keys'); FX.doShake(4); Ship.red = true; Ship.dark = false;
  yield say('none', 'The beeping stops. Every Key on the ship opens its eyes.');
  const startPos = C2S.keys.map(k => [k.x, k.y]); C2S.stop();
  C2.flags.armed = true; c2Gear(); Music.play('danger');
  Story.hud = true; Story.obj = 'RUN! Back to the hangar!'; Story.target = { x: 49 * TS + 8, y: 21 * TS + 12 };
  UI.toast('Shoot your way out!', '#ffd54f');
  Combat.start({ armed: true, hp: 6, spawns: [[56, 14], [52, 16], [40, 16], [45, 10], [36, 8]], initial: startPos, max: 9, rate: 1.1, enemyHp: 3, heartChance: 0.2, speedMul: C2.brassKey ? 1.15 : 1 });
  yield freeRoam(() => Combat.over || roomAt(World.player.x, World.player.y) === 'hangar');
  if (Combat.over && Combat.result === 'dead') { Combat.stop(); yield* gC2Caught(); return; }
  // the tether snags... and Thommas comes in
  Story.hud = false;
  yield say('callum', "My tether's stuck! There's too many of them!");
  yield wait(0.6);
  yield say('callum', 'Thommas, fly HOME!');
  sfx('explode'); FX.doFlash('#fff', 1); FX.doShake(10); Combat.stop();
  yield wait(1.0);
  yield fadeOut(0.3);
  Scene.set('rings', { mx: -2 }); FX.fadeTo(0, 0.4); yield wait(0.4);
  yield say('none', "CRASH. The hangar doors cave in. The nose of the MASA Two is poking through the hole.");
  yield* T('thommas', "(radio) You said don't touch anything that looks like a key. You never said don't RAM anything that looks like a key.");
  yield* T('marcus', '(radio) I take back everything I ever said about your flying. GET IN!');
  yield fadeOut(0.6);
  yield* gC2Swarm(false);
}
function* gC2Caught() {
  C2S.stop(); Combat.stop(); Story.hud = false; Music.play('bad');
  sfx('keys'); FX.doFlash('#ff0000', 0.8); FX.doShake(6);
  yield say('keys', 'KEYS KEYS KEYS!');
  yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.3);
  yield say('none', 'The Keys got Callum.');
  const c = yield ask('none', 'Try again?', ['Retry the 2017 ship', 'Back to title']);
  if (c === 0) Game.restart2(gC2Wreck, true); else Game.toTitle();
}
function* gC2Swarm(fromSave) {
  Story.ch = 2; Story.checkpoint('swarm');
  Scene.set('rings', { swarm: true }); Music.play('danger'); FX.fadeTo(0, 0.4); yield wait(0.4);
  yield banner('KEY ATTACK 4', 'Get clear of the rings!', 2);
  yield say('thommas', "I'm on the turret! You fly, Callum! GO GO GO!");
  yield fadeOut(0.3);
  yield* gC2Flight('swarm', 'Key attack 4: get clear of the rings!', 22);
  if (C2.hull <= 0) { yield* gC2HullFail(); return; }
  Scene.set('space2', { day: 5 }); Music.play('tense'); yield fadeIn(0.6);
  yield say('none', 'Clear of the rings. Everyone is breathing hard.');
  yield say('none', 'Then, from the cargo hold, comes the sound of a zip.');
  yield fadeOut(0.6);
  yield* gC2Meshach(false);
}

// ---------------- Meshach ----------------
function* gC2Meshach(fromSave) {
  Story.ch = 2; Story.checkpoint('meshach');
  setupC2Ship(4, 6, 22); Story.day = 5; Story.clockLabel = 'CARGO HOLD';
  const sc = FURN.find(q => q.id === 'suitcase'); if (sc) { sc.on = true; sc.x = 4 * TS; sc.y = 18 * TS; LV.sig = ''; }
  World.npcs.thommas = makeActor('thommas', 'thommas', 8, 20, 'left'); World.npcs.marcus = makeActor('marcus', 'marcus', 8, 23, 'left');
  View3D.yaw = -Math.PI / 2 - 0.4; World.snapCam(); Scene.set('ship'); Music.play('tense'); yield fadeIn(0.6);
  sfx('scratch'); yield wait(0.8);
  yield* T('marcus', 'What was that?');
  if (sc) { sc.on = false; LV.sig = ''; delete SPOTS.suitcase; }
  const m = makeActor('meshach', 'meshach', 4, 19, 'right'); World.npcs.meshach = m; Parts.add(m.x, m.y - 8, 16, ['#ce93d8', '#fff'], 50, 0.5); sfx('door');
  C2.flags.meshachOut = true; Story.status.meshach = 'awake';
  yield say('none', 'A man unfolds out of the suitcase, very slowly, and cracks his neck.');
  yield say('meshach', 'Nine days, Thommas.');
  yield* T('thommas', 'Meshach! I was gonna let you out!');
  yield say('meshach', 'Nine. Days.');
  yield* T('marcus', 'WHO is that?');
  yield* T('thommas', "He's... backup.");
  yield say('meshach', 'Backup gets fed. Backup gets a seat.');
  yield moveTo(m, at(5, 21).x, at(5, 21).y, 80); sfx('pickup'); World.player.gun = false; m.gun = true;
  for (const id of ['thommas', 'marcus', 'callum']) Story.status[id] = 'unarmed';
  yield board('takes all the guns', 'meshach');
  yield* T('callum', 'Meshach, put the guns down-');
  yield say('meshach', 'Somebody owes me nine days of snacks.');
  if (C2.flags.noDeo) yield say('meshach', 'And mate. You STINK.');
  for (;;) {
    const bx = m.x, by = m.y; delete World.npcs.meshach; World.npcs.thommas.noTalk = true; World.npcs.marcus.noTalk = true;
    Music.play('danger'); Story.hud = false;
    UI.toast('Dodge his shots while Marcus hacks the gravity!', '#ffd54f');
    Combat.start({ armed: false, hp: 7, boss: true, bossType: 'meshach3', bossName: 'MESHACH', bx, by, bossHp: 100, dur: C2.flags.noDeo ? 22 : 16, durLabel: 'MARCUS IS HACKING THE GRAVITY', spawns: [], max: 0, heartChance: 0 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result, mx = Combat.boss ? Combat.boss.x : bx, my = Combat.boss ? Combat.boss.y : by; Combat.stop();
    if (res === 'time') { m.x = clamp(mx, at(3, 17).x, at(9, 24).x); m.y = clamp(my, at(3, 17).y, at(9, 24).y); m.gun = false; World.npcs.meshach = m; break; }
    Music.play('bad'); yield say('none', 'Meshach wins this round.');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']);
    if (c !== 0) { Game.toTitle(); return; }
    Object.assign(World.player, at(6, 22)); Object.assign(m, at(5, 21)); World.npcs.meshach = m;
  }
  // gravity off: everyone floats, then the team attack
  sfx('alarm'); yield say('ship', 'GRAVITY: OFF.'); yield say('none', 'Meshach floats up off the floor, kicking. His guns drift away.');
  yield* T('callum', 'Everyone together!');
  const angry = ['thommas', 'marcus'].filter(id => C2.anger[id] > 60);
  if (angry.length) yield say(angry[0], angry.length > 1 ? "We're not helping you, Callum. Not after everything." : "Do it yourself, Callum. I'm still angry.");
  const zw = angry.length === 0 ? 0.2 : angry.length === 1 ? 0.13 : 0.09;
  let r; do { r = yield mini('timing', { title: angry.length ? 'TEAM ATTACK (not much of a team...)' : 'TEAM ATTACK!', speed: 1.0, need: 3, zw }); } while (r !== 'win');
  sfx('explode'); FX.doFlash('#fff', 1); FX.doShake(8); Parts.add(m.x, m.y - 10, 40, ['#ce93d8', '#fff', '#ffd54f'], 110, 1);
  m.dead = true; Story.status.meshach = 'knocked out'; for (const id of ['thommas', 'marcus', 'callum']) Story.status[id] = 'alive';
  yield say('ship', 'GRAVITY: ON.'); yield wait(1); Music.play('sad');
  yield board(null, 'meshach');
  m.dead = false; m.dir = 'right';
  yield say('meshach', 'Can I at least have a seat?');
  const c = yield ask('callum', 'What do we do with Meshach?', ['Give him a seat', 'Open the airlock']);
  if (c === 0) { yield* T('thommas', 'You can have mine.'); yield say('meshach', '...Thanks, Thommas. Still mad about the nine days.'); C2.flags.meshachSeat = true; }
  else {
    yield* T('thommas', 'Mate. You shot the ship.'); yield* T('callum', 'Open the airlock.'); yield say('meshach', 'Wait. Wait. WAIT-');
    yield fadeOut(0.5); Scene.set('outside', { who: 'meshach', fling: true }); Music.play('victory'); yield fadeIn(0.4);
    yield say('none', 'Meshach goes sailing out of the airlock, still yelling about snacks.');
    Story.status.meshach = 'in space'; yield wait(1.5);
    yield fadeOut(0.5); Scene.set('ship'); delete World.npcs.meshach; yield fadeIn(0.4);
    yield* T('thommas', '...Should we go back for him?'); yield* T('callum', 'No.'); yield* T('marcus', 'No.');
  }
  Music.play('tense');
  yield say('none', "The recorder sits in Callum's hands. It has started beeping again.");
  const e = yield ask('callum', 'What do we do with the recorder?', ['Throw it back into the nest', 'Copy it, then throw it back', 'Keep it']);
  if (e === 0) yield* gC2Good(); else if (e === 1) yield* gC2Alt(); else yield* gC2Bad();
}
// Meshach's fight: he has every gun on the ship. You can't hurt him - survive until the gravity goes off.
{
  const _ub = Combat.updBoss;
  Combat.updBoss = function (dt) {
    if (this.cfg.bossType !== 'meshach3') return _ub.call(this, dt);
    const B = this.boss, p = World.player; B.anim = (B.anim || 0) + dt; B.st = (B.st == null ? 1 : B.st) - dt; B.hp = B.max;
    const dx = p.x - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1;
    B.strafe = (B.strafe || 1); if (Math.random() < dt * 0.4) B.strafe *= -1;
    const want = d > 70 ? 1 : d < 40 ? -1 : 0, sx = (dx / d * want - dy / d * B.strafe * 0.7) * 26 * dt, sy = (dy / d * want + dx / d * B.strafe * 0.7) * 26 * dt;
    if (boxFree(B.x + sx, B.y, 6, 4)) B.x += sx; if (boxFree(B.x, B.y + sy, 6, 4)) B.y += sy;
    if (B.st > 0) return;
    const a0 = Math.atan2(p.y - 7 - (B.y - 10), p.x - B.x), r = Math.random(), shot = (a, s) => this.ep.push({ x: B.x, y: B.y - 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: 0, life: 3, bolt: true });
    if (r < 0.45) { for (let i = 0; i < 3; i++) setTimeout(() => { if (this.boss === B) shot(Math.atan2(World.player.y - 7 - (B.y - 10), World.player.x - B.x) + rnd(-0.08, 0.08), 120); }, i * 140); sfx('shoot'); B.st = 1.1; }
    else if (r < 0.8) { for (let i = -3; i <= 3; i++) shot(a0 + i * 0.18, 95); sfx('shoot'); B.st = 1.3; this.floaters.push({ x: B.x, y: B.y - 30, t: 0.9, text: pick(['SNACKS!', 'NINE DAYS!', 'SIT DOWN!']) }); }
    else { for (let i = 0; i < 12; i++) shot(i / 12 * TAU + B.anim, 80); sfx('explode'); B.st = 1.5; }
  };
  const _dh = Combat.drawHUD;
  Combat.drawHUD = function () {
    _dh.call(this);
    if (!this.active || this.cfg.bossType !== 'meshach3') return;
    const k = clamp(this.t / (this.cfg.dur || 1), 0, 1); box(W / 2 - 82, 40, 164, 13); R(ctx, W / 2 - 79, 47, 158 * k, 3, '#80deea'); txt('MARCUS: HACKING THE GRAVITY...', W / 2, 41.5, '#80deea', 5.5, 'center');
  };
}

// ---------------- endings ----------------
function* gC2PostCredits() {
  Scene.set('black'); Music.play('bad'); FX.fadeTo(0, 0.4);
  yield say('none', "Meanwhile, in Saturn's rings, a figure floats in the dark. A key-shaped visor flickers back on.");
  yield say('keyahmed', 'See you next time, Cheese.');
  yield fadeOut(0.8);
}
function* gC2Good() {
  yield fadeOut(0.8); Scene.set('rings', { mx: 3 }); Music.play('tense'); yield fadeIn(0.6);
  yield say('none', 'The MASA Two swings back past the wreck. Callum throws the recorder through the hole, straight into the nest.');
  yield say('none', "The Keys go still. The wreck's last light goes dark.");
  yield* T('marcus', 'So we flew all the way to Saturn to put something back exactly where we found it.');
  yield* T('callum', "Best mission MASA's ever had.");
  yield fadeOut(0.8);
  Scene.set('hq', { crew: C2.flags.meshachSeat ? ['callum', 'thommas', 'marcus', 'meshach'] : ['callum', 'thommas', 'marcus'] }); Music.play('victory'); yield fadeIn(0.8);
  yield say('masa', 'Welcome home. Did you retrieve the recorder?');
  yield* T('callum', "We retrieved ourselves. That'll do.");
  yield* T('thommas', 'Can I name the next ship?');
  yield* T('callum', 'No.'); yield* T('marcus', 'No.');
  if (C2.flags.meshachSeat) { yield say('meshach', 'Can I have a seat on the next ship?'); yield say('none', 'EVERYONE: Yes.'); }
  yield fadeOut(1);
  unlock2('good');
  yield endCard('GOOD ENDING', '2019 ending 1 of 4: Put it back', '#69f0ae');
  yield* gC2PostCredits(); Game.openCredits(true, 2);
}
function* gC2Alt() {
  yield fadeOut(0.8); Scene.set('space2', { day: 4 }); Music.play('tense'); yield fadeIn(0.6);
  yield say('none', 'Before Callum throws the recorder back, Marcus plugs in his tablet and copies everything on it. Then it goes back into the nest, and the lock holds.');
  yield say('none', 'On the trip home, Marcus finds a file nobody has opened before.');
  yield say('none', "A list of coordinates. And three crew codes from 2017: Boyd's. Christy's. Tony's. All still active.");
  yield* T('marcus', "Callum. If these are right, they're not at Saturn.");
  yield* T('callum', 'Then where are they?');
  yield fadeOut(1);
  unlock2('alt'); Music.play('bad');
  yield endCard('ALTERNATE ENDING', '2019 ending 2 of 4: Still out there', '#80deea');
  yield* gC2PostCredits(); Game.openCredits(true, 2);
}
function* gC2Bad() {
  yield fadeOut(0.8); Scene.set('space2', { day: 4 }); Music.play('tense'); yield fadeIn(0.6);
  yield say('none', 'Callum keeps the recorder. The MASA Two turns for Earth.');
  yield say('none', 'Day 3 of the trip home. Every locker on the ship clicks open on its own, one after another.');
  yield* T('thommas', 'Did someone touch a key?');
  yield fadeOut(0.6);
  if (!(yield* gC2KeyFight(3))) return;
  Scene.set('hq', { crew: [], boss: false, box: true }); Music.play('bad'); FX.fadeTo(0, 0.8); yield wait(0.8);
  yield say('none', 'MASA HQ, a week later. The recorder sits on a desk in a dark room, under a sign that says MISSION SUCCESS.');
  sfx('keys'); yield say('none', 'Something small and key-shaped crawls out of it... and slips under the door.');
  yield fadeOut(1);
  unlock2('bad');
  yield endCard('BAD ENDING', '2019 ending 3 of 4: Mission success?', '#ff5252');
  yield say('none', 'TO BE CONTINUED...');
  Game.openCredits(true, 2);
}
function* gC2Secret() {
  Story.clockOn = false; Story.hud = false; Story.mode = null; Combat.stop(); C2.flags.secretActive = true;
  const T0 = World.npcs.thommas, p0 = World.player;
  Music.play('tense'); yield wait(0.5);
  yield say('none', 'Thommas goes quiet. He puts down whatever he was holding and walks off towards the cargo hold.');
  FX.doFlash('#fff', 0.8);
  const cal = makeActor('callum', 'callum', 0, 0, p0.dir); cal.x = p0.x; cal.y = p0.y; World.npcs.callum = cal; cal.noTalk = true;
  const th = makeActor('player', 'thommas', 0, 0, 'down'); th.x = T0 ? T0.x : p0.x + 16; th.y = T0 ? T0.y : p0.y; delete World.npcs.thommas; World.player = th; World.snapCam();
  yield banner('NOW PLAYING AS', 'THOMMAS M.', 2.4);
  Story.hud = true; Story.clockLabel = 'SECRET'; Story.obj = 'Go to the suitcase (Cargo Hold)'; Story.target = 'suitcase';
  yield freeRoam(() => C2.flags.secretOpen);
  Story.hud = false;
  const sc = FURN.find(q => q.id === 'suitcase');
  yield say('thommas', "Meshach. It's time.");
  if (sc) { sc.on = false; LV.sig = ''; }
  const m = makeActor('meshach', 'meshach', 0, 0, 'right'); m.x = (sc ? sc.x : th.x) + 14; m.y = (sc ? sc.y : th.y) + 12; World.npcs.meshach = m; sfx('door');
  Story.status.meshach = 'awake';
  yield say('none', 'A man unfolds out of the suitcase, very slowly, and cracks his neck.');
  yield say('meshach', 'Is it the one who stinks?');
  yield say('thommas', "It's the one who stinks.");
  let r; do { r = yield mini('fill', { title: 'Hold the cargo hold door shut! (Callum is hammering on it)', col: '#ff7043', z0: 0.6, z1: 0.84, rate: 0.45 }); } while (r !== 'win');
  yield fadeOut(0.4); Scene.set('black'); FX.fadeTo(0, 0.2); Music.play('danger');
  for (let i = 0; i < 6; i++) { sfx('hurt'); FX.doShake(5); yield wait(0.28); }
  yield say('none', 'Meshach batters Callum in a big cartoon dust cloud. Stars. Boots. One flying can of deodorant.');
  Story.status.callum = 'in space';
  yield fadeOut(0.3); Scene.set('outside', { who: 'callum', tether: true }); Music.play('victory'); yield fadeIn(0.6);
  yield say('none', 'Callum floats past the window, still tethered to the hull. Very battered. Marcus walks in.');
  yield* T('marcus', "Where's Callum?");
  yield* T('thommas', 'Outside.');
  yield say('meshach', '*psssssht* Smells better in here already.');
  yield say('masa', '(radio) MASA Two, where is your commander?');
  yield* T('thommas', 'Getting some air.');
  yield fadeOut(1);
  unlock2('secret'); Music.play('victory');
  yield endCard('SECRET ENDING', '2019 ending 4 of 4: Fresh air', '#ce93d8');
  Game.openCredits(true, 2);
}

// ---------------- the start: MASA HQ briefing + launch ----------------
function* gC2Briefing() {
  Story.ch = 2; Story.day = 1; Story.checkpoint('briefing'); c2Status();
  Scene.set('hq', { crew: ['callum', 'thommas', 'marcus'] }); Music.play('tense'); yield fadeIn(1);
  yield banner('MASA HQ', 'March 2019. Two years after the incident.', 2.6);
  yield* N('masa', 'Three weeks ago, the flight recorder from the 2017 ship switched itself back on.');
  yield* N('marcus', 'Switched itself on. After two years. With no power.');
  yield* N('masa', "It's sending one beep every eleven minutes. Nobody has been near that ship since 2017.");
  yield* N('thommas', 'So something out there turned it on. Brilliant. When do we leave?');
  yield* N('callum', "Three rules. We don't touch anything that looks like a key. We don't go through any door that's already open.");
  yield* N('callum', 'And nobody says "it\'s probably fine."');
  yield* N('thommas', "It's probably-");
  yield* N('callum', 'Thommas.');
  yield* N('masa', "Get to the wreck, pull the recorder, come home. That's the whole mission.");
  yield* N('callum', 'That was the whole mission last time too.');
  Scene.p.suitcase = true; Scene.p.sx = 330; yield tween(Scene.p, { sx: 236 }, 1.4);
  yield* N('marcus', "What's in the suitcase?");
  yield* N('thommas', 'Snacks.');
  yield* N('marcus', "It's the size of a fridge.");
  yield* N('thommas', 'Lot of snacks.');
  yield fadeOut(1);
  Music.stop(); Scene.set('launch', { h: 0, ry: 0, label: 'MASA TWO' }); yield fadeIn(0.8);
  yield say('masa', 'MASA Two, you are GO for launch.');
  for (const n of ['3', '2', '1']) { Scene.p.big = n; Snd.tone(440, 0.2, 'square', 0.15); yield wait(0.7); }
  Scene.p.big = 'LIFTOFF!'; Scene.p.fire = true; Scene.p.shake = true; sfx('rumble'); FX.doShake(4); Snd.tone(880, 0.4, 'square', 0.15);
  yield wait(1); Scene.p.big = null; Music.play('title');
  yield tween(Scene.p, { h: 520, ry: -40 }, 3.5);
  yield fadeOut(0.8);
  Story.day = 1;
  yield* gC2Flight('junk', 'Fly through the old satellite junk', 28);
  yield* gC2Day(1);
}
function* gC2Start() { C2.reset(); Story.ch = 2; yield fadeOut(0.5); yield* gC2Briefing(); }
function* gC2Continue(cp) {
  Story.ch = 2; C2.restore(cp && cp.state); yield fadeOut(0.5);
  const st = cp ? cp.stage : 'briefing';
  if (st === 'day') yield* gC2Day(cp.day || 1);
  else if (st === 'arrive') yield* gC2Arrive(true);
  else if (st === 'wreck') yield* gC2Wreck(true);
  else if (st === 'swarm') yield* gC2Swarm(true);
  else if (st === 'meshach') yield* gC2Meshach(true);
  else yield* gC2Briefing();
}
TEST_PARTS[2] = [['MASA HQ briefing + launch', { stage: 'briefing' }], ['Day 1: Next stop Saturn', { stage: 'day', day: 1 }], ['Day 2: The deodorant incident', { stage: 'day', day: 2 }],
  ['Day 3: Clean-up day', { stage: 'day', day: 3 }], ['Day 4: The fuel line', { stage: 'day', day: 4 }], ['Day 5: Saturn and the rings', { stage: 'arrive' }],
  ['The 2017 ship (sneaking)', { stage: 'wreck' }], ['Key attack 4: the swarm', { stage: 'swarm' }], ['Meshach', { stage: 'meshach' }]];
function testState2(cp) {
  const st = cp.stage, d = cp.day || 0, s = { hull: 100, anger: { thommas: 0, marcus: 0 }, credits: 20, ammo: 30, snacks: 1, brassKey: false, flags: {}, guns: ['shotgun'], rockets: 0 };
  if (d >= 2 || ['arrive', 'wreck', 'swarm', 'meshach'].includes(st)) s.flags.armed = true;
  if (['wreck', 'swarm', 'meshach'].includes(st)) { s.guns = ['shotgun', 'freeze']; s.flags.io = true; s.flags.pastSecret = true; }
  if (['swarm', 'meshach'].includes(st)) s.flags.gotRecorder = true;
  return s;
}
