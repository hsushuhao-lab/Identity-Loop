// Motion comfort and "the mouse still turns the view after a panel closes".
// Pure Node: a small event-target DOM stands in for the browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

// ---------------------------------------------------------------- fake DOM
function eventTarget(extra = {}) {
  const listeners = [];
  return Object.assign({
    listeners,
    addEventListener(type, fn, options) { listeners.push({ type, fn, capture: options === true || Boolean(options?.capture) }); },
    removeEventListener(type, fn) { const at = listeners.findIndex(l => l.type === type && l.fn === fn); if (at >= 0) listeners.splice(at, 1); },
    run(type, event, capture) { for (const l of listeners.filter(l => l.type === type && l.capture === capture)) l.fn(event); }
  }, extra);
}
function classList() {
  const set = new Set();
  return { set, add: (...n) => n.forEach(x => set.add(x)), remove: (...n) => n.forEach(x => set.delete(x)), contains: n => set.has(n),
    toggle(name, on) { const next = on === undefined ? !set.has(name) : Boolean(on); if (next) set.add(name); else set.delete(name); return next; } };
}
// kind: 'canvas' | 'hud' (passive text) | 'button' | 'range' | 'text'
function element(kind, extra = {}) {
  const el = eventTarget({
    kind, hiddenNow: false, blurred: 0,
    closest(selector) {
      if (kind === 'hud' || kind === 'canvas') return null;
      const tag = kind === 'range' || kind === 'text' ? 'input' : kind;
      return selector.split(',').some(part => part.trim() === tag) ? el : null;
    },
    matches(selector) {
      if (kind === 'text') return /input:not/.test(selector) || /(^|,)input(,|$)/.test(selector);
      if (kind === 'range') return /(^|,)input(,|$)/.test(selector);
      return false;
    },
    checkVisibility() { return !el.hiddenNow; },
    setPointerCapture() {}, releasePointerCapture() {}, hasPointerCapture: () => false,
    blur() { el.blurred++; if (globalThis.document.activeElement === el) globalThis.document.activeElement = globalThis.document.body; },
    ...extra
  });
  return el;
}

