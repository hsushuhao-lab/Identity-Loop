import {vibrateShift} from './ShiftFeedback.js';
import {hallFright} from './HallFrights.js';
import {hallOccupied,occupyHall} from './HallEncounter.js';
import * as THREE from 'three';
import { disposeZoneArt } from './ArtResources.js';
import { makePatrolGuard, revealAnnie, shoulderTap } from './NightWitnesses.js';
import { soundManager } from '../audio/SoundManager.js';

const ELIGIBLE_SCARE_ZONES = new Set([
  'first_campus_1f',
  'first_campus_2f',
  'first_campus_3f',
  'first_campus_4f',
  'first_campus_8f',
  'second_campus_1f',
  'second_campus_2f',
  'second_campus_5f',
  'phantom_6f',
  'b2_archive'
]);

const _dir = new THREE.Vector3();
const _toGuard = new THREE.Vector3();
const _rayOrigin = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _ray = new THREE.Ray();
const _rayHit = new THREE.Vector3();

export function buildBehindGuardRig(rig=makePatrolGuard()) {
  const {root}=rig;
  root.name='BehindGuardStalker';
  // Fade the cold reflection on the face and cap without recompiling every
  // lit surface in the hospital for an extra point light.
  const face=root.getObjectByName('WitnessFace_patrol').material;
  const cap=root.getObjectByName('Attendant_CroppedHair').material;
  const rimLight={
    get intensity(){return face.emissiveIntensity-1;},
    set intensity(value){
      face.emissiveIntensity=1+value;
      cap.emissive.setRGB(.024*value,.052*value,.048*value);
    }
  };
  root.traverse(obj=>{obj.raycast=noHit;});
  return {root,rig,rimLight};
}
function noHit(){}

function horizontalViewDirection(camera, controller, out) {
  if (typeof camera?.getWorldDirection === 'function') {
    camera.getWorldDirection(out);
    out.y = 0;
    if (out.lengthSq() > 1e-4) return out.normalize();
  }
  const yaw = controller?.yaw || 0;
  return out.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
}

function isLineBlocked(colliders, fromX, y, fromZ, toX, toZ) {
  if (!Array.isArray(colliders) || !colliders.length) return false;
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const dist = Math.hypot(dx, dz);
  if (dist <= 0.05) return false;
  _rayOrigin.set(fromX, y, fromZ);
  _rayDir.set(dx / dist, 0, dz / dist);
  _ray.set(_rayOrigin, _rayDir);
  for (const box of colliders) {
    if (!box?.isBox3) continue;
    if (_ray.intersectBox(box, _rayHit) && _rayHit.distanceTo(_rayOrigin) < dist - 0.1) {
      return true;
    }
  }
  return false;
}

export function findBehindFloorSpot(controller, camera, distances = [1.85, 2.25, 1.55, 2.65]) {
  if (!controller?.position) return null;
  const fwd = horizontalViewDirection(camera, controller, _dir);
  const backX = -fwd.x;
  const backZ = -fwd.z;
  const offsets = [0, 0.24, -0.24, 0.48, -0.48];
  const probeY = (controller.position.y || 1.7) - (controller.eyeHeight || 1.7) + 1.0;

  for (const dist of distances) {
    for (const angle of offsets) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const rx = backX * cos - backZ * sin;
      const rz = backX * sin + backZ * cos;
      const x = controller.position.x + rx * dist;
      const z = controller.position.z + rz * dist;

      const ground = typeof controller.supportedHeight === 'function' ? controller.supportedHeight(x, z) : 0;
      if (ground === null) continue;
      if (controller.checkCollision?.(x, z)) continue;
      if (isLineBlocked(controller.colliders, controller.position.x, probeY, controller.position.z, x, z)) continue;

      const yaw = Math.atan2(x - controller.position.x, z - controller.position.z);
      return { x, y: ground, z, yaw };
    }
  }
  return null;
}

export class BehindGuardStalker {
  constructor() {
    this.state = 'IDLE'; // 'IDLE' | 'WAITING_BEHIND' | 'SEEN_STARING' | 'VANISHED'
    this.zone = null;
    this.root = null;
    this.rig = null;
    this.rimLight = null;
    this.waitDuration = 0;
    this.seenDuration = 0;
    this.seenElapsed = 0;
  }

  get active() {
    return this.state === 'WAITING_BEHIND' || this.state === 'SEEN_STARING';
  }

  clearMesh() {
    if (this.root) {
      this.root.removeFromParent();
      this.rimLight.intensity=0;
      if(this.rig!==this.zone?.scareCast?.guard)disposeZoneArt(this.root);
    }
    this.root = null;
    this.rig = null;
    this.rimLight = null;
  }

  clear() {
    this.clearMesh();
    this.zone = null;
    this.state = 'IDLE';
    this.waitDuration = 0;
    this.seenDuration = 0;
    this.seenElapsed = 0;
  }

