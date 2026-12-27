import {GlassVisitor} from './GlassVisitor.js';
import * as THREE from 'three';
import { disposeZoneArt } from './ArtResources.js';
import { findBehindFloorSpot, obstacles, pathClear } from './HallClearance.js';
import { lightDipLevel, lightDipPlan } from './ScareLibrary.js';
import { CEILING_TIMES, CeilingEyes, TILE } from './CeilingEyes.js';
import { leaveStanding, movesOn, standAgain, staysClear } from './LeftStanding.js';
import { PLAYER_WALK_SPEED } from '../player/FPSController.js';
import { drawShadow, drawShadowFace, drawShadowMantle } from './ShadowFigure.js';
import { outOf, takeHead, TALL } from './ShadowHead.js';
import { childReady, leavePrints, prepareChild, prints, takeChild, walk } from './ChildFigure.js';
import { addModel } from './NightFurnishings.js';
import { homeChair } from './CareHomeKit.js';
import { createAnnieArt, preloadAnnieArt } from './AnnieArt.js';
import { isAnnieAssetReady } from './AnnieAsset.js';

// Every staging here is built from primitives and painted canvases, owns no
// collider, ignores the E ray, and releases all of its resources on dispose.
// Each one runs three phases: precursor -> payoff -> aftermath.

const UP = new THREE.Vector3(0, 1, 0);
const _fwd = new THREE.Vector3();
const _to = new THREE.Vector3();
function noHit() {}

const smooth = (t, a = 0, b = 1) => THREE.MathUtils.smoothstep(t, a, b);
const clamp01 = v => Math.max(0, Math.min(1, v));

function paint(w, h, draw) {
  try {
    const canvas = globalThis.document?.createElement?.('canvas');
    if (!canvas) return null;
    canvas.width = w; canvas.height = h;
    const c = canvas.getContext?.('2d');
    if (!c?.createRadialGradient) return null;
    draw(c, w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  } catch { return null; }
}

// Painted once, for every time it comes.
let shadows = null;
function shadowMaps() {
  if (shadows) return shadows;
  const own = map => { if (map) map.userData = { sharedAsset: true }; return map; };
  shadows = [own(paint(256, 384, c => drawShadow(c, 256, 384))), [0, 1, 2, 3].map(step => own(paint(256, 384, c => drawShadow(c, 256, 384, step)))), own(paint(512, 512, drawShadowFace)), own(paint(512, 512, drawShadowMantle))];
  return shadows;
}

function drawPalm(c, w, h) {
  c.clearRect(0, 0, w, h);
  c.fillStyle = 'rgba(196,196,178,.92)';
  c.beginPath(); c.ellipse(w / 2, h * .68, w * .3, h * .24, 0, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 4; i++) {
    const x = w * (.24 + i * .17);
    c.beginPath(); c.ellipse(x, h * .3 + Math.abs(i - 1.5) * h * .05, w * .062, h * .22, (i - 1.5) * .09, 0, Math.PI * 2); c.fill();
  }
  c.beginPath(); c.ellipse(w * .13, h * .62, w * .06, h * .15, -.7, 0, Math.PI * 2); c.fill();
}

function drawStander(c, w, h) {
  c.clearRect(0, 0, w, h);
  c.fillStyle = '#050606';
  c.beginPath(); c.ellipse(w / 2, h * .1, w * .13, h * .075, 0, 0, Math.PI * 2); c.fill();
  // hair falling past the shoulders
  c.fillRect(w * .34, h * .08, w * .32, h * .2);
  c.beginPath();
  c.moveTo(w * .27, h * .2); c.lineTo(w * .73, h * .2); c.lineTo(w * .8, h * .62);
  c.lineTo(w * .68, h * .98); c.lineTo(w * .56, h * .98); c.lineTo(w * .5, h * .7);
  c.lineTo(w * .44, h * .98); c.lineTo(w * .32, h * .98); c.lineTo(w * .2, h * .62);
  c.closePath(); c.fill();
  c.fillRect(w * .13, h * .22, w * .09, h * .38);
  c.fillRect(w * .78, h * .22, w * .09, h * .38);
}

// One standing person as a dark shape with a neck and sloping shoulders.
// x, top, bottom in pixels; sx, sy pixels per metre; lean and tilt turn the
// head a little toward whoever is looking in.
function drawPerson(c, { x, top, bottom, sx, sy, build = 1, lean = 0, tilt = 0, slouch = 0, hair = 0, fill, rim = 0, glint = 0 }) {
  const headW = .168 * build * sx, headH = .235 * sy;
  const hx = x + lean * sx, hy = top + headH / 2;
  const neckY = top + headH * .86, shoulderY = top + headH + .075 * sy;
  const neckW = .058 * build * sx, half = .215 * build * sx;
  c.fillStyle = fill;
  // Trapezius into rounded shoulders, then straight down past the frame.
  c.beginPath();
  c.moveTo(x - neckW, neckY);
  c.quadraticCurveTo(x - neckW * 1.25, shoulderY - .012 * sy, x - half * .72, shoulderY + slouch * sy);
  c.quadraticCurveTo(x - half * 1.04, shoulderY + (.035 + slouch) * sy, x - half * 1.07, shoulderY + (.16 + slouch) * sy);
  c.lineTo(x - half * 1.12, bottom); c.lineTo(x + half * 1.12, bottom);
  c.lineTo(x + half * 1.07, shoulderY + (.16 - slouch) * sy);
  c.quadraticCurveTo(x + half * 1.04, shoulderY + (.035 - slouch) * sy, x + half * .72, shoulderY - slouch * sy);
  c.quadraticCurveTo(x + neckW * 1.25, shoulderY - .012 * sy, x + neckW, neckY);
  c.closePath(); c.fill();
  c.save();
  c.translate(hx, hy); c.rotate(tilt);
  c.beginPath(); c.ellipse(0, 0, headW / 2, headH / 2, 0, 0, Math.PI * 2); c.fill();
  // Hair hanging past the jaw on some of them.
  if (hair) { c.beginPath(); c.ellipse(0, headH * .3, headW * .56, headH * (.5 + hair), 0, 0, Math.PI * 2); c.fill(); }
  if (rim) {
    // The car's ceiling lamp only catches the crown.
    c.strokeStyle = 'rgba(176,194,164,' + rim + ')'; c.lineWidth = Math.max(1, sy * .008);
    c.beginPath(); c.ellipse(0, 0, headW / 2 - 1, headH / 2 - 1, 0, Math.PI * 1.18, Math.PI * 1.82); c.stroke();
  }
  if (glint) {
    // Not eyes: the faintest wet reflection where eyes would be.
    c.fillStyle = 'rgba(96,108,96,' + glint + ')';
    for (const side of [-1, 1]) { c.beginPath(); c.ellipse(side * headW * .19, -headH * .04, headW * .06, headH * .018, 0, 0, Math.PI * 2); c.fill(); }
  }
  c.restore();
  if (rim) {
    c.strokeStyle = 'rgba(168,186,158,' + rim * .7 + ')'; c.lineWidth = Math.max(1, sy * .007);
    for (const side of [-1, 1]) {
      c.beginPath(); c.moveTo(x + side * half * .42, shoulderY - side * slouch * sy - .004 * sy);
      c.quadraticCurveTo(x + side * half * .8, shoulderY - side * slouch * sy, x + side * half * 1.02, shoulderY + (.05 - side * slouch) * sy); c.stroke();
    }
  }
}

// A reflection from the chest up. The second one is darker, hair hanging,
// head tipped toward your shoulder; it has no eyes to find.
function drawBust(c, w, h, other) {
  c.clearRect(0, 0, w, h);
  const sx = w / .9, sy = h / .9;
  drawPerson(c, {
    x: w / 2, top: h * .14, bottom: h, sx, sy,
    build: other ? 1.04 : 1, lean: other ? -.025 : 0, tilt: other ? -.24 : 0, slouch: other ? .012 : 0, hair: other ? .42 : 0,
    fill: other ? 'rgba(3,4,4,.93)' : 'rgba(16,20,19,.6)', glint: other ? .1 : 0
  });
}

// [x across the car 0..1, height m, build, row 0 back / 1 front, hair]
const LIFT_RIDERS = Object.freeze([
  [.14, 1.63, .94, 0, 0], [.31, 1.79, 1.08, 0, 0], [.47, 1.55, .9, 0, .4], [.63, 1.74, 1.0, 0, 0], [.8, 1.68, 1.14, 0, 0], [.93, 1.58, .92, 0, .3],
  [.07, 1.71, 1.1, 1, 0], [.25, 1.52, .93, 1, .45], [.43, 1.83, 1.06, 1, 0], [.6, 1.6, 1.18, 1, 0], [.78, 1.76, .98, 1, 0], [.95, 1.66, 1.04, 1, .35]
]);

function drawCrowd(c, w, h) {
  // The plane is 2.24 m wide and 2.4 m tall, floor at the bottom edge.
  const sx = w / 2.24, sy = h / 2.4;
  const wall = c.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, '#9fae8c'); wall.addColorStop(.2, '#566450'); wall.addColorStop(.62, '#232c26'); wall.addColorStop(1, '#0d120f');
  c.fillStyle = wall; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(232,240,206,.85)'; c.fillRect(w * .2, 0, w * .6, h * .03);
  c.strokeStyle = 'rgba(10,14,12,.5)'; c.lineWidth = 3;
  for (const x of [.33, .66]) { c.beginPath(); c.moveTo(w * x, 0); c.lineTo(w * x, h); c.stroke(); }
  c.strokeStyle = 'rgba(150,164,142,.28)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, h - .92 * sy); c.lineTo(w, h - .92 * sy); c.stroke();
  for (const [at, height, build, row, hair] of LIFT_RIDERS) {
    // The back row stands further in: a little smaller, a little greyer.
    const scale = row ? 1 : .9;
    const x = w * (.5 + (at - .5) * (row ? 1 : .88));
    const off = at - .5;
    drawPerson(c, {
      x, top: h - height * scale * sy - (row ? 0 : .05 * sy), bottom: h, sx: sx * scale, sy: sy * scale, build, hair,
      // Every head tips a few degrees toward the open doors.
      lean: -off * .05, tilt: -off * .34 + (row ? .05 : -.04), slouch: off * .03,
      fill: row ? '#040605' : '#0b100d', rim: row ? .2 : .13, glint: row && Math.abs(off) < .3 ? .1 : 0
    });
  }
}

