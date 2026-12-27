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
    bufferCreates: 0,
    async resume() { this.state = 'running'; },
    createGain() {
      const node = {
        kind: 'gain',
        gain: makeParam(1),
        connectedTo: [],
        connect(target) { this.connectedTo.push(target); target?.connections?.push?.(this); return target; },
        disconnect() {}
      };
      return node;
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
  remove(...names) { names.forEach(n => this.set.delete(n)); }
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
  let tag = null, id = null;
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

function toCamel(k) {
  return k.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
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
    this.focused = false;
    this._id = '';
    this._textContent = '';
    this._innerHTML = '';
    this.scrollTop = 0;
    this.scrollHeight = 120;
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
    // Populate minimal child nodes for selectors used by QualitySettings & UIManager
    const tagRegex = /<(\/?)([a-zA-Z0-9-]+)([^>]*)>/g;
    const stack = [this];
    let match;
    while ((match = tagRegex.exec(this._innerHTML)) !== null) {
      const [, closing, rawTag, attrs] = match;
      const tag = rawTag.toUpperCase();
      if (closing) {
        if (stack.length > 1) stack.pop();
        continue;
      }
      const el = this.ownerDocument.createElement(tag);
      for (const am of attrs.matchAll(/([a-zA-Z0-9_-]+)(?:="([^"]*)")?/g)) {
        const key = am[1], val = am[2] ?? '';
        el.setAttribute(key, val);
        if (key === 'id') el.id = val;
        else if (key === 'class') el.className = val;
        else if (key === 'value') el.value = val;
        else if (key === 'checked') el.checked = true;
        else if (key === 'hidden') el.hidden = true;
      }
      stack[stack.length - 1].appendChild(el);
      if (!/^(INPUT|BR|HR|IMG)$/i.test(tag) && !attrs.endsWith('/')) {
        stack.push(el);
      }
    }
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
  append(...nodes) { for (const n of nodes) this.appendChild(n); }
  add(node) { return this.appendChild(node); }
  remove() { const at = this.parentElement?.children.indexOf(this) ?? -1; if (at >= 0) this.parentElement.children.splice(at, 1); this.parentElement = null; }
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
  click() {
    if (this.disabled) return;
    this.dispatchEvent({ type: 'click' });
  }
  focus() {
    this.focused = true;
    if (this.ownerDocument) this.ownerDocument.activeElement = this;
  }
  closest(sel) {
    let cur = this;
    while (cur) {
      if (matchesSimpleSelector(cur, sel)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }
  matches(sel) {
    return sel.split(',').some(s => matchesSimpleSelector(this, s.trim()));
  }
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
  contains(node) {
    for (let cur = node; cur; cur = cur.parentElement) if (cur === this) return true;
    return false;
  }
  getClientRects() { return this.hidden ? [] : [{ width: 10, height: 10 }]; }
}

function installDomEnv() {
  const storage = createStorageMock();
  const docListeners = new Map();
  const winListeners = new Map();
  const doc = {
    hidden: false,
    pointerLockElement: null,
    activeElement: null,
    _byId: new Map(),
    createElement(tag) { return new MockElement(tag, doc); },
    createTextNode(text) { return { nodeType: 3, textContent: String(text ?? '') }; },
    getElementById(id) { return doc._byId.get(id) || null; },
    querySelector(sel) {
      return doc.body.querySelector(sel);
    },
    querySelectorAll(sel) {
      return doc.body.querySelectorAll(sel);
    },
    addEventListener(type, fn, capture) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push({ fn, capture: Boolean(capture) });
    },
    removeEventListener(type, fn) {
      const arr = docListeners.get(type);
      if (!arr) return;
      docListeners.set(type, arr.filter(item => item.fn !== fn));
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
      const list = [...(docListeners.get(event.type) || [])];
      for (const h of list.filter(x => x.capture)) {
        if (event._stoppedImmediate) break;
        h.fn(event);
      }
      for (const h of list.filter(x => !x.capture)) {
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
    location: { search: '?mode=identity', reload() {} },
    localStorage: storage,
    AudioContext: function () { return createAudioCtxMock(); },
    addEventListener(type, fn) { winListeners.set(type, fn); },
    matchMedia: () => ({ matches: false }),
    navigator: { vibrate: () => {} }
  };
  globalThis.location = globalThis.window.location;
  globalThis.matchMedia = globalThis.window.matchMedia;
  globalThis.devicePixelRatio = 1;
  globalThis.innerWidth = 1280;
  globalThis.innerHeight = 720;
  globalThis.Option = function (text, value) {
    const opt = doc.createElement('option');
    opt.textContent = text;
    opt.value = value ?? '';
    return opt;
  };
  try {
    Object.defineProperty(globalThis, 'navigator', {
      value: globalThis.window.navigator,
      configurable: true,
      writable: true
    });
  } catch {}
  return { doc, storage };
}

test('Static regression guards on main.js, QualitySettings.js, and CSS files', () => {
  const mainSrc = runtimeSource;
  assert.doesNotMatch(mainSrc, /showSubtitle\([^;]*\\\\n/, 'showSubtitle calls must not contain escaped \\\\n literals');
  assert.doesNotMatch(mainSrc, /soundManager\.muted\b/, 'main.js must read soundManager.isMuted, not soundManager.muted');
  assert.match(mainSrc, /function animate\(\)\s*\{\s*requestAnimationFrame\(animate\);/, 'animate() header must stay intact for browser QA');
  assert.match(mainSrc, /controller\.getZoneId\s*=/, 'controller.getZoneId must be wired');
  assert.match(mainSrc, /uiManager\.travelObjectiveResolver\s*=/, 'travelObjectiveResolver must be wired');
  assert.match(mainSrc, /uiManager\.showEvidenceToast/, 'evidence toast must be wired');
  const phoneStart = mainSrc.indexOf("interactable.type === 'office_phone_316'");
  const phoneEnd = mainSrc.indexOf("interactable.type === 'story_phone'", phoneStart);
  assert.ok(phoneStart > 0 && phoneEnd > phoneStart);
  assert.doesNotMatch(mainSrc.slice(phoneStart, phoneEnd), /SECOND_1F_HILLSIDE/, 'dead SECOND_1F_HILLSIDE branch inside office_phone_316 handler must stay removed');

  const qsSrc = fs.readFileSync(path.join(PROTOTYPE_DIR, 'src/art/QualitySettings.js'), 'utf8');
  const selectIdx = qsSrc.indexOf('<select aria-label="畫質模式"');
  const volIdx = qsSrc.indexOf('id="audio-volume"');
  assert.ok(selectIdx > 0 && volIdx > selectIdx, '畫質模式 <select> must remain the first focusable control in settings drawer');

  const styleCss = fs.readFileSync(path.join(PROTOTYPE_DIR, 'style.css'), 'utf8');
  const mobileCss = fs.readFileSync(path.join(PROTOTYPE_DIR, 'mobile.css'), 'utf8');
  assert.doesNotMatch(styleCss, /image-set\(|@import\b/, 'style.css must not use image-set or @import');
  assert.doesNotMatch(mobileCss, /url\(|image-set\(|@import\b/, 'mobile.css must not use url(), image-set(), or @import');
});

test('SoundManager routes audio through masterGain, persists prefs, and synthesizes surface footsteps & torch SFX', async () => {
  const { storage } = installDomEnv();
  const { SoundManager } = await import('../src/audio/SoundManager.js');
  const sm = new SoundManager();
  sm.ctx = createAudioCtxMock();
  sm.userUnlocked = true;
  sm.ensureMasterGain();

  assert.ok(sm.masterGain, 'masterGain must be created');
  assert.equal(sm.destinationNode, sm.masterGain, 'destinationNode must resolve to masterGain');
  assert.ok(sm.ctx.destination.connections.includes(sm.masterGain), 'masterGain must connect to ctx.destination');

  sm.setMasterVolume(0.4);
  assert.equal(sm.masterVolume, 0.4);
  sm.setMuted(true);
  assert.equal(sm.isMuted, true);
  assert.equal(sm.masterGain.gain.value, 0);
  sm.setMuted(false);
  assert.equal(sm.isMuted, false);
  assert.equal(sm.masterGain.gain.value, 0.4);
  const saved = JSON.parse(storage.getItem('IdentityLoop_Audio_v1'));
  assert.deepEqual(saved, { volume: 0.4, muted: false });

  const oscBefore = sm.ctx.oscillators.length;
  sm.playTorchToggle(true);
  sm.playTorchToggle(false);
  assert.equal(sm.ctx.oscillators.length, oscBefore + 4, 'playTorchToggle should synthesize 2 clicks per toggle');

  sm.playFootstep('skybridge', true);
  const skybridgeOsc = sm.ctx.oscillators[sm.ctx.oscillators.length - 1];
  sm.playFootstep('b2_archive', false);
  const b2Osc = sm.ctx.oscillators[sm.ctx.oscillators.length - 1];
  assert.ok(skybridgeOsc.frequency.value < b2Osc.frequency.value || skybridgeOsc.connectedTo.length > 0);
  assert.ok(sm.footstepNoiseBuffer, 'footstep noise buffer should be cached');
  const bufCreatesAfterSecond = sm.ctx.bufferCreates;
  sm.playFootstep('first_campus_3f', false);
  assert.equal(sm.ctx.bufferCreates, bufCreatesAfterSecond, 'footstep noise buffer must be reused instead of rebuilt per step');
});

test('QualitySettings sets 60 FPS quality preset, skips unnecessary throttling at 60 FPS, and keeps DOM focus order', async () => {
  const { doc } = installDomEnv();
  const { QUALITY_PRESETS, QualitySettings } = await import('../src/art/QualitySettings.js');

  assert.equal(QUALITY_PRESETS.quality.targetFPS, 60);
  let renders = 0;
  let pixelRatio = 1;
  const renderer = {
    domElement: doc.createElement('canvas'),
    shadowMap: { enabled: false },
    info: { autoReset: true, reset() {}, render: { calls: 0, triangles: 0 } },
    getPixelRatio() { return pixelRatio; },
    setPixelRatio(v) { pixelRatio = v; },
    setSize() {},
    render() { renders += 1; }
  };
  const composer = { setPixelRatio() {}, setSize() {}, render() { renders += 1; } };
  const qs = new QualitySettings(renderer, composer);

  qs.apply('quality');
  assert.equal(qs.render(1000), true);
  assert.equal(qs.render(1016), true, '60 FPS quality preset must render at 16ms cadence without artificial 30 FPS skip');

  // 30 FPS on a desktop screen is a motion-sickness trigger: the Performance
  // preset no longer holds a mouse-and-keyboard player to it.
  const { comfort } = await import('../src/player/ComfortSettings.js');
  comfort.reset();
  qs.apply('performance');
  assert.equal(QUALITY_PRESETS.performance.targetFPS, 30);
  assert.equal(qs.frameCap(), 0, 'desktop Performance preset must not be capped unless the player asks');
  qs.lastRender = 2000;
  assert.equal(qs.render(2016), true, 'desktop Performance preset must render at 16ms cadence');

  // A phone on the Performance preset keeps the battery-saving 30 FPS cadence.
  qs.coarse = true;
  qs.apply('performance');
  assert.equal(qs.frameCap(), 30);
  qs.lastRender = 2000;
  assert.equal(qs.render(2016), false, '30 FPS performance preset must still throttle 16ms frames on a phone');
  assert.equal(qs.render(2034), true, 'the phone preset renders again once a 30 FPS interval has passed');
  qs.coarse = false;

  // An explicit limit chosen in the comfort settings wins on any device.
  comfort.set('frameCap', '30');
  qs.lastRender = 3000;
  assert.equal(qs.render(3016), false, 'a chosen 30 FPS limit must throttle 16ms frames');
  comfort.set('frameCap', 'off');
  qs.coarse = true;
  qs.lastRender = 4000;
  assert.equal(qs.render(4016), true, 'a player who lifts the limit is not throttled, even on a phone');
  qs.coarse = false;
  comfort.reset();

  // The view cannot be turned while the drawer is open: a press outside it, or
  // Esc, puts it away, while a press on one of its own controls keeps it open.
  const drawer = doc.getElementById('quality-settings');
  drawer.open = true;
  doc.dispatchEvent({ type: 'pointerdown', target: drawer.querySelector('#comfort-fov') });
  assert.equal(drawer.open, true, 'a press inside the settings drawer must keep it open');
  doc.dispatchEvent({ type: 'pointerdown', target: renderer.domElement });
  assert.equal(drawer.open, false, 'a press on the game view must close the settings drawer');
  drawer.open = true;
  doc.dispatchEvent({ type: 'keydown', key: 'KeyW', code: 'KeyW' });
  assert.equal(drawer.open, true, 'walking keys must not close the settings drawer');
  doc.dispatchEvent({ type: 'keydown', key: 'Escape', code: 'Escape' });
  assert.equal(drawer.open, false, 'Esc must close the settings drawer');

  const controls = doc.getElementById('quality-settings').querySelectorAll('select, input, button');
  assert.equal(controls[0].tagName, 'SELECT', '畫質模式 select must remain first focusable control');
  for (const id of ['comfort-fov', 'comfort-crosshair', 'comfort-vignette', 'comfort-staticPaint', 'comfort-cameraShake', 'comfort-sprintFov', 'comfort-invertY', 'comfort-frameCap', 'comfort-reset']) {
    assert.ok(doc.getElementById(id), `Expected comfort control #${id} inside #quality-settings`);
  }
  for (const id of ['audio-volume', 'audio-mute', 'look-sensitivity', 'reduce-headbob']) {
    assert.ok(doc.getElementById(id), `Expected control #${id} inside #quality-settings`);
  }
});

test('FPSController suppresses wall-blocked footsteps, scales sensitivity, toggles head-bob, and zooms smoothly', async () => {
  const { doc } = installDomEnv();
  const { soundManager } = await import('../src/audio/SoundManager.js');
  const {
    FPSController,
    BASE_MOUSE_SENSITIVITY,
    BASE_DRAG_SENSITIVITY,
    BASE_TOUCH_SENSITIVITY,
    BASE_ZOOM_FOV
  } = await import('../src/player/FPSController.js');

  const footsteps = [];
  const origFootstep = soundManager.playFootstep.bind(soundManager);
  soundManager.playFootstep = (zoneId, sprinting) => { footsteps.push({ zoneId, sprinting }); };

  try {
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 100);
    const canvas = doc.createElement('canvas');
    const floorMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.updateMatrixWorld(true);
    const wallBox = new THREE.Box3(new THREE.Vector3(-2, 0, 0.1), new THREE.Vector3(2, 3, 0.45));
    const ctrl = new FPSController(camera, canvas, [wallBox], [], [floorMesh]);
    ctrl.yaw = 0;
    ctrl.position.set(0, ctrl.eyeHeight, 0.8);
    ctrl.getZoneId = () => 'skybridge';

    // Wall-blocked forward movement (towards -Z where z + (-0.35 radius) = 0.45) should emit zero footsteps
    ctrl.keys.forward = true;
    for (let i = 0; i < 40; i += 1) ctrl.update(0.05);
    assert.equal(footsteps.length, 0, 'blocked wall-grinding movement must not trigger footsteps');

    // Open movement triggers zone-specific footsteps
    ctrl.keys.forward = false;
    ctrl.colliders = [];
    ctrl.velocity.set(0, 0, 0);
    ctrl.keys.backward = true;
    ctrl.keys.shift = true;
    for (let i = 0; i < 35; i += 1) ctrl.update(0.05);
    assert.ok(footsteps.length > 0, 'unobstructed movement must trigger footsteps');
    assert.deepEqual(footsteps[0], { zoneId: 'skybridge', sprinting: true });

    // Sensitivity scaling
    ctrl.setSensitivityScale(1.5);
    assert.ok(Math.abs(ctrl.mouseSensitivity - BASE_MOUSE_SENSITIVITY * 1.5) < 1e-9);
    assert.ok(Math.abs(ctrl.dragSensitivity - BASE_DRAG_SENSITIVITY * 1.5) < 1e-9);
    assert.ok(Math.abs(ctrl.touchSensitivity - BASE_TOUCH_SENSITIVITY * 1.5) < 1e-9);

    // Reduce head bob
    ctrl.setReduceHeadBob(true);
    ctrl.update(0.05);
    assert.equal(ctrl.bobOffset, 0, 'reduceHeadBob=true must keep bobOffset at 0');

    // Focus-inspect zoom & look scaling + reset
    ctrl.keys.backward = false;
    ctrl.zooming = true;
    for (let i = 0; i < 25; i += 1) ctrl.update(0.05);
    assert.ok(camera.fov < 50 && camera.fov >= BASE_ZOOM_FOV - 0.1, `zooming should narrow camera.fov toward ${BASE_ZOOM_FOV}, got ${camera.fov}`);

    const yawBeforeUnzoomed = ctrl.yaw;
    ctrl.lookBy(100, 0, 0.001);
    const zoomedDelta = Math.abs(ctrl.yaw - yawBeforeUnzoomed);
    assert.ok(zoomedDelta < 0.1, 'lookBy should scale angular speed down while zoomed in');

    ctrl.resetInput();
    assert.equal(camera.fov, 68, 'resetInput must immediately restore baseFov');
  } finally {
    soundManager.playFootstep = origFootstep;
  }
});

test('UIManager supports transcript history, dialogue Space/Enter advance, filtered journal, toast, and smart travel', async () => {
  const { doc } = installDomEnv();
  const ids = [
    'interaction-prompt', 'crosshair', 'subtitle-box', 'subtitle-speaker', 'subtitle-text',
    'subtitle-portrait', 'subtitle-progress', 'subtitle-next',
    'workstation-modal', 'duty-log-modal', 'locker-modal', 'office302-modal', 'inspect302-modal',
    'archive-modal', 'poster-modal', 'memory-modal', 'identity-matrix-modal', 'anomaly-modal',
    'journal-modal', 'journal-loop-count', 'journal-tabs', 'journal-tab-notes',
    'journal-tab-transcript', 'journal-filters', 'journal-notes', 'btn-close-journal',
    'bed33-modal', 'story-choice-modal', 'final-handoff-modal', 'elevator-cutscene',
    'elevator-status-text', 'debug-panel', 'evidence-toast',
    'his-account', 'his-password', 'his-login-status', 'his-handoff-content', 'btn-his-login',
    'locker-code', 'locker-status', 'locker-contents', 'btn-unlock-locker',
    'office302-code', 'office302-status', 'btn-unlock-302',
    'final-employee-id', 'final-handoff-status', 'btn-submit-final-handoff'
  ];
  for (const id of ids) {
    const tag = id.startsWith('btn-') || id.startsWith('journal-tab-') ? 'button'
      : /^(his-account|his-password|locker-code|office302-code|final-employee-id)$/.test(id) ? 'input'
      : 'div';
    const el = doc.createElement(tag);
    el.id = id;
    doc.body.appendChild(el);
  }
  const hudTime = doc.createElement('div');
  hudTime.className = 'hud-time';
  doc.body.appendChild(hudTime);
  const subAction = doc.createElement('div');
  subAction.className = 'subtitle-action';
  doc.getElementById('subtitle-box').appendChild(subAction);
  doc.getElementById('journal-tab-notes').dataset.journalTab = 'notes';
  doc.getElementById('journal-tab-transcript').dataset.journalTab = 'transcript';
  const tabsParent = doc.getElementById('journal-tabs');
  tabsParent.append(doc.getElementById('journal-tab-notes'), doc.getElementById('journal-tab-transcript'));
  const elevArrow = doc.createElement('span'); elevArrow.className = 'floor-arrow';
  const elevDigit = doc.createElement('span'); elevDigit.className = 'floor-digit';
  doc.getElementById('elevator-cutscene').append(elevArrow, elevDigit);
  for (const cls of ['kbd', 'prompt-label', 'small']) {
    const child = doc.createElement(cls === 'prompt-label' ? 'span' : cls);
    if (cls === 'prompt-label') child.className = 'prompt-label';
    doc.getElementById('interaction-prompt').appendChild(child);
  }

  const { UIManager } = await import('../src/ui/UIManager.js');
  const listeners = [];
  const fakeGameState = {
    gameTime: '01:20',
    getDisplayTime: () => '01:20',
    getFlag: () => false,
    isTaskComplete: () => true,
    areRequiredTasksComplete: () => true,
    addListener: fn => listeners.push(fn)
  };
  const ui = new UIManager(fakeGameState);

  // 1. Enter submit on modals
  for (const [inputId, btnId] of [
    ['locker-code', 'btn-unlock-locker'],
    ['office302-code', 'btn-unlock-302'],
    ['his-password', 'btn-his-login'],
    ['final-employee-id', 'btn-submit-final-handoff']
  ]) {
    let clicked = 0;
    doc.getElementById(btnId).onclick = () => { clicked += 1; };
    doc.getElementById(inputId).dispatchEvent({ type: 'keydown', key: 'Enter' });
    assert.equal(clicked, 1, `Pressing Enter in #${inputId} must submit #${btnId}`);
  }

  // 2. Dialogue recording + Space advance + subtitle box click + transcript tab
  let finished = false;
  ui.showDialogue([
    { speaker: '警衛', text: '第一句證詞' },
    { speaker: '值班醫師', text: '第二句回應' }
  ], () => { finished = true; });
  assert.equal(ui.dialogueHistory.length, 1);
  assert.equal(doc.getElementById('subtitle-box').classList.contains('dialogue-clickable'), true);
  doc.dispatchEvent({ type: 'keydown', code: 'Space', repeat: false, target: doc.body });
  assert.equal(ui.dialogueHistory.length, 2);
  doc.getElementById('subtitle-box').click();
  assert.equal(finished, true, 'clicking subtitle box should advance final dialogue line');

  // 3. Structured journal filters + transcript switch
  ui.openJournal(['筆記 A', '筆記 B', '筆記 C'], {
    metaText: '　·　已找回記憶 2 / 4',
    structuredEntries: [
      { text: '筆記 A', group: 'main', groupLabel: '主線記憶' },
      { text: '筆記 B', group: 'witness', groupLabel: '證人與約定' },
      { text: '筆記 C', group: 'field', groupLabel: '現場搜證' }
    ]
  });
  assert.match(doc.getElementById('journal-loop-count').textContent, /已找回記憶 2 \/ 4/);
  assert.equal(doc.getElementById('journal-filters').hidden, false);
  assert.equal(doc.getElementById('journal-notes').querySelectorAll('.journal-note').length, 3);
  doc.getElementById('journal-filters').querySelector('[data-journal-filter="witness"]').click();
  assert.equal(doc.getElementById('journal-notes').querySelectorAll('.journal-note').length, 1);
  doc.getElementById('journal-tab-transcript').click();
  assert.equal(doc.getElementById('journal-notes').querySelectorAll('.journal-transcript-item').length, 2);

  // 4. Evidence toast + loop_reset clear
  ui.showEvidenceToast('監視器室記錄');
  assert.equal(doc.getElementById('evidence-toast').hidden, false);
  assert.match(doc.getElementById('evidence-toast').textContent, /監視器室記錄/);
  listeners.forEach(fn => fn('loop_reset'));
  assert.equal(doc.getElementById('evidence-toast').hidden, true);
  assert.equal(ui.dialogueHistory.length, 0);
  clearTimeout(ui.evidenceToastTimer);

  // 5. Smart travel objective highlight + number shortcut
  ui.travelObjectiveResolver = () => ({ zoneId: 'first_campus_2f', badge: '目前目標' });
  let selectedFloor = null;
  ui.openTravelSelector([
    { zoneId: 'first_campus_4f', floorNum: 4, label: '4F 急性病房' },
    { zoneId: 'first_campus_3f', floorNum: 3, label: '3F 值班辦公室' },
    { zoneId: 'first_campus_2f', floorNum: 2, label: '2F 急診室' }
  ], 'first_campus_3f', dest => { selectedFloor = dest.zoneId; }, 'elevator');

  const btn2f = doc.querySelector('[data-floor="first_campus_2f"]');
  assert.ok(btn2f.classList.contains('travel-target'), 'target floor button should get travel-target class');
  assert.ok(btn2f.querySelector('.travel-objective-badge'), 'target floor button should show objective badge');
  const cleanLabelSpan = btn2f.querySelectorAll('span').find(s => s.textContent === '2F 急診室');
  assert.ok(cleanLabelSpan, 'exact clean label <span>2F 急診室</span> must be preserved');

  // The number on every button is its floor, and the key with that number goes there.
  for (const floor of [2, 3, 4]) assert.equal(doc.querySelector(`[data-floor="first_campus_${floor}f"]`).querySelector('.travel-key').textContent, String(floor));
  assert.equal(elevDigit.textContent, '3F', 'the display shows where the lift stands');
  doc.dispatchEvent({ type: 'keydown', key: '1', repeat: false, target: doc.body });
  assert.notEqual(ui.elevatorCutscene.dataset.travelling, 'true', 'there is no first floor on this panel');
  doc.dispatchEvent({ type: 'keydown', key: '3', repeat: false, target: doc.body });
  assert.notEqual(ui.elevatorCutscene.dataset.travelling, 'true', 'it stands there already');
  doc.dispatchEvent({ type: 'keydown', key: '2', repeat: false, target: doc.body });
  assert.equal(ui.elevatorCutscene.dataset.travelling, 'true', 'pressing 2 goes to the second floor');
  assert.match(doc.getElementById('elevator-status-text').textContent, /3F → 2F/);
  clearTimeout(ui.travelTimer);
  ui.elevatorCutscene.dataset.travelling = 'false';
  ui.closeTravelSelector();
  assert.equal(selectedFloor, null); // timer cleared cleanly without hanging test process
});

test('IdentityLoopPanel renders 4-night ledger for good/bad ends, allows Esc defer on M9, and sanitizes [object Object]', async () => {
  const { doc } = installDomEnv();
  const panel = doc.createElement('div');
  panel.id = 'identity-loop-panel';
  panel.className = 'identity-loop-panel';
  const detail = doc.createElement('div');
  detail.setAttribute('data-identity-detail', '');
  const choices = doc.createElement('div');
  choices.setAttribute('data-identity-choices', '');
  panel.append(detail, choices);
  doc.body.appendChild(panel);

  const { IdentityLoopPanel } = await import('../src/ui/IdentityLoopPanel.js');
  let deferred = 0;
  const fakeManager = {
    currentIdentity: 'ZHANG',
    currentRouteStep: 'M9',
    metaSave: { completedGoodEnds: ['ZHANG', 'CHEN'] },
    runSave: {
      identity: 'ZHANG',
      runEnded: false,
      evidence: { 'bad:obj': { id: 'found:obj', summary: '筆記 [object Object] 殘頁' } }
    },
    startNewRun() {}
  };
  const p = new IdentityLoopPanel(fakeManager);
  p.deferM9 = () => { deferred += 1; };

  // Good end ledger
  p.showEnding({ type: 'GOOD_END', identity: 'ZHANG' });
  const goodSlots = detail.querySelectorAll('.identity-ledger-slot');
  assert.equal(goodSlots.length, 4);
  assert.match(goodSlots[0].textContent, /✓ 張守恆/);
  assert.match(goodSlots[1].textContent, /夜班記憶 #2 · 尚未找回/);
  assert.match(goodSlots[3].textContent, /✓ 陳柏勳/);

  // Wrong-memory bad end also shows archive ledger!
  p.showEnding({ type: 'WRONG_MEMORY_BAD_END' });
  const badSlots = detail.querySelectorAll('.identity-ledger-slot');
  assert.equal(badSlots.length, 4, 'ending ledger must also render on WRONG_MEMORY_BAD_END');

  // Nothing of the night is lost by a wrong name: the way back stands first.
  assert.match(detail.textContent, /回到 316，再簽一次/);

  // Old evidence texts never reach the sign-out: beside the question lie tonight's notes. Esc
  // first puts an open paper away, then steps back from the terminal.
  p.openM9({ onCommit() {}, onDefer() {} });
  assert.doesNotMatch(choices.textContent, /\[object Object\]/);
  assert.match(choices.textContent, /夜間值班簽退單/);
  assert.equal(choices.querySelectorAll('.so-choice').length, 4, 'one question, four places');
  assert.equal(choices.querySelectorAll('.so-sheet').length, 0, 'nothing has to be closed first');
  assert(p.signOut.proof.length > 0, 'an older shift still has notes to lie beside it');
  choices.querySelector('.so-papers-open').click();
  assert(choices.querySelector('.so-papers-close'), 'the papers can be read again');
  doc.dispatchEvent({ type: 'keydown', code: 'Escape', defaultPrevented: false, target: doc.body });
  assert.equal(choices.querySelector('.so-papers-close'), null);
  assert.equal(deferred, 0, 'the first Escape only puts the papers away');
  doc.dispatchEvent({ type: 'keydown', code: 'Escape', defaultPrevented: false, target: doc.body });
  assert.equal(deferred, 1, 'Escape on M9 screen should invoke deferM9()');
});
