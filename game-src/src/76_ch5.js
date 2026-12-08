// ================= STORY: 2027 - The Venus Mission =================
Object.assign(SPK, { dj: ['DJ', 'dj'], regent: ['Grand Regent Ahmed', 'regent'], general: ['The General', 'shadow'], emperor: ['Emperor Keyzar', 'key'], guard: ['Key guard', 'key'] });
Object.assign(NAME_COL, { dj: '#ff8a50', regent: '#ffd54f', general: '#ffd54f', emperor: '#ff5252', guard: '#ffd54f' });
Object.assign(NAME2, { dj: 'DJ', junior: 'Junior', ollie: 'Ollie', blake: 'Blake', thommas: 'Thommas' });
const C5 = {
  hull: 100, anger: {}, credits: 20, ammo: 30, snacks: 0, flags: {}, apol: {}, status: {}, guns: [], rockets: 0,
  reset() { Object.assign(this, { hull: 100, anger: { thommas: 0, junior: 0, ollie: 0, blake: 0 }, credits: 20, ammo: 30, snacks: 1, flags: {}, apol: {}, guns: [], rockets: 0 }); this.resetStatus(); },
  resetStatus() { this.status = { dj: 'alive', thommas: 'alive', junior: 'alive', ollie: 'alive', blake: 'alive' }; },
  snapshot() { const { hull, anger, credits, ammo, snacks, flags, guns, rockets } = this; return JSON.parse(JSON.stringify({ hull, anger, credits, ammo, snacks, flags, guns, rockets })); },
  restore(s) { this.reset(); if (s) Object.assign(this, JSON.parse(JSON.stringify(s))); this.resetStatus(); },
  damage(n, why) { if (n <= 0) return; this.hull = Math.max(0, this.hull - n); UI.toast(`Hull -${n}%` + (why ? ` (${why})` : ''), '#ff8a80'); },
  credit(n) { this.credits += n; UI.toast(`+${n} credits`, '#ffd54f'); },
  hudText() { return Story.mode === 'day' ? `   HULL ${this.hull}%   AMMO ${Math.floor(this.ammo)}` : ''; }
};
const C5MATES = ['thommas', 'junior', 'ollie', 'blake'];
function addAnger5(id, n) { if (C5.anger[id] == null || !n) return; C5.anger[id] = clamp(C5.anger[id] + n, 0, 100); UI.toast(`${NAME2[id]} anger ${n > 0 ? '+' : ''}${n}  (${C5.anger[id]}/100)`, n > 0 ? '#ff8a80' : '#a5ff8a'); }
function unlock5(id) { Save.d.endings5 = Save.d.endings5 || {}; Save.d.endings5[id] = true; Save.d.cp5 = null; Save.write(); }

// ---- the 2027 status screen ----
{
  const _db = UI.drawBoard;
  UI.drawBoard = function () {
    if (Story.ch !== 6) return _db.call(this);
    const B = this.board; if (!B) return;
    R(ctx, 0, 0, W, H, '#000');
    C5CREW.forEach((id, i) => {
      const y = 3 + i * 31, s = C5.status[id] || 'alive';
      ctx.drawImage(SPR[id].portrait, 8, y + 2, 32, 24);
      const flash = B.hl === id && B.t < 1.2 && Math.floor(B.t * 8) % 2;
      if (!flash) txt('Status: ' + s, 48, y + 3, STATUS_COL[s] || '#5cff5c', 10, 'left', '#000');
      txt(SPK[id][0], W - 8, y + 4, '#fff', 7, 'right');
      if (C5.anger[id] != null) { const a = C5.anger[id], col = a > 60 ? '#ff5252' : a > 30 ? '#ffd54f' : '#69f0ae'; txt('Anger', W - 96, y + 16, '#9fa8da', 6.5); R(ctx, W - 70, y + 17, 62, 5, '#333'); R(ctx, W - 70, y + 17, 62 * a / 100, 5, col); }
      if (B.caption && B.hl === id) txt(B.caption, 56, y + 17, '#fff', 8);
    });
    const hc = C5.hull > 60 ? '#fff' : C5.hull > 30 ? '#ffa726' : '#ff5252';
    txt(`MASA Five: hull ${C5.hull}%`, 8, H - 20, hc, 7);
    txt('2027 the venus mission', W - 8, H - 11, '#fff', 7, 'right');
    if (B.title) txt(B.title, 8, H - 11, '#ffd54f', 7);
    if (B.t > 0.8 && Math.floor(B.t * 2) % 2) txt('tap / A', W / 2, H - 11, '#777', 6.5, 'center');
  };
}
Object.assign(STATUS_COL, { 'one arm': '#ffa726', 'left on Venus': '#ff6b6b' });

// ======================================================================
// PROLOGUE (2025) AND THE BRIEFING
// ======================================================================
function* gC5Start() {
  Story.ch = 6; C5.reset(); yield fadeOut(0.5);
  Scene.set('c5title', { caption: 'THE VENUS MISSION', sub: '2027' }); Music.play('venus'); yield fadeIn(0.8); yield wait(2.6); yield fadeOut(0.8);
  yield* gC5Prologue();
}
function* gC5Prologue() {
  Story.ch = 6; Story.checkpoint('prologue');
  Scene.set('c5prologue', { ax: 150 }); Scene.p.ax = 150; Music.play('ritual'); yield fadeIn(1);
  yield say('none', '2025. Venus. Under the acid clouds, the last Keys have built a palace.');
  yield say('none', 'A figure walks in from the storm. Nobody can see his face.');
  yield say('emperor', 'You. The one they brought back on Mercury.');
  yield say('emperor', 'The Keys tell me you were a man once. An ASTRONAUT.');
  Scene.p.kneel = true; sfx('door');
  yield say('general', 'I was. Now I serve.');
  yield say('emperor', 'Good. Then serve as my General. Lead my armies. Grow my Keys.');
  Scene.p.medal = true; sfx('pickup');
  yield say('emperor', 'Venus will be our home. And one day... Earth.');
  yield say('general', '...Yes, my Emperor.');
  yield fadeOut(1.2);
  yield* gC5Brief();
}
function* gC5Brief() {
  Story.ch = 6; Story.checkpoint('brief');
  Scene.set('hq5', { civ: true }); Music.play('tense'); yield fadeIn(1);
  yield banner('2027', 'MASA HQ', 2);
  yield* T2('boss', "Everyone, this is Derek Burke. Top of his class. Best pilot we've had in years.");
  yield* T2('dj', "Everyone calls me DJ.");
  yield* T2('thommas', 'Ginger.');
  yield* T2('dj', '...Yeah. And?');
  yield* T2('thommas', "Nothing. Just noticing.");
  yield* T2('ollie', 'Hi DJ! I went to Mercury. I was VERY brave.');
  yield* T2('blake', 'He screamed the whole launch.');
  yield* T2('boss', "Listen up. Two pieces of news. Both bad.");
  yield* T2('boss', "One: our telescope picked something up on the Moon. A man in a crown. Walking about. No suit.");
  yield* T2('junior', '...Ahmed.');
  yield* T2('boss', "We think so. The army's sending their own team up there. Not your problem.");
  yield* T2('boss', "Two: the last Keys have run off to Venus. Thousands of them. They're breeding again.");
  yield* T2('boss', "Your job. The MASA Five. Fly to Venus. Find their nest. Finish them off. For good.");
  yield* T2('junior', "So while the army deals with Ahmed on the Moon, we deal with the leftovers.");
  yield* T2('boss', "Exactly. Easy job. Three days there. Three days back.");
  yield* T2('thommas', "Every time someone says 'easy job'...");
  yield fadeOut(1);
  Music.stop(); Scene.set('launch', { h: 0, ry: 0, label: 'MASA FIVE' }); yield fadeIn(0.8);
  yield say('boss', 'MASA Five, you are GO for launch.');
  for (const n of ['3', '2', '1']) { Scene.p.big = n; Snd.tone(440, 0.2, 'square', 0.15); yield wait(0.7); }
  Scene.p.big = 'LIFTOFF!'; Scene.p.fire = true; Scene.p.shake = true; sfx('rumble'); FX.doShake(4);
  yield say('ollie', 'AAAAAAAAAAAAAAAAAA');
  yield say('blake', 'Every. Single. Time.');
  yield wait(0.6); Scene.p.big = null; Music.play('title'); yield tween(Scene.p, { h: 520, ry: -40 }, 3.2); yield fadeOut(0.8);
  yield* gC5Day(1);
}

