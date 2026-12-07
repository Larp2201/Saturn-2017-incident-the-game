// ================= STORY: the 2017 Saturn Incident =================
const Scene = { bg: 'black', t: 0, p: {}, set(bg, p = {}) { this.bg = bg; this.t = 0; this.p = p; } };
function mini(type, opt) { return { start() { Mini.start(type, opt); }, update() { if (!Mini.active) { this.value = Mini.result; return true; } return false; } }; }
function tween(o, props, dur) { let t = 0, from = null; return { start() { from = {}; for (const k in props) from[k] = o[k]; }, update(dt) { t += dt; const k = Math.min(1, t / dur); for (const q in props) o[q] = lerp(from[q], props[q], k); return k >= 1; } }; }
function all(...ws) { return { start() { ws.forEach(w => w.start && w.start()); this.d = ws.map(() => false); }, update(dt) { ws.forEach((w, i) => { if (!this.d[i]) this.d[i] = w.update(dt); }); return this.d.every(Boolean); } }; }
function faceTo(a, c) { const dx = c.x - a.x, dy = c.y - a.y; a.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); }
function banner(text, sub = '', dur = 2.5) { return { start() { Story.banner = { text, sub, t: dur }; }, update() { return !Story.banner; } }; }
function endCard(title, sub, col) { return { start() { Scene.set('black', { endTitle: title, endSub: sub, endCol: col }); FX.fadeTo(0, 0.8); }, update() { const t = Input.eatTap(); return Scene.t > 2 && (Input.pressed('a') || t); } }; }
function* N(who, text) { Scene.p.talker = who; yield say(who, text); Scene.p.talker = null; }
const at = (tx, ty) => ({ x: tx * TS + 8, y: ty * TS + 12 });

const Story = {
  day: 1, clock: 480, clockOn: false, hud: false, mode: null, tasks: [], obj: null, target: null, events: [], roomTrig: {}, flags: {}, talkIdx: {}, banner: null, dayDone: false,
  status: { boyd: 'alive', chris: 'alive', anthony: 'alive', ahmed: 'alive', callum: 'alive' },
  avail(t) { return !t.after || t.after.every(id => (this.tasks.find(q => q.id === id) || {}).done); },
  current() { return this.tasks.find(t => !t.done && this.avail(t)); },
  objective() {
    if (this.obj) return this.obj;
    if (this.mode !== 'day') return null;
    const t = this.current(), done = this.tasks.filter(q => q.done).length;
    return t ? `${t.text}  (${done}/${this.tasks.length})` : 'All done! Go to your bunk and sleep';
  },
  posOf(ref) {
    if (!ref) return null;
    if (typeof ref === 'object') return ref;
    if (ref.startsWith('npc:')) { const n = World.npcs[ref.slice(4)]; return n && n.vis ? { x: n.x, y: n.y } : null; }
    const s = SPOTS[ref]; return s ? { x: s.x, y: s.y } : null;
  },
  targetPos() {
    if (this.target) return this.posOf(this.target);
    if (this.mode !== 'day') return null;
    const t = this.current(); return t ? this.posOf(t.spot) : this.posOf('bunk');
  },
  clockText() {
    const hullTxt = this.ch === 2 && !Stealth.active ? `   HULL ${C2.hull}%` + (C2.hasBlaster ? `   AMMO ${Math.floor(C2.ammo)}` : '') : this.ch === 4 ? C3.hudText() : this.ch === 5 ? C4.hudText() : this.ch === 6 ? C5.hudText() : this.ch === 1 && typeof C1 !== 'undefined' ? C1.hudText() : '';
    if (this.clockLabel) return this.clockLabel + hullTxt;
    const m = Math.floor(this.clock), hh = Math.floor(m / 60), mm = m % 60;
    return `DAY ${this.day}  ${String(hh).padStart(2, '0')}:${String(Math.floor(mm / 10) * 10).padStart(2, '0')}` + hullTxt;
  },
  update(dt, free) {
    if (this.banner) { this.banner.t -= dt; if (this.banner.t <= 0) this.banner = null; }
    if (Stealth.active && (free || Stealth.hiding)) Stealth.update(dt);
    if (!this.clockOn || !free) return;
    this.clock += 840 / (SET().dayLen * 60) * dt;
    const frac = (this.clock - 480) / 840;
    for (const e of this.events) if (!e.fired && frac >= e.at) { e.fired = true; Script.run(e.fn); return; }
    if (this.clock >= 1320 && !this.dayDone) { this.clock = 1320; this.clockOn = false; Script.run(gPassOut); }
  },
  enterRoom(r) { const f = this.roomTrig[r]; if (f) { delete this.roomTrig[r]; Script.run(f); } },
  interact(n) { if (this.ch === 6) { Script.run(gC5Interact, n); return; } if (this.ch === 2) { Script.run(gC2Interact, n); return; } if (this.ch === 4) { Script.run(gC3Interact, n); return; } if (this.ch === 5) { Script.run(gC4Interact, n); return; } if (n.kind === 'npc' || n.kind === 'body') Script.run(this.ch === 1 ? gC1Talk : gTalk, n.id); else Script.run(gSpot, n.id); },
  taskDone(t) {
    t.done = true; UI.toast('Task complete: ' + t.text);
    if (this.mode === 'day' && this.tasks.every(q => q.done)) setTimeout(() => UI.toast('All tasks done! Head to your bunk.', '#ffd54f'), 900);
  },
  checkpoint(stage, extra = {}) { if (this.ch === 6) { Save.d.cp5 = Object.assign({ stage, state: C5.snapshot() }, extra); Save.d.lastCh = 6; Save.write(); return; } if (this.ch === 5) { Save.d.cp4 = Object.assign({ stage, state: C4.snapshot() }, extra); Save.d.lastCh = 5; Save.write(); return; } if (this.ch === 4) { Save.d.cp3 = Object.assign({ stage, state: C3.snapshot() }, extra); Save.d.lastCh = 4; Save.write(); return; } if (this.ch === 2) { Save.d.cp2 = Object.assign({ stage, state: C2.snapshot() }, extra); Save.d.lastCh = 2; } else { Save.d.cp = Object.assign({ stage, state: C1.snapshot() }, extra); Save.d.lastCh = 1; } Save.write(); }
};