  spawn(zone, camera, controller) {
    if (!zone?.zoneGroup || !controller?.position) return false;
    if (hallOccupied(zone)) return false;
    const spot = findBehindFloorSpot(controller, camera);
    if (!spot) return false;

    this.clear();
    const built = buildBehindGuardRig(zone.scareCast?.guard);
    this.root = built.root;
    this.rig = built.rig;
    this.rimLight = built.rimLight;
    this.zone = zone;
    this.state = 'WAITING_BEHIND';
    this.waitDuration = 0;
    this.seenDuration = 0;
    this.seenElapsed = 0;

    this.root.position.set(spot.x, spot.y, spot.z);
    this.root.rotation.y = spot.yaw;
    this.rig.animate(0, controller.position, spot.yaw);
    this.root.updateMatrixWorld?.(true);
    zone.zoneGroup.add(this.root);
    occupyHall(zone,this.root);

    soundManager.playBehindFootstepHalt(this.root.position);
    this.breathAt=.74;
    return true;
  }

  update(dt, zone, camera, controller, { onJumpScare = null, onVanish = null } = {}) {
    if (!this.active) return;
    if (!zone || zone !== this.zone || !this.root?.parent) {
      this.clear();
      return;
    }

    const stepDt = Number.isFinite(dt) ? Math.max(0, Math.min(0.15, dt)) : 0;
    const camPos = camera?.position || controller?.position;
    if (!camPos) return;

    _toGuard.set(this.root.position.x - camPos.x, 0, this.root.position.z - camPos.z);
    const dist = _toGuard.length();
    if (dist > 16) {
      this.clear();
      return;
    }

    const fwd = horizontalViewDirection(camera, controller, _dir);
    const gaze = dist > 1e-4 ? fwd.dot(_toGuard.divideScalar(dist)) : 1;
    const heading = Math.atan2(this.root.position.x - camPos.x, this.root.position.z - camPos.z);

    this.rig.animate(stepDt, camPos, heading);

    if (this.state === 'WAITING_BEHIND') {
      // Never auto-despawn while standing behind the player. Wait patiently until the player turns to look.
      this.waitDuration += stepDt;
      if(this.waitDuration>=this.breathAt){
        soundManager.playThreatApproach('breath',this.root.position);
        this.breathAt=this.waitDuration+4.8;
      }
      if (gaze > 0.60 && dist < 8.5) {
        this.state = 'SEEN_STARING';
        this.seenDuration = 0;
        this.seenElapsed = 0;
        if (this.rimLight) this.rimLight.intensity = 2.35;
        if (this.rig.head?.rotation) {
          this.rig.head.rotation.x = 0.05;
          this.rig.head.rotation.z = -0.14;
        }
        soundManager.playJumpScareSting('guard',this.root.position);
        controller?.triggerCameraJolt?.(0.055);
        onJumpScare?.('guard', this.root);
      }
      return;
    }

    if (this.state === 'SEEN_STARING') {
      this.seenElapsed += stepDt;
      if (this.rimLight) {
        this.rimLight.intensity = THREE.MathUtils.damp(this.rimLight.intensity, 0.26, 4.5, stepDt);
      }
      if (gaze >= 0.15) {
        // Player is still looking at (or shining the flashlight toward) the guard: NEVER disappear while watched.
        this.seenDuration += stepDt;
        if (this.rig.head?.rotation) {
          this.rig.head.rotation.z = -0.14 + Math.sin(this.seenDuration * 3.1) * 0.03;
        }
        return;
      }

      if (this.seenElapsed >= 0.45 && gaze < 0.12) {
        // Player turned away after seeing him: vanish cleanly out of sight.
        soundManager.playGuardVanishCue(this.root.position);
        this.state = 'VANISHED';
        this.clearMesh();
        this.zone = null;

        onVanish?.();
      }
    }
  }
}

export class NightScareDirector {
  constructor({ soundManager: audio = soundManager, controller, uiManager, isEnabled = () => true, blocked = () => false } = {}) {
    this.audio = audio;
    this.controller = controller;
    this.uiManager = uiManager;
    this.isEnabled = isEnabled;
    this.blocked = blocked;

    this.stalker = new BehindGuardStalker();
    this.shockLevel = 0;
    this.shockKind = 'guard';
    this.scareOverlayTimer = null;

    this.previousZone = null;
    this.previousZoneId = null;
    this.cooldown = 24;
    this.lastKind = '';
    this.scareCount = 0;

    this.transientZone = null;
    this.transientElapsed = 0;
    this.transientDuration = 0;
    this.transientRunner = null;
    this.transientLight = null;
    this.transientLightRestore = 0;
  }

  get activeBehindGuard() {
    return this.stalker;
  }

