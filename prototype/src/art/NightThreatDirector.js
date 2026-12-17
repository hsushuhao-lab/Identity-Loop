import {vibrateShift} from './ShiftFeedback.js';
import {hallOccupied,occupyHall} from './HallEncounter.js';
import * as THREE from 'three';
import { disposeZoneArt } from './ArtResources.js';

export const ELIGIBLE_THREAT_ZONES = new Set([
  'first_campus_1f',
  'first_campus_2f',
  'first_campus_3f',
  'first_campus_4f',
  'first_campus_8f',
  'second_campus_1f',
  'second_campus_2f',
  'second_campus_5f',
  'phantom_6f'
]);

const _fwd = new THREE.Vector3();
const _rayOrigin = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _ray = new THREE.Ray();
const _rayHit = new THREE.Vector3();

function isReducedMotion() {
  return Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
}

function horizontalForward(camera, controller, out) {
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

export function findForwardFloorSpot(controller, camera, distances = [4.2, 3.4, 5.0, 2.8]) {
  if (!controller?.position) return null;
  const fwd = horizontalForward(camera, controller, _fwd);
  const px = controller.position.x;
  const pz = controller.position.z;
  const py = controller.position.y || 1.7;
  const eye = controller.eyeHeight || 1.7;
  const probeY = py - eye + 1.0;
  const angles = [0, 0.28, -0.28, 0.48, -0.48];

  for (const angle of angles) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const dx = fwd.x * cos - fwd.z * sin;
    const dz = fwd.x * sin + fwd.z * cos;
    for (const d of distances) {
      const x = px + dx * d;
      const z = pz + dz * d;
      if (controller.checkCollision?.(x, z)) continue;
      const floorY = typeof controller.supportedHeight === 'function' ? controller.supportedHeight(x, z) : py - eye;
      if (floorY === null) continue;
      if (isLineBlocked(controller.colliders, px, probeY, pz, x, z)) continue;
      return { x, y: floorY, z };
    }
  }

  return {
    x: px + fwd.x * 2.6,
    y: py - eye,
    z: pz + fwd.z * 2.6
  };
}

export function buildCornerStalkerMesh() {
  const root = new THREE.Group();
  root.name = 'ThreatCornerStalker';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0b1011,
    roughness: 0.92,
    emissive: 0x162925,
    emissiveIntensity: 0.22
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe9e1c4 });

  const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.27, 1.38, 12), bodyMat);
  cloak.position.y = 0.72;
  root.add(cloak);

  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), bodyMat);
  shoulders.scale.set(1.15, 0.72, 0.85);
  shoulders.position.y = 1.42;
  root.add(shoulders);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), bodyMat);
  head.position.set(0, 1.66, 0.04);
  head.rotation.z = 0.24;
  root.add(head);

  for (const sx of [-0.042, 0.042]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), eyeMat);
    eye.position.set(sx, 1.67, 0.145);
    root.add(eye);
  }

  const burnLight = new THREE.PointLight(0xaad5c7, 0.35, 2.8, 2);
  burnLight.position.set(0, 1.45, 0.42);
  root.add(burnLight);

  root.userData.bodyMat = bodyMat;
  root.userData.eyeMat = eyeMat;
  root.userData.burnLight = burnLight;
  root.traverse(obj => {
    obj.raycast = () => {};
  });
  return root;
}

export function buildPatrolShadowMesh() {
  const root = new THREE.Group();
  root.name = 'ThreatPatrolShadow';
  const mat = new THREE.MeshBasicMaterial({
    color: 0x080d0e,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.24, 1.44, 10), mat);
  torso.position.y = 0.75;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), mat);
  head.position.y = 1.62;
  root.add(torso, head);
  root.userData.shadowMat = mat;
  root.traverse(obj => {
    obj.raycast = () => {};
  });
  return root;
}

export class NightThreatDirector {
  constructor({
    soundManager = null,
    controller = null,
    uiManager = null,
    nightScareDirector = null,
    isEnabled = () => true,
    isBlocked = () => false,
    isTorchOn = () => false,
    isTouchMode = () => false
  } = {}) {
    this.soundManager = soundManager;
    this.controller = controller;
    this.uiManager = uiManager;
    this.nightScareDirector = nightScareDirector;
    this.isEnabled = isEnabled;
    this.isBlocked = isBlocked;
    this.isTorchOn = isTorchOn;
    this.isTouchMode = isTouchMode;

    this.lampLevel = 1;
    this.torchOverload = 0;
    this.cooldown = 48;
    this.activeThreat = null;
    this.lastKind = null;
    this.survivedCount = 0;
    this.caughtCount = 0;
    this.cueHideTimer = null;
    this.previousZone = null;
  }

  get active() {
    return Boolean(this.activeThreat);
  }

