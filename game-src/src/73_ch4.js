// ================= STORY: 2023 - The Mercury Mission =================
Object.assign(SPK, { ollie: ['Ollie', 'ollie'], blake: ['Blake', 'blake'], boss: ['The Boss', 'boss'], gary: ['Gary', 'gary'], nan: ['Nan', 'nan'], dave: ['Dave', 'dave'], kev: ['Kev', 'kev'], tina: ['Tina', 'tina'], cultist: ['Key cultist', 'key'], abom: ['???', 'key'] });
Object.assign(NAME_COL, { ollie: '#80cbc4', blake: '#ffab91', boss: '#b0bec5', gary: '#ef9a9a', nan: '#ce93d8', dave: '#bcaaa4', kev: '#a5d6a7', tina: '#f48fb1', cultist: '#ea80fc', abom: '#ea80fc' });
Object.assign(NAME2, { ollie: 'Ollie', blake: 'Blake', thommas: 'Thommas' });
const C4 = {
  hull: 100, anger: {}, credits: 20, ammo: 30, snacks: 0, flags: {}, apol: {}, status: {}, guns: [], rockets: 0, recruits: [],
  reset() { Object.assign(this, { hull: 100, anger: { junior: 0, ollie: 0, blake: 0 }, credits: 20, ammo: 30, snacks: 1, flags: {}, apol: {}, guns: [], rockets: 0, recruits: [] }); this.resetStatus(); },
  resetStatus() { this.status = { thommas: 'alive', junior: 'alive', ollie: 'alive', blake: 'alive' }; },
  snapshot() { const { hull, anger, credits, ammo, snacks, flags, guns, rockets, recruits } = this; return JSON.parse(JSON.stringify({ hull, anger, credits, ammo, snacks, flags, guns, rockets, recruits })); },
  restore(s) { this.reset(); if (s) Object.assign(this, JSON.parse(JSON.stringify(s))); this.resetStatus(); },
  damage(n, why) { if (n <= 0) return; this.hull = Math.max(0, this.hull - n); UI.toast(`Hull -${n}%` + (why ? ` (${why})` : ''), '#ff8a80'); },
  credit(n) { this.credits += n; UI.toast(`+${n} credits`, '#ffd54f'); },
  hudText() { return Story.mode === 'day' ? `   HULL ${this.hull}%   AMMO ${Math.floor(this.ammo)}` : ''; }
};
function addAnger4(id, n) { if (C4.anger[id] == null || !n) return; C4.anger[id] = clamp(C4.anger[id] + n, 0, 100); UI.toast(`${NAME2[id]} anger ${n > 0 ? '+' : ''}${n}  (${C4.anger[id]}/100)`, n > 0 ? '#ff8a80' : '#a5ff8a'); }
function unlock4(id) { Save.d.endings4 = Save.d.endings4 || {}; Save.d.endings4[id] = true; Save.d.cp4 = null; Save.write(); }

// ---- the 2023 status screen ----
{
  const _db = UI.drawBoard;
  UI.drawBoard = function () {
    if (Story.ch !== 5) return _db.call(this);
    const B = this.board; if (!B) return;
    R(ctx, 0, 0, W, H, '#000');
    ['thommas', 'junior', 'ollie', 'blake'].forEach((id, i) => {
      const y = 4 + i * 38, s = C4.status[id] || 'alive';
      ctx.drawImage(SPR[id].portrait, 8, y + 2, 36, 27);
      const flash = B.hl === id && B.t < 1.2 && Math.floor(B.t * 8) % 2;
      if (!flash) txt('Status: ' + s, 52, y + 3, STATUS_COL[s] || '#5cff5c', 11, 'left', '#000');
      txt(SPK[id][0], W - 8, y + 5, '#fff', 7, 'right');
      if (C4.anger[id] != null) { const a = C4.anger[id], col = a > 60 ? '#ff5252' : a > 30 ? '#ffd54f' : '#69f0ae'; txt('Anger', W - 96, y + 18, '#9fa8da', 6.5); R(ctx, W - 70, y + 19, 62, 5, '#333'); R(ctx, W - 70, y + 19, 62 * a / 100, 5, col); }
      if (B.caption && B.hl === id) txt(B.caption, 60, y + 19, '#fff', 8);
    });
    const hc = C4.hull > 60 ? '#fff' : C4.hull > 30 ? '#ffa726' : '#ff5252';
    txt(`MASA Four: hull ${C4.hull}%`, 8, H - 20, hc, 7);
    txt('2023 the mercury mission', W - 8, H - 11, '#fff', 7, 'right');
    if (B.title) txt(B.title, 8, H - 11, '#ffd54f', 7);
    if (B.t > 0.8 && Math.floor(B.t * 2) % 2) txt('tap / A', W / 2, H - 11, '#777', 6.5, 'center');
  };
}

