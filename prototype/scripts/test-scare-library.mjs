// Behaviour of the scare library: the catalogue, the scheduler's pacing
// rules, every staging's three phases and clean-up in a headless hall, and
// the director's switches (toggle, blocked, suspend, zone change).
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';

import {
  HALL_FLOORS, MAX_FLASH_HZ, SCARE_CATALOG, SCARE_PHASES, ScareScheduler,
  isDeepNight, lightDipLevel, lightDipPlan, scareEntry, scaresAllowed
} from '../src/art/ScareLibrary.js';
import { prepareAnnie, STAGED_SCARE_IDS, liftInReach, stageScare } from '../src/art/ScareStagings.js';
import { NightScareDirector } from '../src/art/NightScareDirector.js';
import { realPeople } from './real-models.mjs';

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ALL_CAPS = new Set(['guard', 'torch', 'lift']);
const FLOOR = 'first_campus_4f';
// 小滿 stands there herself in three of them, and none of the three takes place without her model.
for (const id of ['corridor_lunge', 'false_turn', 'torch_face']) assert.equal(stageScare(id, buildHall().env), null, id + ' waits for her model');
await realPeople();

test('catalogue offers at least eight distinct staged scares, each with data the scheduler can read', () => {
  assert.deepEqual([...SCARE_PHASES], ['precursor', 'payoff', 'aftermath']);
  assert.ok(STAGED_SCARE_IDS.length >= 8, 'eight or more staged mechanisms besides the patrol guard');
  const ids = SCARE_CATALOG.map(entry => entry.id);
  assert.equal(new Set(ids).size, ids.length, 'ids are unique');
  for (const id of STAGED_SCARE_IDS) assert.ok(scareEntry(id), id + ' is in the catalogue');
  for (const entry of SCARE_CATALOG) {
    assert.ok(STAGED_SCARE_IDS.includes(entry.id) || entry.needs.includes('guard') , entry.id + ' has a staging or uses the guard');
    assert.match(entry.label, /[\u4e00-\u9fff]{3,}/, entry.id + ' has a Traditional Chinese label');
    assert.ok([1, 2, 3].includes(entry.tier));
    assert.ok(entry.floors.length > 0 && entry.cooldown[0] >= 20 && entry.cooldown[1] <= 100 && entry.cooldown[1] > entry.cooldown[0]);
  }
  for (const wanted of ['corridor_lunge', 'shadow_rush', 'screen_riser', 'ceiling_eyes', 'gurney_pass', 'lift_crowd', 'glass_double', 'phone_blackout', 'wheelchair_turn', 'torch_face', 'behind_guard', 'annie_behind']) {
    assert.ok(ids.includes(wanted), wanted);
  }
  // 小滿 is not dealt out: somebody has to go to her (test-glass-invitation.mjs).
  assert.ok(!ids.includes('xiaoman_glass'));
});

test('scheduler never deals the same scare twice in a row and works through the whole bag', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const scheduler = new ScareScheduler({ random: seededRandom(seed) });
    const dealt = [];
    for (let i = 0; i < 80; i++) {
      scheduler.tick(240);
      const ctx = { zoneId: FLOOR, time: '02:00', evidence: 9, caps: ALL_CAPS };
      const entry = scheduler.draw(ctx);
      if (!entry) continue;
      const cooldown = scheduler.commit(entry, ctx);
      assert.ok(cooldown >= entry.cooldown[0] * 0.82 - 1e-9 && cooldown <= entry.cooldown[1] + 1e-9, 'cooldown stays inside the entry range');
      dealt.push(entry.id);
    }
    assert.ok(dealt.length >= 60, 'seed ' + seed + ' keeps dealing: ' + dealt.length);
    for (let i = 1; i < dealt.length; i++) assert.notEqual(dealt[i], dealt[i - 1], 'seed ' + seed + ' repeated ' + dealt[i]);
    assert.equal(new Set(dealt).size, SCARE_CATALOG.length, 'seed ' + seed + ' reaches every scare');
    // Shuffle bag: no scare comes round again before most of the others have had a turn.
    const first = SCARE_CATALOG.length;
    assert.ok(new Set(dealt.slice(0, first)).size >= first - 3, 'seed ' + seed + ' spreads the first bag: ' + dealt.slice(0, first).join(','));
  }
});

test('a staging that finds no room costs nothing and the next draw skips it', () => {
  const scheduler = new ScareScheduler({ random: seededRandom(7) });
  const ctx = { zoneId: FLOOR, time: '02:00', evidence: 9, caps: ALL_CAPS, exclude: new Set() };
  const first = scheduler.draw(ctx);
  assert.equal(scheduler.count, 0, 'draw alone does not spend the scare');
  assert.equal(scheduler.draw(ctx).id, first.id, 'an uncommitted scare stays at the front of the bag');
  ctx.exclude.add(first.id);
  const second = scheduler.draw(ctx);
  assert.ok(second && second.id !== first.id);
});