// ======================================================================
// THE MASA FIVE
// ======================================================================
const DLG5 = {
  thommas: ["You're the pilot, ginger. I just punch things.", "I miss Callum. I've still got some of him. In a jar.", "If anyone sees a man in a crown, run.", "I've got a bad feeling about Venus. It smells like eggs."],
  junior: ["Third mission. Still the only one who reads the manual.", "The army's got Ahmed. We've got Keys. Fine by me.", "Venus spins backwards. Did you know that? Nothing's right there.", "Stick together down there, DJ."],
  ollie: ["Do you think the Keys remember me? I shot loads of them.", "I've got a new space helmet. It's got a cup holder.", "Is it true Venus rains ACID? Like, actual acid?", "I'm braver now. I've decided."],
  blake: ["Push-ups on Venus count double. I checked.", "You fly, I'll punch. Deal?", "If Ahmed shows up, I'm hitting him first.", "Ollie cried at the launch again. Don't tell him I told you."]
};
const REACT5 = {
  thommas: { punch: ['...You just made an enemy, ginger.', "Do that again and you're walking to Venus.", 'RIGHT.'], insult: ['Says the carrot.', 'Wow. Bold.'], sorry: ['Hm. Fine.'], snack: ['Ta.'], angry: ['Go away, ginger.'] },
  junior: { punch: ['Ow! DJ!', "I'm telling the boss.", 'Seriously?!'], insult: ['Cheers.', "Charming."], sorry: ['Fine.'], snack: ['Thanks.'], angry: ['Not now.'] },
  ollie: { punch: ['OW! Why does EVERYONE punch me?', "I'm not crying.", 'Okay that one hurt.'], insult: ['...Rude.', "That's mean."], sorry: ["S'alright."], snack: ['SNACKS!'], angry: ['Leave me alone, DJ.'] },
  blake: { punch: ['...Did you just punch me?', 'Do that again.', "Right. After the mission."], insult: ['Weak.', 'Says the new guy.'], sorry: ['Yeah, alright.'], snack: ['Protein? No? Fine.'], angry: ['Walk away, DJ.'] }
};
const INSULTS5 = ["You fly like a fridge.", "You've got the brains of a wet sock.", "Did MASA find you in a bin?", "My nan's got bigger muscles."];
function* gC5Talk(id) {
  const n = World.npcs[id], p = World.player; if (!n) return;
  const old = n.dir; faceTo(n, p); faceTo(p, n);
  const task = Story.tasks.find(t => !t.done && t.spot === 'npc:' + id && Story.avail(t));
  if (task) { yield* task.run(); Story.taskDone(task); C5.credit(5); return; }
  const opts = ['Talk', 'Punch', 'Insult', 'Apologise']; const CH = { blake: 'Arm wrestle', ollie: 'Rock paper scissors' }; if (CH[id] && !(C5.flags.ch || {})[id + Story.day]) opts.splice(1, 0, CH[id]); if (C5.snacks > 0) opts.push(`Give snacks (${C5.snacks})`); opts.push('Leave');
  const c = yield ask('dj', `${NAME2[id]}  (anger ${C5.anger[id]}/100)`, opts), o = opts[c] || 'Leave', R5 = REACT5[id];
  if (o === 'Arm wrestle') {
    (C5.flags.ch = C5.flags.ch || {})[id + Story.day] = true;
    yield say('blake', 'You? Against ME? ...Go on then.');
    const r = yield mini('armwrestle', { opp: 'blake', str: 0.26 + Story.day * 0.04, title: 'Arm wrestle Blake' });
    if (r === 'win') { yield say('blake', "...What. How. You're like nine stone."); addAnger5('blake', -20); C5.ammo += 10; UI.toast('Blake hands over his ammo stash: +10', '#ffd54f'); }
    else if (r === 'lose') { yield say('blake', 'Ha! Go do some push-ups, new guy.'); addAnger5('blake', -5); }
  }
  else if (o === 'Rock paper scissors') {
    (C5.flags.ch = C5.flags.ch || {})[id + Story.day] = true;
    yield say('ollie', 'Best of three! Loser cleans the toilet!');
    let me = 0, him = 0;
    while (me < 2 && him < 2) {
      const c = yield ask('dj', `Rock, paper, scissors!  (DJ ${me} - ${him} Ollie)`, ['Rock', 'Paper', 'Scissors']);
      const oc = Math.random() < 0.45 ? 0 : Math.floor(Math.random() * 3), names = ['Rock', 'Paper', 'Scissors'];
      if (c === oc) yield say('ollie', `${names[oc]}! Draw! Again!`);
      else if ((c + 2) % 3 === oc) { me++; yield say('ollie', `${names[oc]}... NOOO.`); }
      else { him++; yield say('ollie', `${names[oc]}! HA!`); }
    }
    if (me > him) { yield say('ollie', "Fine. I'll clean the toilet. Again."); addAnger5('ollie', -10); C5.snacks++; UI.toast('Ollie pays up: +1 snacks', '#ffd54f'); }
    else yield say('ollie', "Toilet's that way, DJ!");
  }
  else if (o === 'Talk') { if (C5.anger[id] > 60) yield say(id, pick(R5.angry)); else { const L = DLG5[id]; yield say(id, L[Math.min(L.length - 1, Story.day - 1 + (Story.talkIdx[id] || 0) % 2)]); Story.talkIdx[id] = (Story.talkIdx[id] || 0) + 1; } }
  else if (o === 'Punch') { sfx('hurt'); FX.doShake(4); Parts.add(n.x, n.y - 10, 8, ['#fff', '#ffd54f'], 50, 0.3); const dx = n.x - p.x, dy = n.y - p.y, d = Math.hypot(dx, dy) || 1; for (let i = 0; i < 4; i++) moveActor(n, dx / d * 3, dy / d * 3); yield wait(0.2); yield say(id, R5.punch[Math.min(2, Math.floor(C5.anger[id] / 35))]); addAnger5(id, 20); }
  else if (o === 'Insult') { yield say('dj', pick(INSULTS5)); yield say(id, pick(R5.insult)); addAnger5(id, 10); }
  else if (o === 'Apologise') { if (C5.apol[id] === Story.day) yield say(id, 'You already said sorry today.'); else { C5.apol[id] = Story.day; yield say('dj', 'Sorry.'); yield say(id, pick(R5.sorry)); addAnger5(id, -10); } }
  else if (o.startsWith('Give snacks')) { C5.snacks--; yield say(id, R5.snack[0]); addAnger5(id, -15); }
  n.dir = old;
  if (C5.anger[id] >= 100) {
    sfx('hurt'); FX.doShake(8); FX.doFlash('#ff0000', 0.6);
    yield say('none', `${NAME2[id]} has had ENOUGH. DJ gets knocked out cold.`); C5.anger[id] = 60;
    yield fadeOut(0.8); yield say('none', 'DJ is out for the rest of the day. Anything left unfixed stays broken.'); Story.dayDone = true;
  }
}
function* gC5GetGuns() { const p = World.player; p.gun = true; Arms.rockets = 0; Arms.set(['blaster', 'shotgun']); sfx('pickup'); UI.toast('Got a blaster and a shotgun!', '#ffd54f'); yield say('dj', 'Blaster. Shotgun. Okay. Okay okay okay.'); yield say('thommas', 'Point the shiny end at the Keys, ginger.'); }
function* gC5Kit() { yield say('dj', 'The Venus kit. Acid-proof. Probably.'); Arms.give('minigun'); Arms.give('laser'); Arms.give('rocket', 3); }
function* gC5Cook() { yield say('dj', "Mum's chilli. Eat up."); yield say('blake', '...Okay, the new guy can cook.'); for (const id of C5MATES) addAnger5(id, -15); }
// mid-day surprises: they add an urgent task or start a fight
function c5Alarm(msg) { sfx('alarm'); FX.doFlash('#ff5252', 0.35); FX.doShake(3); UI.toast(msg, '#ff8a80'); }
function c5AddTask(t) { Story.tasks.push(Object.assign({ done: false }, t)); }
function* gC5Stowaway() {
  c5Alarm('INTRUDER ALERT: Cargo Hold');
  yield say('ship', 'Warning. Unknown life forms in the Cargo Hold.');
  yield say('blake', '(radio) Keys! On the SHIP! They must have snuck on at launch!');
  const crate = FURN.find(q => q.id === 'crate_a'), tx = crate ? Math.floor(crate.x / TS) + 2 : 4, ty = crate ? Math.floor(crate.y / TS) + 2 : 15;
  Ship.red = true; Music.play('danger'); Story.obj = 'Clear the Keys out of the Cargo Hold!'; Story.target = { x: tx * TS + 8, y: ty * TS + 8 };
  Combat.start({ armed: true, hp: 6, spawns: [[tx, ty], [tx + 2, ty + 1], [tx, ty + 3]], initial: [[tx * TS + 8, ty * TS + 8]], max: 4, rate: 1.4, total: 7, killAll: true, enemyHp: 2, heartChance: 0.2, guardChance: 0 });
  yield freeRoam(() => Combat.over);
  const res = Combat.result; Combat.stop(); Ship.red = false; Story.obj = null; Story.target = null; Music.play('ship2');
  if (res === 'win') { yield say('dj', 'Clear! Who let KEYS on board?!'); yield say('thommas', '(radio) Not me. ...Probably not me.'); C5.credit(15); }
  else { yield say('none', 'DJ wakes up on the floor. The Keys chewed through some wiring and jumped out the airlock.'); C5.damage(15, 'Key stowaways'); }
}
const C5DAYS = {
  1: { sub: 'Next stop: Venus', npcs: { thommas: [34, 12, 'up'], junior: [13, 16, 'up'], ollie: [20, 4, 'down'], blake: [24, 16, 'up'] },
    tasks: [{ id: 'a', spot: 'weapons', text: 'Get your guns (Weapons Locker)', kind: 'story', run: gC5GetGuns },
      { id: 'b', spot: 'nav', text: 'Enter the Venus course code (Bridge)', kind: 'keypad', opt: { len: 5 } },
      { id: 'c', spot: 'o2_scrub', text: 'Fit the acid filters (Systems Room)', kind: 'pipes' },
      { id: 'd', spot: 'kitchen', text: 'Cook dinner for the crew (Kitchen)', kind: 'catch', post: gC5Cook }],
    events: [{ at: 0.3, fn: function* () {
      c5Alarm('FIRE in the Mess Hall!');
      yield say('ollie', "(radio) Um. DJ? The toaster's on fire. And the table. And... most of the kitchen.");
      yield say('junior', '(radio) OLLIE.');
      c5AddTask({ id: 'p', spot: 'fridge', text: 'PROBLEM: Put out the kitchen fire (Mess Hall)', kind: 'extinguish', problem: true, post: function* () { yield say('ollie', "...In my defence, the toast WAS getting a bit pale."); } });
    } }],
    intro: function* () {
      yield say('ship', 'Welcome aboard the MASA Five. Tip: open the crew status screen from the pause menu.');
      yield say('dj', "My first real mission. Don't mess it up, Derek.");
      yield say('none', 'Side stuff: DJ decks in the Mess Hall, darts in the Quarters, the helm on the Bridge. Talk to the crew for challenges.');
    } },
  2: { sub: 'The clouds get thicker', npcs: { thommas: [13, 4, 'down'], junior: [3, 14, 'down'], ollie: [24, 16, 'up'], blake: [35, 15, 'left'] },
    tasks: [{ id: 'a', spot: 'comms', text: 'Tune into the strange signal (Bridge)', kind: 'radio', opt: { lines: ['...KSSSHH... all units... kssh...', '...the Emperor is... kssh... weak...', '...the General says... the Moon...', '...let them LOOK at the Moon...', '...KSSSSHHHHH...'] }, post: function* () { yield say('dj', '...Did that say the MOON?'); yield say('junior', "Keys talking about a General? Since when do Keys have generals?"); yield say('thommas', "It's static, ginger. Probably a Venus radio station."); } },
      { id: 'b', spot: 'nav', text: 'Scan Venus for Key signals (Bridge)', kind: 'scan' },
      { id: 'c', spot: 'fuel_pump', text: 'Top up the coolant (Systems Room)', kind: 'pump', opt: { col: '#c6ff00' } },
      { id: 'p', spot: 'breakers', text: 'PROBLEM: Stamp out the sparking breakers (Systems Room)', kind: 'whack', opt: { what: 'spark' }, problem: true }],
    events: [{ at: 0.25, fn: function* () { yield say('junior', '(radio) DJ, HQ says the army team landed on the Moon.'); yield say('junior', "(radio) They haven't found Ahmed yet. Just footprints."); yield say('thommas', "(radio) Footprints. On the Moon. That's not creepy at all."); } },
      { at: 0.6, fn: gC5Stowaway }] },
  3: { sub: 'Venus', npcs: { thommas: [6, 16, 'left'], junior: [35, 15, 'left'], ollie: [20, 4, 'down'], blake: [13, 16, 'up'] },
    tasks: [{ id: 'a', spot: 'weapons', text: 'Unlock the Venus kit (Weapons Locker)', kind: 'dial', post: gC5Kit },
      { id: 'b', spot: 'heat_vent', text: 'Keep the heat shield steady (Engine Room)', kind: 'balance' },
      { id: 'c', spot: 'comms', text: 'Lock onto the Key palace (Bridge)', kind: 'align' },
      { id: 'p', spot: 'crate_a', text: 'PROBLEM: Weld the acid-eaten hull (Cargo Hold)', kind: 'weld', problem: true }],
    events: [{ at: 0.35, fn: function* () {
      c5Alarm('ACID LEAK in the Systems Room!');
      yield say('ship', 'Warning. Acid is entering through the cooling system.');
      yield say('blake', "(radio) The floor's FIZZING. Floors shouldn't fizz.");
      c5AddTask({ id: 'q', spot: 'o2_scrub', text: 'PROBLEM: Neutralise the acid leak (Systems Room)', kind: 'extinguish', opt: { acid: true, limit: 26 }, problem: true });
    } }],
    intro: function* () { yield say('junior', "There it is. Venus. Hotter than Mercury, somehow."); yield say('ollie', "Why is it YELLOW? Planets shouldn't be yellow."); } }
};
// side activities: once a day each, for credits, ammo and a happier crew
const C5SIDE = {
  table: { name: 'DJ decks', run: function* () {
    yield say('dj', "Party in the Mess Hall! DJ's on the decks!");
    const r = yield mini('decks', { title: "DJ's set: Mess Hall party", len: 18 + Story.day * 3, need: 0.6 + Story.day * 0.03 });
    if (r === 'win') { yield say('ollie', 'DJ! DJ! DJ!'); yield say('thommas', "...Alright, ginger. That slapped."); for (const id of C5MATES) addAnger5(id, -12); C5.credit(10); }
    else if (r === 'lose') { yield say('blake', 'Boooo.'); addAnger5('blake', 5); }
  } },
  locker2: { name: 'Darts', run: function* () {
    const need = 60 + Story.day * 10;
    yield say('thommas', `Darts? Fine. I got ${need}. Beat that, ginger.`);
    const r = yield mini('darts', { title: 'Darts vs Thommas', need, opp: 'thommas' });
    if (r === 'win') { yield say('thommas', '...Rematch tomorrow.'); addAnger5('thommas', -10); C5.credit(15); }
    else if (r === 'lose') yield say('thommas', 'Ha. Stick to flying.');
  } },
  helm: { name: 'Take the helm', run: function* () {
    yield say('dj', "Asteroids on the scanner. Let's have some fun.");
    const r = yield mini('fly', { theme: 'belt', title: 'Joyride through the asteroids', dur: 14 });
    const hits = (Mini.lastO && Mini.lastO.hits) || 0; if (hits) C5.damage(hits * 2, 'joyriding');
    if (r === 'win') { yield say('junior', '(radio) Who is FLYING this ship?!'); C5.ammo += 10; C5.credit(10); UI.toast('+10 ammo from a salvage pod', '#ffd54f'); }
  } },
  fridge: { name: 'Snack raid', run: function* () { C5.snacks++; sfx('pickup'); UI.toast(`+1 snacks (${C5.snacks})`, '#ffd54f'); yield say('dj', "Crisps. Somebody's going to want these. Or I'll eat them."); } }
};
function setupC5Ship(day, px = 10, py = 3) {
  const S = Story; S.day = day; S.clock = 480; S.dayDone = false; S.tasks = []; S.events = []; S.roomTrig = {}; S.talkIdx = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = null; S.mode = null; S.zeroG = false; S.wander = false;
  useMap('masa5'); Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.damaged = false; Ship.blocked.clear(); Ship.dirty = true;
  const br = FURN.find(q => q.id === 'hull_cargo'); if (br) br.on = false;
  Combat.stop(); Stealth.stop(); Parts.list = []; World.reset(); Follow.reset();
  World.player = makeActor('player', 'dj', px, py, 'down');
  if (C5.guns && C5.guns.length) { World.player.gun = true; Arms.rockets = C5.rockets || 0; Arms.set(C5.guns); }
  C5.resetStatus();
  const D = C5DAYS[clamp(day, 1, 3)];
  for (const id in D.npcs) World.npcs[id] = makeActor(id, id, ...D.npcs[id]);
  World.snapCam();
}
function* gC5Travel(n) {
  Scene.set('space5', { day: n, caption: `DAY ${n}`, sub: n >= 3 ? 'Venus' : `${3 - n + 1} days to Venus` });
  Music.play(n >= 3 ? 'tense' : 'ship2'); yield fadeIn(0.8); yield wait(2.2); yield fadeOut(0.6);
}
function* gC5Day(n) {
  if (n > 3) { yield* gC5Descent(); return; }
  Story.ch = 6; Story.checkpoint('day', { day: n });
  yield* gC5Travel(n);
  const D = C5DAYS[n];
  setupC5Ship(n); Scene.set('ship'); Story.hud = true; Story.mode = 'day'; Story.clockOn = true; Music.play(n >= 3 ? 'tense' : 'ship2');
  for (const t of D.tasks) Story.tasks.push(Object.assign({ done: false }, t));
  Story.events = (D.events || []).map(e => Object.assign({ fired: false }, e));
  yield fadeIn(0.6); yield banner(`DAY ${n}`, D.sub, 2.2);
  if (D.intro) yield* D.intro();
  yield freeRoam(() => Story.dayDone || C5.hull <= 0);
  Story.clockOn = false; Story.mode = null; Story.hud = false;
  for (const t of Story.tasks) if (t.problem && !t.done) C5.damage(10, 'left unfixed');
  if (C5.hull <= 0) { yield* gC5HullFail(); return; }
  yield fadeOut(1);
  if (n === 2) yield* gC5Coup();
  FX.fadeTo(0, 0.01); Scene.set('black'); C5.status.dj = 'sleeping';
  yield board(null, null, `DAY ${n} COMPLETE`); C5.status.dj = 'alive'; FX.fadeTo(1, 0.01);
  yield* gC5Day(n + 1);
}
function* gC5HullFail() {
  Music.play('bad'); yield fadeOut(0.8); Scene.set('black'); FX.fadeTo(0, 0.4); sfx('explode');
  yield say('none', 'The acid eats through the MASA Five. Keep the hull patched!');
  const c = yield ask('none', 'Try again?', ['Retry from the last checkpoint', 'Back to title']);
  if (c === 0) Game.cont5(); else Game.toTitle();
}
// meanwhile, on Venus: the General takes the throne
function* gC5Coup() {
  Scene.set('c5coup', { ax: 150, k: 0, medal: true }); Music.play('ritual'); yield fadeIn(1);
  yield banner('MEANWHILE', 'On Venus...', 2);
  yield say('emperor', 'General. You are late. Kneel.');
  yield say('general', 'No.');
  yield say('emperor', '...What did you say?');
  yield say('general', "I said no. You hid on Venus. You hid on Mercury. You hid in the rings of Saturn.");
  yield say('general', 'The Keys deserve better than a coward.');
  yield tween(Scene.p, { ax: 154 }, 0.6);
  sfx('explode'); FX.doShake(8); yield tween(Scene.p, { k: 1 }, 1.2);
  yield say('none', 'The Emperor shatters into a hundred little keys.');
  Scene.p.seated = true; sfx('keys'); FX.doFlash('#ffd54f', 0.6);
  yield say('none', 'The General picks up the crown. He sits on the throne.');
  yield say('guard', 'ALL HAIL... ALL HAIL...');
  yield say('general', "Grand Regent. Protector of Keys. Say it.");
  yield say('guard', 'ALL HAIL THE GRAND REGENT! PROTECTOR OF KEYS!');
  yield fadeOut(1.2);
}

