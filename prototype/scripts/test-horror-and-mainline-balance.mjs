import {runtimeSource} from './runtime-source.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROTOTYPE_DIR = path.resolve(__dirname, '..');

function createStorageMock() {
  const store = new Map();
  return {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(k, String(v)); },
    removeItem(k) { store.delete(k); },
    clear() { store.clear(); }
  };
}

function createAudioCtxMock() {
  const ops = [];
  const makeParam = (initial = 1) => ({
    value: initial,
    setValueAtTime(v, t) { this.value = v; ops.push({ op: 'setValue', v, t }); },
    linearRampToValueAtTime(v, t) { this.value = v; ops.push({ op: 'linearRamp', v, t }); },
    exponentialRampToValueAtTime(v, t) { this.value = v; ops.push({ op: 'expRamp', v, t }); },
    setTargetAtTime(v, t) { this.value = v; ops.push({ op: 'setTarget', v, t }); }
  });
  const ctx = {
    state: 'running',
    currentTime: 10,
    sampleRate: 24000,
    destination: { kind: 'destination', connections: [] },
    listener: {},
    ops,
    oscillators: [],
    filters: [],
    compressors: [],
    bufferCreates: 0,
    async resume() { this.state = 'running'; },
    createGain() {
      return {
        kind: 'gain',
        gain: makeParam(1),
        connectedTo: [],
        connect(target) { this.connectedTo.push(target); target?.connections?.push?.(this); return target; },
        disconnect() {}
      };
    },
    createDynamicsCompressor() {
      const comp = {
        kind: 'compressor',
        threshold: makeParam(-24),
        knee: makeParam(30),
        ratio: makeParam(12),
        attack: makeParam(0.003),
        release: makeParam(0.25),
        connectedTo: [],
        connect(target) { this.connectedTo.push(target); target?.connections?.push?.(this); return target; },
        disconnect() {}
      };
      ctx.compressors.push(comp);
      return comp;
    },
    createOscillator() {
      const osc = {
        kind: 'oscillator',
        type: 'sine',
        frequency: makeParam(440),
        connectedTo: [],
        connect(target) { this.connectedTo.push(target); return target; },
        disconnect() {},
        start() {},
        stop() {}
      };
      ctx.oscillators.push(osc);
      return osc;
    },
    createBiquadFilter() {
      const filter = {
        kind: 'filter',
        type: 'lowpass',
        frequency: makeParam(1000),
        Q: makeParam(1),
        connectedTo: [],
        connect(target) { this.connectedTo.push(target); return target; },
        disconnect() {}
      };
      ctx.filters.push(filter);
      return filter;
    },
    createBuffer(channels, length, sampleRate) {
      ctx.bufferCreates += 1;
      const arr = new Float32Array(length);
      return { channels, length, sampleRate, getChannelData() { return arr; } };
    },
    createBufferSource() {
      return {
        buffer: null,
        loop: false,
        connectedTo: [],
        connect(target) { this.connectedTo.push(target); return target; },
        disconnect() {},
        start() {},
        stop() {}
      };
    }
  };
  return ctx;
}

class MockClassList {
  constructor(el) { this.el = el; this.set = new Set(); }
  _syncFromAttr(str) {
    this.set = new Set(String(str || '').trim().split(/\s+/).filter(Boolean));
  }
  add(...names) { names.forEach(n => n && this.set.add(n)); }
  remove(...names) { names.forEach(n => n && this.set.delete(n)); }
  contains(name) { return this.set.has(name); }
  toggle(name, force) {
    if (force === undefined) {
      if (this.set.has(name)) { this.set.delete(name); return false; }
      this.set.add(name); return true;
    }
    if (force) { this.set.add(name); return true; }
    this.set.delete(name); return false;
  }
}

function toCamel(k) {
  return k.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
}

