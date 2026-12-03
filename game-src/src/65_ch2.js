// ================= STORY: the 2019 Saturn Retrieval Mission =================
const C2 = {
  hull: 100, anger: { thommas: 0, marcus: 0 }, credits: 20, ammo: 24, snacks: 0, brassKey: false, hasBlaster: false, flags: {}, apol: {}, status: {},
  reset() { Object.assign(this, { hull: 100, anger: { thommas: 0, marcus: 0 }, credits: 20, ammo: 24, snacks: 0, brassKey: false, hasBlaster: false, flags: {}, apol: {}, guns: [], rockets: 0 }); this.resetStatus(); },
  resetStatus() { this.status = { thommas: 'alive', marcus: 'alive', meshach: 'hidden', callum: 'alive' }; },
  snapshot() { if (Story.ch === 2) Arms.sync(); const { hull, anger, credits, ammo, snacks, brassKey, hasBlaster, flags, guns, rockets } = this; return JSON.parse(JSON.stringify({ hull, anger, credits, ammo, snacks, brassKey, hasBlaster, flags, guns, rockets })); },
  restore(s) { this.reset(); if (s) Object.assign(this, JSON.parse(JSON.stringify(s))); this.resetStatus(); },
  planetSize() { return 2 + Story.day * 1.1; },
  damage(n, why) { if (n <= 0) return; this.hull = Math.max(0, this.hull - n); UI.toast(`Hull -${n}%` + (why ? ` (${why})` : ''), '#ff8a80'); },
  credit(n) { this.credits += n; UI.toast(`+${n} credits`, '#ffd54f'); }
};
function addAnger(id, n) {
  if (C2.anger[id] == null || !n) return;
  C2.anger[id] = clamp(C2.anger[id] + n, 0, 100);
  UI.toast(`${NAME2[id]} anger ${n > 0 ? '+' : ''}${n}  (${C2.anger[id]}/100)`, n > 0 ? '#ff8a80' : '#a5ff8a');
}
const secretReady = () => C2.flags.noDeo && C2.anger.thommas >= 100 && !C2.flags.pastSecret;
function* T2(who, ...lines) { for (const l of lines) { Scene.p.talker = who; yield say(who, l); } Scene.p.talker = null; }
function unlock2(id) { Save.d.endings2[id] = true; Save.d.cp2 = null; Save.write(); }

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
const INSULTS = ["You fly like a shopping trolley.", "Your snack choices are a crime.", "You couldn't find Saturn with a map and a torch.", "You snore like a broken engine.", "I've seen better plans on a cereal box."];
const REACT = {
  thommas: { punch: ["OW! What was that for?!", "Do that again. I dare you.", "Right. That's it. I'm keeping score."], insult: ["Wow. Okay.", "Says the guy who STINKS.", "I'll remember that."],
    sorry: ["...Fine. Apology accepted.", "Yeah, yeah. We're good."], snack: ["Ooh, crisps! We're good, Cheese."], angry: ["Leave me alone, Callum.", "Not now."] },
  marcus: { punch: ["Really? REALLY?", "I'm writing this down.", "Page 40 of the manual says no punching."], insult: ["Rude.", "Noted. And ignored.", "I'm putting that in my report."],
    sorry: ["Okay. Thanks.", "Apology logged."], snack: ["...Okay, these are good. Fine."], angry: ["I'm busy. Go away.", "Not talking to you."] }
};
function* gC2Talk(id) {
  const n = World.npcs[id], p = World.player; if (!n) return;
  const old = n.dir; faceTo(n, p); faceTo(p, n);
  const task = Story.tasks.find(t => !t.done && t.spot === 'npc:' + id && Story.avail(t));
  if (task) { yield* task.run(); Story.taskDone(task); C2.credit(5); n.dir = old; return; }
  const opts = ['Talk', 'Punch', 'Insult', 'Apologise']; if (C2.snacks > 0) opts.push(`Give snacks (${C2.snacks})`); opts.push('Leave');
  const c = yield ask('callum', `${NAME2[id]}  (anger ${C2.anger[id]}/100)`, opts), o = opts[c] || 'Leave';
  const R2 = REACT[id];
  if (o === 'Talk') {
    if (C2.anger[id] > 60) yield say(id, pick(R2.angry));
    else { const L = (DLG2[Story.day] || DLG2[4])[id], i = Story.talkIdx[id] || 0; Story.talkIdx[id] = i + 1; yield say(id, L[i % L.length]); }
  } else if (o === 'Punch') {
    sfx('hurt'); FX.doShake(4); Parts.add(n.x, n.y - 10, 8, ['#fff', '#ffd54f'], 50, 0.3);
    const dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy) || 1; for (let i = 0; i < 4; i++) moveActor(n, dx / d * 3, dy / d * 3);
    yield wait(0.2); yield say(id, R2.punch[Math.min(2, Math.floor(C2.anger[id] / 35))]); addAnger(id, 20);
  } else if (o === 'Insult') {
    yield say('callum', pick(INSULTS)); yield say(id, pick(R2.insult)); addAnger(id, 10);
  } else if (o === 'Apologise') {
    if (C2.apol[id] === Story.day) yield say(id, "You already said sorry today. Don't push it.");
    else { C2.apol[id] = Story.day; yield say('callum', 'Sorry, mate.'); yield say(id, pick(R2.sorry)); addAnger(id, -10); }
  } else if (o.startsWith('Give snacks')) {
    C2.snacks--; yield say(id, R2.snack[0]); addAnger(id, -15);
  }
  n.dir = old;
}
function* gC2Interact(n) {
  if (n.kind === 'npc' || n.kind === 'body') {
    const a = World.npcs[n.id];
    if (a && a.prop) { yield* (C2PROPS[a.prop] || function* () {})(a); return; }
    yield* gC2Talk(n.id); return;
  }
  yield* gC2Spot(n.id);
}