test('scheduler picks by floor, story progress, torch, lift, and how the shift has gone so far', () => {
  const fresh = () => new ScareScheduler({ random: seededRandom(3) });
  const ids = (scheduler, ctx) => scheduler.eligible(ctx).map(entry => entry.id);

  // Floors: the ward screen only on ward floors, no lift crowd on a floor without lifts.
  const veteran = fresh(); veteran.count = 5;
  assert.ok(ids(veteran, { zoneId: 'first_campus_4f', time: '02:00', evidence: 9, caps: ALL_CAPS }).includes('screen_riser'));
  assert.ok(!ids(veteran, { zoneId: 'first_campus_3f', time: '02:00', evidence: 9, caps: ALL_CAPS }).includes('screen_riser'));
  assert.ok(!ids(veteran, { zoneId: 'b2_archive', time: '02:00', evidence: 9, caps: ALL_CAPS }).includes('lift_crowd'));

  // Player state: the near face needs the torch on, the crowd needs the lift doors in view.
  assert.ok(ids(veteran, { zoneId: FLOOR, time: '02:00', evidence: 9, caps: ALL_CAPS }).includes('torch_face'));
  assert.ok(!ids(veteran, { zoneId: FLOOR, time: '02:00', evidence: 9, caps: new Set(['guard', 'lift']) }).includes('torch_face'));
  assert.ok(!ids(veteran, { zoneId: FLOOR, time: '02:00', evidence: 9, caps: new Set(['guard', 'torch']) }).includes('lift_crowd'));

  // Chapter: the handset speaks only once the player holds enough evidence.
  assert.ok(!ids(veteran, { zoneId: FLOOR, time: '02:00', evidence: 1, caps: ALL_CAPS }).includes('phone_blackout'));
  assert.ok(ids(veteran, { zoneId: FLOOR, time: '02:00', evidence: 2, caps: ALL_CAPS }).includes('phone_blackout'));

  // Intensity curve: a shift opens with a wrong detail, never a lunge.
  const opening = fresh();
  for (const entry of opening.eligible({ zoneId: FLOOR, time: '02:00', evidence: 9, caps: ALL_CAPS })) assert.ok(entry.tier <= 2, entry.id);
  // Early evening stays at tier two until the shift has seen two scares.
  const evening = fresh(); evening.count = 1;
  assert.equal(evening.tierCap({ time: '19:00' }), 2);
  assert.equal(isDeepNight('19:00'), false);
  assert.equal(isDeepNight('23:10'), true);
  // A peak is followed by a valley, and tension drains in quiet time.
  const peak = fresh(); peak.count = 4;
  peak.commit(scareEntry('corridor_lunge'), { time: '02:00' });
  assert.equal(peak.tierCap({ time: '02:00' }), 2, 'nothing lunges straight after a lunge');
  peak.lastTier = 1; peak.tension = 0.9;
  assert.equal(peak.tierCap({ time: '02:00' }), 1, 'a wound-up player only meets wrong details');
  peak.tick(360);
  assert.equal(peak.tension, 0);
  assert.equal(peak.tierCap({ time: '02:00' }), 3);

  // Just after a story beat: nothing comes at the player and the lights stay on.
  const calm = ids(veteran, { zoneId: FLOOR, time: '02:00', evidence: 9, caps: ALL_CAPS, afterBeat: true });
  assert.ok(calm.length >= 5, 'quiet scares remain available after a beat');
  for (const id of calm) {
    assert.ok(scareEntry(id).tier <= 2, id + ' is too strong right after a beat');
    assert.ok(!scareEntry(id).flash, id + ' would black out the beat the player just read');
  }
});

test('staged light failures stay under three flashes a second, and reduced motion gets one slow dim', () => {
  assert.ok(MAX_FLASH_HZ <= 3);
  for (const count of [1, 2, 3, 5]) {
    for (const gap of [0.1, 0.3, 0.62]) {
      const plan = lightDipPlan(count, { gap, hold: 0.24 });
      assert.equal(plan.length, count);
      for (let i = 1; i < plan.length; i++) {
        assert.ok(plan[i][0] - plan[i - 1][0] > 1 / 3, 'dips start more than a third of a second apart');
        assert.ok(plan[i][0] >= plan[i - 1][1], 'dips do not overlap');
      }
      // Sample the level and count darkenings inside every one-second window.
      const starts = [];
      let wasDark = false;
      for (let t = 0; t < plan.at(-1)[1] + 1; t += 1 / 120) {
        const dark = lightDipLevel(plan, t, { dark: 0.1 }) < 0.5;
        if (dark && !wasDark) starts.push(t);
        wasDark = dark;
      }
      assert.equal(starts.length, count);
      for (const start of starts) assert.ok(starts.filter(t => t >= start && t < start + 1).length <= 3, 'at most three flashes in any second');
      for (let i = 2; i < starts.length; i++) assert.ok(starts[i] - starts[i - 2] > 2 / 3, 'never three flashes inside two thirds of a second');
    }
  }
  const slow = lightDipPlan(3, { gap: 0.66, hold: 0.26, reduced: true });
  assert.equal(slow.length, 1, 'reduced motion collapses the pattern to one dip');
  let reversals = 0, previous = 1, falling = false, lowest = 1;
  for (let t = 0; t < slow[0][1] + 0.5; t += 1 / 120) {
    const level = lightDipLevel(slow, t, { dark: 0.1, reduced: true });
    lowest = Math.min(lowest, level);
    if (level < previous - 1e-9 && !falling) { falling = true; reversals++; }
    if (level > previous + 1e-9 && falling) { falling = false; reversals++; }
    previous = level;
  }
  assert.ok(reversals <= 2, 'one fall and one rise');
  assert.ok(lowest >= 0.55, 'reduced motion never drops to black');
});