// ---------------- crew dialogue (per day) ----------------
const DLG = {
  1: {
    boyd: [["Callum! Welcome aboard the MASA-1.", "Finish your tasks, then come play chess. I'll go easy on you. Maybe."], "My middle name is just 'O'. My mum couldn't decide.", "Seven days to Saturn. Seven days of me winning at chess."],
    chris: [["Morning, Callum. Can you water the plants in the lab?", "They're the only thing keeping me sane up here."], "Saturn has over 140 moons. I named my favourite one Gary.", "Don't touch the purple sample. Seriously."],
    anthony: [["Autopilot's locked in. Saturn in seven days.", "Calibrate the navigation console for me when you get a sec."], "If you see anything weird out there... it's probably space dust.", "I'm the pilot, so technically I'm in charge. Technically."],
    ahmed: [["Callum! I brought snacks. LOTS of snacks.", "Saturn, here we come!"], "I've always wanted to see Saturn up close. It's like it's... calling me.", "Engineer's tip: if it beeps, hit it. If it beeps louder, run."]
  },
  2: {
    boyd: ["Did you hear tapping on the hull earlier? Space shouldn't TAP.", "Chess board's set up. Rematch whenever you want."],
    chris: [["The hull sensors picked up something small outside.", "Probably a rock. Probably."], "Ahmed asked me what keys are made of. Bit of a weird question."],
    anthony: ["Ahmed's been staring out the pod bay window all morning.", "MASA says everything looks normal. So that's... good?"],
    ahmed: ["The stars look different out here.", "Do you ever feel like someone's knocking? Just me? Ha."]
  },
  3: {
    boyd: [[['boyd', 'Half our food is GONE. Someone ate forty cheese sandwiches.'], ['callum', "Don't look at me just because my name's Cheese."]], "I keep hearing scratching in the vents. Rats? In SPACE?"],
    chris: ["I found scratch marks on the lab wall. Shaped like... keys?", "I didn't sleep well. Someone was whispering all night."],
    anthony: ["Ahmed says he didn't sleep. He just watched the window all night.", "Keep your eyes open, Callum."],
    ahmed: ["I wasn't hungry. Why would I take the food?", "Have you ever wondered what lives on Saturn's rings? Or... who?"]
  },
  4: {
    boyd: ["I don't like this, Callum. Someone moved my chess pieces.", "Let's just play chess and forget about it."],
    chris: ["Those comms wires were cut clean. That wasn't an accident.", "We can't call MASA without comms. Please fix them."],
    anthony: ["Nobody leaves their bunk tonight. Got it?", "Whoever cut those wires... is on this ship."],
    ahmed: ["Wasn't me. Why does everyone keep looking at me?", "Keys are just tools, Callum. They open doors. That's all."]
  },
  5: {
    boyd: ["I'm scared, Callum. Don't tell anyone I said that.", "When we get home, we'll play chess every single day. Deal?"],
    chris: ["Something sharp punched through that oxygen tank.", "Something KEY-shaped."],
    anthony: ["Keep your head down today.", "Remember what I told you. Engine room."],
    ahmed: ["I was just checking the vents. That's my job.", "Haha... sorry. I lost my keys. I mean... never mind."]
  },
  6: {
    boyd: ["I can't see a thing! Where is everyone?", "Callum, is that you? Don't sneak up on me!"],
    chris: ["Stay close to the light. Something's moving in the dark.", "My torch keeps flickering..."],
    anthony: ["Get those generators running. NOW.", "Has anyone seen Ahmed?"],
    ahmed: ["...", "They're nearly here."]
  },
  7: { boyd: ["Fuel. We need fuel."], chris: ["Three percent... how?"], anthony: ["Stay sharp, Callum."], ahmed: ["...soon."] }
};
const BODY = { boyd: ["Boyd... I'll finish our chess game one day. I promise."], chris: ["Christy... I'll tell Gary you said hi."], anthony: ["Tony... thank you."], ahmed: ["...You were our friend, Ahmed."] };
const FLAVOR = {
  reactor1: 'The reactor hums. It smells a bit like toast.', reactor2: 'Reactor 2: all good. Probably.', engine_wires: 'All the wires look fine.', heat_vent: 'Warm air blows out of the vent.',
  gen1: 'Generator 1 is running.', gen2: 'Generator 2 is running.', bed_boyd: "Boyd's bunk. There's a chess book under the pillow.", bed_chris: "Christopher's bunk. Very neatly made.",
  bed_anthony: "Anthony's bunk. A photo of a fighter jet is taped above it.",
  bed_ahmed: () => Story.day >= 3 ? "Ahmed's bunk. Someone has scratched tiny keys all over the wall..." : "Ahmed's bunk. It's covered in snack wrappers.",
  lab_plants: 'The plants look happy.', lab_samples: 'The scanner is idle.', labtable: 'Beakers, test tubes... and a sticky note that says "DO NOT LICK".', lab_o2: 'The oxygen tank. Very important. Do not break.',
  pod1: 'Escape pod 1. Ready for emergencies.', pod2: 'Escape pod 2. Ready for emergencies.', podwin: () => Story.day >= 7 ? 'Saturn is HUGE now.' : 'Saturn is getting bigger every day.',
  kitchen: 'The kitchen. Someone left the space-toaster on.', fridge: () => Story.day >= 3 ? 'The fridge is nearly empty.' : 'Cheese, cheese and more cheese. Someone knows me.',
  chess: () => World.npcs.boyd && World.npcs.boyd.dead ? "Boyd's chess game. It's still set up..." : 'The chess table.', fuel_pump: 'Fuel pump: standing by.',
  fuel_gauge: () => Story.day >= 7 ? 'FUEL: 3%' : 'Fuel levels look fine.', nav: 'Course locked: SATURN.', comms: 'Comms are working.',
  chair: "The captain's chair. Anthony says nobody sits in it but him.", systems: 'All systems green.'
};

