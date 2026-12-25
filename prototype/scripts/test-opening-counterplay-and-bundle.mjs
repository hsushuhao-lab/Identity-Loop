import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import * as THREE from 'three';
import { IdentityManager } from '../src/core/IdentityManager.js';
import { GoldenOpeningShock } from '../src/art/GoldenOpeningShock.js';
import { NightThreatDirector } from '../src/art/NightThreatDirector.js';
import { SoundManager } from '../src/audio/SoundManager.js';

function createMockDomElement(id) {
  const classes = new Set();
  return {
    id,
    hidden: true,
    textContent: '',
    dataset: {},
    style: {},
    classList: {
      add: (...c) => c.forEach(x => classes.add(x)),
      remove: (...c) => c.forEach(x => classes.delete(x)),
      contains: c => classes.has(c)
    }
  };
}

function makeFakeAudioContext() {
  const nodes = [];
  const track = (node) => {
    nodes.push(node);
    return node;
  };
  const connectObj = (base = {}) => ({
    ...base,
    connect(target) {
      base.connectedTo = target;
      return target;
    },
    disconnect() {}
  });
  return {
    nodes,
    ctx: {
      state: 'running',
      currentTime: 10,
      sampleRate: 24000,
      destination: { kind: 'destination' },
      createGain() {
        const g = connectObj({
          gain: {
            value: 1,
            setValueAtTime() {},
            linearRampToValueAtTime() {},
            exponentialRampToValueAtTime() {}
          }
        });
        return track(g);
      },
      createOscillator() {
        const o = connectObj({
          type: 'sine',
          frequency: { value: 440, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
          start() {},
          stop() {},
          onended: null
        });
        return track(o);
      },
      createBiquadFilter() {
        const f = connectObj({
          type: 'lowpass',
          frequency: { value: 400 },
          Q: { value: 1 }
        });
        return track(f);
      },
      createBuffer(ch, len) {
        const arr = new Float32Array(len);
        return { getChannelData: () => arr };
      },
      createBufferSource() {
        const s = connectObj({ buffer: null, start() {}, stop() {}, onended: null });
        return track(s);
      }
    }
  };
}

// 1. Pillar 1: GoldenOpeningShock
{
  const zone = { zoneGroup: new THREE.Group() };
  const camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.1, 100);
  camera.position.set(0, 1.7, 0);
  camera.updateMatrixWorld(true);

  const identityManager = IdentityManager.createForTest('LI');
  const notes = [];
  const subtitles = [];
  const pulses = [];
  const shocks = [];
  const guards = [];
  let jolts = 0;
  let glitchAudioCalls = 0;

  const controller = {
    position: new THREE.Vector3(0, 1.7, 0),
    eyeHeight: 1.7,
    yaw: 0,
    colliders: [],
    checkCollision: () => false,
    supportedHeight: () => 0,
    triggerCameraJolt: () => { jolts += 1; }
  };

  const shock = new GoldenOpeningShock({
    identityManager,
    soundManager: { playIdentityGlitchCue: () => { glitchAudioCalls += 1; } },
    controller,
    uiManager: {
      showSubtitle: (speaker, text) => subtitles.push({ speaker, text }),
      showMainlinePulse: (title, body) => pulses.push({ title, body })
    },
    nightScareDirector: {
      triggerShock: (kind, val) => shocks.push({ kind, val }),
      triggerBehindGuard: (z, c, ctrl, opts) => { guards.push({ z, opts }); return true; }
    },
    persistentMemory: {
      addJournalNote: (id, text) => notes.push({ id, text })
    },
    isEnabled: () => true,
    isBlocked: () => false,
    isFixture: () => false
  });

  assert.equal(shock.triggerNow(zone, 'first_campus_3f', camera), true);
  assert.equal(identityManager.runSave.openingHookSeen, true);
  assert.equal(glitchAudioCalls, 1);
  assert.equal(notes.length, 1);
  assert.equal(notes[0].id, 'OPENING_IDENTITY_GLITCH');

  const combinedText = [
    ...subtitles.map(s => s.text),
    ...pulses.map(p => p.title + p.body),
    ...notes.map(n => n.text)
  ].join(' ');
  assert.doesNotMatch(combinedText, /張守恆|李承禮|周啟文|陳柏勳|MED-\d/);

  const ghost = zone.zoneGroup.getObjectByName('OpeningIdentityGhost');
  assert(ghost, 'OpeningIdentityGhost must be added to zoneGroup');
  let raycasted = 0;
  ghost.traverse(obj => {
    if (obj.isMesh && obj.raycast({}, []) !== undefined) raycasted += 1;
  });
  assert.equal(raycasted, 0, 'OpeningIdentityGhost meshes must have no-op raycasts');

  // Step through Phase A -> Phase B -> Phase C -> Dispose
  let minLamp = 1;
  for (let i = 0; i < 50; i++) {
    shock.update(0.1, zone, 'first_campus_3f', camera);
    if (shock.lampLevel < minLamp) minLamp = shock.lampLevel;
  }
  assert(minLamp < 0.7, `Expected opening lamp dip (< 0.7), got ${minLamp}`);
  assert.equal(shocks.length, 0);
  assert.equal(jolts, 0);
  assert.equal(guards.length, 0, 'the opening clue leaves the hall quiet');
  assert.equal(shock.active, false);
  assert.equal(shock.lampLevel, 1);
  assert.equal(zone.zoneGroup.getObjectByName('OpeningIdentityGhost'), undefined, 'OpeningIdentityGhost must be removed after fade');

  // Must not re-trigger once openingHookSeen === true
  assert.equal(shock.triggerNow(zone, 'first_campus_3f', camera), false);

  // Skybridge never arms behind-guard
  const skyGuards = [];
  const skyShock = new GoldenOpeningShock({
    identityManager: IdentityManager.createForTest('CHEN'),
    controller,
    nightScareDirector: {
      triggerShock: () => {},
      triggerBehindGuard: () => { skyGuards.push(true); return true; }
    },
    isEnabled: () => true
  });
  assert.equal(skyShock.triggerNow(zone, 'skybridge', camera), true);
  for (let i = 0; i < 35; i++) skyShock.update(0.1, zone, 'skybridge', camera);
  assert.equal(skyGuards.length, 0, 'Skybridge must never arm behind-guard');
  skyShock.clearActive();

  // Disabled scares skip shock, jolt, and guard
  let disabledShocks = 0;
  let disabledJolts = 0;
  const calmShock = new GoldenOpeningShock({
    identityManager: IdentityManager.createForTest('ZHANG'),
    controller: { ...controller, triggerCameraJolt: () => { disabledJolts += 1; } },
    nightScareDirector: {
      triggerShock: () => { disabledShocks += 1; },
      triggerBehindGuard: () => { disabledShocks += 1; return true; }
    },
    isEnabled: () => false
  });
  assert.equal(calmShock.triggerNow(zone, 'first_campus_4f', camera), true);
  for (let i = 0; i < 50; i++) calmShock.update(0.1, zone, 'first_campus_4f', camera);
  assert.equal(disabledShocks, 0);
  assert.equal(disabledJolts, 0);
}