const KEYS = ['document', 'window', 'matchMedia', 'MutationObserver', 'innerWidth', 'innerHeight'];
async function world(run, { reducedMotion = false, coarse = false } = {}) {
  const saved = Object.fromEntries(KEYS.map(key => [key, globalThis[key]]));
  const doc = eventTarget({ hidden: false, pointerLockElement: null });
  doc.body = Object.assign(element('hud'), { classList: classList(), append() {} });
  doc.activeElement = doc.body;
  doc.querySelector = () => null;
  doc.querySelectorAll = () => [];
  doc.createElement = () => Object.assign(element('hud'), { classList: classList(), style: {}, setAttribute() {}, remove() {},
    querySelector: () => Object.assign(element('button'), { classList: classList(), style: {}, setAttribute() {} }) });
  doc.exitPointerLock = function () {
    if (!doc.pointerLockElement) return;
    doc.pointerLockElement = null;
    doc.run('pointerlockchange', {}, false);
  };
  const win = eventTarget();
  Object.assign(globalThis, {
    document: doc, window: win, innerWidth: 1280, innerHeight: 720,
    matchMedia: query => ({ matches: /reduced-motion/.test(query) ? reducedMotion : /any-pointer: fine/.test(query) ? !coarse : /coarse/.test(query) ? coarse : false, addEventListener() {}, removeEventListener() {} }),
    MutationObserver: class { observe() {} disconnect() {} }
  });
  const { FPSController, PLAYER_WALK_SPEED, PLAYER_SPRINT_SPEED, SPRINT_FOV_KICK } = await import('../src/player/FPSController.js');
  const { soundManager } = await import('../src/audio/SoundManager.js');
  soundManager.ensureRunning = async () => {};
  soundManager.playFootstep = () => {};

  const canvas = Object.assign(element('canvas'), { clientWidth: 1280, clientHeight: 720, requests: 0, grant: true,
    requestPointerLock() {
      canvas.requests++;
      if (!canvas.grant) { doc.run('pointerlockerror', {}, false); return undefined; }
      doc.pointerLockElement = canvas;
      doc.run('pointerlockchange', {}, false);
      return undefined;
    } });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  floor.rotation.x = -Math.PI / 2; floor.updateMatrixWorld(true);
  const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 100);
  const controller = new FPSController(camera, canvas, [], [], [floor]);
  controller.position.set(0, 1.7, 0); controller.yaw = 0;
  let blocked = false;
  controller.mouseLookBlocked = () => blocked;
  controller.dialogueOpen = () => false;

  // Capture on the way down, the target itself, then bubble through document and window.
  const fire = async (type, target, init = {}) => {
    const event = { type, target, button: 0, buttons: 0, pointerType: 'mouse', prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {}, ...init };
    doc.run(type, event, true);
    if (target && target !== doc && target.run) { target.run(type, event, true); target.run(type, event, false); }
    doc.run(type, event, false);
    win.run(type, event, false);
    await new Promise(resolve => setTimeout(resolve, 2)); // microtasks and zero-delay timers
    return event;
  };
  const press = async (target, init) => { await fire('pointerdown', target, init); await fire('mousedown', target, init); await fire('mouseup', target, init); return fire('click', target, init); };
  const browserEsc = () => { doc.pointerLockElement = null; doc.run('pointerlockchange', {}, false); };
  const frames = (seconds, dt = 1 / 60) => { for (let t = 0; t < seconds - 1e-9; t += dt) controller.update(dt); };

  try {
    await run({ doc, win, canvas, camera, controller, fire, press, browserEsc, frames, setBlocked: value => { blocked = value; },
      PLAYER_WALK_SPEED, PLAYER_SPRINT_SPEED, SPRINT_FOV_KICK, FPSController });
  } finally {
    for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  }
}
const storage = (initial = {}) => { const map = new Map(Object.entries(initial)); return { map, getItem: key => map.has(key) ? map.get(key) : null, setItem: (key, value) => map.set(key, String(value)), removeItem: key => map.delete(key) }; };

// ------------------------------------------------- A. the view after a panel
test('a choice panel that frees the cursor itself gets the lock back on the click that closes it', () => world(async w => {
  await w.press(w.canvas);
  assert.equal(w.controller.isLocked, true, 'a click on the view locks the mouse');
  // UIManager.openStoryChoice: releases the cursor directly and never touches controller.enabled.
  document.exitPointerLock();
  w.setBlocked(true);
  assert.equal(w.controller.isLocked, false);
  assert.equal(w.controller.resumeLock, true, 'a release made by code is owed back to the player');
  assert.equal(w.controller.prefersDrag, false, 'a release made by code is not the player asking for the cursor');
  const before = w.canvas.requests;
  const button = element('button');
  button.addEventListener('click', () => w.setBlocked(false)); // the choice closes its panel
  await w.press(button);
  assert.equal(w.controller.isLocked, true, 'the closing click restores mouse look');
  assert.equal(w.canvas.requests, before + 1, 'one lock request, not a burst');
}));

test('a panel closed from the keyboard, or by a timer, also returns the lock', () => world(async w => {
  await w.press(w.canvas);
  document.exitPointerLock(); w.setBlocked(true);
  const button = element('button');
  w.doc.addEventListener('keydown', event => { if (event.code === 'Enter') w.setBlocked(false); });
  await w.fire('keydown', button, { code: 'Enter' });
  assert.equal(w.controller.isLocked, true, 'Enter on the choice restores mouse look');

  document.exitPointerLock(); w.setBlocked(true);
  w.frames(1);
  assert.equal(w.controller.isLocked, false, 'no lock while the panel is still open');
  w.setBlocked(false); // closes on its own, no click and no key
  w.frames(1);
  assert.equal(w.controller.isLocked, true, 'the frame loop retries for panels that close on a timer');
}));