test('the scare switch reads the settings checkbox and defaults to off without one', () => {
  assert.equal(scaresAllowed({ getElementById: () => ({ checked: true }) }), true);
  assert.equal(scaresAllowed({ getElementById: () => ({ checked: false }) }), false);
  assert.equal(scaresAllowed({ getElementById: () => null }), false);
  assert.equal(scaresAllowed(null), false);
});

// A straight ward hall: 4 m wide, running from z=+4 to z=-26, with plain
// walls, a ceiling, and a lift core whose doors face the player.
function buildHall({ reduced = false, torchOn = true, seed = 11 } = {}) {
  const zoneGroup = new THREE.Group();
  const colliders = [];
  const wallMaterial = new THREE.MeshLambertMaterial({ color: 0x8a9388 });
  const addWall = (name, min, max) => {
    const box = new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(...max));
    colliders.push(box);
    const size = box.getSize(new THREE.Vector3());
    const wall = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), wallMaterial);
    wall.name = name;
    box.getCenter(wall.position);
    zoneGroup.add(wall);
  };
  addWall('HallSideEast', [2, 0, -26], [2.3, 3, 4]);
  addWall('HallSideWest', [-2.3, 0, -26], [-2, 3, 4]);
  addWall('HallEndNorth', [-2.3, 0, -26.3], [2.3, 3, -26]);
  addWall('HallEndSouth', [-2.3, 0, 4], [2.3, 3, 4.3]);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1, 30.6), wallMaterial);
  ceiling.name = 'HallCeiling';
  ceiling.position.set(0, 3.05, -11);
  zoneGroup.add(ceiling);
  const core = new THREE.Group();
  core.name = 'VerticalCore';
  core.position.set(0, 0, -5.6);
  core.rotation.y = Math.PI;
  zoneGroup.add(core);
  zoneGroup.updateMatrixWorld(true);

  const camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.1, 100);
  const controller = {
    position: new THREE.Vector3(0, 1.7, 0), eyeHeight: 1.7, yaw: 0, colliders, enabled: true, jolts: 0,
    checkCollision(x, z) { return colliders.some(box => x > box.min.x - 0.28 && x < box.max.x + 0.28 && z > box.min.z - 0.28 && z < box.max.z + 0.28); },
    supportedHeight: () => 0,
    triggerCameraJolt() { controller.jolts += 1; }
  };
  const lookAt = (x, z) => {
    camera.position.copy(controller.position);
    camera.lookAt(x, 1.7, z);
    camera.updateMatrixWorld(true);
  };
  lookAt(0, -10);
  const log = { lamps: [], shocks: [], cues: [], subtitles: [] };
  const audio = new Proxy({}, { get: (_, name) => (...args) => { log.cues.push(String(name) + (typeof args[0] === 'string' ? ':' + args[0] : '')); return true; } });
  const zone = { zoneGroup, colliders, interactables: [], verticalCore: { root: core } };
  const env = {
    zone, zoneId: FLOOR, camera, controller, audio, random: seededRandom(seed), reduced, torchOn, evidence: 9,
    lamp: level => log.lamps.push(level),
    shock: (kind, intensity) => log.shocks.push([kind, intensity]),
    subtitle: (speaker, text) => log.subtitles.push([speaker, text])
  };
  return { env, zone, zoneGroup, camera, controller, lookAt, log };
}

function scareNodes(zoneGroup) {
  const found = [];
  zoneGroup.traverse(object => { if (object.userData?.scare || /^Scare_/.test(object.name)) found.push(object); });
  return found;
}

function focusOf(staging) {
  const actor = staging.figure?.root || staging.gurney?.root || staging.chair?.root || staging.annie || staging.stool;
  if (actor) return actor.getWorldPosition(new THREE.Vector3());
  return staging.anchor ? staging.anchor.clone() : staging.root.getWorldPosition(new THREE.Vector3());
}

