import {FullscreenToggle} from './FullscreenToggle.js';

export class TouchControls {
  constructor(controller, { blocked, inspect, journal, continueDialogue, hasDialogue,notify=()=>{} }) {
    Object.assign(this, { controller, blocked, inspect, journal, continueDialogue, hasDialogue,notify });
    this.active = matchMedia('(pointer: coarse)').matches;
    this.points = new Map();
    this.root = document.createElement('div');
    this.root.id = 'touch-controls';
    this.root.innerHTML = `<div id="touch-move" aria-label="左側拖曳移動"><span></span></div>
      <button id="touch-interact" aria-label="互動；長按觀察">●</button>
      <button id="touch-run">快走</button><button id="touch-journal">紀錄</button>
      <button id="touch-continue">繼續</button><button id="touch-objective">待辦任務</button>
      <button id="touch-torch" aria-label="巡房手電筒" aria-pressed="false">照明</button>
      <button id="touch-fullscreen">全螢幕</button><button id="touch-cancel-move" hidden>停止前進</button>
      <div id="touch-control-status" role="status" hidden></div>`;
    document.body.append(this.root);
    this.setActive(this.active);
    const canvas = controller.domElement, move = this.root.querySelector('#touch-move');
    const reset = () => this.reset();
    this.navigationBlocked=()=>this.blocked()||this.hasDialogue();
    controller.tapNavigationBlocked=this.navigationBlocked;
    this.fullscreen=new FullscreenToggle(this.root.querySelector('#touch-fullscreen'),this.root.querySelector('#touch-control-status'),{onChange:reset});
    this.root.querySelector('#touch-cancel-move').onclick=()=>{controller.cancelAutoMove?.();this.refresh();};
    for (const target of [move, canvas]) {
      target.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'touch' || this.blocked() || !controller.enabled) return;
        controller.cancelAutoMove?.();
        this.setActive(true); e.preventDefault(); target.setPointerCapture(e.pointerId);
        const mode = target === move || e.clientX < innerWidth * .42 ? 'move' : 'look';
        const multi=this.points.size>0;
        if(multi)for(const point of this.points.values())point.multi=true;
        this.points.set(e.pointerId, { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, mode,target,multi,started:performance.now(),dragged:false });
      });
      target.addEventListener('pointermove', e => {
        const point = this.points.get(e.pointerId);
        if (!point) return;
        if (this.blocked() || !controller.enabled) { this.reset(); return; }
        e.preventDefault();
        if(Math.hypot(e.clientX-point.startX,e.clientY-point.startY)>10)point.dragged=true;
        if (point.dragged&&point.mode === 'move') {
          controller.touchMove.x = Math.max(-1, Math.min(1, (e.clientX - point.startX) / 48));
          controller.touchMove.z = Math.max(-1, Math.min(1, (point.startY - e.clientY) / 48));
        } else if(point.dragged)controller.lookBy(e.clientX - point.x, e.clientY - point.y, controller.touchSensitivity || .003);
        point.x = e.clientX; point.y = e.clientY;
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) target.addEventListener(type, e => {
        const point=this.points.get(e.pointerId);
        if (point?.mode === 'move') controller.touchMove.x = controller.touchMove.z = 0;
        this.points.delete(e.pointerId);
        if(type==='pointerup'&&point?.target===canvas&&!point.dragged&&!point.multi&&performance.now()-point.started<400&&!this.navigationBlocked()&&controller.enabled){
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
      if (pending && gesture && !this.blocked() && controller.enabled) {
        gesture.applied = true;
        if (!gesture.target) controller.onEmptyInteract?.();
        else if (controller.onInteract) controller.onInteract(gesture.target);
        else controller.interact();
      }
    };
    this.clearReleasedInteraction = e => { this.releasedInteraction = null;if(e?.target!==canvas&&e?.target!==move)controller.cancelAutoMove?.(); };
    this.guardReleasedClick = e => {
      const gesture = this.releasedInteraction;
      if (gesture?.applied && e.pointerId === gesture.pointerId && e.target !== interact) {
        e.preventDefault(); e.stopImmediatePropagation();
      }
    };
    document.addEventListener('pointerdown', this.clearReleasedInteraction, true);
    document.addEventListener('click', this.guardReleasedClick, true);
    interact.addEventListener('pointerdown', e => {
      if (this.blocked() || !controller.enabled) return;
      clearTimeout(this.pendingInteractionTimer); this.pendingInteractionTimer = null;
      e.preventDefault(); interact.setPointerCapture(e.pointerId); this.held = false; this.pendingClick = false;
      this.holdTimer = setTimeout(() => {
        this.holdTimer = null; this.held = true;
        if (!this.blocked() && controller.enabled) this.inspect(controller.currentInteractable);
      }, 550);
    });
    interact.addEventListener('pointerup', e => {
      e.preventDefault(); const pending = this.holdTimer;
      clearTimeout(this.holdTimer); this.holdTimer = null;
      this.pendingClick = Boolean(pending && !this.held);
      this.releasedInteraction = { pointerId: e.pointerId, target: controller.currentInteractable, applied: false };
      // Some touch browsers omit click after a drag. Give the normal click first
      // chance, then recover the short press using its original target.
      if (this.pendingClick) this.pendingInteractionTimer = setTimeout(activateInteraction, 60);
    });
    // Open the modal after the browser has selected the click target. Opening it
    // during pointerup can send the synthesized touch click to a new answer button.
    interact.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation(); activateInteraction();
    });
    for (const type of ['pointercancel', 'lostpointercapture']) interact.addEventListener(type, e => { clearTimeout(this.holdTimer); this.holdTimer = null; if(type==='pointercancel'){this.pendingClick=false;clearTimeout(this.pendingInteractionTimer);this.pendingInteractionTimer=null;} });
    const run = this.root.querySelector('#touch-run');
    run.addEventListener('pointerdown', e => { e.preventDefault(); if (!this.blocked()) { run.setPointerCapture(e.pointerId); controller.touchRun = true; } });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) run.addEventListener(type, () => { controller.touchRun = false; });
    this.root.querySelector('#touch-journal').onclick = () => { if (!this.blocked()) this.journal(); };
    this.root.querySelector('#touch-continue').onclick = () => this.continueDialogue();
    this.root.querySelector('#touch-objective').onclick = () => document.body.classList.toggle('touch-objective-open');
    this.resetHandler=reset;
    window.addEventListener('blur', reset);
    window.addEventListener('resize',reset);
    window.addEventListener('orientationchange',reset);
    document.addEventListener('visibilitychange', reset);
    // Cover a modal opening while a finger is held down.
    this.observer = new MutationObserver(() => { if (this.blocked() || !controller.enabled) this.reset(); this.refresh(); });
    this.observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class','open'] });
    // Route completion can restore controller.enabled after the final DOM mutation.
    // Keep the visible controls in sync with that asynchronous state as well.
    this.refreshTimer = setInterval(() => this.refresh(), 100);
    this.refresh();
  }
  setActive(active) {
    this.active = active; this.controller.touchMode = active;
    if (active && document.pointerLockElement === this.controller.domElement) {
      this.controller.resumeLock = false;
      document.exitPointerLock?.();
    }
    document.body.classList.toggle('touch-mode', active);
  }
  reset() {
    this.points.clear(); this.controller.touchMove.x = this.controller.touchMove.z = 0;
    this.controller.touchRun = false; this.controller.resetInput();
    clearTimeout(this.holdTimer); this.holdTimer = null;
    this.pendingClick = false;
    clearTimeout(this.pendingInteractionTimer); this.pendingInteractionTimer = null;
  }
  refresh() {
    if(this.controller.autoMoveOrigin==='touch'&&(this.navigationBlocked()||!this.controller.enabled))this.controller.cancelAutoMove?.();
    this.root.classList.toggle('input-blocked', this.blocked() || !this.controller.enabled);
    this.root.querySelector('#touch-continue').hidden = !this.hasDialogue();
    this.root.querySelector('#touch-cancel-move').hidden=!(this.controller.autoMoveTarget&&this.controller.autoMoveOrigin==='touch');
  }
  dispose() {
    document.removeEventListener?.('pointerdown', this.clearReleasedInteraction, true);
    document.removeEventListener?.('click', this.guardReleasedClick, true);
    clearInterval(this.refreshTimer);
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