  clearTransient() {
    if (this.transientLight) {
      this.transientLight.intensity = this.transientLightRestore;
      this.transientLight = null;
    }
    if (this.transientRunner) {
      try { this.transientRunner(999); } catch {}
      this.transientRunner = null;
    }
    this.transientZone = null;
    this.transientElapsed = 0;
    this.transientDuration = 0;
  }

  clearActive() {
    this.stalker.clear();
    this.clearTransient();
    this.shockLevel = 0;
    this.hideShockOverlay();
  }

  hideShockOverlay() {
    if (this.scareOverlayTimer) {
      clearTimeout(this.scareOverlayTimer);
      this.scareOverlayTimer = null;
    }
    const overlay = globalThis.document?.getElementById?.('scare-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      delete overlay.dataset.kind;
    }
  }

  triggerShock(kind = 'guard', intensity = 1.0) {
    vibrateShift(intensity>=.6?'shock':'warning');
    this.shockKind = kind;
    this.shockLevel = Math.max(this.shockLevel, Math.max(0, Math.min(1, Number(intensity) || 1)));
    const overlay = globalThis.document?.getElementById?.('scare-overlay');
    if (overlay) {
      overlay.dataset.kind = kind;
      if(overlay.classList.contains('active')){
        const strobe=overlay.getAnimations?.().find(a=>a.animationName==='scare-strobe');
        if(strobe)strobe.currentTime=0;
      }else overlay.classList.add('active');
      if (this.scareOverlayTimer) clearTimeout(this.scareOverlayTimer);
      this.scareOverlayTimer = setTimeout(() => {
        overlay.classList.remove('active');
        delete overlay.dataset.kind;
      }, 420);
      this.scareOverlayTimer.unref?.();
    }
  }

  armOnZoneEnter(zoneId) {
    this.clearActive();
    this.previousZoneId = zoneId;
    if (!ELIGIBLE_SCARE_ZONES.has(zoneId)) return;
    const cap = this.scareCount === 0 ? 24 : 28;
    if (this.cooldown > cap) {
      this.cooldown = 16 + Math.random() * 12;
    }
  }

  armAfterBeat() {
    this.cooldown = Math.min(this.cooldown, 14 + Math.random() * 10);
  }

  flickerNearestLight(zone, dimFactor = 0.14) {
    if (!zone?.zoneGroup?.traverse) return;
    let nearest = null;
    let bestSq = Infinity;
    const lp = new THREE.Vector3();
    zone.zoneGroup.traverse(obj => {
      if (!obj.isPointLight) return;
      obj.getWorldPosition(lp);
      const sq = this.controller?.position ? lp.distanceToSquared(this.controller.position) : 0;
      if (sq < bestSq) {
        bestSq = sq;
        nearest = obj;
      }
    });
    if (!nearest) return;
    this.transientLight = nearest;
    this.transientLightRestore = nearest.intensity;
    nearest.intensity = this.transientLightRestore * dimFactor;
  }

  triggerBehindGuard(zone, camera, controller = this.controller, { whisper = null, withTap = false } = {}) {
    if (!this.isEnabled() || !zone) return false;
    if (this.stalker.active) return false;
    const spawned = this.stalker.spawn(zone, camera, controller);
    if (!spawned) return false;
    this.scareCount += 1;
    if (withTap) {
      try {
        this.transientZone = zone;
        this.transientElapsed = 0;
        this.transientDuration = 0.8;
        this.transientRunner = shoulderTap(zone, camera);
      } catch {}
    }
    if (whisper) {
      this.uiManager?.showSubtitle?.('身後', whisper, 3400);
    }
    return true;
  }

