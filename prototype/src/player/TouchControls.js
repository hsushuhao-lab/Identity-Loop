import {FullscreenToggle} from './FullscreenToggle.js';

export class TouchControls {
  constructor(controller, { blocked, inspect, journal, continueDialogue, hasDialogue,notify=()=>{} }) {
    Object.assign(this, { controller, blocked, inspect, journal, continueDialogue, hasDialogue,notify });
    this.active = matchMedia('(pointer: coarse)').matches;
    this.points = new Map();
    this.root = document.createElement('div');
    this.root.id = 'touch-controls';
    this.root.innerHTML = `<div id="touch-move" aria-label="左側拖曳移動"><span></span></div>
      <button id="touch-interact" aria-label="互動，長按觀察">互動</button>
      <button id="touch-turn" aria-label="回頭 180 度">回頭</button><button id="touch-run">快走</button><button id="touch-journal">紀錄</button>
      <button id="touch-continue">繼續</button><button id="touch-objective">待辦任務</button>
      <button id="touch-torch" aria-label="巡房手電筒" aria-pressed="false">照明</button>
      <button id="touch-fullscreen">全螢幕</button><button id="touch-cancel-move" hidden>停止前進</button>
      <div id="touch-control-status" role="status" hidden></div>`;
    document.body.append(this.root);
    this.setActive(this.active);
    const canvas = controller.domElement, move = this.root.querySelector('#touch-move');
    this.stick = move.querySelector?.('span');
    const reset = () => this.reset();
    this.navigationBlocked=()=>this.blocked()||this.hasDialogue();
    controller.tapNavigationBlocked=this.navigationBlocked;
    this.fullscreen=new FullscreenToggle(this.root.querySelector('#touch-fullscreen'),this.root.querySelector('#touch-control-status'),{onChange:reset});
    this.root.querySelector('#touch-cancel-move').onclick=()=>{controller.cancelAutoMove?.();this.refresh();};
    // A pointer owns one control until lift/cancel, even when crossing the screen.
    for (const target of [move, canvas]) {
      target.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'touch' || this.navigationBlocked() || !controller.enabled) return;
        this.setActive(true);
        e.preventDefault();
        const mode = target === move || e.clientX < innerWidth * .42 ? 'move' : 'look';
        for (const point of this.points.values()) point.multi = true;
        if ([...this.points.values()].some(p => p.mode === mode)) return;
        target.setPointerCapture(e.pointerId);
        controller.cancelAutoMove?.();
        this.points.set(e.pointerId, {
          x:e.clientX, y:e.clientY, startX:e.clientX, startY:e.clientY, mode, target,
          multi:this.points.size>0 || !!this.press || controller.touchRun, started:performance.now(), dragged:false
        });
      });
      target.addEventListener('pointermove', e => {
        const point = this.points.get(e.pointerId);
        if (!point || point.target !== target) return;
        if (this.navigationBlocked() || !controller.enabled) { this.reset(); return; }
        e.preventDefault();
        const dx=e.clientX-point.startX, dy=e.clientY-point.startY;
        const distance=Math.hypot(dx,dy);
        if (!point.dragged && distance <= 8) return;
        point.dragged=true;
        if (point.mode === 'move') {
          const scale=Math.min(1,Math.max(0,(distance-6)/38))/(distance||1);
          this.moveStick(dx*scale,-dy*scale);
        } else {
          controller.lookBy(e.clientX-point.x,e.clientY-point.y,controller.touchSensitivity||.003);
        }
        point.x=e.clientX;point.y=e.clientY;
      });
      for (const type of ['pointerup','pointercancel','lostpointercapture']) target.addEventListener(type,e=>{
        const point=this.points.get(e.pointerId);
        if (!point || point.target!==target) return;
        if (point.mode==='move') this.moveStick(0,0);
        this.points.delete(e.pointerId);
        if(type==='pointerup'&&target===canvas&&!point.dragged&&!point.multi&&performance.now()-point.started<400&&
           Math.hypot(e.clientX-point.startX,e.clientY-point.startY)<=8&&!this.navigationBlocked()&&controller.enabled){
          if(!controller.handleTap?.(e))this.notify('請點看得見的地面或物件。門擋在前面時，先點門把或感應器。');
          this.refresh();
        }
      });
    }
    const interact = this.root.querySelector('#touch-interact');
    const activateInteraction = () => {
      clearTimeout(this.pendingInteractionTimer); this.pendingInteractionTimer = null;
      const pending = this.pendingClick, gesture = this.releasedInteraction;
      this.pendingClick = false;
      if (pending && gesture && !this.navigationBlocked() && controller.enabled && gesture.target?.interactable!==false) {
        gesture.applied = true;
        if (!gesture.target) controller.onEmptyInteract?.();
        else if (controller.onInteract) controller.onInteract(gesture.target);
        else controller.interact();
      }
    };
    // A mouse press or a real mouse movement hands the view back to the mouse.
    // Touch never reports pointerType "mouse", so a tap cannot undo itself.
    // A phone has no fine pointer at all: anything mouse-like there is synthetic
    // and must never take the on-screen controls away.
    const hasFinePointer = () => typeof matchMedia !== 'function' || matchMedia('(any-pointer: fine)').matches !== false;
    this.leaveTouch = e => {
      if (!this.active || e?.pointerType !== 'mouse' || !hasFinePointer()) return;
      if (e.type === 'pointermove' && Math.hypot(e.movementX || 0, e.movementY || 0) < 2) return;
      this.reset();
      this.setActive(false);
      this.refresh();
    };
    this.clearReleasedInteraction = e => {
      this.leaveTouch(e);
      if(e?.target!==canvas&&e?.target!==move){
        controller.cancelAutoMove?.();
        for(const point of this.points.values())point.multi=true;
      }
      if(!this.pendingClick || e?.pointerId===this.releasedInteraction?.pointerId)this.releasedInteraction=null;
    };
    this.guardReleasedClick = e => {
      const gesture = this.releasedInteraction;
      if (gesture?.applied && e.pointerId === gesture.pointerId && e.target !== interact) {
        e.preventDefault(); e.stopImmediatePropagation();
      }
    };
    document.addEventListener('pointerdown', this.clearReleasedInteraction, true);
    document.addEventListener('pointermove', this.leaveTouch, true);
    document.addEventListener('click', this.guardReleasedClick, true);
    // Never transfer a gesture to a different NPC if the other thumb turns the camera.
    const validPress = (e,press) => press && press.id===e.pointerId &&
      Math.hypot((e.clientX??0)-press.x,(e.clientY??0)-press.y)<=16 &&
      press.target===controller.currentInteractable && !this.navigationBlocked() && controller.enabled;
    const dropPress=()=>{
      clearTimeout(this.holdTimer); this.holdTimer=null; this.press=null;
    };
    interact.addEventListener('pointerdown', e => {
      if (this.press || this.navigationBlocked() || !controller.enabled) return;
      clearTimeout(this.pendingInteractionTimer); this.pendingInteractionTimer = null;
      e.preventDefault(); interact.setPointerCapture(e.pointerId); this.pendingClick=false;
      controller.updateRaycast?.();
      const press=this.press={id:e.pointerId,x:e.clientX??0,y:e.clientY??0,target:controller.currentInteractable};
      this.holdTimer=setTimeout(()=>{
        if(this.press!==press)return;
        controller.refreshAim?.();
        dropPress();
        if(validPress(e,press))this.inspect(press.target);
      },550);
    });
    interact.addEventListener('pointermove', e=>{
      if(this.press?.id===e.pointerId&&!validPress(e,this.press))dropPress();
    });
    interact.addEventListener('pointerup', e => {
      if(this.press?.id!==e.pointerId)return;
      e.preventDefault();
      const press=this.press;
      controller.refreshAim?.();
      dropPress();
      if(!validPress(e,press))return;
      this.pendingClick=true;
      this.releasedInteraction={pointerId:e.pointerId,target:press.target,applied:false};
      this.pendingInteractionTimer=setTimeout(activateInteraction,60);
    });
    // Open the modal after the browser has selected the click target. Opening it
    // during pointerup can send the synthesized touch click to a new answer button.
    interact.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation(); activateInteraction();
    });
    for (const type of ['pointercancel','lostpointercapture'])interact.addEventListener(type,e=>{
      if(this.press?.id===e.pointerId)dropPress();
      if(type==='pointercancel'&&e.pointerId===this.releasedInteraction?.pointerId){
        this.pendingClick=false;clearTimeout(this.pendingInteractionTimer);this.pendingInteractionTimer=null;
      }
    });
    this.root.querySelector('#touch-turn').onclick=()=>{
      if(!this.navigationBlocked()&&controller.enabled)controller.turnBack?.();
    };
    const run=this.root.querySelector('#touch-run');
    run.addEventListener('pointerdown',e=>{
      e.preventDefault();
      if(this.runId!=null||this.navigationBlocked()||!controller.enabled)return;
      run.setPointerCapture(e.pointerId);this.runId=e.pointerId;controller.touchRun=true;
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])run.addEventListener(type,e=>{
      if(this.runId===e.pointerId){this.runId=null;controller.touchRun=false;}
    });
    this.root.querySelector('#touch-journal').onclick = () => { if (!this.blocked()) this.journal(); };
    this.root.querySelector('#touch-continue').onclick = () => this.continueDialogue();
    this.objective=this.root.querySelector('#touch-objective');
    this.objective.setAttribute?.('aria-expanded','false');
    this.objective.setAttribute?.('aria-controls','task-panel');
    this.objective.onclick=()=>{
      const open=document.body.classList.toggle('touch-objective-open');
      this.objective.setAttribute?.('aria-expanded',String(open));
    };
    this.resetHandler=reset;
    window.addEventListener('blur', reset);
    window.addEventListener('resize',reset);
    window.addEventListener('orientationchange',reset);
    document.addEventListener('visibilitychange', reset);
    // The controller emits state transitions even when the DOM stays still.
    // Watch only blocking overlays, not the entire changing scene or HUD.
    this.syncInput=()=>{
      if((this.navigationBlocked()||!controller.enabled)&&(this.points.size||this.press||this.runId!=null||this.pendingClick))this.reset();
      this.refresh();
    };
    controller.onInputState=this.syncInput;
    const blockers='.modal-overlay,.cutscene-overlay,#identity-loop-panel,#quality-settings,#subtitle-box,dialog.ward-card';
    this.observer=new MutationObserver(records=>{
      for(const record of records||[]){
        for(const node of record.addedNodes||[]){
          if(node.matches?.(blockers))watch(node);
        }
      }
      this.syncInput();
    });
    const watch=node=>this.observer.observe(node,{attributes:true,attributeFilter:['class','open']});
    for(const node of document.querySelectorAll?.(blockers)||[])watch(node);
    this.observer.observe(document.body,{attributes:true,attributeFilter:['class'],childList:true});
    const mask=document.querySelector?.('#asset-loading-mask');
    if(mask?.parentNode&&mask.parentNode!==document.body)this.observer.observe(mask.parentNode,{childList:true});
    this.refresh();
  }
  setActive(active) {
    this.active = active; this.controller.touchMode = active;
    if (active && document.pointerLockElement === this.controller.domElement) {
      this.controller.resumeLock = false;
      document.exitPointerLock?.();
    }
    document.body.classList.toggle('touch-mode', active);
    this.controller.syncLookState?.();
  }
  moveStick(x,z){
    this.controller.touchMove.x=x||0;
    this.controller.touchMove.z=z||0;
    if(this.stick)this.stick.style.transform=x||z?`translate3d(${x*34}px,${-z*34}px,0)`:'';
  }
  reset() {
    this.points.clear();this.moveStick(0,0);this.runId=null;this.press=null;
    this.controller.touchRun = false; this.controller.resetInput();
    clearTimeout(this.holdTimer); this.holdTimer = null;
    this.pendingClick = false;
    clearTimeout(this.pendingInteractionTimer); this.pendingInteractionTimer = null;
  }
  refresh() {
    if(this.controller.autoMoveOrigin==='touch'&&(this.navigationBlocked()||!this.controller.enabled))this.controller.cancelAutoMove?.();
    const blocked=this.navigationBlocked()||!this.controller.enabled;
    this.root.classList.toggle('input-blocked',blocked);
    if(blocked&&document.body.classList.contains?.('touch-objective-open')){
      document.body.classList.toggle('touch-objective-open',false);
      this.objective.setAttribute?.('aria-expanded','false');
    }
    if(this.active&&this.press&&this.press.target!==this.controller.currentInteractable){
      clearTimeout(this.holdTimer);this.holdTimer=null;this.press=null;
    }
    this.root.querySelector('#touch-continue').hidden = !this.hasDialogue();
    this.root.querySelector('#touch-cancel-move').hidden=!(this.controller.autoMoveTarget&&this.controller.autoMoveOrigin==='touch');
  }
  dispose() {
    document.removeEventListener?.('pointerdown', this.clearReleasedInteraction, true);
    document.removeEventListener?.('pointermove', this.leaveTouch, true);
    document.removeEventListener?.('click', this.guardReleasedClick, true);
    if(this.controller.onInputState===this.syncInput)this.controller.onInputState=null;
    this.observer.disconnect();
    this.fullscreen.dispose();
    window.removeEventListener?.('blur',this.resetHandler);
    window.removeEventListener?.('resize',this.resetHandler);
    window.removeEventListener?.('orientationchange',this.resetHandler);
    document.removeEventListener?.('visibilitychange',this.resetHandler);
    if(this.controller.tapNavigationBlocked===this.navigationBlocked)this.controller.tapNavigationBlocked=null;
    this.reset();
    this.root.remove();
  }
}