// ---------------- spots on the MASA Two and in the wreck ----------------
const FLAVOR2 = {
  reactor1: 'The reactor hums. MASA Two is newer than the old ship. Shinier. Same toast smell.', fuel_line: 'The fuel line. Do not lick.', engine_wires: 'All the wires look fine.',
  heat_vent: 'Warm air blows out of the vent. Something clicks deep inside it. Probably nothing.', bed_thommas: "Thommas's bunk. There's a drawing of a suitcase with a smiley face on it.",
  bed_marcus: "Marcus's bunk. Three copies of the MASA Two manual. All bookmarked.", kitchen: 'The kitchen. Someone has written CALLUM STINKS in ketchup.',
  fridge: 'Cheese. Lots of cheese. Someone at MASA thinks they are funny.', weapons: 'The weapons locker.', airlock_ctl: 'Airlock controls. There is a big red button. Do NOT press the big red button.',
  airwin: 'The outer hatch. Space is on the other side.', o2_scrub: 'The oxygen scrubbers are working.', breakers: 'All breakers are on.', fuel_pump: 'Fuel pump: standing by.',
  sink: 'You wash your hands. Thommas would be proud.', nav: 'Course locked: SATURN.', helm: 'Flight controls. Thommas has stuck a sticker on it that says "MINE".', comms: 'Comms are working.',
  chair: "The captain's chair. You sit in it. It squeaks.", status: null
};
const WRECK_FLAVOR = {
  bed_boyd: "Boyd's bunk. His headphones are still hanging on the hook.", bed_chris: "Christopher's bunk. A mug with CHRISTY on it is frozen to the shelf.",
  bed_anthony: "Anthony's bunk. A half-finished crossword. Only one answer is filled in: SATURN.", bed_ahmed: "Ahmed's bunk. The wall is covered in tiny scratched keys.",
  chess: "Boyd's chess game. Still set up. One piece has been moved into the shape of a key.", fridge: 'The fridge. Frozen solid. So is the cheese.',
  kitchen: 'Frost on everything. The space-toaster is still switched on.', fuel_gauge: 'FUEL: 0%.', reactor1: 'Dead. Cold.', reactor2: 'Dead. Cold.', podwin: "Through the window: the MASA Two, waiting. Thommas waves.",
  pod2: 'Escape pod 2. Still here.', nav: 'Course: SATURN. Course: SATURN. Course: KEYS.', systems: 'ALL SYSTEMS: K E Y S', comms: 'Static. And under the static... clicking.'
};
function* gC2Spot(id) {
  const S = Story, task = S.tasks.find(t => !t.done && t.spot === id && S.avail(t));
  if (task) { yield* gC2DoTask(task); return; }
  if (MAP.id === 'masa1') {
    if (id === 'bunk') { yield* gC2Photo(); return; }
    if (id === 'lab_samples') { yield* gC2Override(); return; }
    yield* inspect(id, 'callum', WRECK_FLAVOR[id] || 'Everything is covered in frost.'); return;
  }
  if (id === 'bunk') { yield* gBunk(); return; }
  if (id === 'status') { yield board(null, null, 'CREW STATUS'); return; }
  if (id === 'ammo_crate') {
    if (C2.flags.crateDay === S.day) { yield say('callum', 'Empty. MASA will restock it tomorrow.'); return; }
    if (!C2.hasBlaster) { yield say('callum', 'Ammo for the blasters. I should grab a blaster first.'); return; }
    C2.flags.crateDay = S.day; C2.ammo += 6; sfx('pickup'); UI.toast('+6 ammo', '#ffd54f'); return;
  }
  if (id === 'weapons' && !C2.hasBlaster) { yield* gC2GetBlaster(); return; }
  if (id === 'cupboard') {
    if (S.day >= 2 && C2.flags.noDeo) {
      const c = yield ask('callum', "The deodorant's in here. Thommas put it back. Very slowly.", ['Use it', 'Leave it']);
      if (c === 0) { C2.flags.noDeo = false; sfx('pickup'); yield say('callum', '*psssssht*'); yield say('marcus', "Oh thank goodness."); addAnger('marcus', -10); }
      return;
    }
    yield say('callum', S.day >= 2 ? 'Mugs, crisps, and a spare deodorant.' : 'Mugs and crisps. Thommas has labelled the crisps "DO NOT".'); return;
  }
  if (id === 'shower') {
    if (C2.flags.shower === S.day) { yield say('callum', "You're already squeaky clean."); return; }
    const c = yield ask('callum', 'Have a shower?', ['Yes', 'No']);
    if (c === 0) { C2.flags.shower = S.day; sfx('flicker'); yield say('callum', 'Ahhh. Space showers are mostly just mist. Still nice.'); if (C2.flags.noDeo) addAnger('marcus', -5); }
    return;
  }
  const f = FLAVOR2[id]; if (f) yield* inspect(id, 'callum', f);
}
function* gC2DoTask(task) {
  if (task.pre && !task.preDone) { task.preDone = true; yield* task.pre(); }
  if (task.kind === 'story' || task.kind === 'talk') { yield* task.run(); Story.taskDone(task); C2.credit(5); return; }
  const res = yield mini(task.kind, Object.assign({ title: task.text, day: Story.day }, task.opt || {}));
  if (res === 'win') { Story.taskDone(task); C2.credit(5); if (task.post) yield* task.post(); }
}
function* gC2GetBlaster() {
  const p = World.player; C2.hasBlaster = true; p.gun = true; Arms.set(['blaster']); Arms.give('laser'); sfx('pickup');
  UI.toast('Got your MASA blaster and a laser!', '#ffd54f');
  yield say('callum', 'My MASA blaster, and a laser rifle. They share the same ammo, so I should make every shot count.');
}
function* gC2Cooked() {
  yield say('callum', 'Dinner is served! Space cheese toasties.');
  addAnger('thommas', -15); addAnger('marcus', -15);
}
function* gC2StatusTut() {
  yield board(null, null, 'CREW STATUS');
  yield say('ship', "This screen shows everyone's status, the hull, and how angry the crew are with you.");
  yield say('ship', 'Tip: punching the crew makes them angry. Angry crew stop helping. Choose wisely.');
}
function* gC2Restock() {
  if (!C2.hasBlaster) yield* gC2GetBlaster();
  C2.ammo += 10; sfx('pickup'); UI.toast('+10 ammo', '#ffd54f');
  yield say('callum', "Full up. Something tells me I'm going to need it.");
}
function* gC2SuitcaseTalk() {
  yield* T2('callum', 'Thommas. The suitcase. What is actually in it?');
  yield* T2('thommas', 'Snacks.');
  yield* T2('callum', 'It moved across the cargo hold on its own.');
  yield* T2('thommas', '...Heavy snacks.');
  yield* T2('marcus', "I heard it say 'nine days'. Snacks don't talk, Thommas.");
  yield* T2('thommas', 'These ones do. Next question.');
}

// ---------------- props: the suitcase, hiding lockers, the recorder, the bridge door ----------------
SPR.hideLocker = mk(['kkkkkkkkkkkk', 'kggggggggggk', 'kgkkkkkkkkgk', 'kgkddddddkgk', 'kgkkkkkkkkgk', 'kggggggggggk', 'kggggggggggk', 'kggggyyggggk', 'kggggggggggk', 'kggggggggggk', 'kgkkkkkkkkgk', 'kgkddddddkgk', 'kgkkkkkkkkgk', 'kggggggggggk', 'kggggggggggk', 'kggggggggggk', 'kkkkkkkkkkkk'],
  { k: '#1b1d2d', g: '#607d8b', d: '#263238', y: '#cfd8dc' });
