// FPSController.js - Comfortable first-person controller with collision, raycast interaction and double-click auto-walk
import * as THREE from 'three';
import { soundManager } from '../audio/SoundManager.js';
import {doorHardwareSurface,firstWorldSurface,pickTapDestination,tapBoundaryAt,tapFocusPoint,visibleInWorld} from './TapDestination.js';
import {tabletopApproach} from './TabletopApproach.js';

export const BASE_MOUSE_SENSITIVITY = 0.00105;
export const BASE_DRAG_SENSITIVITY = 0.0015;
export const BASE_TOUCH_SENSITIVITY = 0.003;
export const BASE_ZOOM_FOV = 44;
// True ground speeds in metres per second. Chases and patrols can pace against these.
export const PLAYER_WALK_SPEED = 4.0;
export const PLAYER_SPRINT_SPEED = 6.2;
export const SPRINT_FOV_KICK = 4;
// Cursor-driven surfaces. A press on one of these never grabs the mouse back.
const UI_SURFACE = 'button,a,input,select,textarea,summary,label,details,dialog,[role="button"],.modal-overlay,.cutscene-overlay,#identity-loop-panel,#touch-controls';
const MOVE_CODES = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);

/** A chair, a stool, a bin, a drip stand; and people, who step aside when somebody means to get past. */
const givesWay=box=>box.person===true||box.max.y<1.3&&box.min.y<.4&&box.max.x-box.min.x<.66&&box.max.z-box.min.z<.66;
/** How far one leans on it before it does. */
const LEAN=.8;

export class FPSController {
  constructor(camera, domElement, colliders, interactables, walkables = []) {
    this.camera = camera;
    this.domElement = domElement;
    this.colliders = colliders;
    this.interactables = interactables;
    this.walkables = walkables;

    this.isLocked = false;
    this._enabled = true;
    this.resumeLock = false;
    this.lockPending = false;
    this.dragging = false;
    this.prefersDrag = false;
    this.touchMove = { x: 0, z: 0 };
    this.touchRun = false;
    this.touchMode = globalThis.matchMedia?.('(pointer: coarse)').matches ?? false;

    // Movement state
    this.keys = { forward: false, backward: false, left: false, right: false, shift: false };
    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    // Shoulders. Below the hip one is narrower: past a desk, a bed or a chair one turns a little sideways.
    this.playerRadius = 0.30;
    this.hipRadius = 0.23;
    this.leaning = 0;this.squeezing = false;
    this.eyeHeight = 1.7;

    // Comfort-tuned camera angles & scaling.
    this.pitch = 0;
    this.yaw = 0;
    this.sensitivityScale = 1.0;
    this.mouseSensitivity = BASE_MOUSE_SENSITIVITY;
    this.dragSensitivity = BASE_DRAG_SENSITIVITY;
    this.touchSensitivity = BASE_TOUCH_SENSITIVITY;
    this.reduceHeadBob = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.bobOffset = 0;
    this.joltIntensity = 0;
    this.joltPhase = 0;
    this.baseFov = camera.fov || 68;
    this.zooming = false;
    // Comfort switches. PlayerSettings applies the saved (comfort-first) values.
    this.cameraShake = true;
    this.sprintFov = false;
    this.invertY = false;
    this.relockTries = 0;
    this.relockTimer = 0;
    this.lookStateTimer = 0;
    this.dragLooked = false;
    this.speed = 0;
    this.getZoneId = null;

    // Pre-allocated scratch math objects to eliminate per-frame GC churn
    this._euler = new THREE.Euler(0, 0, 0, 'YXZ');
    this._up = new THREE.Vector3(0, 1, 0);
    this._forward = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._toTarget = new THREE.Vector3();
    this._rayOrigin = new THREE.Vector3();
    this._rayDown = new THREE.Vector3(0, -1, 0);
    this._centerNdc = new THREE.Vector2(0, 0);
    this._anchorDir = new THREE.Vector3();
    this._anchorRay = new THREE.Ray();
    this._anchorHit = new THREE.Vector3();
    this._aimVec = new THREE.Vector3();

    // Head bob & footsteps
    this.bobTimer = 0;
    this.distanceWalked = 0;
    this.lastFootstepDistance = 0;

    // Raycast interaction
    this.groundRaycaster = new THREE.Raycaster();
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 4.5;
    this.clickRaycaster = new THREE.Raycaster();
    this.clickRaycaster.far = 40;
    this.currentInteractable = null;
    this.onHoverChange = null;
    this.onInteract = null;

    // Double-click auto-walk target. This is intentionally simple: no hidden pathfinding,
    // just a comfort movement helper that still respects existing wall collision boxes.
    this.autoMoveTarget = null;
    this.autoMoveStopDistance = 0.65;
    this.autoMoveSpeed = 2.15;

    // Setup initial position (corridor near office entrance, facing office)
    this.position = new THREE.Vector3(2.0, this.eyeHeight, 0.5);
    this.yaw = Math.PI / 2;
    this.updateCameraRotation();

    this.initEvents();
  }

  get enabled() { return this._enabled && !this.dialogueOpen?.(); }

  set enabled(value) {
    if (this._enabled === value) return;
    this._enabled = value;
    if (value) this.resumeLook();
    else this.pauseLook();
    this.onInputState?.();
  }

  pauseLook() {
    this.resetInput();
    if (this.touchMode) return;
    if (this.isLocked || document.pointerLockElement === this.domElement) {
      this.resumeLock = true;
      this.relockTries = 0;
      if (document.pointerLockElement === this.domElement) document.exitPointerLock?.();
    }
  }

