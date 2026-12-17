// FPSController.js - Comfortable first-person controller with collision, raycast interaction and double-click auto-walk
import * as THREE from 'three';
import { soundManager } from '../audio/SoundManager.js';
import {doorHardwareSurface,firstWorldSurface,pickTapDestination,tapBoundaryAt,tapFocusPoint,visibleInWorld} from './TapDestination.js';
import {tabletopApproach} from './TabletopApproach.js';

export const BASE_MOUSE_SENSITIVITY = 0.00105;
export const BASE_DRAG_SENSITIVITY = 0.0015;
export const BASE_TOUCH_SENSITIVITY = 0.003;
export const BASE_ZOOM_FOV = 44;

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
    this.playerRadius = 0.35;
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
    this.getZoneId = null;

    // Pre-allocated scratch math objects to eliminate per-frame GC churn
    this._euler = new THREE.Euler(0, 0, 0, 'YXZ');
    this._up = new THREE.Vector3(0, 1, 0);
    this._forward = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._toTarget = new THREE.Vector3();
    this._rayOrigin = new THREE.Vector3();
    this._rayDown = new THREE.Vector3(0, -1, 0);
    this._boxMin = new THREE.Vector3();
    this._boxMax = new THREE.Vector3();
    this._playerBox = new THREE.Box3();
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
      if (document.pointerLockElement === this.domElement) document.exitPointerLock?.();
    }
  }

  resumeLook() {
    if (!this.resumeLock) return;
    // A choice can open another panel synchronously. Wait for that handoff,
    // but keep the closing click or key press as the browser user gesture.
    queueMicrotask(() => {
      if (!this.resumeLock || !this.enabled || this.mouseLookBlocked?.()) return;
      this.resumeLock = false;
      this.requestPointerLock();
    });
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
      if(wasLocked&&!this.isLocked&&!this.resumeLock)this.prefersDrag=true;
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
        document.body.classList.remove('mouse-look-fallback');
      }
    });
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
          this.beginInteract();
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
        case 'KeyE': this.finishInteract(false); break;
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
    this.cancelInteraction();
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

  // Only shared, non-mission props have a hold action. A story target
  // responds on keydown, with no timer and no second handler on keyup.
  beginInteract() {
    const target=this.currentInteractable;
    const hold=target&&this.holdAction?.(target);
    if(!hold){this.interact();return;}
    this.cancelInteraction();
    this.press={target,hold,timer:setTimeout(()=>this.finishInteract(true),550)};
  }

  cancelInteraction() {
    if(!this.press)return;
    clearTimeout(this.press.timer);
    this.press=null;
  }

  finishInteract(held) {
    if(!this.press)return;
    const {target,hold}=this.press;
    this.cancelInteraction();
    if(!this.enabled||this.mouseLookBlocked?.())return;
    this.refreshAim();
    if(this.currentInteractable!==target)return;
    if(held)hold();
    else this.interact();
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
    const zoomFactor = this.baseFov && this.camera.fov !== this.baseFov ? (this.camera.fov / this.baseFov) : 1;
    // Ease into fine aim with the inspection zoom, including unlocked drag.
    const step = sensitivity * zoomFactor * zoomFactor;
    this.aimChanged = true;
    this.yaw -= x * step; this.pitch -= y * step;
    this.pitch = Math.max(-Math.PI / 2.35, Math.min(Math.PI / 2.35, this.pitch));
    this.updateCameraRotation();
  }

  updateCameraRotation() {
    if (this.joltIntensity > 0.0004) {
      const joltPitch = Math.sin(this.joltPhase * 34) * this.joltIntensity * 0.55;
      const joltRoll = Math.cos(this.joltPhase * 42) * this.joltIntensity;
      this._euler.set(this.pitch + joltPitch, this.yaw, joltRoll, 'YXZ');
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
  }

  cancelAutoMove() {
    const wasWalking=this.autoMoveOrigin==='touch';
    this.autoMoveTarget = null;
    this.tabletopPath=null;
    this.autoMoveFocus=null;this.autoMoveOrigin=null;this.autoMoveElapsed=0;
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
    this.autoMoveStopDistance=picked.stopDistance;return true;
  }

  update(delta) {
    if (!this.enabled) {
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
    const moveSpeed = sprinting ? 3.35 : 2.15;
    const damping = 12.0;

    // Touch frames can arrive more than 83 ms apart. Linear damping would
    // reverse the velocity on the frame the player releases the joystick.
    const blend=this.touchMode ? -Math.expm1(-damping*delta) : damping*delta;
    this.velocity.x -= this.velocity.x * blend;
    this.velocity.z -= this.velocity.z * blend;

    this.direction.z = Number(this.keys.forward) - Number(this.keys.backward) + this.touchMove.z;
    this.direction.x = Number(this.keys.right) - Number(this.keys.left) + this.touchMove.x;
    if (this.direction.length() > 1) this.direction.normalize();

    if (this.direction.z) {
      this.velocity.z += this.direction.z * moveSpeed * 34.0 * (blend/damping);
    }
    if (this.direction.x) {
      this.velocity.x += this.direction.x * moveSpeed * 34.0 * (blend/damping);
    }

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
      if (distance <= this.autoMoveStopDistance) {
        if(this.tabletopPath?.length)this.autoMoveTarget=this.tabletopPath.shift();
        else{
          if(this.autoMoveOrigin==='touch')this.faceTapTarget();
          this.cancelAutoMove();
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
      const targetFov = this.zooming ? Math.min(this.baseFov, BASE_ZOOM_FOV) : this.baseFov;
      if (Math.abs(this.camera.fov - targetFov) > 0.05) {
        this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-12 * Math.max(delta, 0)));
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

  moveWithCollision(deltaX, deltaZ) {
    const guardTapTravel=this.autoMoveOrigin==='touch';
    const strideLimit=guardTapTravel ? .04 : .10;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(deltaX), Math.abs(deltaZ)) / strideLimit));
    const stepX=deltaX/steps,stepZ=deltaZ/steps;
    // A planned tap follows the tested diagonal. An X-only step before Z
    // can touch a nearby counter even where the direct path clears its corner.
    const motions=guardTapTravel?[[stepX,stepZ]]:[[stepX,0],[0,stepZ]];
    for (let i = 0; i < steps; i++) {
      for (const [dx,dz] of motions) {
        const x=this.position.x+dx,z=this.position.z+dz;
        const ground = this.supportedHeight(x, z);
        const blocker=this.collisionAt(x,z);
        const boundary=guardTapTravel&&tapBoundaryAt(this,x,z);
        if (ground !== null && !blocker&&!boundary) {
          this.position.set(x,ground+this.eyeHeight,z);
        } else {
          if(dx)this.velocity.x=0;
          if(dz)this.velocity.z=0;
          if(guardTapTravel&&this.autoMoveFocus&&!this.tabletopPath&&ground!==null&&!boundary){
            const path=tabletopApproach(this,blocker);
            if(path?.length){
              this.tabletopPath=path;
              this.autoMoveTarget=path.shift();
              this.autoMoveStopDistance=.055;
              return;
            }
            if(path)this.faceTapTarget();
          }
          if (this.autoMoveTarget) this.cancelAutoMove();
          if(guardTapTravel)return;
        }
      }
    }
  }

  collisionAt(x, z) {
    const r = this.playerRadius;
    const bottomY = this.position.y - this.eyeHeight + 0.15;
    const topY = this.position.y + 0.25;
    this._boxMin.set(x - r, bottomY, z - r);
    this._boxMax.set(x + r, topY, z + r);
    this._playerBox.set(this._boxMin, this._boxMax);

    return this.colliders.find(box=>this._playerBox.intersectsBox(box));
  }

  checkCollision(x,z){return Boolean(this.collisionAt(x,z));}

  updateRaycast() {
    this.idleRayTime=0;this.rayRoot=this.navigationRoot;
    this.aimChanged = false;
    this.camera.updateMatrixWorld(true);
    this.raycaster.setFromCamera(this._centerNdc, this.camera);

    // Only test full scene geometry when an action is under the reticle.
    const candidates=this.interactables.filter(o=>o?.isObject3D&&o.userData?.interactable);
    for(const leaf of this.readerDoors||[])if(leaf.tapDoorHandles)candidates.push(leaf);
    const potential=this.raycaster.intersectObjects(candidates,true).find(h=>visibleInWorld(h.object));
    let foundInteractable=null,litSurface=null;
    if(potential){
      const reach=this.raycaster.far;
      this.raycaster.far=Math.min(reach,potential.distance+.001);
      const surface=firstWorldSurface(this,this.raycaster);
      this.raycaster.far=reach;
      if(surface){
        const target=surface.object?surface:doorHardwareSurface(this,surface,this.raycaster.ray.origin,reach);
        foundInteractable=target.object?.userData||null;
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
      this.cancelInteraction();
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