// ---------------- the days ----------------
const NPCPOS = {
  1: { boyd: [14, 17, 'left'], chris: [24, 6, 'up'], anthony: [36, 12, 'right'], ahmed: [11, 16, 'up'] },
  2: { boyd: [14, 17, 'left'], chris: [21, 5, 'up'], anthony: [36, 12, 'right'], ahmed: [34, 2, 'up'] },
  3: { boyd: [11, 16, 'up'], chris: [25, 6, 'left'], anthony: [36, 12, 'right'], ahmed: [15, 4, 'down'] },
  4: { boyd: [14, 17, 'left'], chris: [26, 10, 'down'], anthony: [36, 12, 'right'], ahmed: [4, 8, 'down'] },
  5: { boyd: [14, 17, 'left'], chris: [25, 5, 'right'], anthony: [36, 12, 'right'], ahmed: [27, 6, 'up'] },
  6: { boyd: [14, 18, 'up'], chris: [24, 10, 'down'], anthony: [34, 13, 'down'] },
  7: { boyd: [34, 11, 'down'], chris: [33, 15, 'right'], anthony: [37, 13, 'left'], ahmed: [32, 12, 'right'] }
};
const DAYS = {
  1: { music: 'ship', tasks: [
    { id: 'a', spot: 'engine_wires', text: 'Fix the coolant pipes (Engine Room)', kind: 'pipes' },
    { id: 'b', spot: 'nav', text: 'Tune the navigation signal (Bridge)', kind: 'align' },
    { id: 'c', spot: 'lab_plants', text: 'Pump water to the lab plants', kind: 'pump' },
    { id: 'd', spot: 'chess', text: 'Play chess with Boyd (Mess Hall)', kind: 'chess' }],
    events: [{ at: 0.45, fn: function* () { yield say('masa', 'MASA-1, this is MASA Control. You all look great up there. Keep it up!'); yield say('callum', 'Thanks, MASA!'); } }] },
  2: { music: 'ship', tasks: [
    { id: 'a', spot: 'comms', text: 'Send a status report to MASA', kind: 'simon', opt: { len: 4 } },
    { id: 'b', spot: 'kitchen', text: 'Cook dinner for the crew', kind: 'catch' },
    { id: 'c', spot: 'fuel_pump', text: 'Top up the fuel line', kind: 'fill', opt: { col: '#8bc34a' } },
    { id: 'd', spot: 'npc:ahmed', text: 'Check on Ahmed (Pod Bay)', kind: 'talk', run: gAhmed2 }],
    events: [{ at: 0.35, fn: gTapping }] },
  3: { music: 'ship', tasks: [
    { id: 'a', spot: 'engine_wires', text: 'Fix the flickering lights', kind: 'wires' },
    { id: 'b', spot: 'lab_samples', text: 'Scan the lab samples', kind: 'scan' },
    { id: 'c', spot: 'fridge', text: 'Find out who ate all the food', kind: 'story', run: gFridge },
    { id: 'd', spot: 'pod1', text: 'Inspect the escape pods', kind: 'story', run: gPodScratches }],
    events: [{ at: 0.3, fn: gScratching }] },
  4: { music: 'tense', tasks: [
    { id: 'a', spot: 'comms', text: 'Weld the cut comms cable', kind: 'trace', post: gCommsFixed },
    { id: 'b', spot: 'heat_vent', text: 'Keep the engine heat steady', kind: 'balance' },
    { id: 'c', spot: 'chess', text: 'Play chess with Boyd', kind: 'chess', pre: gChessKey }] },
  5: { music: 'tense', tasks: [
    { id: 'a', spot: 'lab_o2', text: 'Plug the oxygen leaks!', kind: 'whack', opt: { need: 12 }, post: gLeakFixed },
    { id: 'b', spot: 'nav', text: 'Enter the new course code', kind: 'keypad', opt: { len: 5 } },
    { id: 'c', spot: 'npc:anthony', text: 'Talk to Anthony (Bridge)', kind: 'talk', run: gAnthony5 }] },
  6: { music: 'tense', tasks: [
    { id: 'a', spot: 'gen1', text: 'Crank generator 1 back to life', kind: 'crank', opt: { what: 'GEN 1' }, post: gGenCheck },
    { id: 'b', spot: 'gen2', text: "Crack generator 2's safety lock", kind: 'dial', post: gGenCheck },
    { id: 'c', spot: 'npc:ahmed', text: 'Find Ahmed', kind: 'talk', run: gAhmed6, after: ['a', 'b'] }] }
};
const TRAVEL = { 1: '1.4 billion km to Saturn', 2: '1.2 billion km to go', 3: '1 billion km to go', 4: '800 million km to go', 5: '600 million km to go', 6: '300 million km to go', 7: 'Saturn is almost here...' };

function resetWorld(day, px = 16, py = 3, who = 'callum') {
  const S = Story; S.day = day; S.clock = 480; S.dayDone = false; S.tasks = []; S.events = []; S.roomTrig = {}; S.talkIdx = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = null; S.mode = null;
  useMap('masa1');
  Ship.pod1 = true; Ship.pod2 = true; Ship.damaged = false; Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.blocked.clear(); Ship.dirty = true;
  Combat.stop(); Parts.list = []; World.reset();
  World.player = makeActor('player', who, px, py, 'down');
  S.status = { boyd: 'alive', chris: 'alive', anthony: 'alive', ahmed: day >= 6 ? 'unknown' : 'alive', callum: 'alive' };
}
function setupDay(n) {
  resetWorld(n);
  const pos = NPCPOS[n]; for (const id in pos) World.npcs[id] = makeActor(id, id, pos[id][0], pos[id][1], pos[id][2]);
  if (DAYS[n]) { for (const t of DAYS[n].tasks) Story.tasks.push(Object.assign({ done: false }, t)); Story.events = (DAYS[n].events || []).map(e => Object.assign({ fired: false }, e)); }
  World.snapCam();
}

// ---------------- generic interactions ----------------
function* gSpot(id) {
  const S = Story, task = S.tasks.find(t => !t.done && t.spot === id && S.avail(t));
  if (task) { yield* gDoTask(task); return; }
  if (id === 'bunk') { yield* gBunk(); return; }
  if (id === 'chess' && World.npcs.boyd && !World.npcs.boyd.dead && S.mode === 'day') { const c = yield ask('callum', 'Play chess with Boyd?', ['Yes!', 'Not now']); if (c === 0) yield* gChess(null); return; }
  const f = FLAVOR[id]; if (f) yield* inspect(id, 'callum', typeof f === 'function' ? f() : f);
}
function* gDoTask(task) {
  if (task.pre && !task.preDone) { task.preDone = true; yield* task.pre(); }
  if (task.kind === 'story' || task.kind === 'talk') { yield* task.run(); Story.taskDone(task); return; }
  if (task.kind === 'chess') { yield* gChess(task); return; }
  const res = yield mini(task.kind, Object.assign({ title: task.text, day: Story.day }, task.opt || {}));
  if (res === 'win') { Story.taskDone(task); if (task.post) yield* task.post(); }
}
function* gChess(task) {
  const res = yield mini('chess', { day: Story.day });
  const L = { win: ['No way. NO WAY. You beat me?!', 'Fine. Rematch tomorrow. And I am NOT crying.'], lose: ['Checkmate, Cheese! Boyd O. Algo wins again!'], draw: ["A draw? I'll take it."], resign: ['Resigning? Ha! I knew you would crack.'], quit: ['Leaving mid-game? Ha. I win by default.'] };
  if (res === 'win') { Save.d.chessWins++; Save.write(); }
  const b = World.npcs.boyd; if (b) faceTo(b, World.player);
  for (const l of (L[res] || [])) yield say('boyd', l);
  if (task) Story.taskDone(task);
}
function* gTalk(id) {
  const n = World.npcs[id], p = World.player; if (!n) return;
  if (n.dead) { for (const l of (BODY[id] || ['...'])) yield say(p.who === 'anthony' ? 'anthony' : 'callum', l); return; }
  const old = n.dir; faceTo(n, p); faceTo(p, n);
  const task = Story.tasks.find(t => !t.done && t.spot === 'npc:' + id && Story.avail(t));
  if (task) { yield* task.run(); Story.taskDone(task); return; }
  const lines = (DLG[Story.day] || {})[id]; if (!lines) { yield say(id, '...'); return; }
  const i = Story.talkIdx[id] || 0, L = lines[Math.min(i, lines.length - 1)]; Story.talkIdx[id] = i + 1;
  for (const ln of (Array.isArray(L) ? L : [L])) { if (typeof ln === 'string') yield say(id, ln); else yield say(ln[0], ln[1]); }
  const chessTask = Story.tasks.find(t => !t.done && t.kind === 'chess');
  if (id === 'boyd' && Story.mode === 'day' && (chessTask || i >= lines.length - 1)) {
    const c = yield ask('boyd', 'Fancy a game of chess?', ['Sure!', 'Not now']);
    if (c === 0) { if (chessTask && chessTask.pre && !chessTask.preDone) { chessTask.preDone = true; yield* chessTask.pre(); } yield* gChess(chessTask || null); }
  }
  if (Story.mode === 'day') n.dir = old;
}
const meNow = () => Story.ch === 6 ? 'dj' : Story.ch === 5 ? 'thommas' : Story.ch === 4 ? me3() : 'callum';
function* gBunk() {
  if (Story.mode !== 'day') { yield say(meNow(), 'No time to sleep!'); return; }
  const left = Story.tasks.filter(t => !t.done).length;
  if (left > 0) { const c = yield ask(meNow(), `I've still got ${left} task${left > 1 ? 's' : ''} to do. Sleep anyway?`, ['Keep working', 'Sleep anyway']); if (c !== 1) return; }
  Story.dayDone = true;
}
function* gPassOut() { yield say(meNow(), 'So... tired... can\'t... keep... eyes... open...'); Story.dayDone = true; }