  updateCue({ visible = false, state = 'danger', badge = '', title = '', hint = '', progress = null, autoHideMs = 0 } = {}) {
    if (this.cueHideTimer) {
      clearTimeout(this.cueHideTimer);
      this.cueHideTimer = null;
    }
    const doc = globalThis.document;
    const el = doc?.getElementById?.('threat-cue');
    if (!el) return;

    if (!visible) {
      el.classList.remove('visible');
      el.hidden = true;
      delete el.dataset.state;
      return;
    }

    const badgeEl = doc.getElementById('threat-cue-badge');
    const titleEl = doc.getElementById('threat-cue-title');
    const hintEl = doc.getElementById('threat-cue-hint');
    const meterEl = doc.getElementById('threat-cue-meter');
    const fillEl = doc.getElementById('threat-cue-fill');

    if (badgeEl) badgeEl.textContent = badge;
    if (titleEl) titleEl.textContent = title;
    if (hintEl) hintEl.textContent = hint;
    if (meterEl && fillEl) {
      if (progress === null || progress === undefined) {
        meterEl.hidden = true;
      } else {
        meterEl.hidden = false;
        fillEl.style.width = `${Math.max(0, Math.min(100, Math.round(progress * 100)))}%`;
      }
    }

    el.dataset.state = state;
    el.hidden = false;
    el.classList.add('visible');

    if (autoHideMs > 0) {
      this.cueHideTimer = setTimeout(() => {
        el.classList.remove('visible');
        el.hidden = true;
        delete el.dataset.state;
      }, autoHideMs);
      this.cueHideTimer.unref?.();
    }
  }

  disposeThreatMesh(threat = this.activeThreat) {
    if (!threat?.mesh) return;
    if (threat.mesh.parent) threat.mesh.parent.remove(threat.mesh);
    disposeZoneArt(threat.mesh);
    threat.mesh = null;
  }

  clearActive({ keepBanner = false } = {}) {
    if (this.activeThreat) {
      this.disposeThreatMesh(this.activeThreat);
      this.activeThreat = null;
    }
    this.lampLevel = 1;
    if (!keepBanner) {
      this.updateCue({ visible: false });
    }
  }

  triggerThreat(kind, zone, zoneId, camera, { force = false } = {}) {
    if (!zone?.zoneGroup || (!force && (!this.isEnabled() || !ELIGIBLE_THREAT_ZONES.has(zoneId)))) {
      return false;
    }
    if (this.activeThreat) this.clearActive();
    this.previousZone = zone;

    const resolvedKind = kind === 'patrol_sweep' || kind === 'corner_stalker'
      ? kind
      : this.lastKind === 'patrol_sweep' ? 'corner_stalker' : 'patrol_sweep';
    this.lastKind = resolvedKind;

    const px = this.controller?.position?.x ?? 0;
    const pz = this.controller?.position?.z ?? 0;
    const touch = Boolean(this.isTouchMode?.());

    if (resolvedKind === 'patrol_sweep') {
      if (hallOccupied(zone)) return false;
      const spot = findForwardFloorSpot(this.controller, camera, [6.2, 5.2, 4.2, 3.2]);
      let mesh = null;
      if (spot && zone.zoneGroup) {
        mesh = buildPatrolShadowMesh();
        mesh.position.set(spot.x, spot.y, spot.z);
        zone.zoneGroup.add(mesh);
        occupyHall(zone,mesh);
      }

      this.activeThreat = {
        kind: 'patrol_sweep',
        phase: 'telegraph',
        elapsed: 0,
        telegraphDur: 4.2,
        resolveDur: 2.6,
        exposureTime: 0,
        secondPulseSent: false,
        lastX: px,
        lastZ: pz,
        anchorX: spot?.x ?? px,
        anchorZ: spot?.z ?? pz,
        mesh,
        zone,
        zoneId
      };

      vibrateShift('warning');
      this.soundManager?.playThreatApproach?.('patrol',this.activeThreat.mesh?.position);
      this.updateCue({
        visible: true,
        state: 'danger',
        badge: '異常逼近',
        title: '異常巡查逼近',
        hint: touch ? '點擊「手電筒」關閉照明，並原地靜止屏息' : '按 F 關閉手電筒，並原地靜止直到腳步遠去',
        progress: 1
      });
      return true;
    }

    const spot = findForwardFloorSpot(this.controller, camera, [4.2, 3.4, 5.0, 2.8]);
    if (!spot) return false;
    const mesh = buildCornerStalkerMesh();
    mesh.position.set(spot.x, spot.y, spot.z);
    mesh.lookAt(px, spot.y + 1.4, pz);
    zone.zoneGroup.add(mesh);

    this.activeThreat = {
      kind: 'corner_stalker',
      phase: 'telegraph',
      elapsed: 0,
      telegraphDur: 5.4,
      banishProgress: 0,
      originX: spot.x,
      originZ: spot.z,
      mesh,
      zone,
      zoneId
    };

    vibrateShift('warning');
    this.soundManager?.playThreatApproach?.('stalker',mesh.position);
    this.updateCue({
      visible: true,
      state: 'danger',
      badge: '強烈凝視',
      title: '暗角窺視異象',
      hint: touch ? '開啟「手電筒」並對準暗影照射驅散' : '按 F 開啟手電筒並直視暗影（約 1 秒）將其驅散',
      progress: 0
    });
    return true;
  }