SPR.doorSign = mk(['kkkkkkkkkk', 'kyrrrrrryk', 'kyrkkkkryk', 'kyrrrrrryk', 'kkkkkkkkkk'], { k: '#111', y: '#fdd835', r: '#e53935' });
function prop(id, kind, tx, ty, img, label, extra = {}) { const a = makeActor(id, 'callum', tx, ty); Object.assign(a, { prop: kind, img, label }, extra); World.npcs[id] = a; return a; }
const C2PROPS = {
  suitcase: function* (a) {
    if (C2.flags.secretActive) { C2.flags.secretOpen = true; return; }
    const L = { 1: 'Heavy. Warm. Did it just move?', 2: "There's a tiny air hole cut in the side.", 3: 'You hear... chewing?', 4: "It whispers 'nine days'." };
    yield say('callum', L[Story.day] || L[4]);
    const c = yield ask('callum', 'Open it?', ['Open it', 'Leave it']);
    if (c === 0) {
      const t = World.npcs.thommas;
      yield say('thommas', "OI! Don't touch my suitcase!");
      if (t) { faceTo(t, World.player); }
      addAnger('thommas', 10);
    }
  },
  hide: function* (a) {
    const p = World.player; p.hidden = true; p.vis = false; Stealth.hiding = true; sfx('door');
    yield wait(0.3);
    yield until(() => Input.pressed('a') || Input.eatTap() || Stealth.caught);
    p.hidden = false; p.vis = true; Stealth.hiding = false; sfx('door');
  },
  bridgedoor: function* (a) {
    if (!Ship.blocked.has('30,10')) return;
    if (C2.brassKey) {
      yield say('callum', 'The bridge door is jammed... but there is a tiny keyhole.');
      yield say('callum', 'The brass key from Rock 19 fits PERFECTLY. That is not creepy at all.');
      yield* gC2OpenBridge(); return;
    }
    yield say('callum', 'The bridge door is jammed shut.');
    yield say('marcus', "(radio) There's a backup door override in the lab. The sample scanner, I think. Hurry.");
    Story.obj = 'Find the door override (Lab)'; Story.target = 'lab_samples';
  },
  recorder: function* (a) {
    if (C2.flags.gotRecorder) return;
    yield say('callum', 'The recorder. Wrapped in sleeping Keys. Gently... gently...');
    let r; do { r = yield mini('wires', { title: 'Rewire the recorder free (quietly!)' }); } while (r !== 'win');
    delete World.npcs.recorder; C2.flags.gotRecorder = true;
  }
};
function* gC2OpenBridge() {
  Ship.blocked.delete('30,10'); Ship.blocked.delete('30,11'); sfx('door'); FX.doShake(2);
  if (World.npcs.bridgedoor) World.npcs.bridgedoor.noTalk = true;
  Story.obj = 'Get the recorder (Bridge)'; Story.target = 'npc:recorder';
}
function* gC2Override() {
  if (!Ship.blocked.has('30,10')) { yield say('callum', 'The override already worked.'); return; }
  let r; do { r = yield mini('dial', { title: 'Crack the bridge door override' }); if (r !== 'win') return; } while (r !== 'win');
  yield say('ship', 'Bridge doors: unlocked.');
  yield* gC2OpenBridge();
}
function* gC2Photo() {
  const prev = Scene.bg; Scene.set('photo');
  yield say('none', 'Taped above your old bunk: the 2017 crew photo. Everyone is grinning.');
  yield say('none', "Look closer. On the hangar floor, behind Ahmed's boot... something small and key-shaped.");
  Scene.set(prev);
  yield say('callum', 'We were meant to be home in a week.');
  Ship.dark = false; sfx('flicker'); yield wait(0.15); Ship.dark = true; yield wait(0.2); Ship.dark = false; yield wait(0.1); Ship.dark = true;
  yield say('none', 'The reading light above the bunk switches on by itself. Then off again.');
}
Cut.photo = function (g, t, p) {
  R(g, 0, 0, W, H, '#05060f'); R(g, 50, 16, 220, 148, '#f5f0e6'); R(g, 60, 26, 200, 110, '#4a5a72'); R(g, 60, 106, 200, 30, '#6b7280');
  ['boyd', 'chris', 'anthony', 'ahmed', 'callum'].forEach((id, i) => blit(g, SPR[id].down[0], 72 + i * 38, 70, false, 2));
  blit(g, SPR.key, 214, 118); R(g, 60, 140, 200, 2, '#ccc');
};

