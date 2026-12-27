import { comfort, resolveFrameCap } from '../player/ComfortSettings.js';
import { comfortRowsHtml, bindComfortControls } from '../player/ComfortPanel.js';

export const QUALITY_PRESETS = Object.freeze({
  performance: { label: 'Performance · 流暢', pixelRatio: 1, shadows: false, targetFPS: 30, drawCallBudget: 900, triangleBudget: 700000 },
  quality: { label: 'Quality · 細緻', pixelRatio: 1.25, shadows: true, targetFPS: 60, drawCallBudget: 1200, triangleBudget: 900000 },
  ultra: { label: 'Ultra · 高畫質', pixelRatio: 2, shadows: true, targetFPS: 60, drawCallBudget: 1200, triangleBudget: 900000 }
});

export class QualitySettings {
  constructor(renderer, composer, paintStrength={value:1}) {
    Object.assign(this, { renderer, composer }); this.samples = []; this.lastRender = 0; this.lastSample = 0;
    this.staticModals = document.querySelectorAll('#archive-modal, #story-choice-modal');
    this.heldBackdrop = false;
    this.coarse=matchMedia('(pointer: coarse)').matches;
    window.addEventListener('resize', () => { this.lastRender = 0; });
    let stored; try { stored = localStorage.getItem('IdentityLoop_Quality_v1'); } catch {}
    this.apply(QUALITY_PRESETS[stored] ? stored : this.coarse ? 'performance' : 'quality');
    const root = document.createElement('details'); root.id = 'quality-settings';
    root.innerHTML = `<summary>設定</summary><label>畫質 <select aria-label="畫質模式"></select></label>
      <label><input type="checkbox" id="rounds-light">巡房手電筒 · F</label>
      <label>亮度 <input type="range" id="rounds-exposure" min=".8" max="2.3" step=".05" value="1.4"></label>
      <label>油畫與蠟筆 <input type="range" id="paint-strength" min="0" max="1" step=".05" value="1"></label>
      <label><input type="checkbox" id="rounds-scares" checked>突發驚嚇與閃燈</label>
      <label><input type="checkbox" id="haptic-enabled">震動回饋</label>
      <label>音量 <span id="audio-volume-value">85%</span><input type="range" id="audio-volume" min="0" max="1" step="0.05" value="0.85"></label>
      <label><input type="checkbox" id="audio-mute">全部靜音</label>
      <label>視角靈敏度 <span id="look-sensitivity-value">1.0x</span><input type="range" id="look-sensitivity" min="0.5" max="2.0" step="0.1" value="1.0"></label>
      <p class="comfort-group" id="comfort-anchor">舒適與防暈</p>
      <label><input type="checkbox" id="reduce-headbob" checked>減少行走晃動（防暈）</label>
      ${comfortRowsHtml({ skip: ['headBob'] })}
      <p class="comfort-note">容易頭暈時：把視野調寬、保留準星與邊緣收暗，並關閉鏡頭震動。</p>
      <button type="button" id="comfort-reset">恢復舒適預設</button><p>建議戴耳機。關閉突發驚嚇仍可核對值班守則。</p>
      <a href="./saves.html">匯出或匯入存檔</a>
      <p id="save-checkpoint-note">值班進度在章節切換時保存。316 交班的領匙、簽到、登入卡、HIS 送出與解鎖另會保存；其他未完成章節的互動可能需重做。對話從尚未完成的事件重新開始。</p>`;
    const select = root.querySelector('select');
    // Comfort rows sit under their heading. The head-bob row above keeps its old id.
    this.comfortControls = bindComfortControls(root, { comfort, skip: ['headBob'] });
    root.querySelector('#comfort-reset').onclick = () => comfort.reset();
    comfort.subscribe(key => { if (key === 'frameCap') this.lastRender = 0; });
    // A closed drawer must not keep the keyboard: arrows and WASD go back to walking.
    root.addEventListener('toggle', () => {
      if (!root.open && root.contains?.(document.activeElement)) document.activeElement.blur?.();
    });
    // The view cannot be turned while the drawer is open. A press anywhere
    // outside it, or Esc, puts it away, so the same click can take the view back.
    document.addEventListener?.('pointerdown', event => {
      if (root.open && !root.contains?.(event.target)) root.open = false;
    }, true);
    document.addEventListener?.('keydown', event => {
      if (event.key === 'Escape' && root.open) root.open = false;
    });
    const paint=root.querySelector('#paint-strength');
    try{paint.value=localStorage.getItem(paint.id)??'1';}catch{}
    paintStrength.value=Number(paint.value);
    paint.oninput=()=>{
      paintStrength.value=Number(paint.value);
      try{localStorage.setItem(paint.id,paint.value);}catch{}
    };
    const brightness=root.querySelector('#rounds-exposure'),scares=root.querySelector('#rounds-scares');
    try{
      brightness.value=localStorage.getItem('rounds-exposure')||'1.4';
      if(localStorage.getItem('rounds-scares')!==null)scares.checked=localStorage.getItem('rounds-scares')==='true';
    }catch{}
    renderer.toneMappingExposure=Number(brightness.value);
    brightness.oninput=()=>{renderer.toneMappingExposure=Number(brightness.value);try{localStorage.setItem(brightness.id,brightness.value)}catch{}};
    scares.onchange=()=>{try{localStorage.setItem(scares.id,String(scares.checked))}catch{}};
    for (const [key,preset] of Object.entries(QUALITY_PRESETS)) { const option = new Option(preset.label,key); select.add(option); }
    select.value = this.mode; select.onchange = () => this.apply(select.value);
    const haptic=root.querySelector('#haptic-enabled');
    haptic.disabled=typeof navigator.vibrate!=='function';
    try{haptic.checked=!haptic.disabled&&localStorage.getItem(haptic.id)==='1';}catch{}
    haptic.onchange=()=>{
      try{localStorage.setItem(haptic.id,haptic.checked?'1':'0');}catch{}
      if(!haptic.checked)navigator.vibrate?.(0);
    };
    const build = document.querySelector('meta[name="identity-loop-build"]')?.content;
    if (build) installReleaseCheck(root, build);
    document.body.append(root);
  }
  fit(width,height){
    const limit=this.mode==='ultra'?4200000:this.mode==='quality'?2100000:1200000;
    const ratio=Math.min(devicePixelRatio||1,this.preset.pixelRatio,Math.sqrt(limit/(width*height)),this.mobileScale ?? Infinity);
    if(ratio!==this.renderer.getPixelRatio()){
      this.renderer.setPixelRatio(ratio);
      this.composer.setPixelRatio(ratio);
    }
  }
  apply(mode) {
    this.mode = QUALITY_PRESETS[mode] ? mode : 'performance'; this.preset = QUALITY_PRESETS[this.mode];
    this.mobileScale=this.coarse && this.mode==='performance' ? 0.94 : Infinity;
    this.slowFrames=this.fastFrames=0;
    this.fit(window.innerWidth,window.innerHeight);
    this.lastRender = 0;
    this.renderer.shadowMap.enabled = this.preset.shadows; this.renderer.shadowMap.needsUpdate = true;
    try { localStorage.setItem('IdentityLoop_Quality_v1', this.mode); } catch {}
  }
  // Lower the 3D buffer only after sustained pressure. Text and controls are DOM
  // overlays, and stay at device resolution even when the scene is downscaled.
  tuneMobileFrame(ms){
    if(!this.coarse||this.mode!=='performance')return;
    this.slowFrames=ms>49?this.slowFrames+1:0;
    this.fastFrames=ms<39?this.fastFrames+1:0;
    const next=this.slowFrames>=10 ? 0.78 : this.fastFrames>=120 ? 1 : this.mobileScale;
    if(next===this.mobileScale)return;
    this.mobileScale=next;
    this.slowFrames=this.fastFrames=0;
    this.fit(window.innerWidth,window.innerHeight);
  }
  // 30 FPS is a motion-sickness trigger on a desktop screen. Only a phone on the
  // Performance preset is held to it, unless the player picks a limit.
  frameCap() {
    return resolveFrameCap(comfort.get('frameCap'), { coarse: this.coarse, presetFPS: this.preset?.targetFPS ?? 60 });
  }
  render(now) {
    const cap = this.frameCap();
    if (document.hidden || (cap && now - this.lastRender < 1000 / cap - 1)) return false;
    // Retain the existing blurred backdrop while players read or choose. The game loop keeps updating.
    if (this.lastRender) {
      for (const modal of this.staticModals) {
        if (modal.classList.contains('active')) { this.heldBackdrop = true; return false; }
      }
      // The testimony window covers the scene on every machine; phones also rest behind a conversation.
      // So do the sign-out slip, which lies on the whole screen, and the sheets one works on with both hands.
      if(document.querySelector('dialog.confront[open],#identity-loop-panel.m9-open,#name-call,#piano-keys,#bed-cards,#hand-panel')||this.coarse&&document.querySelector('dialog.ward-card[open],#journal-modal.active')){
        this.heldBackdrop=true;return false;
      }
      if (!this.heldBackdrop) {
        this.samples.push(now-this.lastRender);
        this.tuneMobileFrame(now-this.lastRender);
      }
    }
    if (this.floorReady && !this.floorReady()) { this.heldBackdrop = true; return false; }
    this.heldBackdrop = false;
    if (this.samples.length > 120) this.samples.shift();
    this.lastRender = now;
    this.renderer.info.autoReset = false; this.renderer.info.reset();
    this.composer.render(); return true;
  }
  snapshot() {
    const sorted = [...this.samples].sort((a,b)=>a-b), info = this.renderer.info.render;
    return { mode: this.mode, pixelRatio: this.renderer.getPixelRatio(), targetFPS: this.preset.targetFPS, frameCap: this.frameCap(),
      sampledFrames: sorted.length, p95FrameMs: sorted[Math.floor(sorted.length * .95)] || null,
      drawCalls: info.calls, triangles: info.triangles, budgets: { drawCalls: this.preset.drawCallBudget, triangles: this.preset.triangleBudget },
      withinSceneBudget: info.calls <= this.preset.drawCallBudget && info.triangles <= this.preset.triangleBudget };
  }
}

// Keep the current shift running until the player elects to load the new build.
function installReleaseCheck(root, build) {
  const version = document.createElement('p');
  version.id = 'shift-version';
  version.textContent = '二次曝光 · ' + build.slice(0, 7);
  root.querySelector('summary').after(version);
  const update = document.createElement('a');
  update.hidden = true;
  version.after(update);
  let lastCheck = 0;
  async function check() {
    if (document.hidden || !update.hidden || Date.now() - lastCheck < 60000) return;
    lastCheck = Date.now();
    try {
      const response = await fetch('./build-info.json', {cache:'no-store'});
      if (!response.ok) return;
      const {commit} = await response.json();
      if (commit === build || !/^[a-f0-9]{40}$/.test(commit)) return;
      const url = new URL(location.href);
      url.searchParams.set('v', commit.slice(0, 7));
      update.href = url.href;
      update.textContent = '載入新版，從上次存檔繼續';
      update.hidden = false;
      root.querySelector('summary').textContent = '設定 · 有新版';
    } catch { /* The downloaded shift also works while disconnected. */ }
  }
  root.addEventListener('toggle', () => { if (root.open) void check(); });
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', event => { if (event.persisted) void check(); });
}