test('a refused lock is retried on the next press, and stops nagging after three timer tries', () => world(async w => {
  await w.press(w.canvas);
  document.exitPointerLock(); w.setBlocked(true); w.setBlocked(false);
  w.canvas.grant = false;
  const before = w.canvas.requests;
  w.frames(4);
  assert.equal(w.canvas.requests - before, 3, 'the timer gives up after three refusals');
  assert.equal(w.controller.isLocked, false);
  w.canvas.grant = true;
  await w.fire('pointerdown', w.canvas);
  assert.equal(w.controller.isLocked, true, 'the next press on the view takes the lock');
}));

test('the browser Esc leaves the cursor free, shows the hint, and a click anywhere on the view locks again', () => world(async w => {
  await w.press(w.canvas);
  w.browserEsc();
  assert.equal(w.controller.prefersDrag, true);
  assert.equal(w.controller.resumeLock, false);
  w.frames(1);
  assert.equal(w.controller.isLocked, false, 'Esc is respected: no automatic re-lock');
  assert.equal(document.body.classList.contains('look-released'), true, 'the player is told the mouse is free');

  await w.press(element('button'));
  assert.equal(w.controller.isLocked, false, 'a press on a control does not grab the mouse');

  // The task list covers part of the view. Its text is not a control.
  await w.press(element('hud'));
  assert.equal(w.controller.isLocked, true, 'a press on passive HUD text locks like a press on the view');
  assert.equal(document.body.classList.contains('look-released'), false);
}));

test('dragging turns the view whenever the mouse is not locked, from the view or from passive HUD', () => world(async w => {
  for (const surface of [w.canvas, element('hud')]) {
    const yaw = w.controller.yaw;
    await w.fire('mousedown', surface);
    await w.fire('mousemove', surface, { buttons: 1, movementX: 60, movementY: 0, clientX: 700, clientY: 300 });
    await w.fire('mouseup', surface);
    assert.ok(w.controller.yaw < yaw - 0.05, 'a drag to the right turns right');
    await w.fire('click', surface);
    assert.equal(w.controller.isLocked, false, 'the click that ends a drag does not grab the mouse');
  }
  const yaw = w.controller.yaw;
  await w.fire('mousedown', element('button'));
  await w.fire('mousemove', w.canvas, { buttons: 1, movementX: 60, movementY: 0 });
  assert.equal(w.controller.yaw, yaw, 'a drag that starts on a control does not turn the view');
}));

test('a panel that opens while the mouse is still locked gets the cursor, and the lock comes back after it', () => world(async w => {
  await w.press(w.canvas);
  w.setBlocked(true); // e.g. a <dialog> shown by code that forgot the cursor
  w.frames(0.5);
  assert.equal(document.pointerLockElement, null, 'the cursor is freed for the panel');
  assert.equal(w.controller.resumeLock, true);
  w.setBlocked(false);
  w.frames(0.5);
  assert.equal(w.controller.isLocked, true);
}));

test('focus left on a button that is no longer shown is dropped; a visible control keeps it', () => world(async w => {
  const gone = element('button'); gone.hiddenNow = true;
  document.activeElement = gone;
  w.frames(0.5);
  assert.equal(gone.blurred, 1, 'a hidden choice button must not keep Space and Enter');
  const shown = element('button');
  document.activeElement = shown;
  w.frames(0.5);
  assert.equal(shown.blurred, 0, 'keyboard users keep focus on controls that are on screen');
  // While a panel is open its own focus is never touched.
  gone.blurred = 0; document.activeElement = gone; w.setBlocked(true);
  w.frames(0.5);
  assert.equal(gone.blurred, 0);
}));