  finishThreat(survived, camera, kind) {
    const threat = this.activeThreat;
    if (!threat) return;
    const zone = threat.zone;
    const point=threat.mesh?.position;
    this.disposeThreatMesh(threat);
    this.activeThreat = null;
    this.lampLevel = 1;

    if (survived) {
      this.survivedCount += 1;
      this.soundManager?.playThreatResolve?.(true);
      this.cooldown = kind === 'patrol_sweep' ? 72 : 68;
      this.updateCue({
        visible: true,
        state: 'safe',
        badge: kind === 'patrol_sweep' ? '安全通過' : '驅散成功',
        title: kind === 'patrol_sweep' ? '已避開異常巡查' : '已用強光驅散暗角異象',
        hint: kind === 'patrol_sweep' ? '走廊暫時恢復平靜' : '暗影被手電筒光束逼退回深處',
        progress: null,
        autoHideMs: 2400
      });
      return;
    }

    this.caughtCount += 1;
    this.cooldown = 75;
    if (kind === 'patrol_sweep') {
      vibrateShift('overload');
      this.torchOverload = 3.2;
      this.soundManager?.playJumpScareSting?.('guard',point);
      this.soundManager?.playThreatResolve?.(false);
      this.controller?.triggerCameraJolt?.(0.068);
      this.nightScareDirector?.triggerShock?.('guard', 1.0);
      this.nightScareDirector?.triggerBehindGuard?.(zone, camera, this.controller, {
        whisper: '「燈光太亮了……別回頭。」',
        withTap: true
      });
      this.updateCue({
        visible: true,
        state: 'danger',
        badge: '巡查鎖定',
        title: '手電筒過載短路',
        hint: '身後傳來沉重皮鞋聲……別急著回頭',
        progress: null,
        autoHideMs: 2600
      });
    } else {
      this.soundManager?.playJumpScareSting?.('flash',point);
      this.controller?.triggerCameraJolt?.(0.072);
      this.nightScareDirector?.triggerShock?.('flash', 1.0);
      this.updateCue({
        visible: true,
        state: 'danger',
        badge: '遭暗影撲襲',
        title: '未能及時驅散暗影',
        hint: '開啟手電筒直視暗角陰影即可將其驅離',
        progress: null,
        autoHideMs: 2600
      });
    }
  }