// ======================================================================
// VENUS
// ======================================================================
FLY_THEMES.acid = { bg: '#3a1e04', speed: 90, rate: 0.6, kinds: ['rock', 'rock', 'junk'], keys: 0.3, pickups: 0.15, maxHits: 6 };
{
  const _d = MG.fly.draw;
  MG.fly.draw = function (o) {
    _d.call(this, o);
    if (o.theme === 'acid') { ctx.fillStyle = 'rgba(230,170,60,0.28)'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,220,140,0.25)'; ctx.beginPath(); ctx.ellipse(((i * 97 - o.t * 60) % 380 + 380) % 380 - 30, 30 + i * 38, 50, 8, 0, 0, TAU); ctx.fill(); } }
  };
}
function* gC5Descent() {
  Story.ch = 6; Story.day = 3; Story.checkpoint('descent');
  Scene.set('space5', { day: 4 }); Music.play('danger'); yield fadeIn(0.5);
  yield say('thommas', "Acid clouds. Rocks. Keys. Your turn, ginger. You're the pilot.");
  yield say('dj', 'Hands at ten and two. Here we go.');
  for (let tries = 0; ; tries++) {
    const r = yield mini('fly', Object.assign({ theme: 'acid', title: 'Fly down through the acid clouds', dur: 25 }, tries >= 2 ? { maxHits: 9 } : {}));
    const hits = (Mini.lastO && Mini.lastO.hits) || 0; if (hits) C5.damage(hits * 3, 'acid');
    if (r === 'win') break;
    if (C5.hull <= 0) { yield* gC5HullFail(); return; }
    yield say('junior', 'Pull up! Go round again!');
  }
  yield fadeOut(0.6);
  Scene.set('venus', { shipX: 120, shipY: -40, flying: true, crew: [] }); Music.play('venus'); yield fadeIn(0.8);
  yield tween(Scene.p, { shipX: 40, shipY: 98 }, 2.4); Scene.p.flying = false; sfx('rumble'); FX.doShake(4);
  yield banner('VENUS', 'Hot. Yellow. Full of Keys.', 2.4);
  Scene.p.crew = ['dj', 'thommas', 'junior', 'ollie', 'blake']; Scene.p.cx = 100;
  yield say('junior', "460 degrees. Acid rain. And look... a palace. Made of gold.");
  yield say('blake', "Keys don't build palaces. Who's running this place?");
  yield say('thommas', "Doesn't matter. Ahmed's on the Moon. These are leftovers. In, out, home.");
  yield tween(Scene.p, { cx: 250 }, 2);
  yield fadeOut(0.8);
  yield* gC5Land();
}
function setupVenus(px, py) {
  const S = Story; S.tasks = []; S.events = []; S.roomTrig = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = 'VENUS'; S.mode = null; S.wander = false; S.zeroG = false;
  useMap('venus'); Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.blocked.clear();
  const bd = FURN.find(q => q.id === 'bigdoor'); if (bd) { bd.on = !C5.flags.doorGone; bd.tries = C5.flags.tries || 0; }
  Ship.dirty = true;
  Combat.stop(); Stealth.stop(); Parts.list = []; World.reset(); Follow.reset();
  World.player = makeActor('player', 'dj', px, py, 'right'); World.player.gun = true;
  Arms.rockets = Math.max(C5.rockets || 0, Arms.rockets); Arms.set(C5.guns && C5.guns.length ? C5.guns : ['blaster', 'shotgun', 'minigun', 'laser', 'rocket']);
  if (C5.ammo < 30) C5.ammo = 30;
  C5MATES.forEach((id, i) => { const n = World.npcs[id] = makeActor(id, id, px - 1, py); n.follow = i; n.noTalk = true; });
  World.snapCam();
}
function venusObj(text, target) { Story.obj = text; Story.target = target || null; }
function* venusFight(cfg, label, mus = 'venus') {
  for (;;) {
    Music.play('danger'); Story.hud = true;
    const snap = { x: World.player.x, y: World.player.y };
    Combat.start(Object.assign({ armed: true, hp: 7, heartChance: 0.16 }, cfg));
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop();
    if (res === 'win' || res === 'time') { Music.play(mus); return true; }
    Music.play('bad'); yield say('none', `${label}...`);
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']);
    if (c !== 0) { Game.toTitle(); return false; }
    World.player.x = snap.x; World.player.y = snap.y; for (const n of Follow.allies()) { n.x = snap.x; n.y = snap.y; } World.snapCam();
  }
}
function* gC5Land() {
  Story.ch = 6; Story.checkpoint('land');
  setupVenus(4, 4); Scene.set('ship'); Story.hud = true; Music.play('venus'); FX.fadeTo(0, 0.8);
  yield banner('THE SURFACE', 'Find the Key nest', 2.2);
  yield say('ollie', "Don't step in the green puddles. That's acid. I think.");
  venusObj('Cross the acid fields to the Key barracks', { x: 24 * TS, y: 4 * TS });
  C5.flags.inBarracks = false; Story.roomTrig.barracks = function* () { C5.flags.inBarracks = true; };
  yield freeRoam(() => C5.flags.inBarracks);
  yield say('blake', 'Huts. Spears. This is an ARMY.');
  sfx('keys'); yield say('none', 'Keys pour out of every hut.');
  if (!(yield* venusFight({ initial: [[23 * TS, 4 * TS], [29 * TS, 4 * TS], [26 * TS, 7 * TS], [26 * TS, 2 * TS + 8]], spawns: [[22, 4], [29, 4], [25, 7], [25, 2]], max: 6, rate: 1.2, total: 16, killAll: true, enemyHp: 3, guardChance: 0.25 }, 'The Key army overwhelms the crew'))) return;
  yield say('junior', "Those had helmets. Somebody's training them.");
  yield say('thommas', "Up the steps. Whoever's in charge is in that palace.");
  yield* gC5Palace(false);
}
function* gC5Palace(fromSave) {
  Story.ch = 6; Story.checkpoint('palace');
  if (fromSave) { setupVenus(25, 8); Scene.set('ship'); FX.fadeTo(0, 0.6); }
  Story.hud = true; Music.play('venus');
  venusObj('Climb the palace steps', { x: 25 * TS + 8, y: 14 * TS });
  C5.flags.inHall = false; Story.roomTrig.hall = function* () { C5.flags.inHall = true; };
  yield freeRoam(() => C5.flags.inHall);
  yield say('none', 'A golden hall. Red banners. A Key on every one.');
  yield say('guard', 'INTRUDERS! PROTECT THE HALL!');
  yield say('ollie', 'Why are the Keys wearing HATS?');
  if (!(yield* venusFight({ spawns: [[11, 16], [30, 15], [20, 14], [20, 19], [30, 19]], max: 8, rate: t => Math.max(0.7, 1.5 - t * 0.02), total: 22, killAll: true, enemyHp: 3, guardChance: 0.6 }, 'The royal guard overwhelms the crew'))) return;
  yield say('dj', "Big door. Probably where they keep the Key eggs.");
  yield say('blake', "Then we get it open and torch the lot.");
  yield* gC5Door(false);
}
// the great door: they try six times to open it
const DOOR_TRIES = [
  function* () { yield say('dj', 'Right. Push.'); sfx('hurt'); FX.doShake(2); yield say('none', "It doesn't move. Not even a little bit."); yield say('blake', 'Pathetic. My turn next.'); },
  function* () { yield say('blake', 'Move.'); sfx('hurt'); FX.doShake(5); yield say('none', 'Blake punches the door as hard as he can.'); yield say('blake', '...'); yield say('blake', 'Ow.'); },
  function* () { yield say('junior', "There's a keypad. Let me try MASA's override code."); yield mini('keypad', { len: 5, title: 'Enter the override code' }); sfx('back'); yield say('none', 'ACCESS DENIED. The keypad blows a raspberry at you.'); },
  function* () { yield say('dj', 'A crank! Cranks open doors. Probably.'); yield mini('crank', { what: 'DOOR', title: 'Crank the great door' }); yield say('none', 'The crank spins. And spins. And falls off.'); yield say('ollie', "That's not a good sign."); },
  function* () { yield say('thommas', 'Stand back. Rocket.'); sfx('explode'); FX.doShake(8); FX.doFlash('#ff9800', 0.5); Parts.add(World.player.x - 20, World.player.y - 10, 30, ['#ff9800', '#ffd54f', '#5d4037'], 80, 0.6); yield say('none', 'BOOM. The smoke clears. There is not a single scratch on the door.'); yield say('thommas', "What's this thing MADE of?"); },
  function* () { yield say('ollie', "Has anyone tried... knocking?"); yield say('none', '*knock knock knock*'); yield wait(1.2); yield say('ollie', '...Hello?'); }
];
function* gC5Door(fromSave) {
  Story.ch = 6; Story.checkpoint('door');
  if (fromSave) { setupVenus(12, 16); Scene.set('ship'); FX.fadeTo(0, 0.6); }
  Story.hud = true; Music.play('tense');
  C5.flags.tries = C5.flags.tries || 0;
  venusObj(`Open the great door (try ${C5.flags.tries + 1})`, 'bigdoor');
  yield freeRoam(() => C5.flags.tries >= 6);
  Story.hud = false;
  yield* gC5Throne();
}
function* gC5TryDoor() {
  const n = C5.flags.tries || 0; if (n >= 6) return;
  yield* DOOR_TRIES[n]();
  C5.flags.tries = n + 1; const bd = FURN.find(q => q.id === 'bigdoor'); if (bd) { bd.tries = C5.flags.tries; Ship.dirty = true; }
  if (C5.flags.tries < 6) { venusObj(`Open the great door (try ${C5.flags.tries + 1})`, 'bigdoor'); if (C5.flags.tries === 3) yield say('junior', "Three tries. It's like it WANTS us to give up."); }
}