test('arrow keys on a slider adjust the slider; text fields keep every key; the view gets them back afterwards', () => world(async w => {
  const slider = element('range'), field = element('text');
  const down = await w.fire('keydown', slider, { code: 'ArrowRight' });
  assert.equal(w.controller.keys.right, false, 'ArrowRight on a slider must not strafe');
  assert.equal(down.prevented, false, 'the slider keeps its default arrow behaviour');
  await w.fire('keydown', slider, { code: 'ArrowUp' });
  assert.equal(w.controller.keys.forward, false);
  await w.fire('keydown', field, { code: 'KeyW' });
  assert.equal(w.controller.keys.forward, false, 'typing W in a text field must not walk');
  const walk = await w.fire('keydown', document.body, { code: 'ArrowUp' });
  assert.equal(w.controller.keys.forward, true, 'with no control focused, ArrowUp walks');
  assert.equal(walk.prevented, true);
  await w.fire('keyup', document.body, { code: 'ArrowUp' });
  assert.equal(w.controller.keys.forward, false);
}));

test('a phone without any fine pointer never loses its on-screen controls to mouse-like events', async () => {
  const { TouchControls } = await import('../src/player/TouchControls.js');
  await world(async w => {
    const touch = new TouchControls(w.controller, { blocked: () => false, inspect() {}, journal() {}, continueDialogue() {}, hasDialogue: () => false });
    try {
      touch.setActive(true);
      await w.press(w.canvas);
      await w.fire('pointermove', w.canvas, { movementX: 30, movementY: 12 });
      assert.equal(w.controller.touchMode, true, 'synthetic mouse events on a touch-only device keep touch mode');
      assert.equal(document.body.classList.contains('touch-mode'), true);
    } finally { touch.dispose?.(); }
  }, { coarse: true });
});

test('touch mode ends as soon as the mouse is used again, and never from a touch or a resting mouse', async () => {
  const { TouchControls } = await import('../src/player/TouchControls.js');
  await world(async w => {
    const touch = new TouchControls(w.controller, { blocked: () => false, inspect() {}, journal() {}, continueDialogue() {}, hasDialogue: () => false });
    try {
      assert.equal(w.controller.touchMode, false, 'a mouse-and-keyboard device starts in mouse mode');
      touch.setActive(true); // what a finger on the view does
      assert.equal(w.controller.touchMode, true);
      await w.press(w.canvas);
      assert.equal(w.controller.touchMode, false, 'a mouse press leaves touch mode');
      assert.equal(w.controller.isLocked, true, 'and the same click locks the mouse');
      assert.equal(document.body.classList.contains('touch-mode'), false);

      w.browserEsc();
      touch.setActive(true);
      await w.fire('pointermove', w.canvas, { movementX: 1, movementY: 0 });
      assert.equal(w.controller.touchMode, true, 'sensor jitter under two pixels is not the player reaching for the mouse');
      await w.fire('pointerdown', w.canvas, { pointerType: 'touch', pointerId: 4, clientX: 900, clientY: 300 });
      await w.fire('pointermove', w.canvas, { pointerType: 'touch', pointerId: 4, clientX: 930, clientY: 300, movementX: 30, movementY: 0 });
      assert.equal(w.controller.touchMode, true, 'touch input never ends touch mode');
      await w.fire('pointermove', w.canvas, { movementX: 9, movementY: 4 });
      assert.equal(w.controller.touchMode, false, 'a real mouse movement leaves touch mode');
      // Dragging works straight away.
      const yaw = w.controller.yaw;
      assert.ok(Number.isFinite(yaw));
      await w.fire('mousedown', w.canvas);
      await w.fire('mousemove', w.canvas, { buttons: 1, movementX: 40, movementY: 0 });
      assert.ok(w.controller.yaw < yaw, 'the mouse drags the view again');
    } finally { touch.dispose(); }
  });
});