function matchesSimpleSelector(el, sel) {
  sel = sel.trim();
  if (!sel) return false;
  const parts = sel.split(/\s+/);
  if (parts.length > 1) {
    if (!matchesSimpleSelector(el, parts[parts.length - 1])) return false;
    let cur = el.parentElement;
    for (let i = parts.length - 2; i >= 0; i -= 1) {
      while (cur && !matchesSimpleSelector(cur, parts[i])) cur = cur.parentElement;
      if (!cur) return false;
      cur = cur.parentElement;
    }
    return true;
  }
  const attrMatch = [...sel.matchAll(/\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]/g)];
  let base = sel.replace(/\[[^\]]+\]/g, '');
  let tag = null;
  let id = null;
  const classes = [];
  const idMatch = base.match(/#([a-zA-Z0-9_-]+)/);
  if (idMatch) { id = idMatch[1]; base = base.replace(idMatch[0], ''); }
  for (const cm of [...base.matchAll(/\.([a-zA-Z0-9_-]+)/g)]) {
    classes.push(cm[1]);
    base = base.replace(cm[0], '');
  }
  if (base && base !== '*') tag = base.toUpperCase();
  if (tag && el.tagName !== tag) return false;
  if (id && el.id !== id) return false;
  for (const c of classes) if (!el.classList.contains(c)) return false;
  for (const m of attrMatch) {
    const k = m[1], v = m[2];
    const has = k in el.attributes || (k.startsWith('data-') && el.dataset[toCamel(k.slice(5))] !== undefined) || (el[k] !== undefined && el[k] !== false && el[k] !== null);
    if (!has) return false;
    if (v !== undefined) {
      const actual = el.attributes[k] ?? (k.startsWith('data-') ? el.dataset[toCamel(k.slice(5))] : el[k]);
      if (String(actual) !== v) return false;
    }
  }
  return true;
}