  triggerRandomScare(zone, zoneId, camera, storyTime = '18:00') {
    if (!zone || !this.isEnabled() || !ELIGIBLE_SCARE_ZONES.has(zoneId)) return false;

    if(hallOccupied(zone))return false;
    const hour = Number(String(storyTime || '18:00').slice(0, 2));
    const lateNight = hour < 7 || hour >= 22;
    const candidates = this.scareCount === 0
      ? ['behind_guard', 'shoulder_tap_guard']
      : ['behind_guard', 'shoulder_tap_guard', 'corridor_flash_annie', 'door_slam_flicker', 'rain_boots', 'falling_pot'].filter(k => k !== this.lastKind);

    const choice = candidates[Math.floor(Math.random() * candidates.length)] || 'behind_guard';
    this.lastKind = choice;

    if (choice==='rain_boots'||choice==='falling_pot'){
      this.clearTransient();
      const fright=hallFright(zone,camera,this.controller,choice,this.audio,()=>{
        this.triggerShock('slam',.65);
        this.audio.playJumpScareSting('slam');
        this.controller.triggerCameraJolt?.(.032);
      });
      if(fright){
        this.transientZone=zone;
        this.transientDuration=fright.duration;
        this.transientRunner=fright.tick;
        this.scareCount++;
        this.cooldown=(lateNight?42:55)+Math.random()*24;
        return true;
      }
    }

    if (choice === 'behind_guard') {
      const ok = this.triggerBehindGuard(zone, camera, this.controller, {
        whisper: '……身後忽然傳來兩聲沉重的皮鞋落地聲，然後停住了。'
      });
      if (ok) {
        this.cooldown = (lateNight ? 44 : 56) + Math.random() * 24;
        return true;
      }
    }

    if (choice === 'shoulder_tap_guard') {
      const ok = this.triggerBehindGuard(zone, camera, this.controller, {
        withTap: true,
        whisper: '有人從背後輕拍了你的肩膀。「別回頭……」'
      });
      if (ok) {
        this.cooldown = (lateNight ? 46 : 58) + Math.random() * 24;
        return true;
      }
    }

    if (choice === 'corridor_flash_annie' && camera && this.controller?.position) {
      const fwd = horizontalViewDirection(camera, this.controller, _dir);
      const clearAhead = !this.controller.checkCollision?.(
        this.controller.position.x + fwd.x * 1.15,
        this.controller.position.z + fwd.z * 1.15
      ) && !isLineBlocked(
        this.controller.colliders,
        this.controller.position.x,
        this.controller.position.y,
        this.controller.position.z,
        this.controller.position.x + fwd.x * 1.2,
        this.controller.position.z + fwd.z * 1.2
      );
      if (clearAhead) {
        try {
          this.clearTransient();
          this.transientZone = zone;
          this.transientElapsed = 0;
          this.transientDuration = 0.72;
          this.transientRunner = revealAnnie(zone, camera);
          this.flickerNearestLight(zone, 0.12);
          this.audio.playJumpScareSting('flash');
          this.controller.triggerCameraJolt?.(0.048);
          this.triggerShock('flash', 0.95);
          this.scareCount += 1;
          this.cooldown = (lateNight ? 42 : 55) + Math.random() * 24;
          return true;
        } catch {}
      }
    }

    // Fallback or door_slam_flicker
    this.clearTransient();
    this.transientZone = zone;
    this.transientElapsed = 0;
    this.transientDuration = 0.45;
    this.flickerNearestLight(zone, 0.16);
    this.audio.playJumpScareSting('slam');
    this.controller?.triggerCameraJolt?.(0.05);
    this.triggerShock('slam', 0.85);
    this.uiManager?.showSubtitle?.('走廊', '身後某扇病房門像是被誰猛力甩上，門鎖跟著震響。', 2800);
    this.scareCount += 1;
    this.cooldown = (lateNight ? 42 : 55) + Math.random() * 24;
    return true;
  }

  updateShock(dt) {
    if (this.shockLevel <= 0) return;
    this.shockLevel *= Math.exp(-7.5 * Math.max(dt, 0));
    if (this.shockLevel < 0.005) this.shockLevel = 0;
  }

  updateStalkerOnly(dt, zone, camera) {
    const stepDt = Number.isFinite(dt) ? Math.max(0, Math.min(0.15, dt)) : 0;
    this.updateShock(stepDt);

    if (this.transientZone && this.transientZone === zone) {
      this.transientElapsed += stepDt;
      if (this.transientRunner) {
        this.transientRunner(this.transientElapsed);
      }
      if (this.transientElapsed >= this.transientDuration) {
        this.clearTransient();
      }
    } else if (this.transientZone) {
      this.clearTransient();
    }

    if (this.stalker.active) {
      this.stalker.update(stepDt, zone, camera, this.controller, {
        onJumpScare: () => {
          this.triggerShock('guard', 1.0);
          this.uiManager?.showSubtitle?.('警衛', '「……原來你在這裡。別轉開。」', 2600);
        },
        onVanish: () => {
          this.cooldown = Math.max(this.cooldown, 45);
        }
      });
    }
  }

  update(dt, zone, zoneId, camera, storyTime = '18:00') {
    if (zone !== this.previousZone) {
      this.previousZone = zone;
      this.armOnZoneEnter(zoneId);
    }

    if (!this.isEnabled()) {
      if (this.stalker.active || this.transientRunner) this.clearActive();
      return;
    }

    this.updateStalkerOnly(dt, zone, camera);

    if (!zone || !ELIGIBLE_SCARE_ZONES.has(zoneId)) return;
    if (this.blocked?.()) return;
    if (this.stalker.active || this.transientRunner) return;

    this.cooldown -= Math.max(0, Math.min(0.15, Number(dt) || 0));
    if (this.cooldown <= 0) {
      const triggered = this.triggerRandomScare(zone, zoneId, camera, storyTime);
      if (!triggered) this.cooldown = 8;
    }
  }
}