// ======================================================================
// THE THRONE ROOM
// ======================================================================
function c5Pos() { return { dj: { x: 132, y: 158 }, thommas: { x: 106, y: 158 }, junior: { x: 82, y: 158 }, ollie: { x: 58, y: 158 }, blake: { x: 34, y: 158 } }; }
function* gC5Throne() {
  Story.ch = 6; Story.checkpoint('throne');
  yield fadeOut(0.6);
  Scene.set('throne', { tries: 6, pos: c5Pos() }); Music.stop(); yield fadeIn(0.6);
  const P = Scene.p.pos;
  yield say('dj', "Six tries. SIX. It's not opening.");
  yield say('junior', "Hang on, HQ's on the radio...");
  yield say('boss', "(radio) MASA Five, the army's searched half the Moon. No sign of Ahmed. We need more eyes up there.");
  yield say('boss', "(radio) You've hit their barracks. That'll do. Get to the Moon.");
  yield say('thommas', "Fine by me. This planet smells like eggs.");
  yield say('blake', "Shame. I wanted to see what was behind that door.");
  yield say('dj', "Probably just more Keys. Alright, everyone. Back to the ship. Next stop, the Moon.");
  for (const id of C5CREW) { P[id].left = true; P[id].walk = true; }
  { let wt = 0; yield { update(dt) { wt += dt; for (const id of C5CREW) P[id].x -= dt * 16; return wt >= 1.6; } }; }
  for (const id of C5CREW) P[id].walk = false;
  yield say('ollie', "Bye, door. You were a rubbish door.");
  Scene.p.rumble = true; sfx('rumble'); FX.doShake(3); yield wait(1.2);
  yield say('ollie', '...Did the door just MOVE?');
  for (const id of C5CREW) P[id].left = false;
  Scene.p.rumble = false;
  sfx('explode'); FX.doFlash('#fff', 1); FX.doShake(10);
  Scene.p.door = { x: 240, y: 88, r: 0 }; Scene.p.doorGone = true; Scene.p.smoke = 0.9;
  yield tween(Scene.p.door, { x: -120, y: 40, r: -2.2 }, 0.7);
  Scene.p.door = null; for (const id of C5CREW) P[id].down = true;
  yield say('none', 'The door blows off its hinges. It flies right over their heads.');
  yield tween(Scene.p, { smoke: 0 }, 2.2);
  Music.play('regent');
  for (const id of C5CREW) P[id].down = false;
  yield say('none', 'Behind it: a throne. A throne made of golden Keys.');
  yield say('none', 'And on it, wearing an old MASA suit as a cape...');
  yield say('regent', 'Six times.');
  yield say('regent', 'You knocked on my door SIX times.');
  yield say('junior', "...Ahmed? You're supposed to be on the MOON.");
  yield say('thommas', "We were LITERALLY about to fly to the Moon to look for you!");
  yield say('regent', 'I know. I let your telescope see what I wanted it to see.');
  yield say('regent', 'Ahmed A. Alamin is dead. He died on Saturn in 2017.');
  yield say('regent', 'I am GRAND REGENT AHMED. PROTECTOR OF KEYS. Ruler of Venus.');
  yield say('regent', 'Your Key Emperor was a coward. So I ended him. And took his chair.');
  yield say('thommas', 'We put you on an ALTAR on Mercury. We left you there!');
  yield say('regent', 'And I walked out. Thank you for that.');
  yield say('ollie', "He's ONE guy! We've got guns! GET HIM!");
  // he's off the throne before anyone can blink
  Object.assign(Scene.p, { ax: 70, ay: 158, grab: true, aflip: true }); sfx('hurt'); FX.doShake(5);
  P.ollie.y = 132; P.ollie.rot = 0.3;
  yield say('none', "In a blink, he's off the throne. He's got Ollie by the arm, lifted clean off the floor.");
  yield say('ollie', 'AAAH! LET GO! LET GO!');
  yield say('regent', 'Shh.');
  yield wait(0.6); sfx('explode'); FX.doFlash('#b71c1c', 0.6); FX.doShake(8);
  Parts.add(60, 124, 40, ['#b71c1c', '#e53935', '#ffcdd2'], 80, 0.8, 2, 60);
  P.ollie.noArm = true; Scene.p.grab = false; P.ollie.y = 158; P.ollie.rot = 0; P.ollie.down = true;
  yield say('none', "He squeezes. Ollie's arm bursts like a balloon.");
  yield say('ollie', 'MY ARM! MY ARM!!');
  C5.status.ollie = 'one arm';
  yield say('regent', 'That... was mercy.');
  yield say('regent', 'Leave Venus. Now. Go home and tell Earth the Keys have a king.');
  yield say('regent', "If you don't leave... I will kill you all.");
  const c = yield ask('dj', 'What do you do?', ['Pick up Ollie and leave', 'Fight him']);
  if (c === 0) {
    yield say('dj', "Okay. Okay! We're going! Ollie, come o-");
    yield say('blake', "NO. He took Ollie's ARM. I'm not running.");
    yield say('regent', 'Then all of you get to stay.');
  } else {
    yield say('dj', "We're not going anywhere.");
    yield say('blake', "Finally. Someone with guts. Let's do this.");
    yield say('regent', 'Brave. Stupid. But brave.');
  }
  yield fadeOut(0.6);
  yield* gC5Boss(false);
}
// the fight you can't win
function* gC5Boss(fromSave) {
  Story.ch = 6; Story.checkpoint('boss');
  C5.flags.doorGone = true; C5.flags.tries = 6;
  setupVenus(8, 16); Scene.set('ship'); delete World.npcs.ollie; C5.status.ollie = 'one arm';
  const p = World.player; p.dir = 'left'; for (const n of Follow.allies()) { n.x = p.x + rnd(-8, 8); n.y = p.y + rnd(-14, 14); }
  World.snapCam(); FX.fadeTo(0, 0.5);
  Music.play('regent'); Story.hud = false;
  UI.toast(Input.touch ? 'Tap GUN to switch guns' : 'C to switch guns', '#ffd54f');
  Combat.start({ armed: true, hp: 6, boss: true, bossType: 'regent', bossName: 'GRAND REGENT AHMED', bx: 4.5 * TS, by: 15 * TS, bossHp: 999, spawns: [[2, 19], [7, 19]], max: 3, heartChance: 0.2, enemyHp: 2, dur: 32, durLabel: "HE CAN'T BE HURT", guardChance: 1 });
  yield freeRoam(() => Combat.over);
  Combat.stop(); Story.hud = false;
  yield fadeOut(0.5);
  yield* gC5Defeat();
}
function* gC5Defeat() {
  Story.ch = 6; Story.checkpoint('defeat');
  const P = { ollie: { x: 20, y: 158, noArm: true, down: true }, dj: { x: 44, y: 158, down: true }, thommas: { x: 68, y: 158, down: true }, junior: { x: 92, y: 158, down: true }, blake: { x: 112, y: 158, down: true } };
  Scene.set('throne', { tries: 6, doorGone: true, pos: P, ax: 168, ay: 158, aflip: true }); Music.play('regent'); yield fadeIn(0.8);
  yield say('none', 'Not a scratch. Every bullet, every rocket. Nothing.');
  yield say('regent', 'Are you finished?');
  yield say('blake', "...Not yet.");
  P.blake.walk = true; P.blake.down = false;
  yield tween(P.blake, { x: 150 }, 0.9); P.blake.walk = false;
  yield say('blake', 'This is for Ollie!');
  sfx('hurt'); FX.doShake(3); yield say('none', "Blake throws everything he's got into one punch. Ahmed doesn't even blink.");
  Scene.p.punch = 0.2; yield wait(0.5); Scene.p.punch = 1;
  sfx('explode'); FX.doFlash('#b71c1c', 0.7); FX.doShake(10); Parts.add(152, 140, 40, ['#b71c1c', '#e53935', '#ffcdd2'], 90, 0.8, 2, 50);
  P.blake.hole = true;
  yield say('none', "Ahmed's fist goes straight through Blake's stomach.");
  yield say('blake', '...Oh.');
  Scene.p.punch = 0; P.blake.down = true; sfx('hurt');
  yield say('thommas', 'BLAKE!');
  C5.status.blake = 'left on Venus';
  yield say('regent', 'I warned you.');
  yield say('regent', "The rest of you can go home. Tell them what you saw.");
  yield say('regent', 'Tell them: the Moon was a lie. Venus is mine. And Earth is next.');
  yield say('none', 'He picks them up. One by one. Like bags of shopping.');
  sfx('explode'); FX.doFlash('#fff', 1); FX.doShake(10);
  yield fadeOut(0.3);
  Scene.set('volley', { k: 0 }); Music.play('danger'); yield fadeIn(0.3);
  yield say('none', 'And he throws them. Through the roof. Through the acid clouds.');
  yield tween(Scene.p, { k: 1 }, 3.5);
  yield say('ollie', 'AAAAAAAAAAAAAAAAAAAAA');
  yield say('dj', 'IS THAT EARTH?! ARE WE GOING TO HIT EARTH?!');
  sfx('explode'); FX.doFlash('#fff', 1); FX.doShake(12);
  yield fadeOut(0.2);
  yield* gC5End();
}
function* gC5End() {
  Story.ch = 6;
  Scene.set('earth5', { crew: ['dj', 'thommas', 'junior', 'ollie'], up: [] }); Music.play('sad'); yield fadeIn(1.5);
  yield say('none', 'A field in England. A crater. Smoke.');
  Scene.p.up = ['dj']; yield say('dj', '...Is everyone alive?');
  Scene.p.up = ['dj', 'thommas']; yield say('thommas', "Ollie's got one arm. Blake's... Blake's still up there.");
  Scene.p.up = ['dj', 'thommas', 'junior']; yield say('junior', "They said he was on the Moon. They SAID he was on the MOON.");
  yield say('ollie', '...Can someone call my mum?');
  yield say('dj', "First mission. Brilliant. Really brilliant.");
  yield say('thommas', "Welcome to MASA, ginger.");
  yield fadeOut(1.5);
  unlock5('regent'); Music.play('regent');
  yield endCard('THE END?', '2027 ending: All hail the Grand Regent', '#ffd54f');
  Game.openCredits(true, 5);
}