// ------------------------------------------------------- B. motion comfort
test('comfort defaults are the comfortable values and survive storage, bad data and reset', async () => {
  const { ComfortSettings, COMFORT_DEFAULTS, COMFORT_STORAGE_KEY, FOV_RANGE, sanitizeComfort, COMFORT_FIELDS } = await import('../src/player/ComfortSettings.js');
  assert.deepEqual({ ...COMFORT_DEFAULTS }, { fov: 75, headBob: false, cameraShake: false, sprintFov: false, crosshair: true, vignette: true, staticPaint: true, invertY: false, frameCap: 'auto' });
  assert.deepEqual({ min: FOV_RANGE.min, max: FOV_RANGE.max }, { min: 60, max: 95 });
  for (const key of Object.keys(COMFORT_DEFAULTS)) assert.ok(COMFORT_FIELDS.some(field => field.key === key), `settings row for ${key}`);
  for (const field of COMFORT_FIELDS) assert.match(field.label, /[\u4e00-\u9fff]/, 'labels are written for the player');

  assert.equal(sanitizeComfort({ fov: 300 }).fov, 95);
  assert.equal(sanitizeComfort({ fov: 10 }).fov, 60);
  assert.equal(sanitizeComfort({ fov: 'wide', headBob: 'yes', frameCap: '240' }).fov, 75);
  assert.equal(sanitizeComfort({ headBob: 'yes' }).headBob, false);
  assert.equal(sanitizeComfort({ frameCap: '240' }).frameCap, 'auto');

  const store = storage();
  const first = new ComfortSettings(store);
  const seen = [];
  first.subscribe((key, value) => seen.push(key + '=' + value));
  first.set('fov', 88); first.set('crosshair', false); first.set('frameCap', '60'); first.set('fov', 88);
  assert.deepEqual(seen, ['fov=88', 'crosshair=false', 'frameCap=60'], 'listeners hear each real change once');
  const second = new ComfortSettings(store);
  assert.equal(second.get('fov'), 88); assert.equal(second.get('crosshair'), false); assert.equal(second.get('frameCap'), '60');
  second.reset();
  assert.deepEqual(new ComfortSettings(store).values, { ...COMFORT_DEFAULTS });

  assert.deepEqual(new ComfortSettings(storage({ [COMFORT_STORAGE_KEY]: '{not json' })).values, { ...COMFORT_DEFAULTS }, 'a damaged entry falls back to comfort');
  assert.equal(new ComfortSettings(storage({ IdentityLoop_ReduceHeadBob_v1: '0' })).get('headBob'), true, 'an earlier explicit request for head bob is kept');
  assert.equal(new ComfortSettings(storage({ IdentityLoop_ReduceHeadBob_v1: '1' })).get('headBob'), false);
  assert.equal(new ComfortSettings({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }).set('fov', 80), 80, 'blocked storage still applies the value');
});

test('a desktop is never held to 30 FPS unless the player asks; a phone on Performance keeps its saving', async () => {
  const { resolveFrameCap } = await import('../src/player/ComfortSettings.js');
  assert.equal(resolveFrameCap('auto', { coarse: false, presetFPS: 30 }), 0);
  assert.equal(resolveFrameCap('auto', { coarse: false, presetFPS: 60 }), 0);
  assert.equal(resolveFrameCap('auto', { coarse: true, presetFPS: 30 }), 30);
  assert.equal(resolveFrameCap('auto', { coarse: true, presetFPS: 60 }), 0);
  assert.equal(resolveFrameCap('30', { coarse: false, presetFPS: 60 }), 30);
  assert.equal(resolveFrameCap('60', { coarse: true, presetFPS: 30 }), 60);
  assert.equal(resolveFrameCap('off', { coarse: true, presetFPS: 30 }), 0);
});

test('edge shading follows the player\'s own motion and is clear at rest', async () => {
  const { vignetteLevel } = await import('../src/player/ComfortSettings.js');
  assert.equal(vignetteLevel(0, 0), 0);
  assert.equal(vignetteLevel(0, 0.4), 0, 'slow looking around is not shaded');
  const walk = vignetteLevel(4, 0), run = vignetteLevel(6.2, 0), spin = vignetteLevel(4, 3);
  assert.ok(walk > 0 && walk <= 0.5, 'walking stays light');
  assert.ok(run > walk && spin > walk);
  assert.ok(vignetteLevel(50, 50) <= 1);
  assert.equal(vignetteLevel(NaN, undefined), 0);
});