function lambert(color, extra) { return new THREE.MeshLambertMaterial({ color, ...extra }); }
function basic(color, extra) { return new THREE.MeshBasicMaterial({ color, ...extra }); }
function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z); m.raycast = noHit; m.castShadow = false; m.receiveShadow = false;
  parent.add(m);
  return m;
}
function plane(parent, map, width, height, { color = 0xffffff, opacity = 1, x = 0, y = 0, z = 0, fallback = 0x8f937f } = {}) {
  const material = basic(map ? color : fallback, { map, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const m = mesh(parent, new THREE.PlaneGeometry(width, height), material, x, y, z);
  m.renderOrder = 3;
  return m;
}

// Number seventeen, standing somewhere on this floor with her eyes on the player. She is only ever set down in the dark.
function setDown(env, child, x, z, way, glow = 0) {
  const eye = env.controller.position, y = groundY(env);
  child.stand(way); child.root.position.set(x, y, z); child.root.rotation.set(0, Math.atan2(eye.x - x, eye.z - z), 0);
  child.glow(glow); child.watch(env.camera?.position || eye);
}
/** Without her model she does not come at all: it is on its way, and the bag holds other things. */
function childComes() { if (childReady()) return true; void prepareChild(); return false; }

function horizontalForward(env, out = _fwd) {
  const { camera, controller } = env;
  if (typeof camera?.getWorldDirection === 'function') {
    camera.getWorldDirection(out); out.y = 0;
    if (out.lengthSq() > 1e-4) return out.normalize();
  }
  const yaw = controller?.yaw || 0;
  return out.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
}

function groundY(env) {
  const { controller } = env;
  return (controller.position.y ?? 1.7) - (controller.eyeHeight ?? 1.7);
}

function standable(env, x, z) {
  const { controller } = env;
  if (controller.checkCollision?.(x, z)) return false;
  if (!controller.supportedHeight) return true;
  const y = controller.supportedHeight(x, z);
  return Number.isFinite(y) && Math.abs(y - groundY(env)) < .09;
}

// Free walking distance from a point along a direction.
function freeRun(env, ox, oz, dx, dz, max, step = .2) {
  let d = 0;
  while (d + step <= max && standable(env, ox + dx * (d + step), oz + dz * (d + step))) d += step;
  return d;
}

function sightClear(env, point) {
  const eye = env.camera?.position || env.controller.position;
  return pathClear(obstacles(env.zone, env.controller), eye, { x: point.x, y: groundY(env), z: point.z }, .04);
}

// dot: how squarely the player faces the point. dist: horizontal metres.
function gaze(env, point) {
  const eye = env.camera?.position || env.controller.position;
  _to.set(point.x - eye.x, 0, point.z - eye.z);
  const dist = _to.length();
  const dot = dist > 1e-4 ? horizontalForward(env).dot(_to.divideScalar(dist)) : 1;
  return { dot, dist };
}
const unseen = look => look.dot < .42;

// The nearest solid wall beside a point: a tall, wide collider face.
function wallBeside(env, px, pz, dx, dz, max = 4.2) {
  const run = freeRun(env, px, pz, dx, dz, max, .1);
  if (run >= max - .11) return null;
  const hx = px + dx * (run + .1), hz = pz + dz * (run + .1);
  const y = groundY(env);
  const boxes = env.zone.colliders ?? env.controller.colliders ?? [];
  let best = null;
  for (const box of boxes) {
    if (!box?.isBox3 || box.isEmpty() || box.min.y > y + .35 || box.max.y < y + 2.15) continue;
    if (hx < box.min.x - .5 || hx > box.max.x + .5 || hz < box.min.z - .5 || hz > box.max.z + .5) continue;
    // Which face looks back at the probe?
    const alongX = Math.abs(dx) > Math.abs(dz);
    const face = alongX ? (dx > 0 ? box.min.x : box.max.x) : (dz > 0 ? box.min.z : box.max.z);
    const reach = alongX ? Math.abs(face - px) : Math.abs(face - pz);
    const span = alongX ? [box.min.z, box.max.z, pz] : [box.min.x, box.max.x, px];
    if (span[2] - span[0] < .75 || span[1] - span[2] < .75) continue;
    if (reach < run - .2 || reach > run + .75) continue;
    if (!best || reach < best.reach) {
      const normal = alongX ? new THREE.Vector3(dx > 0 ? -1 : 1, 0, 0) : new THREE.Vector3(0, 0, dz > 0 ? -1 : 1);
      const point = alongX ? new THREE.Vector3(face, y, pz) : new THREE.Vector3(px, y, face);
      best = { reach, normal, point, yaw: Math.atan2(normal.x, normal.z), tangent: new THREE.Vector3(normal.z, 0, -normal.x) };
    }
  }
  return best;
}

// A side wall a few metres ahead of the player, away from signs and doors.
function wallAhead(env, distances = [5.2, 4.4, 6, 3.6, 6.8], half = .6) {
  const eye = env.controller.position, f = horizontalForward(env).clone();
  const right = new THREE.Vector3(-f.z, 0, f.x);
  // Walls are axis aligned. Probe along the axis closest to the player's side.
  const axis = Math.abs(right.x) > Math.abs(right.z) ? new THREE.Vector3(Math.sign(right.x), 0, 0) : new THREE.Vector3(0, 0, Math.sign(right.z));
  const sides = env.random() < .5 ? [1, -1] : [-1, 1];
  for (const d of distances) {
    if (freeRun(env, eye.x, eye.z, f.x, f.z, d) < d - .21) continue;
    const px = eye.x + f.x * d, pz = eye.z + f.z * d;
    for (const side of sides) {
      const wall = wallBeside(env, px, pz, axis.x * side, axis.z * side);
      if (!wall || !sightClear(env, wall.point.clone().addScaledVector(wall.normal, .3))) continue;
      if (wallOccupied(env, wall)) continue;
      // Mount on the painted surface itself, and only on plain solid wall.
      const depth = blankWall(env, wall, half);
      if (depth == null) continue;
      wall.point.addScaledVector(wall.normal, PROBE_OUT - depth);
      return wall;
    }
  }
  return null;
}

const PROBE_OUT = 1.2;
const NOT_WALL = /glass|window|pane|mirror|screen|poster|sign|board|frame|door|curtain|lamp|light|vent|plant|cabinet|locker/i;
const _ray = new THREE.Raycaster();
const _from = new THREE.Vector3();
const _into = new THREE.Vector3();

function shown(object) {
  for (let o = object; o; o = o.parent) if (!o.visible) return false;
  return true;
}

// Distance from a point out in the hall to the first opaque wall surface.
function surfaceAt(env, wall, along, height) {
  _from.copy(wall.point).addScaledVector(wall.tangent, along).addScaledVector(wall.normal, PROBE_OUT);
  _from.y = wall.point.y + height;
  _ray.set(_from, _into.copy(wall.normal).negate());
  _ray.near = 0; _ray.far = PROBE_OUT + .45; _ray.camera = env.camera;
  let hit = null;
  try {
    hit = _ray.intersectObject(env.zone.zoneGroup, true).find(h => h.object.isMesh && shown(h.object) && !h.object.userData.scare && !h.object.parent?.userData.scare && !/^Scare/.test(h.object.name));
  } catch { return null; }
  if (!hit) return null;
  const material = Array.isArray(hit.object.material) ? hit.object.material[hit.face?.materialIndex ?? 0] : hit.object.material;
  if (!material || material.transparent || material.opacity < .98 || material.transmission > 0) return null;
  for (let o = hit.object, i = 0; o && o !== env.zone.zoneGroup && i < 3; o = o.parent, i++) if (NOT_WALL.test(o.name)) return null;
  if (NOT_WALL.test(material.name || '')) return null;
  return hit.distance;
}

// A flat stretch of plain wall, wide and tall enough to hang something on.
// Returns its distance from the probe line, or null.
function blankWall(env, wall, half = .6) {
  let near = Infinity, far = 0;
  const probe = (along, height) => {
    const depth = surfaceAt(env, wall, along, height);
    if (depth == null) return false;
    near = Math.min(near, depth); far = Math.max(far, depth);
    return true;
  };
  for (const along of [-half, 0, half]) for (const height of [.3, .9, 1.2, 1.6, 2.05]) if (!probe(along, height)) return null;
  // A handrail or dado rail is thin: sweep the height where one would run.
  for (let height = .7; height < 1.12; height += .05) if (!probe(half * .5, height) || !probe(-half * .5, height)) return null;
  if (far - near > .05 || Math.abs(near - PROBE_OUT) > .3) return null;
  return near;
}

function wallOccupied(env, wall) {
  const area = new THREE.Box3().setFromCenterAndSize(
    wall.point.clone().setY(wall.point.y + 1.5),
    new THREE.Vector3(Math.abs(wall.tangent.x) * 1.5 + .5, 1.3, Math.abs(wall.tangent.z) * 1.5 + .5));
  const bounds = new THREE.Box3();
  for (const item of env.zone.interactables || []) {
    if (!item?.isObject3D) continue;
    if (bounds.setFromObject(item).intersectsBox(area)) return true;
  }
  return (env.zone.roomAreas || []).some(room => room.door && Math.hypot(room.door[0] - wall.point.x, room.door[2] - wall.point.z) < 1.5);
}

/** Out on the roof, with nothing but the night above. */
const openAir = (zone, x, z) => (zone.wings || []).some(w => w.open && x > w.rect[0] - .4 && x < w.rect[2] + .4 && z > w.rect[1] - .4 && z < w.rect[3] + .4);
const CEILING_FITTING = /lamp|light|tube|fixture|sign|exit|sprinkler|speaker|fan/i;

// Height of the ceiling over a point, and whether a fitting already hangs there. null where there is none:
// on the roof the night is above, and a branch or a pergola is no ceiling either.
function ceilingAbove(env, x, z) {
  const y = groundY(env);
  if (openAir(env.zone, x, z)) return null;
  try {
    _ray.set(_from.set(x, y + 1.95, z), UP);
    _ray.near = .05; _ray.far = 3.2; _ray.camera = env.camera;
    const hit = _ray.intersectObject(env.zone.zoneGroup, true).find(h => h.object.isMesh && shown(h.object) && !h.object.name.startsWith('Scare'));
    if (hit && hit.point.y - y > 2.3) {
      const material = Array.isArray(hit.object.material) ? hit.object.material[hit.face?.materialIndex ?? 0] : hit.object.material;
      const lit = !!material?.emissive && material.emissiveIntensity > 0 && material.emissive.r + material.emissive.g + material.emissive.b > .2;
      // An unlit bright panel is a lamp diffuser.
      const bright = !!material?.isMeshBasicMaterial && material.color.r + material.color.g + material.color.b > 1.8;
      let fitting = lit || bright;
      for (let o = hit.object, i = 0; o && o !== env.zone.zoneGroup && i < 3; o = o.parent, i++) fitting ||= CEILING_FITTING.test(o.name);
      return { y: hit.point.y, fitting, tone: material?.color?.getHex?.(), material, uv: hit.uv ? [hit.uv.x, hit.uv.y] : null };
    }
  } catch {}
  return null;
}

let building = null;
class Staging {
  constructor(env, id) {
    this.env = env; this.id = id;
    this.root = building = new THREE.Group(); this.root.name = 'Scare_' + id;
    this.root.userData.scare = id;
    env.zone.zoneGroup.add(this.root);
    this.phase = 'precursor'; this.t = 0; this.pt = 0; this.maxLife = 28;
    this.done = false;
  }
  to(phase) { this.phase = phase; this.pt = 0; }
  // A prop leaves while nobody is looking, or once the player has walked
  // off; it never blinks out in front of them unless they stare for a minute.
  leave(look, after, far = 9) {
    if (this.pt < after) return true;
    if (unseen(look) || look.dist > far) return false;
    this.maxLife = Math.max(this.maxLife, this.t + 1);
    return this.pt < after + 60;
  }
  // A thing does not go again: it is handed over to the floor and stays where it stopped.
  stay(kind, object, size, after = 1.6) {
    this.thing = [kind, object, size];
    if (this.pt < after) return true;
    this.maxLife = Math.max(this.maxLife, this.t + 1);
    return !this.handOver();
  }
  handOver() {
    if (!this.thing || !this.thing[1].visible || !leaveStanding(this.env, ...this.thing)) return false;
    this.thing = null; return true;
  }
  cue(kind, point) { try { this.env.audio?.playScareCue?.(kind, point); } catch {} }
  // Anything that would otherwise pop into plain view arrives inside one
  // short failure of the lights: a single slow dim under reduced motion.
  arriveInDip() {
    this.arrival = lightDipPlan(1, { hold: .3, reduced: this.env.reduced })[0];
    this.arriving = 0;
    this.root.visible = false;
    this.cue('lightDip');
  }
  update(dt) {
    if (this.done || !this.root.parent) return false;
    if (this.arrival) {
      this.arriving += dt;
      const end = this.arrival[1];
      this.env.lamp(lightDipLevel([this.arrival], this.arriving, { dark: .12, reduced: this.env.reduced }));
      if (this.arriving >= end / 2) this.root.visible = true;
      if (this.arriving < end) return true;
      this.arrival = null;
      this.env.lamp(1);
    }
    this.t += dt; this.pt += dt;
    if (this.t > this.maxLife) return false;
    return this.step(dt) !== false;
  }
  dispose() {
    if (this.done) return;
    this.done = true;
    this.env.lamp(1);
    this.restore?.();
    // Cut short, by a page or a switch: what has been seen stays all the same.
    if (this.root.parent && this.root.visible) { this.atRest?.(); this.handOver(); }
    this.root.removeFromParent();
    disposeZoneArt(this.root);
  }
}

// 走廊盡頭的小孩（十七號）：每暗一次就近一段，暗的時候聽得見光腳跑。最後她伸手要抱；再暗一次，她已經在你懷裡。
// 替她叫過爸爸的人，她只在遠處揮揮手。
const NEAR = 1.34, ARMS = .47;
class CorridorLunge extends Staging {
  static stage(env) {
    if (!childComes()) return null;
    const eye = env.controller.position, f = horizontalForward(env).clone();
    const run = freeRun(env, eye.x, eye.z, f.x, f.z, 13, .25);
    if (run < 8.5) return null;
    // As far as the hall goes; but a wave has to be seen for what it is.
    const away = Math.min(run - .5, env.gentle ? 7 : Infinity), far = new THREE.Vector3(eye.x + f.x * away, groundY(env), eye.z + f.z * away);
    if (!sightClear(env, far)) return null;
    return new CorridorLunge(env, f, away);
  }
  constructor(env, dir, distance) {
    super(env, 'corridor_lunge');
    this.origin = env.controller.position.clone(); this.origin.y = groundY(env);
    this.dir = dir; this.far = distance; this.reduced = env.reduced; this.gentle = !!env.gentle;
    this.figure = takeChild(); this.root.add(this.figure.root);
    const at = d => ({ x: this.origin.x + dir.x * d, z: this.origin.z + dir.z * d });
    // Where she goes, and how she stands there. For whoever asked for calm: once, and not as near.
    this.stops = this.gentle ? [] : this.reduced ? [[Math.max(2.2, distance * .3), 'reach']]
      : [[distance * .62, 'step'], [distance * .34, 'still'], [NEAR, 'reach'], [0, 'held']];
    this.plan = lightDipPlan(this.stops.length || 1, { gap: .66, hold: .26, reduced: this.reduced });
    this.moved = 0;
    const last = this.stops.filter(([, way]) => way !== 'held').at(-1);
    this.trail = prints(last ? walk(at(distance), at(last[0])) : walk(at(distance), at(distance)).slice(-2), groundY(env) + .006);
    this.trail.show(0); leavePrints(env.zone, this.trail);
    this.place(distance, this.gentle ? 'wave' : 'still');
    this.cue('hum', this.figure.root.position);
    this.arriveInDip();
  }
  /** How far along the hall the player has walked by now. */
  get along() { const eye = this.env.controller.position; return (eye.x - this.origin.x) * this.dir.x + (eye.z - this.origin.z) * this.dir.z; }
  place(distance, way) {
    // Never closer than arm's length to wherever the player has walked, and will have walked before the light goes again.
    const along = this.along, d = Math.max(distance, along + NEAR + Math.min(1.2, Math.max(0, this.pace || 0) * .5));
    setDown(this.env, this.figure, this.origin.x + this.dir.x * d, this.origin.z + this.dir.z * d, way, (d - along - 1.2) / 7);
    this.nearest = d;
    // As much of the way as she has come is wet.
    if (this.stops.length) this.trail.show(d <= this.stops.at(this.reduced ? -1 : -2)[0] + .3 ? 1e4 : Math.round((this.far - d) / .40));
  }
  // Lifted: as near as somebody is whom one carries, and she stays there whichever way one turns.
  carry() {
    const { env, figure } = this, eye = env.camera?.position || env.controller.position, f = horizontalForward(env);
    if (figure.way !== 'held') { figure.stand('held'); figure.shade(.42); }
    figure.root.position.set(eye.x + f.x * ARMS, eye.y - .035 - figure.eyeHeight, eye.z + f.z * ARMS);
    figure.root.rotation.set(0, Math.atan2(-f.x, -f.z), 0); figure.glow(.12); figure.watch(eye);
  }
  step(dt = 1 / 60) {
    const { env, figure } = this, look = gaze(env, figure.root.position), along = this.along;
    if (this.was !== undefined && dt > 0) this.pace = (this.pace || 0) * .8 + (along - this.was) / dt * .2;
    this.was = along;
    if (figure.way !== 'held') figure.watch(env.camera?.position || env.controller.position);
    // Somebody walks up to her: then the light fails sooner. It is still the dark that takes her away, never the light.
    if (this.phase === 'payoff' && look.dist < 1.15 && figure.way !== 'held' && this.moved) {
      const next = this.plan[this.moved]?.[0];
      if (next === undefined) this.pt = Math.max(this.pt, this.plan.at(-1)[1] + .9); else if (this.pt > this.plan[this.moved - 1][1] + .12) this.pt = Math.max(this.pt, next);
    }
    if (this.phase === 'precursor') {
      // Give the player a beat to notice someone standing where the hall ends.
      const noticed = this.pt > 1.5 && look.dot > .8;
      if (this.gentle ? noticed && (this.seen = (this.seen || 0) + dt) > .9 || this.pt > 9 : this.pt > 3.4 || noticed) {
        this.to('payoff'); this.cue('lightDip'); if (!this.gentle) this.cue('bareFeet', figure.root.position);
      }
      return true;
    }
    if (this.phase === 'payoff' && this.gentle) {
      // One slow failure of the lights, and nobody stands there any more. Two wet prints do.
      env.lamp(lightDipLevel(this.plan, this.pt, { dark: .3, reduced: this.reduced }));
      if (this.pt >= (this.plan[0][0] + this.plan[0][1]) / 2) { figure.root.visible = false; this.trail.show(1e4); }
      if (this.pt >= this.plan[0][1]) { env.lamp(1); this.to('aftermath'); this.settled = true; this.cue('settle'); }
      return true;
    }
    if (this.phase === 'payoff') {
      env.lamp(lightDipLevel(this.plan, this.pt, { dark: .1, reduced: this.reduced }));
      while (this.moved < this.plan.length && this.pt >= (this.plan[this.moved][0] + this.plan[this.moved][1]) / 2) {
        const [distance, way] = this.stops[this.moved];
        this.moved += 1;
        if (way === 'held') {
          // Not into a wall, and not where one can no longer see her face.
          const eye = env.controller.position, f = horizontalForward(env);
          if (freeRun(env, eye.x, eye.z, f.x, f.z, .4, .1) < .3) { figure.root.visible = false; this.to('aftermath'); return true; }
          this.carry(); this.lifted = this.pt;
        } else this.place(distance, way);
        if (this.moved < this.plan.length) { this.cue('lightDip'); if (this.stops[this.moved][1] !== 'held') this.cue('bareFeet', figure.root.position); }
      }
      // With her arms up in front of you, the light just back.
      const up = this.stops.findIndex(([, way]) => way === 'reach');
      if (this.moved > up && this.pt >= this.plan[up][1] + .06 && !this.struck) {
        this.struck = true;
        env.audio?.playJumpScareSting?.('flash', figure.root.position);
        env.shock('figure', this.reduced ? .5 : .85);
        env.controller?.triggerCameraJolt?.(.04);
      }
      if (this.lifted !== undefined) {
        this.carry();
        if (!this.there && this.pt >= this.plan.at(-1)[1]) { this.there = true; this.cue('nearFace', figure.root.position); env.audio?.playThreatApproach?.('breath', figure.root.position); env.shock('face', 1); }
      }
      if (this.pt >= this.plan.at(-1)[1] + (this.lifted === undefined ? .9 : .74)) { this.to('aftermath'); this.cue('lightDip'); }
      return true;
    }
    // One last slow dip takes her away. The way she came stays wet.
    if (this.settled) return this.pt < 1.3;
    const out = this.reduced ? 1.1 : .5;
    if (figure.way === 'held' && figure.root.visible) this.carry();
    env.lamp(1 - .86 * Math.sin(Math.PI * clamp01(this.pt / out)) * (this.reduced ? .5 : 1));
    if (this.pt > out / 2) figure.root.visible = false;
    if (this.pt > out) { this.settled = true; this.pt = 0; env.lamp(1); this.cue('settle'); }
    return true;
  }
}

function mountOnWall(root, wall, height = 1.5, proud = .012) {
  root.position.copy(wall.point).addScaledVector(wall.normal, proud);
  root.position.y = wall.point.y + height;
  root.rotation.y = wall.yaw;
}

// 走廊那頭站著一個全黑的人。你一看見它，它就跑過來，直接衝到你臉前。
class ShadowRush extends Staging {
  static stage(env) {
    const eye = env.controller.position, f = horizontalForward(env).clone();
    const run = freeRun(env, eye.x, eye.z, f.x, f.z, 9.4, .25);
    if (run < 5.2) return null;
    // Off the middle of the hall where there is room: somebody stands there, he was not put there.
    for (const d of [run - .4, run * .8, run * .66]) {
      if (d < 4.8) break;
      const x = eye.x + f.x * d, z = eye.z + f.z * d, far = new THREE.Vector3(x, groundY(env), z);
      if (standable(env, x, z) && sightClear(env, far)) return new ShadowRush(env, far);
    }
    return null;
  }
  constructor(env, spot) {
    super(env, 'shadow_rush');
    this.spot = spot.clone();
    const [still, runs, near, mantle] = shadowMaps();
    this.runs = runs;
    // Her head, if it has been fetched by now; the painted face if not. It is not exchanged half way.
    // Whoever has called her father for her does not meet her in it: then it is nobody.
    this.head = env.gentle ? null : takeHead();
    if (this.head) this.root.add(this.head.root);
    this.body = plane(this.root, still, 1.24, 1.86, { fallback: 0x050606, opacity: .97, y: .93 });
    // Two of itself that have not caught up.
    this.trail = [0, 1].map(() => { const p = plane(this.root, runs[0], 1.24, 1.86, { fallback: 0x050606, opacity: 0, y: .93 }); p.visible = false; return p; });
    this.face = plane(this.root, this.head ? mantle : near, this.head ? 2.3 : 1.95, this.head ? 2.3 : 1.95, { fallback: 0x050606, opacity: 0 });
    this.face.visible = false; this.face.renderOrder = 6; this.face.material.depthTest = false; this.face.material.fog = false; this.face.material.color.setScalar(this.head ? 1 : 1.4);
    this.motes = Array.from({ length: 14 }, (_, i) => { const p = plane(this.root, runs[i % 4], .34, .5, { fallback: 0x050606, opacity: 0 }); p.visible = false; p.renderOrder = 7; return p; });
    this.at = spot.clone(); this.anchor = this.at; this.past = [];
    this.stand(this.body, this.at);
    this.maxLife = 24;
    this.cue('hum', spot);
    this.arriveInDip();
  }
  // Upright, turned to whoever is looking.
  stand(card, at) {
    const eye = this.env.controller.position;
    card.position.set(at.x, at.y + card.geometry.parameters.height / 2, at.z);
    card.rotation.y = Math.atan2(eye.x - at.x, eye.z - at.z);
  }
  // In front of the eyes, whichever way they turn.
  hold(card, ahead, side = 0, up = 0) {
    const { camera, controller } = this.env, from = camera?.position || controller.position;
    if (camera?.getWorldDirection) camera.getWorldDirection(_fwd); else horizontalForward(this.env);
    const right = _to.set(-_fwd.z, 0, _fwd.x).normalize();
    card.position.set(from.x + _fwd.x * ahead + right.x * side, from.y + _fwd.y * ahead + up, from.z + _fwd.z * ahead + right.z * side);
    if (camera?.quaternion) card.quaternion.copy(camera.quaternion); else card.rotation.y = Math.atan2(-_fwd.x, -_fwd.z);
  }
  // On the running shape: where its head is drawn, a hand's breadth in front of it.
  carry(frame, distance) {
    if (!this.head) return;
    const { root } = this.head, out = outOf(distance) * .8;
    this.head.show(out, { torch: this.env.torchOn, away: distance, gain: .85 });
    if (!root.visible) return;
    const eye = this.eyes(), a = frame * Math.PI / 2, s = this.body.scale.y, tall = 1.86 * s, foot = this.body.position.y - tall / 2;
    const dx = eye.x - this.at.x, dz = eye.z - this.at.z, whole = Math.hypot(dx, dz) || 1, aside = 9 * Math.sin(a) / 256 * 1.24 * s;
    root.position.set(this.at.x + dx / whole * .13 + dz / whole * aside, foot + tall * (1 - (62 + 7 * Math.abs(Math.cos(a))) / 384) - .02, this.at.z + dz / whole * .13 - dx / whole * aside);
    root.rotation.set(-Math.atan2(eye.y - root.position.y, whole), Math.atan2(dx, dz), .10 * Math.sin(a) - .12, 'YXZ');
    root.scale.setScalar(s); this.head.watch(eye);
  }
  eyes() { const { camera, controller } = this.env; return camera?.position || controller.position; }
  // Before the player's own eyes: as large as the picture is, whatever its shape, but for a very wide view. k: 0 as she arrives, 1 as she goes.
  confront(k, out, gone = 0) {
    if (!this.head) return;
    const { root } = this.head, { camera, reduced, torchOn } = this.env, ahead = .72;
    const half = Math.tan(THREE.MathUtils.degToRad(Math.min(82, camera?.fov || 68)) / 2) * ahead, room = 2 * Math.min(half, half * (camera?.aspect || 1.6) * 1.12);
    const size = room * (reduced ? .72 : .94 + .12 * k) / TALL;
    this.hold(root, ahead, this.shift || 0, this.lifted || 0);
    root.rotateZ(-.17); root.translateY(.024 * size); root.scale.set(size, size, size * .5);
    this.head.close = true;
    this.head.show(out, { gone, torch: torchOn, away: ahead }); this.head.watch(this.eyes());
  }
  strike(look) {
    const { env } = this;
    this.struck = true; this.pt = 0;
    this.body.visible = false; for (const p of this.trail) p.visible = false;
    env.audio?.playJumpScareSting?.('flash', this.at);
    this.cue('nearFace', this.at);
    env.shock('face', env.reduced ? .5 : 1);
    env.controller?.triggerCameraJolt?.(env.reduced ? .02 : .075);
  }
  step(dt) {
    const { env } = this, look = gaze(env, this.at);
    if (this.phase === 'precursor') {
      this.stand(this.body, this.at);
      // It breathes. Nothing else.
      this.body.scale.y = 1 + .006 * Math.sin(this.t * 1.7);
      if (look.dist < 2.6 || (look.dot > .86 && this.pt > .55)) {
        this.seen = (this.seen || 0) + dt;
        if (this.seen > .5 || look.dist < 2.6) {
          this.to('payoff'); this.from = this.at.clone();
          // Quick enough to be over before one has decided anything.
          this.takes = Math.min(.62, Math.max(.36, look.dist * .064));
          this.cue('lightDip');
          env.audio?.playThreatApproach?.('run', this.at);
        }
      } else if (this.pt > 11 && unseen(look)) return false;
      return true;
    }
    if (this.phase === 'payoff' && !this.struck) {
      const eye = env.controller.position;
      if (env.reduced) {
        // No rush for whoever asked for calm: it fades from there, and is close, once.
        this.body.material.opacity = .97 * (1 - smooth(this.pt, 0, .5));
        if (this.pt > .7) this.strike(look);
        return true;
      }
      const k = clamp01(this.pt / this.takes), e = k * k * (1.6 - .6 * k);
      const dx = eye.x - this.from.x, dz = eye.z - this.from.z, whole = Math.hypot(dx, dz) || 1, go = Math.max(0, whole - .95) * e;
      this.past.unshift(this.at.clone()); this.past.length = Math.min(this.past.length, 7);
      this.at.set(this.from.x + dx / whole * go, this.from.y, this.from.z + dz / whole * go);
      const frame = Math.floor(this.pt * 17) % 4;
      if (this.runs[frame]) { this.body.material.map = this.runs[frame]; }
      this.body.scale.setScalar(1 + .10 * e); this.stand(this.body, this.at);
      this.trail.forEach((p, i) => { const at = this.past[2 + i * 3]; p.visible = !!at; if (at) { p.material.opacity = .40 - .16 * i; this.stand(p, at); } });
      this.carry(frame, whole - go);
      env.lamp(1 - .62 * e);
      if (k >= 1) this.strike(look);
      return true;
    }
    if (this.phase === 'payoff') {
      // A face one knows is given a moment longer than one that is only a fright.
      const hold = this.head ? .62 : env.reduced ? .5 : .46, k = clamp01(this.pt / hold);
      this.face.visible = true;
      const shake = env.reduced ? 0 : (this.head ? .007 : .016) * (1 - k);
      this.shift = shake * Math.sin(this.pt * 83); this.lifted = shake * Math.cos(this.pt * 97);
      this.confront(k, env.reduced ? .8 * smooth(this.pt, .15, .42) : .8 + .2 * smooth(this.pt, 0, .12));
      this.hold(this.face, 1.06 - .16 * (env.reduced ? 0 : k), shake * Math.sin(this.pt * 83), shake * Math.cos(this.pt * 97) - .03);
      this.face.scale.setScalar(.94 + .22 * k);
      this.face.material.opacity = Math.min(1, this.pt / (env.reduced ? this.head ? .15 : .3 : .03)) * (env.reduced ? .8 : 1);
      // The hall stays dark; with her, the lamp in the hand comes back, and stands on her face.
      env.lamp(env.reduced ? .8 : this.head ? .38 + .30 * smooth(this.pt, .01, .09) : .38);
      if (this.pt >= hold) { this.to('aftermath'); this.cue('settle'); }
      return true;
    }
    // It goes to pieces on you, and past you on both sides.
    const out = .55, k = clamp01(this.pt / out);
    // Her head goes first, and the black it looked out of after it: it is never seen by itself.
    const last = this.head ? .30 : .18;
    this.face.material.opacity = (env.reduced ? .8 : 1) * (1 - (this.head ? smooth(this.pt, .12, last) : smooth(this.pt, 0, .16)));
    if (this.pt > last) this.face.visible = false;
    this.shift = this.lifted = 0;
    if (env.reduced) this.confront(1, .8 * (1 - smooth(this.pt, 0, .15))); else this.confront(1 + k, 1 - .6 * smooth(this.pt, 0, .18), smooth(this.pt, 0, .18));
    if (!env.reduced) this.motes.forEach((p, i) => {
      const side = i % 2 ? 1 : -1, r = (i * .618) % 1, q = clamp01(k * 1.25 - r * .25);
      p.visible = q > 0 && q < 1; if (!p.visible) return;
      this.hold(p, .98 - .08 * q, side * (.14 + 1.15 * q * (.6 + r)), (r - .5) * .9);
      p.rotateZ(side * (1.1 + 2 * q)); p.scale.set(.5 + 1.4 * q, 1 + 1.6 * q, 1); p.material.opacity = .85 * (1 - q);
    });
    const low = this.head ? .68 : .38;
    env.lamp(env.reduced ? 1 : low + (1 - low) * smooth(this.pt, .1, out));
    if (this.pt > out && !this.settled) { this.settled = true; env.lamp(1); for (const p of this.motes) p.visible = false; }
    return this.pt < out + 1.1;
  }
}

// 玻璃櫃的倒影裡，跟在你後面的那個人慢了半拍。
class GlassDouble extends Staging {
  static stage(env) {
    const wall = wallAhead(env, [4.6, 5.4, 3.8, 6.2], .7);
    return wall ? new GlassDouble(env, wall) : null;
  }
  constructor(env, wall) {
    super(env, 'glass_double');
    mountOnWall(this.root, wall, 1.52);
    this.wall = wall; this.anchor = this.root.position.clone();
    const wood = lambert(0x4a3a2c);
    for (const [x, y, w, h] of [[0, .43, 1.3, .06], [0, -.43, 1.3, .06], [-.62, 0, .06, .8], [.62, 0, .06, .8]]) {
      mesh(this.root, new THREE.BoxGeometry(w, h, .05), wood, x, y, .02);
    }
    mesh(this.root, new THREE.BoxGeometry(1.2, .8, .01), lambert(0x2e3a33), 0, 0, .001);
    for (let i = 0; i < 5; i++) {
      mesh(this.root, new THREE.PlaneGeometry(.17, .24), basic([0x8d8a74, 0x7c8079, 0x93886c][i % 3]), -.44 + i * .22, .08 - (i % 2) * .12, .009).rotation.z = (i % 3 - 1) * .04;
    }
    this.glass = plane(this.root, null, 1.18, .8, { fallback: 0x0a1210, opacity: .5, z: .03 });
    this.self = plane(this.root, paint(128, 128, (c, w, h) => drawBust(c, w, h, false)), .46, .46, { opacity: 0, y: -.17, z: .034, fallback: 0x101413 });
    this.other = plane(this.root, paint(128, 128, (c, w, h) => drawBust(c, w, h, true)), .52, .52, { opacity: 0, y: -.12, z: .032, fallback: 0x050606 });
    this.trail = [];
    this.along = 0; this.otherAlong = -2;
    this.maxLife = 34;
    this.arriveInDip();
  }
  // The player's coordinate along the wall, zero at the middle of the case.
  playerAlong() {
    const p = this.env.controller.position;
    // A mirror shows you directly opposite yourself. Root +X is the tangent.
    return (p.x - this.anchor.x) * this.wall.tangent.x + (p.z - this.anchor.z) * this.wall.tangent.z;
  }
  step(dt) {
    const look = gaze(this.env, this.anchor);
    const along = this.playerAlong();
    this.trail.push([this.t, along]);
    while (this.trail.length > 2 && this.trail[1][0] < this.t - .95) this.trail.shift();
    const inPane = x => 1 - smooth(Math.abs(x), .34, .6);
    const near = 1 - smooth(look.dist, 2.6, 4.2);
    this.self.position.x = THREE.MathUtils.clamp(along, -.6, .6);
    this.self.material.opacity = .8 * inPane(along) * near;
    if (this.phase === 'precursor') {
      const lagged = this.trail[0][1];
      this.other.position.x = THREE.MathUtils.clamp(lagged, -.6, .6);
      this.other.material.opacity = .85 * inPane(lagged) * near;
      // The second reflection only shows once the player has stepped in front.
      if (Math.abs(along) < .85 && look.dist < 2.9 && this.pt > .5) {
        this.still = (this.still || 0) + dt;
        // Long enough to register, short enough to catch someone walking by.
        if (this.still > Math.min(.3, 1.3 / PLAYER_WALK_SPEED)) { this.to('payoff'); this.cue('swell', this.anchor); this.from = this.other.position.x; }
      } else this.still = 0;
      if (this.pt > 16 && unseen(look)) return false;
      return true;
    }
    if (this.phase === 'payoff') {
      // It keeps walking after you have stopped, until it stands at your shoulder.
      const k = smooth(this.pt, 0, 1.1);
      this.other.position.x = THREE.MathUtils.clamp(THREE.MathUtils.lerp(this.from, this.self.position.x + .17, k), -.58, .58);
      this.other.position.y = -.12 + .05 * k;
      this.other.scale.setScalar(1 + .16 * k);
      this.other.material.opacity = .95;
      if (this.pt > 1.1 && !this.struck) { this.struck = true; this.env.shock('glass', .3); this.cue('glassThump', this.anchor); }
      if (this.pt > 1.9 || look.dist > 4.5) this.to('aftermath');
      return true;
    }
    this.other.material.opacity = .95 * (1 - smooth(this.pt, 0, .35));
    return this.leave(look, 3);
  }
}

// 屏風後面，躺著的剪影坐起來、站直、把手按在布上。
function buildScreen() {
  const root = new THREE.Group(), steel = lambert(0x8d9692), cloths = [];
  for (let i = -1; i <= 1; i++) {
    const panel = new THREE.Group(); panel.position.set(i * .62, 0, Math.abs(i) * .1); panel.rotation.y = -i * .32; root.add(panel);
    for (const x of [-.3, .3]) mesh(panel, new THREE.CylinderGeometry(.012, .012, 1.78, 6), steel, x, .89, 0);
    for (const y of [.22, 1.76]) mesh(panel, new THREE.BoxGeometry(.6, .022, .022), steel, 0, y, 0);
    for (const x of [-.3, .3]) mesh(panel, new THREE.SphereGeometry(.028, 6, 5), lambert(0x1c1e1d), x, .028, 0);
    const cloth = mesh(panel, new THREE.PlaneGeometry(.57, 1.5), new THREE.MeshLambertMaterial({ color: 0x7d9086, emissive: 0x2c3a30, emissiveIntensity: .9, side: THREE.DoubleSide }), 0, 1, 0);
    cloths.push(cloth);
  }
  return { root, cloths };
}
class ScreenRiser extends Staging {
  static stage(env) {
    if (!movesOn(env, 'screen')) return null;
    const eye = env.controller.position, f = horizontalForward(env).clone();
    const right = new THREE.Vector3(-f.z, 0, f.x);
    for (const d of [5.2, 4.4, 6.1]) {
      if (freeRun(env, eye.x, eye.z, f.x, f.z, d) < d - .21) continue;
      const px = eye.x + f.x * d, pz = eye.z + f.z * d;
      for (const side of env.random() < .5 ? [1, -1] : [-1, 1]) {
        const room = freeRun(env, px, pz, right.x * side, right.z * side, 2.4, .1);
        // Its end against the wall, and a way past on the other side.
        for (const off of [room - .68, room - .9]) {
          if (off < .15) continue;
          const spot = new THREE.Vector3(px + right.x * side * off, groundY(env), pz + right.z * side * off);
          if (!standable(env, spot.x, spot.z) || !sightClear(env, spot)) continue;
          if (staysClear(env, { x: spot.x, z: spot.z, yaw: Math.atan2(eye.x - spot.x, eye.z - spot.z), ...SCREEN })) return new ScreenRiser(env, spot);
        }
      }
    }
    return null;
  }
  constructor(env, spot) {
    super(env, 'screen_riser');
    this.anchor = spot.clone(); this.anchor.y += 1;
    this.root.position.copy(spot);
    const eye = env.controller.position;
    this.root.rotation.y = Math.atan2(eye.x - spot.x, eye.z - spot.z);
    this.screen = buildScreen(); this.cloths = this.screen.cloths; this.root.add(this.screen.root); this.thing = ['screen', this.screen.root, SCREEN];
    // The shadow is cast on the cloth itself, so it has no body to walk into.
    this.shadow = plane(this.root, paint(128, 256, drawStander), .54, 1.46, { opacity: .0, y: .48, z: .008, fallback: 0x050606 });
    this.shadow.scale.y = .3;
    this.hand = plane(this.root, paint(64, 80, drawPalm), .13, .16, { color: 0x1a1e1c, opacity: 0, x: .2, y: 1.25, z: .012, fallback: 0x101211 });
    this.maxLife = 34;
    this.arriveInDip();
  }
  glow(level) { for (const cloth of this.cloths) cloth.material.emissiveIntensity = level; }
  step(dt) {
    const look = gaze(this.env, this.anchor);
    if (look.dist < 1.15 && this.phase !== 'aftermath') { this.cue('curtain', this.anchor); this.to('aftermath'); }
    if (this.phase === 'precursor') {
      this.shadow.material.opacity = .78 * smooth(this.pt, .2, 1.2);
      if (look.dist < 6.4 && look.dot > .7 && this.pt > 1.2) { this.to('payoff'); this.cue('curtain', this.anchor); }
      else if (this.pt > 16 && unseen(look)) this.to('aftermath');
      return true;
    }
    if (this.phase === 'payoff') {
      // Lying, sitting, standing: the height of the shadow tells the story.
      const rise = smooth(this.pt, .1, 1.25);
      this.shadow.scale.y = .3 + .7 * rise;
      this.shadow.position.y = .26 + .73 * (.3 + .7 * rise);
      this.shadow.rotation.z = .05 * Math.sin(this.pt * 2.2) * (1 - rise);
      if (this.pt > 1.7) {
        this.hand.material.opacity = .9 * smooth(this.pt, 1.7, 1.85);
        if (!this.struck) { this.struck = true; this.cue('glassThump', this.anchor); this.env.shock('screen', .42); this.env.controller?.triggerCameraJolt?.(.022); }
      }
      if (this.pt > 2.9) { this.to('aftermath'); this.cue('lightDip', this.anchor); }
      return true;
    }
    // The lamp behind the cloth goes out. Nothing is there if you walk round.
    const off = smooth(this.pt, 0, .5);
    this.glow(.9 * (1 - off));
    this.shadow.material.opacity = Math.min(this.shadow.material.opacity, .78 * (1 - off));
    this.hand.material.opacity = Math.min(this.hand.material.opacity, .9 * (1 - off));
    return this.stay('screen', this.screen.root, SCREEN, 1.6);
  }
}

// 天花板的板子從裡面被挪開一條縫。縫裡是黑的，然後黑裡有一雙眼睛睜開，已經在看著玩家。
class CeilingStare extends Staging {
  static stage(env) {
    const eye = env.controller.position, f = horizontalForward(env).clone();
    const right = { x: -f.z, z: f.x };
    for (const d of [1.65, 1.5, 2.0]) {
      if (freeRun(env, eye.x, eye.z, f.x, f.z, d + .4) < d + .19) continue;
      // Keep clear of the lamps that run down the middle of a hall.
      for (const side of [0, .75, -.75]) {
        const x = eye.x + f.x * d + right.x * side, z = eye.z + f.z * d + right.z * side;
        if (side && !standable(env, x, z)) continue;
        const ceiling = ceilingAbove(env, x, z);
        if (ceiling && !ceiling.fitting && [[.7, 0], [-.7, 0], [0, .7], [0, -.7]].every(([ox, oz]) => {
          const near = ceilingAbove(env, x + ox, z + oz);
          return near && !near.fitting && Math.abs(near.y - ceiling.y) < .03;
        })) return new CeilingStare(env, x, z, ceiling);
      }
    }
    return null;
  }
  constructor(env, x, z, ceiling) {
    super(env, 'ceiling_eyes');
    const floor = groundY(env);
    this.root.position.set(x, ceiling.y - .014, z);
    this.anchor = new THREE.Vector3(x, floor + 1.9, z);
    // The tile lies square to the hall, its gap on the side of the player.
    const f = horizontalForward(env);
    this.root.rotation.y = Math.round(Math.atan2(-f.x, -f.z) / (Math.PI / 2)) * Math.PI / 2;
    // The tile is one of those that hang there: their material, and the piece of it that is at this place.
    this.root.updateMatrixWorld(true);
    this.eyes = new CeilingEyes({ noRay: noHit, tone: ventTone(ceiling.tone), ceiling: tileOf(env, this.root) });
    this.root.add(this.eyes.root);
    // Among the grains hangs what is too fine to fall: a veil with streaks in it, never a cloud.
    const veil = paint(128, 192, (c, w, h) => {
      let seed = 5; const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 44; i++) {
        const px = w * (.5 + (next() - .5) * .72), top = h * next() * .25, long = h * (.35 + .5 * next()), wide = 1 + 3.5 * next(), edge = 1 - Math.abs(px / w - .5) * 1.7;
        const g = c.createLinearGradient(0, top, 0, top + long);
        g.addColorStop(0, 'rgba(206,204,190,0)'); g.addColorStop(.3, `rgba(206,204,190,${((.075) * edge).toFixed(3)})`); g.addColorStop(1, 'rgba(206,204,190,0)');
        c.fillStyle = g; c.fillRect(px - wide, top, wide * 2, long);
      }
      for (let i = 0; i < 320; i++) {
        const px = w * (.5 + (next() - .5) * .9 * next()), py = h * next(), r = .35 + .8 * next();
        c.fillStyle = `rgba(222,219,205,${(.05 + .20 * next()).toFixed(3)})`; c.fillRect(px, py, r, r);
      }
    });
    this.dust = veil ? [0, 1, 2].map(i => plane(this.root, veil, .74 + .16 * i, 1.35, { opacity: 0, x: .10 * Math.sin(i * 2.3), z: .04 + .12 * i })) : [];
    this.maxLife = 30;
    this.cue('ventRattle', this.anchor);
    this.show();
  }
  show() {
    const eye = this.env.camera?.position || this.env.controller.position;
    this.root.updateMatrixWorld(true);
    this.at = this.root.worldToLocal((this.at || new THREE.Vector3()).copy(eye));
    this.eyes.update({ phase: this.phase, t: this.pt, at: this.at, still: this.env.reduced });
    for (const [i, d] of this.dust.entries()) {
      const start = this.phase === 'precursor' ? .24 + i * .34 : this.phase === 'payoff' ? 9 : CEILING_TIMES.shut + i * .1;
      const t = this.pt - start, on = t > 0 && t < 2.6; d.visible = on; if (!on) continue;
      d.position.y = -.55 - .24 * t; d.material.opacity = .22 * smooth(t, 0, .35) * (1 - smooth(t, .9, 2.6));
      d.scale.set(.8 + .22 * t, .55 + .30 * t, 1); d.rotation.y = Math.atan2(this.at.x, this.at.z);
    }
  }
  step() {
    const look = gaze(this.env, this.anchor);
    if (this.phase === 'precursor') {
      if (!this.moved && this.pt > .6) { this.moved = 1; this.cue('ventRattle', this.anchor); }
      if (this.pt > CEILING_TIMES.wait && look.dist < 4.6 && look.dot > .55) {
        this.to('payoff');
        this.env.audio?.playJumpScareSting?.('guard', this.anchor);
        this.env.shock('vent', .5);
      } else if (this.pt > 12 && unseen(look)) return false;
      this.show();
      return true;
    }
    if (this.phase === 'payoff') {
      // Whoever comes right under it sees it thrown shut.
      if (this.pt > CEILING_TIMES.stare || (this.pt > 1.4 && look.dist < .62)) { this.to('aftermath'); this.shut = false; }
      this.show();
      return true;
    }
    if (!this.shut && this.pt > CEILING_TIMES.shut) {
      this.shut = true; this.cue('ventRattle', this.anchor); this.env.controller?.triggerCameraJolt?.(.02);
    }
    this.show();
    return this.leave(look, CEILING_TIMES.away + .6);
  }
}
/** The material of the ceiling over a tile, and where on it the four corners lie. The rails between the tiles
    are of another make, so it asks at several places and takes what most of them say. */
function tileOf(env, root) {
  const found = new Map(), p = new THREE.Vector3(), h = TILE / 2;
  for (const a of [-.21, -.08, .09, .22]) for (const b of [-.22, -.09, .08, .21]) {
    root.localToWorld(p.set(a, 0, b));
    const at = ceilingAbove(env, p.x, p.z);
    if (!at?.uv || at.fitting) continue;
    if (!found.has(at.material)) found.set(at.material, []);
    found.get(at.material).push([a, b, ...at.uv]);
  }
  const [material, seen] = [...found].sort((x, y) => y[1].length - x[1].length)[0] || [];
  if (!seen || seen.length < 6) return null;
  // uv = o + a * along + b * across, least squares over what was asked.
  const n = seen.length, mean = k => seen.reduce((r, q) => r + q[k], 0) / n, m = [0, 1, 2, 3].map(mean), cov = (i, k) => seen.reduce((r, q) => r + (q[i] - m[i]) * (q[k] - m[k]), 0);
  const aa = cov(0, 0), bb = cov(1, 1), ab = cov(0, 1), det = aa * bb - ab * ab;
  if (Math.abs(det) < 1e-9) return null;
  const slope = k => [(cov(0, k) * bb - cov(1, k) * ab) / det, (cov(1, k) * aa - cov(0, k) * ab) / det], [ua, ub] = slope(2), [va, vb] = slope(3);
  return { material, uv: [[-h, -h], [h, -h], [-h, h], [h, h]].map(([a, b]) => [m[2] + ua * (a - m[0]) + ub * (b - m[1]), m[3] + va * (a - m[0]) + vb * (b - m[1])]) };
}
/** Without that: a tile much like those that are there, a little dirtier. */
function ventTone(tone) {
  const c = new THREE.Color(tone ?? 0x7d8678);
  if (tone === undefined || c.r + c.g + c.b > 2.2) c.set(0x7d8678);
  return c.multiplyScalar(.80);
}

function buildGurney() {
  const root = new THREE.Group();
  const steel = lambert(0x8e9895), sheet = lambert(0xb4b8ab, { emissive: 0x0c0d0b }), rubber = lambert(0x121413);
  mesh(root, new THREE.BoxGeometry(.66, .05, 1.9), steel, 0, .62, 0);
  mesh(root, new THREE.BoxGeometry(.62, .08, 1.84), lambert(0x4f5c59), 0, .685, 0);
  const wheels = [];
  for (const x of [-.29, .29]) for (const z of [-.82, .82]) {
    mesh(root, new THREE.CylinderGeometry(.014, .014, .52, 6), steel, x, .35, z);
    const wheel = mesh(root, new THREE.CylinderGeometry(.062, .062, .03, 10), rubber, x, .062, z);
    wheel.rotation.z = Math.PI / 2; wheels.push(wheel);
  }
  for (const x of [-.29, .29]) mesh(root, new THREE.BoxGeometry(.02, .02, 1.64), steel, x, .2, 0);
  // Somebody under a sheet: head, chest and feet give the cloth its shape.
  const body = mesh(root, new THREE.SphereGeometry(.2, 12, 8), sheet, 0, .78, .05); body.scale.set(1.25, .6, 3.9);
  mesh(root, new THREE.SphereGeometry(.12, 10, 7), sheet, 0, .83, -.72).scale.set(1, .9, 1.1);
  mesh(root, new THREE.SphereGeometry(.09, 8, 6), sheet, 0, .83, .78).scale.set(1.5, 1, .8);
  mesh(root, new THREE.BoxGeometry(.68, .012, 1.86), sheet, 0, .732, 0);
  const arm = new THREE.Group(); arm.position.set(.3, .74, -.2); root.add(arm);
  const skin = lambert(0xa9a694, { emissive: 0x0e0e0c });
  mesh(arm, new THREE.CylinderGeometry(.036, .03, .5, 7), skin, 0, -.25, 0);
  mesh(arm, new THREE.SphereGeometry(.045, 7, 5), skin, 0, -.53, 0).scale.set(.7, 1.3, .45);
  arm.rotation.z = Math.PI / 2 - .12; arm.visible = false;
  return { root, wheels, arm };
}

// 蓋著白布的推床自己滑過路口，或者朝你滑來。
const GURNEY = Object.freeze({ half: [.42, 1.02], tall: .95 }), CHAIR = Object.freeze({ half: [.36, .46], tall: .95 }), SCREEN = Object.freeze({ half: [.98, .26], tall: 1.8 });
class GurneyPass extends Staging {
  static stage(env) {
    if (!movesOn(env, 'gurney')) return null;
    const eye = env.controller.position, f = horizontalForward(env).clone();
    const right = new THREE.Vector3(-f.z, 0, f.x);
    const run = freeRun(env, eye.x, eye.z, f.x, f.z, 14, .25);
    const y = groundY(env);
    // Prefer a crossing: a gap on both sides further down the hall.
    for (const d of [5.5, 6.5, 4.6, 7.5, 8.5]) {
      if (run < d + .4) break;
      const cx = eye.x + f.x * d, cz = eye.z + f.z * d;
      const left = freeRun(env, cx, cz, -right.x, -right.z, 6, .25), rightRun = freeRun(env, cx, cz, right.x, right.z, 6, .25);
      if (left < 2.6 || rightRun < 2.6) continue;
      const sign = env.random() < .5 ? 1 : -1;
      const a = sign > 0 ? left : rightRun, b = sign > 0 ? rightRun : left;
      const from = new THREE.Vector3(cx - right.x * sign * (a - .5), y, cz - right.z * sign * (a - .5));
      const yaw = Math.atan2(right.x * sign, right.z * sign);
      for (const short of [.75, 1.3, 1.9]) {
        const to = new THREE.Vector3(cx + right.x * sign * (b - short), y, cz + right.z * sign * (b - short));
        if (b - short > 1.4 && staysClear(env, { x: to.x, z: to.z, yaw, ...GURNEY })) return new GurneyPass(env, from, to, true);
      }
    }
    if (run < 8) return null;
    const start = Math.min(run - 1.2, 12.5);
    // It keeps to one wall, so that there is a way past it when it has stopped.
    const nx = eye.x + f.x * 3.1, nz = eye.z + f.z * 3.1, yaw = Math.atan2(-f.x, -f.z);
    const sides = [1, -1].map(k => k * Math.max(0, freeRun(env, nx, nz, right.x * k, right.z * k, 4, .1) - .2)).sort((p, q) => Math.abs(p) - Math.abs(q));
    for (const s of [...sides, 0]) {
      const from = new THREE.Vector3(eye.x + f.x * start + right.x * s, y, eye.z + f.z * start + right.z * s);
      const to = new THREE.Vector3(nx + right.x * s, y, nz + right.z * s);
      if (!standable(env, to.x, to.z) || !standable(env, from.x, from.z) || freeRun(env, to.x, to.z, f.x, f.z, start - 3.1) < start - 3.31 || !sightClear(env, from)) continue;
      if (staysClear(env, { x: to.x, z: to.z, yaw, ...GURNEY })) return new GurneyPass(env, from, to, false);
    }
    return null;
  }
  constructor(env, from, to, crossing) {
    super(env, 'gurney_pass');
    // Not `this.to`: that is the phase switch every staging inherits.
    Object.assign(this, { from, dest: to, crossing });
    this.gurney = buildGurney();
    this.root.add(this.gurney.root);
    this.gurney.root.position.copy(from);
    this.travel = from.distanceTo(to);
    this.heading = to.clone().sub(from).normalize();
    this.gurney.root.rotation.y = Math.atan2(this.heading.x, this.heading.z);
    this.gurney.root.visible = !crossing;
    // Paced against the player: a crossing is gone before they can reach it,
    // and one coming head-on can always be out-walked.
    this.speed = PLAYER_WALK_SPEED * (crossing ? .8 : .6);
    this.gone = 0;
    this.cue('wheelSqueak', from);
    this.thing = ['gurney', this.gurney.root, GURNEY];
    this.maxLife = 30;
    // A crossing comes out from behind the corner; a head-on one needs cover.
    if (!crossing) this.arriveInDip();
  }
  // Its place has been looked at beforehand; the way there has not.
  atRest() { if (this.phase !== 'aftermath') this.gurney.root.position.copy(this.dest); }
  step(dt) {
    const p = this.gurney.root.position;
    const look = gaze(this.env, p);
    // Walked into on its way: it stops there.
    if (look.dist < 1.25 && this.phase !== 'aftermath') { if (!this.gurney.root.visible) return false; this.to('aftermath'); }
    if (this.phase === 'precursor') {
      if (this.pt > (this.crossing ? .9 : 1.6)) {
        this.to('payoff');
        this.gurney.root.visible = true;
        this.env.audio?.playTrolleyWheelPass?.();
        this.cue('gurneyRoll', p);
      }
      return true;
    }
    if (this.phase === 'payoff') {
      // It coasts: quick off the mark, slowing as it runs out of push.
      const left = this.travel - this.gone;
      const speed = this.crossing ? this.speed : Math.max(.25, this.speed * Math.min(1, left / (this.speed * .95)));
      // Stop short of the player however they have moved since it set off.
      const blocked = !this.crossing && look.dist < 2.3;
      const stride = blocked ? 0 : Math.min(left, speed * dt);
      this.gone += stride;
      p.addScaledVector(this.heading, stride);
      for (const wheel of this.gurney.wheels) wheel.rotation.x += stride / .062;
      this.gurney.root.rotation.z = Math.sin(this.gone * 7) * .006;
      if (left <= .02 || blocked) {
        this.to('aftermath');
        if (!this.crossing) {
          this.gurney.arm.visible = this.gurney.root.userData.arm = true;
          this.env.audio?.playJumpScareSting?.('slam', p);
          this.env.shock('gurney', .5);
          this.env.controller?.triggerCameraJolt?.(.028);
        } else this.cue('settle', p);
      }
      return true;
    }
    if (this.crossing) return this.stay('gurney', this.gurney.root, GURNEY, .4);
    // The brake catches and an arm slips out from under the sheet.
    const fall = smooth(this.pt, 0, .28);
    this.gurney.arm.rotation.z = (Math.PI / 2 - .12) * (1 - fall) + .1 * Math.exp(-this.pt * 2) * Math.sin(this.pt * 9);
    return this.stay('gurney', this.gurney.root, GURNEY, 1.6);
  }
}

// 電梯門開，裡面站滿了面向你的人；門又關上。
class LiftCrowd extends Staging {
  static door(env) {
    const core = env.zone?.verticalCore?.root;
    if (!core?.isObject3D) return null;
    core.updateWorldMatrix?.(true, false);
    return { core, world: core.localToWorld(new THREE.Vector3(0, 0, 3.4)), front: core.localToWorld(new THREE.Vector3(0, 0, 1.4)) };
  }
  static ready(env) {
    const door = LiftCrowd.door(env);
    if (!door) return false;
    const look = gaze(env, door.world);
    // Stand in the lobby, on the landing side of the doors, facing them.
    const eye = env.controller.position;
    const side = (eye.x - door.world.x) * (door.front.x - door.world.x) + (eye.z - door.world.z) * (door.front.z - door.world.z);
    return side > 0 && look.dist > 2.6 && look.dist < 10.5 && look.dot > .35 && sightClear(env, door.front);
  }
  static stage(env) {
    if (!LiftCrowd.ready(env)) return null;
    return new LiftCrowd(env, LiftCrowd.door(env));
  }
  constructor(env, door) {
    super(env, 'lift_crowd');
    door.core.add(this.root);
    this.anchor = door.world.clone();
    const steel = lambert(0x747c7a);
    this.leaves = [-1, 1].map(side => {
      const pivot = new THREE.Group(); pivot.position.set(side * 1.13, 1.2, 3.745); this.root.add(pivot);
      mesh(pivot, new THREE.BoxGeometry(1.12, 2.4, .02), steel, -side * .56, 0, 0);
      mesh(pivot, new THREE.BoxGeometry(.012, 2.4, .024), lambert(0x2c302f), -side * 1.115, 0, 0);
      return pivot;
    });
    this.crowd = plane(this.root, paint(512, 512, drawCrowd), 2.24, 2.4, { color: 0x999999, y: 1.2, z: 3.752, fallback: 0x1a211c });
    this.crowd.rotation.y = Math.PI; this.crowd.renderOrder = 0; this.crowd.material.opacity = 1; this.crowd.material.transparent = false; this.crowd.material.depthWrite = true;
    this.lamp = mesh(this.root, new THREE.BoxGeometry(.34, .05, .02), basic(0xffb84a), 0, 2.62, 3.69);
    this.env.audio?.playElevatorChime?.();
    this.maxLife = 12;
  }
  open(k) { for (const leaf of this.leaves) leaf.scale.x = Math.max(.04, 1 - .96 * k); }
  step(dt) {
    if (this.phase === 'precursor') {
      if (this.pt > 1.05) { this.to('payoff'); this.env.audio?.playElevatorMotor?.(); }
      return true;
    }
    if (this.phase === 'payoff') {
      this.open(smooth(this.pt, 0, .6));
      // Lit from above, they are all already looking out.
      const lean = smooth(this.pt, .6, 1.9);
      this.crowd.material.color.setScalar(.6 + .4 * lean);
      this.crowd.scale.setScalar(1 + .05 * lean);
      if (this.pt > .62 && !this.struck) { this.struck = true; this.cue('crowd', this.anchor); this.env.shock('lift', .6); this.env.controller?.triggerCameraJolt?.(.03); }
      if (this.pt > 1.95) { this.to('aftermath'); this.env.audio?.playJumpScareSting?.('slam', this.anchor); }
      return true;
    }
    this.open(1 - smooth(this.pt, 0, .2));
    this.lamp.material.color.setScalar(1 - smooth(this.pt, .3, .9));
    return this.pt < 1.5;
  }
}

const OWN_VOICE = Object.freeze([
  '「……喂？我還在這一層。你先不要回頭。」',
  '「是我。你剛剛點名的時候，多答了一聲。」',
  '「不要掛。燈滅之前，把你身後那扇門數一遍。」',
  '「我已經交班了。現在拿著手電筒的那個，是誰？」'
]);

// 牆上的院內電話響了。聽筒裡是自己的聲音；話說完，整層的燈一起滅。
class PhoneBlackout extends Staging {
  static stage(env) {
    // A handset on the next stretch of plain wall, where the player can see it ring.
    const wall = wallAhead(env, [4.2, 3.4, 5.2, 6.2, 2.8], .35);
    if (wall) return new PhoneBlackout(env, null, wall);
    // Otherwise it is a telephone this floor already has, somewhere in earshot.
    const eye = env.controller.position;
    let point = null, best = 14;
    try {
      env.zone.zoneGroup.traverseVisible(o => {
        if (!/phone/i.test(o.name)) return;
        const p = o.getWorldPosition(new THREE.Vector3());
        const d = Math.hypot(p.x - eye.x, p.z - eye.z);
        if (d > 2 && d < best) { best = d; point = p; }
      });
    } catch {}
    return point ? new PhoneBlackout(env, point, null) : null;
  }
  constructor(env, point, wall) {
    super(env, 'phone_blackout');
    if (wall) {
      mountOnWall(this.root, wall, 1.42, .002);
      this.buildPhone();
      point = this.root.position.clone();
    }
    this.point = point; this.anchor = point.clone();
    this.line = OWN_VOICE[Math.floor(env.random() * OWN_VOICE.length) % OWN_VOICE.length];
    this.dark = env.reduced ? .5 : .1;
    this.cue('phoneRing', point);
    this.maxLife = 24;
    if (wall) this.arriveInDip();
  }
  // An old ward wall set: back plate, keypad, line lamp, handset on a cord.
  buildPhone() {
    const shell = lambert(0xb6b09a, { emissive: 0x0c0c0a }), dark = lambert(0x1a1c1b), steel = lambert(0x7d8582);
    mesh(this.root, new THREE.BoxGeometry(.3, .44, .012), steel, 0, 0, .006);
    mesh(this.root, new THREE.BoxGeometry(.2, .3, .07), shell, 0, -.02, .047);
    mesh(this.root, new THREE.BoxGeometry(.13, .13, .006), dark, 0, -.075, .085);
    const key = basic(0x8d8875);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
      mesh(this.root, new THREE.BoxGeometry(.026, .018, .006), key, -.038 + col * .038, -.03 - row * .03, .09);
    }
    mesh(this.root, new THREE.BoxGeometry(.17, .028, .05), dark, 0, .085, .1);
    this.lineLamp = mesh(this.root, new THREE.BoxGeometry(.034, .014, .008), basic(0x2a0907), .066, .03, .084);
    const handset = parent => {
      const group = new THREE.Group(); parent.add(group);
      mesh(group, new THREE.BoxGeometry(.2, .036, .04), dark);
      for (const x of [-.085, .085]) mesh(group, new THREE.BoxGeometry(.055, .05, .055), dark, x, -.012, 0);
      return group;
    };
    this.cradled = handset(this.root); this.cradled.position.set(0, .118, .115);
    // Off the hook it hangs from the bottom of the set and swings.
    this.hang = new THREE.Group(); this.hang.position.set(-.07, -.17, .06); this.hang.visible = false; this.root.add(this.hang);
    this.cord = mesh(this.hang, new THREE.CylinderGeometry(.005, .005, 1, 5), dark, 0, -.5, 0);
    this.dropped = handset(this.hang); this.dropped.rotation.z = Math.PI / 2;
  }
  hangBy(length, swing) {
    this.cord.scale.y = length; this.cord.position.y = -length / 2;
    this.dropped.position.y = -length - .09;
    this.hang.rotation.z = swing;
  }
  step() {
    const look = gaze(this.env, this.anchor);
    if (this.hang?.visible) {
      // The handset drops to the end of its cord and settles.
      const t = this.t - this.fellAt;
      this.hangBy(.06 + .5 * smooth(t, 0, .32), this.env.reduced ? 0 : .5 * Math.exp(-t * .8) * Math.sin(t * 4.2) * smooth(t, .2, .5));
    }
    if (this.phase === 'precursor') {
      // The line lamp follows the two rings, a little over once a second.
      if (this.lineLamp) this.lineLamp.material.color.setHex(this.pt < 1.8 && (this.env.reduced || this.pt % .9 < .46) ? 0xff3a22 : 0x2a0907);
      if (this.pt > 2.3 && !this.spoke) {
        this.spoke = true;
        this.cue('ownVoice', this.point);
        this.env.subtitle('聽筒', this.line, 3200);
        if (this.hang) { this.cradled.visible = false; this.hang.visible = true; this.fellAt = this.t; this.lineLamp.material.color.setHex(0xff3a22); }
      }
      if (this.pt > 5.3) { this.to('payoff'); this.cue('breaker'); this.env.shock('blackout', .35); }
      return true;
    }
    if (this.phase === 'payoff') {
      // One slow fall into the dark. Nothing flickers.
      const fall = this.env.reduced ? 1.1 : .32;
      this.env.lamp(1 - (1 - this.dark) * smooth(this.pt, 0, fall));
      if (this.lineLamp) this.lineLamp.material.color.setHex(0x2a0907);
      if (this.pt > 1.1 && !this.ran) { this.ran = true; this.cue('runPast', this.point); }
      if (this.pt > 2.9 && !this.breathed) { this.breathed = true; this.env.audio?.playThreatApproach?.('breath'); }
      if (this.pt > 4.2) { this.to('aftermath'); this.cue('lightDip'); }
      return true;
    }
    this.env.lamp(this.dark + (1 - this.dark) * smooth(this.pt, 0, 1.3));
    // The handset is left hanging until the player looks away.
    return this.hang ? this.leave(look, 2.4) : this.pt < 1.9;
  }
}