// ---------------- day events & story tasks ----------------
function* gAhmed2() {
  yield* T('callum', "Ahmed? You've been here all morning. You okay?");
  yield* T('ahmed', 'Do you hear them, Callum?');
  yield* T('callum', 'Hear who?');
  yield* T('ahmed', "...Nothing. Never mind. It's just the engines.", "Go on. I'm fine. Really.");
  World.npcs.ahmed.dir = 'up';
}
function* gTapping() {
  sfx('tap'); Music.play('tense'); yield wait(1.2);
  yield say('none', '*tap... tap... tap...*'); yield say('callum', 'What was that?');
  sfx('tap'); yield say('ship', 'Hull integrity: 100%. No damage detected.'); yield say('callum', '...Okay then.');
  Music.play('ship');
}
function* gFridge() {
  yield* T('callum', "The fridge is almost empty. Even the emergency cheese is gone!", "There's a note stuck inside...");
  sfx('keys'); yield say('none', '"THE KEYS ARE HUNGRY."');
  yield* T('callum', '...Very funny, guys. Very funny.');
}
function* gPodScratches() {
  yield* T('callum', 'Escape pod 1... there are scratch marks all over the hatch.', "They're shaped like little keys. Like something's been trying to get IN.", "...Or OUT.");
}
function* gScratching() {
  sfx('scratch'); Ship.dark = true; sfx('flicker'); yield wait(0.25); Ship.dark = false; yield wait(0.2); Ship.dark = true; yield wait(0.15); Ship.dark = false;
  Music.play('tense');
  yield say('none', '*scratch... scratch... scratch...*'); yield say('callum', "It's coming from the vents...");
  yield say('chris', 'Did anyone else hear that?! Callum, tell me you heard that.');
  C1.damage(5, 'something scratched the hull');
  Music.play('ship');
}
function* gChessKey() {
  const b = World.npcs.boyd; if (b) faceTo(b, World.player);
  yield* T('boyd', 'Callum... last night someone moved my chess pieces into the shape of a KEY.', "Then I heard whispering. 'O Algo... O Algo...'", "That's MY name, Callum.");
  yield* T('callum', "That's... not creepy at all.");
  yield* T('boyd', "Just play with me. I don't want to be on my own right now.");
}
function* gCommsFixed() {
  yield say('masa', 'MASA-1, we read you! You went silent for six hours. What happened up there?');
  yield say('callum', "We're... not sure yet, MASA.");
}
function* gLeakFixed() {
  const c = World.npcs.chris; faceTo(c, World.player);
  yield* T('chris', 'Nice work! Oxygen is stable again.', 'Callum... Ahmed was standing right here when it started leaking.');
}
function* gAnthony5() {
  yield* T('anthony', 'Callum. Come here. Keep your voice down.', 'Ahmed was in the lab right before the leak. And the engine room before the wires got cut.', "I've hidden something in the engine room. Just in case.");
  yield* T('callum', 'What kind of something?');
  yield* T('anthony', 'The loud kind.');
}
function* gGenCheck() {
  const t = Story.tasks; if (!(t[0].done && t[1].done)) { yield say('anthony', "One generator down, one to go!"); return; }
  Ship.dark = false; sfx('confirm'); Music.play('tense');
  yield say('anthony', 'Lights are back! Nice one, Callum.');
  yield say('anthony', "Wait... where's Ahmed? He's not answering his radio.");
  yield say('anthony', 'Callum, find him. Check the pod bay.');
  World.npcs.ahmed = makeActor('ahmed', 'ahmed', 34, 2, 'up');
}
function* gAhmed6() {
  const a = World.npcs.ahmed; a.dir = 'up';
  yield* T('callum', 'Ahmed! There you are. Everyone is looking for you.');
  yield* T('ahmed', "They're nearly here, Callum.");
  yield* T('callum', 'Ahmed... who is nearly here?');
  yield* T('ahmed', 'The keys. They want Saturn. They want ALL of it.', 'And they said if I open the door for them... I get to rule it WITH them.');
  yield* T('callum', "Ahmed, you're scaring me.");
  faceTo(a, World.player); yield wait(0.6);
  yield* T('ahmed', "...Haha! Got you! I'm JOKING, Cheese.", 'Night, Callum.');
  yield moveTo(a, at(34, 8).x, at(34, 8).y, 40); a.vis = false; sfx('door');
}
const NIGHT = {
  3: function* () {
    Scene.set('black'); FX.fadeTo(0, 0.1);
    yield say('none', '3:07 AM. Callum wakes up. Someone is whispering.');
    sfx('keys'); yield say('none', '*keys... keys... keys... o algo... o algo...*');
    FX.fadeTo(1, 0.01);
    Scene.set('ship'); Ship.dark = true; Story.hud = false;
    World.npcs = { ahmed: makeActor('ahmed', 'ahmed', 34, 2, 'up') }; World.player.x = at(34, 6).x; World.player.y = at(34, 6).y; World.player.dir = 'up'; World.snapCam();
    yield fadeIn(1);
    yield* T('callum', "Ahmed? It's three in the morning. What are you doing?");
    yield wait(0.8); World.npcs.ahmed.dir = 'down'; yield wait(0.6);
    yield* T('ahmed', '...Go back to sleep, Callum.', "They're getting closer.");
    yield* T('callum', 'WHO is getting closer?!');
    World.npcs.ahmed.dir = 'up'; yield wait(1); yield fadeOut(1.2); Ship.dark = false;
  },
  5: function* () {
    Scene.set('black'); FX.fadeTo(0, 0.1);
    yield say('none', 'That night, Callum hears it again. Through the wall. Closer than before.');
    sfx('keys'); yield say('none', '*keys keys keys... o algo... o algo...*');
    yield say('none', "And Ahmed's bunk is empty.");
  }
};
function* gTravel(n) {
  Scene.set('space', { day: n, caption: n === 1 ? null : `DAY ${n}`, sub: TRAVEL[n] }); Music.play(n >= 4 ? 'tense' : 'ship');
  yield fadeIn(0.8); yield wait(2.6); yield fadeOut(0.6);
}
function* gDay(n) {
  if (n === 7) { yield* gDay7(); return; }
  Story.checkpoint('day', { day: n });
  yield* gTravel(n);
  setupDay(n); Scene.set('ship'); Story.hud = true; Story.mode = 'day'; Story.clockOn = true; Music.play(DAYS[n].music);
  yield fadeIn(0.6);
  yield banner(`DAY ${n}`, ['Launch day!', 'Something is tapping...', 'Who ate the food?', 'Comms are down', 'Oxygen leak!', 'Blackout'][n - 1], 2.2);
  if (n === 1) { yield say('ship', 'Good morning, Callum. Your task list has been uploaded.'); yield say('ship', 'Tip: follow the yellow arrow to find your next task.'); }
  if (n === 4) { sfx('alarm'); yield say('ship', 'WARNING: COMMS OFFLINE.'); yield say('anthony', 'Callum! Someone CUT the comms wires. Get them fixed!'); }
  if (n === 5) { sfx('alarm'); yield say('ship', 'WARNING: OXYGEN LEAK IN THE LAB.'); yield say('chris', 'Callum, get to the lab! The oxygen tank is leaking!'); }
  if (n === 6) { Ship.dark = true; sfx('flicker'); yield say('ship', 'POWER FAILURE. Backup lights: offline.'); yield say('anthony', "Power's out! Callum, get to the engine room and restart BOTH generators!"); }
  yield freeRoam(() => Story.dayDone);
  Story.clockOn = false; Story.mode = null; Story.hud = false;
  yield fadeOut(1);
  if (!(yield* gC1DayEnd(n))) return;
  if (NIGHT[n]) yield* NIGHT[n]();
  FX.fadeTo(0, 0.01); Story.status.callum = 'sleeping'; if (n >= 5) Story.status.ahmed = 'unknown';
  Music.play(n >= 4 ? 'tense' : 'ship');
  yield board(null, null, `DAY ${n} COMPLETE`); Story.status.callum = 'alive';
  FX.fadeTo(1, 0.01);
  yield* gDay(n + 1);
}