test('with the defaults the camera neither bobs, shakes, rolls nor changes field of view when running', async () => {
  const { ComfortSettings } = await import('../src/player/ComfortSettings.js');
  await world(async w => {
    const comfort = new ComfortSettings(storage());
    comfort.applyTo(w.controller);
    assert.equal(w.camera.fov, 75, 'field of view comes from the comfort setting');
    w.controller.keys.forward = true; w.controller.keys.shift = true;
    let bob = 0, fovDrift = 0, roll = 0;
    for (let i = 0; i < 240; i++) {
      if (i === 60) assert.equal(w.controller.triggerCameraJolt(0.06), 0, 'a scare does not shake the camera by default');
      w.controller.update(1 / 60);
      bob = Math.max(bob, Math.abs(w.camera.position.y - w.controller.position.y));
      fovDrift = Math.max(fovDrift, Math.abs(w.camera.fov - 75));
      roll = Math.max(roll, Math.abs(new THREE.Euler().setFromQuaternion(w.camera.quaternion, 'YXZ').z));
    }
    assert.ok(w.controller.speed > w.PLAYER_WALK_SPEED, 'the player is running');
    assert.equal(bob, 0); assert.equal(fovDrift, 0); assert.ok(roll < 1e-9);

    // Opt in: each effect returns, and the horizon still never rolls.
    comfort.set('headBob', true); comfort.set('cameraShake', true); comfort.set('sprintFov', true); comfort.set('fov', 90);
    comfort.applyTo(w.controller);
    assert.equal(w.controller.baseFov, 90);
    bob = 0; roll = 0; let widest = 0, pitchKick = 0;
    for (let i = 0; i < 240; i++) {
      if (i === 60) assert.ok(w.controller.triggerCameraJolt(0.06) > 0);
      w.controller.update(1 / 60);
      bob = Math.max(bob, Math.abs(w.camera.position.y - w.controller.position.y));
      widest = Math.max(widest, w.camera.fov);
      const euler = new THREE.Euler().setFromQuaternion(w.camera.quaternion, 'YXZ');
      roll = Math.max(roll, Math.abs(euler.z)); pitchKick = Math.max(pitchKick, Math.abs(euler.x));
    }
    assert.ok(bob > 0.005, 'head bob is back when asked for');
    assert.ok(pitchKick > 0.005, 'the flinch is back when asked for');
    assert.ok(widest > 90 && widest <= 90 + w.SPRINT_FOV_KICK + 1e-6, 'running widens the view by a few degrees at most');
    assert.ok(roll < 1e-9, 'the horizon never rolls');

    comfort.set('cameraShake', false); comfort.applyTo(w.controller);
    assert.equal(w.controller.joltIntensity, 0, 'turning the shake off stops one in progress');
  });
});

test('the system reduce-motion request overrides the opt-in effects', async () => {
  const { ComfortSettings } = await import('../src/player/ComfortSettings.js');
  await world(async w => {
    const comfort = new ComfortSettings(storage());
    comfort.set('headBob', true); comfort.set('cameraShake', true); comfort.set('sprintFov', true);
    comfort.applyTo(w.controller);
    assert.equal(w.controller.reduceHeadBob, true);
    assert.equal(w.controller.cameraShake, false);
    assert.equal(w.controller.sprintFov, false);
    assert.equal(w.controller.triggerCameraJolt(0.06), 0);
  }, { reducedMotion: true });
});