// ---------------- the ship days ----------------
const C2DAYS = {
  1: { music: 'ship2', sub: 'Next stop: Saturn', npcs: { thommas: [34, 12, 'up'], marcus: [4, 10, 'down'] }, suitcase: [3, 15],
    tasks: [
      { id: 'a', spot: 'weapons', text: 'Get your blaster (Weapons Locker)', kind: 'story', run: gC2GetBlaster },
      { id: 'b', spot: 'nav', text: 'Enter the launch course code (Bridge)', kind: 'keypad' },
      { id: 'c', spot: 'kitchen', text: 'Cook dinner for the crew (Kitchen)', kind: 'catch', post: gC2Cooked },
      { id: 'd', spot: 'status', text: 'Check the crew status screen (Bridge)', kind: 'story', run: gC2StatusTut }],
    intro: function* () {
      yield say('ship', 'Good morning, Commander Cheese. Welcome aboard the MASA Two.');
      yield say('ship', 'Tip: walk up to Thommas or Marcus to talk to them. Or punch them. Your choice.');
    },
    events: [{ at: 0.5, fn: function* () { yield say('masa', 'MASA Two, this is MASA Control. The recorder is still beeping. Every eleven minutes, like clockwork.'); yield say('callum', 'Copy that, MASA.'); } }] },
  2: { music: 'ship2', sub: 'The deodorant incident', npcs: { thommas: [12, 4, 'down'], marcus: [14, 5, 'left'] }, suitcase: [5, 15],
    tasks: [
      { id: 'a', spot: 'o2_scrub', text: 'Reroute the oxygen pipes (Systems Room)', kind: 'pipes' },
      { id: 'b', spot: 'fuel_pump', text: 'Pump fuel into the tanks (Systems Room)', kind: 'pump', opt: { col: '#8bc34a' } },
      { id: 'c', spot: 'comms', text: "Tune in MASA's signal (Bridge)", kind: 'align' },
      { id: 'd', spot: 'ammo_crate', text: 'Restock your ammo (Weapons Locker)', kind: 'story', run: gC2Restock }],
    intro: function* () { yield* gC2Deodorant(); },
    events: [{ at: 0.45, fn: gC2BeepFaster }] },
  3: { music: 'tense', sub: 'Clean-up day', npcs: { thommas: [13, 4, 'down'], marcus: [5, 10, 'up'] }, suitcase: [2, 17],
    tasks: [
      { id: 'p1', spot: 'hull_cargo', text: 'Weld the hull breach (Cargo Hold)', kind: 'trace', problem: true, post: function* () { const f = FURN.find(q => q.id === 'hull_cargo'); if (f) { f.on = false; Ship.dirty = true; } } },
      { id: 'p2', spot: 'breakers', text: 'Stamp out the sparking breakers (Systems Room)', kind: 'whack', opt: { what: 'spark' }, problem: true },
      { id: 'a', spot: 'nav', text: 'Steady the navigation gyro (Bridge)', kind: 'balance' },
      { id: 'b', spot: 'npc:thommas', text: 'Ask Thommas about his suitcase', kind: 'talk', run: gC2SuitcaseTalk }],
    intro: function* () { const f = FURN.find(q => q.id === 'hull_cargo'); if (f) { f.on = true; Ship.dirty = true; } sfx('alarm'); yield say('ship', 'WARNING: HULL BREACH IN THE CARGO HOLD. BREAKERS TRIPPED.'); yield say('marcus', 'The Keys tore the place up. Fix the breach before we lose more air!'); } },
  4: { music: 'tense', sub: 'Something scratched the fuel line', npcs: { thommas: [35, 15, 'left'], marcus: [17, 17, 'up'] }, suitcase: [4, 15],
    tasks: [
      { id: 'p1', spot: 'fuel_line', text: 'Seal the fuel leak (Engine Room)', kind: 'fill', opt: { col: '#8bc34a', z0: 0.66, z1: 0.8, rate: 0.42 }, problem: true },
      { id: 'p2', spot: 'o2_scrub', text: 'Find the clogged filters (Systems Room)', kind: 'scan', problem: true },
      { id: 'a', spot: 'comms', text: 'Send a report to MASA (Bridge)', kind: 'simon', opt: { len: 5 } }],
    intro: function* () {
      sfx('alarm'); yield say('ship', 'WARNING: FUEL LEAK IN THE ENGINE ROOM.');
      yield say('marcus', C2.flags.io ? 'Those Keys on Io scratched up our fuel line. Seal it, Callum!' : 'Something scratched the fuel line overnight. Key-shaped scratches. Seal it!');
    } }
};
const TRAVEL2 = { 1: '1.4 billion km to Saturn', 2: '1.2 billion km to go', 3: '900 million km to go', 4: '500 million km to go', 5: 'Saturn' };
function setupC2Ship(day, px = 10, py = 3) {
  const S = Story; S.day = day; S.clock = 480; S.dayDone = false; S.tasks = []; S.events = []; S.roomTrig = {}; S.talkIdx = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = null; S.mode = null; S.zeroG = false;
  useMap('masa2'); Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.damaged = false; Ship.blocked.clear(); Ship.dirty = true;
  const br = FURN.find(q => q.id === 'hull_cargo'); if (br) br.on = false;
  Combat.stop(); Stealth.stop(); Parts.list = []; World.reset();
  World.player = makeActor('player', 'callum', px, py, 'down');
  if (C2.hasBlaster) { World.player.gun = true; Arms.rockets = C2.rockets || 0; Arms.set(C2.guns && C2.guns.length ? C2.guns : ['blaster', 'laser']); }
  C2.resetStatus();
  const D = C2DAYS[Math.min(4, Math.max(1, day))];
  for (const id in D.npcs) World.npcs[id] = makeActor(id, id, ...D.npcs[id]);
  if (!C2.flags.meshachOut) prop('suitcase', 'suitcase', ...D.suitcase, SPR.suitcase.portrait, 'Suitcase');
  World.snapCam();
}
function* gC2Travel(n, extra = {}) {
  Scene.set('space2', Object.assign({ day: n, caption: `DAY ${n}`, sub: TRAVEL2[n] }, extra)); Music.play(n >= 3 ? 'tense' : 'ship2');
  yield fadeIn(0.8); yield wait(2.4); yield fadeOut(0.6);
}
function* gC2Day(n) {
  if (n > 4) { yield* gC2Arrive(false); return; }
  Story.checkpoint('day', { day: n });
  yield* gC2Travel(n);
  const D = C2DAYS[n];
  setupC2Ship(n); Scene.set('ship'); Story.hud = true; Story.mode = 'day'; Story.clockOn = true; Music.play(D.music);
  for (const t of D.tasks) Story.tasks.push(Object.assign({ done: false }, t));
  Story.events = (D.events || []).map(e => Object.assign({ fired: false }, e));
  yield fadeIn(0.6);
  yield banner(`DAY ${n}`, D.sub, 2.2);
  if (D.intro) yield* D.intro();
  yield freeRoam(() => Story.dayDone || secretReady() || C2.hull <= 0);
  if (secretReady()) { yield* gC2Secret(); return; }
  Story.clockOn = false; Story.mode = null; Story.hud = false;
  for (const t of Story.tasks) if (t.problem && !t.done) C2.damage(8, 'unfixed: ' + t.text.replace(/ \(.*\)/, ''));
  if (C2.hull <= 0) { yield* gC2HullFail(); return; }
  yield fadeOut(1);
  if (n === 2) { if (!(yield* gC2KeyFight(1))) return; }
  if (n === 4) { if (!(yield* gC2KeyFight(2))) return; }
  if (C2.hull <= 0) { yield* gC2HullFail(); return; }
  FX.fadeTo(0, 0.01); Scene.set('black'); C2.status.callum = 'sleeping';
  Music.play(n >= 3 ? 'tense' : 'ship2');
  yield board(null, null, `DAY ${n} COMPLETE`); C2.status.callum = 'alive';
  FX.fadeTo(1, 0.01);
  if (n === 2) yield* gC2Stop('mars');
  if (n === 3) { yield* gC2Flight('belt', 'Fly through the asteroid belt', 30); yield* gC2Stop('rock19'); yield* gC2Stop('io'); }
  if (C2.hull <= 0) { yield* gC2HullFail(); return; }
  yield* gC2Day(n + 1);
}
function* gC2HullFail() {
  Combat.stop(); Stealth.stop(); Story.hud = false; Story.clockOn = false; Music.play('bad');
  yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.4);
  sfx('explode'); yield say('none', 'The MASA Two groans... creaks... and breaks apart.');
  yield say('none', 'Too much damage. Keep the hull patched!');
  const c = yield ask('none', 'Try again?', ['Retry from the last checkpoint', 'Back to title']);
  if (c === 0) Game.cont2(); else Game.toTitle();
}

// ---------------- events ----------------
function* gC2Deodorant() {
  const p = World.player, t = World.npcs.thommas, m = World.npcs.marcus;
  faceTo(t, p); faceTo(m, p); faceTo(p, t);
  yield say('none', 'Thommas walks in holding a can of deodorant.');
  yield* T2('thommas', 'Found this in the cupboard. Want it?');
  yield* T2('marcus', 'Take it, Callum. You stink.');
  yield* T2('callum', 'I do not stink.');
  yield* T2('marcus', "The air filter's been whining since we launched.");
  const c = yield ask('callum', 'Take the deodorant?', ['Take it', 'No']);
  if (c === 0) {
    C2.flags.noDeo = false; sfx('pickup'); yield say('callum', '*psssssht*'); yield* T2('marcus', 'Thank you.'); addAnger('marcus', -10); addAnger('thommas', -5);
  } else {
    C2.flags.noDeo = true; yield* T2('thommas', '...Your loss.'); yield say('none', 'Thommas puts the can back in the cupboard. Very. Slowly.');
    yield* T2('marcus', "Unbelievable."); addAnger('marcus', 10);
  }
}
function* gC2BeepFaster() {
  Music.play('tense'); const p = World.player;
  yield say('marcus', '(radio) Callum. You need to hear this.');
  for (let i = 0; i < 4; i++) { Snd.tone(1000, 0.1, 'sine', 0.15); yield wait(0.35); }
  yield say('marcus', "It's the recorder. It was beeping every eleven minutes. Now it's every eleven SECONDS.");
  yield say('callum', 'Since when?');
  yield say('marcus', 'Since we launched.');
  sfx('scratch'); Ship.dark = true; yield wait(0.25); Ship.dark = false;
  yield say('none', 'Somewhere inside the walls, something clicks back.');
  yield say('thommas', "(radio) It's probably f-");
  yield say('callum', 'THOMMAS.');
  Music.play('ship2');
}