// Image/canvas evidence is zoomed locally, leaving UI buttons and page scroll intact.
export function installEvidenceZoom() {
  const points = new Map(); let target, distance, scale = 1, startScale = 1;
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !e.target.matches('#poster-image, #memory-frame-canvas, .hospital-map')) return;
    if (target !== e.target) { points.clear(); target = e.target; scale = 1; }
    target.setPointerCapture(e.pointerId); points.set(e.pointerId, [e.clientX, e.clientY]);
    if (points.size === 2) { const [a,b] = [...points.values()]; distance = Math.hypot(a[0]-b[0],a[1]-b[1]); startScale = scale; }
  });
  document.addEventListener('pointermove', e => {
    if (!points.has(e.pointerId)) return; points.set(e.pointerId,[e.clientX,e.clientY]);
    if (points.size !== 2 || !distance) return;
    e.preventDefault(); const [a,b] = [...points.values()];
    scale = Math.max(1, Math.min(3, startScale * Math.hypot(a[0]-b[0],a[1]-b[1]) / distance));
    target.style.transform = `scale(${scale})`;
  }, { passive: false });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(type,e => points.delete(e.pointerId));
  document.addEventListener('dblclick', e => {
    if (e.target === target) { scale = 1; target.style.transform = ''; }
  });
}