// ---------------- DAY 7 ----------------
function* gDay7() {
  Story.checkpoint('day', { day: 7 });
  yield* gTravel(7);
  setupDay(7); Story.status.ahmed = 'alive'; Scene.set('ship'); Story.hud = true; Story.clockLabel = 'DAY 7  ??:??'; Music.play('tense');
  yield fadeIn(0.6);
  yield banner('DAY 7', 'The last day', 2.2);
  sfx('alarm'); Ship.red = true;
  yield say('ship', 'WARNING: FUEL CRITICAL. FUEL CRITICAL.');
  yield say('anthony', 'Callum! Check the fuel gauge in Fuel Storage, then meet us on the bridge.');
  Ship.red = false;
  Story.obj = 'Check the fuel gauge (Fuel Storage)'; Story.target = 'fuel_gauge';
  Story.tasks = [{ id: 'g', spot: 'fuel_gauge', text: 'Check the fuel gauge', kind: 'story', done: false, run: function* () {
    yield* T('callum', "THREE PERCENT?! It was nearly full yesterday!", "Something has been draining it all week...");
    Story.obj = 'Meet the crew on the Bridge'; Story.target = { x: at(34, 13).x, y: at(34, 13).y };
    Story.roomTrig.bridge = gMeeting;
  } }];
  yield freeRoam(() => Story.flags.crashed);
  yield* gAfterCrash();
}
function* gMeeting() {
  const p = World.player, N2 = World.npcs; Story.obj = null; Story.target = null; Story.hud = false;
  yield moveTo(p, at(34, 13).x, at(34, 14).y - 4, 50); p.dir = 'up';
  faceTo(N2.anthony, p); faceTo(N2.boyd, p); faceTo(N2.chris, p); faceTo(N2.ahmed, p);
  yield* T('anthony', "Fuel's at three percent. We won't make it to Saturn. We won't make it ANYWHERE.");
  yield* T('chris', 'MASA left an emergency fuel drop orbiting just ahead of us.', 'Someone could take a pod and bring the fuel back.');
  faceTo(N2.boyd, N2.ahmed);
  yield say('boyd', 'Okay Ahmed, go get fuel.');
  yield board('Okay ahmed go get fuel', 'boyd');
  faceTo(N2.ahmed, N2.boyd); yield wait(0.6);
  yield* T('ahmed', '...Sure, Boyd. I\'ll get the fuel.');
  faceTo(N2.ahmed, p); yield wait(0.5);
  yield* T('ahmed', "I'll get EVERYTHING.");
  const a = N2.ahmed;
  yield moveTo(a, at(34, 9).x, at(34, 9).y, 45); yield moveTo(a, at(34, 7).x, at(34, 7).y, 45); a.vis = false; sfx('door');
  yield* T('boyd', 'Did he just say "everything"?');
  yield* T('anthony', '...Callum, get to the window. Watch that pod.');
  yield fadeOut(0.6);
  // outside: the pod crash
  Music.play('danger');
  Scene.set('crash', { podVisible: true, podx: 120, pody: 72, hole: false });
  yield fadeIn(0.5);
  yield tween(Scene.p, { podx: 340, pody: 36 }, 2.6);
  yield wait(1.2);
  yield say('callum', 'He made it out. Now he just needs to grab the fuel and...');
  Scene.p.podx = 340; Scene.p.pody = 90; yield wait(0.8);
  yield say('callum', '...Wait. Why is he turning around?');
  yield say('callum', "AHMED! YOU'RE GOING TOO FAST!");
  yield tween(Scene.p, { podx: 122, pody: 80 }, 1.1);
  Scene.p.podVisible = false; Scene.p.hole = true; sfx('explode'); FX.doFlash('#fff', 1); FX.doShake(8);
  Parts.add(130, 84, 60, ['#ff9800', '#ffd54f', '#ffffff', '#e53935', '#777'], 110, 1.6);
  yield wait(2);
  Story.status.ahmed = 'unknown';
  yield board('first pod exploding, letting keys in', 'ahmed');
  // inside: the keys get in
  Parts.list = [];
  Ship.pod1 = false; Ship.damaged = true; Ship.red = true; Ship.dirty = true;
  Scene.set('ship'); World.player.x = at(34, 13).x; World.player.y = at(34, 14).y - 4; World.player.dir = 'up'; World.snapCam();
  yield fadeIn(0.3);
  sfx('alarm'); yield say('ship', 'HULL BREACH IN THE POD BAY. HULL BREACH IN THE POD BAY.');
  Combat.start({ armed: false, noDamage: true, ambient: true, spawns: [], max: 0, initial: [[at(34, 9).x, at(34, 9).y], [at(35, 9).x, at(35, 9).y]] });
  yield* T('anthony', "Something's coming through the pod bay!");
  yield say('keys', 'KEYS KEYS KEYS... O ALGO... O ALGO...');
  yield* T('boyd', 'Wait... "O Algo"?! That\'s MY NAME!');
  yield* T('anthony', 'EVERYBODY SPLIT UP! HIDE!');
  const B = World.npcs.boyd, C = World.npcs.chris, A = World.npcs.anthony;
  yield all(moveTo(B, at(32, 11).x, at(32, 11).y, 70), moveTo(C, at(31, 15).x, at(31, 15).y, 70), moveTo(A, at(32, 13).x, at(32, 13).y, 70));
  yield all(moveTo(B, at(30, 11).x, at(30, 11).y, 70), moveTo(C, at(30, 11).x, at(30, 11).y + 4, 60), moveTo(A, at(30, 10).x, at(30, 10).y, 70));
  B.vis = C.vis = A.vis = false; sfx('door');
  Object.assign(B, at(14, 18)); B.vis = true; B.dir = 'up';
  Object.assign(C, at(24, 5)); C.vis = true; C.dir = 'up';
  Object.assign(A, at(4, 9)); A.vis = true; A.dir = 'down';
  Story.flags.crashed = true;
}
function* gAfterCrash() {
  Story.tasks = []; Story.hud = true; Story.clockLabel = 'DAY 7  RED ALERT';
  Combat.start({ armed: false, noDamage: true, ambient: true, spawns: [[31, 2], [32, 3], [33, 3]], max: 6, rate: 3, initial: [[at(34, 9).x, at(34, 9).y]] });
  Story.obj = 'Find Boyd (Mess Hall)'; Story.target = 'npc:boyd'; Story.roomTrig.mess = gBoydDeath;
  yield freeRoam(() => Story.flags.boydDead);
  Story.obj = 'Find Christopher (Lab)'; Story.target = 'npc:chris'; Story.roomTrig.lab = gChrisDeath;
  yield freeRoam(() => Story.flags.chrisDead);
  Story.obj = 'Find Anthony (Engine Room)'; Story.target = 'npc:anthony'; Story.roomTrig.engine = gAnthonyGun;
  yield freeRoam(() => Story.flags.gotGun);
  yield* gAnthonyFight(false);
}
function surround(n, cnt = 3) { for (let i = 0; i < cnt; i++) { const a = i / cnt * TAU + 0.6; Combat.spawnAt(n.x + Math.cos(a) * 20, n.y + Math.sin(a) * 12); } }
function* gBoydDeath() {
  const p = World.player, B = World.npcs.boyd; Story.obj = null; Story.target = null;
  Combat.en = []; surround(B, 3);
  faceTo(p, B); faceTo(B, p);
  yield* T('boyd', 'Callum! Stay back!');
  yield say('keys', 'O ALGO... O ALGO... O ALGO...');
  yield* T('boyd', "So that's what you've been whispering all week. My name.", "Well, you can't have it!");
  sfx('hurt'); FX.doFlash('#fff', 1); FX.doShake(6); B.dead = true; Combat.en = []; Music.play('sad');
  yield wait(1);
  yield* T('callum', 'BOYD!');
  yield moveTo(p, B.x + 14, B.y, 60); p.dir = 'left';
  yield* T('boyd', 'Callum... I was winning... that chess game... wasn\'t I?');
  yield* T('callum', '...Yeah, Boyd. You were winning.');
  yield* T('boyd', '...Knew it.');
  yield wait(1);
  Story.status.boyd = 'dead'; yield board(null, 'boyd');
  Music.play('danger'); Story.flags.boydDead = true;
}
function* gChrisDeath() {
  const p = World.player, C = World.npcs.chris; Story.obj = null; Story.target = null;
  Combat.en = []; Combat.spawnAt(at(21, 2).x, at(21, 2).y + 8); Combat.spawnAt(at(27, 3).x, at(27, 3).y);
  faceTo(p, C); faceTo(C, p);
  yield* T('chris', "Callum! They're coming through the vents!", 'Run! Find Anthony! I\'ll hold them back!');
  yield* T('callum', "I'm not leaving you, Christy!");
  surround(C, 3); yield wait(0.4);
  sfx('hurt'); FX.doFlash('#fff', 1); FX.doShake(6); C.dead = true; Combat.en = []; Music.play('sad');
  yield wait(1);
  yield* T('callum', 'CHRISTY!');
  yield moveTo(p, C.x + 14, C.y, 60); p.dir = 'left';
  yield* T('chris', 'Tell MASA... the plants... are doing great...', '...and say hi to Gary for me.');
  yield* T('callum', "...I will. I promise.");
  yield wait(1);
  Story.status.chris = 'dead'; yield board(null, 'chris');
  Music.play('danger'); Story.flags.chrisDead = true;
}
function* gAnthonyGun() {
  const p = World.player, A = World.npcs.anthony; Story.obj = null; Story.target = null; Combat.en = [];
  faceTo(p, A); faceTo(A, p);
  yield* T('anthony', 'Callum! Over here!', 'Boyd and Christy... I heard them. I\'m sorry, mate.');
  A.gun = true; Arms.set(['shotgun']); sfx('pickup'); yield wait(0.6);
  yield* T('anthony', 'I have a gun.');
  Story.status.anthony = 'alive'; yield board('I have a gun', 'anthony');
  yield* T('anthony', 'Ahmed did this. Callum, RUN! Find Ahmed!', "I'll hold them off!");
  yield* T('callum', "Tony, there's too many of them!");
  yield* T('anthony', 'GO!!');
  yield moveTo(p, at(9, 10).x, at(9, 10).y + 4, 75); p.vis = false; sfx('door');
  Story.status.callum = 'unknown';
  yield board(null, 'callum');
  Story.flags.gotGun = true;
}
function setup7(stage) {
  resetWorld(7); Story.day = 7; Story.clockLabel = 'DAY 7  RED ALERT'; Story.hud = true;
  Ship.pod1 = false; Ship.damaged = true; Ship.red = true; Ship.dirty = true;
  Story.status = { boyd: 'dead', chris: 'dead', anthony: stage === 'anthony' ? 'alive' : 'dead', ahmed: 'unknown', callum: stage === 'anthony' ? 'unknown' : 'alive' };
  const body = (id, tx, ty) => { const n = makeActor(id, id, tx, ty); n.dead = true; World.npcs[id] = n; return n; };
  body('boyd', 14, 18); body('chris', 24, 5);
  if (stage !== 'anthony') body('anthony', 4, 9);
}
function* gAnthonyFight(fromSave) {
  Story.checkpoint('anthony');
  if (fromSave) { setup7('anthony'); Scene.set('ship'); }
  FX.fadeTo(1, 0.4); yield wait(0.5);
  setup7('anthony');
  World.player = makeActor('player', 'anthony', 4, 9, 'down'); World.player.gun = true; Arms.set(['shotgun']); World.snapCam(); Scene.set('ship');
  Story.hud = true; Story.obj = 'Hold off the keys!'; Story.target = null;
  Music.play('danger'); yield fadeIn(0.5);
  yield banner('NOW PLAYING AS', 'ANTHONY WAS', 2.4);
  yield say('anthony', "Come on then, keys. Let's see what you've got!");
  if (Input.touch) UI.toast('Hold FIRE to shoot. It aims for you!', '#ffd54f'); else UI.toast('Hold A (Z / Space) to shoot. It aims for you!', '#ffd54f');
  Combat.start({ armed: true, hp: 8, dur: 60, durLabel: 'HOLD THEM OFF', spawns: [[9, 10], [9, 11], [2, 13], [7, 13], [4, 6], [3, 20]], max: 12, rate: t => Math.max(0.5, 1.7 - t * 0.02), heartChance: 0.15 });
  yield freeRoam(() => Combat.over);
  const p = World.player; Combat.over = true;
  const many = 6; for (let i = 0; i < many; i++) { const a = i / many * TAU; Combat.spawnAt(p.x + Math.cos(a) * 24, p.y + Math.sin(a) * 16); }
  Combat.ep = []; Combat.pel = [];
  yield say('keys', 'KEYS KEYS KEYS! O ALGO! O ALGO!');
  yield* T('anthony', "There's... too many of them...");
  sfx('hurt'); FX.doFlash('#fff', 1); FX.doShake(6); p.dead = true; p.gun = false; Combat.en = []; Music.play('sad');
  yield wait(1.2);
  yield* T('anthony', 'Callum... finish... it...');
  yield wait(1);
  Combat.stop(); Story.status.anthony = 'dead'; yield board(null, 'anthony');
  yield* gCallumFind(false);
}
function* gCallumFind(fromSave) {
  Story.checkpoint('callum');
  FX.fadeTo(1, 0.01);
  setup7('callum'); Scene.set('ship'); Story.hud = false;
  World.player = makeActor('player', 'callum', 34, 7, 'up');
  const a = makeActor('ahmed', 'ahmed', 32, 4, 'up'); World.npcs.ahmed = a; World.snapCam();
  Music.play('tense'); yield fadeIn(0.8);
  yield banner('MEANWHILE...', 'in the Pod Bay', 2);
  yield* T('callum', 'AHMED! What did you DO?!');
  yield wait(0.6); faceTo(a, World.player); yield wait(0.4);
  yield* T('ahmed', 'I had to, Callum.', 'I had to join the keys.');
  yield* T('callum', 'You betrayed us!');
  yield board('You betrayed us!', 'callum');
  yield* T('ahmed', 'They promised me Saturn. ALL of it. And all I had to do was open the door.');
  sfx('keys'); FX.doFlash('#ffd54f', 1); FX.doShake(6); a.who = 'keyahmed'; Parts.add(a.x, a.y - 10, 30, ['#ffd54f', '#e0b030', '#fff'], 80, 1); Music.play('danger');
  yield wait(0.8);
  yield say('keyahmed', 'KEYS KEYS KEYS! O ALGO! O ALGO!');
  yield say('keyahmed', 'Come and find me on the bridge, Cheese. If you dare.');
  yield moveTo(a, at(34, 6).x + 20, at(34, 6).y, 90); yield moveTo(a, at(35, 8).x, at(35, 8).y + 6, 90); a.vis = false; delete World.npcs.ahmed; sfx('door');
  yield* T('callum', "I can't fight him with my bare hands...", 'Anthony had a gun!');
  Story.hud = true; Story.obj = 'Find Anthony (Engine Room)'; Story.target = 'npc:anthony';
  Combat.start({ armed: false, noDamage: true, ambient: true, spawns: [[31, 2], [32, 3]], max: 5, rate: 3.5 });
  Story.roomTrig.engine = gTakeGun;
  yield freeRoam(() => Story.flags.hasShotgun);
  yield* gToBoss(false);
}
function* gTakeGun() {
  const p = World.player, A = World.npcs.anthony; Story.obj = null; Story.target = null; Combat.en = [];
  yield moveTo(p, A.x + 14, A.y, 55); p.dir = 'left';
  Music.play('sad');
  yield* T('callum', 'Tony... no...', 'You held them all off. For me.');
  yield wait(0.8); p.gun = true; Arms.set(['shotgun']); Arms.rockets = 0; sfx('pickup'); UI.toast("Got Anthony's shotgun!", '#ffd54f');
  yield say('callum', "And his kit bag... a freeze ray and a rocket launcher? Anthony, you legend."); Arms.give('freeze'); Arms.give('rocket', 3);
  yield wait(0.6);
  yield* T('callum', 'Ahmed. This ends NOW.');
  Story.flags.hasShotgun = true;
}
function* gToBoss(fromSave) {
  Story.checkpoint('boss');
  if (fromSave) {
    FX.fadeTo(1, 0.01); setup7('boss'); Scene.set('ship');
    World.player = makeActor('player', 'callum', 5, 10, 'right'); World.player.gun = true; Arms.set(['shotgun', 'freeze', 'rocket']); Arms.rockets = Math.max(Arms.rockets, 3); World.snapCam(); yield fadeIn(0.6);
  }
  Story.hud = true; Story.obj = 'Stop Ahmed on the Bridge'; Story.target = { x: at(34, 12).x, y: at(34, 12).y };
  Music.play('danger');
  if (Input.touch) UI.toast('Hold FIRE to shoot', '#ffd54f'); else UI.toast('Hold A (Z / Space) to shoot', '#ffd54f');
  Combat.start({ armed: true, hp: 7, spawns: [[31, 2], [32, 3], [20, 10], [12, 11]], max: 4, rate: 3.2, heartChance: 0.3 });
  Story.roomTrig.bridge = gBossIntro;
  yield freeRoam(() => Story.flags.bossDone || (Combat.over && Combat.result === 'dead'));
  if (!Story.flags.bossDone) { yield* gBadEnding(); return; }
}
function* gBossIntro() {
  const p = World.player; Story.obj = null; Story.target = null; const hp = Combat.hp; Combat.stop();
  const a = makeActor('ahmed', 'keyahmed', 35, 13, 'left'); World.npcs.ahmed = a;
  yield moveTo(p, at(32, 13).x, at(32, 13).y, 60); p.dir = 'right';
  Ship.blocked.add('30,10'); Ship.blocked.add('30,11'); Ship.blocked.add('34,8'); Ship.blocked.add('35,8'); sfx('door');
  yield say('keyahmed', 'You came. Brave little Cheese.');
  yield* T('callum', 'You were our FRIEND, Ahmed.');
  yield say('keyahmed', "I'm not Ahmed anymore. I'm KEYS AHMED.");
  yield say('keyahmed', 'And Saturn belongs to the KEYS!');
  delete World.npcs.ahmed; Music.play('boss');
  Combat.start({ armed: true, hp: 7, boss: true, bx: a.x, by: a.y, bossHp: 150, spawns: [], max: 7, heartChance: 0.15 });
  Combat.hp = Math.max(hp, 5);
  Story.hud = false;
  yield freeRoam(() => Combat.over);
  if (Combat.result === 'dead') { yield* gBadEnding(); return; }
  yield* gBossWin(a);
}
function* gBossWin(a) {
  const p = World.player, bx = Combat.boss ? Combat.boss.x : a.x, by = Combat.boss ? Combat.boss.y : a.y;
  Combat.stop(); Ship.blocked.clear(); Story.flags.bossDone = true;
  const ah = makeActor('ahmed', 'ahmed', 0, 0, 'down'); ah.x = bx; ah.y = by; World.npcs.ahmed = ah;
  Music.play('sad'); yield wait(1.2);
  ah.x = clamp(ah.x, at(32, 9).x, at(37, 20).x); ah.y = clamp(ah.y, at(32, 10).y, at(37, 19).y);
  faceTo(p, ah); faceTo(ah, p);
  yield* T('ahmed', 'Callum... the keys... they lied to me...', 'They said I would be a king... I just wanted to see Saturn...', "I'm... sorry...");
  ah.dead = true; sfx('heart'); yield wait(1.2);
  Story.status.ahmed = 'dead'; yield board(null, 'ahmed');
  yield* T('callum', "...It's over.", 'Now I need to get out of here.');
  const c = yield ask('callum', 'What should I do?', ['Repair the ship & go to Saturn', 'Repair pod 2 & fly home']);
  if (c === 0) yield* gGoodEnding(); else yield* gAltEnding();
}

