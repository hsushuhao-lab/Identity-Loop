// FPSController.js - Comfortable first-person controller with collision, raycast interaction and double-click auto-walk
import * as THREE from 'three';
import { soundManager } from '../audio/SoundManager.js';
import {doorHardwareSurface,firstWorldSurface,pickTapDestination,tapBoundaryAt,tapFocusPoint,visibleInWorld} from './TapDestination.js';
import {tabletopApproach} from './TabletopApproach.js';

export class FPSController {
  constructor(camera, domElement, colliders, interactables, walkables = []) {
    this.camera = camera;
    this.domElement = domElement;
    this.colliders = colliders;
    this.interactables = interactables;
    this.walkables = walkables;

    this.isLocked = false;
    this.enabled = true;
    this.touchMove = { x: 0, z: 0 };
    this.touchRun = false;
    this.touchMode = globalThis.matchMedia?.('(pointer: coarse)').matches ?? false;

    // Movement state
    this.keys = { forward: false, backward: false, left: false, right: false, shift: false };
    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.playerRadius = 0.35;
    this.eyeHeight = 1.7;

    // Comfort-tuned camera angles. Lower sensitivity + lower bob reduces motion sickness.
    this.pitch = 0;
    this.yaw = 0;
    this.mouseSensitivity = 0.00105;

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

  initEvents() {
    let dragging=false,dragged=false;
    this.domElement.addEventListener('mousedown',event=>{
      dragging=this.enabled&&!this.touchMode&&!this.isLocked&&event.button===0;
      dragged=false;
    });
    document.addEventListener('mouseup',()=>{dragging=false;});
    this.domElement.addEventListener('click', () => {
      void soundManager.ensureRunning();
      if (this.enabled && !this.isLocked && !dragged) {
        this.requestPointerLock();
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
      this.isLocked = document.pointerLockElement === this.domElement;
      enteringLock=this.isLocked;
      if(this.isLocked)document.body.classList.remove('mouse-look-fallback');
    });
    document.addEventListener('pointerlockerror',()=>{
      if(!this.touchMode&&!this.isLocked)document.body.classList.add('mouse-look-fallback');
    });

    document.addEventListener('mousemove', (e) => {
      if(!this.isLocked){
        // A browser may refuse pointer lock after Tab leaves the game.
        // Only a drag that began on the canvas should rotate the view.
        if(dragging && (e.buttons&1) && this.enabled && (e.movementX||e.movementY)){
          dragged=true;
          this.lookBy(e.movementX,e.movementY,0.004);
        }
        cursorX=e.clientX;cursorY=e.clientY;
        return;
      }
      if (!this.enabled || (!e.movementX&&!e.movementY)) return;
      if(enteringLock){
        enteringLock=false;
        // Chromium on Linux may report the unlocked cursor's return to (0,0)
        // as the first relative movement after a reader gives the canvas focus.
        if(e.movementX===-cursorX&&e.movementY===-cursorY)return;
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
        case 'KeyE':
          if (!e.repeat) this.interact();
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
      }
    });
    globalThis.window?.addEventListener?.('blur', () => {dragging=false;this.resetInput();});
  }

  requestPointerLock() {
    if (this.touchMode || !this.domElement.requestPointerLock) return;
    try { this.domElement.requestPointerLock()?.catch?.(() => {}); } catch {}
  }

  resetInput() {
    for (const key of Object.keys(this.keys)) this.keys[key] = false;
    this.touchMove.x = this.touchMove.z = 0; this.touchRun = false;
    this.velocity.set(0, 0, 0); this.cancelAutoMove();
  }

  interact() { if (this.enabled && this.currentInteractable) { this.cancelAutoMove();this.onInteract?.(this.currentInteractable); } }

  lookBy(x, y, sensitivity = this.mouseSensitivity) {
    if (!this.enabled) return;
    this.yaw -= x * sensitivity; this.pitch -= y * sensitivity;
    this.pitch = Math.max(-Math.PI / 2.35, Math.min(Math.PI / 2.35, this.pitch));
    this.updateCameraRotation();
  }

  updateCameraRotation() {
    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.x = this.pitch;
    euler.y = this.yaw;
    this.camera.quaternion.setFromEuler(euler);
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
    this.autoMoveTarget = null;
    this.tabletopPath=null;
    this.autoMoveFocus=null;this.autoMoveOrigin=null;this.autoMoveElapsed=0;
  }

  faceTapTarget(){
    const point=tapFocusPoint(this);
    if(point)this.facePoint(point);
  }

  facePoint(point){
    const aim=point.clone().sub(this.position);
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
    if (!this.enabled) { this.cancelAutoMove();return; }

    if(this.autoMoveOrigin==='touch'){
      this.autoMoveElapsed=(this.autoMoveElapsed||0)+delta;
      const focus=tapFocusPoint(this);
      if(focus===false||this.autoMoveElapsed>20||this.tapNavigationBlocked?.())this.cancelAutoMove();
      else if(focus&&!this.tabletopPath){this.autoMoveTarget.x=focus.x;this.autoMoveTarget.z=focus.z;}
    }

    const manualInput = this.keys.forward || this.keys.backward || this.keys.left || this.keys.right || this.touchMove.x || this.touchMove.z;
    if (manualInput) this.cancelAutoMove();

    // Movement calculation
    const moveSpeed = this.keys.shift || this.touchRun ? 3.35 : 2.15;
    const damping = 12.0;

    this.velocity.x -= this.velocity.x * damping * delta;
    this.velocity.z -= this.velocity.z * damping * delta;

    this.direction.z = Number(this.keys.forward) - Number(this.keys.backward) + this.touchMove.z;
    this.direction.x = Number(this.keys.right) - Number(this.keys.left) + this.touchMove.x;
    if (this.direction.length() > 1) this.direction.normalize();

    if (this.direction.z) {
      this.velocity.z += this.direction.z * moveSpeed * 34.0 * delta;
    }
    if (this.direction.x) {
      this.velocity.x += this.direction.x * moveSpeed * 34.0 * delta;
    }

    // World-space displacement for manual movement.
    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);

    let deltaX = (forward.x * this.velocity.z + right.x * this.velocity.x) * delta;
    let deltaZ = (forward.z * this.velocity.z + right.z * this.velocity.x) * delta;

    // Double-click movement only runs when the player is not pressing movement keys.
    if (!manualInput && this.autoMoveTarget) {
      const toTarget = new THREE.Vector3(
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

    this.moveWithCollision(deltaX, deltaZ);

    // Footsteps and reduced head bobbing for comfort.
    const moving = Math.abs(deltaX) + Math.abs(deltaZ) > 0.0001;
    const horizontalSpeed = moving ? Math.sqrt(deltaX * deltaX + deltaZ * deltaZ) / Math.max(delta, 0.0001) : 0;
    if (horizontalSpeed > 0.2) {
      this.bobTimer += delta * (this.keys.shift ? 9.5 : 7.0);
      this.distanceWalked += horizontalSpeed * delta;

      if (this.distanceWalked - this.lastFootstepDistance > (this.keys.shift ? 1.8 : 1.45)) {
        soundManager.playFootstep();
        this.lastFootstepDistance = this.distanceWalked;
      }
    } else {
      this.bobTimer = 0;
    }

    const bobOffset = Math.sin(this.bobTimer) * 0.012;
    this.camera.position.set(this.position.x, this.position.y + bobOffset, this.position.z);

    this.updateRaycast();
  }

  groundHeightAt(x, z, feetY, stepLimit = .35) {
    this.groundRaycaster.set(new THREE.Vector3(x, feetY + stepLimit + .02, z), new THREE.Vector3(0, -1, 0));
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
    const playerBox = new THREE.Box3(
      new THREE.Vector3(x - r, bottomY, z - r),
      new THREE.Vector3(x + r, topY, z + r)
    );

    return this.colliders.find(box=>playerBox.intersectsBox(box));
  }

  checkCollision(x,z){return Boolean(this.collisionAt(x,z));}

  updateRaycast() {
    this.camera.updateMatrixWorld(true);
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

    // Only test full scene geometry when an action is under the reticle.
    const candidates=this.interactables.filter(o=>o?.isObject3D&&o.userData?.interactable);
    for(const leaf of this.readerDoors||[])if(leaf.tapDoorHandles)candidates.push(leaf);
    const potential=this.raycaster.intersectObjects(candidates,true).find(h=>visibleInWorld(h.object));
    let foundInteractable=null;
    if(potential){
      const reach=this.raycaster.far;
      this.raycaster.far=Math.min(reach,potential.distance+.001);
      const surface=firstWorldSurface(this,this.raycaster);
      this.raycaster.far=reach;
      if(surface){
        const target=surface.object?surface:doorHardwareSurface(this,surface,this.raycaster.ray.origin,reach);
        foundInteractable=target.object?.userData||null;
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
            const direction=new THREE.Vector3(item.position.x-this.position.x,0,item.position.z-this.position.z).normalize();
            const line=new THREE.Ray(this.position,direction),point=new THREE.Vector3();
            if(this.colliders.some(box=>line.intersectBox(box,point)&&point.distanceTo(this.position)<distance-.02))continue;
          }
          nearest = item;
          nearestDistance = distance;
        }
      }

      foundInteractable = nearest;
    }

    if (foundInteractable !== this.currentInteractable) {
      this.currentInteractable = foundInteractable;
      if (this.onHoverChange) this.onHoverChange(foundInteractable);
    }
  }

  teleport(x, y, z, yaw = 0) {
    this.resetInput();
    this.position.set(x, y, z);
    this.velocity.set(0, 0, 0);
    for (const key of Object.keys(this.keys)) this.keys[key] = false;
    for (const surface of this.walkables) surface.updateWorldMatrix(true, false);
    const ground = this.groundHeightAt(x, z, y - this.eyeHeight, 1);
    if (ground !== null) this.position.y = ground + this.eyeHeight;
    this.camera.position.copy(this.position);
    this.currentInteractable = null;
    this.onHoverChange?.(null);
    this.yaw = yaw;
    this.pitch = 0;
    this.updateCameraRotation();
  }
}
