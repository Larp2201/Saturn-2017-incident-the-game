// ================= STORY: 2017 in 3D - ten days on the bigger MASA-1 =================
// the old per-day chat, moved to the new 10-day order (new days 4, 7 and 9 get their own lines)
{
  const fix = o => JSON.parse(JSON.stringify(o).replace(/Seven days/g, 'Ten days').replace(/seven days/g, 'ten days').replace(/seven-day/g, 'ten-day'));
  const old = fix(DLG);
  const D4 = { boyd: ["Anthony thinks there's a rat in the vents. A SPACE rat.", "I don't like vents. Things live in vents."], chris: ["The medbay scanner's been glitching. It keeps showing shapes that aren't there.", "Could you calibrate it for me?"], anthony: ["Something is crawling around in the vents, Callum.", "I need you to go and look."], ahmed: ["The vents? Ha. Don't go in the vents, Cheese.", "...Nobody should go in the vents."] };
  const D7 = { boyd: ["The reactor's making a noise like my nan's washing machine.", "That's bad, right?"], chris: ["Fuel is dropping faster than it should. I've checked the maths twice.", "Something is using it. Or eating it."], anthony: ["Reactor's running hot. Three coolant valves, Callum. Turn them all.", "And keep that wrench handy."], ahmed: ["The reactor hums, Callum. Can you hear what it's saying?", "...I'm joking. Obviously."] };
  const D9 = { boyd: ["THAT'S Saturn?! It's massive!", "Last one to Saturn has to play me at chess."], chris: ["Look at those rings. Ice and rock. Billions of pieces.", "...Some of them look like they're moving."], anthony: ["One more day. Then we're there.", "Keep your eyes open tonight."], ahmed: ["So close now. So close.", "They've waited so long."] };
  for (const k in DLG) delete DLG[k];
  Object.assign(DLG, { 1: old[1], 2: old[2], 3: old[3], 4: D4, 5: old[4], 6: old[5], 7: D7, 8: old[6], 9: D9, 10: old[7] });
}

// ---------------- helpers for the 3D chapter ----------------
const HOLD3 = { cur: null };
// hold A to do something physical (turn a valve, spray an extinguisher, seal a crack)
function hold3(label, secs) {
  return { start() { HOLD3.cur = { label, p: 0, cancel: false }; }, update(dt) {
    const h = HOLD3.cur; if (!h) return true;
    if (Input.held('a')) { h.p += dt / secs; if (Math.random() < dt * 8) sfx('blip'); } else h.p = Math.max(0, h.p - dt * 0.4);
    if (Input.pressed('b')) h.cancel = true;
    if (h.p >= 1 || h.cancel) { this.value = !h.cancel; HOLD3.cur = null; return true; }
    return false;
  } };
}
function addSpot3(id, tx, ty, label) { const f = { id, kind: 'none', x: tx * TS, y: ty * TS, w: TS, h: TS, solid: false, on: true }; SPOTS[id] = { id, x: tx * TS + 8, y: ty * TS + 12, label, f }; return SPOTS[id]; }
function startFire(id, tx, ty) { View3D.fires.push({ id, x: tx * TS + 8, y: ty * TS + 8 }); }
function stopFire(id) { View3D.fires = View3D.fires.filter(f => f.id !== id); }
function* jumpScare() { View3D.scare = { t: 0 }; sfx('keys'); sfx('hurt'); FX.doShake(8); yield wait(0.55); View3D.scare = null; FX.doFlash('#000', 0.3); }
function ghost(tx, ty, secs = 1.2) { View3D.ghost = { x: tx * TS + 8, y: ty * TS + 12, t: secs }; }

const NPCPOS3 = {
  1: { boyd: [16, 25, 'up'], chris: [37, 9, 'up'], anthony: [57, 16, 'right'], ahmed: [8, 8, 'up'] },
  2: { boyd: [16, 25, 'up'], chris: [35, 5, 'up'], anthony: [57, 16, 'right'], ahmed: [49, 5, 'up'] },
  3: { boyd: [14, 21, 'up'], chris: [38, 9, 'left'], anthony: [57, 16, 'right'], ahmed: [19, 9, 'down'] },
  4: { boyd: [16, 25, 'up'], chris: [27, 9, 'up'], anthony: [8, 7, 'up'], ahmed: [40, 12, 'down'] },
  5: { boyd: [16, 25, 'up'], chris: [38, 9, 'up'], anthony: [57, 16, 'right'], ahmed: [26, 22, 'up'] },
  6: { boyd: [16, 25, 'up'], chris: [41, 9, 'right'], anthony: [57, 16, 'right'], ahmed: [29, 9, 'up'] },
  7: { boyd: [20, 24, 'left'], chris: [37, 9, 'up'], anthony: [9, 24, 'left'], ahmed: [36, 24, 'up'] },
  8: { boyd: [16, 25, 'up'], chris: [36, 9, 'up'], anthony: [8, 12, 'up'] },
  9: { boyd: [55, 5, 'up'], chris: [59, 5, 'up'], anthony: [60, 4, 'up'], ahmed: [50, 22, 'left'] },
  10: { boyd: [57, 13, 'down'], chris: [56, 17, 'right'], anthony: [59, 15, 'left'], ahmed: [56, 13, 'right'] }
};
const SUB3 = ['Launch day!', 'Something is tapping...', 'Who ate the food?', 'In the vents', 'Comms are down', 'Oxygen leak!', 'The reactor', 'Blackout', 'Saturn in sight', 'The last day'];
const TRAVEL3 = { 1: '1.4 billion km to Saturn', 2: '1.3 billion km to go', 3: '1.2 billion km to go', 4: '1 billion km to go', 5: '850 million km to go', 6: '700 million km to go', 7: '500 million km to go', 8: '300 million km to go', 9: 'Saturn in sight', 10: 'Saturn is almost here...' };

function resetWorld3(day, px = 20, py = 5, who = 'callum') {
  const S = Story; S.day = day; S.clock = 480; S.dayDone = false; S.tasks = []; S.events = []; S.roomTrig = {}; S.talkIdx = {}; S.obj = null; S.target = null; S.flags = {}; S.clockLabel = null; S.mode = null; S.wander = false;
  useMap('masa1x');
  Ship.pod1 = true; Ship.pod2 = true; Ship.damaged = false; Ship.dark = false; Ship.red = false; Ship.frost = false; Ship.blocked.clear(); Ship.dirty = true; Ship.flicker = 0;
  const core = FURN.find(f => f.id === 'core'); if (core) core.off = false;
  Combat.stop(); Parts.list = []; World.reset(); View3D.fires = []; View3D.ghost = null; HOLD3.cur = null;
  World.player = makeActor('player', who, px, py, 'down'); View3D.yaw = Math.PI / 2; View3D.pitch = 0;
  if (C1.wrench) World.player.wrench = true;
  S.status = { boyd: 'alive', chris: 'alive', anthony: 'alive', ahmed: day >= 8 ? 'unknown' : 'alive', callum: 'alive' };
}
function setupDay3(n) {
  resetWorld3(n);
  const pos = NPCPOS3[n]; for (const id in pos) World.npcs[id] = makeActor(id, id, pos[id][0], pos[id][1], pos[id][2]);
  const D = DAYS3[n]; if (D) { for (const t of D.tasks) Story.tasks.push(Object.assign({ done: false }, t)); Story.events = (D.events || []).map(e => Object.assign({ fired: false }, e)); }
  if (D && D.setup) D.setup();
  World.snapCam();
}