// Plays one staging the way a player would meet it: notice it, step closer,
// watch the payoff, then turn and walk away.
function playThrough(id, hall, { seconds = 70 } = {}) {
  const { env, controller, lookAt, log } = hall;
  const staging = stageScare(id, env);
  if (!staging) return { staging: null };
  const resources = { geometries: new Set(), materials: new Set(), disposed: 0 };
  const track = () => staging.root.traverse(object => {
    if (object.geometry) resources.geometries.add(object.geometry);
    for (const material of [].concat(object.material || [])) resources.materials.add(material);
  });
  track();
  for (const item of [...resources.geometries, ...resources.materials]) item.addEventListener('dispose', () => { resources.disposed += 1; });
  assert.equal(staging.root.userData.scare, id);
  assert.equal(staging.phase, 'precursor', id + ' opens on its precursor');

  const dt = 1 / 30;
  const phases = ['precursor'];
  let closest = Infinity, lowestActor = Infinity, alive = true, turnedAway = 0, t = 0, held = 0;
  const behindYaw = { x: 0, z: 10 };
  for (; t < seconds && alive; t += dt) {
    const focus = focusOf(staging);
    if (staging.phase === 'aftermath' && staging.pt > 4.5) {
      // Done watching: turn round and walk off.
      turnedAway += dt;
      lookAt(controller.position.x, controller.position.z + 10);
      if (controller.position.z < 3.2) controller.position.z = Math.min(3.2, controller.position.z + 1.6 * dt);
    } else if (id === 'false_turn' && !staging.planted) {
      // The footsteps stopped behind: look there first.
      if (t > 1) lookAt(behindYaw.x, behindYaw.z);
    } else if (id === 'glass_double' && t > 1) {
      // Walk up and stand square in front of the case.
      const front = staging.anchor.clone().addScaledVector(staging.wall.normal, 1.3);
      controller.position.x += (front.x - controller.position.x) * Math.min(1, 2 * dt);
      controller.position.z += (front.z - controller.position.z) * Math.min(1, 2 * dt);
      lookAt(staging.anchor.x, staging.anchor.z);
    } else if (t > 0.6) {
      const gap = Math.hypot(focus.x - controller.position.x, focus.z - controller.position.z);
      // Step toward it, but stop well short as a wary player would.
      if (gap > 3.4 && id !== 'corridor_lunge' && id !== 'gurney_pass' && id !== 'lift_crowd') {
        controller.position.x += (focus.x - controller.position.x) / gap * 1.6 * dt;
        controller.position.z += (focus.z - controller.position.z) / gap * 1.6 * dt;
      }
      lookAt(focus.x, focus.z);
    }
    alive = staging.update(dt);
    if (phases.at(-1) !== staging.phase) phases.push(staging.phase);
    track();
    // Anything solid the staging shows must stand on the floor and keep its distance.
    for (const actor of [staging.figure?.root, staging.gurney?.root, staging.chair?.root, staging.annie, staging.stool]) {
      // Handed over to the floor it is furniture itself.
      if (!actor || !actor.visible || hall.zone.leftStanding?.some(t => t.object === actor)) continue;
      const p = actor.getWorldPosition(new THREE.Vector3());
      if (staging.figure?.way === 'held' && actor === staging.figure.root) {
        // In the player's arms: at the height of the eyes, before them, and for no longer than a breath.
        held += dt; const eye = env.camera.position, f = env.camera.getWorldDirection(new THREE.Vector3());
        assert.ok(Math.abs(p.y + staging.figure.eyeHeight - eye.y) < .08, 'her eyes are level with yours'); assert.ok(Math.hypot(p.x - eye.x, p.z - eye.z) < .55 && (p.x - eye.x) * f.x + (p.z - eye.z) * f.z > .3, 'before your face');
        assert.ok(held < 1.6, 'she is held for ' + held.toFixed(2) + ' s'); continue;
      }
      lowestActor = Math.min(lowestActor, p.y);
      assert.ok(Math.abs(p.y) < 1e-6, id + ' actor stands on the floor, y=' + p.y);
      assert.ok(!controller.checkCollision(p.x, p.z), id + ' actor is not inside a wall at ' + p.x.toFixed(2) + ',' + p.z.toFixed(2));
      closest = Math.min(closest, Math.hypot(p.x - controller.position.x, p.z - controller.position.z));
    }
  }
  const endedAfter = t;
  staging.dispose();
  staging.dispose();
  return { staging, phases, closest, lowestActor, endedAfter, turnedAway, resources, log, held };
}

test('Annie stands behind the player without a sound, is only found by looking round, and never moves while she is seen', async () => {
  await prepareAnnie();
  const hall = buildHall({ seed: 11 }), { env, controller, lookAt, log } = hall, staging = stageScare('annie_behind', env);
  assert.ok(staging); const p = staging.annie.position, away = () => Math.hypot(p.x - controller.position.x, p.z - controller.position.z);
  const ahead = () => { const f = env.camera.getWorldDirection(new THREE.Vector3()); return ((p.x - controller.position.x) * f.x + (p.z - controller.position.z) * f.z) / away(); };
  assert.ok(ahead() < -.7 && away() > 1.9 && away() < 3.4, 'behind, at ' + away().toFixed(2));
  assert.ok(Math.cos(staging.annie.rotation.y - Math.atan2(controller.position.x - p.x, controller.position.z - p.z)) > .99, 'she looks at the player');
  for (let i = 0; i < 90; i++) assert.ok(staging.update(1 / 30));
  assert.equal(log.cues.length, 0, 'nothing is heard'); assert.equal(staging.phase, 'precursor');
  const pose = () => { const out = []; staging.annie.updateMatrixWorld(true); staging.annie.traverse(o => out.push(...o.matrixWorld.elements)); return out.map(v => v.toFixed(5)).join(); };
  const still = pose(); lookAt(p.x, p.z);
  for (let i = 0; i < 20; i++) { staging.update(1 / 30); assert.equal(pose(), still, 'she moved'); }
  assert.equal(staging.phase, 'payoff'); assert.ok(log.cues.length > 0);
  let lights = 0; staging.root.traverse(o => { if (o.isLight) lights++; }); assert.equal(lights, 0, 'she brings no lamp of her own');
  staging.dispose();
});