  resumeLook() {
    if (!this.resumeLock) return;
    // A choice can open another panel synchronously. Wait for that handoff,
    // but keep the closing click or key press as the browser user gesture.
    queueMicrotask(() => this.tryResumeLock());
  }

  // The lock is owed to the player until the browser grants it. A refused
  // request (no user gesture, Esc cool-down) is retried on the next press.
  tryResumeLock() {
    if (!this.resumeLock || this.touchMode || this.isLocked || this.lockPending ||
        !this.enabled || this.mouseLookBlocked?.()) return false;
    if (this.prefersDrag || !this.domElement.requestPointerLock) { this.resumeLock = false; return false; }
    this.requestPointerLock();
    // A request was made. One the browser refuses on the spot still counts as a try.
    return true;
  }

  // Code that frees the cursor (a panel, a cutscene) still owes the player the lock.
  // Only the browser's own Esc may leave the mouse free for good.
  noteCodeRelease() {
    if (this.touchMode) return;
    if (this.isLocked || globalThis.document?.pointerLockElement === this.domElement) {
      this.resumeLock = true;
      this.relockTries = 0;
    }
  }

  // A choice or close button keeps keyboard focus after its panel is gone, and
  // would then swallow Space and Enter. Controls that are still on screen keep it.
  releaseStaleFocus() {
    const doc = globalThis.document, focused = doc?.activeElement;
    if (!focused || focused === doc.body || typeof focused.blur !== 'function') return false;
    const shown = typeof focused.checkVisibility === 'function'
      ? focused.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
      : (focused.getClientRects?.().length ?? 1) > 0;
    if (shown) return false;
    focused.blur();
    return true;
  }

  // Shown as a hint next to the reticle: the mouse is free while the player is in control.
  syncLookState() {
    const blocked = Boolean(this.mouseLookBlocked?.());
    // A panel that opened without freeing the cursor would be unclickable.
    if (blocked && this.isLocked && !this.touchMode) {
      this.resumeLock = true;
      this.relockTries = 0;
      globalThis.document?.exitPointerLock?.();
    }
    if (!blocked && this.enabled) this.releaseStaleFocus();
    const released = !this.touchMode && !this.isLocked && !this.dragLooked && this.enabled && !blocked;
    if (released === this.lookReleased) return;
    this.lookReleased = released;
    globalThis.document?.body?.classList?.toggle?.('look-released', released);
  }

  setBaseFov(fov) {
    const next = Math.max(50, Math.min(110, Number(fov) || 68));
    const atRest = !this.camera || this.camera.fov === this.baseFov;
    this.baseFov = next;
    if (this.camera && atRest) {
      this.camera.fov = next;
      this.camera.updateProjectionMatrix?.();
    }
    return next;
  }

  setCameraShake(enabled) {
    this.cameraShake = Boolean(enabled);
    if (!this.cameraShake && this.joltIntensity > 0) {
      this.joltIntensity = 0; this.joltPhase = 0;
      this.updateCameraRotation();
    }
    return this.cameraShake;
  }

  setSensitivityScale(scale) {
    const clamped = Math.max(0.4, Math.min(2.5, Number(scale) || 1.0));
    this.sensitivityScale = clamped;
    this.mouseSensitivity = BASE_MOUSE_SENSITIVITY * clamped;
    this.dragSensitivity = BASE_DRAG_SENSITIVITY * clamped;
    this.touchSensitivity = BASE_TOUCH_SENSITIVITY * clamped;
    return this.sensitivityScale;
  }

  setReduceHeadBob(reduced) {
    this.reduceHeadBob = Boolean(reduced);
    if (this.reduceHeadBob) this.bobOffset = 0;
    return this.reduceHeadBob;
  }