// ---------------- Key attacks on the MASA Two ----------------
const C2VENTS = [[3, 7], [4, 14], [12, 10], [26, 11], [11, 16], [19, 4], [22, 17], [33, 16]];
function* gC2KeyFight(num) {
  const cfg = num === 1 ? { dur: 45, max: 8, rate: t => Math.max(0.9, 2.2 - t * 0.03), enemyHp: 3, dmg: 6 }
    : num === 2 ? { dur: 55, max: 11, rate: t => Math.max(0.6, 1.8 - t * 0.025), enemyHp: 4, dmg: 10 }
    : { dur: 45, max: 12, rate: t => Math.max(0.55, 1.5 - t * 0.02), enemyHp: 4, dmg: 8 };
  for (;;) {
    setupC2Ship(Story.day, 20, 10);
    World.npcs.thommas = makeActor('thommas', 'thommas', 37, 12, 'left'); World.npcs.marcus = makeActor('marcus', 'marcus', 37, 16, 'left');
    if (!C2.hasBlaster) { C2.hasBlaster = true; World.player.gun = true; Arms.set(['blaster', 'laser']); }
    if (C2.ammo < 15) C2.ammo = 15;
    Scene.set('ship'); Ship.red = true; Story.hud = true; Story.clockLabel = num === 3 ? 'THE TRIP HOME' : `DAY ${Story.day}  NIGHT`; Story.obj = 'Fight off the Keys!'; Story.target = null;
    Music.play('danger'); FX.fadeTo(0, 0.5); yield wait(0.5);
    yield banner(`KEY ATTACK ${num === 3 ? 5 : num}`, num === 1 ? 'They came out of the vents' : num === 2 ? 'They followed the signal' : 'They followed you home', 2);
    sfx('alarm'); yield say('ship', 'INTRUDERS. INTRUDERS. KEYS IN THE VENTS.');
    yield say('callum', num === 1 ? "Rule one: don't touch anything that looks like a key. Rule two: SHOOT anything that looks like a key!" : 'Not again!');
    UI.toast(Input.touch ? 'Hold FIRE to shoot. Watch your ammo!' : 'Hold A (Z / Space) to shoot. Watch your ammo!', '#ffd54f');
    Combat.start({ armed: true, weapon: 'blaster', hp: 6, dur: cfg.dur, durLabel: 'FIGHT OFF THE KEYS', spawns: C2VENTS, max: cfg.max, rate: cfg.rate, enemyHp: cfg.enemyHp, heartChance: 0.12, speedMul: C2.brassKey ? 1.15 : 1 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result, left = Combat.en.length; Combat.stop(); Ship.red = false; Story.hud = false; Story.obj = null;
    if (res === 'time') {
      sfx('win'); yield say('ship', 'Intruders gone. Damage report incoming.');
      C2.damage(cfg.dmg + left * 2, 'Key attack');
      yield fadeOut(0.8); return true;
    }
    yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.3); Music.play('bad');
    yield say('none', 'The Keys overwhelmed Callum...');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']);
    if (c !== 0) { Game.toTitle(); return false; }
    FX.fadeTo(1, 0.01);
  }
}

// ---------------- flying ----------------
function* gC2Flight(theme, title, dur) {
  Scene.set('space2', { day: Story.day }); Music.play(theme === 'swarm' || theme === 'rings' ? 'danger' : 'ship2'); yield fadeIn(0.5);
  let self = true;
  if (theme !== 'swarm') {
    const c = yield ask('thommas', theme === 'rings' ? "The rings are full of ice. And Keys. Want me to fly?" : 'Tricky bit coming up. Want me to fly?', ["I'll fly it", 'You fly, Thommas']);
    self = c === 0;
    if (self && C2.flags.thommasFlew) addAnger('thommas', 5);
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
    if (r === 'win') break;
    if (C2.hull <= 0) break;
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
  Scene.set('space2', { day: Story.day, planet: where === 'mars' ? 'mars' : where === 'io' ? 'jupiter' : null }); Music.play('planet'); yield fadeIn(0.5);
  const c = yield ask(Q[0], Q[1], [Q[2], 'Keep flying']);
  yield fadeOut(0.5);
  if (c !== 0) return;
  if (where === 'mars') yield* gC2Mars(); else if (where === 'rock19') yield* gC2Rock19(); else yield* gC2Io();
}
function* gC2Mars() {
  Scene.set('mars', {}); Music.play('planet'); yield fadeIn(0.8);
  yield banner('MARS', 'The circling rover', 2);
  yield* T2('marcus', "That rover's been dead since 2012.");
  yield* T2('callum', "Doesn't look dead. It's driving in circles. From up here the tracks look like... a giant key.");
  let r; do { r = yield mini('timing', { title: 'Catch the rover and download its camera', speed: 1.05, need: 3 }); } while (r !== 'win' && r !== 'quit');
  if (r === 'win') {
    yield say('none', "The rover's last photo: the 2017 ship flying overhead on its way to Saturn...");
    yield say('none', '...with something small and gold clinging to its hull.');
    C2.credit(10);
  }
  Scene.p.storm = true; Music.play('tense'); sfx('rumble');
  yield say('none', 'A dust storm rolls in. Something tall walks through it.');
  yield* T2('callum', 'Marcus... is that on your scanner?');
  yield* T2('marcus', 'Nothing on the scanner.');
  yield* T2('callum', 'Then what is THAT?');
  yield wait(1); Scene.p.storm = false;
  yield* T2('marcus', "Gone. Let's grab the fuel cells and leave. Now.");
  C2.hull = Math.min(100, C2.hull + 6); UI.toast('Fuel cells: +6 hull repairs', '#69f0ae'); C2.flags.mars = true;
  yield fadeOut(0.8);
}
function* gC2Rock19() {
  Scene.set('rock19', {}); Music.play('planet'); yield fadeIn(0.8);
  yield banner('ROCK 19', 'The vending machine', 2);
  yield* T2('callum', 'Who puts a vending machine on an asteroid?');
  yield* T2('thommas', "Don't care. I'm getting crisps.");
  yield mini('shop', {});
  if (C2.brassKey && !C2.flags.keyLine) { C2.flags.keyLine = true; yield* T2('callum', "A brass key. It's warm. Rule one says don't touch keys...", '...but it might open something on the 2017 ship. Keeping it.'); }
  C2.flags.rock = true; yield fadeOut(0.8);
}
function* gC2Io() {
  Scene.set('io', { dark: true }); Music.play('tense'); yield fadeIn(0.8);
  yield banner('IO', 'Relay Station Io-7', 2);
  yield say('none', 'The station is dark. The control room is empty. The chief\'s chair is still spinning slowly.');
  yield say('none', 'Her log: "Day 31. The signal from Saturn is getting faster. So are the clicks."');
  yield say('none', 'A locker rattles. Inside: technician Olly Voss, shaking.');
  yield say('olly', "You're real? You're actually real?");
  yield* T2('callum', "MASA. We're getting you out.");
  yield say('olly', 'They came out of the vents. Dana got everyone else into the escape pods. I missed mine.');
  sfx('keys'); yield say('keys', '*click... click... click...*');
  yield* T2('callum', 'Marcus, hold the doors! Olly, to the last pod!');
  let r; do { r = yield mini('whack', { title: 'Smack the Keys off the doors while Olly runs!', what: 'key', need: 10 }); } while (r !== 'win' && r !== 'quit');
  Scene.p.pod = true; Scene.p.podx = 230; Scene.p.pody = 110; sfx('rumble');
  yield tween(Scene.p, { podx: 340, pody: 20 }, 2.2);
  yield say('none', 'The pod launches with Olly inside, waving, on its way to Earth.');
  C2.credit(10); C2.ammo += 10; UI.toast('Station ammo: +10', '#ffd54f'); C2.flags.io = true;
  yield say('olly', 'Wait! Take this. Dana built it for the Keys. It freezes them solid.'); Arms.give('freeze');
  yield say('none', "Back at the docking port, the lights die. When they come back on, there are key-shaped scratches all over the MASA Two's fuel line.");
  yield fadeOut(0.8);
}

// ---------------- Saturn: the rings, the wreck, the chase ----------------
function* gC2Arrive(fromSave) {
  C2.flags.pastSecret = true; Story.day = 5;
  Story.checkpoint('arrive');
  yield* gC2Travel(5, { caption: 'DAY 5', sub: 'Saturn' });
  Scene.set('rings', { wx: 230 }); Music.play('tense'); yield fadeIn(0.8);
  yield* T2('marcus', 'There it is. The 2017 ship.');
  yield* T2('callum', 'MASA-1...');
  yield fadeOut(0.5);
  yield* gC2Flight('rings', 'Key attack 3: through the rings', 32);
  if (C2.hull <= 0) { yield* gC2HullFail(); return; }
  Scene.set('rings', { wx: 180, ship: true, sx: 70, sy: 96 }); Music.play('tense'); yield fadeIn(0.6);
  yield* T2('thommas', "I'll keep her steady out here. If anything goes wrong, I'm coming in.");
  yield* T2('callum', 'If anything goes wrong, you fly home.');
  yield* T2('thommas', "Yeah, I heard you. I'm coming in.");
  yield* T2('marcus', "I'll open what I can from here. The rest is on you.");
  yield fadeOut(0.6);
  yield* gC2Wreck(false);
}
function setupWreck() {
  const S = Story; S.day = 5; S.tasks = []; S.events = []; S.roomTrig = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = 'THE 2017 SHIP'; S.mode = null; S.zeroG = false; S.clockOn = false;
  useMap('masa1'); Ship.pod1 = false; Ship.pod2 = true; Ship.damaged = true; Ship.dark = true; Ship.frost = true; Ship.red = false; Ship.blocked.clear(); Ship.dirty = true;
  Ship.blocked.add('30,10'); Ship.blocked.add('30,11');
  Combat.stop(); Stealth.stop(); Parts.list = []; World.reset();
  World.player = makeActor('player', 'callum', 4, 19, 'up');
  C2.resetStatus(); C2.status.callum = 'sneaking'; C2.flags.gotRecorder = false;
  prop('bridgedoor', 'bridgedoor', 29, 10, SPR.doorSign, 'Bridge door', { reach: 24 });
  prop('recorder', 'recorder', 34, 15, SPR.recorder, 'Flight recorder', { reach: 16 });
  for (const [i, tx] of [[1, 12], [2, 19], [3, 27]].map(v => v)) prop('hide' + i, 'hide', tx, 9, SPR.hideLocker, 'Hide', { reach: 14 });
  prop('hide4', 'hide', 17, 15, SPR.hideLocker, 'Hide', { reach: 14 }); prop('hide5', 'hide', 8, 13, SPR.hideLocker, 'Hide', { reach: 14 });
  prop('hide6', 'hide', 15, 12, SPR.hideLocker, 'Hide', { reach: 14 }); prop('hide7', 'hide', 23, 12, SPR.hideLocker, 'Hide', { reach: 14 }); prop('hide8', 'hide', 21, 6, SPR.hideLocker, 'Hide', { reach: 14 });
  const P = (tx, ty) => ({ x: tx * TS + 8, y: ty * TS + 12 });
  Stealth.start([
    { path: [P(11, 10), P(28, 10), P(28, 11), P(11, 11)], spd: C2.brassKey ? 20 : 17 },
    { path: [P(24, 6), P(27, 3), P(21, 3)], spd: 14 },
    { path: [P(11, 3), P(17, 3), P(17, 5), P(11, 5)], spd: 16 },
    { path: [P(11, 16), P(17, 16), P(17, 19), P(11, 19)], spd: 17 },
    { path: [P(32, 14)], sleep: true }, { path: [P(36, 14)], sleep: true }, { path: [P(34, 17)], sleep: true }
  ]);
  World.snapCam();
}
function* gC2Wreck(fromSave) {
  Story.ch = 2; Story.checkpoint('wreck');
  setupWreck(); Scene.set('ship'); Music.play('stealth'); yield fadeIn(0.8);
  yield banner('THE 2017 SHIP', 'Sneak to the recorder', 2.2);
  yield* T2('callum', "It's exactly how I left it. Just... colder.");
  yield say('marcus', "(radio) The recorder's signal is coming from the bridge. Stay out of the Keys' way.");
  UI.toast("Don't let the red bar fill. Hide in lockers!", '#ffd54f');
  Story.hud = true; Story.obj = 'Get to the bridge'; Story.target = 'npc:bridgedoor';
  yield freeRoam(() => C2.flags.gotRecorder || Stealth.caught);
  if (Stealth.caught) { yield* gC2Caught(); return; }
  // the recorder plays its last log
  Music.stop(); C2.status.callum = 'alive';
  yield say('none', 'The recorder comes loose. It beeps once and plays a final log.');
  yield say('recorder', "(Ahmed, 2017) If you're hearing this, you took it. It's not a recorder any more. It's the LOCK.");
  yield say('recorder', '(Ahmed, 2017) Take it out of the rings... and they ALL wake up.');
  sfx('keys'); FX.doShake(4); Ship.red = true;
  yield say('none', 'The beeping stops. Every Key on the ship opens its eyes.');
  Stealth.wake(); Music.play('danger');
  for (let i = 0; i < 2; i++) Stealth.keys.push({ x: (34 + i) * TS + 8, y: 19 * TS + 12, path: [{ x: 0, y: 0 }], i: 0, spd: rnd(30, 34), sleep: false, wait: 0, anim: 0, spot: 0 });
  Story.obj = 'RUN! Back to the engine room!'; Story.target = { x: 4 * TS + 8, y: 18 * TS + 12 };
  yield freeRoam(() => (World.player.x < 21 * TS && roomAt(World.player.x, World.player.y) === 'corridor') || Stealth.caught);
  if (Stealth.caught) { yield* gC2Caught(); return; }
  // the tether snags... and Thommas comes in
  const p = World.player; Story.hud = false;
  yield say('callum', "My tether's stuck!");
  for (const k of Stealth.keys) { if (dist(k.x, k.y, p.x, p.y) > 70) { const a = rnd(0, TAU); k.x = p.x + Math.cos(a) * 40; k.y = p.y + Math.sin(a) * 20; } }
  yield wait(0.6);
  yield say('callum', 'Thommas, fly HOME!');
  sfx('explode'); FX.doFlash('#fff', 1); FX.doShake(9); Stealth.stop();
  Parts.add(p.x, p.y - 30, 50, ['#cfd8dc', '#ff9800', '#ffd54f', '#fff'], 120, 1.2);
  yield wait(1.2);
  yield say('none', "CRASH. The wall caves in. The nose of the MASA Two is poking through the hole.");
  yield* T2('thommas', "(radio) You said don't touch anything that looks like a key. You never said don't RAM anything that looks like a key.");
  yield* T2('marcus', '(radio) I take back everything I ever said about your flying. GET IN!');
  yield fadeOut(0.6);
  yield* gC2Swarm(false);
}
function* gC2Caught() {
  Stealth.stop(); Story.hud = false; Music.play('bad');
  sfx('keys'); FX.doFlash('#ff0000', 0.8); FX.doShake(6);
  yield say('keys', 'KEYS KEYS KEYS!');
  yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.3);
  yield say('none', 'The Keys got Callum.');
  const c = yield ask('none', 'Try again?', ['Retry the 2017 ship', 'Back to title']);
  if (c === 0) Game.restart(gC2Wreck, true); else Game.toTitle();
}
function* gC2Swarm(fromSave) {
  Story.ch = 2; Story.checkpoint('swarm');
  Scene.set('rings', { wx: 180, ship: true, sx: 70, sy: 96 }); Music.play('danger'); FX.fadeTo(0, 0.4); yield wait(0.4);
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
  setupC2Ship(5, 5, 15); Story.clockLabel = 'CARGO HOLD';
  const p = World.player; p.dir = 'left';
  World.npcs.thommas = makeActor('thommas', 'thommas', 6, 13, 'left'); World.npcs.marcus = makeActor('marcus', 'marcus', 6, 18, 'left');
  delete World.npcs.suitcase; prop('suitcase', 'suitcase', 2, 16, SPR.suitcase.portrait, '', { noTalk: true });
  World.snapCam(); Scene.set('ship'); Music.play('tense'); yield fadeIn(0.6);
  sfx('scratch'); yield wait(0.8);
  yield* T2('marcus', 'What was that?');
  const m = makeActor('meshach', 'meshach', 2, 15, 'right'); World.npcs.meshach = m; Parts.add(m.x, m.y - 8, 16, ['#ce93d8', '#fff'], 50, 0.5); sfx('door');
  C2.status.meshach = 'awake'; C2.flags.meshachOut = true;
  yield say('none', 'A man unfolds out of the suitcase, very slowly, and cracks his neck.');
  yield say('meshach', 'Nine days, Thommas.');
  yield* T2('thommas', 'Meshach! I was gonna let you out!');
  yield say('meshach', 'Nine. Days.');
  yield* T2('marcus', 'WHO is that?');
  yield* T2('thommas', "He's... backup.");
  yield say('meshach', 'Backup gets fed. Backup gets a seat.');
  yield moveTo(m, at(4, 14).x, at(4, 14).y, 80); sfx('pickup'); p.gun = false;
  C2.status.thommas = C2.status.marcus = C2.status.callum = 'unarmed';
  yield board('takes all the guns', 'meshach');
  yield* T2('callum', 'Meshach, put the guns down-');
  yield say('meshach', 'Somebody owes me nine days of snacks.');
  if (C2.flags.noDeo) yield say('meshach', 'And mate. You STINK.');
  for (;;) {
    const bx = m.x, by = m.y; delete World.npcs.meshach; World.npcs.thommas.noTalk = true; World.npcs.marcus.noTalk = true;
    Music.play('meshach'); Story.hud = false;
    UI.toast('Dodge his blasts while Marcus hacks the gravity!', '#ffd54f');
    const keepGuns = C2.guns && C2.guns.length ? C2.guns.slice() : ['blaster', 'laser'], keepR = C2.rockets || 0; C2.flags.keepGuns = keepGuns; C2.flags.keepR = keepR;
    Combat.start({ armed: false, weapon: 'blaster', freeAmmo: true, hp: 7, boss: true, bossType: 'meshach', bossName: 'MESHACH', bx, by, bossHp: 70, hackTime: 15, spawns: [], max: 0, heartChance: 0 });
    if (C2.flags.noDeo) Combat.cfg.hackTime = 18;
    yield freeRoam(() => Combat.over);
    const res = Combat.result, mx = Combat.boss ? Combat.boss.x : bx, my = Combat.boss ? Combat.boss.y : by; Combat.stop();
    Arms.rockets = C2.flags.keepR || 0; Arms.set(C2.flags.keepGuns || ['blaster', 'laser']);
    if (res === 'team') { m.x = clamp(mx, at(2, 13).x, at(6, 19).x); m.y = clamp(my, at(2, 13).y, at(6, 19).y); World.npcs.meshach = m; break; }
    Music.play('bad'); yield say('none', 'Meshach wins this round.');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']);
    if (c !== 0) { Game.toTitle(); return; }
    Object.assign(p, at(5, 15)); p.gun = false; Object.assign(m, at(4, 14)); World.npcs.meshach = m; C2.status.callum = 'unarmed';
  }
  // team attack
  Story.zeroG = false; Music.play('meshach');
  yield* T2('callum', 'Everyone together!');
  const angry = ['thommas', 'marcus'].filter(id => C2.anger[id] > 60);
  if (angry.length) yield say(angry[0], angry.length > 1 ? "We're not helping you, Callum. Not after everything." : `Do it yourself, Callum. I'm still angry.`);
  const zw = angry.length === 0 ? 0.2 : angry.length === 1 ? 0.13 : 0.09;
  let r; do { r = yield mini('timing', { title: angry.length ? 'TEAM ATTACK (not much of a team...)' : 'TEAM ATTACK!', speed: 1.0, need: 3, zw }); } while (r !== 'win');
  sfx('explode'); FX.doFlash('#fff', 1); FX.doShake(8); Parts.add(m.x, m.y - 10, 40, ['#ce93d8', '#fff', '#ffd54f'], 110, 1);
  m.dead = true; C2.status.meshach = 'knocked out';
  C2.status.thommas = C2.status.marcus = 'alive'; C2.status.callum = 'alive';
  yield wait(1); Music.play('sad');
  yield board(null, 'meshach');
  m.dead = false; m.dir = 'right';
  yield say('meshach', 'Can I at least have a seat?');
  const c = yield ask('callum', 'What do we do with Meshach?', ['Give him a seat', 'Open the airlock']);
  if (c === 0) {
    yield* T2('thommas', 'You can have mine.');
    yield say('meshach', '...Thanks, Thommas. Still mad about the nine days.'); C2.flags.meshachSeat = true;
  } else {
    yield* T2('thommas', 'Mate. You shot the ship.');
    yield* T2('callum', 'Open the airlock.');
    yield say('meshach', 'Wait. Wait. WAIT-');
    yield fadeOut(0.5); Scene.set('fling'); Music.play('victory'); yield fadeIn(0.4);
    yield say('none', 'flings Meshach out the ship');
    C2.status.meshach = 'in space'; yield wait(1.5);
    yield fadeOut(0.5); Scene.set('ship'); yield fadeIn(0.4);
    yield* T2('thommas', '...Should we go back for him?');
    yield* T2('callum', 'No.'); yield* T2('marcus', 'No.');
  }
  Music.play('tense');
  yield say('none', 'The recorder sits in Callum\'s hands. It has started beeping again.');
  const e = yield ask('callum', 'What do we do with the recorder?', ['Throw it back into the nest', 'Copy it, then throw it back', 'Keep it']);
  if (e === 0) yield* gC2Good(); else if (e === 1) yield* gC2Alt(); else yield* gC2Bad();
}

// ---------------- endings ----------------
function* gC2PostCredits() {
  Scene.set('black'); Music.play('bad'); FX.fadeTo(0, 0.4);
  yield say('none', "Meanwhile, in Saturn's rings, a figure floats in the dark. A key-shaped visor flickers back on.");
  yield say('keyahmed', 'See you next time, Cheese.');
  yield fadeOut(0.8);
}
function* gC2Good() {
  yield fadeOut(0.8); Scene.set('rings', { wx: 180, ship: true, sx: 60, sy: 90 }); Music.play('tense'); yield fadeIn(0.6);
  yield say('none', 'The MASA Two swings back past the wreck. Callum throws the recorder through the hole, straight into the nest.');
  yield say('none', 'The Keys go still. The wreck\'s last light goes dark.');
  yield* T2('marcus', 'So we flew all the way to Saturn to put something back exactly where we found it.');
  yield* T2('callum', "Best mission MASA's ever had.");
  yield fadeOut(0.8);
  Scene.set('hq', { crew: C2.flags.meshachSeat ? ['callum', 'thommas', 'marcus', 'meshach'] : ['callum', 'thommas', 'marcus'] }); Music.play('victory'); yield fadeIn(0.8);
  yield say('masa', 'Welcome home. Did you retrieve the recorder?');
  yield* T2('callum', "We retrieved ourselves. That'll do.");
  yield* T2('thommas', 'Can I name the next ship?');
  yield* T2('callum', 'No.'); yield* T2('marcus', 'No.');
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
  yield* T2('marcus', "Callum. If these are right, they're not at Saturn.");
  yield* T2('callum', 'Then where are they?');
  yield fadeOut(1);
  unlock2('alt'); Music.play('bad');
  yield endCard('ALTERNATE ENDING', '2019 ending 2 of 4: Still out there', '#80deea');
  yield* gC2PostCredits(); Game.openCredits(true, 2);
}
function* gC2Bad() {
  yield fadeOut(0.8); Scene.set('space2', { day: 4 }); Music.play('tense'); yield fadeIn(0.6);
  yield say('none', 'Callum keeps the recorder. The MASA Two turns for Earth.');
  yield say('none', 'Day 3 of the trip home. Every locker on the ship clicks open on its own, one after another.');
  yield* T2('thommas', 'Did someone touch a key?');
  yield fadeOut(0.6);
  if (!(yield* gC2KeyFight(3))) return;
  Scene.set('hq', { crew: [], box: true }); Music.play('bad'); FX.fadeTo(0, 0.8); yield wait(0.8);
  yield say('none', 'MASA HQ, a week later. The recorder sits on a desk in a dark lab, under a sign that says MISSION SUCCESS.');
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
  yield say('none', 'Thommas goes quiet. He puts down whatever he was holding and walks off toward the cargo hold.');
  FX.doFlash('#fff', 0.8);
  const cal = makeActor('callum', 'callum', 0, 0, p0.dir); cal.x = p0.x; cal.y = p0.y; World.npcs.callum = cal; cal.noTalk = true;
  const th = makeActor('player', 'thommas', 0, 0, 'down'); th.x = T0 ? T0.x : p0.x + 16; th.y = T0 ? T0.y : p0.y; delete World.npcs.thommas; World.player = th;
  yield banner('NOW PLAYING AS', 'THOMMAS M.', 2.4);
  Story.hud = true; Story.clockLabel = 'SECRET'; Story.obj = 'Go to the suitcase (Cargo Hold)'; Story.target = 'npc:suitcase';
  yield freeRoam(() => C2.flags.secretOpen);
  Story.hud = false;
  const s = World.npcs.suitcase;
  yield say('thommas', 'Meshach. It\'s time.');
  const m = makeActor('meshach', 'meshach', 0, 0, 'right'); m.x = s.x + 14; m.y = s.y; World.npcs.meshach = m; sfx('door');
  C2.status.meshach = 'awake';
  yield say('none', 'A man unfolds out of the suitcase, very slowly, and cracks his neck.');
  yield say('meshach', 'Is it the one who stinks?');
  yield say('thommas', "It's the one who stinks.");
  let r; do { r = yield mini('fill', { title: 'Hold the cargo hold door shut! (Callum is hammering on it)', col: '#ff7043', z0: 0.6, z1: 0.84, rate: 0.45 }); } while (r !== 'win');
  yield fadeOut(0.4); Scene.set('black'); FX.fadeTo(0, 0.2); Music.play('meshach');
  for (let i = 0; i < 6; i++) { sfx('hurt'); FX.doShake(5); yield wait(0.28); }
  yield say('none', 'Meshach batters Callum in a big cartoon dust cloud. Stars. Boots. One flying can of deodorant.');
  C2.status.callum = 'in space';
  yield fadeOut(0.3); Scene.set('outside', { deo: true }); Music.play('victory'); yield fadeIn(0.6);
  yield say('none', 'Callum floats past the window, still tethered to the hull. Very battered. Marcus walks in.');
  yield* T2('marcus', "Where's Callum?");
  yield* T2('thommas', 'Outside.');
  yield say('meshach', '*psssssht* Smells better in here already.');
  yield say('masa', 'MASA Two, where is your commander?');
  yield* T2('thommas', 'Getting some air.');
  yield fadeOut(1);
  unlock2('secret'); Music.play('victory');
  yield endCard('SECRET ENDING', '2019 ending 4 of 4: Fresh air', '#ce93d8');
  Game.openCredits(true, 2);
}

// ---------------- the start: MASA HQ briefing + launch ----------------
function* gC2Briefing() {
  Story.ch = 2; Story.day = 1; Story.checkpoint('briefing');
  Scene.set('briefing', { beep: true }); Music.play('tense'); yield fadeIn(1);
  yield banner('MASA HQ', 'March 2019. Two years after the incident.', 2.6);
  yield* T2('masa', 'Three weeks ago, the flight recorder from the 2017 ship switched itself back on.');
  yield* T2('marcus', 'Switched itself on. After two years. With no power.');
  yield* T2('masa', "It's sending one beep every eleven minutes. Nobody has been near that ship since 2017.");
  yield* T2('thommas', 'So something out there turned it on. Brilliant. When do we leave?');
  yield* T2('callum', "Three rules. We don't touch anything that looks like a key. We don't go through any door that's already open.", 'And nobody says "it\'s probably fine."');
  yield* T2('thommas', "It's probably-");
  yield* T2('callum', 'Thommas.');
  yield* T2('masa', "Get to the wreck, pull the recorder, come home. That's the whole mission.");
  yield* T2('callum', 'That was the whole mission last time too.');
  Scene.p.suitcase = true; Scene.p.sx = 330; yield tween(Scene.p, { sx: 236 }, 1.4);
  yield* T2('marcus', "What's in the suitcase?");
  yield* T2('thommas', 'Snacks.');
  yield* T2('marcus', "It's the size of a fridge.");
  yield* T2('thommas', 'Lot of snacks.');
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

// ---------------- Endless Drift (solo) ----------------
// (Endless Drift lives in 69_drift.js)