test('walking eases in and out, never overshoots, and covers the same ground at any frame rate', () => world(async w => {
  const walk = async dt => {
    const c = w.controller;
    c.position.set(0, 1.7, 0); c.velocity.set(0, 0, 0); c.yaw = 0; c.keys.forward = true;
    let top = 0, previous = 0, monotonic = true, firstFrame = null;
    for (let t = 0; t < 2 - 1e-9; t += dt) {
      c.update(dt);
      const speed = Math.abs(c.velocity.z);
      if (firstFrame === null) firstFrame = speed;
      if (speed < previous - 1e-9) monotonic = false;
      previous = speed; top = Math.max(top, speed);
    }
    const distance = Math.abs(c.position.z);
    c.keys.forward = false;
    const from = c.position.z; let stopTime = 0, reversed = false;
    while (Math.abs(c.velocity.z) > 0.05 && stopTime < 3) { const sign = Math.sign(c.velocity.z); c.update(dt); stopTime += dt; if (Math.sign(c.velocity.z) === -sign) reversed = true; }
    return { top, monotonic, firstFrame, distance, stop: Math.abs(c.position.z - from), stopTime, reversed };
  };
  const at60 = await walk(1 / 60), at30 = await walk(1 / 30), at144 = await walk(1 / 144), slow = await walk(0.1);
  for (const [name, run] of Object.entries({ at60, at30, at144, slow })) {
    assert.ok(run.top <= w.PLAYER_WALK_SPEED + 1e-6, `${name}: never faster than the walking speed`);
    assert.ok(run.monotonic, `${name}: speed builds without wobble`);
    assert.equal(run.reversed, false, `${name}: letting go never slides backwards`);
    assert.ok(run.stop < 0.6, `${name}: stops within a short step (${run.stop.toFixed(2)} m)`);
  }
  assert.ok(at60.firstFrame < w.PLAYER_WALK_SPEED * 0.25, 'the first frame is a gentle start, not a jump to full speed');
  assert.ok(at60.top > w.PLAYER_WALK_SPEED * 0.98, 'full speed is reached');
  assert.ok(Math.abs(at30.distance - at144.distance) / at60.distance < 0.05, '30 and 144 FPS cover the same ground');
  assert.ok(w.PLAYER_SPRINT_SPEED / w.PLAYER_WALK_SPEED <= 1.6, 'running is a modest step up, not a lurch');
}));

test('inverted look flips only the vertical axis', () => world(async w => {
  await w.press(w.canvas);
  w.controller.pitch = 0; w.controller.yaw = 0;
  w.controller.lookBy(10, 10);
  const { yaw, pitch } = w.controller;
  w.controller.pitch = 0; w.controller.yaw = 0; w.controller.invertY = true;
  w.controller.lookBy(10, 10);
  assert.equal(w.controller.yaw, yaw);
  assert.equal(w.controller.pitch, -pitch);
}));

test('the settings rows bind to the store, and two surfaces stay in step', async () => {
  const { ComfortSettings, COMFORT_FIELDS } = await import('../src/player/ComfortSettings.js');
  const { comfortRowsHtml, bindComfortControls } = await import('../src/player/ComfortPanel.js');
  const html = comfortRowsHtml({ prefix: 'title-comfort' });
  for (const field of COMFORT_FIELDS) assert.ok(html.includes(`id="title-comfort-${field.key}"`), field.key);
  assert.ok(!comfortRowsHtml({ skip: ['headBob'] }).includes('comfort-headBob'));
  const surface = prefix => {
    const inputs = new Map();
    const input = () => Object.assign(eventTarget(), { value: '', checked: false, textContent: '' });
    return { inputs, querySelector(selector) { const id = selector.slice(1); if (!id.startsWith(prefix + '-')) return null; if (!inputs.has(id)) inputs.set(id, input()); return inputs.get(id); } };
  };
  const comfort = new ComfortSettings(storage());
  const title = surface('title-comfort'), drawer = surface('comfort');
  bindComfortControls(title, { comfort, prefix: 'title-comfort' });
  bindComfortControls(drawer, { comfort, prefix: 'comfort' });
  assert.equal(title.inputs.get('title-comfort-fov').value, '75');
  assert.equal(title.inputs.get('title-comfort-fov-value').textContent, '75°');
  assert.equal(drawer.inputs.get('comfort-crosshair').checked, true);
  const fov = title.inputs.get('title-comfort-fov'); fov.value = '90'; fov.run('input', {}, false);
  assert.equal(comfort.get('fov'), 90);
  assert.equal(drawer.inputs.get('comfort-fov').value, '90', 'the in-game drawer follows the title dialog');
  const shake = drawer.inputs.get('comfort-cameraShake'); shake.checked = true; shake.run('change', {}, false);
  assert.equal(title.inputs.get('title-comfort-cameraShake').checked, true);
  const cap = drawer.inputs.get('comfort-frameCap'); cap.value = '60'; cap.run('change', {}, false);
  assert.equal(comfort.get('frameCap'), '60');
  comfort.reset();
  assert.equal(title.inputs.get('title-comfort-fov').value, '75');
  assert.equal(drawer.inputs.get('comfort-cameraShake').checked, false);
});