// ---------------- endings ----------------
function unlock(id) { Save.d.endings[id] = true; Save.d.cp = null; Save.write(); }
function* gGoodEnding() {
  Story.hud = false; Music.play('tense');
  let r; do { r = yield mini('wires', { title: "Repair the ship's engine" }); } while (r !== 'win');
  do { r = yield mini('timing', { title: 'Restart the reactor', speed: 0.9 }); } while (r !== 'win');
  yield say('ship', 'Engines online. Course: SATURN.');
  yield fadeOut(1);
  Music.play('victory');
  Scene.set('space', { day: 9, caption: 'DAY 8', sub: 'Arriving at Saturn', pod1: false, hole: true }); yield fadeIn(0.8); yield wait(2.4); yield fadeOut(0.6);
  Scene.set('good'); yield fadeIn(1);
  yield* T('callum', 'We made it, guys. Saturn.', 'This one is for Boyd. For Christy. For Tony.', '...And for the old Ahmed. The one who brought the snacks.');
  yield fadeOut(1);
  Scene.set('black'); yield fadeIn(0.2);
  yield say('none', 'Callum turned the ship around and flew everyone home.');
  yield fadeOut(0.4);
  Scene.set('funeral', { graves: ['Boyd O. Algo', 'Christopher T.', 'Anthony Was', 'Ahmed A. Alamin'] }); Music.play('sad'); yield fadeIn(1.2);
  yield say('anchor', 'Astronaut Callum B. Cheese returned to Earth today, bringing his crew home.');
  yield say('anchor', 'A funeral was held for the heroes of the Saturn mission.');
  yield* T('callum', 'Rest easy, guys.', '...Boyd, you were definitely winning.');
  yield fadeOut(1.2);
  unlock('good'); Music.play('victory');
  yield endCard('GOOD ENDING', 'Ending 1 of 3: Home with the crew', '#69f0ae');
  yield* gToCredits();
}
function* gAltEnding() {
  Story.hud = false; Music.play('tense');
  let r; do { r = yield mini('timing', { title: 'Repair escape pod 2', speed: 0.9 }); } while (r !== 'win');
  yield say('ship', 'Escape pod 2: ready for launch.');
  yield* T('callum', "I'm sorry, guys. I'm going home.");
  yield fadeOut(1);
  Scene.set('podhome'); Music.play('sad'); yield fadeIn(1);
  yield say('none', 'flies away');
  yield wait(2.5);
  yield say('none', 'Behind him, the ship drifted on towards Saturn. Empty.');
  yield fadeOut(1);
  Scene.set('news', { talker: null }); Music.play('news'); yield fadeIn(0.8);
  yield* N('anchor', 'Breaking news: a single MASA escape pod has splashed down in the ocean.');
  yield* N('anchor', 'Astronaut Callum B. Cheese is safe. The rest of the crew... and the ship... are still out there.');
  yield fadeOut(1);
  Scene.set('black'); Music.stop(); yield fadeIn(0.2);
  yield say('none', 'That night, Callum unpacks his bag.');
  yield say('none', 'Something small and gold falls out onto the floor.');
  sfx('keys'); yield say('keys', '...keys...');
  unlock('alt'); Music.play('bad');
  yield endCard('ALTERNATE ENDING', 'Ending 2 of 3: One came home', '#80deea');
  yield* gToCredits();
}
function* gBadEnding() {
  Combat.stop(); Story.hud = false; Music.play('bad');
  yield fadeOut(1);
  Scene.set('bad'); yield fadeIn(1);
  yield say('keyahmed', 'KEYS KEYS KEYS! Saturn belongs to US now!');
  yield say('keyahmed', 'O ALGO! O ALGO! HAHAHAHA!');
  yield say('none', 'Ahmed and the keys conquered Saturn.');
  yield fadeOut(1);
  Scene.set('news', { talker: null, glitch: true }); Music.play('tense'); yield fadeIn(0.8);
  yield* N('anchor', 'MASA has lost all contact with the Saturn mission.');
  yield* N('anchor', 'And telescopes are showing something strange... Saturn has turned GOLD.');
  yield fadeOut(1);
  Save.d.endings.bad = true; Save.write(); Music.play('bad');
  yield endCard('BAD ENDING', 'Ending 3 of 3: The keys win', '#ff5252');
  const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']);
  if (c === 0) Game.restart(gToBoss, true); else Game.toTitle();
}
function* gToCredits() { Game.openCredits(true); }

