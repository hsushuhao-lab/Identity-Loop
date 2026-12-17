import {vibrateShift} from './ShiftFeedback.js';
import * as THREE from 'three';
import { disposeZoneArt } from './ArtResources.js';

const ZONE_OPENING_SUBTITLES = Object.freeze({
  first_campus_3f: '「等等……剛剛走廊玻璃上閃過去的名牌，值班醫師那欄是空白的，簽到時間卻已經印著 04:09。」',
  first_campus_4f: '「護理站玻璃反光裡的名牌不對勁……職稱是值班醫師，姓名卻被塗黑了。」',
  first_campus_8f: '「玻璃櫥窗倒映出的名牌沒有名字——只有一行重複打印的 04:09。」',
  skybridge: '「天橋玻璃裡閃過一張被塗黑的值班名牌……這不是我剛簽的班。」'
});

const DEFAULT_OPENING_SUBTITLE = ZONE_OPENING_SUBTITLES.first_campus_3f;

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

export function createOpeningBadgeTexture(zoneId = 'first_campus_3f') {
  const doc = globalThis.document;
  if (typeof doc?.createElement === 'function') {
    const canvas = doc.createElement('canvas');
    if (canvas && typeof canvas.getContext === 'function') {
      canvas.width = 512;
      canvas.height = 320;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Dark frosted hospital glass & silver-halide reflection base
        const grad = ctx.createLinearGradient(0, 0, 512, 320);
        grad.addColorStop(0, '#0c1c1a');
        grad.addColorStop(0.55, '#132825');
        grad.addColorStop(1, '#091112');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 320);

        // Eerie frosted silhouette behind the badge
        ctx.fillStyle = 'rgba(182, 224, 212, 0.08)';
        ctx.beginPath();
        ctx.arc(412, 128, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(412, 248, 72, 92, 0, Math.PI, 0, false);
        ctx.fill();

        // Outer enamel card frame
        ctx.strokeStyle = '#c8aa6e';
        ctx.lineWidth = 3;
        ctx.strokeRect(20, 20, 472, 280);
        ctx.strokeStyle = 'rgba(146, 186, 170, 0.36)';
        ctx.lineWidth = 1;
        ctx.strokeRect(28, 28, 456, 264);

        // Header bar
        ctx.fillStyle = '#1c3731';
        ctx.fillRect(28, 28, 456, 46);
        ctx.fillStyle = '#e7cf96';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('青嶺醫療中心 1998 · 夜間值班打卡反射', 44, 58);

        // Redacted physician identity row (strictly spoiler-free)
        ctx.fillStyle = '#d8e3db';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText('值班醫師：', 44, 126);
        ctx.fillStyle = '#070a0a';
        ctx.fillRect(178, 98, 176, 36);
        ctx.strokeStyle = 'rgba(220, 184, 114, 0.55)';
        ctx.strokeRect(178, 98, 176, 36);
        ctx.fillStyle = '#b4c6bc';
        ctx.font = '20px monospace';
        ctx.fillText('████ / 待核對', 186, 123);

        // Duplicate 04:09 stamp anomaly
        ctx.fillStyle = '#cbd9cf';
        ctx.font = '20px sans-serif';
        const locLabel = zoneId === 'skybridge' ? '8F 連通天橋' : zoneId === 'first_campus_8f' ? '8F 文史區' : zoneId === 'first_campus_4f' ? '4F 護理站' : '3F 行政走廊';
        ctx.fillText(`巡查位置：${locLabel}`, 44, 170);
        ctx.fillStyle = '#f2b89b';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('簽到時間：04:09（重複簽到異常）', 44, 208);

        // Crack / warning line
        ctx.strokeStyle = 'rgba(218, 94, 84, 0.52)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(32, 232);
        ctx.lineTo(480, 224);
        ctx.stroke();

        ctx.fillStyle = '#f5d7ca';
        ctx.font = 'bold 24px serif';
        ctx.fillText('「這不是你的名字。」', 44, 268);

        const tex = new THREE.CanvasTexture(canvas);
        tex.needsUpdate = true;
        return tex;
      }
    }
  }
  const fallback = new THREE.DataTexture(new Uint8Array([18, 36, 32, 255]), 1, 1);
  fallback.needsUpdate = true;
  return fallback;
}