// ---- Grand Regent Ahmed as a boss: he cannot be hurt ----
{
  const _start = Combat.start, _upd = Combat.updBoss, _draw = Combat.drawables, _hud = Combat.drawHUD, _dmg = Combat.dmgBoss, _spawn = Combat.spawnAt;
  Combat.start = function (cfg) { _start.call(this, cfg); if (this.boss && cfg.bossType === 'regent') Object.assign(this.boss, { st: 1.6, state: 'idle', nofx: 0 }); };
  Combat.spawnAt = function (x, y, opt) { const e = _spawn.call(this, x, y, opt); const k = this.en[this.en.length - 1]; if (k && !k.cult && this.cfg.guardChance && Math.random() < this.cfg.guardChance) Object.assign(k, { img: SPR.guardkey, hp: (this.cfg.enemyHp || 3) + 2 }); return e; };
  Combat.dmgBoss = function (n, fl) {
    const B = this.boss; if (!B || this.cfg.bossType !== 'regent') return _dmg.call(this, n, fl);
    B.flash = 0.05; B.nofx -= 1; if (B.nofx <= 0) { this.floaters.push({ x: B.x + rnd(-10, 10), y: B.y - 60, t: 0.9, text: pick(['NO EFFECT', 'NOTHING', 'HA.', '...']) }); B.nofx = 8; }
  };
  Combat.updBoss = function (dt) { if (this.cfg.bossType === 'regent') return this.updRegent(dt); return _upd.call(this, dt); };
  Combat.drawables = function (list, g, cx, cy) {
    if (this.active && this.boss && this.cfg.bossType === 'regent') { const B = this.boss; this.boss = null; _draw.call(this, list, g, cx, cy); this.boss = B; list.push({ y: B.y, d: () => { const P = World.player; g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(Math.round(B.x - cx - 10), Math.round(B.y - cy - 2), 20, 3); if (B.state === 'tele' && Math.floor(B.st * 14) % 2) { g.fillStyle = 'rgba(255,214,90,0.4)'; g.beginPath(); g.arc(Math.round(B.x - cx), Math.round(B.y - cy - 14), 20, 0, TAU); g.fill(); } drawRegent(g, Math.round(B.x - cx), Math.round(B.y - cy), 0.8, B.anim, { flip: P.x < B.x, flash: B.flash > 0, walk: B.walking, punch: B.state === 'tele' ? 0.2 : B.state === 'dash' ? 1 : 0, grab: B.armT > 0 }); } }); }
    else _draw.call(this, list, g, cx, cy);
  };
  Combat.drawHUD = function () { _hud.call(this); if (this.active && this.boss && this.cfg.bossType === 'regent' && Math.floor(World.t * 2) % 2) txt('YOU CANNOT WIN THIS', W / 2, 20, '#ff8a80', 6, 'center'); };
}
Combat.updRegent = function (dt) {
  const B = this.boss, p = World.player; B.anim += dt; B.flash = Math.max(0, B.flash - dt); B.st -= dt; B.hp = B.max; B.walking = false; B.armT = Math.max(0, (B.armT || 0) - dt);
  if (B.state === 'dash') {
    const mx = B.vx * dt, my = B.vy * dt;
    if (boxFree(B.x + mx, B.y, 6, 4)) B.x += mx; else B.st = 0;
    if (boxFree(B.x, B.y + my, 6, 4)) B.y += my; else B.st = 0;
    if (dist(B.x, B.y, p.x, p.y) < 16) this.hurt(p.x - B.x, p.y - B.y, dist(B.x, B.y, p.x, p.y));
    if (B.st <= 0) { B.state = 'idle'; B.st = 1; } return;
  }
  if (B.state === 'tele') { if (B.st <= 0) { const d = dist(B.x, B.y, p.x, p.y) || 1; B.vx = (p.x - B.x) / d * 210; B.vy = (p.y - B.y) / d * 210; B.state = 'dash'; B.st = 0.5; sfx('rumble'); } return; }
  const dx = p.x - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1;
  if (d > 30 && B.armT <= 0) { const s = 16 * dt; if (boxFree(B.x + dx / d * s, B.y, 6, 4)) { B.x += dx / d * s; B.walking = true; } if (boxFree(B.x, B.y + dy / d * s, 6, 4)) { B.y += dy / d * s; B.walking = true; } }
  if (d < 16) this.hurt(dx, dy, d);
  if (B.st > 0) return;
  const r = Math.random();
  if (r < 0.3) { const n = 16; for (let i = 0; i < n; i++) { const a = i / n * TAU + B.anim; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85, a: 0, life: 3 }); } this.floaters.push({ x: B.x, y: B.y - 60, t: 1, text: 'KNEEL.' }); sfx('explode'); FX.doShake(4); B.st = 1.5; B.armT = 0.6; }
  else if (r < 0.55) { B.armT = 0.4; const a0 = Math.atan2(p.y - 7 - (B.y - 14), p.x - B.x); for (let i = -3; i <= 3; i++) { const a = a0 + i * 0.16; this.ep.push({ x: B.x, y: B.y - 14, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, a: 0, life: 3 }); } sfx('keys'); B.st = 1.2; }
  else if (r < 0.75 && this.en.length < 4) { for (let i = 0; i < 2; i++) this.spawnAt(B.x + rnd(-18, 18), B.y + rnd(-6, 10)); this.floaters.push({ x: B.x, y: B.y - 60, t: 1.3, text: 'GUARDS.' }); B.armT = 0.5; sfx('keys'); B.st = 1.6; }
  else { B.state = 'tele'; B.st = 0.7; this.floaters.push({ x: B.x, y: B.y - 60, t: 0.8, text: 'COME HERE.' }); }
};