// ---------------- the intro: news report + launch ----------------
function* gIntro() {
  Story.checkpoint('intro'); Story.day = 1;
  Scene.set('news', { talker: null }); Music.play('news'); yield fadeIn(1);
  yield* N('anchor', "Good evening! I'm reporting LIVE from MASA headquarters.");
  yield* N('anchor', 'Tomorrow, five brave astronauts will begin a seven-day journey to SATURN.');
  yield* N('anchor', "And with me is the mission's newest astronaut... Callum B. Cheese!");
  yield* N('callum', "Thanks! Yeah, it's a big day for MASA.");
  Scene.p.talker = 'anchor';
  const c = yield ask('anchor', 'So Callum, what does the B stand for?', ['Brave.', 'Banana.', "That's classified."]);
  Scene.p.talker = null;
  if (c === 0) { yield* N('callum', 'Brave. Obviously.'); yield* N('anchor', 'Of course it does!'); }
  else if (c === 1) { yield* N('callum', 'Banana.'); yield* N('anchor', '...Right. Moving on.'); }
  else { yield* N('callum', "That's classified."); yield* N('anchor', 'Fair enough!'); }
  yield* N('anchor', "Who's flying with you?");
  yield* N('callum', 'Boyd O. Algo, best chess player in the galaxy. Christopher T., our scientist.');
  yield* N('callum', 'Anthony Was, our pilot. And Ahmed A. Alamin, our engineer.');
  yield* N('anchor', 'Any nerves?');
  yield* N('callum', 'Nah. What could possibly go wrong on a seven-day trip to Saturn?');
  Scene.p.glitch = true; sfx('keys'); yield wait(0.35); Scene.p.glitch = false;
  yield* N('anchor', 'What could go wrong indeed! Back to you in the studio.');
  yield fadeOut(1);
  Music.stop(); Scene.set('launch', { h: 0, ry: 0 }); yield fadeIn(0.8);
  yield say('masa', 'MASA-1, you are GO for launch.');
  for (const n of ['5', '4', '3', '2', '1']) { Scene.p.big = n; sfx('blip'); Snd.tone(440, 0.2, 'square', 0.15); yield wait(0.75); }
  Scene.p.big = 'LIFTOFF!'; Scene.p.fire = true; Scene.p.shake = true; sfx('rumble'); FX.doShake(4); Snd.tone(880, 0.4, 'square', 0.15);
  yield wait(1); Scene.p.big = null; Music.play('title');
  yield tween(Scene.p, { h: 520, ry: -40 }, 4.5);
  yield fadeOut(0.8);
  yield* gDay(1);
}