// 腳步聲停在身後。回頭沒有人；再轉回來，它站在你剛才面對的地方。
class FalseTurn extends Staging {
  static stage(env) {
    if (!childComes()) return null;
    const behind = findBehindFloorSpot(env.controller, env.camera, [2.2, 2.6, 1.9], env.zone);
    if (!behind) return null;
    const eye = env.controller.position, f = horizontalForward(env);
    if (freeRun(env, eye.x, eye.z, f.x, f.z, 2.8) < 2.4) return null;
    return new FalseTurn(env, new THREE.Vector3(behind.x, behind.y, behind.z));
  }
  constructor(env, behind) {
    super(env, 'false_turn');
    this.behind = behind; this.gentle = !!env.gentle;
    this.figure = takeChild();
    this.figure.root.visible = false;
    this.root.add(this.figure.root);
    env.audio?.playBehindFootstepHalt?.(behind);
    this.maxLife = 26;
  }
  // Somewhere close on open floor, directly behind wherever the player now faces.
  plant() {
    const env = this.env, eye = env.controller.position, f = horizontalForward(env);
    for (const d of [2.05, 2.4, 1.75]) {
      const x = eye.x - f.x * d, z = eye.z - f.z * d;
      if (freeRun(env, eye.x, eye.z, -f.x, -f.z, d + .3) < d) continue;
      setDown(env, this.figure, x, z, this.gentle ? 'wave' : 'still', .08);
      // She has been following for a while: the last few steps of it.
      const back = freeRun(env, x, z, -f.x, -f.z, 3.2, .4);
      leavePrints(env.zone, prints(walk({ x: x - f.x * back, z: z - f.z * back }, { x, z }), groundY(env) + .006));
      return true;
    }
    return false;
  }
  step(dt) {
    const { env, figure } = this, eye = env.camera?.position || env.controller.position;
    if (this.phase === 'precursor') {
      if (!this.breathed && this.pt > .8) { this.breathed = true; env.audio?.playThreatApproach?.('breath', this.behind); }
      if (!this.planted) {
        const look = gaze(env, this.behind);
        if (look.dot > .62) {
          // Nobody there. Hold the empty hall for a moment before moving in.
          this.emptyFor = (this.emptyFor || 0) + dt;
          if (this.emptyFor > .55) { if (!this.plant()) return false; this.planted = true; figure.root.visible = true; this.pt = 0; this.cue('bareFeet', figure.root.position); }
        } else if (this.pt > 8) return false;
        return true;
      }
      figure.watch(eye);
      const look = gaze(env, figure.root.position);
      if (look.dist < 1.05 || look.dist > 7) return false;
      if (look.dot > .6) {
        this.to('payoff');
        if (!this.gentle) {
          env.audio?.playJumpScareSting?.('flash', figure.root.position);
          env.shock('figure', env.reduced ? .5 : 1);
          env.controller?.triggerCameraJolt?.(.055);
        }
      } else if (this.pt > 9) return false;
      return true;
    }
    figure.watch(eye);
    if (this.phase === 'payoff') {
      if (this.pt > (this.gentle ? 1.6 : .85)) { this.to('aftermath'); this.cue('lightDip'); }
      return true;
    }
    // One dip, and the hall is empty again. The wet feet behind you are not.
    const out = env.reduced ? 1 : .46;
    env.lamp(1 - (env.reduced ? .4 : .88) * Math.sin(Math.PI * clamp01(this.pt / out)));
    if (this.pt > out / 2) figure.root.visible = false;
    if (this.pt > out && !this.settled) { this.settled = true; env.lamp(1); this.cue('settle'); }
    return this.pt < out + 1.2;
  }
}

