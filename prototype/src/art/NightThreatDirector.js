import {vibrateShift} from './ShiftFeedback.js';
import {buildWetTrail} from './HallFrights.js';
import {obstacles,pathClear} from './HallClearance.js';
import {hallReady,occupyHall} from './HallEncounter.js';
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

export function findForwardFloorSpot(controller, camera, distances = [3.4, 2.8, 2.25],zone) {
  if (!controller?.position) return null;
  const fwd = horizontalForward(camera, controller, _fwd);
  const px = controller.position.x;
  const pz = controller.position.z;
  const py = controller.position.y || 1.7;
  const eye = controller.eyeHeight || 1.7;
  const boxes=obstacles(zone,controller);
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
      if (!pathClear(boxes,controller.position,{x,y:floorY,z},.25)) continue;
      return { x, y: floorY, z };
    }
  }

  return null;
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
    this.cooldown = 90+Math.random()*54;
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
    const {mesh,zone}=threat;
    if(mesh.userData.interactable){
      mesh.userData.interactable=false;
      const i=zone.interactables?.indexOf(mesh)??-1;
      if(i>=0)zone.interactables.splice(i,1);
      if(this.controller?.currentInteractable===mesh.userData){
        this.controller.currentInteractable=null;
        this.controller.onHoverChange?.(null);
      }
    }
    mesh.removeFromParent();
    disposeZoneArt(threat.mesh);
    threat.mesh = null;
  }

  clearActive({ keepBanner = false } = {}) {
    if(this.clue)this.disposeThreatMesh(this.clue);
    this.clue=null;
    if (this.activeThreat) {
      // Do not replay an interrupted warning as soon as a menu closes.
      this.activeThreat.zone.scareCast?.schedule.rest();
      this.cooldown=Math.max(this.cooldown,90);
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
    if(!hallReady(zone)&&!force)return false;
    if (this.activeThreat||this.clue) this.clearActive();
    this.previousZone = zone;

    const resolvedKind = kind === 'patrol_sweep' || kind === 'wet_trace'
      ? kind
      : this.lastKind === 'patrol_sweep' ? 'wet_trace' : 'patrol_sweep';

    const px = this.controller?.position?.x ?? 0;
    const pz = this.controller?.position?.z ?? 0;
    const touch = Boolean(this.isTouchMode?.());

    if (resolvedKind === 'patrol_sweep') {
      this.lastKind=resolvedKind;
      // Audible footsteps reserve the hall; a real guard only arrives on a missed roll call.
      const mesh=new THREE.Group();
      mesh.name='PatrolFootsteps';
      mesh.position.copy(this.controller.position).addScaledVector(horizontalForward(camera,this.controller,_fwd),2);
      zone.zoneGroup.add(mesh);
      occupyHall(zone,mesh,false);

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
        mesh,
        zone,
        zoneId
      };

      vibrateShift('warning');
      this.soundManager?.playThreatApproach?.('patrol',this.activeThreat.mesh?.position);
      this.updateCue({
        visible: true,
        state: 'danger',
        badge: '夜間巡查',
        title: '警衛正在點名',
        hint: touch ? '點擊「手電筒」關閉照明，並原地靜止屏息' : '按 F 關閉手電筒，並原地靜止直到腳步遠去',
        progress: 1
      });
      return true;
    }

    const spot = findForwardFloorSpot(this.controller,camera,undefined,zone);
    if (!spot) return false;
    this.lastKind=resolvedKind;
    const mesh = buildWetTrail();
    mesh.position.set(spot.x, spot.y, spot.z);
    mesh.lookAt(px,spot.y,pz);
    zone.zoneGroup.add(mesh);
    occupyHall(zone,mesh,false);

    this.activeThreat = {
      kind: 'wet_trace',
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
    this.soundManager?.playSpatialCue?.('step',mesh.position);
    this.updateCue({
      visible: true,
      state: 'danger',
      badge: '水漬',
      title: '地上有一串濕腳印',
      hint: touch ? '打開手電筒，照著地上的腳印' : '按 F 開啟手電筒，照著腳印約一秒',
      progress: 0
    });
    return true;
  }

  finishThreat(survived, camera, kind) {
    const threat = this.activeThreat;
    if (!threat) return;
    const zone = threat.zone;
    if(survived&&kind==='wet_trace'){
      this.clue=threat;
      threat.elapsed=0;
      threat.mesh.userData.interactable=true;
      zone.interactables?.push(threat.mesh);
    }else this.disposeThreatMesh(threat);
    this.activeThreat = null;
    this.lampLevel = 1;

    if (survived) {
      this.survivedCount += 1;
      this.soundManager?.playThreatResolve?.(true);
      this.cooldown=165+Math.random()*65;
      zone.scareCast?.schedule.rest();
      this.updateCue({
        visible: true,
        state: 'safe',
        badge: kind === 'patrol_sweep' ? '安全通過' : '找到紅雨鞋',
        title: kind === 'patrol_sweep' ? '警衛沒有停下腳步' : '腳印停在一雙小鞋前',
        hint: kind === 'patrol_sweep' ? '有人替你答了「到」。聲音從床底傳來。' : '靠近查看鞋底，那裡黏著半張回程聯。',
        progress: null,
        autoHideMs: 2400
      });
      return;
    }

    this.caughtCount += 1;
    this.cooldown=165+Math.random()*65;
    if (kind === 'patrol_sweep') {
      vibrateShift('overload');
      this.torchOverload = 3.2;
      // No double scare: only the guard's first visible reaction gets a sting.
      const arrived=this.nightScareDirector?.triggerBehindGuard?.(zone,camera,this.controller,{withTap:true});
      if(!arrived)zone.scareCast?.schedule.rest();
      this.soundManager?.playThreatResolve?.(false);
      this.updateCue({
        visible: true,
        state: 'danger',
        badge: '巡查鎖定',
        title: '手電筒過載短路',
        hint: arrived?'兩下拍肩。有人在等你回頭。':'巡查簿翻過一頁。腳步聲遠了。',
        progress: null,
        autoHideMs: 2600
      });
    } else {
      zone.scareCast?.schedule.rest();
      this.updateCue({
        visible: true,
        state: 'danger',
        badge: '水漬已乾',
        title: '腳印在原地消失了',
        hint: '只剩輪子軋過濕地的聲音。',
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

    if(this.clue){
      if(!this.isBlocked?.())this.clue.elapsed+=stepDt;
      if(this.clue.elapsed>18&&this.controller?.currentInteractable!==this.clue.mesh.userData)this.clearActive();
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

        const dimTarget = reduced ? 0.86 : 0.42;
        const dimProgress = Math.min(1, threat.elapsed / 1.4);
        this.lampLevel = 1 - (1 - dimTarget) * dimProgress;

        if (threat.elapsed < threat.telegraphDur) {
          this.updateCue({
            visible: true,
            state: 'danger',
            badge: '夜間巡查',
            title: '警衛正在點名',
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

      // wet_trace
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

      threat.mesh.userData.develop(threat.elapsed,threat.banishProgress);
      if (threat.banishProgress >= 1) {
        this.finishThreat(true, camera, 'wet_trace');
        return;
      }
      if (threat.elapsed >= threat.telegraphDur) {
        this.finishThreat(false, camera, 'wet_trace');
        return;
      }

      this.updateCue({
        visible: true,
        state: 'danger',
        badge: litAndAimed ? '腳印漸漸清楚' : '水漬',
        title: '地上有一串濕腳印',
        hint: litAndAimed
          ? '保持光束照著腳印…'
          : (touch ? '打開手電筒，照著地上的腳印' : '按 F 開啟手電筒，照著腳印約一秒'),
        progress: threat.banishProgress
      });
      return;
    }

    if (!zone || !ELIGIBLE_THREAT_ZONES.has(zoneId) || this.isBlocked?.()) return;

    this.cooldown -= stepDt*pace;
    if (this.cooldown <= 0) {
      const triggered = this.triggerThreat(null, zone, zoneId, camera);
      if (!triggered) this.cooldown = 12+Math.random()*18;
    }
  }
}