// ---- interactions ----
const FLAVOR5 = {
  ship5: 'The MASA Five. Smells a bit like acid now.', spears1: 'Spears. Hundreds of them. Sized for Keys.', bigdoor: null
};
function* gC5Spot(id) {
  const S = Story, task = S.tasks.find(t => !t.done && t.spot === id && S.avail(t));
  if (task) {
    if (task.kind === 'story') { yield* task.run(); task.done = true; return; }
    const res = yield mini(task.kind, Object.assign({ title: task.text, day: Story.day }, task.opt || {}));
    if (res === 'win') { Story.taskDone(task); if (Story.mode === 'day') C5.credit(5); if (task.post) yield* task.post(); }
    return;
  }
  if (C5SIDE[id] && Story.mode === 'day') { C5.flags.side = C5.flags.side || {}; const key = id + Story.day; if (C5.flags.side[key]) { yield say('dj', `Already done ${C5SIDE[id].name.toLowerCase()} today.`); return; } C5.flags.side[key] = true; yield* C5SIDE[id].run(); return; }
  if (id === 'bigdoor' && MAP.id === 'venus') { if (Story.obj && Story.obj.startsWith('Open the great door')) yield* gC5TryDoor(); else yield say('dj', 'A huge golden door. Locked tight.'); return; }
  if (id === 'bunk') { yield* gBunk(); return; }
  if (id === 'status') { yield board(null, null, 'CREW STATUS'); return; }
  if (id === 'ammo_crate') { if (C5.flags.crateDay === S.day) { yield say('dj', 'Empty until tomorrow.'); return; } C5.flags.crateDay = S.day; C5.ammo += 8; sfx('pickup'); UI.toast('+8 ammo', '#ffd54f'); return; }
  const f = FLAVOR5[id] || FLAVOR4[id] || FLAVOR3[id]; if (f) yield* inspect(id, 'dj', f);
}
function* gC5Interact(n) {
  if (n.kind === 'npc' || n.kind === 'body') {
    if (REACT5[n.id] && Story.mode === 'day') { yield* gC5Talk(n.id); return; }
    yield say(C5MATES.includes(n.id) ? n.id : 'none', '...'); return;
  }
  yield* gC5Spot(n.id);
}