// 2. Pillar 2: NightThreatDirector (Mock DOM + both mechanics)
{
  const prevDoc = globalThis.document;
  const domElements = {
    'threat-cue': createMockDomElement('threat-cue'),
    'threat-cue-badge': createMockDomElement('threat-cue-badge'),
    'threat-cue-title': createMockDomElement('threat-cue-title'),
    'threat-cue-hint': createMockDomElement('threat-cue-hint'),
    'threat-cue-meter': createMockDomElement('threat-cue-meter'),
    'threat-cue-fill': createMockDomElement('threat-cue-fill')
  };
  globalThis.document = {
    getElementById: id => domElements[id] || null
  };

  try {
    const zone = { zoneGroup: new THREE.Group() };
    const camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.1, 100);
    camera.position.set(0, 1.7, 0);
    camera.updateMatrixWorld(true);

    let torchOn = false;
    let enabled = true;
    let blocked = false;
    const events = { approach: [], resolve: [], sting: [], shock: [], guards: [], jolts: 0 };

    const controller = {
      position: new THREE.Vector3(0, 1.7, 0),
      eyeHeight: 1.7,
      yaw: 0,
      colliders: [],
      checkCollision: () => false,
      supportedHeight: () => 0,
      triggerCameraJolt: () => { events.jolts += 1; }
    };

    const director = new NightThreatDirector({
      soundManager: {
        playThreatApproach: k => events.approach.push(k),
        playThreatResolve: s => events.resolve.push(s),
        playJumpScareSting: k => events.sting.push(k)
      },
      controller,
      nightScareDirector: {
        triggerShock: (k, v) => events.shock.push({ k, v }),
        triggerBehindGuard: (z, c, ctrl, o) => { events.guards.push(o); return true; }
      },
      isEnabled: () => enabled,
      isBlocked: () => blocked,
      isTorchOn: () => torchOn
    });

    // Blocked zones never spawn threats
    assert.equal(director.triggerThreat('patrol_sweep', zone, 'skybridge', camera), false);
    assert.equal(director.triggerThreat('wet_trace', zone, 'b2_archive', camera), false);

    // 2A. patrol_sweep stealth survival (torch OFF + still for 6.9s)
    torchOn = false;
    assert.equal(director.triggerThreat('patrol_sweep', zone, 'first_campus_3f', camera, { force: true }), true);
    assert.equal(domElements['threat-cue'].dataset.state, 'danger');
    for (let i = 0; i < 70; i++) director.update(0.1, zone, 'first_campus_3f', camera);
    assert.equal(director.survivedCount, 1);
    assert.equal(director.caughtCount, 0);
    assert.equal(director.torchOverload, 0);
    assert.equal(director.lampLevel, 1);
    assert.equal(domElements['threat-cue'].dataset.state, 'safe');

    // 2B. patrol_sweep failure (torch ON during sweep t > 4.2)
    assert.equal(director.triggerThreat('patrol_sweep', zone, 'first_campus_3f', camera, { force: true }), true);
    torchOn = false;
    for (let i = 0; i < 43; i++) director.update(0.1, zone, 'first_campus_3f', camera);
    torchOn = true;
    for (let i = 0; i < 6; i++) director.update(0.1, zone, 'first_campus_3f', camera);
    assert.equal(director.caughtCount, 1);
    assert(director.torchOverload > 2.5, 'Expected torchOverload penalty after caught');
    assert.equal(events.sting.length,0,'the sting waits until the guard is visible');
    assert.equal(events.shock.length,0);
    assert.equal(events.guards.length, 1);

    // Overload cleanly recovers over 3.3s
    for (let i = 0; i < 34; i++) director.update(0.1, zone, 'first_campus_3f', camera);
    assert.equal(director.torchOverload, 0);

    // 2C. wet_trace dries up (torch aimed at footprints for 1.3s)
    torchOn = true;
    assert.equal(director.triggerThreat('wet_trace', zone, 'first_campus_3f', camera, { force: true }), true);
    assert(zone.zoneGroup.getObjectByName('WetCorridorTrail'), 'wet footprints must appear');
    for (let i = 0; i < 14; i++) director.update(0.1, zone, 'first_campus_3f', camera);
    assert.equal(director.survivedCount, 2);
    assert.equal(zone.zoneGroup.getObjectByName('WetCorridorTrail'), undefined, 'the prints dry up once the torch has found them');
    assert(!zone.interactables?.some(item=>item.userData?.type==='rain_boots'), 'and leave nothing to read');
    assert.equal(director.lampLevel, 1);
    assert.equal(domElements['threat-cue'].dataset.state, 'safe');

    // 2D. wet_trace timeout failure (torch OFF for 5.6s)
    torchOn = false;
    assert.equal(director.triggerThreat('wet_trace', zone, 'first_campus_3f', camera, { force: true }), true);
    for (let i = 0; i < 56; i++) director.update(0.1, zone, 'first_campus_3f', camera);
    assert.equal(director.caughtCount, 2);
    assert.equal(events.sting.length,0);
    assert.equal(events.shock.length,0);
    assert.equal(zone.zoneGroup.getObjectByName('WetCorridorTrail'), undefined);

    // 2E. Toggle off / modal block clears immediately
    assert.equal(director.triggerThreat('wet_trace', zone, 'first_campus_3f', camera, { force: true }), true);
    blocked = true;
    director.update(0.1, zone, 'first_campus_3f', camera);
    assert.equal(director.active, false);
    assert.equal(director.lampLevel, 1);
    blocked = false;

    assert.equal(director.triggerThreat('patrol_sweep', zone, 'first_campus_3f', camera, { force: true }), true);
    enabled = false;
    director.update(0.1, zone, 'first_campus_3f', camera);
    assert.equal(director.active, false);
    assert.equal(director.lampLevel, 1);
  } finally {
    globalThis.document = prevDoc;
  }
}