class MockElement {
  constructor(tagName = 'DIV', ownerDocument = null) {
    this.tagName = tagName.toUpperCase();
    this.nodeType = 1;
    this.ownerDocument = ownerDocument;
    this.parentElement = null;
    this.children = [];
    this.classList = new MockClassList(this);
    this.dataset = {};
    this.attributes = {};
    this.style = { cssText: '' };
    this.listeners = new Map();
    this.hidden = false;
    this.disabled = false;
    this.checked = false;
    this.value = '';
    this._id = '';
    this._textContent = '';
    this._innerHTML = '';
  }
  get id() { return this._id; }
  set id(val) {
    if (this._id && this.ownerDocument) this.ownerDocument._byId.delete(this._id);
    this._id = String(val || '');
    if (this._id && this.ownerDocument) this.ownerDocument._byId.set(this._id, this);
  }
  get className() { return [...this.classList.set].join(' '); }
  set className(val) { this.classList._syncFromAttr(val); }
  get textContent() {
    if (this.children.length) return this._textContent + this.children.map(c => c.textContent).join('');
    return this._textContent;
  }
  set textContent(val) {
    this.children = [];
    this._textContent = String(val ?? '');
  }
  get innerHTML() { return this._innerHTML; }
  set innerHTML(html) {
    this._innerHTML = String(html || '');
    this.children = [];
    this._textContent = '';
  }
  appendChild(child) {
    if (child && child.nodeType === 1) {
      child.parentElement = this;
      this.children.push(child);
    } else if (child && child.nodeType === 3) {
      this._textContent += child.textContent;
    }
    return child;
  }
  get firstElementChild() { return this.children[0] || null; }
  after(...nodes) {
    if (!this.parentElement) return;
    const siblings = this.parentElement.children;
    const idx = siblings.indexOf(this);
    if (idx < 0) return;
    const inserted = nodes.filter(n => n && n.nodeType === 1);
    inserted.forEach(n => { n.parentElement = this.parentElement; });
    siblings.splice(idx + 1, 0, ...inserted);
  }
  append(...nodes) { for (const n of nodes) this.appendChild(n); }
  add(node) { return this.appendChild(node); }
  replaceChildren(...nodes) { this.children = []; this._textContent = ''; this.append(...nodes); }
  setAttribute(k, v) {
    this.attributes[k] = String(v);
    if (k === 'id') this.id = v;
    if (k.startsWith('data-')) this.dataset[toCamel(k.slice(5))] = String(v);
    if (k === 'hidden') this.hidden = true;
  }
  getAttribute(k) { return this.attributes[k] ?? null; }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  removeEventListener(type, fn) {
    const arr = this.listeners.get(type);
    if (!arr) return;
    const idx = arr.indexOf(fn);
    if (idx >= 0) arr.splice(idx, 1);
  }
  dispatchEvent(evt) {
    const event = { target: this, currentTarget: this, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {}, ...evt };
    for (const fn of [...(this.listeners.get(event.type) || [])]) fn(event);
    if (event.type === 'click' && typeof this.onclick === 'function') this.onclick(event);
    return true;
  }
  click() { if (!this.disabled) this.dispatchEvent({ type: 'click' }); }
  focus() { if (this.ownerDocument) this.ownerDocument.activeElement = this; }
  closest(sel) {
    let cur = this;
    while (cur) {
      if (matchesSimpleSelector(cur, sel)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }
  matches(sel) { return sel.split(',').some(s => matchesSimpleSelector(this, s.trim())); }
  querySelectorAll(sel) {
    const out = [];
    const selectors = sel.split(',').map(s => s.trim()).filter(Boolean);
    const walk = node => {
      for (const child of node.children) {
        if (selectors.some(s => matchesSimpleSelector(child, s))) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  getClientRects() { return this.hidden ? [] : [{ width: 10, height: 10 }]; }
}

function installDomEnv(search = '?mode=identity') {
  const storage = createStorageMock();
  const docListeners = new Map();
  const doc = {
    hidden: false,
    pointerLockElement: null,
    activeElement: null,
    _byId: new Map(),
    createElement(tag) { return new MockElement(tag, doc); },
    createTextNode(text) { return { nodeType: 3, textContent: String(text ?? '') }; },
    getElementById(id) { return doc._byId.get(id) || null; },
    querySelector(sel) { return doc.body.querySelector(sel); },
    querySelectorAll(sel) { return doc.body.querySelectorAll(sel); },
    addEventListener(type, fn, capture) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push({ fn, capture: Boolean(capture) });
    },
    removeEventListener(type, fn) {
      const arr = docListeners.get(type);
      if (arr) docListeners.set(type, arr.filter(x => x.fn !== fn));
    },
    dispatchEvent(evt) {
      const event = {
        target: evt.target || doc.body,
        defaultPrevented: false,
        preventDefault() { this.defaultPrevented = true; },
        stopPropagation() {},
        stopImmediatePropagation() { this._stoppedImmediate = true; },
        ...evt
      };
      for (const h of [...(docListeners.get(event.type) || [])]) {
        if (event._stoppedImmediate) break;
        h.fn(event);
      }
      return !event.defaultPrevented;
    },
    exitPointerLock() { doc.pointerLockElement = null; }
  };
  doc.body = new MockElement('BODY', doc);
  doc.documentElement = new MockElement('HTML', doc);
  doc.documentElement.appendChild(doc.body);

  globalThis.localStorage = storage;
  globalThis.document = doc;
  globalThis.window = {
    location: { search, reload() {} },
    localStorage: storage,
    AudioContext: function () { return createAudioCtxMock(); },
    addEventListener() {},
    matchMedia: () => ({ matches: false }),
    navigator: { vibrate: () => {} }
  };
  globalThis.location = globalThis.window.location;
  globalThis.matchMedia = globalThis.window.matchMedia;
  globalThis.devicePixelRatio = 1;
  globalThis.innerWidth = 1280;
  globalThis.innerHeight = 720;
  try {
    Object.defineProperty(globalThis, 'navigator', {
      value: globalThis.window.navigator,
      configurable: true,
      writable: true
    });
  } catch {}
  return { doc, storage };
}

test('BehindGuardStalker persists indefinitely behind player and while watched, triggers jump scare, and only vanishes after turning away', async () => {
  installDomEnv();
  const { BehindGuardStalker } = await import('../src/art/NightScareDirector.js');
  const zone = { zoneGroup: new THREE.Group() };
  const camera = new THREE.PerspectiveCamera(70, 16 / 9, 0.1, 100);
  camera.position.set(0, 1.7, 0);
  camera.lookAt(0, 1.7, -5);
  camera.updateMatrixWorld(true);

  const controller = {
    position: new THREE.Vector3(0, 1.7, 0),
    yaw: 0,
    eyeHeight: 1.7,
    colliders: [],
    supportedHeight: () => 0,
    checkCollision: () => false,
    joltCalls: [],
    triggerCameraJolt(intensity) { this.joltCalls.push(intensity); }
  };

  const stalker = new BehindGuardStalker();
  let jumpScareCount = 0;
  let vanishCount = 0;

  assert.equal(stalker.spawn(zone, camera, controller), true);
  assert.equal(stalker.state, 'WAITING_BEHIND');
  assert.ok(stalker.root.getObjectByName('WitnessFace_patrol'));
  assert.equal(stalker.active, true);
  assert.equal(stalker.root.parent, zone.zoneGroup);
  assert.ok(stalker.root.position.z > camera.position.z, 'guard must spawn behind camera');

  // Guard rig must never steal raycast hits from world objects
  let nonEmptyRaycast = 0;
  stalker.root.traverse(obj => {
    if (obj.raycast() !== undefined) nonEmptyRaycast += 1;
  });
  assert.equal(nonEmptyRaycast, 0);

  // Stay looking forward for 65 seconds: guard MUST NOT disappear behind player
  for (let i = 0; i < 650; i++) {
    stalker.update(0.1, zone, camera, controller, {
      onJumpScare: () => { jumpScareCount += 1; },
      onVanish: () => { vanishCount += 1; }
    });
  }
  assert.equal(stalker.state, 'WAITING_BEHIND');
  assert.equal(stalker.active, true);
  assert.equal(stalker.root.parent, zone.zoneGroup);
  assert.equal(jumpScareCount, 0);
  assert.equal(vanishCount, 0);

  // Turn around to face the guard -> jump scare fires immediately
  camera.lookAt(stalker.root.position.x, 1.7, stalker.root.position.z);
  camera.updateMatrixWorld(true);
  stalker.update(0.05, zone, camera, controller, {
    onJumpScare: () => { jumpScareCount += 1; },
    onVanish: () => { vanishCount += 1; }
  });
  assert.equal(stalker.state, 'SEEN_STARING');
  assert.equal(jumpScareCount, 1);
  assert.equal(controller.joltCalls.length, 1);
  assert.ok(stalker.rimLight.intensity > 2.0);

  // Keep staring / shining light at the guard for 32 seconds: MUST remain visible
  for (let i = 0; i < 320; i++) {
    stalker.update(0.1, zone, camera, controller, {
      onJumpScare: () => { jumpScareCount += 1; },
      onVanish: () => { vanishCount += 1; }
    });
  }
  assert.equal(stalker.state, 'SEEN_STARING');
  assert.equal(stalker.active, true);
  assert.equal(stalker.root.parent, zone.zoneGroup);
  assert.equal(vanishCount, 0);

  // Turn completely away -> vanishes cleanly out of sight
  camera.lookAt(0, 1.7, -10);
  camera.updateMatrixWorld(true);
  stalker.update(0.1, zone, camera, controller, {
    onJumpScare: () => { jumpScareCount += 1; },
    onVanish: () => { vanishCount += 1; }
  });
  assert.equal(stalker.state, 'VANISHED');
  assert.equal(stalker.active, false);
  assert.equal(stalker.root, null);
  assert.equal(zone.zoneGroup.children.length, 0);
  assert.equal(vanishCount, 1);

  // Edge case: quick glance (0.15s) then immediately whip away -> still vanishes once seenElapsed >= 0.45
  assert.equal(stalker.spawn(zone, camera, controller), true);
  camera.lookAt(stalker.root.position.x, 1.7, stalker.root.position.z);
  camera.updateMatrixWorld(true);
  stalker.update(0.05, zone, camera, controller, { onVanish: () => { vanishCount += 1; } });
  assert.equal(stalker.state, 'SEEN_STARING');
  stalker.update(0.10, zone, camera, controller, { onVanish: () => { vanishCount += 1; } });

  camera.lookAt(0, 1.7, -10);
  camera.updateMatrixWorld(true);
  stalker.update(0.15, zone, camera, controller, { onVanish: () => { vanishCount += 1; } });
  assert.equal(stalker.state, 'SEEN_STARING', 'still lingers briefly before seenElapsed reaches 0.45s');
  stalker.update(0.15, zone, camera, controller, { onVanish: () => { vanishCount += 1; } });
  assert.equal(stalker.state, 'SEEN_STARING', 'dt clamped to 0.15s per step reaches 0.40s (<0.45s)');
  stalker.update(0.10, zone, camera, controller, { onVanish: () => { vanishCount += 1; } });
  assert.equal(stalker.state, 'VANISHED', 'must vanish cleanly once seenElapsed >= 0.45s and player turned away');
  assert.equal(vanishCount, 2);
});

test('SoundManager synthesizes limiter-protected jump scare and guard SFX through masterGain and stays silent when muted/unready', async () => {
  installDomEnv();
  const { SoundManager } = await import('../src/audio/SoundManager.js');

  const unready = new SoundManager();
  assert.doesNotThrow(() => {
    unready.playBehindFootstepHalt();
    unready.playJumpScareSting('guard');
    unready.playGuardVanishCue();
  });

  const sm = new SoundManager();
  sm.ctx = createAudioCtxMock();
  sm.userUnlocked = true;
  sm.ensureMasterGain();
  sm.ambientMaster = sm.ctx.createGain();
  sm.ambientGainValue = 0.3;

  const beforeOsc = sm.ctx.oscillators.length;
  sm.playBehindFootstepHalt();
  assert.ok(sm.ctx.oscillators.length >= beforeOsc + 3, 'halt cue creates two heavy boot steps + radio click');

  const beforeComp = sm.ctx.compressors.length;
  sm.playJumpScareSting('guard');
  sm.playJumpScareSting('flash');
  sm.playJumpScareSting('slam');
  assert.equal(sm.ctx.compressors.length, beforeComp + 3, 'jump scare sting routes through compressor limiter');
  assert.ok(sm.ctx.compressors.every(c => c.connectedTo.includes(sm.masterGain)), 'limiter must route into masterGain');

  const preVanish = sm.ctx.oscillators.length;
  sm.playGuardVanishCue();
  assert.equal(sm.ctx.oscillators.length, preVanish + 2);

  sm.setMuted(true);
  const mutedOsc = sm.ctx.oscillators.length;
  const mutedBuf = sm.ctx.bufferCreates;
  sm.playBehindFootstepHalt();
  sm.playJumpScareSting('guard');
  sm.playGuardVanishCue();
  assert.equal(sm.ctx.oscillators.length, mutedOsc);
  assert.equal(sm.ctx.bufferCreates, mutedBuf);
  clearTimeout(sm.duckTimer);
});

test('FPSController.triggerCameraJolt applies decaying roll/pitch jolt without mutating yaw or pitch and honors reduced motion', async () => {
  const { doc } = installDomEnv();
  const canvas = doc.createElement('canvas');
  const { FPSController } = await import('../src/player/FPSController.js');
  const cam = new THREE.PerspectiveCamera(72, 16 / 9, 0.1, 100);
  const controller = new FPSController(cam, canvas, [], []);
  controller.yaw = 0.42;
  controller.pitch = -0.11;
  controller.enabled = true;

  const full = controller.triggerCameraJolt(0.055);
  assert.ok(full > 0.05);
  assert.equal(controller.yaw, 0.42);
  assert.equal(controller.pitch, -0.11);

  for (let i = 0; i < 40; i++) controller.update(0.05);
  assert.equal(controller.joltIntensity, 0);
  assert.equal(controller.yaw, 0.42);
  assert.equal(controller.pitch, -0.11);

  controller.setReduceHeadBob(true);
  const reduced = controller.triggerCameraJolt(0.055);
  assert.ok(reduced > 0 && reduced < 0.025, 'reduced motion scales down camera jolt');

  controller.resetInput();
  assert.equal(controller.joltIntensity, 0);
});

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

test('NightScareDirector honors scare toggle, cycles scare varieties without repeating, arms on beat, and clears cleanly', async () => {
  const { doc } = installDomEnv();
  const overlay = doc.createElement('div');
  overlay.id = 'scare-overlay';
  doc.body.appendChild(overlay);

  const { NightScareDirector } = await import('../src/art/NightScareDirector.js');
  const zone = { zoneGroup: new THREE.Group() };
  const light = new THREE.PointLight(0xffffff, 2.0, 10);
  zone.zoneGroup.add(light);

  const camera = new THREE.PerspectiveCamera(70, 16 / 9, 0.1, 100);
  camera.position.set(0, 1.7, 0);
  camera.lookAt(0, 1.7, -5);
  camera.updateMatrixWorld(true);

  const controller = {
    position: new THREE.Vector3(0, 1.7, 0),
    yaw: 0,
    eyeHeight: 1.7,
    colliders: [],
    enabled: true,
    supportedHeight: () => 0,
    checkCollision: () => false,
    triggerCameraJolt() {}
  };

  let enabled = false;
  const director = new NightScareDirector({
    controller,
    uiManager: { showSubtitle() {} },
    isEnabled: () => enabled,
    blocked: () => false,
    random: seededRandom(20261224)
  });

  // Disabled blocks manual and random triggers
  assert.equal(director.triggerBehindGuard(zone, camera, controller), false);
  assert.equal(director.triggerRandomScare(zone, 'first_campus_3f', camera, '01:00'), false);

  // Enable -> spawn behind guard -> disable during update -> clears immediately
  enabled = true;
  assert.equal(director.triggerBehindGuard(zone, camera, controller), true);
  assert.equal(director.stalker.active, true);
  enabled = false;
  director.update(0.016, zone, 'first_campus_3f', camera, '01:00');
  assert.equal(director.stalker.active, false);
  assert.equal(director.stalker.state, 'IDLE');

  // The library never deals the same scare twice in a row. A scare that
  // finds no room here, or a tension peak that only admits quiet scares,
  // returns false and leaves lastKind alone, so only count what played and
  // let the hall go quiet in between as the frame loop would.
  enabled = true;
  const seenKinds = [];
  for (let i = 0; i < 16; i++) {
    director.clearActive();
    director.scheduler.tick(150);
    const played = director.triggerRandomScare(zone, 'first_campus_3f', camera, '02:00');
    if (!played) continue;
    assert.equal(director.busy, true, 'a dealt scare owns the hall until it ends');
    assert.equal(director.lastKind, director.scheduler.last);
    seenKinds.push(director.lastKind);
  }
  assert.ok(seenKinds.length >= 8, 'most draws find a scare that fits the hall: ' + seenKinds.join(','));
  for (let i = 1; i < seenKinds.length; i++) {
    assert.notEqual(seenKinds[i], seenKinds[i - 1], 'must not repeat identical scare kind consecutively');
  }
  assert.ok(new Set(seenKinds).size >= 5, 'the shuffle bag cycles through different scares: ' + seenKinds.join(','));
  director.clearActive();
  assert.equal(zone.zoneGroup.children.filter(child => child.userData.scare).length, 0, 'ended stagings leave nothing in the hall');

  // A chase or any other owner of the hall holds every scare off by name.
  director.suspend('knife-chase');
  assert.equal(director.suspended, true);
  assert.equal(director.triggerRandomScare(zone, 'first_campus_3f', camera, '02:00'), false);
  assert.equal(director.triggerBehindGuard(zone, camera, controller), false);
  assert.equal(director.playScare('wheelchair_turn', zone, 'first_campus_3f', camera), false);
  assert.equal(director.resume('someone-else'), false);
  assert.equal(director.suspended, true);
  assert.equal(director.resume('knife-chase'), true);
  assert.equal(director.suspended, false);
  assert.equal(director.playScare('wheelchair_turn', zone, 'first_campus_3f', camera), true);
  director.suspend('knife-chase');
  assert.equal(director.busy, false, 'suspending ends the running scare at once');
  director.resume('knife-chase');

  director.cooldown = 50;
  director.armAfterBeat();
  assert.equal(director.cooldown,50,'a story beat must not accelerate a scare');
  director.armOnZoneEnter('first_campus_4f');
  assert.equal(director.cooldown,50,'travel must not accelerate a scare');

  director.triggerShock('guard', 1.0);
  assert.ok(director.shockLevel > 0.9);
  assert.ok(overlay.classList.contains('active'));
  director.clearActive();
  assert.equal(director.shockLevel, 0);
  assert.equal(overlay.classList.contains('active'), false);
});

test('Neutral shift tasks, spoiler scrubbing, WardDialogue de-escalation, and CSS/shader contracts', async () => {
  const { doc } = installDomEnv('?mode=identity');

  // Minimal DOM elements consumed by UIManager mainline methods + renderTaskBoard
  const hudBar = doc.createElement('div');
  hudBar.id = 'hospital-hud-bar';
  const timeEl = doc.createElement('div');
  timeEl.className = 'hud-time';
  hudBar.append(timeEl);

  const pulse = doc.createElement('div');
  pulse.id = 'mainline-pulse';
  pulse.hidden = true;
  const pulseTitle = doc.createElement('div');
  pulseTitle.id = 'mainline-pulse-title';
  const pulseBody = doc.createElement('div');
  pulseBody.id = 'mainline-pulse-body';
  pulse.append(pulseTitle, pulseBody);

  const taskPanel = doc.createElement('div');
  taskPanel.id = 'task-panel';
  const taskHeader = doc.createElement('div');
  taskHeader.className = 'task-header';
  const taskList = doc.createElement('div');
  taskList.className = 'task-list';
  taskPanel.append(taskHeader, taskList);

  const toast = doc.createElement('div');
  toast.id = 'evidence-toast';
  toast.hidden = true;

  const dialogueLog = doc.createElement('div');
  dialogueLog.id = 'dialogue-history';

  doc.body.append(hudBar, pulse, taskPanel, toast, dialogueLog);

  const listeners = [];
  const fakeGameState = {
    gameTime: '17:00',
    getDisplayTime: () => '17:00',
    getFlag: () => false,
    isTaskComplete: () => false,
    addListener: fn => listeners.push(fn)
  };
  const { UIManager } = await import('../src/ui/UIManager.js');
  const ui = new UIManager(fakeGameState, () => {}, () => {});

  // One of the four has no name tonight: the player. The other three are colleagues
  // and keep theirs. Nothing on screen may close that gap before the sign-out.
  const { maskIdentity, worldNarrative } = await import('../src/story/IdentityPrivacy.js');
  const { IDENTITY_PROFILES } = await import('../src/core/IdentityManager.js');
  const four = Object.entries(IDENTITY_PROFILES);
  const roll = four.map(([, person]) => person.name).join('、');
  for (const [identity, me] of four) {
    maskIdentity(() => identity);
    ui.showMainlinePulse(`值班簿｜${me.name} ${me.employeeId}`, `${me.name}醫師，請回電。${me.name[0]}醫師？${me.name.slice(1)}？`, 2500);
    assert.equal(pulse.hidden, false);
    assert.ok(pulse.classList.contains('visible'));
    assert.equal(pulseTitle.textContent, '值班簿｜＿＿＿ MED-••••••', identity);
    assert.equal(pulseBody.textContent, '＿＿＿醫師，請回電。＿＿＿醫師？＿＿＿？', identity);
    for (const [other, colleague] of four) {
      if (other === identity) continue;
      ui.showMainlinePulse('分機表', `${colleague.name} ${colleague.employeeId}`, 2500);
      assert.equal(pulseBody.textContent, `${colleague.name} ${colleague.employeeId}`, `${identity} may read ${other}`);
    }
    // One blank among four names would be the answer. On paper the list stays whole; on a wall all four are blank.
    ui.showMainlinePulse('分機表', roll, 2500);
    assert.equal(pulseBody.textContent, roll);
    assert.equal(worldNarrative(roll), '＿＿＿、＿＿＿、＿＿＿、＿＿＿');
    assert.equal(worldNarrative(me.employeeId), 'MED-••••••');
  }
  maskIdentity(null);

  ui.renderTaskBoard('待辦任務', [
    { id: 'identity-route-objective', state: 'active', text: '316 辦公室', guide: () => '往 3F 走。' },
    { id: 'opt-1', state: 'optional', text: '四樓家屬室' },
    { id: 'opt-2', state: 'optional', text: '小滿的畫' },
    { id: 'opt-3', state: 'optional', text: '護理站' }
  ]);

  assert.match(taskHeader.textContent, /待辦任務/);
  // One step on the panel, whatever else waits; the notebook keeps the rest.
  assert.equal(taskList.querySelectorAll('.task-item').length,1);
  assert.ok(taskList.querySelector('#identity-route-objective'));
  for(const id of ['#opt-1','#opt-2','#opt-3'])assert.equal(taskList.querySelector(id),null);
  assert.doesNotMatch(taskList.textContent,/四樓家屬室|小滿的畫|共 \d+ 項/);
  assert.equal(taskList.querySelector('.task-progress-label'),null);
  assert.equal(taskList.querySelector('.task-badge-main'),null);
  assert.equal(ui.fieldLeads.length, 4);
  assert.equal(taskList.querySelector('.task-list-more'),null);
  assert.ok(taskList.querySelector('#task-guide-text'));

  // loop_reset clears mainline pulse cleanly
  listeners.forEach(fn => fn('loop_reset'));
  assert.equal(pulse.hidden, true);
  clearTimeout(ui.mainlinePulseTimer);

  // Source contract checks
  const indexHtml = fs.readFileSync(path.join(PROTOTYPE_DIR, 'index.html'), 'utf8');
  assert.match(indexHtml, /class="opening-premise"/);
  assert.doesNotMatch(indexHtml, /id="hud-identity-status"/);
  assert.match(indexHtml, /id="mainline-pulse"/);
  assert.match(indexHtml, /id="scare-overlay"/);

  const shiftSheetSrc = fs.readFileSync(path.join(PROTOTYPE_DIR, 'src/ui/ShiftSheet.js'), 'utf8');
  assert.match(shiftSheetSrc, /夜間值班守則/);

  const wardSrc = fs.readFileSync(path.join(PROTOTYPE_DIR, 'src/ui/WardDialogue.js'), 'utf8');
  assert.doesNotMatch(wardSrc, /if\(stop==='ring'\)card\.toggle\(\)/, '4F rules modal must not hijack player automatically on arrival');
  assert.match(wardSrc, /醫院守則/);
  for (const required of ['四樓病房', '出院原件覆核台', '已收件', '鬆開安妮的手', '結束交談', '再問一件事', '收好覆核聯', '收起守則']) {
    assert.ok(wardSrc.includes(required), `WardDialogue.js must preserve ${required}`);
  }

  const directorSrc = fs.readFileSync(path.join(PROTOTYPE_DIR, 'src/story/IdentityRouteDirector.js'), 'utf8');
  assert.doesNotMatch(directorSrc, /對講機/, 'IdentityRouteDirector.js must never contain 對講機');
  assert.doesNotMatch(directorSrc, /await onWardFloor\(/);
  assert.match(directorSrc, /待辦任務/);
  const opening = fs.readFileSync(path.join(PROTOTYPE_DIR, 'src/art/GoldenOpeningShock.js'), 'utf8');
  const uiSrc = fs.readFileSync(path.join(PROTOTYPE_DIR, 'src/ui/UIManager.js'), 'utf8');
  assert.doesNotMatch([indexHtml, shiftSheetSrc, wardSrc, directorSrc, opening, uiSrc].join(' '), /主線|支線|選查|找回名字・脫離輪迴/);

  const mainSrc = runtimeSource;
  assert.match(mainSrc, /function animate\(\)\s*\{\s*requestAnimationFrame\(animate\);/);
  assert.doesNotMatch(mainSrc, /\?mode=explore/);
  assert.match(mainSrc, /paintNight\(output\)/);
  assert.match(mainSrc, /syncOutputGrading/);
  assert.match(mainSrc, /RoundsTorchSpill/);
  assert.match(mainSrc, /nightScareDirector/);

  const styleCss = fs.readFileSync(path.join(PROTOTYPE_DIR, 'style.css'), 'utf8');
  const mobileCss = fs.readFileSync(path.join(PROTOTYPE_DIR, 'mobile.css'), 'utf8');
  const styleUrls = [...styleCss.matchAll(/url\(([^)]+)\)/g)].map(m => m[1]);
  assert.ok(styleUrls.length > 0 && styleUrls.every(u => u.includes('fibre.svg') || u.includes('data:image/svg+xml')),
    `style.css must only contain safe fibre.svg or data URI url() entries: ${styleUrls.join(', ')}`);
  assert.doesNotMatch(styleCss, /image-set\(|@import\b/);
  assert.doesNotMatch(mobileCss, /url\(|image-set\(|@import\b/);
  assert.match(mobileCss, /#quality-settings\s*\{[^}]*position:\s*fixed;[^}]*z-index:\s*90;/s);
});

test('ShiftHauntings.behindPlayer stays behind player and while watched, jolts on gaze, and vanishes only after turning away', async () => {
  installDomEnv();
  const { behindPlayer } = await import('../src/art/ShiftHauntings.js');
  const zone = { zoneGroup: new THREE.Group() };
  const cam = new THREE.PerspectiveCamera(70, 16 / 9, 0.1, 100);
  cam.position.set(0, 1.7, 0);
  cam.lookAt(0, 1.7, -5);
  cam.updateMatrixWorld(true);

  const jolts = [];
  const ctrl = {
    position: cam.position,
    yaw: 0,
    supportedHeight: () => 0,
    checkCollision: () => false,
    triggerCameraJolt(v) { jolts.push(v); }
  };

  const tick = behindPlayer(zone, cam, ctrl);
  assert.equal(typeof tick, 'function');
  const followerRoot = zone.zoneGroup.getObjectByName('NightShift_Double');
  assert.ok(followerRoot, 'NightShift_Double must spawn behind player');

  // Persist behind player for 15 seconds (> old 3.8s timer)
  for (let i = 0; i < 150; i++) {
    assert.equal(tick(0.1, true), true);
  }
  assert.ok(followerRoot.parent, 'follower must persist behind player until looked at');
  assert.equal(jolts.length, 0);

  // Turn around -> jump scare jolt fires, stays visible while stared at for 12s
  cam.lookAt(followerRoot.position.x, 1.7, followerRoot.position.z);
  cam.updateMatrixWorld(true);
  assert.equal(tick(0.05, true), true);
  assert.equal(jolts.length, 1);

  for (let i = 0; i < 120; i++) {
    assert.equal(tick(0.1, true), true);
  }
  assert.ok(followerRoot.parent, 'follower must NOT disappear while stared at');

  // Turn away after >= 0.45s -> vanishes cleanly
  cam.lookAt(0, 1.7, -10);
  cam.updateMatrixWorld(true);
  assert.equal(tick(0.1, true), false);
  assert.equal(zone.zoneGroup.getObjectByName('NightShift_Double'), undefined);
});

test('PaintedNight preserves upstream brushstroke uniforms/macros while exposing uTime, uShock, and uZoom', async () => {
  const { OutputPass } = await import('three/addons/postprocessing/OutputPass.js');
  const { paintNight } = await import('../src/art/PaintedNight.js');
  const output = new OutputPass();
  const strength = paintNight(output);

  assert.equal(strength.value, 1);
  assert.equal(output.material.uniforms.paintStrength, strength);
  for (const key of ['uTime', 'uShock', 'uZoom', 'pixel', 'pigment', 'lampLevel']) {
    assert.ok(key in output.uniforms, `missing uniform ${key}`);
  }
  assert.match(output.material.fragmentShader, /vec4 wash/);
  assert.match(output.material.fragmentShader, /mix\(base,paint,paintStrength\)/);
  assert.match(output.material.fragmentShader, /uniform float uTime;/);
  assert.match(output.material.fragmentShader, /uniform float uShock;/);
  assert.match(output.material.fragmentShader, /uniform float uZoom;/);
  output.uniforms.pigment.value.dispose();
  output.dispose();
});