test('every staging runs precursor, payoff and aftermath in a hall, keeps its distance, and cleans up completely', () => {
  const played = [];
  for (const id of STAGED_SCARE_IDS) {
    const hall = buildHall({ seed: 5 + played.length });
    const before = hall.zoneGroup.children.length;
    const collidersBefore = hall.zone.colliders.length;
    const run = playThrough(id, hall);
    assert.ok(run.staging, id + ' finds room in a plain hall with a lift');
    played.push(id);
    assert.deepEqual(run.phases, ['precursor', 'payoff', 'aftermath'], id + ' phases: ' + run.phases.join('>'));
    assert.ok(run.endedAfter < 69, id + ' ends by itself once the player has moved on (' + run.endedAfter.toFixed(1) + 's)');
    assert.ok(run.closest > 0.8, id + ' never puts a body on top of the player (closest ' + run.closest.toFixed(2) + ' m)');
    assert.equal(hall.log.lamps.at(-1), 1, id + ' hands the lights back at full level');
    assert.ok(hall.log.cues.length > 0, id + ' is heard as well as seen');
    assert.equal(scareNodes(hall.zoneGroup).length, 0, id + ' leaves no node of its own in the zone');
    const thing = { gurney_pass: 'gurney', wheelchair_turn: 'chair', screen_riser: 'screen', annie_behind: 'annie', torch_face: 'stool' }[id];
    if (thing) {
      // A thing does not vanish. It stands where it stopped, as solid as the rest of the furniture.
      const [left, ...more] = hall.zone.leftStanding; assert.equal(left.kind, thing); assert.equal(more.length, 0);
      assert.ok(left.object.visible && left.object.parent.name === 'LeftStanding');
      assert.equal(hall.zone.colliders.length, collidersBefore + 1); assert.ok(hall.zone.colliders.includes(left.box));
      const p = left.object.getWorldPosition(new THREE.Vector3()); assert.ok(left.box.containsPoint(new THREE.Vector3(p.x, .5, p.z)));
      assert.ok(!left.box.clone().expandByScalar(.3).containsPoint(new THREE.Vector3(hall.controller.position.x, .5, hall.controller.position.z)), 'the player is not caught in it');
      let gone = 0; left.object.traverse(o => { if (o.geometry) o.geometry.addEventListener('dispose', () => gone++); });
      // There is still a way along the hall on foot.
      const open = z => { for (let x = -3; x <= 3; x += .1) if (!hall.controller.checkCollision(x, z)) return true; return false; };
      for (let z = left.box.min.z - .5; z <= left.box.max.z + .5; z += .1) assert.ok(open(z), id + ' closes the hall at ' + z.toFixed(1));
      assert.equal(gone, 0); continue;
    }
    // Nothing left behind: scene graph, colliders, GPU resources, lamp level.
    assert.equal(scareNodes(hall.zoneGroup).length, 0, id + ' leaves no node in the zone');
    // 小滿 leaves the prints of wet feet, and nothing else: one mesh, flat on the floor, that nobody walks into or picks up.
    const wet = hall.zoneGroup.children.filter(o => o.name === 'WetPrints'), child = !!run.staging.figure;
    assert.equal(wet.length, child ? 1 : 0, id + ' prints'); if (child) { const b = new THREE.Box3().setFromObject(wet[0]); assert.ok(b.min.y > 0 && b.max.y < .012 && wet[0].geometry.drawRange.count >= 12); assert.equal(hall.zone.wetPrints, wet[0]); }
    assert.equal(hall.zoneGroup.children.length, before + wet.length, id + ' restores the zone group');
    assert.equal(hall.zone.colliders.length, collidersBefore, id + ' adds no collider');
    assert.equal(hall.zone.interactables.length, 0, id + ' adds nothing to the E ray');
    // Her shape is read once and shared by every one of her: it stays for the next time.
    const total = [...run.resources.geometries].filter(g => !g.userData.sharedAsset).length + run.resources.materials.size;
    assert.ok(total > 0); if (child) assert.ok(run.resources.geometries.size > 9 && [...run.resources.geometries].every(g => g.userData.sharedAsset));
    assert.equal(run.resources.disposed, total, id + ' disposes every geometry and material exactly once');
    assert.equal(hall.log.lamps.at(-1), 1, id + ' hands the lights back at full level');
    assert.ok(hall.log.cues.length > 0, id + ' is heard as well as seen');
  }
  assert.ok(played.length >= 8);
});

test('小滿 comes to the glass, asks once, and leaves nothing behind; without her picture she stays away', async () => {
  const kept = globalThis.document;
  const element = () => { const list = new Set(); return { list, hidden: false, isConnected: true, complete: false, naturalWidth: 0, children: [], append(...c) { this.children.push(...c); }, prepend(...c) { this.children.unshift(...c); }, setAttribute() {}, set className(v) { list.clear(); for (const w of String(v).split(' ')) if (w) list.add(w); }, get className() { return [...list].join(' '); }, classList: { add: v => list.add(v), contains: v => list.has(v) } }; };
  const made = [], body = element();
  globalThis.document = { body, createElement: tag => { const e = element(); e.tag = tag; made.push(e); return e; }, getElementById: () => null };
  try {
    const { prepareVisitor } = await import('../src/art/GlassVisitor.js');
    const hall = buildHall({ seed: 3 });
    assert.equal(stageScare('xiaoman_glass', hall.env), null, 'no empty frame while the picture is on its way');
    const picture = made.find(e => e.tag === 'img'), panel = body.children[0];
    assert.match(picture.src, /assets\/characters\/xiaoman\.webp$/); assert.equal(panel.hidden, true);
    picture.complete = true; picture.naturalWidth = 1280; assert.equal(prepareVisitor(), true);
    const text = node => (node.textContent || '') + node.children.map(text).join('');
    const { VISIT } = await import('../src/art/GlassVisitor.js'), [face] = panel.children;
    assert.equal(panel.children.length, 1); assert.equal(text(face), '小滿「大哥哥，陪我玩嗎？這次換你猜。我爸爸叫什麼名字。」');
    for (const reduced of [false, true]) for (const gentle of [false, true]) {
      Object.assign(hall.env, { reduced, gentle }); const before = { shocks: hall.log.shocks.length, jolts: hall.controller.jolts }, run = stageScare('xiaoman_glass', hall.env), phases = [run.phase]; let seen = 0, t = 0;
      for (; run.update(1 / 30); t += 1 / 30) { if (phases.at(-1) !== run.phase) phases.push(run.phase); if (!panel.hidden && panel.className.includes('at-glass')) seen += 1 / 30; assert(t < 9); }
      assert.equal(panel.className.includes('gentle'), gentle); run.dispose(); assert.deepEqual(phases, ['precursor', 'payoff', 'aftermath']); assert.equal(panel.hidden, true);
      // Long enough for the question to be read; whoever fetched her from the hall is asked without a start.
      assert(seen >= VISIT.stay - .1 && seen < VISIT.stay + VISIT.fade + .2, seen);
      assert.equal(hall.log.shocks.length - before.shocks, gentle ? 0 : 1); assert.equal(hall.controller.jolts - before.jolts, gentle ? 0 : 1);
      assert.equal(hall.log.lamps.at(-1), 1); assert.equal(scareNodes(hall.zoneGroup).length, 0);
    }
    assert(VISIT.taps + VISIT.stay + VISIT.fade < 6);
    assert.equal(body.children.length, 1, 'one panel, used again');
  } finally { globalThis.document = kept; }
});