function buildWheelchair() {
  const root = new THREE.Group();
  const steel = lambert(0x929b98), vinyl = lambert(0x4d4238), rubber = lambert(0x131514);
  mesh(root, new THREE.BoxGeometry(.44, .03, .42), vinyl, 0, .5, 0);
  const back = mesh(root, new THREE.BoxGeometry(.44, .42, .025), vinyl, 0, .74, -.21); back.rotation.x = -.1;
  const wheels = [];
  for (const x of [-.27, .27]) {
    const wheel = mesh(root, new THREE.TorusGeometry(.29, .016, 6, 22), rubber, x, .3, -.1); wheel.rotation.y = Math.PI / 2; wheels.push(wheel);
    const rim = mesh(root, new THREE.TorusGeometry(.26, .006, 5, 20), steel, x * 1.1, .3, -.1); rim.rotation.y = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const spoke = mesh(root, new THREE.BoxGeometry(.006, .56, .006), steel, x, .3, -.1); spoke.rotation.x = i * Math.PI / 4; wheels.push(spoke); }
    mesh(root, new THREE.CylinderGeometry(.011, .011, .5, 6), steel, x * .85, .72, -.23);
    mesh(root, new THREE.CylinderGeometry(.014, .014, .1, 6), rubber, x * .85, .96, -.27).rotation.x = Math.PI / 2;
    mesh(root, new THREE.BoxGeometry(.03, .02, .34), steel, x * .85, .66, -.03);
    mesh(root, new THREE.CylinderGeometry(.01, .01, .44, 6), steel, x * .8, .28, .22).rotation.x = .2;
    mesh(root, new THREE.BoxGeometry(.13, .012, .1), steel, x * .5, .09, .3);
    mesh(root, new THREE.CylinderGeometry(.06, .06, .024, 10), rubber, x * .8, .06, .2).rotation.z = Math.PI / 2;
  }
  // A folded ward blanket left on the seat.
  mesh(root, new THREE.BoxGeometry(.3, .05, .26), lambert(0x99a092), 0, .54, .02);
  return { root, wheels };
}

