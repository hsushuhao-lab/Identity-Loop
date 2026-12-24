// ComfortSettings.js - Motion-comfort preferences. Pure state: no DOM, no three.js.
// The defaults are the comfortable values; a player opts in to the stronger effects.

export const COMFORT_STORAGE_KEY = 'IdentityLoop_Comfort_v1';
const LEGACY_HEADBOB_KEY = 'IdentityLoop_ReduceHeadBob_v1';

export const COMFORT_DEFAULTS = Object.freeze({
  fov: 75,            // vertical degrees
  headBob: false,     // walking camera bob
  cameraShake: false, // camera flinch on a scare
  sprintFov: false,   // widen the view while running
  crosshair: true,    // steady dot in the centre of the view
  vignette: true,     // soften the edge of the view while moving or turning
  staticPaint: true,  // hold the paint grain still instead of redrawing it every frame
  invertY: false,
  frameCap: 'auto'    // auto | 30 | 60 | off
});

export const FOV_RANGE = Object.freeze({ min: 60, max: 95, step: 1 });
export const FRAME_CAPS = Object.freeze(['auto', '30', '60', 'off']);

// One row per control, shared by the in-game drawer and the title-screen dialog.
export const COMFORT_FIELDS = Object.freeze([
  { key: 'fov', type: 'range', label: '視野', ...FOV_RANGE, unit: '°' },
  { key: 'crosshair', type: 'toggle', label: '畫面中央準星' },
  { key: 'vignette', type: 'toggle', label: '移動時收暗畫面邊緣' },
  { key: 'staticPaint', type: 'toggle', label: '靜態筆觸（顆粒不逐格跳動）' },
  { key: 'headBob', type: 'toggle', label: '行走時鏡頭起伏' },
  { key: 'cameraShake', type: 'toggle', label: '驚嚇時鏡頭震動' },
  { key: 'sprintFov', type: 'toggle', label: '快走時拉寬視野' },
  { key: 'invertY', type: 'toggle', label: '反轉上下視角' },
  { key: 'frameCap', type: 'select', label: '幀率上限', options: [['auto', '自動'], ['30', '30'], ['60', '60'], ['off', '不限']] }
]);

export function sanitizeComfort(raw = {}) {
  const out = { ...COMFORT_DEFAULTS };
  if (!raw || typeof raw !== 'object') return out;
  const fov = Number(raw.fov);
  if (Number.isFinite(fov)) out.fov = Math.round(Math.max(FOV_RANGE.min, Math.min(FOV_RANGE.max, fov)));
  for (const key of ['headBob', 'cameraShake', 'sprintFov', 'crosshair', 'vignette', 'staticPaint', 'invertY']) {
    if (typeof raw[key] === 'boolean') out[key] = raw[key];
  }
  if (FRAME_CAPS.includes(String(raw.frameCap))) out.frameCap = String(raw.frameCap);
  return out;
}

// Frames per second to hold the renderer to. 0 leaves it to the display.
// Only a phone on the Performance preset is held to 30 without being asked.
export function resolveFrameCap(frameCap, { coarse = false, presetFPS = 60 } = {}) {
  if (frameCap === '30') return 30;
  if (frameCap === '60') return 60;
  if (frameCap === 'off') return 0;
  return coarse && presetFPS < 60 ? presetFPS : 0;
}

// Edge darkening for the current motion: 0 at rest, at most 1.
// Walking alone stays light; running and fast turns add to it.
export function vignetteLevel(speed, turnRate, walkSpeed = 4) {
  const move = Math.max(0, Math.min(1.6, (Number(speed) || 0) / walkSpeed));
  const turn = Math.max(0, Math.min(1, ((Math.abs(Number(turnRate) || 0)) - 0.6) / 2.6));
  return Math.min(1, move * 0.5 + turn * 0.6);
}

export class ComfortSettings {
  constructor(storage) {
    this.storage = storage;
    this.listeners = new Set();
    this.values = { ...COMFORT_DEFAULTS };
    this.load();
  }

  get store() {
    if (this.storage !== undefined) return this.storage;
    try { return globalThis.localStorage ?? null; } catch { return null; }
  }

  load() {
    let saved = null, legacy = null;
    try {
      saved = JSON.parse(this.store?.getItem(COMFORT_STORAGE_KEY) ?? 'null');
      legacy = this.store?.getItem(LEGACY_HEADBOB_KEY) ?? null;
    } catch { saved = null; }
    this.values = sanitizeComfort(saved);
    // Before this panel existed, unticking "reduce head bob" was an explicit request for it.
    if (!saved && legacy === '0') this.values.headBob = true;
    return this.values;
  }

  save() {
    try { this.store?.setItem(COMFORT_STORAGE_KEY, JSON.stringify(this.values)); } catch { /* private mode */ }
  }

  get(key) { return this.values[key]; }

  set(key, value) {
    if (!(key in COMFORT_DEFAULTS)) return undefined;
    const next = sanitizeComfort({ ...this.values, [key]: value });
    if (next[key] === this.values[key]) return this.values[key];
    this.values = next;
    this.save();
    for (const listener of this.listeners) listener(key, next[key], next);
    return next[key];
  }

  reset() {
    const previous = this.values;
    this.values = { ...COMFORT_DEFAULTS };
    this.save();
    for (const key of Object.keys(COMFORT_DEFAULTS)) {
      if (previous[key] !== this.values[key]) for (const listener of this.listeners) listener(key, this.values[key], this.values);
    }
    return this.values;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // The system "reduce motion" request overrides the opt-in effects.
  motionAllowed(key) {
    let reduced = false;
    try { reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false; } catch { reduced = false; }
    return Boolean(this.values[key]) && !reduced;
  }

  // Push every value into a controller (FPSController or a compatible object).
  applyTo(controller) {
    if (!controller) return;
    controller.setBaseFov?.(this.values.fov);
    controller.setReduceHeadBob?.(!this.motionAllowed('headBob'));
    controller.setCameraShake?.(this.motionAllowed('cameraShake'));
    controller.sprintFov = this.motionAllowed('sprintFov');
    controller.invertY = Boolean(this.values.invertY);
  }
}

export const comfort = new ComfortSettings();