test('the guard behind the player keeps a clock of his own that nobody can learn', () => {
  const gaps = [];
  for (let seed = 1; seed <= 40; seed++) {
    const hall = buildHall({ seed }), director = new NightScareDirector({ controller: hall.controller, soundManager: hall.env.audio, uiManager: { showSubtitle() {} }, isEnabled: () => true, blocked: () => false, state: () => ({ torch: true, evidence: 4 }), random: seededRandom(seed) });
    gaps.push(director.guardIn);
    if (seed > 6) continue;
    let came = false; director.triggerBehindGuard = () => { came = true; return true; };
    director.update(0.016, hall.zone, FLOOR, hall.camera, '02:00'); director.cooldown = 1e6; director.sinceBeat = 100; director.guardIn = 0.05;
    for (let i = 0; i < 4 && !came; i++) director.update(0.1, hall.zone, FLOOR, hall.camera, '02:00');
    assert(came, 'he comes without waiting for the bag');
  }
  gaps.sort((a, b) => a - b);
  assert(gaps[0] >= 55 && gaps.at(-1) <= 245 && gaps.at(-1) - gaps[0] > 90, gaps[0] + ' to ' + gaps.at(-1));
});

test('light-failing stagings flash slower than three times a second, and not at all under reduced motion', () => {
  const dips = (lamps, dt) => {
    const starts = [];
    let wasDark = false;
    lamps.forEach((level, i) => { const dark = level < 0.5; if (dark && !wasDark) starts.push(i * dt); wasDark = dark; });
    return starts;
  };
  for (const id of ['corridor_lunge', 'shadow_rush', 'phone_blackout', 'false_turn', 'torch_face']) {
    for (const reduced of [false, true]) {
      const hall = buildHall({ reduced, seed: 21 });
      const run = playThrough(id, hall);
      assert.ok(run.staging, id);
      const lamps = hall.log.lamps;
      // The staging reports the lamp once per step while it is dimming.
      const starts = dips(lamps, 1 / 30);
      for (let i = 2; i < starts.length; i++) assert.ok(starts[i] - starts[i - 2] > 2 / 3, id + ' flashes three times within two thirds of a second');
      if (reduced) {
        assert.equal(starts.length, 0, id + ' never drops below half brightness under reduced motion');
        for (const [, intensity] of hall.log.shocks) assert.ok(intensity <= 0.6, id + ' softens its shock under reduced motion');
      } else if (id === 'corridor_lunge') {
        assert.ok(starts.length >= 3, 'the hall figure closes in over several dips');
      }
    }
  }
});

test('props never pop into plain view: they arrive inside one dip of the lights', () => {
  for (const id of ['wheelchair_turn', 'shadow_rush', 'glass_double', 'screen_riser', 'corridor_lunge', 'phone_blackout', 'torch_face']) {
    for (const reduced of [false, true]) {
      const hall = buildHall({ reduced, seed: 31 });
      const staging = stageScare(id, hall.env);
      assert.ok(staging, id);
      assert.equal(staging.root.visible, false, id + ' is hidden until the lights dip');
      let shownAt = null, lowest = 1, lampWhenShown = 1;
      for (let t = 0; t < 1.2; t += 1 / 60) {
        staging.update(1 / 60);
        const lamp = hall.log.lamps.at(-1) ?? 1;
        lowest = Math.min(lowest, lamp);
        if (shownAt == null && staging.root.visible) { shownAt = t; lampWhenShown = lamp; }
      }
      assert.ok(shownAt != null && shownAt < 0.5, id + ' is in place within half a second');
      if (reduced) {
        assert.ok(lowest >= 0.55, id + ' only dims gently under reduced motion');
      } else {
        assert.ok(lampWhenShown < 0.35, id + ' appears while the hall is dark (' + lampWhenShown.toFixed(2) + ')');
      }
      assert.equal(hall.log.lamps.at(-1), 1, id + ' gives the light back after arriving');
      assert.equal(staging.phase, 'precursor');
      staging.dispose();
    }
  }
});