  update(dt, zone, zoneId, camera, pace=1) {
    const stepDt = Number.isFinite(dt) ? Math.max(0, Math.min(0.15, dt)) : 0;

    if (zone !== this.previousZone) {
      this.previousZone = zone;
      this.clearActive();
    }

    if (this.torchOverload > 0) {
      this.torchOverload = Math.max(0, this.torchOverload - stepDt);
    }

    if (!this.isEnabled()) {
      this.clearActive();
      return;
    }

    if (this.activeThreat) {
      const threat = this.activeThreat;
      if (zone !== threat.zone || this.isBlocked?.()) {
        this.clearActive();
        return;
      }

      threat.elapsed += stepDt;
      const reduced = isReducedMotion();
      const px = this.controller?.position?.x ?? 0;
      const pz = this.controller?.position?.z ?? 0;
      const touch = Boolean(this.isTouchMode?.());

      if (threat.kind === 'patrol_sweep') {
        const total = threat.telegraphDur + threat.resolveDur;
        if (!threat.secondPulseSent && threat.elapsed >= 2.1) {
          threat.secondPulseSent = true;
          this.soundManager?.playThreatApproach?.('patrol',this.activeThreat.mesh?.position);
        }

        const speed = stepDt > 1e-4 ? Math.hypot(px - threat.lastX, pz - threat.lastZ) / stepDt : 0;
        threat.lastX = px;
        threat.lastZ = pz;

        if (threat.mesh) {
          const drift = Math.sin(threat.elapsed * 1.4) * 0.75;
          threat.mesh.position.x = threat.anchorX + drift * 0.35;
          threat.mesh.position.z = threat.anchorZ + drift * 0.35;
          if (threat.mesh.userData.shadowMat) {
            threat.mesh.userData.shadowMat.opacity = threat.elapsed < threat.telegraphDur
              ? 0.45 + 0.35 * (threat.elapsed / threat.telegraphDur)
              : 0.78;
          }
        }

        const dimTarget = reduced ? 0.86 : 0.42;
        const dimProgress = Math.min(1, threat.elapsed / 1.4);
        this.lampLevel = 1 - (1 - dimTarget) * dimProgress;

        if (threat.elapsed < threat.telegraphDur) {
          this.updateCue({
            visible: true,
            state: 'danger',
            badge: '異常逼近',
            title: '異常巡查逼近',
            hint: touch ? '點擊「手電筒」關閉照明，並原地靜止屏息' : '按 F 關閉手電筒，並原地靜止直到腳步遠去',
            progress: Math.max(0, 1 - threat.elapsed / total)
          });
        } else {
          const exposed = Boolean(this.isTorchOn?.()) || speed > 0.45;
          if (exposed) {
            threat.exposureTime += stepDt;
          } else {
            threat.exposureTime = Math.max(0, threat.exposureTime - stepDt * 0.5);
          }
          if (threat.exposureTime >= 0.42) {
            this.finishThreat(false, camera, 'patrol_sweep');
            return;
          }
          if (threat.elapsed >= total) {
            this.finishThreat(true, camera, 'patrol_sweep');
            return;
          }
          this.updateCue({
            visible: true,
            state: 'danger',
            badge: '巡查通過',
            title: '維持關燈與靜止…',
            hint: exposed ? '警告：光源或移動已被察覺！立即關燈停止' : '做得好——保持黑暗與靜止直到腳步遠離',
            progress: Math.max(0, 1 - threat.elapsed / total)
          });
        }
        return;
      }

      // corner_stalker
      this.lampLevel = reduced ? 0.90 : 0.62;
      const fwd = horizontalForward(camera, this.controller, _fwd);
      const mx = threat.mesh?.position?.x ?? threat.originX;
      const mz = threat.mesh?.position?.z ?? threat.originZ;
      const dx = mx - px;
      const dz = mz - pz;
      const dist = Math.hypot(dx, dz);
      const dot = dist > 0.2 ? (fwd.x * (dx / dist) + fwd.z * (dz / dist)) : 1;

      const litAndAimed = Boolean(this.isTorchOn?.()) && this.torchOverload <= 0 && dot >= 0.78;
      if (litAndAimed) {
        threat.banishProgress = Math.min(1, threat.banishProgress + stepDt / 1.1);
      } else {
        threat.banishProgress = Math.max(0, threat.banishProgress - stepDt * 0.25);
      }

      if (threat.mesh) {
        if(!threat.breathed&&threat.elapsed>=2.45){
          threat.breathed=true;
          this.soundManager?.playThreatApproach?.('breath',threat.mesh.position);
        }
        const creep = Math.min(0.45, (threat.elapsed / threat.telegraphDur) * 0.45) * (1 - threat.banishProgress);
        threat.mesh.position.x = threat.originX + (px - threat.originX) * creep;
        threat.mesh.position.z = threat.originZ + (pz - threat.originZ) * creep;
        threat.mesh.lookAt(px, threat.mesh.position.y + 1.4, pz);
        const scale = Math.max(0.45, 1 - threat.banishProgress * 0.52);
        threat.mesh.scale.setScalar(scale);
        if (threat.mesh.userData.bodyMat) {
          threat.mesh.userData.bodyMat.emissiveIntensity = 0.22 + threat.banishProgress * 2.1;
        }
        if (threat.mesh.userData.burnLight) {
          threat.mesh.userData.burnLight.intensity = 0.35 + threat.banishProgress * 1.8;
        }
      }

      if (threat.banishProgress >= 1) {
        this.finishThreat(true, camera, 'corner_stalker');
        return;
      }
      if (threat.elapsed >= threat.telegraphDur) {
        this.finishThreat(false, camera, 'corner_stalker');
        return;
      }

      this.updateCue({
        visible: true,
        state: 'danger',
        badge: litAndAimed ? '正在驅散' : '強烈凝視',
        title: '暗角窺視異象',
        hint: litAndAimed
          ? '持續用強光照射暗影直到消散…'
          : (touch ? '開啟「手電筒」並對準暗影照射驅散' : '按 F 開啟手電筒並直視暗影（約 1 秒）將其驅散'),
        progress: threat.banishProgress
      });
      return;
    }

    if (!zone || !ELIGIBLE_THREAT_ZONES.has(zoneId) || this.isBlocked?.()) return;

    this.cooldown -= stepDt*pace;
    if (this.cooldown <= 0) {
      const triggered = this.triggerThreat(null, zone, zoneId, camera);
      if (!triggered) this.cooldown = 12;
    }
  }
}