// ======================================================================
// EARTH
// ======================================================================
const CIVS = {
  gary: { at: [25, 4, 'down'], intro: ["Alright? Want some chips? I've got loads of chips.", "Space, you say? Is there chips in space?"], yes: [['gary', "Mercury?! I get dizzy on a TALL CHAIR, mate."], ['junior', "He's scared of heights. In SPACE."]] },
  nan: { at: [4, 17, 'down'], intro: ["Ooh, astronauts! My grandson's an astronaut, you know.", "Well. He works at a call centre. Same thing."], yes: [['nan', "Oh I'd love to, dear, but I've got bingo on Thursday."], ['thommas', "...Fair enough."]] },
  kev: { at: [34, 4, 'up'], intro: ["Hold on, hold on, I'm on level 99...", "...Who are you?"], yes: [['kev', "Can I bring the arcade machine?"], ['junior', 'No.'], ['kev', 'Then no.']] },
  tina: { at: [20, 11, 'right'], intro: ["Can't stop! Personal best! On a lap!"], yes: [['tina', "SPACE? Ha! Maybe next lap!"], ['none', 'Tina jogs off.']] },
  dave: { at: [8, 18, 'up'], intro: ["Keys cut while you wait. *click* *click*", "Lovely weather on Mercury this time of year. *click*"], yes: [['junior', "...Nobody said anything about Mercury."], ['dave', "*click*"], ['junior', "Let's keep looking, Thommas. Something's off with him."]] },
  ollie: { who: 'ollie_civ', at: [16, 6, 'down'], intro: ["Alright? I'm Ollie.", "I've been training for space my whole life. Well. I've watched a LOT of space films."], yes: [['ollie', "Wait. SPACE? Actual space? YES. YES! When do we leave?"]] },
  blake: { who: 'blake_civ', at: [23, 16, 'up'], intro: ["Name's Blake. I bench 140.", "What do you need?"], yes: [['blake', "Space? Bet. I'm in."]] }
};
function setupStreet(px = 5, py = 6) {
  const S = Story; S.day = 0; S.clock = 480; S.dayDone = false; S.tasks = []; S.events = []; S.roomTrig = {}; S.talkIdx = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = 'EARTH  2023'; S.mode = null; S.zeroG = false; S.wander = true;
  useMap('street'); Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.damaged = false; Ship.blocked.clear(); Ship.dirty = true;
  Combat.stop(); Stealth.stop(); Parts.list = []; World.reset(); Follow.reset();
  World.player = makeActor('player', 'thommas_civ', px, py, 'down');
  for (const id in CIVS) { if (C4.recruits.includes(id) || (id === 'dave' && C4.flags.daveFought)) continue; const c = CIVS[id]; World.npcs[id] = makeActor(id, c.who || id, ...c.at); }
  C4.recruits.forEach((id, i) => { const n = World.npcs[id] = makeActor(id, CIVS[id].who, px, py + 1); n.follow = i + 1; n.noTalk = true; });
  World.snapCam();
}
function streetObjective() {
  const n = C4.recruits.length;
  if (C4.flags.daveFought) { Story.obj = 'Report to the boss (MASA HQ entrance)'; Story.target = 'hqgate'; }
  else { Story.obj = `Find two suitable civilians for the mission (${n}/2)`; Story.target = null; }
}
function* gC4Start() {
  Story.ch = 5; C4.reset(); yield fadeOut(0.5);
  Scene.set('c4title', { caption: 'THE MERCURY MISSION', sub: '2023' }); Music.play('earth'); yield fadeIn(0.8); yield wait(2.6); yield fadeOut(0.8);
  yield* gC4Open();
}
function* gC4Open() {
  Story.ch = 5; Story.checkpoint('open');
  setupStreet(4, 6); Story.wander = false; delete World.npcs.ollie; delete World.npcs.blake;
  for (const id of ['gary', 'nan', 'kev', 'tina', 'dave']) delete World.npcs[id];
  Scene.set('ship'); Story.hud = true; Story.clockLabel = 'EARTH  2023'; Music.play('sad'); FX.fadeTo(0, 0.8);
  yield banner('2023', "Earth. Thommas's flat.", 2.2);
  yield say('thommas', "Two years since the MASA Three. Two years since Marcus.");
  yield say('thommas', "And Callum's in a jar on my coffee table.");
  Story.obj = "Pay your respects to Callum (Coffee table)"; Story.target = 'urn';
  Story.tasks = [{ id: 'urn', spot: 'urn', text: 'Callum', kind: 'story', done: false, run: function* () {
    const c = yield ask('thommas', "Callum's ashes.", ['Snort them', 'Snort them']);
    const r = yield mini('fill', { title: "Snort Callum's ashes", col: '#9e9e9e' });
    sfx('rumble'); FX.doFlash('#cfd8dc', 0.5); FX.doShake(3); Parts.add(World.player.x, World.player.y - 14, 26, ['#9e9e9e', '#cfd8dc', '#ffffff'], 50, 1);
    const urn = FURN.find(f => f.id === 'urn'); if (urn) { urn.lines = true; Ship.dirty = true; }
    yield say('thommas', r === 'win' ? '*SNIIIIIFF*' : '*SNIFF* *cough* *COUGH*');
    yield say('thommas', "...He'd have wanted it this way.");
    yield say('thommas', '...Bit gritty.');
    C4.flags.snorted = true;
  } }];
  yield freeRoam(() => C4.flags.snorted);
  Story.tasks = []; Story.obj = null; Story.target = null;
  sfx('door'); yield wait(0.4);
  const j = makeActor('junior', 'junior_civ', 4, 9, 'up'); World.npcs.junior = j;
  yield moveTo(j, at(4, 7).x, at(4, 7).y, 50); faceTo(World.player, j); faceTo(j, World.player);
  Music.play('earth');
  yield say('junior', "Thommas! The door was open, so I- ...what are you doing?");
  yield say('thommas', 'Nothing. Paying my respects.');
  yield say('junior', "Is that... Callum?");
  yield say('thommas', 'Some of him.');
  yield say('junior', "Right. Okay. I'm not going to ask.");
  yield say('junior', "Listen. The boss has a secret mission. A big one.");
  yield say('junior', "But he needs more astronauts. Since Marcus... it's just us two.");
  yield say('junior', "So he's picked us to roam the streets and find suitable civilians.");
  yield say('thommas', 'Civilians? In SPACE?');
  yield say('junior', "Two of them. Come on. Bring your coat.");
  yield fadeOut(0.6);
  yield* gC4Street(true);
}
function* gC4Street(fresh) {
  Story.ch = 5; Story.checkpoint('street');
  setupStreet(5, 11); Story.hud = true; Scene.set('ship'); Music.play('earth');
  const j = World.npcs.junior = makeActor('junior', 'junior_civ', 5, 11); j.follow = 0; j.noTalk = true;
  streetObjective(); FX.fadeTo(0, 0.6);
  if (fresh) { yield banner('THE HIGH STREET', 'Find two new astronauts', 2.2); yield say('junior', "Talk to people. Look for anyone who seems... astronaut-y."); }
  yield freeRoam(() => C4.flags.toHQ || (C4.recruits.length >= 2 && !C4.flags.daveFought));
  if (!C4.flags.daveFought) { yield* gC4Dave(); }
  if (!C4.flags.toHQ) { streetObjective(); yield freeRoam(() => C4.flags.toHQ); }
  Story.hud = false; Story.wander = false; yield fadeOut(0.8);
  yield* gC4Brief();
}
function* gC4Civ(id) {
  const n = World.npcs[id], p = World.player, c = CIVS[id]; if (!n || !c) return;
  faceTo(n, p); faceTo(p, n);
  const k = Story.talkIdx[id] || 0; Story.talkIdx[id] = k + 1;
  for (const l of (k === 0 ? c.intro : [c.intro[c.intro.length - 1]])) yield say(id, l);
  if (C4.recruits.length >= 2) { yield say('junior', "We've got our two, Thommas."); return; }
  const ch = yield ask('thommas', `Pick ${SPK[id][0]} for the mission?`, ['Pick them!', 'Keep looking']);
  if (ch !== 0) return;
  for (const [who, l] of c.yes) yield say(who, l);
  if (id === 'ollie' || id === 'blake') {
    C4.recruits.push(id); n.follow = C4.recruits.length; n.noTalk = true; sfx('win');
    UI.toast(`${SPK[id][0]} joins the crew!  (${C4.recruits.length}/2)`, '#69f0ae'); streetObjective();
    if (C4.recruits.length === 1) yield say('junior', 'One down. One to go.');
  }
}
const DAVE_SPOTS = [[6, 17], [9, 17], [3, 19], [8, 20], [5, 19], [10, 19], [7, 15], [4, 16]];
function* gC4Dave() {
  const p = World.player, d = World.npcs.dave;
  yield say('junior', "That's our two. Let's get back to HQ.");
  if (d) { d.noWander = true; d.wpath = null; const ok = (x) => Guide.walk(Math.floor(x / TS), Math.floor((p.y - 2) / TS)); d.x = ok(p.x + 28) ? p.x + 28 : ok(p.x - 28) ? p.x - 28 : p.x; d.y = p.y + (d.x === p.x ? 20 : 0); faceTo(d, p); faceTo(p, d); }
  yield say('dave', "Going somewhere, lads? Somewhere... HOT? *click* *click* *click*");
  yield say('blake', "Why is his keyring moving?");
  sfx('keys'); FX.doShake(5); FX.doFlash('#ffd54f', 0.4);
  yield say('none', "Dave's keyring bursts apart. The keys sprout eyes. Every key on his stall starts to click.");
  yield say('junior', 'KEYS! HERE! ON EARTH!');
  yield say('thommas', 'No guns. Fists it is.');
  for (;;) {
    if (World.npcs.dave) World.npcs.dave.vis = false;
    Music.play('danger'); UI.toast(Input.touch ? 'Tap FIRE to punch!' : 'A to punch!', '#ffd54f');
    const sx = (d ? d.x : p.x + 30), sy = (d ? d.y : p.y);
    Combat.start({ armed: true, melee: true, hp: 8, spawns: [[2, 11], [20, 12], [12, 10], [30, 11]], max: 6, rate: 1.4, total: 16, killAll: true, enemyHp: 3, heartChance: 0.25,
      initial: [[sx - 14, sy - 8], [sx + 12, sy - 6], [sx, sy + 10], [sx + 16, sy + 8]] });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop();
    if (res === 'win') break;
    Music.play('bad'); yield say('none', 'The Keys pile on top of Thommas...');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']); if (c !== 0) { Game.toTitle(); return; }
    for (const n of Follow.allies()) { n.x = p.x; n.y = p.y; }
  }
  C4.flags.daveFought = true; delete World.npcs.dave; Music.play('earth');
  yield say('ollie', '...Is THAT normal? Is that what space is like?');
  yield say('thommas', "That's what the Keys are like.");
  yield say('junior', "Keys. On Earth. The boss needs to hear about this.");
  streetObjective();
}
function* gC4Brief() {
  Story.ch = 5; Story.checkpoint('brief');
  Scene.set('hq4', { civ: true }); Music.play('tense'); yield fadeIn(1);
  yield banner('MASA HQ', 'Top secret', 2);
  yield* T2('boss', 'Thommas. Junior. And... who are these two?');
  yield* T2('junior', 'Ollie and Blake. Our new astronauts.');
  yield* T2('ollie', 'Hi!'); yield* T2('blake', 'Alright.');
  yield* T2('boss', "Hmm. They'll do. Sit down. What I'm about to tell you is TOP SECRET.");
  yield* T2('boss', "The Keys survived. Not all of them were in that city on Saturn.");
  yield* T2('boss', "They've built a secret base on Mercury. Under the surface, where the sun hides them.");
  yield* T2('boss', "And for months they've been sending Keys to Earth. House keys. Car keys. Keys on keyrings.");
  yield* T2('boss', "They blend in. They spread. Every lock on Earth is a door for them.");
  yield* T2('thommas', "We just punched about twenty of them outside a key-cutting stall.");
  yield* T2('boss', "Then you know. Your mission: fly to Mercury, find the base, and destroy it.");
  yield* T2('boss', "We lost Marcus to these things. I'm not losing anyone else. Three days. Go.");
  yield* T2('junior', 'We could really use Meshach right now.');
  yield* T2('thommas', 'No.');
  yield fadeOut(1);
  Music.stop(); Scene.set('launch', { h: 0, ry: 0, label: 'MASA FOUR' }); yield fadeIn(0.8);
  yield say('boss', 'MASA Four, you are GO for launch.');
  for (const n of ['3', '2', '1']) { Scene.p.big = n; Snd.tone(440, 0.2, 'square', 0.15); yield wait(0.7); }
  Scene.p.big = 'LIFTOFF!'; Scene.p.fire = true; Scene.p.shake = true; sfx('rumble'); FX.doShake(4);
  yield say('ollie', 'AAAAAAAAAAAAAAAAAA');
  yield wait(0.6); Scene.p.big = null; Music.play('title'); yield tween(Scene.p, { h: 520, ry: -40 }, 3.2); yield fadeOut(0.8);
  yield* gC4Day(1);
}