test('no door comes out of a wall any more; the shadow stands far off, is seen, and is in front of the face in less than a second', () => {
  assert.equal(stageScare('door_face', buildHall().env), null);assert(!SCARE_CATALOG.some(entry => entry.id === 'door_face'));
  // Her face looks out of it; for whoever has called her father for her it is nobody's, as it was painted.
  for (const gentle of [false, true]) {
  const hall = buildHall({ seed: 12 }); hall.env.gentle = gentle;
  const staging = stageScare('shadow_rush', hall.env), eye = hall.controller.position, d = p => Math.hypot(p.x - eye.x, p.z - eye.z); assert.equal(!!staging.head, !gentle);
  assert.ok(staging);const first = d(staging.at);assert.ok(first > 4.7, 'it starts at ' + first.toFixed(1) + ' m');
  let t = 0, went = null, struck = null, last = first, shown = 0;
  while (staging.update(1 / 60) && t < 20) {
    t += 1 / 60;const now = d(staging.at);
    if (staging.phase === 'precursor') assert.equal(now, first, 'it stands still until it runs');
    if (staging.phase === 'payoff') went ??= t;
    assert.ok(now <= last + 1e-6, 'it only ever comes nearer');last = now;
    if (staging.struck) struck ??= t;
    if (staging.face.visible) { shown += 1 / 60; const f = staging.face.position; assert.ok(Math.hypot(f.x - eye.x, f.y - hall.camera.position.y, f.z - eye.z) < 1.15, 'in front of the eyes'); }
  }
  assert.ok(went > .5, 'there is a moment to see it');assert.ok(struck - went < .7, 'the rush takes ' + (struck - went).toFixed(2) + ' s');assert.ok(last < 1.2 && shown > .4 && shown < (gentle ? .9 : 1), shown.toFixed(2) + ' s');
  assert.ok(hall.log.shocks.some(([, k]) => k >= .95));
  }
  // Turned round while it looks at you: it is there too, because it is held before the eyes and not left in the hall.
  const again = buildHall({ seed: 12 }), two = stageScare('shadow_rush', again.env);for (let i = 0; i < 1200 && !two.struck; i++) two.update(1 / 60);
  again.lookAt(0, 10);two.update(1 / 60);const f = two.face.position, look = again.camera.getWorldDirection(new THREE.Vector3());assert.ok((f.x - again.camera.position.x) * look.x + (f.z - again.camera.position.z) * look.z > .8);two.dispose();
});

test('the near face needs the torch and the lift crowd needs the player in front of the doors', () => {
  const dark = buildHall({ torchOn: false });
  assert.equal(stageScare('torch_face', dark.env), null);
  assert.equal(scareNodes(dark.zoneGroup).length, 0);

  const hall = buildHall();
  assert.equal(liftInReach(hall.env), true);
  hall.lookAt(0, 10);
  assert.equal(liftInReach(hall.env), false, 'not while the player faces away from the lift');
  assert.equal(stageScare('lift_crowd', hall.env), null);
  hall.controller.position.set(0, 1.7, -12);
  hall.lookAt(0, -9);
  assert.equal(liftInReach(hall.env), false, 'not from inside the shaft side of the doors');
  assert.equal(stageScare('no_such_scare', hall.env), null);
});

test('wall-mounted scares refuse glass, signed or railed walls', () => {
  const stageOnWall = decorate => {
    const hall = buildHall({ seed: 2 });
    decorate?.(hall);
    hall.zoneGroup.updateMatrixWorld(true);
    const staging = stageScare('glass_double', hall.env);
    staging?.dispose();
    return !!staging;
  };
  assert.equal(stageOnWall(), true, 'a plain wall takes the glass case');
  assert.equal(stageOnWall(hall => {
    for (const wall of hall.zoneGroup.children) if (/HallSide/.test(wall.name)) wall.material = new THREE.MeshLambertMaterial({ color: 0x99aabb, transparent: true, opacity: 0.4 });
  }), false, 'never on a window');
  assert.equal(stageOnWall(hall => {
    for (const x of [1.96, -1.96]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 30), new THREE.MeshLambertMaterial({ color: 0x6b5a3a }));
      rail.name = 'Handrail'; rail.position.set(x, 0.9, -11);
      hall.zoneGroup.add(rail);
    }
  }), false, 'never behind a handrail');
  assert.equal(stageOnWall(hall => {
    for (const x of [1.99, -1.99]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.2, 30), new THREE.MeshLambertMaterial({ color: 0x335544 }));
      board.name = 'NoticeBoard'; board.position.set(x, 1.5, -11);
      hall.zoneGroup.add(board);
    }
  }), false, 'never over a notice board');
});

