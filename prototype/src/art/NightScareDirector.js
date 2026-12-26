import {vibrateShift} from './ShiftFeedback.js';
import {findBehindFloorSpot,guardFits,pathClear} from './HallClearance.js';
import {hallOccupied,hallReady,occupyHall} from './HallEncounter.js';
import {ScareScheduler,prefersReducedMotion} from './ScareLibrary.js';
import {liftInReach,putBack,stageScare} from './ScareStagings.js';
import {GlassInvitation} from './GlassInvitation.js';
import {GlassVisitor,prepareVisitor} from './GlassVisitor.js';
import * as THREE from 'three';
import { disposeZoneArt } from './ArtResources.js';
import { makePatrolGuard, shoulderTap } from './NightWitnesses.js';
import { soundManager } from '../audio/SoundManager.js';

export {findBehindFloorSpot};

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

// How long a completed story beat keeps the scares gentle.
const BEAT_CALM_SECONDS = 30;
// The patrol guard keeps his own clock beside the bag: nobody can learn when he is due.
const guardDue = random => 55 + random() * random() * 190;

const _dir = new THREE.Vector3();
const _toGuard = new THREE.Vector3();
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
    if (!hallReady(zone)) return false;
    const spot = findBehindFloorSpot(controller, camera, undefined, zone);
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
    if (dist > 16 || !guardFits(zone,controller,this.root.position) ||
        !pathClear(zone.colliders??controller.colliders??[],camPos,this.root.position,.02)) {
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
  constructor({ soundManager: audio = soundManager, controller, uiManager, isEnabled = () => true, blocked = () => false, guardLine, state = null, xiaoman = null, random = Math.random } = {}) {
    this.audio = audio;
    this.controller = controller;
    this.uiManager = uiManager;
    this.isEnabled = isEnabled;
    this.blocked = blocked;
    this.guardLine=guardLine;
    // The child's count of wrong answers (story/Xiaoman.js): { hands(), seen(n), piece(), came() }.
    this.xiaoman = xiaoman;
    // Optional story read-out: { torch, evidence }.
    this.state = state;
    this.random = random;
    this.scheduler = new ScareScheduler({ random });
    this.staged = null;
    this.stagedZone = null;
    // Multiplies the output grade while a staging dims the floor.
    this.lampLevel = 1;

    this.stalker = new BehindGuardStalker();
    this.shockLevel = 0;
    this.shockKind = 'guard';
    this.scareOverlayTimer = null;

    this.previousZone = null;
    this.previousZoneId = null;
    this.cooldown = 16+Math.random()*18;
    this.guardIn = guardDue(random);
    this.lastKind = '';
    this.scareCount = 0;

    this.transientZone = null;
    this.transientElapsed = 0;
    this.transientDuration = 0;
    this.transientRunner = null;

    // Seconds of playable time since the last story beat was completed.
    this.sinceBeat = Infinity;
    // Other directors hold the scares off by name; see suspend().
    this.holds = new Set();
  }

  // Mutual exclusion for anything that must own the hall on its own, such
  // as a chase: suspend('knife-chase') ends the running scare at once and
  // nothing new starts until every holder has called resume().
  suspend(reason = 'external') {
    this.holds.add(String(reason));
    if (this.busy) this.clearActive();
    return true;
  }

  resume(reason = 'external') {
    if (!this.holds.delete(String(reason))) return false;
    // Give the hall a breather before the next scare is allowed.
    if (!this.holds.size) this.cooldown = Math.max(this.cooldown, 24);
    this.guardIn = Math.max(this.guardIn, 30);
    return true;
  }

  get suspended() {
    return this.holds.size > 0;
  }

  // True while any scare owns the hall: guard, shoulder tap or a staging.
  get busy() {
    return this.stalker.active || !!this.transientRunner || !!this.staged;
  }

  get activeScare() {
    if (this.staged) return this.staged.id;
    return this.stalker.active ? 'behind_guard' : null;
  }

  get activeBehindGuard() {
    return this.stalker;
  }

  clearTransient() {
    if (this.transientRunner) {
      try { this.transientRunner(999); } catch {}
      this.transientRunner = null;
    }
    this.transientZone = null;
    this.transientElapsed = 0;
    this.transientDuration = 0;
  }

  endStaged() {
    const staged = this.staged;
    this.staged = null;
    this.stagedZone = null;
    this.lampLevel = 1;
    if (staged) {
      try { staged.dispose(); } catch (error) { console.warn('[scare] cleanup failed', error); }
    }
  }

  get stagedPhase() {
    return this.staged?.phase || null;
  }

  clearActive() {
    this.stalker.clear();
    this.clearTransient();
    this.endStaged();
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
    this.invitation?.leaveFloor();
    this.previousZoneId = zoneId;
    this.cooldown=Math.max(this.cooldown,8+Math.random()*7);this.guardIn=Math.max(this.guardIn,12);
    if(this.isEnabled())prepareVisitor();
  }

  armAfterBeat() {
    // Let the player absorb a discovery without accelerating the next encounter.
    this.cooldown=Math.max(this.cooldown,14);this.guardIn=Math.max(this.guardIn,20);
    this.sinceBeat=0;
  }

  // The first half minute after a discovery only admits quiet scares.
  get justFinishedBeat() {
    return this.sinceBeat < BEAT_CALM_SECONDS;
  }

  triggerBehindGuard(zone, camera, controller = this.controller, { whisper = null, withTap = false } = {}) {
    if (!this.isEnabled() || this.suspended || !zone) return false;
    if (this.stalker.active) return false;
    // A caught roll call outranks whatever the hall was staging.
    if (this.staged) this.endStaged();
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

  stagingEnv(zone, zoneId, camera) {
    const state = this.state?.() || {};
    return {
      zone, zoneId, camera, left: this.left ??= new Map(),
      controller: this.controller,
      audio: this.audio,
      random: this.random,
      reduced: prefersReducedMotion(),
      torchOn: !!state.torch,
      evidence: Number(state.evidence) || 0,
      piece: this.xiaoman?.piece() || '', gentle: !!this.xiaoman?.hands().gentle,
      lamp: level => { this.lampLevel = Math.max(0, Math.min(1, Number(level) || 0)); },
      shock: (kind, intensity) => this.triggerShock(kind, intensity),
      subtitle: (speaker, text, ms) => this.uiManager?.showSubtitle?.(speaker, text, ms)
    };
  }

  // Start one named scare from the library. Returns false when this spot
  // has no room for it; nothing is left behind in that case.
  playScare(id, zone, zoneId, camera) {
    if (!this.isEnabled() || this.suspended || !zone || this.stalker.active || this.staged) return false;
    if (id === 'behind_guard' || id === 'shoulder_tap_guard') {
      return hallReady(zone) && this.triggerBehindGuard(zone, camera, this.controller, { withTap: id === 'shoulder_tap_guard' });
    }
    const staged = stageScare(id, this.stagingEnv(zone, zoneId, camera));
    if (!staged) return false;
    this.staged = staged;
    this.stagedZone = zone;
    this.scareCount += 1;
    // Keep the patrol from walking in on top of a staging.
    const schedule = zone.scareCast?.schedule;
    if (schedule) schedule.remaining = Math.max(schedule.remaining, 38);
    return true;
  }

  /** The third wrong answer was given at the terminal: she comes there and then. Resolves when she has gone. */
  visitAtTerminal() {
    if (!this.isEnabled() || !this.xiaoman?.hands().due || !prepareVisitor()) return Promise.resolve(false);
    const visit = GlassVisitor.stage({ audio: this.audio, reduced: prefersReducedMotion(), piece: this.xiaoman.piece(), gentle: this.xiaoman.hands().gentle });
    if (!visit) return Promise.resolve(false);
    this.xiaoman.came();
    return new Promise(done => {
      let last = performance.now();
      const step = now => { const dt = Math.min(.1, (now - last) / 1000); last = now; if (visit.update(dt)) requestAnimationFrame(step); else { visit.dispose(); done(true); } };
      requestAnimationFrame(step);
    });
  }

  triggerRandomScare(zone, zoneId, camera, storyTime = '18:00') {
    if (!zone || !this.isEnabled() || this.suspended || !ELIGIBLE_SCARE_ZONES.has(zoneId)) return false;
    if (this.stalker.active || this.staged || this.transientRunner) return false;
    if (zone.scareCast?.preparing || hallOccupied(zone)) return false;
    const env = this.stagingEnv(zone, zoneId, camera);
    const caps = new Set();
    if (hallReady(zone)) caps.add('guard');
    if (env.torchOn) caps.add('torch');
    if (liftInReach(env)) caps.add('lift');
    const ctx = { zoneId, time: storyTime, evidence: env.evidence, caps, afterBeat: this.justFinishedBeat, exclude: new Set() };
    // A staging that finds no wall, run of floor or lift here steps aside
    // for the next one in the bag.
    for (let attempt = 0; attempt < 5; attempt++) {
      const entry = this.scheduler.draw(ctx);
      if (!entry) return false;
      if (this.playScare(entry.id, zone, zoneId, camera)) {
        this.lastKind = entry.id;
        this.cooldown = this.scheduler.commit(entry, ctx);
        return true;
      }
      ctx.exclude.add(entry.id);
    }
    return false;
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

    if (this.staged) {
      let running = false;
      if (zone && zone === this.stagedZone) {
        try { running = this.staged.update(stepDt); }
        catch (error) { console.warn('[scare] staging stopped', error); }
      }
      if (!running) {
        this.endStaged();
        this.cooldown = Math.max(this.cooldown, 13);this.guardIn = Math.max(this.guardIn, 16);
      }
    }

    if (this.stalker.active) {
      this.stalker.update(stepDt, zone, camera, this.controller, {
        onJumpScare: () => {
          this.triggerShock('guard', 1.0);
          this.uiManager?.showSubtitle?.('巡夜警衛',this.guardLine?.()??'「走廊裡只准一個人答到。剛剛那聲，是你嗎？」',4700);
        },
        onVanish: () => {
          this.cooldown = Math.max(this.cooldown, 22);
          this.guardIn = guardDue(this.random) + 25;
        }
      });
    }
  }

  update(dt, zone, zoneId, camera, storyTime = '18:00') {
    if (zone !== this.previousZone) {
      this.previousZone = zone;
      this.armOnZoneEnter(zoneId);
      // The stretcher that stopped here before is where it was.
      if (zone?.zoneGroup) try { putBack(this.stagingEnv(zone, zoneId, camera)); } catch (error) { console.warn('[scare] nothing put back', error); }
    }

    if (!this.isEnabled()) {
      if (this.stalker.active || this.transientRunner || this.staged) this.clearActive();
      return;
    }

    // Reading, talking, menus and a chase end a scare outright rather than pausing it.
    if(this.suspended||this.blocked?.()){
      if(this.stalker.active||this.transientRunner||this.staged)this.clearActive();
      this.updateShock(dt);
      return;
    }
    this.updateStalkerOnly(dt, zone, camera);
    if (!zone || !ELIGIBLE_SCARE_ZONES.has(zoneId)) return;
    if (this.stalker.active || this.transientRunner || this.staged) return;
    // The small hands on the glass: one for every wrong answer, and at the third she comes herself.
    this.invitation ??= new GlassInvitation({ random: this.random });
    const wrong = this.xiaoman?.hands();
    if (wrong && (wrong.hands || wrong.due || this.invitation.mark)) {
      const env = this.stagingEnv(zone, zoneId, camera), step = this.invitation.update(Math.max(0, Math.min(.15, Number(dt) || 0)), env, wrong);
      if (step === 'seen') this.xiaoman.seen(wrong.hands);
      if (step === 'come' && this.playScare('xiaoman_glass', zone, zoneId, camera)) {
        this.invitation.write(env, this.xiaoman.came());
        this.lastKind = 'xiaoman_glass'; this.cooldown = Math.max(this.cooldown, 45); return;
      }
      // Nothing else starts between the third answer and her.
      if (wrong.due && prepareVisitor()) return;
    } else this.invitation.tick(Math.max(0, Number(dt) || 0));

    const quiet = Math.max(0, Math.min(0.15, Number(dt) || 0));
    this.scheduler.tick(quiet);
    this.sinceBeat += quiet;
    this.cooldown -= quiet;
    this.guardIn -= quiet;
    if (this.guardIn <= 0) {
      const free = !zone.scareCast?.preparing && !hallOccupied(zone) && hallReady(zone) && !this.justFinishedBeat;
      if (free && this.triggerBehindGuard(zone, camera, this.controller, { withTap: this.random() < .3 })) { this.lastKind = 'behind_guard'; return; }
      this.guardIn = 6 + this.random() * 9;
    }
    if (this.cooldown <= 0) {
      const triggered = this.triggerRandomScare(zone, zoneId, camera, storyTime);
      if (!triggered) this.cooldown = 5+Math.random()*7;
    }
  }
}