test('wiring: static paint grain, title-screen settings with the scare notice, and the always-on reticle', () => {
  const frameLoop = read('../src/FrameLoop.js'), painted = read('../src/art/PaintedNight.js');
  assert.match(frameLoop, /uTime\.value\s*=\s*comfort\.get\('staticPaint'\)\s*\?\s*0\s*:/, 'the paint grain holds still unless the player asks for it to move');
  const timeUses = painted.match(/uTime/g) || [];
  assert.ok(timeUses.length >= 2 && /grainSeed=[^;]*uTime/.test(painted), 'time only drives the grain seed');
  assert.equal(painted.split('\n').filter(line => /uTime/.test(line) && !/uniform float uTime|grainSeed|uniforms\.uTime/.test(line)).length, 0, 'no other per-frame animation in the paint pass');

  const title = read('../src/ui/TitleSettings.js'), menu = read('../src/ui/ShiftMenu.js'), page = read('../index.html');
  assert.match(page, /id="shift-settings"/, 'the title menu has a settings entry');
  assert.match(page, /class="menu-caution">[^<]*驚嚇[^<]*閃/, 'the title menu warns about scares and flashing light');
  assert.match(menu, /openTitleSettings/);
  assert.match(title, /突發驚嚇[^<]*閃|閃[^<]*驚嚇/, 'the title settings carry the scare and flashing-light notice');
  assert.match(title, /id="title-scares"/);
  assert.match(title, /write\('rounds-scares'/, 'the title switch writes the key the game reads');
  assert.match(title, /comfortRowsHtml\(\{ prefix: 'title-comfort' \}\)/);
  assert.match(read('../src/art/QualitySettings.js'), /localStorage\.getItem\('rounds-scares'\)/);

  const css = read('../style.css'), comfortCss = read('../src/player/comfort.css');
  assert.match(css, /#crosshair\s*\{[^}]*width:\s*8px/, 'a small steady dot sits in the centre by default');
  assert.match(comfortCss, /\.comfort-no-crosshair #crosshair:not\(\.active\)\s*\{\s*opacity:\s*0/);
  assert.match(comfortCss, /#comfort-edge-shade\s*\{[^}]*pointer-events:\s*none/, 'the edge shading never takes a click');
  // The overlay must not share an id with a settings control: its full-screen,
  // transparent style would land on the checkbox and hide it.
  const hudIds = [...read('../src/player/ComfortHud.js').matchAll(/\.id = '([^']+)'/g)].map(match => match[1]);
  assert.deepEqual(hudIds.sort(), ['comfort-edge-shade', 'look-hint']);
  const rowIds = [...comfortCss.matchAll(/#(comfort-[\w-]+|title-comfort-[\w-]+)/g)].map(match => match[1]);
  const controlIds = ['fov', 'headBob', 'cameraShake', 'sprintFov', 'crosshair', 'vignette', 'staticPaint', 'invertY', 'frameCap', 'reset']
    .flatMap(key => ['comfort-' + key, 'title-comfort-' + key]);
  for (const id of [...hudIds, ...rowIds]) assert.ok(!controlIds.includes(id), `#${id} is a settings control and must not be styled as an overlay`);
  assert.match(comfortCss, /#look-hint\s*\{[^}]*pointer-events:\s*none/);
  const hud = read('../src/player/ComfortHud.js');
  assert.match(hud, /comfort-no-crosshair', !comfort\.get\('crosshair'\)/);
  assert.match(hud, /點一下畫面/);
});