// ---------------- the days ----------------
function* hWrench() { yield say('callum', 'A big heavy wrench. Anthony said to keep one handy.'); C1.wrench = true; World.player.wrench = true; sfx('pickup'); UI.toast('Got a wrench! You can fight back now.', '#ffd54f'); }
function* hVentsBrief() {
  yield* T('anthony', "Callum. There's something crawling about in the vents. I can hear it at night.", 'Get in through the grate in this room and have a look. Follow the scratching.');
  yield* T('callum', 'Why me?'); yield* T('anthony', "You're the smallest.");
  addSpot3('scratch1', 10, 1, 'Scratch marks'); addSpot3('scratch2', 19, 1, 'Scratch marks'); addSpot3('scratch3', 26, 1, 'Something shiny');
}
function* hScratch(n) {
  if (n === 1) yield* T('callum', "Scratch marks. Shaped like... keys?");
  if (n === 2) { yield* T('callum', "More of them. And they're fresh."); sfx('keys'); yield say('none', '*click... click... click...*'); }
  if (n === 3) { yield* T('callum', "There's something shiny wedged in the grate..."); yield* jumpScare(); yield* T('callum', 'WHAT WAS THAT?!', "It went that way... towards the medbay. I'm getting OUT of here."); delete SPOTS.scratch1; delete SPOTS.scratch2; delete SPOTS.scratch3; }
}
function* hScanAhmed() {
  yield* T('callum', "Crew health scans... Boyd: fine. Chris: fine. Anthony: tired. Me: fine.", 'Ahmed...');
  UI.closeup = { label: 'Ahmed A. Alamin - body scan', draw: (g, x, y, w, h) => { R(g, x, y, w, h, '#06121a'); g.strokeStyle = '#4fc3f7'; g.lineWidth = 2; g.beginPath(); g.ellipse(x + w / 2, y + h * 0.22, w * 0.12, h * 0.13, 0, 0, TAU); g.stroke(); g.strokeRect(x + w * 0.33, y + h * 0.36, w * 0.34, h * 0.4); const k = SPR.key; g.globalAlpha = 0.85; g.drawImage(k, x + w * 0.4, y + h * 0.42, w * 0.2, w * 0.2); g.globalAlpha = 1; txt('FOREIGN OBJECT DETECTED', x + w / 2, y + h - 16, '#ff5252', 7, 'center'); } };
  sfx('keys'); yield say('callum', "There's something INSIDE him. Shaped like a key.");
  UI.closeup = null;
  yield* T('callum', "...That has to be a glitch. Chris said the scanner glitches.", "...Right?");
}
function* hValve(id) {
  const f = FURN.find(q => q.id === id); if (f && f.turned) { yield say('callum', 'Already turned that one.'); return false; }
  const ok = yield hold3('Turning the valve... hold A', 2.2);
  if (ok && f) { f.turned = true; LV.sig = ''; sfx('confirm'); }
  return ok;
}
function* hReactorBrief() {
  yield* T('anthony', "The core's overheating. Turn all three coolant valves before it cooks us.", 'Valve A by the door, B on the far side, C at the back.');
}
function* hReactorKeys() {
  const done = ['valve1', 'valve2', 'valve3'].every(id => (FURN.find(q => q.id === id) || {}).turned);
  if (!done) return;
  yield say('anthony', 'Core temperature dropping. Nice work, Cheese.');
  const core = FURN.find(f => f.id === 'core'); Ship.flicker = 2.5; sfx('flicker'); yield wait(1.2);
  yield say('anthony', "...Callum. Something's moving behind the core.");
  sfx('keys'); yield say('keys', '*click click click click*');
  yield say('anthony', "KEYS! Callum, use the wrench!");
  for (;;) {
    Music.play('danger'); const p = World.player;
    Combat.start({ armed: true, melee: true, hp: 7, dur: 35, durLabel: 'FIGHT THE KEYS', spawns: [[3, 27], [10, 27], [6, 30], [10, 22]], max: 6, rate: t => Math.max(1, 2.2 - t * 0.03), enemyHp: 3, heartChance: 0.2 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop();
    if (res === 'time') break;
    yield say('none', 'The Keys overwhelm Callum...');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']); if (c !== 0) { Game.toTitle(); return; }
    p.x = at(6, 20).x; p.y = at(6, 20).y;
  }
  Music.play('tense'); sfx('win');
  yield say('anthony', "They're coming from somewhere. They're getting IN, Callum.");
  yield say('callum', '...Or they were already in.');
}
function* hFuelLow() { yield* T('callum', 'Fuel: 61%. It was 90% yesterday.', "Chris is right. Something's been draining it."); }
function* hFuelCount() { yield* T('callum', 'Twelve cells. There should be twenty.', "Eight fuel cells, just... gone."); }
function* hGenCheck3() {
  if (!(Story.tasks.find(t => t.id === 'a').done && Story.tasks.find(t => t.id === 'b').done)) { yield say('anthony', 'One generator down, one to go!'); return; }
  yield say('anthony', "Generators are running... but the breakers have tripped. They're in the maintenance tunnel.");
  yield say('anthony', 'Through the hatch in the reactor core. Take a light. And the wrench.');
  Story.roomTrig.maint = hMaintHunt;
}
function* hMaintHunt() {
  if (Story.flags.maintHunt) return; Story.flags.maintHunt = true;
  sfx('keys'); yield say('none', '*click... click... click...* The clicking is all around you.');
  yield say('callum', "They're IN here. Flip the breakers and get out!");
  Combat.start({ armed: true, melee: true, hp: 7, spawns: [[3, 33], [12, 33], [22, 33], [34, 33], [41, 33]], max: 5, rate: 3.2, enemyHp: 3, heartChance: 0.25 });
  yield freeRoam(() => Combat.over || (Story.flags.breaker1 && Story.flags.breaker2));
  if (Combat.over && Combat.result === 'dead') {
    Combat.stop(); Story.flags.maintHunt = false; FX.doFlash('#000', 1);
    yield say('none', 'Callum blacks out in the dark... and wakes up back at the hatch.');
    World.player.x = at(6, 30).x; World.player.y = at(6, 30).y; World.player.dead = false;
  }
}
function* hBreaker(id) {
  const ok = yield hold3('Flipping the breaker... hold A', 1.2); if (!ok) return false;
  sfx('confirm'); Story.flags[id] = true;
  if (Story.flags.breaker1 && Story.flags.breaker2) {
    Combat.stop(); Ship.dark = false; sfx('confirm'); Music.play('tense');
    yield say('anthony', 'Lights are back! Nice one, Callum.');
    yield say('anthony', "Wait... where's Ahmed? He's not answering his radio. Check the pod bay.");
    World.npcs.ahmed = makeActor('ahmed', 'ahmed', 49, 5, 'up'); Story.status.ahmed = 'alive';
  } else yield say('callum', 'One down. One more breaker.');
  return true;
}
function* hAhmed6() {
  const a = World.npcs.ahmed; a.dir = 'up';
  yield* T('callum', 'Ahmed! There you are. Everyone is looking for you.');
  yield* T('ahmed', "They're nearly here, Callum.");
  yield* T('callum', 'Ahmed... who is nearly here?');
  yield* T('ahmed', 'The keys. They want Saturn. They want ALL of it.', 'And they said if I open the door for them... I get to rule it WITH them.');
  yield* T('callum', "Ahmed, you're scaring me.");
  faceTo(a, World.player); yield wait(0.6);
  yield* T('ahmed', "...Haha! Got you! I'm JOKING, Cheese.", 'Night, Callum.');
  yield moveTo(a, at(48, 13).x, at(48, 13).y, 40); a.vis = false; sfx('door');
}
function* hSaturnView() {
  const N = World.npcs; World.player.dir = 'up'; View3D.yaw = -Math.PI / 2; View3D.pitch = 0.15;
  Music.play('ship');
  yield* T('boyd', "THERE it is. Look at the SIZE of it!");
  yield* T('chris', 'Saturn. Ninety-five Earths would fit inside it.');
  yield* T('anthony', 'Tomorrow we fall into orbit. Ten days, nearly done.');
  yield* T('boyd', "Where's Ahmed? He wanted to see this more than anyone.");
  yield* T('anthony', "...He said he'd seen it already. In his dreams.");
  for (const id of ['boyd', 'chris', 'anthony']) if (World.npcs[id]) World.npcs[id].noWander = false;
}
function* hNest() {
  yield* T('callum', 'Cargo manifest... "8 x fuel cells - DELIVERED TO: AHMED".', "Delivered where? There's nothing behind these containers except...");
  sfx('keys'); yield say('none', 'Behind the containers, something gold is glittering. Lots of somethings.');
  yield* T('callum', 'A NEST. A Key nest. In our cargo hold!');
  for (;;) {
    Music.play('danger'); const p = World.player;
    Combat.start({ armed: true, melee: true, hp: 7, spawns: [], max: 0, killAll: true, enemyHp: 3, heartChance: 0.2, initial: [[at(34, 25).x, at(34, 25).y], [at(36, 24).x, at(36, 24).y], [at(39, 25).x, at(39, 25).y], [at(35, 23).x, at(35, 23).y], [at(41, 26).x, at(41, 26).y], [at(38, 23).x, at(38, 23).y], [at(34, 30).x, at(34, 30).y], [at(40, 30).x, at(40, 30).y]] });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop();
    if (res === 'win') break;
    yield say('none', 'The nest swarms Callum...');
    const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']); if (c !== 0) { Game.toTitle(); return; }
    p.x = at(40, 20).x; p.y = at(40, 20).y;
  }
  Music.play('tense'); sfx('win');
  yield* T('callum', "Eight fuel cells' worth of Keys.", "Ahmed has been FEEDING them.");
}
function* hFire(id, label) { const ok = yield hold3(label, 2); if (ok) { stopFire(id); sfx('confirm'); } return ok; }

const DAYS3 = {
  1: { music: 'ship', tasks: [
    { id: 'a', spot: 'engine_wires', text: 'Fix the coolant pipes (Engine Room)', kind: 'pipes' },
    { id: 'b', spot: 'nav', text: 'Tune the navigation signal (Bridge)', kind: 'align' },
    { id: 'c', spot: 'lab_plants', text: 'Water the plant beds (Lab)', kind: 'pump' },
    { id: 'd', spot: 'chess', text: 'Play chess with Boyd (Mess Hall)', kind: 'chess' }],
    events: [{ at: 0.45, fn: function* () { yield say('masa', 'MASA-1, this is MASA Control. You all look great up there. Keep it up!'); yield say('callum', 'Thanks, MASA!'); } }],
    intro: function* () { yield say('ship', 'Good morning, Callum. Your task list has been uploaded.'); yield say('ship', 'Follow the glowing dots on the floor to find your next task.'); } },
  2: { music: 'ship', tasks: [
    { id: 'a', spot: 'comms', text: 'Send a status report to MASA (Bridge)', kind: 'simon', opt: { len: 4 } },
    { id: 'b', spot: 'kitchen', text: 'Cook dinner for the crew (Mess Hall)', kind: 'catch' },
    { id: 'c', spot: 'fuel_pump', text: 'Top up the fuel line (Fuel Storage)', kind: 'fill', opt: { col: '#8bc34a' } },
    { id: 'd', spot: 'npc:ahmed', text: 'Check on Ahmed (Pod Bay)', kind: 'talk', run: gAhmed2 },
    { id: 'p', spot: 'fire_mess', text: 'PROBLEM: Put out the fire! (Mess Hall)', kind: 'hold3', label: 'Spraying the extinguisher... hold A', fire: true, problem: true, dmg: 12 }],
    setup() { addSpot3('fire_mess', 20, 21, 'Fire!'); startFire('fire_mess', 20, 21); },
    events: [{ at: 0.35, fn: gTapping }] },
  3: { music: 'ship', tasks: [
    { id: 'a', spot: 'engine_wires', text: 'Fix the flickering lights (Engine Room)', kind: 'wires' },
    { id: 'b', spot: 'lab_samples', text: 'Scan the lab samples (Lab)', kind: 'scan' },
    { id: 'c', spot: 'fridge', text: 'Find out who ate all the food (Mess Hall)', kind: 'story', run: gFridge },
    { id: 'd', spot: 'pod1', text: 'Inspect the escape pods (Pod Bay)', kind: 'story', run: gPodScratches }],
    events: [{ at: 0.3, fn: function* () { Ship.flicker = 1.5; yield* gScratching(); } }] },
  4: { music: 'tense', tasks: [
    { id: 'a', spot: 'heat_vent', text: 'Keep the engine heat steady (Engine Room)', kind: 'balance' },
    { id: 'b', spot: 'scanner', text: 'Calibrate the body scanner (Medbay)', kind: 'match' },
    { id: 'c', spot: 'medcab', text: 'Restock the medicine cabinet (Medbay)', kind: 'sort' },
    { id: 'd', spot: 'npc:anthony', text: 'Talk to Anthony (Engine Room)', kind: 'talk', run: hVentsBrief },
    { id: 'e1', spot: 'scratch1', text: 'Check the vents (through the grate in the Engine Room)', kind: 'story', run: () => hScratch(1), after: ['d'] },
    { id: 'e2', spot: 'scratch2', text: 'Follow the scratching (Vents)', kind: 'story', run: () => hScratch(2), after: ['e1'] },
    { id: 'e3', spot: 'scratch3', text: 'Find what is making the noise (Vents)', kind: 'story', run: () => hScratch(3), after: ['e2'] }] },
  5: { music: 'tense', tasks: [
    { id: 'a', spot: 'comms', text: 'Weld the cut comms cable (Bridge)', kind: 'trace', post: gCommsFixed },
    { id: 'b', spot: 'toolbox', text: 'Grab a wrench (Engine Room)', kind: 'story', run: hWrench },
    { id: 'c', spot: 'chess', text: 'Play chess with Boyd (Mess Hall)', kind: 'chess', pre: gChessKey },
    { id: 'p', spot: 'crack_c2', text: 'PROBLEM: Seal the crack in the hull (Fore Corridor)', kind: 'hold3', label: 'Spraying sealant... hold A', problem: true, dmg: 15 }],
    setup() { addSpot3('crack_c2', 44, 15, 'Hull crack'); },
    intro: function* () { sfx('alarm'); yield say('ship', 'WARNING: COMMS OFFLINE.'); yield say('anthony', 'Callum! Someone CUT the comms wires. Get them fixed!'); } },
  6: { music: 'tense', tasks: [
    { id: 'a', spot: 'lab_o2', text: 'Plug the oxygen leaks! (Lab)', kind: 'whack', opt: { need: 12 }, post: gLeakFixed, problem: true, dmg: 20 },
    { id: 'b', spot: 'nav', text: 'Enter the new course code (Bridge)', kind: 'keypad', opt: { len: 5 } },
    { id: 'c', spot: 'npc:anthony', text: 'Talk to Anthony (Bridge)', kind: 'talk', run: gAnthony5 },
    { id: 'd', spot: 'medpc', text: 'Check the crew health scans (Medbay)', kind: 'story', run: hScanAhmed }],
    intro: function* () { sfx('alarm'); yield say('ship', 'WARNING: OXYGEN LEAK IN THE LAB.'); yield say('chris', 'Callum, get to the lab! The oxygen tank is leaking!'); } },
  7: { music: 'tense', tasks: [
    { id: 'a', spot: 'npc:anthony', text: 'Talk to Anthony (Reactor Core)', kind: 'talk', run: hReactorBrief },
    { id: 'v1', spot: 'valve1', text: 'Turn coolant valve A (Reactor Core)', kind: 'valve', after: ['a'] },
    { id: 'v2', spot: 'valve2', text: 'Turn coolant valve B (Reactor Core)', kind: 'valve', after: ['a'] },
    { id: 'v3', spot: 'valve3', text: 'Turn coolant valve C (Reactor Core)', kind: 'valve', after: ['a'] },
    { id: 'w', spot: 'core', text: 'Weld the cracked coolant pipe (Reactor Core)', kind: 'weld', after: ['v1', 'v2', 'v3'] },
    { id: 'f', spot: 'fuel_gauge', text: 'Check the fuel gauge (Fuel Storage)', kind: 'story', run: hFuelLow }],
    intro: function* () { sfx('alarm'); Ship.red = true; yield say('ship', 'WARNING: REACTOR TEMPERATURE HIGH.'); yield say('anthony', "Callum, get down to the reactor core. Now!"); Ship.red = false; } },
  8: { music: 'tense', tasks: [
    { id: 'a', spot: 'gen1', text: 'Crank generator 1 back to life (Engine Room)', kind: 'crank', opt: { what: 'GEN 1' }, post: hGenCheck3 },
    { id: 'b', spot: 'gen2', text: "Crack generator 2's safety lock (Engine Room)", kind: 'dial', post: hGenCheck3 },
    { id: 'c', spot: 'breaker1', text: 'Flip breaker 1 (Maintenance Tunnel)', kind: 'breaker', after: ['a', 'b'] },
    { id: 'd', spot: 'breaker2', text: 'Flip breaker 2 (Maintenance Tunnel)', kind: 'breaker', after: ['a', 'b'] },
    { id: 'e', spot: 'npc:ahmed', text: 'Find Ahmed (Pod Bay)', kind: 'talk', run: hAhmed6, after: ['c', 'd'] }],
    intro: function* () { Ship.dark = true; sfx('flicker'); yield say('ship', 'POWER FAILURE. Backup lights: offline.'); yield say('anthony', "Power's out! Callum, get to the engine room and restart BOTH generators!"); UI.toast(Input.touch ? 'Tap LIGHT for your flashlight' : 'Press F for your flashlight', '#ffd54f'); } },
  9: { music: 'ship', tasks: [
    { id: 'a', spot: 'obs_win', text: 'Meet the crew (Observation Deck)', kind: 'story', run: hSaturnView },
    { id: 'b', spot: 'hangarpc', text: 'Calibrate the shuttle engine (Hangar)', kind: 'timing' },
    { id: 'c', spot: 'fuel_gauge', text: 'Count the fuel cells (Fuel Storage)', kind: 'count', post: hFuelCount },
    { id: 'd', spot: 'cargopc', text: 'Check the cargo manifest (Cargo Hold)', kind: 'story', run: hNest, after: ['c'] },
    { id: 'p', spot: 'fire_hangar', text: 'PROBLEM: Put out the fire! (Hangar)', kind: 'hold3', label: 'Spraying the extinguisher... hold A', fire: true, problem: true, dmg: 12 }],
    setup() { addSpot3('fire_hangar', 45, 21, 'Fire!'); startFire('fire_hangar', 45, 21); for (const id of ['boyd', 'chris', 'anthony']) if (World.npcs[id]) World.npcs[id].noWander = true; },
    intro: function* () { yield say('anthony', '(radio) Everyone to the observation deck. You need to see this.'); } }
};
// the 3D-only task kinds
function* hDoTask(task) {
  if (task.kind === 'hold3') { const ok = yield* hFire(task.spot, task.label || 'Hold A'); if (ok) { Story.taskDone(task); delete SPOTS[task.spot]; } return; }
  if (task.kind === 'valve') { const ok = yield* hValve(task.spot); if (ok) { Story.taskDone(task); yield* hReactorKeys(); } return; }
  if (task.kind === 'breaker') { const ok = yield* hBreaker(task.spot === 'breaker1' ? 'breaker1' : 'breaker2'); if (ok) Story.taskDone(task); return; }
  yield* gDoTask(task);
}
{
  const _spot = gSpot;
  // tasks in the 3D chapter can be physical; everything else goes through the old handler
  gSpot = function* (id) {
    if (MAP.id === 'masa1x') { const task = Story.tasks.find(t => !t.done && t.spot === id && Story.avail(t)); if (task && ['hold3', 'valve', 'breaker'].includes(task.kind)) { yield* hDoTask(task); return; } if (!task && FLAVOR3D[id]) { yield* inspect(id, 'callum', FLAVOR3D[id]); return; } }
    yield* _spot(id);
  };
}
const FLAVOR3D = {
  toolbox: 'A toolbox. Spanners, tape and a very old sandwich.', scanner: 'The body scanner. It hums when you walk past.', medbed1: 'A medical bed. Crisp white sheets.', medcab: 'The medicine cabinet. Plasters, painkillers and space sick bags.',
  medpc: 'The medical computer. Everyone is healthy. Apparently.', podpc: 'The pod launch console. Two pods, both green.', core: 'The reactor core. It glows a soft green.', valve1: 'Coolant valve A.', valve2: 'Coolant valve B.', valve3: 'Coolant valve C.',
  cargopc: 'The cargo manifest. Mostly snacks.', cargo_crates: 'Cargo crates. One is labelled AHMED: DO NOT OPEN.', shuttle: 'The shuttle. For landing on moons. Maybe one day.', hangarpc: 'Hangar controls. The big doors stay shut in space.',
  breaker1: 'A breaker box.', breaker2: 'A breaker box.', obs_bench: 'A bench facing the stars.', obs_win: 'Saturn. Getting bigger every day.', nav: 'Course: SATURN.', chair: "The captain's chair. Anthony's chair.", systems: 'Ship systems: all green. For now.'
};

function* hTravel(n) {
  Scene.set('space', { day: n, caption: n === 1 ? null : `DAY ${n}`, sub: TRAVEL3[n] }); Music.play(n >= 5 ? 'tense' : 'ship');
  yield fadeIn(0.8); yield wait(2.6); yield fadeOut(0.6);
}
function* hDay(n) {
  if (n >= 10) { yield* hDay10(); return; }
  Story.checkpoint('day', { day: n });
  yield* hTravel(n);
  setupDay3(n); Scene.set('ship'); Story.hud = true; Story.mode = 'day'; Story.clockOn = true; Music.play(DAYS3[n].music);
  yield fadeIn(0.6);
  yield banner(`DAY ${n}`, SUB3[n - 1], 2.2);
  if (DAYS3[n].intro) yield* DAYS3[n].intro();
  yield freeRoam(() => Story.dayDone);
  Story.clockOn = false; Story.mode = null; Story.hud = false; Combat.stop();
  yield fadeOut(1);
  for (const t of Story.tasks) if (t.problem && !t.done) C1.damage(t.dmg || 10, 'left unfixed');
  for (const id in C1.anger) C1.anger[id] = Math.max(0, C1.anger[id] - 5);
  if (C1.hull <= 0) {
    Music.play('bad'); Scene.set('black'); FX.fadeTo(0, 0.4); sfx('explode');
    yield say('none', 'The MASA-1 cracks open. Callum should have fixed those problems...');
    const c = yield ask('none', 'Try again?', ['Retry from the start of this day', 'Back to title']);
    if (c === 0) Game.restart(gContinue, Save.d.cp); else Game.toTitle(); return;
  }
  if (NIGHT3[n]) yield* NIGHT3[n]();
  FX.fadeTo(0, 0.01); Scene.set('black'); Story.status.callum = 'sleeping'; if (n >= 6) Story.status.ahmed = 'unknown';
  Music.play(n >= 5 ? 'tense' : 'ship');
  yield board(null, null, `DAY ${n} COMPLETE`); Story.status.callum = 'alive';
  FX.fadeTo(1, 0.01);
  yield* hDay(n + 1);
}
// ---------------- nights ----------------
function nightShip(n, px, py, yaw) { resetWorld3(n, px, py); Scene.set('ship'); Story.hud = false; Ship.dark = true; World.player.x = at(px, py).x; World.player.y = at(px, py).y; View3D.yaw = yaw; View3D.pitch = 0; World.snapCam(); }
const NIGHT3 = {
  3: function* () {
    Scene.set('black'); FX.fadeTo(0, 0.1);
    yield say('none', '3:07 AM. Callum wakes up. Someone is whispering.');
    sfx('keys'); yield say('none', '*keys... keys... keys... o algo... o algo...*');
    FX.fadeTo(1, 0.01); nightShip(3, 49, 9, -Math.PI / 2); World.npcs.ahmed = makeActor('ahmed', 'ahmed', 49, 4, 'up');
    yield fadeIn(1);
    yield* T('callum', "Ahmed? It's three in the morning. What are you doing?");
    yield wait(0.8); World.npcs.ahmed.dir = 'down'; yield wait(0.6);
    yield* T('ahmed', '...Go back to sleep, Callum.', "They're getting closer.");
    yield* T('callum', 'WHO is getting closer?!');
    World.npcs.ahmed.dir = 'up'; yield wait(1); yield fadeOut(1.2); Ship.dark = false;
  },
  5: function* () {
    Scene.set('black'); FX.fadeTo(0, 0.1);
    yield say('none', "1:12 AM. Callum can't sleep. He goes to get a snack.");
    FX.fadeTo(1, 0.01); nightShip(5, 18, 20, Math.PI / 2); World.player.wrench = true;
    yield fadeIn(0.8);
    sfx('keys'); yield say('none', '*click... click... click...*');
    yield* T('callum', "...There's something in the mess hall.");
    Music.play('danger');
    for (;;) {
      Combat.start({ armed: true, melee: true, hp: 6, spawns: [], max: 0, killAll: true, enemyHp: 3, heartChance: 0.3, initial: [[at(14, 25).x, at(14, 25).y], [at(21, 26).x, at(21, 26).y], [at(15, 21).x, at(15, 21).y], [at(21, 22).x, at(21, 22).y]] });
      UI.toast(Input.touch ? 'Tap A to swing the wrench!' : 'Click or Z to swing the wrench!', '#ffd54f');
      yield freeRoam(() => Combat.over);
      const res = Combat.result; Combat.stop();
      if (res === 'win') break;
      yield say('none', 'The Keys overwhelm Callum...'); const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']); if (c !== 0) { Game.toTitle(); return; }
      World.player.x = at(18, 20).x; World.player.y = at(18, 20).y;
    }
    Music.play('tense');
    yield* T('callum', 'KEYS. Living keys. On the ship.', "I need to tell the others in the morning... they're never going to believe me.");
    yield fadeOut(1.2); Ship.dark = false;
  },
  6: function* () {
    Scene.set('black'); FX.fadeTo(0, 0.1);
    yield say('none', 'That night, Callum hears it again. Through the wall. Closer than before.');
    FX.fadeTo(1, 0.01); nightShip(6, 20, 5, Math.PI / 2 + 0.6);
    World.npcs.boyd = makeActor('boyd', 'boyd', 13, 4, 'down'); World.npcs.boyd.vis = false;
    yield fadeIn(1);
    sfx('keys'); yield say('none', '*keys keys keys... o algo... o algo...*');
    yield* T('callum', "Ahmed's bunk is empty.");
    ghost(18, 13, 1.4); sfx('scratch'); yield wait(1.4);
    yield* T('callum', "...Was that someone in the doorway?");
    yield fadeOut(1.2); Ship.dark = false;
  },
  9: function* () {
    Scene.set('black'); FX.fadeTo(0, 0.1);
    yield say('none', 'The last night before Saturn. Callum gets up for water.');
    FX.fadeTo(1, 0.01); nightShip(9, 30, 16, 0);
    yield fadeIn(1);
    yield wait(0.8); ghost(52, 16, 1.6); sfx('keys');
    yield say('ahmed', '(whispering, far away) ...tomorrow, Cheese. Tomorrow.');
    yield* T('callum', '...Ahmed?');
    yield fadeOut(1.2); Ship.dark = false;
  }
};

// ---------------- DAY 10: the last day ----------------
function* hDay10() {
  Story.checkpoint('day', { day: 10 });
  yield* hTravel(10);
  setupDay3(10); Story.status.ahmed = 'alive'; Scene.set('ship'); Story.hud = true; Story.clockLabel = 'DAY 10  ??:??'; Music.play('tense');
  World.player.x = at(20, 6).x; World.player.y = at(20, 6).y;
  yield fadeIn(0.6);
  yield banner('DAY 10', 'The last day', 2.2);
  sfx('alarm'); Ship.red = true;
  yield say('ship', 'WARNING: FUEL CRITICAL. FUEL CRITICAL.');
  yield say('anthony', '(radio) Callum! Check the fuel gauge in Fuel Storage, then meet us on the bridge.');
  Ship.red = false;
  Story.obj = 'Check the fuel gauge (Fuel Storage)'; Story.target = 'fuel_gauge';
  Story.tasks = [{ id: 'g', spot: 'fuel_gauge', text: 'Check the fuel gauge', kind: 'story', done: false, run: function* () {
    yield* T('callum', 'THREE PERCENT?! Twenty fuel cells and a full tank, all gone!');
    Story.obj = 'Meet the crew on the Bridge'; Story.target = { x: at(57, 15).x, y: at(57, 15).y };
    Story.roomTrig.bridge = hMeeting;
  } }];
  yield freeRoam(() => Story.flags.crashed);
  yield* hAfterCrash(false);
}
function* hMeeting() {
  const p = World.player, N2 = World.npcs; Story.obj = null; Story.target = null; Story.hud = false;
  yield moveTo(p, at(57, 17).x, at(57, 17).y, 50); p.dir = 'up';
  faceTo(N2.anthony, p); faceTo(N2.boyd, p); faceTo(N2.chris, p); faceTo(N2.ahmed, p);
  yield* T('anthony', "Fuel's at three percent. We won't make it to Saturn. We won't make it ANYWHERE.");
  yield* T('chris', 'MASA left an emergency fuel drop orbiting just ahead of us.', 'Someone could take a pod and bring the fuel back.');
  faceTo(N2.boyd, N2.ahmed);
  yield say('boyd', 'Okay Ahmed, go get fuel.');
  yield board('Okay ahmed go get fuel', 'boyd');
  faceTo(N2.ahmed, N2.boyd); yield wait(0.6);
  yield* T('ahmed', "...Sure, Boyd. I'll get the fuel.");
  faceTo(N2.ahmed, p); yield wait(0.5);
  yield* T('ahmed', "I'll get EVERYTHING.");
  const a = N2.ahmed; yield moveTo(a, at(55, 16).x, at(55, 16).y, 45); yield moveTo(a, at(53, 16).x, at(53, 16).y, 45); a.vis = false; sfx('door');
  yield* T('boyd', 'Did he just say "everything"?');
  yield* T('anthony', '...Callum, get up to the observation deck. Watch that pod.');
  Story.hud = true; Story.obj = 'Watch the pod (Observation Deck)'; Story.target = 'obs_win';
  Story.roomTrig.obs = hCrash;
}
function* hCrash() {
  const p = World.player; Story.obj = null; Story.target = null; Story.hud = false;
  yield moveTo(p, at(57, 7).x, at(57, 7).y, 50); yield moveTo(p, at(57, 6).x, at(57, 6).y, 50); View3D.yaw = -Math.PI / 2; View3D.pitch = 0.05;
  yield fadeOut(0.6);
  Music.play('danger');
  Scene.set('crash', { podVisible: true, podx: 120, pody: 72, hole: false }); yield fadeIn(0.5);
  yield tween(Scene.p, { podx: 340, pody: 36 }, 2.6); yield wait(1.2);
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
  Parts.list = [];
  Ship.pod1 = false; Ship.damaged = true; Ship.red = true;
  Scene.set('ship'); p.x = at(57, 6).x; p.y = at(57, 6).y; View3D.yaw = Math.PI / 2; View3D.pitch = 0; World.snapCam();
  yield fadeIn(0.3);
  sfx('alarm'); yield say('ship', 'HULL BREACH IN THE POD BAY. HULL BREACH IN THE POD BAY.');
  yield say('anthony', "(radio) Something's coming through the pod bay! Everybody split up! HIDE!");
  yield say('keys', 'KEYS KEYS KEYS... O ALGO... O ALGO...');
  yield say('boyd', '(radio) Wait... "O Algo"?! That\'s MY NAME!');
  const N = World.npcs;
  Object.assign(N.boyd, at(16, 25)); N.boyd.dir = 'up';
  Object.assign(N.chris, at(37, 9)); N.chris.dir = 'up';
  Object.assign(N.anthony, at(8, 12)); N.anthony.dir = 'down';
  delete N.ahmed;
  Story.flags.crashed = true;
}
function setup10(stage) {
  resetWorld3(10); Story.day = 10; Story.clockLabel = 'DAY 10  RED ALERT'; Story.hud = true;
  Ship.pod1 = false; Ship.damaged = true; Ship.red = true;
  Story.status = { boyd: 'dead', chris: 'dead', anthony: stage === 'anthony' ? 'alive' : 'dead', ahmed: 'unknown', callum: stage === 'anthony' ? 'unknown' : 'alive' };
  const body = (id, tx, ty) => { const n = makeActor(id, id, tx, ty); n.dead = true; World.npcs[id] = n; return n; };
  body('boyd', 16, 25); body('chris', 37, 9);
  if (stage !== 'anthony') body('anthony', 8, 12);
}
function* hAfterCrash(fromSave) {
  if (fromSave) { setup10('crash'); const N = World.npcs; for (const id of ['boyd', 'chris']) N[id].dead = false; N.anthony = makeActor('anthony', 'anthony', 8, 12, 'down'); Story.status = { boyd: 'alive', chris: 'alive', anthony: 'alive', ahmed: 'unknown', callum: 'alive' }; World.player.x = at(57, 6).x; World.player.y = at(57, 6).y; View3D.yaw = Math.PI / 2; Scene.set('ship'); FX.fadeTo(0, 0.5); }
  Story.checkpoint('crash10');
  Story.tasks = []; Story.hud = true; Story.clockLabel = 'DAY 10  RED ALERT'; Ship.red = true;
  Combat.start({ armed: false, noDamage: true, ambient: true, spawns: [[46, 8], [50, 8], [48, 12]], max: 6, rate: 3, initial: [[at(48, 9).x, at(48, 9).y]] });
  Story.obj = 'Find Boyd (Mess Hall)'; Story.target = 'npc:boyd'; Story.roomTrig.mess = gBoydDeath;
  yield freeRoam(() => Story.flags.boydDead);
  Story.obj = 'Find Christopher (Lab)'; Story.target = 'npc:chris'; Story.roomTrig.lab = hChrisDeath;
  yield freeRoam(() => Story.flags.chrisDead);
  Story.obj = 'Find Anthony (Engine Room)'; Story.target = 'npc:anthony'; Story.roomTrig.engine = hAnthonyGun;
  yield freeRoam(() => Story.flags.gotGun);
  yield* hAnthonyFight(false);
}
function* hChrisDeath() {
  const p = World.player, C = World.npcs.chris; Story.obj = null; Story.target = null;
  Combat.en = []; Combat.spawnAt(at(35, 4).x, at(35, 4).y); Combat.spawnAt(at(41, 4).x, at(41, 4).y);
  faceTo(p, C); faceTo(C, p);
  yield* T('chris', "Callum! They're coming through the vents!", "Run! Find Anthony! I'll hold them back!");
  yield* T('callum', "I'm not leaving you, Christy!");
  surround(C, 3); yield wait(0.4);
  sfx('hurt'); FX.doFlash('#fff', 1); FX.doShake(6); C.dead = true; Combat.en = []; Music.play('sad');
  yield wait(1);
  yield* T('callum', 'CHRISTY!');
  yield moveTo(p, C.x + 14, C.y, 60);
  yield* T('chris', 'Tell MASA... the plants... are doing great...', '...and say hi to Gary for me.');
  yield* T('callum', '...I will. I promise.');
  yield wait(1);
  Story.status.chris = 'dead'; yield board(null, 'chris');
  Music.play('danger'); Story.flags.chrisDead = true;
}
function* hAnthonyGun() {
  const p = World.player, A = World.npcs.anthony; Story.obj = null; Story.target = null; Combat.en = [];
  faceTo(p, A); faceTo(A, p);
  yield* T('anthony', 'Callum! Over here!', "Boyd and Christy... I heard them. I'm sorry, mate.");
  A.gun = true; Arms.set(['shotgun']); sfx('pickup'); yield wait(0.6);
  yield* T('anthony', 'I have a gun.');
  Story.status.anthony = 'alive'; yield board('I have a gun', 'anthony');
  yield* T('anthony', 'Ahmed did this. Callum, get in the VENTS. Through that grate. Find Ahmed!', "I'll hold them off!");
  yield* T('callum', "Tony, there's too many of them!");
  yield* T('anthony', 'GO!!');
  yield moveTo(p, at(5, 4).x, at(5, 4).y, 75); yield moveTo(p, at(5, 2).x, at(5, 2).y + 4, 60); p.vis = false; sfx('door');
  Story.status.callum = 'unknown';
  yield board(null, 'callum');
  Story.flags.gotGun = true;
}
function* hAnthonyFight(fromSave) {
  Story.checkpoint('anthony10');
  FX.fadeTo(1, 0.4); yield wait(0.5);
  setup10('anthony');
  World.player = makeActor('player', 'anthony', 6, 9, 'down'); World.player.gun = true; Arms.set(['shotgun']); View3D.yaw = Math.PI / 2; World.snapCam(); Scene.set('ship');
  Story.hud = true; Story.obj = 'Hold off the keys!'; Story.target = null;
  Music.play('danger'); yield fadeIn(0.5);
  yield banner('NOW PLAYING AS', 'ANTHONY WAS', 2.4);
  yield say('anthony', "Come on then, keys. Let's see what you've got!");
  UI.toast(Input.touch ? 'Aim with your right thumb, A to shoot' : 'Aim with the mouse, click to shoot', '#ffd54f');
  Combat.start({ armed: true, hp: 8, dur: 60, durLabel: 'HOLD THEM OFF', spawns: [[6, 14], [7, 14], [2, 8], [11, 6], [4, 13], [10, 13]], max: 12, rate: t => Math.max(0.5, 1.7 - t * 0.02), heartChance: 0.15 });
  yield freeRoam(() => Combat.over);
  const p = World.player; Combat.over = true;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; Combat.spawnAt(p.x + Math.cos(a) * 24, p.y + Math.sin(a) * 16); }
  Combat.ep = []; Combat.pel = [];
  yield say('keys', 'KEYS KEYS KEYS! O ALGO! O ALGO!');
  yield* T('anthony', "There's... too many of them...");
  sfx('hurt'); FX.doFlash('#fff', 1); FX.doShake(6); p.dead = true; p.gun = false; Combat.en = []; Music.play('sad');
  yield wait(1.2);
  yield* T('anthony', 'Callum... finish... it...');
  yield wait(1);
  Combat.stop(); Story.status.anthony = 'dead'; yield board(null, 'anthony');
  yield* hVents(false);
}
// Callum crawls through the vents to the pod bay side and finds Ahmed
function* hVents(fromSave) {
  Story.checkpoint('vents10');
  FX.fadeTo(1, 0.01);
  setup10('vents'); Scene.set('ship');
  World.player = makeActor('player', 'callum', 5, 1, 'right'); World.player.y = 1 * TS + 14; World.player.wrench = true; C1.wrench = true; View3D.yaw = 0; World.snapCam();
  Story.hud = true; Music.play('tense'); yield fadeIn(0.8);
  yield banner('THE VENTS', 'Keep moving', 2);
  yield* T('callum', "Tony... I'm sorry.", "Get to the medbay grate. Then find Ahmed.");
  Story.obj = 'Crawl to the Medbay grate (Vents)'; Story.target = { x: at(28, 2).x, y: at(28, 2).y };
  Story.flags.ventScare = false;
  yield freeRoam(() => World.player.x > 17 * TS);
  ghost(26, 1, 0.8); sfx('keys');
  for (;;) {
    Combat.start({ armed: true, melee: true, hp: 6, spawns: [[25, 1], [26, 1]], max: 3, rate: 2.5, total: 5, killAll: true, enemyHp: 3, heartChance: 0.3 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop();
    if (res === 'win') break;
    yield say('none', 'The Keys overwhelm Callum...'); const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']); if (c !== 0) { Game.toTitle(); return; }
    World.player.x = at(18, 1).x; World.player.y = 1 * TS + 14;
  }
  yield freeRoam(() => World.room === 'medbay');
  yield* hCallumFind(false);
}
function* hCallumFind(fromSave) {
  Story.checkpoint('find10');
  FX.fadeTo(1, 0.01);
  setup10('callum'); Scene.set('ship'); Story.hud = false;
  World.player = makeActor('player', 'callum', 49, 9, 'up'); World.player.wrench = true; View3D.yaw = -Math.PI / 2;
  const a = makeActor('ahmed', 'ahmed', 48, 4, 'up'); World.npcs.ahmed = a; World.snapCam();
  Music.play('tense'); yield fadeIn(0.8);
  yield banner('THE POD BAY', 'Ahmed', 2);
  yield* T('callum', 'AHMED! What did you DO?!');
  yield wait(0.6); faceTo(a, World.player); yield wait(0.4);
  yield* T('ahmed', 'I had to, Callum.', 'I had to join the keys.');
  yield* T('callum', 'You betrayed us!');
  yield board('You betrayed us!', 'callum');
  yield* T('ahmed', 'They promised me Saturn. ALL of it. And all I had to do was open the door.');
  sfx('keys'); FX.doFlash('#ffd54f', 1); FX.doShake(6); a.who = 'keyahmed'; Parts.add(a.x, a.y - 10, 30, ['#ffd54f', '#e0b030', '#fff'], 80, 1); Music.play('danger');
  yield wait(0.8);
  yield say('keyahmed', 'KEYS KEYS KEYS! O ALGO! O ALGO!');
  yield say('keyahmed', "I've locked myself on the bridge, Cheese. Come and find me. If you dare.");
  yield moveTo(a, at(48, 13).x, at(48, 13).y, 90); a.vis = false; delete World.npcs.ahmed; sfx('door');
  yield* T('callum', "I can't fight him with a wrench...", "Anthony's gun. It's still in the engine room.");
  yield* hGetGun(false);
}
function* hGetGun(fromSave) {
  Story.checkpoint('gun10');
  if (fromSave) { setup10('gun'); World.player = makeActor('player', 'callum', 49, 12, 'down'); World.player.wrench = true; View3D.yaw = Math.PI / 2; Scene.set('ship'); FX.fadeTo(0, 0.6); }
  Story.hud = true; Story.obj = "Get Anthony's gun (Engine Room)"; Story.target = 'npc:anthony';
  Combat.start({ armed: true, melee: true, hp: 7, spawns: [[30, 15], [20, 17], [40, 16], [12, 15], [48, 15]], max: 5, rate: 3, enemyHp: 3, heartChance: 0.3 });
  Story.roomTrig.engine = hTakeGun;
  yield freeRoam(() => Story.flags.hasShotgun || (Combat.over && Combat.result === 'dead'));
  if (!Story.flags.hasShotgun) { yield say('none', 'The Keys overwhelm Callum...'); const c = yield ask('none', 'Try again?', ['Retry', 'Back to title']); if (c === 0) Game.restart(hGetGun, true); else Game.toTitle(); return; }
  yield* hReactor10(false);
}
function* hTakeGun() {
  const p = World.player, A = World.npcs.anthony; Story.obj = null; Story.target = null; Combat.stop();
  yield moveTo(p, A.x + 14, A.y, 55);
  Music.play('sad');
  yield* T('callum', 'Tony... no...', 'You held them all off. For me.');
  yield wait(0.8); p.gun = true; Arms.set(['shotgun']); Arms.rockets = 0; sfx('pickup'); UI.toast("Got Anthony's shotgun!", '#ffd54f');
  yield say('callum', 'And his kit bag... a freeze ray and a rocket launcher? Anthony, you legend.'); Arms.give('freeze'); Arms.give('rocket', 3);
  yield wait(0.6);
  yield* T('callum', 'Ahmed. This ends NOW.');
  Story.flags.hasShotgun = true;
}
// the bridge is sealed: restart the reactor to override the doors
function* hReactor10(fromSave) {
  Story.checkpoint('reactor10');
  if (fromSave) { setup10('reactor'); World.player = makeActor('player', 'callum', 8, 9, 'down'); World.player.gun = true; Arms.set(['shotgun', 'freeze', 'rocket']); Arms.rockets = Math.max(Arms.rockets, 3); View3D.yaw = Math.PI / 2; Scene.set('ship'); FX.fadeTo(0, 0.6); }
  const p = World.player; p.gun = true;
  Ship.blocked.add('54,16'); Ship.blocked.add('54,17');
  const core = FURN.find(f => f.id === 'core'); if (core) core.off = true;
  for (const id of ['valve1', 'valve2', 'valve3']) { const f = FURN.find(q => q.id === id); if (f) f.turned = false; }
  yield say('ship', 'BRIDGE DOORS: LOCKED. REACTOR: OFFLINE. OVERRIDE REQUIRES REACTOR POWER.');
  yield* T('callum', "He's shut the reactor down to keep me out.", 'Fine. I turn it back on.');
  Story.hud = true; Story.obj = 'Get to the Reactor Core'; Story.target = { x: at(6, 20).x, y: at(6, 20).y };
  yield freeRoam(() => World.room === 'reactor');
  Story.obj = null; Story.target = null;
  sfx('keys'); yield say('keys', 'KEYS KEYS KEYS! THE CORE IS OURS!');
  for (;;) {
    Music.play('danger');
    Combat.start({ armed: true, hp: 7, dur: 45, durLabel: 'CLEAR THE CORE', spawns: [[3, 27], [10, 27], [6, 30], [10, 22], [2, 23]], max: 9, rate: t => Math.max(0.7, 1.6 - t * 0.02), enemyHp: 3, heartChance: 0.18 });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop();
    if (res === 'time') break;
    yield say('none', 'The Keys overwhelm Callum...'); const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']); if (c !== 0) { Game.toTitle(); return; }
    p.x = at(6, 20).x; p.y = at(6, 20).y;
  }
  Music.play('tense');
  yield say('callum', 'Now: three valves, then restart the core.');
  Story.tasks = [
    { id: 'v1', spot: 'valve1', text: 'Turn coolant valve A', kind: 'valve10', done: false },
    { id: 'v2', spot: 'valve2', text: 'Turn coolant valve B', kind: 'valve10', done: false },
    { id: 'v3', spot: 'valve3', text: 'Turn coolant valve C', kind: 'valve10', done: false },
    { id: 'r', spot: 'core', text: 'Restart the reactor core', kind: 'timing', opt: { speed: 0.9 }, after: ['v1', 'v2', 'v3'], done: false }];
  Story.mode = 'tasks'; Story.obj = null; Story.target = null; Story.hud = true;
  yield freeRoam(() => Story.tasks.every(t => t.done));
  Story.mode = null;
  if (core) core.off = false; LV.sig = ''; sfx('confirm'); FX.doFlash('#69f0ae', 0.5);
  Ship.blocked.delete('54,16'); Ship.blocked.delete('54,17');
  yield say('ship', 'REACTOR ONLINE. BRIDGE OVERRIDE: ACCEPTED.');
  yield say('keyahmed', '(over the speakers) ...Clever little Cheese. My Keys are waiting for you in the corridor.');
  yield* hNest10(false);
}
function* hNest10(fromSave) {
  Story.checkpoint('nest10');
  if (fromSave) { setup10('nest'); World.player = makeActor('player', 'callum', 27, 16, 'right'); World.player.gun = true; Arms.set(['shotgun', 'freeze', 'rocket']); Arms.rockets = Math.max(Arms.rockets, 3); View3D.yaw = 0; Scene.set('ship'); FX.fadeTo(0, 0.6); }
  Story.hud = true; Story.obj = 'Fight your way to the Bridge'; Story.target = { x: at(56, 16).x, y: at(56, 16).y };
  Story.flags.nestGo = false; Story.roomTrig.corridor2 = function* () { Story.flags.nestGo = true; };
  if (World.room === 'corridor2') Story.flags.nestGo = true;
  yield freeRoam(() => Story.flags.nestGo || World.room === 'corridor2' || World.room === 'bridge');
  const ini = []; for (let i = 0; i < 12; i++) ini.push([at(34 + i * 1.6, 15 + (i % 3)).x, at(34 + i * 1.6, 15 + (i % 3)).y]);
  for (;;) {
    Music.play('danger');
    Combat.start({ armed: true, hp: 7, spawns: [[53, 15], [53, 17]], max: 4, rate: 2.4, total: 20, killAll: true, enemyHp: 3, heartChance: 0.2, initial: ini });
    yield freeRoam(() => Combat.over);
    const res = Combat.result; Combat.stop();
    if (res === 'win') break;
    yield say('none', 'The Keys overwhelm Callum...'); const c = yield ask('none', 'Try again?', ['Retry the fight', 'Back to title']); if (c !== 0) { Game.toTitle(); return; }
    World.player.x = at(29, 16).x; World.player.y = at(29, 16).y;
  }
  yield* hBoss(false);
}
function* hBoss(fromSave) {
  Story.checkpoint('boss10');
  if (fromSave) { FX.fadeTo(1, 0.01); setup10('boss'); World.player = makeActor('player', 'callum', 52, 16, 'right'); World.player.gun = true; Arms.set(['shotgun', 'freeze', 'rocket']); Arms.rockets = Math.max(Arms.rockets, 3); View3D.yaw = 0; World.snapCam(); Scene.set('ship'); yield fadeIn(0.6); }
  Story.hud = true; Story.obj = 'Stop Ahmed on the Bridge'; Story.target = { x: at(57, 16).x, y: at(57, 16).y };
  Music.play('danger');
  Story.flags.bossIn = false; Story.roomTrig.bridge = function* () { Story.flags.bossIn = true; };
  yield freeRoam(() => Story.flags.bossIn || World.room === 'bridge');
  const p = World.player; Story.obj = null; Story.target = null;
  const a = makeActor('ahmed', 'keyahmed', 58, 12, 'down'); World.npcs.ahmed = a;
  yield moveTo(p, at(57, 18).x, at(57, 18).y, 60); View3D.yaw = -Math.PI / 2;
  Ship.blocked.add('54,16'); Ship.blocked.add('54,17'); Ship.blocked.add('57,8'); Ship.blocked.add('58,8'); sfx('door');
  yield say('keyahmed', 'You came. Brave little Cheese.');
  yield* T('callum', 'You were our FRIEND, Ahmed.');
  yield say('keyahmed', "I'm not Ahmed anymore. I'm KEYS AHMED.");
  yield say('keyahmed', 'And Saturn belongs to the KEYS!');
  delete World.npcs.ahmed; Music.play('boss');
  for (;;) {
    Combat.start({ armed: true, hp: 7, boss: true, bx: a.x, by: a.y, bossHp: 150, spawns: [], max: 7, heartChance: 0.15 });
    Story.hud = false;
    yield freeRoam(() => Combat.over);
    if (Combat.result !== 'dead') break;
    yield* hBadEnding(); return;
  }
  yield* hBossWin(a);
}
function* hBossWin(a) {
  const p = World.player, bx = Combat.boss ? Combat.boss.x : a.x, by = Combat.boss ? Combat.boss.y : a.y;
  Combat.stop(); Ship.blocked.clear(); Story.flags.bossDone = true;
  const ah = makeActor('ahmed', 'ahmed', 0, 0, 'down'); ah.x = clamp(bx, at(55, 10).x, at(60, 22).x); ah.y = clamp(by, at(55, 10).y, at(60, 22).y); World.npcs.ahmed = ah;
  Music.play('sad'); yield wait(1.2);
  faceTo(p, ah); faceTo(ah, p);
  yield* T('ahmed', 'Callum... the keys... they lied to me...', 'They said I would be a king... I just wanted to see Saturn...', "I'm... sorry...");
  ah.dead = true; sfx('heart'); yield wait(1.2);
  Story.status.ahmed = 'dead'; yield board(null, 'ahmed');
  yield* T('callum', "...It's over.", 'Now I need to get out of here.');
  const c = yield ask('callum', 'What should I do?', ['Repair the ship & go to Saturn', 'Repair pod 2 & fly home']);
  if (c === 0) yield* hGoodEnding(); else yield* gAltEnding();
}
function* hGoodEnding() {
  Story.hud = false; Music.play('tense');
  let r; do { r = yield mini('wires', { title: "Repair the ship's engine" }); } while (r !== 'win');
  do { r = yield mini('timing', { title: 'Restart the main engine', speed: 0.9 }); } while (r !== 'win');
  yield say('ship', 'Engines online. Course: SATURN.');
  yield fadeOut(1);
  Music.play('victory');
  Scene.set('space', { day: 11, caption: 'DAY 11', sub: 'Arriving at Saturn', pod1: false, hole: true }); yield fadeIn(0.8); yield wait(2.4); yield fadeOut(0.6);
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
function* hBadEnding() {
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
  if (c === 0) Game.restart(hBoss, true); else Game.toTitle();
}
// valves during the finale don't trigger the day-7 fight
{
  const _do = hDoTask;
  hDoTask = function* (task) { if (task.kind === 'valve10') { const ok = yield* hValve(task.spot); if (ok) Story.taskDone(task); return; } yield* _do(task); };
  const _sp = gSpot;
  gSpot = function* (id) { if (MAP.id === 'masa1x') { const task = Story.tasks.find(t => !t.done && t.spot === id && Story.avail(t)); if (task && task.kind === 'valve10') { yield* hDoTask(task); return; } } yield* _sp(id); };
}

// ---------------- the intro (news report + launch) ----------------
function* hIntro() {
  Story.checkpoint('intro'); Story.day = 1;
  Scene.set('news', { talker: null }); Music.play('news'); yield fadeIn(1);
  yield* N('anchor', "Good evening! I'm reporting LIVE from MASA headquarters.");
  yield* N('anchor', 'Tomorrow, five brave astronauts will begin a ten-day journey to SATURN.');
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
  yield* N('callum', 'Nah. What could possibly go wrong on a ten-day trip to Saturn?');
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
  yield* hDay(1);
}
function* hContinue(cp) {
  C1.restore(cp && cp.state); C1.wrench = cp && cp.state ? !!cp.state.wrench : !!(cp && ((cp.day || 0) >= 6 || /10$/.test(cp.stage || ''))); yield fadeOut(0.5);
  const st = cp ? cp.stage : 'intro';
  const M = { crash10: hAfterCrash, anthony10: hAnthonyFight, vents10: hVents, find10: hCallumFind, gun10: hGetGun, reactor10: hReactor10, nest10: hNest10, boss10: hBoss };
  if (st === 'day') yield* hDay(cp.day || 1);
  else if (M[st]) yield* M[st](true);
  else yield* hIntro();
}
// the wrench survives saves
{ const _s = C1.snapshot; C1.snapshot = function () { return Object.assign(_s.call(this), { wrench: !!this.wrench }); }; }
TEST_PARTS[1] = [['Opening (news + launch)', { stage: 'intro' }]].concat(Array.from({ length: 10 }, (_, i) => [`Day ${i + 1}: ${SUB3[i]}`, { stage: 'day', day: i + 1 }])).concat([
  ['Day 10: after the crash', { stage: 'crash10' }], ["Anthony's last stand", { stage: 'anthony10' }], ['Callum in the vents', { stage: 'vents10' }], ['Ahmed in the pod bay', { stage: 'find10' }],
  ["Get Anthony's gun", { stage: 'gun10' }], ['Restart the reactor', { stage: 'reactor10' }], ['The corridor nest', { stage: 'nest10' }], ['BOSS: Keys Ahmed', { stage: 'boss10' }]]);

// the story starts and continues here
function* gStart() { C1.reset(); C1.wrench = false; yield fadeOut(0.5); yield* hIntro(); }
function* gContinue(cp) { yield* hContinue(cp); }