// ---- starting and continuing ----
function* gC5Continue(cp) {
  Story.ch = 6; C5.restore(cp && cp.state); yield fadeOut(0.5);
  const st = cp ? cp.stage : 'prologue';
  const M = { prologue: gC5Prologue, brief: gC5Brief, descent: gC5Descent, land: gC5Land, throne: gC5Throne, defeat: gC5Defeat };
  if (st === 'day') yield* gC5Day(cp.day || 1);
  else if (st === 'palace') yield* gC5Palace(true);
  else if (st === 'door') yield* gC5Door(true);
  else if (st === 'boss') yield* gC5Boss(true);
  else if (M[st]) yield* M[st]();
  else yield* gC5Start();
}
TEST_PARTS[6] = [['Prologue: 2025, the General', { stage: 'prologue' }], ['Briefing + launch', { stage: 'brief' }], ['Day 1', { stage: 'day', day: 1 }], ['Day 2 (+ meanwhile on Venus)', { stage: 'day', day: 2 }],
  ['Day 3', { stage: 'day', day: 3 }], ['Descent to Venus', { stage: 'descent' }], ['Venus: the Key barracks', { stage: 'land' }], ['The palace hall', { stage: 'palace' }],
  ['The great door (6 tries)', { stage: 'door' }], ['The throne room', { stage: 'throne' }], ['BOSS: Grand Regent Ahmed', { stage: 'boss' }], ['The ending', { stage: 'defeat' }]];
function testState5(cp) {
  const st = cp.stage, d = cp.day || 0, late = ['descent', 'land', 'palace', 'door', 'throne', 'boss', 'defeat'].includes(st);
  const s = { hull: 100, anger: { thommas: 0, junior: 0, ollie: 0, blake: 0 }, credits: 20, ammo: 30, snacks: 1, flags: {}, guns: [], rockets: 0 };
  if (d >= 2) s.guns = ['blaster', 'shotgun'];
  if (late) { s.guns = ['blaster', 'shotgun', 'minigun', 'laser', 'rocket']; s.rockets = 3; s.ammo = 40; }
  if (['boss', 'defeat'].includes(st)) { s.flags.doorGone = true; s.flags.tries = 6; }
  return s;
}