  triggerCameraJolt(intensity = 0.045) {
    if (!this.cameraShake) return 0;
    const reduced = this.reduceHeadBob || (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    const scaled = Number(intensity) * (reduced ? 0.35 : 1);
    const clamped = Math.max(0, Math.min(0.09, Number.isFinite(scaled) ? scaled : 0));
    if (clamped <= 0) return 0;
    this.joltIntensity = Math.max(this.joltIntensity, clamped);
    this.joltPhase = 0;
    this.updateCameraRotation();
    return this.joltIntensity;
  }

  initEvents() {
    let dragged=false;
    this.domElement.addEventListener?.('contextmenu', event => {
      event.preventDefault();
    });
    this.domElement.addEventListener('mousedown',event=>{
      if (event.button === 2) {
        if (this.enabled && !this.touchMode) this.zooming = true;
        return;
      }
      this.dragging=this.enabled&&!this.touchMode&&!this.isLocked&&event.button===0;
      dragged=false;
    });
    document.addEventListener('mouseup',event=>{
      if (event?.button === 2) { this.zooming = false; return; }
      this.dragging=false;
    });
    this.domElement.addEventListener('click', () => {
      void soundManager.ensureRunning();
      if (this.enabled && !this.isLocked && !dragged) {
        this.requestPointerLock(true);
      }
    });

    this.domElement.addEventListener('dblclick', (e) => {
      void soundManager.ensureRunning();
      if (!this.enabled) return;
      if (this.touchMode || dragged) return;
      this.handleDoubleClick(e);
    });

    let cursorX=0,cursorY=0,enteringLock=false;
    document.addEventListener('pointerlockchange', () => {
      const wasLocked=this.isLocked;
      this.isLocked = document.pointerLockElement === this.domElement;
      if(wasLocked&&!this.isLocked){
        // A panel, dialogue or cutscene took the cursor: the lock returns when it closes.
        // Only an Esc during free play means the player wants the cursor.
        if(this.resumeLock||!this.enabled||this.mouseLookBlocked?.()){
          if(!this.resumeLock)this.relockTries=0;
          this.resumeLock=true;
        }else this.prefersDrag=true;
      }
      this.lockPending=false;
      this.dragging=false;
      enteringLock=this.isLocked;
      if(this.isLocked){
        if(this.touchMode){
          document.exitPointerLock?.();
          return;
        }
        if(!this.enabled || this.mouseLookBlocked?.()){
          this.pauseLook();
          return;
        }
        this.prefersDrag=false;
        this.resumeLock=false;
        this.relockTries=0;
        this.dragLooked=false;
        document.body.classList.remove('mouse-look-fallback');
        // A choice button keeps keyboard focus after its panel is gone.
        const focused=document.activeElement;
        if(focused&&focused!==document.body&&!focused.closest?.('dialog[open],.modal-overlay.active'))focused.blur?.();
      }
      this.syncLookState();
    });
    // Any later press in the game view, or a movement key, is a valid user
    // gesture for the lock a closed panel still owes the player.
    const regain=event=>{
      if(!this.resumeLock)return;
      if(event.type==='keydown'){
        if(!MOVE_CODES.has(event.code)||event.repeat)return;
      }else if(event.pointerType==='touch'||event.button!==0||event.target?.closest?.(UI_SURFACE))return;
      this.tryResumeLock();
    };
    document.addEventListener('pointerdown',regain,true);
    document.addEventListener('keydown',regain,true);
    // The click or key press that closes a panel is itself the gesture: take the
    // lock back as soon as its handlers have run, not on the next retry.
    const settle=event=>{
      if(!this.resumeLock||this.isLocked||event.repeat)return;
      setTimeout(()=>this.tryResumeLock(),0);
    };
    document.addEventListener('click',settle,true);
    document.addEventListener('keydown',settle,true);
    // Same attempt once the page's own handlers have run, still inside the gesture.
    const settleInGesture=event=>{
      if(this.resumeLock&&!this.isLocked&&!event.repeat)queueMicrotask(()=>this.tryResumeLock());
    };
    globalThis.window?.addEventListener?.('click',settleInGesture);
    globalThis.window?.addEventListener?.('keydown',settleInGesture);
    // The task list and the location bar cover part of the view. A press on them
    // that is not on a control turns and locks the view like a press beside them.
    const onPassiveHud=event=>{
      const target=event.target;
      return event.button===0&&target!==this.domElement&&typeof target?.closest==='function'&&
        !target.closest(UI_SURFACE)&&!this.mouseLookBlocked?.();
    };
    document.addEventListener('mousedown',event=>{
      if(!onPassiveHud(event))return;
      this.dragging=this.enabled&&!this.touchMode&&!this.isLocked;
      dragged=false;
      // Turning the view must not select the HUD text under the cursor.
      if(this.dragging)event.preventDefault?.();
    });
    document.addEventListener('click',event=>{
      if(!onPassiveHud(event))return;
      void soundManager.ensureRunning();
      if(this.enabled&&!this.isLocked&&!dragged)this.requestPointerLock(true);
    });
    // Panels free the cursor with document.exitPointerLock() directly. Mark every
    // such release as owed, so it is never mistaken for the player's Esc.
    const release=document.exitPointerLock;
    if(typeof release==='function'){
      if(release.lookOwner)release.lookOwner=this;
      else{
        const noted=function(...args){noted.lookOwner?.noteCodeRelease();return release.apply(this,args);};
        noted.lookOwner=this;
        try{document.exitPointerLock=noted;}catch{/* read-only in this browser: the state check below still applies */}
      }
    }
    document.addEventListener('pointerlockerror',()=>{
      this.lockPending=false;
      if(!this.touchMode&&!this.isLocked)document.body.classList.add('mouse-look-fallback');
    });

    document.addEventListener('mousemove', (e) => {
      if(!this.isLocked){
        // A browser may refuse pointer lock after Tab leaves the game.
        // Only a drag that began on the canvas should rotate the view.
        if(this.dragging && (e.buttons&1) && this.enabled && (e.movementX||e.movementY)){
          dragged=true;
          this.prefersDrag=true;
          this.dragLooked=true;
          this.lookBy(e.movementX,e.movementY,this.dragSensitivity);
        }
        cursorX=e.clientX;cursorY=e.clientY;
        return;
      }
      if (!this.enabled || (!e.movementX&&!e.movementY)) return;
      if(enteringLock){
        enteringLock=false;
        // Chromium on Linux may report the unlocked cursor's return to (0,0)
        // as the first relative movement after a reader gives the canvas focus.
        const warpToOrigin=e.movementX===-cursorX&&e.movementY===-cursorY;
        const dx=cursorX+e.movementX-this.domElement.clientWidth/2;
        const dy=cursorY+e.movementY-this.domElement.clientHeight/2;
        const warpToCenter=Math.hypot(dx,dy)<3&&Math.hypot(e.movementX,e.movementY)>48;
        if(warpToOrigin||warpToCenter)return;
      }
      this.lookBy(e.movementX, e.movementY);
    });

    document.addEventListener('keydown', (e) => {
      if (!this.enabled) return;
      // Sliders and menus in an open panel own the arrow keys; text fields own every key.
      const field = e.target?.closest?.('input,select,textarea,[contenteditable],details[open]');
      if (field && (String(e.code).startsWith('Arrow') || field.matches?.('textarea,[contenteditable],input:not([type=checkbox],[type=range],[type=radio],[type=button])'))) return;
      switch (e.code) {
        case 'KeyW': case 'ArrowUp':
          this.keys.forward = true;
          this.cancelAutoMove();
          e.preventDefault();
          break;
        case 'KeyS': case 'ArrowDown':
          this.keys.backward = true;
          this.cancelAutoMove();
          e.preventDefault();
          break;
        case 'KeyA': case 'ArrowLeft':
          this.keys.left = true;
          this.cancelAutoMove();
          e.preventDefault();
          break;
        case 'KeyD': case 'ArrowRight':
          this.keys.right = true;
          this.cancelAutoMove();
          e.preventDefault();
          break;
        case 'ShiftLeft': case 'ShiftRight':
          this.keys.shift = true;
          break;
        case 'KeyZ':
          if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.target?.matches?.('input,select,textarea,[contenteditable]')) {
            this.zooming = true;
          }
          break;
        case 'KeyE':
          if(e.repeat||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||
             e.target?.matches?.('input,select,textarea,[contenteditable]'))break;
          this.refreshAim();
          this.interact();
          break;
      }
    }, { passive: false });

    document.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': this.keys.forward = false; break;
        case 'KeyS': case 'ArrowDown': this.keys.backward = false; break;
        case 'KeyA': case 'ArrowLeft': this.keys.left = false; break;
        case 'KeyD': case 'ArrowRight': this.keys.right = false; break;
        case 'ShiftLeft': case 'ShiftRight': this.keys.shift = false; break;
        case 'KeyZ': this.zooming = false; break;
      }
    });
    globalThis.window?.addEventListener?.('blur', () => {this.resumeLock=false;this.resetInput();});
  }

  requestPointerLock(fromCanvas = false) {
    if (this.prefersDrag && !fromCanvas) return;
    if (this.touchMode || !this.enabled || this.lockPending || this.mouseLookBlocked?.() ||
        document.pointerLockElement === this.domElement) return;
    const fallback = () => {
      this.lockPending = false;
      if (!this.isLocked) document.body.classList.add('mouse-look-fallback');
    };
    if (!this.domElement.requestPointerLock) return fallback();
    this.lockPending = true;
    try { this.domElement.requestPointerLock()?.catch?.(fallback); } catch { fallback(); }
  }

  resetInput() {
    this.dragging = false;
    for (const key of Object.keys(this.keys)) this.keys[key] = false;
    this.touchMove.x = this.touchMove.z = 0; this.touchRun = false;
    this.zooming = false;
    const hadJolt = this.joltIntensity > 0;
    this.joltIntensity = 0;
    this.joltPhase = 0;
    if (hadJolt && this.camera) this.updateCameraRotation();
    if (this.camera && this.baseFov && this.camera.fov !== this.baseFov) {
      this.camera.fov = this.baseFov;
      this.camera.updateProjectionMatrix?.();
    }
    this.velocity.set(0, 0, 0); this.cancelAutoMove();
  }

  // Mouse events can precede the next rendered frame on a slow GPU.
  refreshAim() {
    if (this.aimChanged) this.updateRaycast();
  }

  interact() {
    if (!this.enabled) return;
    this.refreshAim();
    if (this.currentInteractable) {
      this.cancelAutoMove();
      this.onInteract?.(this.currentInteractable);
    }else this.onEmptyInteract?.();
  }

  turnBack(){
    if(!this.enabled||this.tapNavigationBlocked?.())return;
    this.cancelAutoMove();
    this.yaw+=Math.PI;
    this.pitch=0;
    this.updateCameraRotation();
    this.updateRaycast();
  }

  lookBy(x, y, sensitivity = this.mouseSensitivity) {
    if (!this.enabled) return;
    const zoomFactor = this.baseFov && this.camera.fov < this.baseFov ? (this.camera.fov / this.baseFov) : 1;
    // Ease into fine aim with the inspection zoom, including unlocked drag.
    const step = sensitivity * zoomFactor * zoomFactor;
    this.aimChanged = true;
    this.yaw -= x * step; this.pitch -= (this.invertY ? -y : y) * step;
    this.pitch = Math.max(-Math.PI / 2.35, Math.min(Math.PI / 2.35, this.pitch));
    this.updateCameraRotation();
  }

  updateCameraRotation() {
    if (this.joltIntensity > 0.0004) {
      // A short vertical flinch only. The horizon never rolls.
      const joltPitch = Math.sin(this.joltPhase * 34) * this.joltIntensity * 0.55;
      this._euler.set(this.pitch + joltPitch, this.yaw, 0, 'YXZ');
    } else {
      this._euler.set(this.pitch, this.yaw, 0, 'YXZ');
    }
    this.camera.quaternion.setFromEuler(this._euler);
  }

  handleDoubleClick(event) {
    this.cancelAutoMove();
    const picked=pickTapDestination(this,event,this.isLocked);
    if(!picked)return;
    const target=picked.point;
    this.autoMoveStopDistance=picked.focus?1.15:.45;

    target.y = this.position.y;
    this.autoMoveTarget = target;
    this.goRound(target);
  }

  /** Something stands between here and there: walk round it, as one would. Set by the game: planWay(from,to). */
  goRound(goal){
    const from=this.position,far=Math.hypot(goal.x-from.x,goal.z-from.z),stop=this.autoMoveStopDistance;
    const clear=(a,b,end=0)=>{const l=Math.hypot(b.x-a.x,b.z-a.z);for(let d=.12;d<l-end;d+=.12){const x=a.x+(b.x-a.x)*d/l,z=a.z+(b.z-a.z)*d/l;if(this.checkCollision(x,z)||tapBoundaryAt(this,x,z))return false;}return true;};
    if(!this.planWay||far<=stop||clear(from,goal,stop))return;
    const way=this.planWay({x:from.x,z:from.z},{x:goal.x,z:goal.z});
    if(!way||way.length<2)return;
    const points=way.slice(1),last=points.at(-1);
    if(Math.hypot(last.x-goal.x,last.z-goal.z)>Math.max(stop,.5)+.3)return; // it would not lead there
    if([from,...points].some((p,i,all)=>i&&!clear(all[i-1],p)))return;
    this.tabletopPath=points.map(p=>new THREE.Vector3(p.x,from.y,p.z));
    this.autoMoveTarget=this.tabletopPath.shift();this.autoMoveStopDistance=.12;
    this.wayEnd={x:goal.x,z:goal.z,stop};
  }

  cancelAutoMove() {
    const wasWalking=this.autoMoveOrigin==='touch';
    this.autoMoveTarget = null;
    this.tabletopPath=null;this.wayEnd=null;
    this.autoMoveFocus=null;this.autoMoveOrigin=null;this.autoMoveElapsed=0;this.autoMovePress=false;
    if(wasWalking)this.onInputState?.();
  }

  faceTapTarget(){
    const point=tapFocusPoint(this);
    if(point)this.facePoint(point);
  }

  facePoint(point){
    const aim = this._aimVec.copy(point).sub(this.position);
    this.yaw=Math.atan2(-aim.x,-aim.z);
    this.pitch=Math.atan2(aim.y,Math.hypot(aim.x,aim.z));
    this.updateCameraRotation();
  }

  handleTap(event){
    this.cancelAutoMove();
    if(!this.enabled||this.tapNavigationBlocked?.())return false;
    const picked=pickTapDestination(this,event);
    if(!picked||tapBoundaryAt(this,picked.point.x,picked.point.z))return false;
    this.velocity.set(0,0,0);this.autoMoveOrigin='touch';this.autoMoveFocus=picked.focus;
    this.autoMoveTarget=picked.point;this.autoMoveTarget.y=this.position.y;
    this.autoMoveStopDistance=picked.stopDistance;
    // A finger on a door means the door: it is opened as soon as it is in reach. Everything else waits for the button.
    if(picked.focus?.object.userData.doorLeaf){this.autoMovePress=true;this.autoMoveStopDistance=2.1;}
    this.goRound(picked.point);
    return true;
  }

  update(delta) {
    if (this.resumeLock && !this.isLocked) {
      // Panels that close on a timer leave no click to restore the lock with.
      this.relockTimer -= delta;
      if (this.relockTimer <= 0) {
        this.relockTimer = 0.4;
        if (this.relockTries < 3 && this.tryResumeLock()) this.relockTries++;
      }
    }
    this.lookStateTimer -= delta;
    if (this.lookStateTimer <= 0) { this.lookStateTimer = 0.15; this.syncLookState(); }
    if (!this.enabled) {
      this.speed = 0;
      this.cancelAutoMove();
      this.zooming = false;
      if (this.joltIntensity > 0) {
        this.joltIntensity = 0;
        this.joltPhase = 0;
        this.updateCameraRotation();
      }
      if (this.camera && this.baseFov && this.camera.fov !== this.baseFov) {
        this.camera.fov = this.baseFov;
        this.camera.updateProjectionMatrix?.();
      }
      return;
    }

    if(this.autoMoveOrigin==='touch'){
      this.autoMoveElapsed=(this.autoMoveElapsed||0)+delta;
      const focus=tapFocusPoint(this);
      if(focus===false||this.autoMoveElapsed>20||this.tapNavigationBlocked?.())this.cancelAutoMove();
      else if(focus&&!this.tabletopPath){this.autoMoveTarget.x=focus.x;this.autoMoveTarget.z=focus.z;}
    }

    const manualInput = this.keys.forward || this.keys.backward || this.keys.left || this.keys.right || this.touchMove.x || this.touchMove.z;
    if (manualInput) this.cancelAutoMove();

    // Movement calculation
    const sprinting = Boolean(this.keys.shift || this.touchRun);
    const moveSpeed = sprinting ? PLAYER_SPRINT_SPEED : PLAYER_WALK_SPEED;

    this.direction.z = Number(this.keys.forward) - Number(this.keys.backward) + this.touchMove.z;
    this.direction.x = Number(this.keys.right) - Number(this.keys.left) + this.touchMove.x;
    if (this.direction.length() > 1) this.direction.normalize();

    // Ease toward the wanted speed. The exponential form gives the same motion
    // at 30, 60 or 144 FPS and cannot overshoot or reverse on a long frame.
    const easeX = -Math.expm1(-(this.direction.x ? 9 : 11) * Math.max(delta, 0));
    const easeZ = -Math.expm1(-(this.direction.z ? 9 : 11) * Math.max(delta, 0));
    this.velocity.x += (this.direction.x * moveSpeed - this.velocity.x) * easeX;
    this.velocity.z += (this.direction.z * moveSpeed - this.velocity.z) * easeZ;
    if (!this.direction.x && Math.abs(this.velocity.x) < 0.01) this.velocity.x = 0;
    if (!this.direction.z && Math.abs(this.velocity.z) < 0.01) this.velocity.z = 0;

    // World-space displacement for manual movement.
    this._forward.set(0, 0, -1).applyAxisAngle(this._up, this.yaw);
    this._right.set(1, 0, 0).applyAxisAngle(this._up, this.yaw);

    let deltaX = (this._forward.x * this.velocity.z + this._right.x * this.velocity.x) * delta;
    let deltaZ = (this._forward.z * this.velocity.z + this._right.z * this.velocity.x) * delta;

    // Double-click movement only runs when the player is not pressing movement keys.
    if (!manualInput && this.autoMoveTarget) {
      const toTarget = this._toTarget.set(
        this.autoMoveTarget.x - this.position.x,
        0,
        this.autoMoveTarget.z - this.position.z
      );
      const distance = toTarget.length();
      const there=this.wayEnd&&Math.hypot(this.wayEnd.x-this.position.x,this.wayEnd.z-this.position.z)<=this.wayEnd.stop&&!this.tabletopPath?.length;
      if (there || distance <= this.autoMoveStopDistance) {
        if(this.tabletopPath?.length)this.autoMoveTarget=this.tabletopPath.shift();
        else{
          const press=this.autoMovePress;
          if(this.autoMoveOrigin==='touch')this.faceTapTarget();
          this.cancelAutoMove();
          if(press){this.updateRaycast();if(this.currentInteractable?.doorLeaf){this.interact();return;}}
        }
      } else {
        toTarget.normalize();
        const stride=Math.min(distance,this.autoMoveSpeed*delta);
        deltaX = toTarget.x * stride;
        deltaZ = toTarget.z * stride;

        // Turn the body/camera gently toward the travel direction without snapping.
        const targetYaw = Math.atan2(-toTarget.x, -toTarget.z);
        const yawDelta = Math.atan2(Math.sin(targetYaw - this.yaw), Math.cos(targetYaw - this.yaw));
        this.yaw += yawDelta * Math.min(1, delta * 4.5);
        this.updateCameraRotation();
      }
    }

    const prevX = this.position.x;
    const prevZ = this.position.z;
    this.moveWithCollision(deltaX, deltaZ);

    // Measure actual displacement after collision so blocked wall pushing never triggers footsteps/bob.
    const actualDx = this.position.x - prevX;
    const actualDz = this.position.z - prevZ;
    const actualDist = Math.hypot(actualDx, actualDz);
    const horizontalSpeed = actualDist / Math.max(delta, 0.0001);
    this.speed = horizontalSpeed;
    if (horizontalSpeed > 0.2) {
      this.bobTimer += delta * (sprinting ? 9.5 : 7.0);
      this.distanceWalked += actualDist;

      if (this.distanceWalked - this.lastFootstepDistance > (sprinting ? 1.8 : 1.45)) {
        soundManager.playFootstep(this.getZoneId?.() || '', sprinting);
        this.lastFootstepDistance = this.distanceWalked;
      }
    } else {
      this.bobTimer = 0;
    }

    const targetBob = (!this.reduceHeadBob && horizontalSpeed > 0.2) ? Math.sin(this.bobTimer) * 0.012 : 0;
    this.bobOffset += (targetBob - this.bobOffset) * (1 - Math.exp(-12 * Math.max(delta, 0)));
    this.camera.position.set(this.position.x, this.position.y + this.bobOffset, this.position.z);

    if (this.camera && this.baseFov) {
      const kick = this.sprintFov && sprinting && horizontalSpeed > PLAYER_WALK_SPEED ? SPRINT_FOV_KICK : 0;
      const targetFov = this.zooming ? Math.min(this.baseFov, BASE_ZOOM_FOV) : this.baseFov + kick;
      if (Math.abs(this.camera.fov - targetFov) > 0.05) {
        this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-(this.zooming || !this.sprintFov ? 12 : 5) * Math.max(delta, 0)));
        this.camera.updateProjectionMatrix?.();
      } else if (this.camera.fov !== targetFov) {
        this.camera.fov = targetFov;
        this.camera.updateProjectionMatrix?.();
      }
    }

    if (this.joltIntensity > 0.0004) {
      this.joltPhase += delta;
      this.joltIntensity *= Math.exp(-10.5 * Math.max(delta, 0));
      if (this.joltIntensity <= 0.0004) {
        this.joltIntensity = 0;
        this.joltPhase = 0;
      }
      this.updateCameraRotation();
    }

    // Check an idle, stationary view less often, but never delay a turn,
    // movement, a changed floor or the final aim check on a button press.
    this.idleRayTime=(this.idleRayTime||0)+delta;
    if(!this.touchMode||this.aimChanged||actualDist>.0001||this.joltIntensity||
       this.rayRoot!==this.navigationRoot||this.idleRayTime>=.08)this.updateRaycast();
  }

  groundHeightAt(x, z, feetY, stepLimit = .35) {
    this._rayOrigin.set(x, feetY + stepLimit + .02, z);
    this.groundRaycaster.set(this._rayOrigin, this._rayDown);
    this.groundRaycaster.far = stepLimit * 2 + .04;
    const hit = this.groundRaycaster.intersectObjects(this.walkables, false)[0];
    return hit ? hit.point.y : null;
  }

  supportedHeight(x, z) {
    const feetY = this.position.y - this.eyeHeight;
    const height = this.groundHeightAt(x, z, feetY);
    if (height === null) return null;
    const r = this.playerRadius * .8;
    for (const [dx, dz] of [[r,0],[-r,0],[0,r],[0,-r]]) {
      if (this.groundHeightAt(x + dx, z + dz, height) === null) return null;
    }
    return height;
  }

  /** One step. A corner is walked round, a wall is walked along, and neither stops anybody dead. */
  moveWithCollision(deltaX, deltaZ) {
    const guardTapTravel=this.autoMoveOrigin==='touch';
    const strideLimit=guardTapTravel ? .04 : .08;
    const steps = Math.max(1, Math.ceil(Math.hypot(deltaX, deltaZ) / strideLimit));
    const stepX=deltaX/steps,stepZ=deltaZ/steps,wanted=Math.hypot(stepX,stepZ);
    if(!wanted)return;
    for (let i = 0; i < steps; i++) {
      const {x,z}=this.position,touched=this.squeezing&&(this.collisionAt(x,z)||this.collisionAt(x+stepX,z+stepZ));
      if(!touched)this.squeezing=false;
      const pace=touched?.5:1,dx=stepX*pace,dz=stepZ*pace,held=this.blockedAt(x,z),blocker=this.blockedAt(x+dx,z+dz);
      // Something has come to stand where the player is: out of it is always possible.
      if(held&&this.leadsOut(held,dx,dz)&&(!blocker||blocker===held)&&this.standAt(x+dx,z+dz))continue;
      if(guardTapTravel&&tapBoundaryAt(this,x+dx,z+dz)){this.cancelAutoMove();return;}
      if(!blocker&&this.standAt(x+dx,z+dz)){this.leaning=Math.max(0,this.leaning-wanted*.5);continue;}
      if(guardTapTravel&&blocker&&this.autoMoveFocus&&!this.tabletopPath&&this.supportedHeight(x+dx,z+dz)!==null){
        const path=tabletopApproach(this,blocker);
        if(path?.length){
          this.tabletopPath=path;
          this.autoMoveTarget=path.shift();
          this.autoMoveStopDistance=.055;
          return;
        }
        if(path)this.faceTapTarget();
        if(path){this.cancelAutoMove();return;}
      }
      const [nx,nz]=blocker?this.slideAlong(blocker,x+dx,z+dz,dx,dz):this.axisStep(dx,dz);
      const gone=(this.position.x-x)*dx+(this.position.z-z)*dz,share=gone/(wanted*wanted*pace*pace||1);
      if(share<.3&&blocker&&this.roundTheEnd(blocker,dx,dz,nx,nz))continue;
      if(blocker&&givesWay(blocker)){
        // It can be gone round. If not, lean on it: people and light things give way, but not for nothing.
        this.leaning+=wanted*(1-Math.max(0,share));
        if(this.leaning>LEAN){this.leaning=0;this.squeezing=true;}
        continue;
      }
      if(share<.05){
        // Up against it: what is left of the speed is what runs along the wall.
        this.stopInto(nx,nz);
        if(this.autoMoveTarget)this.cancelAutoMove();
        if(guardTapTravel)return;
      }
    }
  }

  /** Puts the player there if there is ground to stand on. */
  standAt(x,z){
    const ground=this.supportedHeight(x,z);
    if(ground===null)return false;
    this.position.set(x,ground+this.eyeHeight,z);return true;
  }
  /** Where the floor ends, or in a corner: whichever half of the step is possible. */
  axisStep(dx,dz){
    let nx=0,nz=0;
    for(const [a,b] of [[dx,0],[0,dz]]){
      if(!a&&!b)continue;
      if(this.blockedAt(this.position.x+a,this.position.z+b)||!this.standAt(this.position.x+a,this.position.z+b)){if(a)nx=-Math.sign(a);else nz=-Math.sign(b);}
    }
    return [nx,nz];
  }
  /** Out of the thing by the shortest way: along a wall that is sliding, at a corner it is going round. */
  slideAlong(blocker,x,z,dx,dz){
    let nx=0,nz=0;
    for(let n=0;n<4&&blocker;n++){
      const cx=Math.max(blocker.min.x,Math.min(blocker.max.x,x)),cz=Math.max(blocker.min.z,Math.min(blocker.max.z,z)),d=Math.hypot(x-cx,z-cz);
      if(d<1e-5)return this.axisStep(dx,dz);
      nx=(x-cx)/d;nz=(z-cz)/d;const out=this.reachOf(blocker)-d+1e-4;x+=nx*out;z+=nz*out;
      blocker=this.blockedAt(x,z);
    }
    if(blocker||Math.hypot(x-this.position.x,z-this.position.z)>Math.hypot(dx,dz)*1.5||!this.standAt(x,z))return this.axisStep(dx,dz);
    return [nx,nz];
  }
  /** Head-on against the last hand's breadth of a desk, a bed or a door post: step aside and past it. */
  roundTheEnd(box,dx,dz,nx,nz){
    if(!nx&&!nz){nx=-dx;nz=-dz;}
    const along=Math.abs(nx)>Math.abs(nz)?'z':'x',here=this.position[along],r=this.reachOf(box)+.01,wanted=Math.hypot(dx,dz);
    const ends=[box.max[along]+r-here,box.min[along]-r-here].sort((a,b)=>Math.abs(a)-Math.abs(b));
    for(const need of ends){
      if(Math.abs(need)>.34)return false;
      const lateral=along==='z'?dz:dx;if(lateral&&Math.sign(lateral)!==Math.sign(need)&&Math.abs(lateral)>wanted*.35)continue;
      // Only if it leads somewhere.
      const ax=along==='x'?need:0,az=along==='z'?need:0,fx=dx/wanted*.32,fz=dz/wanted*.32,{x,z}=this.position;
      if(this.blockedAt(x+ax,z+az)||this.blockedAt(x+ax+fx,z+az+fz)||this.supportedHeight(x+ax+fx,z+az+fz)===null)continue;
      const part=Math.min(1,wanted*.8/Math.abs(need));
      if(!this.blockedAt(x+ax*part,z+az*part)&&this.standAt(x+ax*part,z+az*part))return true;
    }
    return false;
  }
  /** Speed into the wall is lost, speed along it is kept. velocity is as the player looks: x right, z ahead. */
  stopInto(nx,nz){
    if(!nx&&!nz){this.velocity.x=this.velocity.z=0;return;}
    const c=Math.cos(this.yaw),q=Math.sin(this.yaw),right=[c,-q],ahead=[-q,-c],vx=right[0]*this.velocity.x+ahead[0]*this.velocity.z,vz=right[1]*this.velocity.x+ahead[1]*this.velocity.z;
    const into=vx*nx+vz*nz;if(into>=0)return;
    const wx=vx-nx*into,wz=vz-nz*into;this.velocity.x=wx*right[0]+wz*right[1];this.velocity.z=wx*ahead[0]+wz*ahead[1];
  }

  /** How near one comes to it: with the shoulders, or below them with the hip. */
  reachOf(box){return box.max.y<this.position.y-this.eyeHeight+1.25?this.hipRadius:this.playerRadius;}
  /** The first thing that touches somebody standing there. */
  collisionAt(x, z, passable = false) {
    const bottomY = this.position.y - this.eyeHeight + 0.15;
    const topY = this.position.y + 0.25;
    const far=this.playerRadius;
    for(const box of this.colliders){
      const {min,max}=box;
      if(max.x<=x-far||min.x>=x+far||max.z<=z-far||min.z>=z+far||max.y<bottomY||min.y>topY)continue;
      const r=this.reachOf(box),a=x<min.x?min.x-x:x>max.x?x-max.x:0,b=z<min.z?min.z-z:z>max.z?z-max.z:0;
      if(a*a+b*b>=r*r||passable&&givesWay(box))continue;
      return box;
    }
    return undefined;
  }
  /** What stops one just now. */
  blockedAt(x,z){return this.collisionAt(x,z,this.squeezing);}
  leadsOut(box,dx,dz){
    const {x,z}=this.position,cx=Math.max(box.min.x,Math.min(box.max.x,x)),cz=Math.max(box.min.z,Math.min(box.max.z,z));let ox=x-cx,oz=z-cz;
    if(!ox&&!oz){const sides=[[x-box.min.x,-1,0],[box.max.x-x,1,0],[z-box.min.z,0,-1],[box.max.z-z,0,1]].sort((a,b)=>a[0]-b[0])[0];ox=sides[1];oz=sides[2];}
    return ox*dx+oz*dz>0;
  }

  checkCollision(x,z){return Boolean(this.collisionAt(x,z));}

  updateRaycast() {
    this.idleRayTime=0;this.rayRoot=this.navigationRoot;
    this.aimChanged = false;
    this.camera.updateMatrixWorld(true);
    this.raycaster.setFromCamera(this._centerNdc, this.camera);

    // Only test full scene geometry when an action is under the reticle.
    const candidates=this.interactables.filter(o=>o?.isObject3D&&o.userData?.interactable);
    const potential=this.raycaster.intersectObjects(candidates,true).find(h=>visibleInWorld(h.object));
    let foundInteractable=null,litSurface=null;this.aimDistance=null;
    if(potential){
      const reach=this.raycaster.far;
      this.raycaster.far=Math.min(reach,potential.distance+.001);
      const surface=firstWorldSurface(this,this.raycaster);
      this.raycaster.far=reach;
      if(surface){
        const target=surface.object?surface:doorHardwareSurface(this,surface,this.raycaster.ray.origin,reach);
        foundInteractable=target.object?.userData||null;
        if(foundInteractable)this.aimDistance=surface.distance??surface.hit?.distance??potential.distance;
        if(foundInteractable&&!/^(staff:|IDENTITY_.*NURSE)/.test(foundInteractable.id||'')){
          litSurface=target.hit?.object;
        }
      }
    }

    // P1 normal-duty actions intentionally use proximity anchors rather than
    // visible collision geometry. Only use one when no physical raycast
    // interactable is currently under the crosshair.
    if (!foundInteractable) {
      let nearest = null;
      let nearestDistance = Infinity;

      for (const item of this.interactables) {
        if (
          item?.isObject3D ||
          item?.interactable === false ||
          !item.position
        ) continue;

        const distance = Math.hypot(
          item.position.x - this.position.x,
          item.position.z - this.position.z
        );

        const radius = item.radius ?? 1.5;

        if (distance <= radius && distance < nearestDistance) {
          // Anchors describe a work area, sometimes below a desk surface.
          // A full-height barrier between the player and that area blocks use.
          if(distance>0){
            this._anchorDir.set(item.position.x-this.position.x,0,item.position.z-this.position.z).normalize();
            this._anchorRay.set(this.position,this._anchorDir);
            if(this.colliders.some(box=>this._anchorRay.intersectBox(box,this._anchorHit)&&this._anchorHit.distanceTo(this.position)<distance-.02))continue;
          }
          nearest = item;
          nearestDistance = distance;
        }
      }

      foundInteractable = nearest;
    }

    this.highlightSurface?.(litSurface);
    if (foundInteractable !== this.currentInteractable) {
      this.currentInteractable = foundInteractable;
      if (this.onHoverChange) this.onHoverChange(foundInteractable);
    }
  }

  teleport(x, y, z, yaw = 0) {
    this.resetInput();
    this.position.set(x, y, z);
    this.velocity.set(0, 0, 0);
    this.bobOffset = 0;
    for (const key of Object.keys(this.keys)) this.keys[key] = false;
    for (const surface of this.walkables) surface.updateWorldMatrix(true, false);
    const ground = this.groundHeightAt(x, z, y - this.eyeHeight, 1);
    if (ground !== null) this.position.y = ground + this.eyeHeight;
    this.camera.position.copy(this.position);
    this.currentInteractable = null;
    this.highlightSurface?.(null);
    this.onHoverChange?.(null);
    this.yaw = yaw;
    this.aimChanged = true;
    this.pitch = 0;
    this.updateCameraRotation();
  }
}