export class GoldenOpeningShock {
  constructor({
    identityManager = null,
    soundManager = null,
    controller = null,
    uiManager = null,
    nightScareDirector = null,
    persistentMemory = null,
    isEnabled = () => true,
    isBlocked = () => false,
    isFixture = () => false
  } = {}) {
    this.identityManager = identityManager;
    this.soundManager = soundManager;
    this.controller = controller;
    this.uiManager = uiManager;
    this.nightScareDirector = nightScareDirector;
    this.persistentMemory = persistentMemory;
    this.isEnabled = isEnabled;
    this.isBlocked = isBlocked;
    this.isFixture = isFixture;

    this.lampLevel = 1;
    this.active = false;
    this.phase = 'idle';
    this.elapsed = 0;
    this.armTimer = 3.2;
    this.group = null;
    this.plateMaterial = null;
    this.frameMaterial = null;
    this.texture = null;
    this.zone = null;
    this.zoneId = null;
    this.baseY = 1.62;
    this.phaseBTriggered = false;
  }

  buildBadge(zoneId) {
    const root = new THREE.Group();
    root.name = 'OpeningIdentityGhost';
    const tex=createOpeningBadgeTexture(zoneId);
    const plateMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
      forceSinglePass:true
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.58), plateMat);
    plate.name = 'OpeningIdentityPlate';
    root.add(plate);

    const frameMat = new THREE.MeshBasicMaterial({
      color: 0xc8aa6e,
      transparent: true,
      opacity: 0,
      wireframe: true
    });
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.62), frameMat);
    frame.position.z = 0.005;
    root.add(frame);

    root.traverse(obj => {
      obj.raycast = () => {};
    });

    return {zoneId,root,plateMat,frameMat,tex};
  }

  prepareBadge(zoneId) {
    if(this.active||this.isFixture?.()||this.preparedBadge?.zoneId===zoneId)return;
    const run=this.identityManager?.runSave;
    if(!run||run.openingHookSeen||run.runEnded||run.currentRouteStep>0)return;
    this.discardBadge();
    this.preparedBadge=this.buildBadge(zoneId);
    return this.preparedBadge.root;
  }

  discardBadge(){
    if(this.preparedBadge)disposeZoneArt(this.preparedBadge.root);
    this.preparedBadge=null;
  }

  clearActive() {
    if (this.group && this.group.parent) {
      this.group.parent.remove(this.group);
    }
    if (this.group) {
      disposeZoneArt(this.group);
    }
    this.group = null;
    this.plateMaterial = null;
    this.frameMaterial = null;
    this.texture = null;
    this.zone = null;
    this.zoneId = null;
    this.active = false;
    this.phase = 'idle';
    this.elapsed = 0;
    this.lampLevel = 1;
    this.phaseBTriggered = false;
  }

  triggerNow(zone, zoneId, camera, { force = false } = {}) {
    if (!zone?.zoneGroup || !camera) return false;
    const runSave = this.identityManager?.runSave;
    if (!force && runSave?.openingHookSeen) return false;

    this.clearActive();

    if (runSave) {
      runSave.openingHookSeen = true;
      this.identityManager?.save?.();
    }

    const fwd = horizontalForward(camera, this.controller, _fwd);
    const px = this.controller?.position?.x ?? camera.position?.x ?? 0;
    const py = camera.position?.y ?? this.controller?.position?.y ?? 1.7;
    const pz = this.controller?.position?.z ?? camera.position?.z ?? 0;

    let dist = 2.45;
    for (const candidate of [2.45, 1.85, 1.35]) {
      const tx = px + fwd.x * candidate;
      const tz = pz + fwd.z * candidate;
      if (!this.controller?.checkCollision?.(tx, tz)) {
        dist = candidate;
        break;
      }
    }

    const badge=this.preparedBadge?.zoneId===zoneId
      ? this.preparedBadge : this.buildBadge(zoneId);
    if(this.preparedBadge===badge)this.preparedBadge=null;
    const baseY=py-.08;
    badge.root.position.set(px+fwd.x*dist,baseY,pz+fwd.z*dist);
    badge.root.lookAt(px,baseY,pz);
    zone.zoneGroup.add(badge.root);
    this.group=badge.root;
    this.plateMaterial=badge.plateMat;
    this.frameMaterial=badge.frameMat;
    this.texture=badge.tex;
    this.zone = zone;
    this.zoneId = zoneId;
    this.baseY = baseY;
    vibrateShift('shock');
    this.active = true;
    this.phase = 'phaseA';
    this.elapsed = 0;
    this.phaseBTriggered = false;

    const scaresOn = this.isEnabled?.() !== false;
    this.soundManager?.playIdentityGlitchCue?.();

    const line = ZONE_OPENING_SUBTITLES[zoneId] || DEFAULT_OPENING_SUBTITLE;
    this.uiManager?.showSubtitle?.('值班醫師', line, 4600);
    this.uiManager?.showMainlinePulse?.(
      '名牌背面',
      '照片是我。姓名被刮掉了。背面寫著「請以本名簽退」。',
      5600
    );
    this.persistentMemory?.addJournalNote?.(
      'OPENING_IDENTITY_GLITCH',
      '開班異象：剛進入夜班就看見被塗黑的醫師名牌與 04:09 重複簽到印記。墨痕還沾在指尖。'
    );

    if (!scaresOn || isReducedMotion()) {
      this.lampLevel = 0.85;
    }
    return true;
  }

  update(delta, zone, zoneId, camera) {
    const dt = Number.isFinite(delta) ? Math.max(0, Math.min(0.15, delta)) : 0;

    if (this.active) {
      if (zone !== this.zone || this.isBlocked?.()) {
        this.clearActive();
        return;
      }

      this.elapsed += dt;
      const t = this.elapsed;
      const scaresOn = this.isEnabled?.() !== false;
      const reduced = isReducedMotion();

      if (this.group) {
        this.group.position.y = this.baseY + (reduced ? 0 : Math.sin(t * 2.4) * 0.025);
        if (camera?.position) {
          this.group.lookAt(camera.position.x, this.group.position.y, camera.position.z);
        }
      }

      if (t < 1.4) {
        this.phase = 'phaseA';
        const p = Math.min(1, t / 0.65);
        const alpha = 0.88 * p;
        if (this.plateMaterial) this.plateMaterial.opacity = alpha;
        if (this.frameMaterial) this.frameMaterial.opacity = alpha * 0.45;
        this.lampLevel = scaresOn && !reduced ? 1 - 0.58 * Math.min(1, t / 0.8) : 0.85;
      } else if (t < 3.2) {
        this.phase = 'phaseB';
        if (!this.phaseBTriggered) {
          this.phaseBTriggered = true;
          if (scaresOn) {
            this.nightScareDirector?.triggerShock?.('flash', 0.52);
            this.controller?.triggerCameraJolt?.(0.038);
            if (zoneId !== 'skybridge') {
              this.nightScareDirector?.triggerBehindGuard?.(zone, camera, this.controller, {
                withTap: false
              });
            }
          }
        }
        const jitter = scaresOn && !reduced ? 0.78 + 0.14 * Math.sin(t * 26) : 0.82;
        if (this.plateMaterial) this.plateMaterial.opacity = jitter;
        if (this.frameMaterial) this.frameMaterial.opacity = jitter * 0.45;
        this.lampLevel = scaresOn && !reduced ? 0.42 + 0.16 * Math.sin(t * 14) : 0.85;
      } else if (t < 4.8) {
        this.phase = 'phaseC';
        const fade = Math.max(0, 1 - (t - 3.2) / 1.6);
        if (this.plateMaterial) this.plateMaterial.opacity = 0.85 * fade;
        if (this.frameMaterial) this.frameMaterial.opacity = 0.38 * fade;
        if (this.frameMaterial) this.frameMaterial.color.setRGB(.59, .41 + .17*fade, .16 + .23*fade);
        const baseLamp = scaresOn && !reduced ? 0.55 : 0.85;
        this.lampLevel = baseLamp + (1 - baseLamp) * (1 - fade);
      } else {
        this.clearActive();
      }
      return;
    }

    const runSave = this.identityManager?.runSave;
    if (this.isFixture?.() || !zone || !camera) return;
    if (runSave?.openingHookSeen || runSave?.runEnded || (runSave?.currentRouteStep ?? 0) > 0) return;
    if (this.isBlocked?.()) return;

    this.armTimer -= dt;
    if (this.armTimer <= 0) {
      this.triggerNow(zone, zoneId, camera);
    }
  }
}