// 空輪椅背對著你。你一看它，它就慢慢轉過來，再往前滑半步。
class WheelchairTurn extends Staging {
  static stage(env) {
    if (!movesOn(env, 'chair')) return null;
    const eye = env.controller.position, f = horizontalForward(env).clone();
    const right = new THREE.Vector3(-f.z, 0, f.x);
    for (const d of [5.4, 4.6, 6.3]) {
      if (freeRun(env, eye.x, eye.z, f.x, f.z, d + .6) < d + .39) continue;
      const side = env.random() < .5 ? 1 : -1;
      const px = eye.x + f.x * d, pz = eye.z + f.z * d;
      const off = Math.min(.9, Math.max(0, freeRun(env, px, pz, right.x * side, right.z * side, 1.6, .1) - .5));
      const spot = new THREE.Vector3(px + right.x * side * off, groundY(env), pz + right.z * side * off);
      if (!standable(env, spot.x, spot.z) || !sightClear(env, spot)) continue;
      // Whichever way it will have turned by then: cornerwise it takes the most room.
      if (![0, .5].every(k => staysClear(env, { x: spot.x - f.x * k, z: spot.z - f.z * k, yaw: Math.PI / 4, ...CHAIR }))) continue;
      return new WheelchairTurn(env, spot, f);
    }
    return null;
  }
  constructor(env, spot, away) {
    super(env, 'wheelchair_turn');
    this.chair = buildWheelchair();
    this.root.add(this.chair.root);
    this.chair.root.position.copy(spot);
    // Local +Z is the way the seat faces.
    this.thing = ['chair', this.chair.root, CHAIR];
    this.yaw0 = Math.atan2(away.x, away.z) + (env.random() - .5) * .5;
    this.chair.root.rotation.y = this.yaw0;
    this.maxLife = 34;
    this.arriveInDip();
  }
  step(dt) {
    const p = this.chair.root.position;
    const look = gaze(this.env, p);
    if (look.dist < 1.1 && this.phase !== 'aftermath') this.to('aftermath');
    if (this.phase === 'precursor') {
      if (look.dist < 5 && look.dot > .72 && this.pt > .8) {
        this.to('payoff');
        const eye = this.env.controller.position;
        this.yaw1 = Math.atan2(eye.x - p.x, eye.z - p.z);
        // Take the short way round.
        this.turn = Math.atan2(Math.sin(this.yaw1 - this.yaw0), Math.cos(this.yaw1 - this.yaw0));
        this.start = p.clone();
        this.cue('wheelSqueak', p);
      } else if (this.pt > 16 && unseen(look)) this.to('aftermath');
      return true;
    }
    if (this.phase === 'payoff') {
      const k = smooth(this.pt, .15, 1.5);
      this.chair.root.rotation.y = this.yaw0 + this.turn * k;
      const roll = smooth(this.pt, 1.75, 2.2);
      if (roll > 0 && !this.rolled) { this.rolled = true; this.cue('wheelSqueak', p); this.env.shock('chair', .28); }
      // Only ever half a step, and never into the player.
      if (look.dist > 1.9) p.copy(this.start).addScaledVector(_to.set(Math.sin(this.yaw1), 0, Math.cos(this.yaw1)), .5 * roll);
      if (this.pt > 2.25) { this.to('aftermath'); this.env.audio?.playDoorLockClack?.(); }
      return true;
    }
    return this.stay('chair', this.chair.root, CHAIR, 1.4);
  }
}