test('director: switch, blocked moments, suspension and zone changes all end a scare and leave the hall clean', () => {
  const hall = buildHall({ seed: 9 });
  let enabled = true, blocked = false, torch = true;
  const subtitles = [];
  const director = new NightScareDirector({
    controller: hall.controller,
    soundManager: hall.env.audio,
    uiManager: { showSubtitle: (...args) => subtitles.push(args) },
    isEnabled: () => enabled,
    blocked: () => blocked,
    state: () => ({ torch, evidence: 4 }),
    random: seededRandom(4)
  });
  const { zone, camera } = hall;
  const start = id => director.playScare(id, zone, FLOOR, camera);
  const settle = () => { assert.equal(director.busy, false); assert.equal(director.lampLevel, 1); assert.equal(scareNodes(hall.zoneGroup).length, 0); };

  // The first update on a floor arms the director; nothing fires on arrival.
  director.update(0.016, zone, FLOOR, camera, '02:00');
  assert.ok(director.cooldown >= 8 && director.cooldown <= 34, 'the first scare is not far off');
  settle();

  // Switch off: nothing starts, and a running scare ends on the next frame.
  assert.equal(start('wheelchair_turn'), true);
  assert.equal(director.activeScare, 'wheelchair_turn');
  assert.equal(director.stagedPhase, 'precursor');
  enabled = false;
  director.update(0.016, zone, FLOOR, camera, '02:00');
  settle();
  assert.equal(start('wheelchair_turn'), false);
  director.cooldown = 0;
  director.update(0.016, zone, FLOOR, camera, '02:00');
  settle();
  enabled = true;

  // Reading, dialogue and menus: the frame loop reports blocked.
  assert.equal(start('corridor_lunge'), true);
  for (let i = 0; i < 140; i++) director.update(1 / 30, zone, FLOOR, camera, '02:00');
  assert.ok(director.lampLevel < 1 || director.stagedPhase !== 'precursor', 'the lunge is under way');
  blocked = true;
  director.update(0.016, zone, FLOOR, camera, '02:00');
  settle();
  director.cooldown = 0;
  for (let i = 0; i < 30; i++) director.update(0.1, zone, FLOOR, camera, '02:00');
  settle();
  assert.equal(director.scheduler.count, 0, 'nothing is dealt while the player reads');
  blocked = false;

  // Mutual exclusion with a chase: suspend by name, resume by the same name.
  assert.equal(start('ceiling_eyes'), true);
  director.suspend('knife-chase');
  settle();
  director.cooldown = 0;
  for (let i = 0; i < 30; i++) director.update(0.1, zone, FLOOR, camera, '02:00');
  settle();
  assert.equal(director.triggerRandomScare(zone, FLOOR, camera, '02:00'), false);
  director.suspend('cutscene');
  assert.equal(director.resume('knife-chase'), true);
  assert.equal(director.suspended, true, 'every holder must let go');
  assert.equal(director.resume('cutscene'), true);
  assert.equal(director.suspended, false);
  assert.ok(director.cooldown >= 24 && director.guardIn >= 24, 'the hall gets a breather after a chase');

  // Zone change: the old floor's staging is aborted and disposed.
  assert.equal(start('gurney_pass'), true);
  const other = buildHall({ seed: 10 });
  director.update(0.016, other.zone, 'first_campus_3f', other.camera, '02:00');
  settle();
  assert.equal(scareNodes(other.zoneGroup).length, 0);
  director.update(0.016, zone, FLOOR, camera, '02:00');

  // Left alone, the scheduler deals from the library and never repeats itself.
  const dealt = [];
  for (let round = 0; round < 12; round++) {
    director.clearActive();
    director.cooldown = 0;
    director.scheduler.tick(200);
    director.update(0.016, zone, FLOOR, camera, '02:00');
    if (director.busy) {
      dealt.push(director.lastKind);
      assert.ok(director.cooldown >= 20 * 0.82, 'each scare buys a quiet stretch');
    }
  }
  assert.ok(dealt.length >= 8, 'dealt: ' + dealt.join(','));
  for (let i = 1; i < dealt.length; i++) assert.notEqual(dealt[i], dealt[i - 1]);
  assert.ok(new Set(dealt).size >= 5, 'variety: ' + dealt.join(','));

  // A story beat buys a calm half minute: only quiet scares, no blackout.
  director.clearActive();
  director.armAfterBeat();
  assert.equal(director.justFinishedBeat, true);
  assert.ok(director.cooldown >= 14 && director.guardIn >= 20);
  director.scheduler.tension = 0; director.scheduler.lastTier = 0;
  for (let round = 0; round < 6; round++) {
    director.clearActive();
    director.scheduler.tick(200);
    director.sinceBeat = 5;
    if (!director.triggerRandomScare(zone, FLOOR, camera, '02:00')) continue;
    const entry = scareEntry(director.lastKind);
    assert.ok(entry.tier <= 2 && !entry.flash, director.lastKind + ' is too loud right after a beat');
  }
  director.clearActive();
  director.sinceBeat = 31;
  assert.equal(director.justFinishedBeat, false);
  settle();
});

test('every floor with a hall is dealt to: the bag, and the guard behind the player on his own clock', () => {
  assert.ok(HALL_FLOORS.length >= 12 && ['first_campus_5f', 'first_campus_7f'].every(id => HALL_FLOORS.includes(id)));
  for (const zoneId of HALL_FLOORS) {
    const hall = buildHall({ seed: 9 }), director = new NightScareDirector({ controller: hall.controller, soundManager: hall.env.audio, uiManager: { showSubtitle() {} }, isEnabled: () => true, random: seededRandom(9), state: () => ({ torch: true, evidence: 9 }) });
    let guard = 0; director.triggerBehindGuard = () => { guard++; return true; };
    director.update(.016, hall.zone, zoneId, hall.camera, '02:00'); let dealt = false;
    for (let i = 0; i < 3000 && !(dealt && guard); i++) { director.cooldown = Math.min(director.cooldown, .1); director.guardIn = Math.min(director.guardIn, 30); director.update(.1, hall.zone, zoneId, hall.camera, '02:00'); dealt ||= !!director.staged; if (director.staged) director.clearActive(); }
    assert.ok(dealt, 'nothing ever happens on ' + zoneId); assert.ok(guard, 'nobody is ever behind you on ' + zoneId);
  }
});