// 3. Audio routing & mute safety
{
  const fake = makeFakeAudioContext();
  const sm = new SoundManager();
  sm.ctx = fake.ctx;
  sm.masterGain = fake.ctx.createGain();
  sm.isMuted = false;

  const beforeNodes = fake.nodes.length;
  sm.playIdentityGlitchCue();
  sm.playThreatApproach('patrol');
  sm.playThreatApproach('stalker');
  sm.playThreatResolve(true);
  sm.playThreatResolve(false);
  assert(fake.nodes.length > beforeNodes, 'Procedural cues must allocate audio nodes when unmuted');

  sm.isMuted = true;
  const mutedCount = fake.nodes.length;
  sm.playIdentityGlitchCue();
  sm.playThreatApproach('patrol');
  sm.playThreatApproach('stalker');
  sm.playThreatResolve(true);
  sm.playThreatResolve(false);
  assert.equal(fake.nodes.length, mutedCount, 'Audio cues must stay completely silent when muted');
}

// 4. Pillar 3: Assets, Vite chunk config, and CSS contracts
{
  const assetFiles = readdirSync('public/assets');
  assert.equal(
    assetFiles.some(f => /^A0[1-8]_.*\.png$/i.test(f)),
    false,
    'Concept art A01-A08 PNGs must not remain in public/assets'
  );
  const docRefs = readdirSync('../docs/art-references');
  for (let i = 1; i <= 8; i++) {
    assert(docRefs.some(f => f.startsWith(`A0${i}_`)), `Missing moved reference A0${i}_ in docs/art-references`);
  }

  const treeBytes = statSync('public/assets/models/campusTree.glb').size;
  assert(treeBytes <= 9_500_000, `campusTree.glb too large: ${treeBytes}`);

  const viteCfg = readFileSync('vite.config.js', 'utf8');
  for (const chunk of ['opening-pack', 'three-vendor', 'world-art', 'world-zones', 'story-data']) {
    assert(viteCfg.includes(`'${chunk}'`), `vite.config.js missing manual chunk ${chunk}`);
  }

  const styleCss = readFileSync('style.css', 'utf8');
  const mobileCss = readFileSync('mobile.css', 'utf8');
  assert(styleCss.includes('#threat-cue'), 'style.css must style #threat-cue');
  assert(mobileCss.includes('.touch-mode #threat-cue'), 'mobile.css must position .touch-mode #threat-cue');
  assert.doesNotMatch(styleCss, /image-set\(|@import/i);
  assert.doesNotMatch(mobileCss, /url\(|image-set\(|@import/i);
  assert(existsSync('src/art/GoldenOpeningShock.js'));
  assert(existsSync('src/art/NightThreatDirector.js'));
}

console.log('PASS: Pillar 1 GoldenOpeningShock, Pillar 2 NightThreatDirector & SoundManager cues, and Pillar 3 asset/bundle/CSS contracts verified.');