// 手電筒照到牆邊：她站在椅子上，臉跟你一樣高。她張開手倒過來。燈再亮，只剩椅子，座位上有兩個濕腳印。
const STOOL = Object.freeze({ half: [.23, .24], tall: .93 }), SEAT = .497;
function buildStool(feet = false) {
  const root = new THREE.Group();
  addModel(root, 'ScareStool', homeChair(0x5f6a4c)).raycast = noHit;
  if (feet) { const wet = prints([{ x: .055, z: .03, yaw: -.1, left: true }, { x: -.055, z: .04, yaw: .12, left: false }], SEAT + .003); wet.name = 'WetSeat'; root.add(wet); }
  return root;
}
class TorchFace extends Staging {
  static stage(env) {
    // She does this to nobody who has called her father for her.
    if (!env.torchOn || env.gentle || !childComes() || !movesOn(env, 'stool')) return null;
    const eye = env.controller.position, f = horizontalForward(env).clone();
    // By the wall, just outside the beam; a narrow hall pushes it further round to the front.
    const sides = env.random() < .5 ? [1, -1] : [-1, 1];
    for (const angle of [1.22, 1.45, .98]) for (const side of sides) {
      const dir = f.clone().applyAxisAngle(UP, side * angle), run = Math.min(freeRun(env, eye.x, eye.z, dir.x, dir.z, 2.3, .05), 2.15);
      if (run < 1.3) continue;
      const spot = new THREE.Vector3(eye.x + dir.x * run, groundY(env), eye.z + dir.z * run), yaw = Math.atan2(-dir.x, -dir.z);
      if (staysClear(env, { x: spot.x, z: spot.z, yaw, ...STOOL })) return new TorchFace(env, spot, yaw);
    }
    return null;
  }
  constructor(env, spot, yaw) {
    super(env, 'torch_face');
    this.spot = spot.clone(); this.yaw = yaw;
    this.stool = buildStool(true); this.stool.position.copy(spot); this.stool.rotation.y = yaw; this.root.add(this.stool);
    this.child = takeChild(); this.root.add(this.child.root); this.anchor = this.spot;
    this.child.stand('still'); this.child.root.position.set(spot.x, spot.y + SEAT, spot.z); this.child.root.rotation.set(0, yaw, 0, 'YXZ');
    this.child.watch(env.camera?.position || env.controller.position);
    this.thing = ['stool', this.stool, STOOL];
    env.audio?.playThreatApproach?.('breath', spot);
    this.maxLife = 30;
    this.arriveInDip();
  }
  // She does not go without being seen going: the light fails, and the chair is empty.
  leaveInDip() { this.to('aftermath'); this.cue('lightDip'); }
  step() {
    const { env, child } = this, eye = env.camera?.position || env.controller.position, look = gaze(env, this.spot);
    if (child.root.visible) child.watch(eye);
    if (this.phase === 'precursor') {
      if (look.dist > 3.6 || look.dist < .8 || this.pt > 7) { this.leaveInDip(); return true; }
      if (look.dot > .8 && this.pt > .35) {
        this.to('payoff');
        // Whoever has put out the torch in the meantime sees her all the same.
        this.lunge = new THREE.Vector3(eye.x - this.spot.x, 0, eye.z - this.spot.z).normalize();
        this.reach = Math.max(0, Math.min(.30, look.dist - 1.30));
        child.root.rotation.y = Math.atan2(this.lunge.x, this.lunge.z);
        env.audio?.playJumpScareSting?.('flash', this.spot);
        this.cue('nearFace', this.spot);
        env.shock('face', env.reduced ? .5 : 1);
        env.controller?.triggerCameraJolt?.(env.reduced ? .02 : .06);
      }
      return true;
    }
    if (this.phase === 'payoff') {
      // Arms out, and over she goes, towards you. For whoever asked for calm she only stands there.
      if (!env.reduced) {
        if (this.pt > .13 && child.way !== 'held') child.stand('held');
        const k = smooth(this.pt, .13, .40);
        child.root.rotation.x = .36 * k; child.nod(.34 * k);
        child.shade(1 - .35 * k);
        child.root.position.set(this.spot.x + this.lunge.x * this.reach * k, this.spot.y + SEAT + .02 * k, this.spot.z + this.lunge.z * this.reach * k);
        child.watch(eye);
      }
      if (this.pt > .78 || look.dist < .7) this.leaveInDip();
      return true;
    }
    if (!this.settled) {
      const out = env.reduced ? 1 : .42;
      env.lamp(1 - (env.reduced ? .4 : .9) * Math.sin(Math.PI * clamp01(this.pt / out)));
      if (this.pt > out / 2) child.root.visible = false;
      if (this.pt > out) { this.settled = true; this.pt = 0; env.lamp(1); this.cue('settle'); }
      return true;
    }
    return this.stay('stool', this.stool, STOOL, 1.2);
  }
  atRest() { this.child.root.visible = false; }
}