// ======================================================================
// THE MASA FOUR
// ======================================================================
const DLG4 = {
  junior: ["Two years ago I was the new guy. Now I'm the old guy. Weird.", "Mercury's the closest planet to the sun. So... sunscreen?", "I keep thinking about Marcus.", "Whatever's down there, we stick together."],
  ollie: ["This is the best day of my LIFE.", "Why is the toilet like that? WHY is the toilet like that?", "I've decided I'm not scared. I've decided that. Okay?", "If we die, tell my mum I was brave."],
  blake: ["I did 200 press-ups this morning. In zero gravity it doesn't count.", "Thommas, why does your nose look grey?", "That Key on Earth tried to bite me. I bit it back.", "Let's go punch some keys."]
};
const REACT4 = {
  junior: { punch: ['Ow! Thommas!', 'Seriously?!', "I will tell the boss."], insult: ['Wow.', 'Cheers, Thommas.'], sorry: ["Fine."], snack: ['Thanks.'], angry: ['Not now.'] },
  ollie: { punch: ['OW! Is this like a space tradition?', 'I am NOT crying.', 'Okay, that one hurt.'], insult: ['...Rude.', "I'm literally new."], sorry: ['Aw, s\'alright.'], snack: ['SNACKS!'], angry: ["Leave me alone, Thommas."] },
  blake: { punch: ['...Did you just punch me?', 'Do that again. I dare you.', "Right. You and me. After the mission."], insult: ['Says the man with ash on his nose.', 'Weak.'], sorry: ['Yeah, alright.'], snack: ['Protein? No? Fine.'], angry: ['Walk away, Thommas.'] }
};
const INSULTS4 = ["You're slower than a Key with no legs.", 'My nan could fly this ship better.', "You've got the brain of a used teabag.", 'Did they find you in a skip?'];
function* gC4Talk(id) {
  const n = World.npcs[id], p = World.player; if (!n) return;
  const old = n.dir; faceTo(n, p); faceTo(p, n);
  const task = Story.tasks.find(t => !t.done && t.spot === 'npc:' + id && Story.avail(t));
  if (task) { yield* task.run(); Story.taskDone(task); C4.credit(5); return; }
  const opts = ['Talk', 'Punch', 'Insult', 'Apologise']; if (C4.snacks > 0) opts.push(`Give snacks (${C4.snacks})`); opts.push('Leave');
  const c = yield ask('thommas', `${NAME2[id]}  (anger ${C4.anger[id]}/100)`, opts), o = opts[c] || 'Leave', R4 = REACT4[id];
  if (o === 'Talk') { if (C4.anger[id] > 60) yield say(id, pick(R4.angry)); else { const L = DLG4[id]; yield say(id, L[Math.min(L.length - 1, Story.day - 1 + (Story.talkIdx[id] || 0) % 2)]); Story.talkIdx[id] = (Story.talkIdx[id] || 0) + 1; } }
  else if (o === 'Punch') { sfx('hurt'); FX.doShake(4); Parts.add(n.x, n.y - 10, 8, ['#fff', '#ffd54f'], 50, 0.3); const dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy) || 1; for (let i = 0; i < 4; i++) moveActor(n, dx / d * 3, dy / d * 3); yield wait(0.2); yield say(id, R4.punch[Math.min(2, Math.floor(C4.anger[id] / 35))]); addAnger4(id, 20); }
  else if (o === 'Insult') { yield say('thommas', pick(INSULTS4)); yield say(id, pick(R4.insult)); addAnger4(id, 10); }
  else if (o === 'Apologise') { if (C4.apol[id] === Story.day) yield say(id, 'You already said sorry today.'); else { C4.apol[id] = Story.day; yield say('thommas', 'Sorry.'); yield say(id, pick(R4.sorry)); addAnger4(id, -10); } }
  else if (o.startsWith('Give snacks')) { C4.snacks--; yield say(id, R4.snack[0]); addAnger4(id, -15); }
  n.dir = old;
  if (C4.anger[id] >= 100) {
    sfx('hurt'); FX.doShake(8); FX.doFlash('#ff0000', 0.6);
    yield say('none', `${NAME2[id]} has had ENOUGH. Thommas gets knocked out cold.`); C4.anger[id] = 60;
    yield fadeOut(0.8); yield say('none', 'Thommas is out for the rest of the day. Anything left unfixed stays broken.'); Story.dayDone = true;
  }
}
function* gC4GetGuns() { const p = World.player; p.gun = true; Arms.rockets = 0; Arms.set(['blaster', 'shotgun']); sfx('pickup'); UI.toast('Got a blaster and a shotgun!', '#ffd54f'); yield say('thommas', 'Blaster. Shotgun. Lovely.'); yield say('ollie', 'Can I have a gun?'); yield say('thommas', 'No.'); }
function* gC4Drill() { yield say('thommas', 'The cave kit. Unlocked.'); Arms.give('minigun'); Arms.give('laser'); Arms.give('rocket', 3); }
function* gC4Cook() { yield say('thommas', 'Space toasties. Eat up, rookies.'); yield say('blake', '...These are actually good.'); for (const id of ['junior', 'ollie', 'blake']) addAnger4(id, -15); }
const C4DAYS = {
  1: { sub: 'Next stop: Mercury', npcs: { junior: [34, 12, 'up'], ollie: [20, 4, 'down'], blake: [13, 16, 'up'] },
    tasks: [{ id: 'a', spot: 'weapons', text: 'Get your guns (Weapons Locker)', kind: 'story', run: gC4GetGuns },
      { id: 'b', spot: 'nav', text: 'Enter the Mercury course code (Bridge)', kind: 'keypad', opt: { len: 5 } },
      { id: 'c', spot: 'o2_scrub', text: 'Reroute coolant to the sun shield (Systems Room)', kind: 'pipes' },
      { id: 'd', spot: 'kitchen', text: 'Cook dinner for the new guys (Kitchen)', kind: 'catch', post: gC4Cook }],
    intro: function* () { yield say('ship', 'Welcome aboard the MASA Four. Tip: open the crew status screen from the pause menu.'); yield say('ollie', "Why is everything so SMALL in here?"); } },
  2: { sub: 'Getting hotter', npcs: { junior: [13, 4, 'down'], ollie: [3, 14, 'down'], blake: [24, 16, 'up'] },
    tasks: [{ id: 'a', spot: 'comms', text: 'Rewire the sun visor (Bridge)', kind: 'wires' },
      { id: 'b', spot: 'nav', text: 'Scan for Key signals (Bridge)', kind: 'scan' },
      { id: 'c', spot: 'fuel_pump', text: 'Pump coolant into the tanks (Systems Room)', kind: 'pump', opt: { col: '#4fc3f7' } },
      { id: 'p', spot: 'breakers', text: 'PROBLEM: Stamp out the sparking breakers (Systems Room)', kind: 'whack', opt: { what: 'spark' }, problem: true }],
    events: [{ at: 0.45, fn: function* () { yield say('blake', '(radio) Thommas. There was a key in my gym bag. It just BIT me.'); yield say('thommas', "(radio) A stowaway from Earth. Where there's one..."); yield say('junior', "(radio) ...there's more. Keep your guns close tonight."); } }] },
  3: { sub: 'Mercury', npcs: { junior: [35, 15, 'left'], ollie: [6, 16, 'left'], blake: [20, 4, 'down'] },
    tasks: [{ id: 'a', spot: 'weapons', text: 'Unlock the cave kit (Weapons Locker)', kind: 'dial', post: gC4Drill },
      { id: 'b', spot: 'heat_vent', text: 'Keep the heat shield steady (Engine Room)', kind: 'balance' },
      { id: 'c', spot: 'comms', text: 'Lock onto the Key base signal (Bridge)', kind: 'align' },
      { id: 'p', spot: 'crate_a', text: 'PROBLEM: Weld the heat-cracked hull (Cargo Hold)', kind: 'weld', problem: true }],
    intro: function* () { yield say('junior', "There it is. Mercury. And the sun's RIGHT there."); yield say('ollie', "I can feel my eyebrows cooking."); } }
};
function setupC4Ship(day, px = 10, py = 3) {
  const S = Story; S.day = day; S.clock = 480; S.dayDone = false; S.tasks = []; S.events = []; S.roomTrig = {}; S.talkIdx = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = null; S.mode = null; S.zeroG = false; S.wander = false;
  useMap('masa4'); Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.damaged = false; Ship.blocked.clear(); Ship.dirty = true;
  const br = FURN.find(q => q.id === 'hull_cargo'); if (br) br.on = false;
  Combat.stop(); Stealth.stop(); Parts.list = []; World.reset(); Follow.reset();
  World.player = makeActor('player', 'thommas', px, py, 'down');
  if (C4.guns && C4.guns.length) { World.player.gun = true; Arms.rockets = C4.rockets || 0; Arms.set(C4.guns); }
  C4.resetStatus();
  const D = C4DAYS[clamp(day, 1, 3)];
  for (const id in D.npcs) World.npcs[id] = makeActor(id, id, ...D.npcs[id]);
  World.snapCam();
}
function* gC4Travel(n, extra = {}) {
  Scene.set('space4', Object.assign({ day: n, caption: `DAY ${n}`, sub: n >= 3 ? 'Mercury' : `${3 - n + 1} days to Mercury` }, extra));
  Music.play(n >= 3 ? 'tense' : 'ship2'); yield fadeIn(0.8); yield wait(2.2); yield fadeOut(0.6);
}
function* gC4Day(n) {
  if (n > 3) { yield* gC4Descent(); return; }
  Story.ch = 5; Story.checkpoint('day', { day: n });
  yield* gC4Travel(n);
  const D = C4DAYS[n];
  setupC4Ship(n); Scene.set('ship'); Story.hud = true; Story.mode = 'day'; Story.clockOn = true; Music.play(n >= 3 ? 'tense' : 'ship2');
  for (const t of D.tasks) Story.tasks.push(Object.assign({ done: false }, t));
  Story.events = (D.events || []).map(e => Object.assign({ fired: false }, e));
  yield fadeIn(0.6); yield banner(`DAY ${n}`, D.sub, 2.2);
  if (D.intro) yield* D.intro();
  yield freeRoam(() => Story.dayDone || C4.hull <= 0);
  Story.clockOn = false; Story.mode = null; Story.hud = false;
  for (const t of Story.tasks) if (t.problem && !t.done) C4.damage(10, 'left unfixed');
  if (C4.hull <= 0) { yield* gC4HullFail(); return; }
  yield fadeOut(1);
  if (n === 2) { if (!(yield* gC4KeyFight())) return; }
  FX.fadeTo(0, 0.01); Scene.set('black'); C4.status.thommas = 'sleeping';
  yield board(null, null, `DAY ${n} COMPLETE`); C4.status.thommas = 'alive'; FX.fadeTo(1, 0.01);
  yield* gC4Day(n + 1);
}
function* gC4HullFail() {
  Music.play('bad'); yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.4); sfx('explode');
  yield say('none', 'The MASA Four cooks in the heat and cracks apart. Keep the hull patched!');
  const c = yield ask('none', 'Try again?', ['Retry from the last checkpoint', 'Back to title']);
  if (c === 0) Game.cont4(); else Game.toTitle();
}
const C4VENTS = [[3, 7], [4, 14], [12, 10], [26, 11], [11, 16], [19, 4], [22, 17], [33, 16]];
function* gC4KeyFight() {
  for (;;) {
    setupC4Ship(2, 20, 10); Scene.set('ship'); Ship.red = true; Story.hud = true; Story.clockLabel = 'DAY 2  NIGHT'; Story.obj = 'Fight off the stowaway Keys!';
    for (const id of ['junior', 'ollie', 'blake']) { const n = World.npcs[id]; n.x = World.player.x + rnd(-20, 20); n.y = World.player.y + rnd(-8, 8); n.follow = ['junior', 'ollie', 'blake'].indexOf(id); n.noTalk = true; }
    if (!World.player.gun) { World.player.gun = true; Arms.set(['blaster', 'shotgun']); }
    if (C4.ammo < 24) C4.ammo = 24;
    Music.play('danger'); FX.fadeTo(0, 0.5); yield wait(0.5);
    yield banner('KEY ATTACK', 'The stowaways hatched', 2);
    yield say('blake', "They came out of my GYM BAG!");
    Combat.start({ armed: true, hp: 6, dur: 40, durLabel: 'FIGHT OFF THE KEYS', spawns: C4VENTS, max: 9, rate: t => Math.max(0.8, 1.9 - t * 0.03), enemyHp: 3, heartChance: 0.14 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result, left = Combat.en.length; Combat.stop(); Ship.red = false; Story.hud = false; Story.obj = null;
    if (res === 'time') { sfx('win'); C4.damage(4 + left * 2, 'Key attack'); yield fadeOut(0.8); return true; }
    yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.3); Music.play('bad');
    yield say('none', 'The Keys overwhelmed the crew...');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']);
    if (c !== 0) { Game.toTitle(); return false; }
    FX.fadeTo(1, 0.01);
  }
}

// ======================================================================
// MERCURY
// ======================================================================
FLY_THEMES.sun = { bg: '#140500', speed: 95, rate: 0.55, kinds: ['rock', 'rock', 'junk'], keys: 0.25, pickups: 0.15, maxHits: 6 };
{
  const _d = MG.fly.draw;
  MG.fly.draw = function (o) {
    _d.call(this, o);
    if (o.theme === 'sun') { const gr = ctx.createRadialGradient(W, 0, 10, W, 0, 220); gr.addColorStop(0, 'rgba(255,200,80,0.35)'); gr.addColorStop(1, 'rgba(255,80,0,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
  };
}
function* gC4Descent() {
  Story.ch = 5; Story.day = 3; Story.checkpoint('descent');
  Scene.set('space4', { day: 4 }); Music.play('danger'); yield fadeIn(0.5);
  yield say('junior', "Solar wind's throwing rocks everywhere. Thommas, you're flying.");
  for (let tries = 0; ; tries++) {
    const r = yield mini('fly', Object.assign({ theme: 'sun', title: 'Descend through the solar wind', dur: 25 }, tries >= 2 ? { maxHits: 9 } : {}));
    const hits = (Mini.lastO && Mini.lastO.hits) || 0; if (hits) C4.damage(hits * 3, 'rocks');
    if (r === 'win') break;
    if (C4.hull <= 0) { yield* gC4HullFail(); return; }
    yield say('junior', "Pull up! Go round again!");
  }
  yield fadeOut(0.6);
  Scene.set('mercury', { shipX: 120, shipY: -40, flying: true, crew: [] }); Music.play('caves'); yield fadeIn(0.8);
  yield tween(Scene.p, { shipX: 40, shipY: 98 }, 2.4); Scene.p.flying = false; sfx('rumble'); FX.doShake(4);
  yield banner('MERCURY', 'The closest planet to the sun', 2.4);
  Scene.p.crew = ['thommas', 'junior', 'ollie', 'blake']; Scene.p.cx = 110;
  yield say('junior', "430 degrees in the day. Minus 180 at night. And somewhere under here... the Keys.");
  yield say('blake', "There. A cave. Something's glowing down there.");
  yield say('thommas', "We go in, find the base, blow it up, go home.");
  yield say('ollie', 'Easy.');
  yield tween(Scene.p, { cx: 250 }, 2);
  yield fadeOut(0.8);
  yield* gC4Caves1();
}
function setupCaves(px, py) {
  const S = Story; S.tasks = []; S.events = []; S.roomTrig = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = 'MERCURY'; S.mode = null; S.wander = false; S.zeroG = false;
  useMap('caves'); Ship.dark = true; Ship.darkA = 0.8; Ship.darkR = 78; Ship.red = false; Ship.frost = false; Ship.blocked.clear();
  for (const id of ['gate1', 'gate2', 'gate3']) { const f = FURN.find(q => q.id === id); if (f) f.on = !C4.flags[id + 'Open']; }
  const circ = FURN.find(q => q.id === 'circle'); if (circ) circ.dead = !!C4.flags.ritualBroken;
  Ship.dirty = true;
  Combat.stop(); Stealth.stop(); Parts.list = []; World.reset(); Follow.reset();
  World.player = makeActor('player', 'thommas', px, py, 'right'); World.player.gun = true;
  Arms.rockets = Math.max(C4.rockets || 0, Arms.rockets); Arms.set(C4.guns && C4.guns.length ? C4.guns : ['blaster', 'shotgun', 'minigun', 'laser', 'rocket']);
  if (C4.ammo < 30) C4.ammo = 30;
  ['junior', 'ollie', 'blake'].forEach((id, i) => { const n = World.npcs[id] = makeActor(id, id, px - 1, py); n.follow = i; n.noTalk = true; });
  World.snapCam();
}
function caveObj(text, target) { Story.obj = text; Story.target = target || null; }
function* caveFight(cfg, label) {
  for (;;) {
    Music.play('danger'); Story.hud = true;
    const snap = { x: World.player.x, y: World.player.y };
    Combat.start(Object.assign({ armed: true, hp: 7, heartChance: 0.16 }, cfg));
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop(); Ship.darkA = 0.8; Ship.darkR = 78;
    if (res === 'win' || res === 'time') { Music.play('caves'); return true; }
    Music.play('bad'); yield say('none', `${label}...`);
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']);
    if (c !== 0) { Game.toTitle(); return false; }
    World.player.x = snap.x; World.player.y = snap.y; for (const n of Follow.allies()) { n.x = snap.x; n.y = snap.y; } World.snapCam();
  }
}
function* gC4Caves1() {
  Story.ch = 5; Story.checkpoint('caves1');
  setupCaves(3, 3); Scene.set('ship'); Story.hud = true; Music.play('caves'); FX.fadeTo(0, 0.8);
  yield banner('UNDER MERCURY', 'Find the Key base', 2.2);
  yield say('ollie', "It's so dark. Why is it so dark?");
  yield say('junior', 'Stay together. Shoot anything that clicks.');
  caveObj('Go deeper into the caves', { x: 12 * TS, y: 4 * TS });
  C4.flags.wallWoke = false;
  Story.roomTrig.tun1 = function* () { C4.flags.wallWoke = true; };
  yield freeRoam(() => C4.flags.wallWoke);
  yield say('blake', "That wall... it's MOVING.");
  yield say('none', 'The wall is made of Keys. Hundreds of them. They peel off, one by one.');
  { const g1 = FURN.find(q => q.id === 'gate1'); if (g1) { g1.on = false; Ship.dirty = true; } }
  if (!(yield* caveFight({ initial: [[12 * TS + 8, 3 * TS + 10], [12 * TS + 8, 4 * TS + 10], [13 * TS + 2, 3 * TS + 6], [13 * TS + 2, 5 * TS], [11 * TS, 4 * TS + 6]], spawns: [[13, 3], [13, 4]], max: 4, rate: 1.4, total: 12, killAll: true, enemyHp: 3 }, 'The Keys swarm the crew'))) return;
  C4.flags.gate1Open = true; const g1 = FURN.find(q => q.id === 'gate1'); if (g1) { g1.on = false; Ship.dirty = true; }
  yield say('thommas', "Through. Keep moving.");
  caveObj('Go deeper into the caves', { x: 21 * TS, y: 5 * TS });
  C4.flags.hatchIn = false; Story.roomTrig.hatch = function* () { C4.flags.hatchIn = true; };
  yield freeRoam(() => C4.flags.hatchIn);
  yield say('junior', "Nests. Full of Keys. This is where they're making them.");
  yield say('thommas', 'Then we burn it down.');
  if (!(yield* caveFight({ dur: 40, durLabel: 'DESTROY THE HATCHERY', spawns: [[18, 3], [23, 3], [18, 7], [24, 7]], max: 10, rate: t => Math.max(0.6, 1.5 - t * 0.02), enemyHp: 3 }, 'The hatchery swarms the crew'))) return;
  for (const f of FURN) if (f.kind === 'nest') f.kind = 'rock'; C4.flags.gate2Open = true; const g2 = FURN.find(q => q.id === 'gate2'); if (g2) g2.on = false; Ship.dirty = true;
  sfx('explode'); FX.doShake(5); yield say('none', 'The nests collapse. The wall of Keys over the shaft crumbles to dust.');
  yield* gC4Caves2(false);
}
function* gC4Caves2(fromSave) {
  Story.ch = 5; Story.checkpoint('caves2');
  if (fromSave) { C4.flags.gate1Open = C4.flags.gate2Open = true; setupCaves(21, 7); Scene.set('ship'); FX.fadeTo(0, 0.6); }
  Story.hud = true; Music.play('caves');
  caveObj('Head down the shaft', { x: 20 * TS + 8, y: 14 * TS });
  C4.flags.magmaIn = false; Story.roomTrig.magma = function* () { C4.flags.magmaIn = true; };
  yield freeRoam(() => C4.flags.magmaIn);
  yield say('none', 'Keys in robes. Chanting. Their eyes glow purple.');
  yield say('cultist', 'O ALGO... O ALGO... HE RETURNS...');
  yield say('ollie', 'Are they doing... MAGIC?');
  yield say('thommas', 'Dark magic. Brilliant. Dodge the purple stuff.');
  if (!(yield* caveFight({ dur: 45, durLabel: 'SURVIVE THE DARK MAGIC', spawns: [[9, 14], [25, 14], [10, 18], [25, 20], [17, 14]], max: 9, rate: t => Math.max(0.8, 1.7 - t * 0.02), enemyHp: 3, cultChance: 0.4, cultHp: 4 }, 'The dark magic overwhelms the crew'))) return;
  yield say('junior', 'A stone door. With a crank. Thommas?');
  caveObj('Crank the stone door open (Tunnel)', 'gate3');
  Story.tasks = [{ id: 'door', spot: 'gate3', text: 'Crank the stone door open', kind: 'crank', opt: { what: 'DOOR', title: 'Crank the stone door open' }, done: false, post: function* () { C4.flags.gate3Open = true; const f = FURN.find(q => q.id === 'gate3'); if (f) { f.on = false; Ship.dirty = true; } sfx('rumble'); FX.doShake(4); } }];
  Story.mode = null;
  yield freeRoam(() => C4.flags.gate3Open);
  Story.tasks = [];
  yield* gC4Ritual(false);
}
const RITUAL_RING = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [34.5 * TS + Math.cos(a) * 46, 11.5 * TS + Math.sin(a) * 40]; });
function* gC4Ritual(fromSave) {
  Story.ch = 5; Story.checkpoint('ritual');
  if (fromSave) { C4.flags.gate1Open = C4.flags.gate2Open = C4.flags.gate3Open = true; setupCaves(27, 17); Scene.set('ship'); FX.fadeTo(0, 0.6); }
  Story.hud = true; Music.play('ritual');
  caveObj('Go through the stone door', { x: 31 * TS, y: 17 * TS });
  C4.flags.ritualIn = false; Story.roomTrig.ritual = function* () { C4.flags.ritualIn = true; };
  yield freeRoam(() => C4.flags.ritualIn);
  Story.hud = false;
  const p = World.player; yield moveTo(p, at(32, 15).x, at(32, 15).y, 50); p.dir = 'up';
  for (const n of Follow.allies()) { n.x = p.x + rnd(-14, 14); n.y = p.y + rnd(4, 12); }
  { const g3 = FURN.find(q => q.id === 'gate3'); if (g3) { g3.on = true; Ship.dirty = true; } sfx('door'); FX.doShake(3); }
  yield say('none', 'BOOM. The stone door slams shut behind them.');
  for (let i = 0; i < RITUAL_RING.length; i++) { const k = makeActor('cult' + i, 'key', 0, 0); Object.assign(k, { x: RITUAL_RING[i][0], y: RITUAL_RING[i][1], img: SPR.cultkey, noTalk: true }); World.npcs['cult' + i] = k; }
  yield say('none', 'A huge chamber. Purple candles. A circle carved into the floor.');
  yield say('none', 'And on the altar... a body.');
  yield say('thommas', "...Is that-");
  yield say('junior', 'Ahmed. From the 2017 mission.');
  yield say('blake', "They kept his BODY?");
  yield say('cultist', 'O ALGO... RETURN TO US... O ALGO... RISE...');
  yield say('ollie', "They're trying to bring him BACK.");
  yield say('thommas', "Not today. Light 'em up!");
  for (let i = 0; i < RITUAL_RING.length; i++) delete World.npcs['cult' + i];
  if (!(yield* caveFight({ initial: RITUAL_RING, spawns: [], max: 0, killAll: true, cultChance: 1, cultHp: 5 }, 'The cultists overwhelm the crew'))) return;
  yield* gC4Boss(false);
}
function* gC4Boss(fromSave) {
  Story.ch = 5; Story.checkpoint('boss');
  if (fromSave) { C4.flags.gate1Open = C4.flags.gate2Open = C4.flags.gate3Open = true; setupCaves(34, 19); Scene.set('ship'); FX.fadeTo(0, 0.6); }
  { const g3 = FURN.find(q => q.id === 'gate3'); if (g3) { g3.on = true; Ship.dirty = true; } }
  const p = World.player; Story.hud = false; p.x = at(34, 19).x; p.y = at(34, 19).y; p.dir = 'up'; for (const n of Follow.allies()) { n.x = p.x + rnd(-16, 16); n.y = p.y + 6; } World.snapCam();
  for (;;) {
    sfx('rumble'); FX.doShake(6); Music.play('ritual');
    yield say('none', 'The dead Keys start sliding across the floor. Into the circle. Onto each other.');
    yield say('none', 'They fuse. Hundreds of Keys, grafted together into one sloppy, breathing THING.');
    sfx('keys'); FX.doFlash('#7c4dff', 0.8); FX.doShake(8);
    yield say('abom', 'O... ALGO...');
    yield say('ollie', 'NOPE. NOPE. NOPE.');
    yield say('thommas', 'Everyone shoot the ugly one!');
    Music.play('abom'); Story.hud = false;
    UI.toast(Input.touch ? 'Tap GUN to switch guns. Rockets hit hardest!' : 'C to switch guns. Rockets hit hardest!', '#ffd54f');
    Combat.start({ armed: true, hp: 8, boss: true, bossType: 'abom', bossName: 'THE KEY ABOMINATION', bx: 34.5 * TS, by: 14.5 * TS, bossHp: 250, spawns: [], max: 6, heartChance: 0.12, enemyHp: 2, cultHp: 4 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop(); Ship.darkA = 0.8; Ship.darkR = 78;
    if (res === 'win') break;
    Music.play('bad'); yield say('none', 'The Abomination swallows the crew whole...');
    const c = yield ask('none', 'Try again?', ['Retry the boss', 'Back to title']);
    if (c !== 0) { Game.toTitle(); return; }
    p.x = at(34, 19).x; p.y = at(34, 19).y; for (const n of Follow.allies()) { n.x = p.x; n.y = p.y; } World.snapCam();
  }
  Music.play('ritual');
  yield say('none', 'The Abomination falls apart. Hundreds of dead Keys clatter across the floor.');
  yield say('junior', "The circle's still glowing. The ritual's still going!");
  caveObj('Break the ritual (Altar)', 'altar'); Story.hud = true;
  Story.tasks = [{ id: 'rit', spot: 'altar', text: 'Break the ritual', kind: 'simon', opt: { len: 6, title: 'Copy the runes to break the ritual' }, done: false, post: function* () { C4.flags.ritualBroken = true; const f = FURN.find(q => q.id === 'circle'); if (f) { f.dead = true; Ship.dirty = true; } FX.doFlash('#fff', 0.6); sfx('explode'); } }];
  yield freeRoam(() => C4.flags.ritualBroken);
  Story.tasks = []; Story.hud = false; Music.play('sad');
  yield say('none', 'The circle goes dark. The candles snuff out.');
  yield say('junior', "It's over. It didn't work.");
  yield say('blake', 'What about him?');
  yield say('thommas', "Leave him. He's been through enough.");
  yield say('thommas', "Now let's get off this rock.");
  yield fadeOut(1);
  yield* gC4End();
}
function* gC4End() {
  Story.ch = 5; Ship.dark = false;
  Scene.set('mwindow', { crew: ['thommas', 'junior', 'ollie', 'blake'], ahmed: false }); Music.play('caves'); yield fadeIn(1.2);
  yield say('none', 'The MASA Four lifts off. Thommas looks out of the window one last time.');
  yield wait(1.2);
  Scene.p.ahmed = true; Scene.p.ahmedX = 60;
  yield tween(Scene.p, { ahmedX: 130 }, 4);
  yield say('none', 'Down on the surface, a figure is walking across Mercury.');
  yield tween(Scene.p, { ahmedX: 170 }, 2.5);
  yield say('thommas', '...Did anyone else see that?');
  yield say('ollie', 'See what?');
  yield tween(Scene.p, { ahmedX: 230 }, 3);
  yield say('thommas', '...Nothing. Let\'s go home.');
  yield fadeOut(1.5);
  unlock4('ahmed'); Music.play('ritual');
  yield endCard('THE END?', '2023 ending: Ahmed walks again', '#ce93d8');
  Game.openCredits(true, 4);
}

// ---- interactions ----
const FLAVOR4 = {
  bed4: "Thommas's bed. There's a photo of the 2019 crew on the wall.", sofa: 'A purple sofa. It has seen things.', tv: 'The telly. MASA NEWS 24 is on mute.', fountain: 'A fountain. Someone has thrown a key in it. ...Did it just move?',
  chipcounter: 'The chip shop counter. Everything is in batter.', chipfridge: 'Fizzy drinks. All of them blue.', arcade0: 'SPACE KEYS 3. High score: KEV.', arcade1: 'An arcade machine. Insert coin.', arcade2: 'Pac-Key. Hmm.', arcade3: "It's out of order.",
  busstop: 'The number 12. Due in: never.', stall1: 'Apples. Bananas. A suspicious key.', stall2: 'KEYS CUT WHILE U WAIT. The keys on display are... watching you.', bin1: 'Bins. Smells like bins.', weights1: 'Weights. Heavy.', tread1: 'A treadmill.',
  hqgate: 'MASA HQ. Staff only.', altar: 'An altar of black stone.', bunk: null
};
function* gC4Spot(id) {
  const S = Story, task = S.tasks.find(t => !t.done && t.spot === id && S.avail(t));
  if (task) {
    if (task.kind === 'story') { yield* task.run(); task.done = true; return; }
    const res = yield mini(task.kind, Object.assign({ title: task.text, day: Story.day }, task.opt || {}));
    if (res === 'win') { Story.taskDone(task); if (Story.mode === 'day') C4.credit(5); if (task.post) yield* task.post(); }
    return;
  }
  if (id === 'hqgate' && MAP.id === 'street') { if (C4.flags.daveFought) { C4.flags.toHQ = true; return; } yield say('thommas', "Can't go in yet. We need two new astronauts first."); return; }
  if (id === 'bunk') { yield* gBunk(); return; }
  if (id === 'status') { yield board(null, null, 'CREW STATUS'); return; }
  if (id === 'ammo_crate') { if (C4.flags.crateDay === S.day) { yield say('thommas', 'Empty until tomorrow.'); return; } C4.flags.crateDay = S.day; C4.ammo += 8; sfx('pickup'); UI.toast('+8 ammo', '#ffd54f'); return; }
  if (id === 'gate1' || id === 'gate2') { yield say('thommas', "It's a wall of Keys. It's breathing."); return; }
  if (id === 'gate3') { yield say('thommas', 'A stone door. It needs cranking.'); return; }
  const f = FLAVOR4[id] || FLAVOR3[id]; if (f) yield* inspect(id, 'thommas', f);
}
function* gC4Interact(n) {
  if (n.kind === 'npc' || n.kind === 'body') {
    if (MAP.id === 'street' && CIVS[n.id]) { yield* gC4Civ(n.id); return; }
    if (REACT4[n.id] && Story.mode === 'day') { yield* gC4Talk(n.id); return; }
    yield say(n.id === 'junior' || n.id === 'ollie' || n.id === 'blake' ? n.id : 'none', '...'); return;
  }
  yield* gC4Spot(n.id);
}

// ---- starting and continuing ----
function* gC4Continue(cp) {
  Story.ch = 5; C4.restore(cp && cp.state); yield fadeOut(0.5);
  const st = cp ? cp.stage : 'open';
  const M = { open: gC4Open, brief: gC4Brief, descent: gC4Descent, caves1: gC4Caves1 };
  if (st === 'street') yield* gC4Street(false);
  else if (st === 'day') yield* gC4Day(cp.day || 1);
  else if (st === 'caves2') yield* gC4Caves2(true);
  else if (st === 'ritual') yield* gC4Ritual(true);
  else if (st === 'boss') yield* gC4Boss(true);
  else if (M[st]) yield* M[st]();
  else yield* gC4Start();
}
TEST_PARTS[5] = [['Opening: Callum\'s ashes', { stage: 'open' }], ['The high street', { stage: 'street' }], ['Briefing + launch', { stage: 'brief' }],
  ['Day 1', { stage: 'day', day: 1 }], ['Day 2 (+ Key attack)', { stage: 'day', day: 2 }], ['Day 3', { stage: 'day', day: 3 }], ['Descent to Mercury', { stage: 'descent' }],
  ['Caves: the Key wall + hatchery', { stage: 'caves1' }], ['Caves: the magma cavern', { stage: 'caves2' }], ['The ritual chamber', { stage: 'ritual' }], ['BOSS: The Key Abomination', { stage: 'boss' }]];
function testState4(cp) {
  const st = cp.stage, d = cp.day || 0, late = ['descent', 'caves1', 'caves2', 'ritual', 'boss'].includes(st);
  const s = { hull: 100, anger: { junior: 0, ollie: 0, blake: 0 }, credits: 20, ammo: 30, snacks: 1, flags: {}, guns: [], rockets: 0, recruits: [] };
  if (st !== 'open' && st !== 'street') { s.recruits = ['ollie', 'blake']; s.flags.daveFought = true; }
  if (d >= 2) s.guns = ['blaster', 'shotgun'];
  if (late) { s.guns = ['blaster', 'shotgun', 'minigun', 'laser', 'rocket']; s.rockets = 3; s.ammo = 40; }
  return s;
}