// 安妮站在你身後。沒有聲音，沒有動作；你回頭才看見她。之後她就留在那裡，下一次又換一個地方。
const ANNIE = Object.freeze({ half: [.30, .30], tall: 1.62 });
let annieCalled = null;
/** The training figure is fetched the first time she is wanted; until then she does not come. */
export function prepareAnnie() {
  if (isAnnieAssetReady()) return Promise.resolve(true);
  return annieCalled ??= preloadAnnieArt().then(() => { annieCalled.done = true; return true; });
}
function buildAnnie(zone) {
  const shelf = new THREE.Group();
  const annie = createAnnieArt(shelf, { materials: zone?.gf?.materials, state: 'STORAGE_STATIC', posture: 'standing', stool: false, contactShadow: false, position: [0, 0, 0] });
  annie.name = 'Scare_Annie';
  // The lamp over her on the sixth floor stays there: a light more would have to be compiled into every wall.
  for (const name of ['Annie_Local_CoolWhite_Practical', 'Annie_Local_Practical_Target']) annie.getObjectByName(name)?.removeFromParent();
  annie.removeFromParent();
  return annie;
}
class AnnieBehind extends Staging {
  static place(env) {
    for (const far of [2.7, 3.2, 2.25]) {
      const at = findBehindFloorSpot(env.controller, env.camera, [far], env.zone);
      if (at && staysClear(env, { x: at.x, z: at.z, yaw: at.yaw, ...ANNIE })) return at;
    }
    return null;
  }
  static stage(env) {
    if (!isAnnieAssetReady() && !annieCalled?.done) { void prepareAnnie(); return null; }
    if (!movesOn(env, 'annie')) return null;
    const at = AnnieBehind.place(env);
    return at ? new AnnieBehind(env, at) : null;
  }
  constructor(env, at) {
    super(env, 'annie_behind');
    this.annie = buildAnnie(env.zone);
    this.root.add(this.annie);
    this.stand(at);
    this.followed = 0;
    this.thing = ['annie', this.annie, ANNIE];
    this.maxLife = 90;
  }
  stand(at) {
    const eye = this.env.controller.position;
    this.annie.position.set(at.x, at.y, at.z);
    this.annie.rotation.y = Math.atan2(eye.x - at.x, eye.z - at.z);
  }
  step() {
    const p = this.annie.position, look = gaze(this.env, p);
    if (this.phase === 'precursor') {
      if (look.dot > .55 && look.dist < 8 && sightClear(this.env, p)) {
        this.to('payoff');
        this.env.shock?.('annie', .45);
        this.env.audio?.playJumpScareSting?.('guard', p);
        return true;
      }
      // Walked away from without a look back: she stands there again, just as still. She is never seen to move.
      if (this.pt > 3 && look.dist > 5 && unseen(look) && this.followed < 3) {
        const at = AnnieBehind.place(this.env);
        if (at) { this.stand(at); this.followed++; this.pt = 0; }
      }
      return this.pt < 40;
    }
    if (this.phase === 'payoff') { if (this.pt > 1.1) this.to('aftermath'); return true; }
    return this.stay('annie', this.annie, ANNIE, 1.2);
  }
}

const STAGES = Object.freeze({
  corridor_lunge: CorridorLunge,
  shadow_rush: ShadowRush,
  glass_double: GlassDouble,
  screen_riser: ScreenRiser,
  ceiling_eyes: CeilingStare,
  gurney_pass: GurneyPass,
  lift_crowd: LiftCrowd,
  phone_blackout: PhoneBlackout,
  false_turn: FalseTurn,
  wheelchair_turn: WheelchairTurn,
  torch_face: TorchFace,
  annie_behind: AnnieBehind
});
// Drawn over the page, not in the hall.
const ON_THE_GLASS = Object.freeze({ xiaoman_glass: GlassVisitor });

export const STAGED_SCARE_IDS = Object.freeze(Object.keys(STAGES));

export function liftInReach(env) {
  try { return LiftCrowd.ready(env); } catch { return false; }
}

// Returns a running staging, or null when this spot has no room for it.
export function stageScare(id, env) {
  const stage = STAGES[id] || ON_THE_GLASS[id];
  if (!stage || !env?.zone?.zoneGroup || !env.controller?.position) return null;
  building = null;
  try { return stage.stage(env); }
  catch (error) {
    // A half-built staging must not stay in the hall.
    if (building) { building.removeFromParent(); disposeZoneArt(building); }
    env.lamp?.(1);
    console.warn('[scare] staging failed', id, error);
    return null;
  }
}

/** What had been left on this floor stands there again. Called once when a floor is entered. */
export const putBack = env => standAgain(env, { annie: () => buildAnnie(env.zone), stool: () => buildStool(), gurney: ({ arm }) => { const g = buildGurney(); g.root.userData.arm = g.arm.visible = !!arm; g.arm.rotation.z = 0; return g.root; }, chair: () => buildWheelchair().root, screen: () => { const s = buildScreen(); for (const c of s.cloths) c.material.emissiveIntensity = 0; return s.root; } });

// One of every material and geometry family, for shader warm-up off screen.
export function buildScareKit() {
  const kit = new THREE.Group(); kit.name = 'ScareKit';
  kit.add(buildStool(true), buildGurney().root, buildWheelchair().root, new CeilingEyes().root);
  plane(kit, paint(8, 8, c => c.fillRect(0, 0, 8, 8)), .1, .1);
  plane(kit, null, .1, .1);
  const [still, runs, near, mantle] = shadowMaps();
  for (const map of [still, ...runs, near, mantle]) plane(kit, map, .1, .1);
  return kit;
}
