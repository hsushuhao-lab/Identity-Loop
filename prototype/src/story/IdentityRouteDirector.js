import {anticipateFloor} from '../world/ZoneModules.js';
import * as THREE from 'three';
import {nameCard} from './NameTrail.js';
import {doubleShift,returnTicket,chalkScenes} from './ShiftStory.js';
import { playIdentityM6Memory } from './IdentityM6Memories.js';
import { ROUTE_STEPS } from './IdentityRoutes.js';
import { getIdentityRouteScene } from './IdentityRouteScenes.js';
import { applyEmergencyReply, askAtEmergency } from './EmergencyConversations.js';
import { offerPromise, preparePromises, bridgeReply, offerSwitchboard } from './NightPromises.js';
import {legendLead,galleryReminder} from './HospitalRules.js';
import {leadForRoom} from './NightFinds.js';
import {familyLead,familyDirection} from './FamilyRound.js';
import {wardOutcome,wardLead} from './WardTape.js';
import {interviewLead,testimony} from './NightInterviews.js';
import { callLead, callState, callWitness, guardRecording } from './LastCall.js';
import { nightSignal } from '../art/NightSignals.js';
import { nightGuardOnDuty } from './NightGuardPresence.js';
import { sharedAlbum, photoSequence } from './SharedMedia.js';
import { WORLD_SPAWNS } from '../world/shared/WorldRoutes.js';
import { soundManager } from '../audio/SoundManager.js';
import { persistentMemory } from '../core/PersistentMemory.js';
import { M1_FLAGS, M1_TASKS, captureM1Checkpoint, restoreM1Checkpoint, firstPendingM1Beat } from '../core/M1HandoffCheckpoint.js';
import { leaveSignOut } from '../ui/IdentityLoopPanel.js';
import { prepareSignOut } from './CaseNotes.js';
import { restoreEarnedArchiveAccess } from '../core/ArchiveAccessRecovery.js';
import { captureStepState, restoreStepState, replayCompletedSteps } from '../core/RouteProgressState.js';
import { PlayCountdown } from '../core/PlayCountdown.js';
import { archiveReviewFiled } from '../core/ArchiveReviewState.js';

const PHOTO_FILES = {
  history_group_1998: 'history-group.png',
  guard_reflection_1998: 'history-reflection.png'
};

const NAVIGATION_TYPES = new Set([
  'access_door',
  'duty_door',
  'ward_gate',
  'acute_gate',
  'elevator',
  'travel_selector',
  'exit_door',
  'closed_door',
  'floor6_safe_return',
  'hidden_service_door_1f',
  'b2_exit_door',
  'office_316_door',
  'spare_key_316'
]);

// During Identity Loop, exploration should remain open. Only world interactions
// that can advance/overwrite a main story state are blocked when they are not
// the current route target. Posters, photos, documents and ordinary props stay usable.
const IDENTITY_STORY_CRITICAL_TYPES = new Set([
  'identity_nurse_station_4f',
  'identity_clinical_cart',
  'identity_second_5f_nurse_station',
  'key',
  'duty_log',
  'workstation',
  'legacy_terminal_316',
  'office_phone_316',
  'story_phone',
  'second_chest_patient',
  'second_chest_transfer',
  'security_monitor_anomaly',
  'bridge_loop_event',
  'floor6_stethoscope_search',
  'floor6_stethoscope_inspect',
  'guard_post_inspection',
  'b2_archive_terminal',
  'er_ghost_registration',
  'guard_sign_2117',
  'guard_book_2117',
  'p1_action',
  'identity_route_context_event',
  'credential_drawer_316',
  'locker_316',
  'bed33_409_sealed',
  'bed33_assignment',
  'identity_cctv_phone',
  'identity_er_doctor_charting'
]);

/**
 * V2 uses the original DutyNight world as the interaction surface.
 * The route director must never create a visible generic "quest card" in front
 * of the player. Existing beds, doors, phones, terminals and CCTV stations are
 * preferred. When no suitable source-world object exists, an invisible hitbox
 * is mounted at the contextual prop/bed location.
 */
export class IdentityRouteDirector {
  constructor({ manager, panel, worldRouter, controller, gameState, uiManager, prepareZone, onEnding = () => {}, onRouteStep = () => {}, onBeatCompleted = () => {} }) {
    Object.assign(this, { manager, panel, worldRouter, controller, gameState, uiManager, prepareZone, onEnding, onRouteStep, onBeatCompleted });
    this.step = null;
    this.beats = [];
    this.beatIndex = 0;
    this.anchor = null;
    this.boundTarget = null;
    this.busy = false;
    this.revision = 0;
    this.autoTimer = null;
    this.awaitingZone = null;
    this.m1GateState = null;
    this.archivePressureDeadline = 0;
    this.archivePressureLastCue = 0;
    this.archivePressureLight = null;
    this.m1CheckpointReady = false;
    this.shownMainlinePulses = new Set();
    this.gameState.addListener?.((event, data) => {
      if (!this.m1CheckpointReady || this.step !== 'M1' || this.manager.currentRouteStep !== 'M1') return;
      if ((event === 'task_completed' && M1_TASKS.includes(data)) ||
          (event === 'flag_changed' && M1_FLAGS.includes(data?.flag))) {
        this.manager.saveM1HandoffCheckpoint(captureM1Checkpoint(this.gameState, this.manager.runSave));
      }
    });
  }

  get currentRouteStep() { return this.step; }
  get currentScene() { return this.step ? { step: this.step, ...ROUTE_STEPS[this.step], beats: this.beats } : null; }
  get currentBeat() { return this.beats[this.beatIndex] ? { ...this.beats[this.beatIndex], index: this.beatIndex } : null; }

  startZhangArchivePressure(){
    if(this.manager.currentIdentity!=='ZHANG')return;
    let startedAt=Number(this.gameState.getFlag('ZHANG_ARCHIVE_PRESSURE_STARTED_AT'))||0;
    if(!startedAt){
      startedAt=Date.now();
      this.gameState.setFlag('ZHANG_ARCHIVE_PRESSURE_STARTED_AT',startedAt);
    }
    // Twelve minutes of playable time, not of wall clock. Time already spent is
    // kept with the shift, so a reload neither refunds nor skips any of it.
    if(!this.archivePressureClock)this.archivePressureClock=new PlayCountdown(12*60*1000,this.manager.runSave.archivePressureElapsed);
    this.archivePressureSavedAt=this.archivePressureClock.elapsed;
    this.archivePressureDeadline=startedAt+this.archivePressureClock.remaining;
    this.gameState.setFlag('ZHANG_ARCHIVE_PRESSURE_ACTIVE',true);
    document.body.classList.add('zhang-archive-pressure-active');
    if(!this.archivePressureLight){
      this.archivePressureLight=new THREE.PointLight(0x9b1515,.72,34,1.6);
      this.archivePressureLight.name='ZhangArchiveEmergencyRed';
      this.worldRouter.scene.add(this.archivePressureLight);
    }

    if(!document.getElementById('zhang-archive-pressure-style')){
      const style=document.createElement('style');
      style.id='zhang-archive-pressure-style';
      style.textContent=[
        '.zhang-archive-pressure-active::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:8700;box-shadow:inset 0 0 180px rgba(115,0,0,.42);background:rgba(80,0,0,.035);animation:zhangPressurePulse 1.6s ease-in-out infinite alternate}',
        '@keyframes zhangPressurePulse{from{opacity:.42}to{opacity:.82}}',
        '#zhang-archive-pressure{position:fixed;top:86px;left:50%;transform:translateX(-50%);z-index:8800;padding:8px 14px;border:1px solid rgba(255,90,90,.45);background:rgba(28,5,5,.88);color:#ffb0a8;font:600 12px/1.35 monospace;letter-spacing:.055em;pointer-events:none;box-shadow:0 0 28px rgba(120,0,0,.28)}'
      ].join('');
      document.head.appendChild(style);
    }
    let overlay=document.getElementById('zhang-archive-pressure');
    if(!overlay){
      overlay=document.createElement('div');
      overlay.id='zhang-archive-pressure';
      document.body.appendChild(overlay);
    }
    this.updateZhangArchivePressure(true);
    if(!this.gameState.getFlag('ZHANG_ARCHIVE_PRESSURE_ANNOUNCED')){
      this.gameState.setFlag('ZHANG_ARCHIVE_PRESSURE_ANNOUNCED',true);
      void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playComputerBeep();});
      this.uiManager.showSubtitle(
        '院內廣播',
        '「04:09 系統資料總核銷即將封存。剩餘 '+Math.max(1,Math.ceil(this.archivePressureClock.remaining/60000))+' 分鐘。」\n走廊燈光切成暗紅色；門框輕輕震動，遠處傳來推車輪與沉重皮鞋聲。',
        6200
      );
    }
  }

  updateZhangArchivePressure(force=false){
    if(!this.gameState.getFlag('ZHANG_ARCHIVE_PRESSURE_ACTIVE'))return;
    const overlay=document.getElementById('zhang-archive-pressure');
    const playing=this.archivePressurePlayable();
    const remaining=this.archivePressureClock?this.archivePressureClock.tick(performance.now(),!!playing):0;
    if(this.archivePressureClock&&this.archivePressureClock.elapsed-this.archivePressureSavedAt>=5000)this.saveArchivePressure();
    const min=Math.floor(remaining/60000);
    const sec=Math.floor((remaining%60000)/1000);
    if(overlay)overlay.textContent=`04:09 系統總核銷｜剩餘 ${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}｜ARCHIVE PURGE PENDING`;
    if(
      remaining<=0 && this.archivePressureClock &&
      !this.gameState.getFlag('ZHANG_ARCHIVE_PURGE_TRIGGERED') &&
      !this.manager.runSave.runEnded
    ){
      this.gameState.setFlag('ZHANG_ARCHIVE_PURGE_TRIGGERED',true);
      this.stopZhangArchivePressure();
      this.uiManager.showDialogue([
        {speaker:'院內廣播',text:'「04:09。夜間資料總核銷完成。」'},
        {speaker:'內心',text:'所有未封存的姓名欄同時變成空白。我的 Staff ID 也從畫面上消失了。'}
      ],()=>this.onEnding({type:'BAD_END',reason:'ARCHIVE_PURGE_PATIENTIZATION'}));
      return;
    }
    if(this.archivePressureLight){
      this.archivePressureLight.position.copy(this.controller.position);
      this.archivePressureLight.position.y+=2.2;
      this.archivePressureLight.intensity=.58+.16*Math.sin(Date.now()/620);
    }
    const now=Date.now();
    if(force||now-this.archivePressureLastCue>7200){
      this.archivePressureLastCue=now;
      void soundManager.ensureRunning().then(ready=>{
        if(!ready)return;
        soundManager.playFootstep();
        setTimeout(()=>soundManager.playFootstep(),360);
        setTimeout(()=>soundManager.playCartWheelRattle(),620);
        if(Math.floor(now/7200)%2===0)setTimeout(()=>soundManager.playDoorLockClack(),900);
      });
    }
  }

  // Keeps the time already spent with the shift. Runs every five played seconds
  // and when the page is hidden or closed, so a reload continues from that second.
  saveArchivePressure(){
    if(!this.archivePressureClock||this.manager.runSave.runEnded)return false;
    const elapsed=Math.round(this.archivePressureClock.elapsed);
    this.archivePressureSavedAt=this.archivePressureClock.elapsed;
    if(this.manager.runSave.archivePressureElapsed===elapsed)return false;
    this.manager.runSave.archivePressureElapsed=elapsed;
    this.manager.save();
    return true;
  }

  // The deadline only runs while the player can actually walk and act: not in
  // a conversation, a cutscene, an open card or settings sheet, or a hidden tab.
  archivePressurePlayable(){
    if(!this.controller.enabled||this.busy||this.uiManager.dialogueSequence)return false;
    if(typeof document==='undefined')return true;
    if(document.hidden)return false;
    if(this.controller.mouseLookBlocked?.())return false;
    return !document.querySelector?.('dialog[open],.modal-overlay.active');
  }

  stopZhangArchivePressure(){
    this.gameState.setFlag('ZHANG_ARCHIVE_PRESSURE_ACTIVE',false);
    document.body.classList.remove('zhang-archive-pressure-active');
    document.getElementById('zhang-archive-pressure')?.remove();
    if(this.archivePressureLight){
      this.archivePressureLight.removeFromParent();
      this.archivePressureLight.dispose?.();
      this.archivePressureLight=null;
    }
    this.archivePressureDeadline=0;
    if(this.archivePressureClock&&!this.manager.runSave.runEnded){
      this.manager.runSave.archivePressureElapsed=Math.round(this.archivePressureClock.elapsed);
    }
    this.archivePressureClock=null;
  }

  async start() { return this.resume(); }

  async resume() {
    if (this.busy) return false;
    const finalState = this.manager.runSave.runEnded || this.manager.runSave.currentMilestone === 'M10';
    if (!finalState && !this.manager.currentRouteStep) return false;
    this.busy = true;
    this.controller.enabled = false;
    try {
      if (finalState) {
        await this.restoreEnding();
        return true;
      }
      const firstBeat = getIdentityRouteScene(this.manager.currentRouteStep, this.manager.currentIdentity,this.manager.runSave.runSeed)[0];
      await this.prepareZone(firstBeat.zoneId || ROUTE_STEPS[this.manager.currentRouteStep].zoneId);
      await this.loadCurrentStep({ forceLoad: true });
      return true;
    } finally {
      this.busy = false;
      this.controller.enabled = !finalState;
    }
  }

  async restoreEnding() {
    const route = ROUTE_STEPS.M9;
    await this.prepareZone(route.zoneId);
    this.removeInteractionTarget();
    this.worldRouter.loadZone(route.zoneId, route.spawn);
    this.step = this.manager.currentRouteStep;
    this.beats = [];
    this.revision += 1;
    document.exitPointerLock?.();
    await this.onRouteStep('M9');
    this.panel.render();
    this.panel.root?.classList.add('visible');
    if (this.manager.runSave.runEnded) {
      const result=this.manager.committedM9Result;
      const type=result.type;
      this.panel.showEnding(result);
      this.gameState.setFlag('GAME_COMPLETE', type === 'GOOD_END');
      if (type === 'WRONG_MEMORY_BAD_END') await this.onEnding(result);
    } else {
      this.panel.root?.classList.add('ending-open');
      this.panel.root?.querySelector('[data-identity-choices]')?.replaceChildren();
      const body = this.panel.root?.querySelector('[data-identity-detail]');
      if (body) body.textContent = '四段夜班記憶都已找回。四份最後交班已完成，這一輪在此收束。';
      this.gameState.setFlag('GAME_COMPLETE', true);
    }
    this.uiManager.renderTaskBoard('夜班結束', []);
  }

  async loadCurrentStep({ forceLoad = true } = {}) {
    this.m1CheckpointReady = false;
    this.removeInteractionTarget();
    this.step = this.manager.currentRouteStep;
    const route = ROUTE_STEPS[this.step];
    this.beats = getIdentityRouteScene(this.step, this.manager.currentIdentity,this.manager.runSave.runSeed);
    applyEmergencyReply(this.step,this.beats,this.manager.runSave.evidence);
    preparePromises(this.step,this.beats,this.manager.runSave.evidence);
    this.beatIndex = 0;
    this.revision += 1;
    this.awaitingZone = null;
    this.m1EntryTriggered = false;
    // First load of this page: GameState is empty. Put back what the earlier
    // chapters of this shift left behind before any chapter-specific repair.
    if (!this.progressRestored) {
      this.progressRestored = true;
      if (!restoreStepState(this.gameState, this.manager.stepState)) {
        replayCompletedSteps(this.gameState, this.manager.runSave, this.manager.route,
          step => getIdentityRouteScene(step, this.manager.currentIdentity, this.manager.runSave.runSeed));
      }
    }
    if (this.step === 'M1' && restoreM1Checkpoint(this.gameState, this.manager.runSave.m1HandoffCheckpoint, this.manager.runSave)) {
      this.beatIndex = firstPendingM1Beat(this.gameState, this.manager.runSave, this.beats.length);
      this.m1EntryTriggered = this.beatIndex > 0;
    }
    if(this.step==='M3'&&this.manager.runSave.evidence['route:M3:1']){
      this.gameState.setFlag('ER0033_SLIP_COLLECTED',true);
      this.beatIndex=2;
    }
    if (this.manager.currentIdentity === 'CHEN' && this.manager.runSave.evidence['route:M4:7']) {
      this.gameState.setFlag('CHEN_WHEELCHAIR_PUSHED', true);
      this.gameState.setFlag('CHEN_WHEELCHAIR_BLOCKING', false);
      this.gameState.setFlag('CHEN_WHEELCHAIR_MOTOR_MEMORY', true);
      if (this.step === 'M4') this.beatIndex = 8;
    }

    if (route.time === '16:50') {
      this.gameState.gameTime = route.time;
      this.gameState.storyTimeIndex = -1;
      this.gameState.notify('time_changed', route.time);
    } else if (route.time) {
      this.gameState.setGameTime(route.time);
    }

    if(this.manager.runSave.completedStoryModules.includes('M1')){
      this.ensureIdentityDutyAccess();
    }else if(this.manager.currentIdentity==='ZHANG'&&(this.step==='M2'||this.step==='M1')){
      // Reporting precedes both chapters on this route. Older saves kept the
      // chapter but lost GameState, including the key needed to reach 408C.
      this.ensureWardLoan();
    }

    restoreEarnedArchiveAccess(this.gameState, this.manager.runSave);

    if(this.manager.currentIdentity==='LI'){
      this.gameState.setFlag('LI_2117_PATROL_ACTIVE',this.step==='LI_2117_PATROL');
    }

    // GameState is rebuilt on refresh. Restore this physical item only when
    // this run actually recorded its M4 inspection; never infer it from the seed.
    if(this.step==='CHEN_M8_DISPATCH' && this.manager.currentIdentity==='CHEN' &&
      this.manager.runSave.evidence['route:M4:5']){
      this.gameState.setFlag('CHEN_GREY_BADGE_INSPECTED',true);
      this.gameState.setFlag('CHEN_GREY_BADGE_COLLECTED',true);
    }

    if(this.step==='ZHANG_3F_ARCHIVE'){
      this.startZhangArchivePressure();
    }else if(this.step==='M9'&&this.manager.currentIdentity==='ZHANG'&&!this.manager.runSave.evidence['archive:verdict']&&this.gameState.getFlag('B2_FIRE_RECAP_SEEN')){
      this.startZhangArchivePressure();
    }

    if (this.step === 'M6') {
      // M6 must be reached by a real elevator hijack, never by selecting 6F.
      this.gameState.setFlag('FLOOR6_AVAILABLE', true);
      this.gameState.setFlag('M6_FLOOR6_RESOLVED', false);
    }

    if (this.step === 'M9') prepareSignOut(this.manager);

    // Chapter start is the resume point. Keep what GameState holds here with the shift.
    this.manager.saveStepState?.(captureStepState(this.gameState));

    // The evidence panel is a journal/deduction surface, not the dialogue box.
    if (!['B2', 'M9'].includes(this.step)) {
      this.panel.root?.classList.remove('visible', 'archive-open', 'm9-open');
    }

    await this.onRouteStep(this.step);

    const firstBeat = this.beats[this.beatIndex];
    const targetZone = firstBeat.zoneId || route.zoneId;
    if (forceLoad && this.worldRouter.activeZoneId !== targetZone) {
      await this.prepareZone(targetZone);
      try {
        this.worldRouter.loadZone(targetZone, firstBeat.spawn || route.spawn);
      } catch (error) {
        // The router put the previous floor back. The chapter waits for the
        // player to reach the target floor instead of stranding the shift.
        if (!error?.zoneRolledBack) throw error;
        console.warn('[route] target floor unavailable, waiting for arrival', error);
      }
    }

    if (this.worldRouter.activeZoneId === targetZone) {
      await this.onArriveTargetZone();
    } else {
      this.awaitingZone = targetZone;
      this.renderObjective();
    }
    this.m1CheckpointReady = this.step === 'M1';
    this.maybeShowMainlinePulse(this.step);
  }

  maybeShowMainlinePulse(step = this.step) {
    if (!step || this.shownMainlinePulses?.has(step)) return;
    const isOpening = this.manager?.route?.[0] === step && ['ZHANG_OPEN_4F', 'ZHOU_OPEN_8F', 'CHEN_OPEN_SKYBRIDGE', 'M1'].includes(step);
    const pulses = {
      OPEN: {
        title: '簽退欄只剩一道刮痕',
        body: '名牌空了。簽退得用自己的名字。記得你最先在哪裡上班嗎？'
      },
      M2: {
        title: '四樓護理站',
        body: '「家屬室那位太太又來了。她說杯子在響。」'
      },
      M6: {
        title: '電梯停了',
        body: '樓層燈亮著六。按鈕上沒有這個數字。'
      },
      B2: {
        title: '封存隔離層',
        body: '紙張一頁頁滑出來，每一張都留著同一處空白。'
      },
      M9: {
        title: '最後一次交班',
        body: '遠處傳來早班推車的聲音。這次，鐘會繼續走嗎？'
      }
    };
    const key = isOpening ? 'OPEN' : step;
    const spec = pulses[key];
    if (!spec) return;
    this.shownMainlinePulses.add(step);
    const pulseTimer = setTimeout(() => {
      if (!this.manager?.runSave?.runEnded && this.step === step) {
        this.uiManager?.showMainlinePulse?.(spec.title, spec.body, 4600);
      }
    }, 650);
    pulseTimer.unref?.();
  }

  ensureWardLoan(){
    if(this.gameState.isTaskComplete('KEY_PICKUP'))return;
    if(!this.gameState.isTaskComplete('P1_4F_REPORT'))this.gameState.markTaskComplete('P1_4F_REPORT');
    this.gameState.setFlag('ZHANG_4F_SPARE_KEY_BORROWED',true);
    this.gameState.setFlag('IDENTITY_4F_TEMP_ACCESS_CARD',true);
    this.worldRouter.activeZoneInstance?.setIdentityWardSpareKeyBorrowed?.(true);
  }

  checkWardLoan(id){
    if(this.manager.currentIdentity!=='ZHANG'||this.step!=='M2'||this.busy||
       this.worldRouter.activeZoneId!=='first_campus_4f'||this.gameState.isTaskComplete('KEY_PICKUP')||
       !['IDENTITY_4F_NURSE_STATION','WARD_4F_SPARE_KEY','staff:lin','WARD_CALL_QL32'].includes(id))return false;
    const missing=!this.gameState.getFlag('ZHANG_4F_SPARE_KEY_BORROWED')||
                  !this.gameState.getFlag('IDENTITY_4F_TEMP_ACCESS_CARD');
    // Preserve the nurse's other conversations, the call panel and later paperwork.
    if(!missing&&(id!=='IDENTITY_4F_NURSE_STATION'||this.bindingFor().id!=='408C_BED_PLAQUE'))return false;
    if(missing)this.ensureWardLoan();
    const line=missing?'備用鑰匙和臨時感應卡交給你了。':'病房鑰匙已經在你身上了。';
    const next=this.bindingFor().id==='408C_BED_PLAQUE'?'408 在 409 封條隔壁，對準木門按 E。':'這串鑰匙只開病房。';
    this.uiManager.showSubtitle('晚班護理師',line+next,4600);
    return true;
  }

  ensureIdentityDutyAccess() {
    // Once M1 handoff is complete, V2 must not inherit V1's locker/HIS gates.
    // Keep legacy flags/tasks synchronized so reloads and later 316 visits never
    // strand the player without the duty keys/access card needed for 4F.
    this.gameState.setFlag('FOUND_316_SPARE_KEY', true);
    this.gameState.setFlag('OPENED_316', true);
    this.gameState.setFlag('STAFF_ACCESS_CARD', true);
    this.gameState.setFlag('ZHANG_4F_SPARE_KEY_BORROWED', false);
    this.gameState.setFlag('IDENTITY_4F_TEMP_ACCESS_CARD', false);
    for(const task of ['KEY_PICKUP','DUTY_LOG','E_HANDOFF']){
      if(!this.gameState.isTaskComplete(task)) this.gameState.markTaskComplete(task);
    }
    this.gameState.setFlag('P1_316_COMPLETE', true);
  }

  async onArriveTargetZone() {
    this.awaitingZone = null;
    if (this.step === 'B2') {
      if(this.manager.runSave.evidence['route:B2:1']||this.manager.runSave.evidence['archive:verdict'])this.gameState.setFlag('B2_FIRE_RECAP_SEEN',true);
      if(archiveReviewFiled(this.manager.runSave))this.gameState.setFlag('B2_REVIEW_FILED',true);
      const ward=wardOutcome(this.manager.runSave);
      if(ward){
        this.beats[0].lines.unshift({speaker:ward.speaker,text:'「'+ward.reply+'」'});
        if(ward.backup)this.beats[0].lines.unshift(ward.backup);
        if(this.manager.runSave.wardTape.audio)soundManager.playIntercomBurst();
        else if(this.manager.runSave.wardTape.answered)soundManager.playTrolleyWheelPass();
      }
      const witness=callWitness(this.manager.runSave.evidence);
      if(witness)this.beats[0].lines.unshift(witness);
      const voice=testimony(this.manager.currentIdentity,this.manager.runSave.evidence);
      if(voice)this.beats[0].lines.unshift(voice);
      if (!this.manager.runSave.b2Entered) this.manager.enterB2();
      this.worldRouter.activeZoneInstance?.beginExitClosure?.();
    }
    if (this.step === 'M8') this.gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE', true);
    await this.placeBeat({ forceLoad: false });
    this.renderObjective();
  }

  syncAssessmentPresence(){
    const active=this.step==='LI_ER_2005'||(this.step==='M3'&&this.beatIndex===0);
    this.worldRouter.activeZoneInstance?.setIdentityAssessmentActive?.(active);
  }

  update() {
    if(this.objectiveZone!==this.worldRouter.activeZoneId&&this.step&&!this.busy&&!this.manager.runSave.runEnded){
      this.renderObjective();
    }
    if(this.step&&this.phoneZone!==this.worldRouter.activeZoneId){
      this.phoneZone=this.worldRouter.activeZoneId;
      this.syncPhoneAudio();
    }
    this.signal?.update();
    this.syncAssessmentPresence();
    this.updateZhangArchivePressure();
    if(this.uiManager.journalModal?.classList.contains('active'))return;
    if(
      this.step==='M5' &&
      this.beats[this.beatIndex]?.forcedBridgeReveal &&
      this.gameState.getFlag('BRIDGE_REFLECTION_NOTICE_PENDING') &&
      !this.busy &&
      !this.uiManager.dialogueSequence
    ){
      this.gameState.setFlag('BRIDGE_REFLECTION_NOTICE_PENDING',false);
      this.gameState.setFlag('BRIDGE_REFLECTION_NOTICE_SEEN',true);
      this.inspect();
      return;
    }

    if(
      this.step==='LI_3F_EVIDENCE' &&
      this.worldRouter.activeZoneId==='first_campus_3f' &&
      !this.awaitingZone &&
      !this.uiManager.dialogueSequence &&
      !this.busy &&
      !this.manager.runSave.runEnded &&
      this.gameState.getFlag('ADMIN_OFFICE_ENTERED') &&
      this.gameState.getFlag('ARCHIVE_ROOM_ENTERED')
    ){
      this.inspect();
      return;
    }

    if(this.gameState.getFlag('BRIDGE_OVERRIDE_PENDING')&&!this.manager.runSave.runEnded){
      this.gameState.setFlag('BRIDGE_OVERRIDE_PENDING',false);
      if(!this.gameState.getFlag('BRIDGE_NO_LOOKBACK_RULE_ACTIVE'))return;
      this.gameState.setFlag('BRIDGE_NO_LOOKBACK_RULE_ACTIVE',false);
      this.gameState.setFlag('BRIDGE_MANUAL_LOOKBACK_AFTER_SAFE_CHOICE',false);
      this.gameState.setFlag('BRIDGE_LOOKBACK_FAILURE',true);
      this.controller.enabled=false;
      this.onEnding({type:'BAD_END',reason:'BRIDGE_MANUAL_LOOKBACK_PATIENTIZATION'});
      return;
    }

    if (
      this.awaitingZone &&
      !this.busy &&
      !this.manager.runSave.runEnded &&
      this.worldRouter.activeZoneId === this.awaitingZone
    ) {
      void this.onArriveTargetZone().catch(error => console.error('[IdentityRouteDirector] arrival binding failed', error));
      return;
    }

    const currentBinding=this.bindingFor();
    if(
      currentBinding?.passthrough &&
      this.bindingCompletionReady(currentBinding) &&
      !this.busy &&
      !this.manager.runSave.runEnded
    ){
      void this.completeBeat();
      return;
    }

    if(
      currentBinding?.dutyRoomEntry &&
      !this.busy &&
      !this.manager.runSave.runEnded &&
      this.worldRouter.activeZoneId==='first_campus_4f'
    ){
      const bounds=this.worldRouter.activeZoneInstance?.dutyRoom?.bounds;
      if(bounds){
        const [x1,z1,x2,z2]=bounds,p=this.controller.position;
        if(p.x>=Math.min(x1,x2)&&p.x<=Math.max(x1,x2)&&p.z>=Math.min(z1,z2)&&p.z<=Math.max(z1,z2)){
          this.inspect();
          return;
        }
      }
    }

    if(this.step==='M1'&&!this.awaitingZone){
      const gateState=!this.gameState.getFlag('FOUND_316_SPARE_KEY')
        ? 'GET_KEY'
        : !this.gameState.getFlag('OPENED_316')
          ? 'OPEN_DOOR'
          : 'ENTER_OFFICE';
      if(gateState!==this.m1GateState){
        this.m1GateState=gateState;
        this.renderObjective();
      }
    }

    // M1 handoff is spatial, not a desk checklist. The player begins outside
    // 316, gets the spare key from the real patrol checkpoint, opens the real
    // office door, and completes handoff only after physically crossing inside.
    if (
      this.step === 'M1' &&
      this.beatIndex === 0 &&
      !this.m1EntryTriggered &&
      !this.busy &&
      this.controller.enabled &&
      this.worldRouter.activeZoneId === 'first_campus_3f' &&
      this.gameState.getFlag('OPENED_316')
    ) {
      const p=this.controller.position;
      if(p.x>3.2&&p.x<10.8&&p.z>2.8&&p.z<8.2){
        this.m1EntryTriggered=true;
        this.inspect();
      }
    }
  }

  bindingFor(step = this.step, index = this.beatIndex) {
    if(step===this.step&&this.beats[index]?.erTarget)return this.beats[index].erTarget;
    const identity = this.manager.currentIdentity;
    if (step === 'ZHANG_OPEN_4F') return {
      id:'IDENTITY_4F_NURSE_STATION',
      prompt:'接聽 408C 呼叫｜玻璃下方呼叫燈或 4F 護理站電腦'
    };
    if (step === 'ZHOU_OPEN_8F') return index === 0
      ? { id: 'IDENTITY_HISTORY_GROUP_PHOTO', prompt: '查看院史長廊大型合照' }
      : { auto: true };
    if (step === 'CHEN_OPEN_SKYBRIDGE') return { auto: true };

    if(identity==='ZHANG'&&['ZHANG_2F_PRESENCE_CHECK','ZHANG_4F_WITNESS_RETURN','ZHANG_3F_OBSERVATION_RECORD'].includes(step))return {auto:true};

    if(identity==='CHEN'){
      if(step==='CHEN_1F_TRANSIT_LOG') return index===0
        ? {id:'OLD_GUARD_POST',prompt:'核對警衛台跨院出入簿'}
        : {id:'IDENTITY_GUARD_PHONE',prompt:'接聽警衛台急診來電'};
      if(step==='CHEN_2F_HANDOFF_RECEIPT') return index===0
        ? {id:'ER_NURSE_COMPUTERS',prompt:'到急診檢傷櫃台核對原始存根',receipt:true}
        : {auto:true};
      if(step==='CHEN_4F_DESTINATION_CHECK') return index===0
        ? {id:'BED33_409_SEALED',prompt:'在 409 門外確認目的地'}
        : {id:'IDENTITY_4F_NURSE_STATION',prompt:'向護理站確認接收狀態'};
      if(step==='CHEN_3F_ROUTE_RECONCILE')return {auto:true};
    }

    if (step === 'M1') {
      if(index===0) return { officeEntry:true };
      if(index===1) return { id:'DUTY_LOG', prompt:'打開並簽署 316 值班簿', passthrough:true, completeTask:'DUTY_LOG' };
      if(index===2) return { type:'credential_drawer_316', prompt:'打開活動櫃取得 HIS 登入卡', passthrough:true, completeFlag:'HIS_CREDENTIALS' };
      if(index===3) return { type:'workstation', prompt:'使用 316 HIS 工作站完成電子交班', passthrough:true, completeTask:'E_HANDOFF' };
      if(index===4) return { type:'locker_316', prompt:'檢查值班櫃的電子鎖', passthrough:true, completeFlag:'LOCKER_OPENED' };
      if(index===5) return { id:'KEY_PICKUP', prompt:'從電子櫃內拿取正式值班鑰匙與感應卡', passthrough:true, completeTask:'KEY_PICKUP' };
      if((identity==='ZHANG'||identity==='LI')&&index===6) return { id:'316_PHONE', prompt:'接聽正在響的 316 電話' };
    }

    if(step==='ZHANG_OUTBOUND_8F'){
      return { auto:true };
    }

    if (step === 'M2') {
      const offset=identity==='ZHANG'?0:1;
      if(identity!=='ZHANG'&&index===0) return {
        id:'IDENTITY_4F_NURSE_STATION',
        prompt:'找護理師、護理站電腦或玻璃下方呼叫燈，確認 408C 狀況'
      };
      if(index===offset+3) return {id:'IDENTITY_4F_CLINICAL_CART',prompt:'協助確認工作車上的藥品與器材'};
      if(index===offset) return { id:'408C_BED_PLAQUE', prompt:'到 408C 確認敲牆聲' };
      if(index===offset+1) return { id:'BED33_409_SEALED', prompt:'確認 409 封閉房與敲擊來源' };
      if(index===offset+2) return {
        id:'BED33_ASSIGNMENT',
        prompt:'回護理站核對醫囑單｜409-A 床位分配聯',
        passthrough:true,
        completeFlag:'BED33_RESOLVED'
      };
    }

    if(step==='LI_DUTY_CALL_2000'){
      if(index===0)return {dutyRoomEntry:true,prompt:'回到 4F 值班室休息'};
      return {id:'4F_DUTY_PHONE',prompt:'接聽值班室電話'};
    }
    if(step==='LI_ER_2005'){
      if(index===0)return {id:'2F_JANE_DOE_ASSESSMENT',prompt:'評估新病人'};
      return {id:'ER_DOCTOR_CHARTING',prompt:'到急診醫師電腦書寫紀錄'};
    }
    if(step==='LI_RETURN_DUTY_2117')return {auto:true};
    if(step==='LI_2117_PATROL'||step==='ZHOU_2117_RETURN')return {id:'GUARD_SIGN_2117',prompt:'核對 21:17 查哨紀錄｜聯絡板或查哨點'};
    if(step==='LI_RETURN_DUTY_0033')return {auto:true};
    if(step==='LI_ER_0033') return { id:'ER_DOCTOR_CHARTING', prompt:'查看 00:33 有紀錄但沒有人的掛號' };
    if(step==='LI_316_ARCHIVE')return {auto:true};
    if(step==='LI_OUTBOUND_8F')return {auto:true};
    if(step==='LI_3F_EVIDENCE')return {evidenceSweep:true};

    if (step === 'M3') {
      if (index === 0) return { id: '2F_JANE_DOE_ASSESSMENT', prompt: '評估急診身分待確認男性' };
      return {auto:true};
    }

    if (step === 'M4') {
      if (index === 0) return {
        id: 'IDENTITY_SECOND_5F_NURSE_STATION',
        prompt: (identity==='ZHOU'||identity==='CHEN')
          ? '刷開第二道門或用護理站電腦，借會診鑰匙'
          : '刷開第二道門或用五樓護理站電腦報到'
      };
      if (index === 1) return { id: 'SECOND_CHEST_PATIENT', prompt: '評估 504B 胸痛病人' };
      if (index === 2) return { id:'SECOND_CHEST_PATIENT', prompt:'在 504B 床邊接過醫囑單', transfer:true };
      if (index === 3) return {
        auto:true,
        prompt: (identity==='ZHOU'||identity==='CHEN')
          ? '在床邊交班並歸還會診備用鑰匙'
          : '在床邊回報 504B 處置'
      };
      if(identity==='CHEN'){
        if(index===4) return { id:'CHEN_5042_LOCKBOX', prompt:'進入 5F 值班室，查看桌下私人金屬保險箱' };
        if(index===5) return { id:'CHEN_GREY_BADGE', prompt:'拿取保險箱內的識別證' };
        if(index===6) return { id:'CHEN_5F_DUTY_PHONE', prompt:'接聽正在響的 5F 值班室電話' };
        if(index===7) return { id:'CHEN_WHEELCHAIR', prompt:'推開擋住通往電梯路線的舊輪椅' };
        if(index===8) return { auto:true };
      }
      if(identity==='ZHOU'&&index===5) return { auto:true };
      if(index===4) return { auto:true };
    }

    if (step === 'ZHANG_SECOND_CAMPUS_SECURITY') {
      if(index===0) return {
        id:'SECOND_GUARD_PHOTO_ALBUM',
        prompt:'先翻閱警衛台舊相簿',
        passthrough:true,
        completeFlag:'ZHANG_GUARD_ALBUM_REVIEWED'
      };
      return { id:'IDENTITY_SECOND_GUARD_COFFEE', prompt:'到警衛台喝咖啡並詢問監控異常' };
    }

    if (step === 'M5') {
      if(identity==='ZHOU'){
        if(index===0)return {id:'MEMORY_M5_GUARD_REST_LOG',prompt:'翻看警衛休息室的值勤照片'};
        if(index===1)return {id:'SECOND_2F_CCTV_DESK',prompt:'到隔壁監控室查看即時回放'};
        if(index===2)return {proximityBridge:true,prompt:'沿天橋返回第一院區'};
      }
      if(identity==='LI'){
        if(index===0)return {id:'LI_GUARD_LOUNGE_CCTV_CLUE',prompt:'查看警衛休息室桌上的監視錄影帶'};
        if(index===1)return {id:'SECOND_2F_CCTV_DESK',prompt:'到隔壁監控室查看錄影帶與即時回放'};
        if(index===2)return {proximityBridge:true,prompt:'穿越天橋；到中段時保持視線向前'};
      }
      if(index===0) return { id:'SECOND_2F_CCTV_DESK', prompt:'使用桌上監控電腦查看即時異常' };
      if(identity==='ZHANG'){
        if(index===1) return { id:'IDENTITY_SECOND_2F_CCTV_PHONE', prompt:'接聽正在響的監控室電話' };
        if(index===2) return { proximityBridge:true, prompt:'穿越天橋返回第一院區；保持視線向前' };
      }
      if(identity==='CHEN'&&index===1) return { proximityBridge:true, prompt:'穿越天橋返回第一院區；身後的輪椅聲越來越近' };
      if(index===1) return { id:'BRIDGE_LOOP_EVENT', prompt:'走到天橋中段，確認異常回聲與白袍人影' };
    }

    if (step === 'ZHANG_6F_FORESHADOW') return { id: 'IDENTITY_6F_DISPLAY', prompt: '查看電梯樓層顯示' };

    if (step === 'ZHOU_1F_PHOTO') {
      if(index===0)return {id:'OLD_GUARD_POST',prompt:'找一樓警衛聊聊'};
      return { id: 'IDENTITY_GUARD_REFLECTION_PHOTO', prompt: '查看警衛指的牆面舊照片' };
    }

    if (step === 'ZHOU_SECURITY_TALK') {
      if(index===0) return {auto:true};
      return { id: 'IDENTITY_GUARD_PHONE', prompt: '接聽正在響的警衛台電話' };
    }
    if(step==='ZHOU_1F_WARNING_CALL'||step==='ZHOU_2F_WARNING_READBACK')return {auto:true};

    if (step === 'M6') {
      if(identity==='ZHANG'){
        if(index===0) return { auto:true };
        return {
          id:'FLOOR6_SAFE_RETURN',
          prompt:'回到電梯前，離開 6F 前往一樓警衛台',
          passthrough:true,
          completeFlag:'SECURITY_RECORD_OBJECTIVE'
        };
      }
      if (index === 0) return { auto: true };
      if (index === 1) return { id: 'FLOOR6_STETHOSCOPE_SEARCH', prompt: '靠近焦黑器材與記憶錨點' };
    }

    if (step === 'M7') {
      if(this.beats?.[index]?.puzzle&&this.manager.runSave?.evidence?.['route:M7:'+(index-1)])return {auto:true};
      if(identity==='ZHANG'){
        if(index===0) return { id:'IDENTITY_GUARD_REFLECTION_PHOTO', prompt:'查看警衛台後方牆上的舊照片' };
        if(index===1) return { id:'OLD_GUARD_POST', prompt:'檢查警衛台並取得 B-Panel 十字鑰匙' };
        return { id:'1F_HIDDEN_SERVICE_DOOR', prompt:index===2?'查看警衛台後的 B-Panel 舊門框':'操作 B-Panel 備援控制' };
      }
      if (index === 0) return { id: 'OLD_GUARD_POST', prompt: '檢查一樓舊警衛台與十字鑰匙' };
      return { id: '1F_HIDDEN_SERVICE_DOOR', prompt: index === 1 ? '查看警衛台後的 B-Panel 舊門框' : '操作 B-Panel 備援控制' };
    }

    if (step === 'B2') {
      if (index === 0) return { auto: true };
      if(index===2)return {id:'B2_FINAL_TERMINAL',prompt:'到覆核室比對兩份原件',passthrough:true,completeFlag:'B2_REVIEW_FILED'};
      if (index === 1) return {
        id:'B2_ARCHIVE_TERMINAL',
        prompt:'使用 B2 封存終端讀取火災紀錄',
        passthrough:true,
        completeFlag:'B2_FIRE_RECAP_SEEN'
      };
    }

    if(step==='ZHANG_3F_ARCHIVE'){
      if(index===0) return {
        id:'ARCHIVE_HISTORY_PHOTO_WALL',
        prompt:'查看文史館院史影像牆',
        passthrough:true,
        completeFlag:'ARCHIVE_HISTORY_WALL_REVIEWED'
      };
      return {
        id:'ARCHIVE_PERSONNEL_1998',
        prompt:'翻閱 1998 夜班核心人員名錄',
        passthrough:true,
        completeFlag:'HISTORY_PERSONNEL_PROFILES_REVIEWED'
      };
    }

    if(step==='CHEN_M8_DISPATCH'){
      if(index===0) return { id:'CHEN_DISPATCH_BOARD', prompt:'核對 1998 跨院救護調度白板' };
      if(index===1) return { id:'CHEN_DISPATCH_LOCKER_READER', prompt:'用灰滾邊證件刷開調度鎖櫃' };
      if(index===2) return { id:'CHEN_DRIVER_LOG', prompt:'翻閱車次 094 救護車司機交接簽名冊' };
      return { id:'CHEN_DISPATCH_SERVICE_LIFT', prompt:'搭乘後勤工務電梯返回 3F 316' };
    }

    if (step === 'M8') return { auto: true };
    if (step === 'M9') return { type: 'legacy_terminal_316', prompt: '使用 316 舊終端選擇姓名，完成最後交班' };

    return { contextual: true, fromSpawn: true, distance: 1.45, prompt: this.beats[index]?.review || this.beats[index]?.label || '查看' };
  }

  findExistingTarget(binding) {
    if (!binding?.id && !binding?.type) return null;
    const list = this.worldRouter.activeZoneInstance?.interactables || this.controller.interactables || [];
    const candidates = list.filter(object => {
      const data = object?.userData || object;
      return (!binding.id || data.id === binding.id) && (!binding.type || data.type === binding.type);
    });
    if (!candidates.length) return null;
    const p = this.controller.position;
    candidates.sort((a, b) => {
      const pa = a.getWorldPosition ? a.getWorldPosition(new THREE.Vector3()) : a.position || new THREE.Vector3();
      const pb = b.getWorldPosition ? b.getWorldPosition(new THREE.Vector3()) : b.position || new THREE.Vector3();
      return pa.distanceToSquared(p) - pb.distanceToSquared(p);
    });
    return candidates[0];
  }

  targetPosition(beat, binding) {
    if (binding.point) return new THREE.Vector3(...binding.point);

    const zone = this.worldRouter.activeZoneInstance;
    if (beat.bed) {
      const bed = zone?.bedAreas?.find(item => item.id === beat.bed);
      if (bed?.position) return new THREE.Vector3(bed.position[0], 1.15, bed.position[2]);
    }
    if (beat.room) {
      const room = zone?.roomAreas?.find(item => item.id === beat.room);
      if (room?.point) return new THREE.Vector3(room.point[0], 1.15, room.point[2]);
    }

    const spawnId = binding.useSpawn ? beat.spawn : (beat.spawn || ROUTE_STEPS[this.step].spawn);
    const spawn = WORLD_SPAWNS[spawnId];
    if (spawn?.pos) {
      const position = new THREE.Vector3(...spawn.pos);
      if (binding.fromSpawn) {
        const yaw = spawn.yaw || 0;
        const distance = binding.distance || 1.5;
        position.x += -Math.sin(yaw) * distance;
        position.z += -Math.cos(yaw) * distance;
        position.y = 1.45;
      }
      return position;
    }

    const forward = new THREE.Vector3();
    this.worldRouter.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    return this.controller.position.clone().addScaledVector(forward, binding.distance || 1.5);
  }

  // A desk phone stays on its floor even if the player takes an elevator
  // before answering. The pending beat and interaction stay intact.
  syncPhoneAudio() {
    if(!this.gameState.getFlag('PHONE_RING_ACTIVE'))return;
    const zone=this.beats[this.beatIndex]?.zoneId||ROUTE_STEPS[this.step]?.zoneId;
    if(zone===this.worldRouter.activeZoneId&&!this.manager.runSave.runEnded)soundManager.startPhoneRing();
    else soundManager.stopPhoneRing();
  }

  async placeBeat({ forceLoad = false } = {}) {
    this.removeInteractionTarget();
    const beat = this.beats[this.beatIndex];
    const route = ROUTE_STEPS[this.step];
    const zoneId = beat.zoneId || route.zoneId;

    if (this.worldRouter.activeZoneId !== zoneId) {
      if (forceLoad) {
        await this.prepareZone(zoneId);
        this.worldRouter.loadZone(zoneId, beat.spawn || route.spawn);
      } else {
        this.awaitingZone = zoneId;
        this.syncAssessmentPresence();
        this.renderObjective();
        return;
      }
    }

    this.awaitingZone = null;
    this.syncAssessmentPresence();
    this.worldRouter.activeZoneInstance?.setNightGuardOnDuty?.(nightGuardOnDuty(this.step));
    if(beat.chenWheelchairPush){
      this.gameState.setFlag('CHEN_WHEELCHAIR_BLOCKING',true);
    }
    this.worldRouter.activeZoneInstance?.syncStoryState?.();

    if(this.worldRouter.activeZoneId==='first_campus_3f'){
      this.worldRouter.activeZoneInstance?.setIdentityDutyItemsVisible?.(
        this.step==='M1' && this.beatIndex===5 && this.gameState.getFlag('LOCKER_OPENED')
      );
    }
    if(this.worldRouter.activeZoneId==='first_campus_4f'){
      this.worldRouter.activeZoneInstance?.setIdentityWardSpareKeyBorrowed?.(
        this.gameState.getFlag('ZHANG_4F_SPARE_KEY_BORROWED')
      );
    }
    if(this.worldRouter.activeZoneId==='second_campus_5f'){
      this.worldRouter.activeZoneInstance?.setIdentitySecondConsultKeyBorrowed?.(
        this.gameState.getFlag('SECOND_5F_CONSULT_KEY_BORROWED')
      );
    }

    if(this.step==='CHEN_1F_TRANSIT_LOG'&&this.beatIndex===1){
      this.gameState.setFlag('PHONE_CALL_KIND','IDENTITY_CHEN_ER');
      this.gameState.setFlag('PHONE_ANSWERED',false);
      this.gameState.setFlag('PHONE_RING_ACTIVE',true);
      void soundManager.ensureRunning().then(ready=>{if(ready)this.syncPhoneAudio();});
    }
    if(this.step==='ZHOU_SECURITY_TALK'&&this.beatIndex===1){
      this.gameState.setFlag('PHONE_CALL_KIND','IDENTITY_ZHOU_ER');
      this.gameState.setFlag('PHONE_ANSWERED',false);
      this.gameState.setFlag('PHONE_RING_ACTIVE',true);
    }
    if(this.step==='M1'&&['ZHANG','LI'].includes(this.manager.currentIdentity)&&this.beatIndex===6){
      this.gameState.setFlag('PHONE_CALL_KIND',this.manager.currentIdentity==='ZHANG'?'IDENTITY_ZHANG_SECOND_CAMPUS':'IDENTITY_LI_GIGGLE');
      this.gameState.setFlag('PHONE_ANSWERED',false);
      this.gameState.setFlag('PHONE_RING_ACTIVE',true);
      void soundManager.ensureRunning().then(ready=>{if(ready)this.syncPhoneAudio();});
    }
    if(this.step==='M5'&&this.manager.currentIdentity==='ZHANG'&&this.beatIndex===1){
      this.gameState.setFlag('PHONE_CALL_KIND','IDENTITY_ZHANG_ER_FROM_CCTV');
      this.gameState.setFlag('PHONE_ANSWERED',false);
      this.gameState.setFlag('PHONE_RING_ACTIVE',true);
    }
    if(this.step==='M4'&&this.manager.currentIdentity==='CHEN'&&this.beatIndex===6){
      this.gameState.setFlag('PHONE_CALL_KIND','CHEN_5F_GUARD_ANOMALY');
      this.gameState.setFlag('PHONE_ANSWERED',false);
      this.gameState.setFlag('PHONE_RING_ACTIVE',true);
      void soundManager.ensureRunning().then(ready=>{if(ready)this.syncPhoneAudio();});
      this.worldRouter.activeZoneInstance?.syncStoryState?.();
    }
    const liPhoneBeat=
      (this.step==='LI_DUTY_CALL_2000'&&this.beatIndex===1) ||
      (this.step==='LI_RETURN_DUTY_2117'&&this.beatIndex===1) ||
      (this.step==='LI_RETURN_DUTY_0033'&&this.beatIndex===1) ||
      (this.step==='LI_316_ARCHIVE'&&this.beatIndex===1);
    if(liPhoneBeat){
      this.gameState.setFlag('PHONE_CALL_KIND',this.step);
      this.gameState.setFlag('PHONE_ANSWERED',false);
      this.gameState.setFlag('PHONE_RING_ACTIVE',true);
      void soundManager.ensureRunning().then(ready=>{if(ready)this.syncPhoneAudio();});
      this.worldRouter.activeZoneInstance?.syncStoryState?.();
    }

    const binding = this.bindingFor();
    if(binding.proximityBridge){
      const echo=this.findExistingTarget({id:'BRIDGE_LOOP_EVENT'});
      if(echo)echo.userData.interactable=false;
    }
    if (binding.officeEntry || binding.proximityBridge || binding.evidenceSweep || binding.dutyRoomEntry) {
      this.renderObjective();
      return;
    }

    const existing = this.findExistingTarget(binding);
    if (existing) {
      const data = existing.userData || existing;
      this.boundTarget = {
        object: existing,
        receipt: binding.receipt && this.worldRouter.activeZoneInstance.showHandoffReceipt(),
        originalInteractable: data.interactable,
        originalLabel: data.label
      };
      data.interactable = true;
      data.label = binding.prompt || beat.review || beat.label;
      // Aiming at the key itself and speaking at the station share a single loan.
      const zone=this.worldRouter.activeZoneInstance;
      const key=beat.flag==='ZHANG_4F_SPARE_KEY_BORROWED'?zone?.identityWardSpareKey
        :beat.flag==='SECOND_5F_CONSULT_KEY_BORROWED'?zone?.identitySecondConsultKey:null;
      if(key?.visible){
        this.boundTarget.loan=key.userData;
        key.userData.interactable=true;
      }
      if(this.controller.currentInteractable===data)this.controller.onHoverChange?.(data);
      if(binding.id==='GUARD_SIGN_2117'){
        const board=this.findExistingTarget({id:'302_CODE_BOARD'})?.userData;
        if(board){
          this.boundTarget.patrolCopy={board,label:board.label};
          board.label='翻看聯絡板上的 21:17 查哨副聯';
        }
      }
      this.signal=nightSignal(this,existing);
    } else if (binding.contextual || binding.photo || binding.art) {
      await this.installContextTarget(binding);
    }

    this.renderObjective();

    if (binding.auto&&!this.waitingForBriefing) {
      clearTimeout(this.autoTimer);
      this.autoTimer = setTimeout(() => {
        if (!this.busy && !this.manager.runSave.runEnded) this.inspect();
      }, 180);
    }
  }

  photoUrl(beat) {
    return beat.photoId ? `${import.meta.env.BASE_URL}assets/identity-v03/${PHOTO_FILES[beat.photoId]}` : null;
  }

  async installContextTarget(binding) {
    const beat = this.beats[this.beatIndex];
    const photoUrl = this.photoUrl(beat);
    const position = this.targetPosition(beat, binding);

    let geometry;
    let material;

    if (photoUrl || binding.photo) {
      const texture = photoUrl ? await new THREE.TextureLoader().loadAsync(photoUrl) : null;
      if (texture) texture.colorSpace = THREE.SRGBColorSpace;
      geometry = new THREE.PlaneGeometry(1.25, 1.25 * 2 / 3);
      material = texture
        ? new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide })
        : new THREE.MeshStandardMaterial({ color: 0x625a48, roughness: .9, side: THREE.DoubleSide });
    } else if (binding.art === 'coffee' || beat.art === 'coffee') {
      geometry = new THREE.CylinderGeometry(.11, .09, .18, 18);
      material = new THREE.MeshStandardMaterial({ color: 0x4c2d1c, roughness: .82 });
    } else {
      geometry = new THREE.BoxGeometry(.85, 1.35, .55);
      material = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    }

    const anchor = new THREE.Mesh(geometry, material);
    anchor.name = `IdentityContextTarget_${this.step}_${this.beatIndex}`;
    anchor.position.copy(position);

    if (photoUrl || binding.photo) {
      anchor.position.y = Math.max(anchor.position.y, 1.45);
      anchor.lookAt(this.controller.position.x, anchor.position.y, this.controller.position.z);
    } else if (binding.art === 'coffee' || beat.art === 'coffee') {
      anchor.position.y = Math.max(.95, anchor.position.y);
    }

    anchor.userData = {
      type: 'identity_route_context_event',
      interactable: true,
      label: binding.prompt || beat.review || beat.label,
      step: this.step,
      beatIndex: this.beatIndex
    };

    this.worldRouter.scene.add(anchor);
    this.controller.interactables.push(anchor);
    this.anchor = anchor;
  }

  releaseBoundTarget() {
    if (!this.boundTarget) return;
    if(this.boundTarget.receipt)this.boundTarget.receipt.visible=false;
    if(this.boundTarget.loan)this.boundTarget.loan.interactable=false;
    const copy=this.boundTarget.patrolCopy;
    if(copy)copy.board.label=copy.label;
    const { object, originalInteractable, originalLabel } = this.boundTarget;
    const data = object?.userData || object;
    if (data) {
      data.interactable = originalInteractable;
      data.label = originalLabel;
      if(this.controller.currentInteractable===data)this.controller.onHoverChange?.(originalInteractable?data:null);
    }
    this.boundTarget = null;
  }

  removeInteractionTarget() {
    this.signal?.stop();
    this.signal=null;
    clearTimeout(this.autoTimer);
    this.autoTimer = null;
    this.releaseBoundTarget();
    if (!this.anchor) return;
    const index = this.controller.interactables.indexOf(this.anchor);
    if (index >= 0) this.controller.interactables.splice(index, 1);
    this.anchor.removeFromParent();
    this.anchor.geometry?.dispose?.();
    this.anchor.material?.map?.dispose?.();
    this.anchor.material?.dispose?.();
    this.anchor = null;
  }

  meetWardNurse(doorId){
    if(this.step!=='M4'||this.beatIndex!==0||this.awaitingZone||this.busy||this.worldRouter.activeZoneId!=='second_campus_5f')return;
    if(doorId!=='second_ward_inner'&&doorId!=='second_ward_glass')return;
    this.beats[0].lines.unshift({speaker:'第二院區護理師',text:'「看見你刷卡了。我拿了東西過來，別再繞去找電腦。」'});
    this.inspect();
  }

  matchesBinding(data) {
    const binding = this.bindingFor();
    if (binding.id && data?.id === binding.id) return true;
    if(data&&data===this.boundTarget?.loan)return true;
    if(data?.id==='staff:triage')return binding.id==='ER_NURSE_COMPUTERS';
    if(data?.id==='staff:ward5')return binding.id==='IDENTITY_SECOND_5F_NURSE_STATION';
    if(data?.id==='408C_PATIENT')return binding.id==='408C_BED_PLAQUE';
    if(data?.id==='staff:watch')return binding.id==='IDENTITY_SECOND_GUARD_COFFEE';
    if(data?.id==='staff:lin')return binding.id==='IDENTITY_4F_NURSE_STATION';
    if(data?.id==='WARD_CALL_QL32')return binding.id==='IDENTITY_4F_NURSE_STATION'&&(this.step==='ZHANG_OPEN_4F'||this.step==='M2');
    if(binding.id==='GUARD_SIGN_2117'&&data?.id==='302_CODE_BOARD')return true;
    if (binding.transfer && data?.id==='SECOND_CHEST_TRANSFER') return true;
    if (binding.id==='BED33_409_SEALED'&&data?.doorId==='room_409') return true;
    if (binding.type && data?.type === binding.type) return true;
    return data?.type === 'identity_route_context_event' &&
      data?.step === this.step &&
      data?.beatIndex === this.beatIndex;
  }

  bindingCompletionReady(binding=this.bindingFor()) {
    if(binding?.completeTask) return this.gameState.isTaskComplete(binding.completeTask);
    if(binding?.completeFlag) return this.gameState.getFlag(binding.completeFlag)===true;
    return false;
  }

  handleInteract(interactable) {
    const data = interactable?.userData || interactable;
    if (!data) return false;
    if (!this.matchesBinding(data)) {
      if(data.id==='IDENTITY_4F_NURSE_STATION'&&this.bindingFor().id==='BED33_ASSIGNMENT'){
        this.uiManager.showSubtitle('護理師','「請看紙本醫囑單。靠雙扇門那排桌子最裡面，藍綠資料夾旁邊。」',3800);
        return true;
      }
      if(data.id==='IDENTITY_SECOND_2F_CCTV_PHONE'){
        this.uiManager.showSubtitle('電話','話筒裡傳來低低的撥號音。目前沒有新的通知。',2600);
        return true;
      }
      return false;
    }
    if (data.id === 'CHEN_WHEELCHAIR' &&
      this.worldRouter.activeZoneInstance?.chenWheelchairPathOccupied?.(this.controller.position, this.controller.playerRadius)) {
      this.uiManager.showSubtitle('內心', '站在這裡會擋住輪椅。繞到椅背或側面，就能把它推開。', 3200);
      return true;
    }
    const binding=this.bindingFor();
    if(binding?.passthrough) return false;
    if (!this.busy && !this.manager.runSave.runEnded) this.inspect();
    return true;
  }

  allowWorldInteraction(interactable) {
    const data = interactable?.userData || interactable;
    if (NAVIGATION_TYPES.has(data?.type)) return true;

    if(this.step==='M1'&&this.beatIndex>0){
      const freeTypes=new Set(['duty_log','credential_drawer_316','workstation','locker_316','key']);
      if(freeTypes.has(data?.type)) return true;
    }

    const binding=this.bindingFor();
    if(binding?.passthrough && this.matchesBinding(data)) return true;
    return !IDENTITY_STORY_CRITICAL_TYPES.has(data?.type);
  }

  dialogueLines(beat) {
    const reply=beat.flag==='B_PANEL_KEY'&&guardRecording(this.manager.runSave.evidence);
    const lines=reply?[{speaker:'王世榮・值勤錄音',text:reply},...beat.lines]:[...beat.lines];
    const evidence=this.manager.runSave.evidence;
    if(beat.label==='408C 確認'&&evidence['rule:annie']){
      lines.push({speaker:'408C 病人',text:evidence['rule:annie'].category==='witness'
        ?'「醫師，借我看一下你拓的手印。」他把紙貼在牆上。紙底下，一根手指跟著他的指尖移動。'
        :'「別敲了。你剛才跟那個人偶說的姓，隔壁已經拿去掛號了。」'});
    }
    if(beat.knock409&&evidence['4b:cup']){
      lines.unshift({speaker:'408C 病人',text:'「你敲杯子的時候，隔壁也在敲。他媽媽聽見的是他要水，你聽見的是有人要出來。」'});
    }
    if(beat.cartCheck&&evidence['4b:order']){
      lines.unshift({speaker:'晚班護理師',text:this.manager.runSave.wardTape?.signed
        ?'「醫師，剛才那張空白單怎麼有你的簽名？先對工作車上的藥。別讓他們再用一張紙把人送走。」'
        :'「你沒簽那張紙，對吧？小滿也沒簽。那晚她把最後一張底聯藏在藥盒下。」'});
    }
    if(beat.flag==='B_PANEL_KEY'){
      const nameCall=evidence['rule:gallery:first_campus_1f'];
      if(nameCall)lines.unshift({speaker:'王世榮',text:nameCall.category==='witness'
        ?'「你把號碼牌還給她了。她爸等了整晚，等的就是有人肯把她當成還沒走的人。」'
        :'「你點過名以後，門禁一直在響。每一筆都是十七號，每一筆用的都是你的卡。」'});
      const ward=wardOutcome(this.manager.runSave);
      if(this.manager.runSave.evidence['office:inside'])lines.unshift({speaker:'王世榮',text:'「有人把鑰匙從 316 塞給你？這把昨晚跟出院單一起封進地下室了。你看，領用人簽的是你。」'});
      if(ward)lines.unshift({speaker:'王世榮',text:'「'+ward.guard+'」'});
      const e=this.manager.runSave.evidence;
      if(e['interview:signed'])lines.unshift({speaker:'王世榮',text:'「剛才那位證人打來了。我把錄音轉到地下室，讓他們想刪也得當著你的面刪。」'});
      if(e['interview:sealed'])lines.unshift({speaker:'王世榮',text:e['copy:original']
        ?'「我把複寫聯傳下去了。樓下說對得上，不必拆信封。你先聽聽，裡面怎麼還有人在呼吸？」'
        :'「你的匿名件被退回來了。你聽，信封裡有個人一直在喘氣。」'});
    }
    return lines.map(raw => {
      if (raw && typeof raw === 'object') return raw;
      const text = String(raw).trim();
      const match = text.match(/^([^：]{1,18})：「?(.+?)」?$/);
      if (match) {
        const speaker = match[1] === '我' ? '值班醫師' : match[1];
        const spoken = match[2].startsWith('「') ? match[2] : `「${match[2]}」`;
        return { speaker, text: spoken };
      }
      if (/^(我|玩家)/.test(text)) return { speaker: '值班醫師', text };
      if (/護理師|學長|警衛|第二院區|急診/.test(text)) return { speaker: '現場', text };
      return { speaker: /記得|熟悉|回聲|閃|心跳|手指|身體|為什麼/.test(text) ? '內心' : '現場', text };
    });
  }

  playAutoMemorySequence(sequence,onComplete,{interval=900,hold=850}={}){
    let timer=null;
    let closing=false;
    this.busy=true;
    const done=()=>{
      this.busy=false;
      onComplete?.();
    };
    const finish=()=>{
      if(closing)return;
      closing=true;
      if(timer)clearInterval(timer);
      setTimeout(()=>{
        if(this.uiManager.memorySequence===sequence)this.uiManager.closeMemorySequence(false);
        else done();
      },hold);
    };
    this.uiManager.openMemorySequence(sequence,()=>{if(timer)clearInterval(timer);done();});
    timer=setInterval(()=>{
      if(this.uiManager.memorySequence!==sequence){clearInterval(timer);return;}
      if(this.uiManager.memoryFrameIndex<sequence.frames.length-1)this.uiManager.stepMemory(1);
      else finish();
    },interval);
  }

  playForcedBridgeReveal(onComplete){
    const bridge=this.worldRouter.activeZoneInstance;
    // Hold the player's heading. Only the sound crosses the bridge.
    this.busy=true;
    this.controller.enabled=false;
    const lamp=bridge?.bridgeAnomalyLight,base=lamp?.intensity;
    const start=performance.now();
    const enabled=document.getElementById('rounds-scares')?.checked;
    if(enabled){
      if(this.manager.currentIdentity==='CHEN')soundManager.playWheelchairApproach();
      else soundManager.playTrolleyWheelPass();
    }
    const tick=now=>{
      const t=Math.min(1,(now-start)/1550);
      if(lamp&&enabled)lamp.intensity=base+.36*Math.sin(t*Math.PI);
      if(t<1){requestAnimationFrame(tick);return;}
      if(lamp)lamp.intensity=base;
      this.busy=false;
      onComplete?.();
    };
    requestAnimationFrame(tick);
  }

  playZhouBridgePhotoLoop(onComplete){
    this.gameState.setFlag('ZHOU_BRIDGE_LOOKBACK_SEEN',true);
    const flash=document.createElement('div');
    flash.id='zhou-bridge-photo-flash';
    Object.assign(flash.style,{
      position:'fixed',inset:'0',zIndex:'12050',background:'#fffef5',
      opacity:'1',pointerEvents:'none',transition:'opacity 180ms ease'
    });
    document.body.appendChild(flash);
    void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playCameraShutter();});
    setTimeout(()=>{flash.style.opacity='0';},90);
    setTimeout(()=>flash.remove(),240);

    const sequence={
      id:'ZHOU_BRIDGE_PHOTOGRAPHIC_LOOP',
      title:'空中天橋｜攝影式記憶迴圈',
      mode:'ALBUM',
      source:'1998 / FRAME 27 / CONTACT PRINT',
      frames:[
        {
          stamp:'1998 / FRAME 27',
          title:'天橋盡頭',
          caption:'高反差黑白影像裡，一個被雨水浸透的白袍人站在天橋盡頭；臉的位置被沖洗水漬侵蝕掉。',
          narration:'不是黑屏。世界像被快門硬生生切成一張照片。',
          scene:'bridge'
        },
        {
          stamp:'CONTACT PRINT',
          title:'過曝',
          caption:'照片邊緣泛黃，乳劑剝落；白袍輪廓仍然朝鏡頭站著。',
          narration:'我明明只是回頭，卻像把某個已經發生過的瞬間重新沖洗了一次。',
          scene:'bridge'
        },
        {
          stamp:'8F / 16:50',
          title:'院史長廊',
          caption:'視野忽然回到八樓那張 1998 團隊合照前；攝影者仍然不在照片裡。',
          narration:'「……又是這張照片。」下一聲快門響起，我才發現這不是回到過去，而是記憶把我拖回原點。',
          scene:'office'
        }
      ]
    };
    setTimeout(()=>this.playAutoMemorySequence(sequence,()=>{
      void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playCameraShutter();});
      onComplete?.();
    },{interval:820,hold:620}),190);
  }

  openBridgeChoice(){
    this.uiManager.openStoryChoice({
      title:'空中天橋',
      body:'推床的輪聲停在你背後。玻璃上慢慢浮出一枚掌印。\n\n你想回頭看看，是誰把手貼在那一面。',
      hint:'忍住，繼續回第一院區值班。回頭確認會違反天橋值班守則，有人再也沒有走出天橋。',
      primaryText:'忍住，不回頭',
      secondaryText:'回頭確認',
      onPrimary:()=>{
        this.uiManager.closeStoryChoice(false);
        this.gameState.setFlag('M5_BRIDGE_RESOLVED',true);
        this.gameState.setFlag('M5_BRIDGE_COMMITTED',true);
        this.gameState.setFlag('M5_ROUTE_CHOICE_RESOLVED',true);
        this.gameState.setFlag('BRIDGE_NO_LOOKBACK_RULE_ACTIVE',false);
        this.uiManager.showDialogue([
          {speaker:'內心',text:'「輪聲沒跟上來。前面就是第一院區了。」'}
        ],()=>{ void this.completeBeat(); });
      },
      onSecondary:()=>{
        this.uiManager.closeStoryChoice(false);
        if(this.manager.currentIdentity==='ZHOU'){
          this.playZhouBridgePhotoLoop(()=>{
            this.gameState.setFlag('M5_BRIDGE_RESOLVED',true);
            this.gameState.setFlag('M5_BRIDGE_COMMITTED',true);
            this.gameState.setFlag('M5_ROUTE_CHOICE_RESOLVED',true);
            this.gameState.setFlag('BRIDGE_NO_LOOKBACK_RULE_ACTIVE',true);
            this.worldRouter.activeZoneInstance?.armManualNoLookbackRule?.();
            this.uiManager.showDialogue([
              {speaker:'內心',text:'「我還在天橋。剛才不是回到八樓，是那張照片把我拖回去了。」'},
              {speaker:'內心',text:'「先往前。不要再用下一張照片拖延。」'}
            ],()=>{ void this.completeBeat(); });
          });
          return;
        }
        this.gameState.setFlag('BRIDGE_LOOKBACK_FAILURE',true);
        this.uiManager.showDialogue([
          {speaker:'內心',text:'我還是回頭了。下一秒，視野像被整個拖倒。'},
          {speaker:'現場',text:'白色腕帶扣上手腕：409-A。'}
        ],()=>this.onEnding({type:'BAD_END',reason:'BRIDGE_LOOKBACK_PATIENTIZATION'}));
      }
    });
  }

  playCurrentZoneLightFlicker(){
    const lights=[];
    this.worldRouter.activeZoneInstance?.zoneGroup?.traverse(object=>{
      if(object?.isLight&&Number.isFinite(object.intensity)&&object.intensity>0)lights.push({object,intensity:object.intensity});
    });
    if(!lights.length)return;
    this.gameState.setFlag('LI_SECOND_CAMPUS_LIGHT_FLICKER_SEEN',true);
    const setFactor=factor=>lights.forEach(({object,intensity})=>{object.intensity=intensity*factor;});
    // 「突發驚嚇與閃燈」關閉或系統要求減少動態時，只暗一次、不反覆明滅。
    const calm=!globalThis.document?.getElementById?.('rounds-scares')?.checked||
      !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if(calm){
      setFactor(.55);
      setTimeout(()=>setFactor(1),700);
      return;
    }
    // 兩次熄滅相隔 0.42 秒，低於每秒 3 次。
    setFactor(.12);
    setTimeout(()=>setFactor(1),200);
    setTimeout(()=>setFactor(.16),420);
    setTimeout(()=>setFactor(1),640);
  }

  inspect() {
    if (this.busy || this.manager.runSave.runEnded) return;
    clearTimeout(this.autoTimer);
    const beat = this.beats[this.beatIndex];
    if(
      (this.step==='CHEN_1F_TRANSIT_LOG'&&this.beatIndex===1) ||
      (this.step==='ZHOU_SECURITY_TALK'&&this.beatIndex===1) ||
      (this.step==='M1'&&['ZHANG','LI'].includes(this.manager.currentIdentity)&&this.beatIndex===6) ||
      (this.step==='M5'&&this.manager.currentIdentity==='ZHANG'&&this.beatIndex===1) ||
      (this.step==='M4'&&this.manager.currentIdentity==='CHEN'&&this.beatIndex===6) ||
      (this.step==='LI_DUTY_CALL_2000'&&this.beatIndex===1) ||
      (this.step==='LI_RETURN_DUTY_2117'&&this.beatIndex===1) ||
      (this.step==='LI_RETURN_DUTY_0033'&&this.beatIndex===1) ||
      (this.step==='LI_316_ARCHIVE'&&this.beatIndex===1)
    ){
      this.gameState.setFlag('PHONE_RING_ACTIVE',false);
      this.gameState.setFlag('PHONE_ANSWERED',true);
      this.gameState.setFlag('PHONE_CALL_KIND',null);
      soundManager.stopPhoneRing();
      // Drop the temporary prompt before the floor switches the receiver off.
      this.releaseBoundTarget();
      this.worldRouter.activeZoneInstance?.syncStoryState?.();
    }
    if (!beat) return;
    const activeBinding=this.bindingFor();
    if(activeBinding?.id==='IDENTITY_4F_NURSE_STATION'){
      void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playComputerBeep();});
    }else if(activeBinding?.id==='IDENTITY_SECOND_5F_NURSE_STATION'){
      void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playComputerBeep();});
    }
    if(beat.knock409||beat.furiousKnock){
      void soundManager.ensureRunning().then(ready=>{
        if(!ready)return;
        if(this.manager.currentIdentity==='LI')soundManager.playFuriousWallKnockPattern(.16);
        else soundManager.playBed33KnockPattern(.16);
      });
    }
    if(beat.outgoingWarningCall){
      void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playClick();});
    }
    if(beat.cameraMemoryCue){
      void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playCameraShutter();});
    }
    document.exitPointerLock?.();
    this.controller.enabled = false;
    if(beat.lightFlicker)this.playCurrentZoneLightFlicker();

    if(beat.erCue){
      void soundManager.ensureRunning().then(ready=>{
        if(!ready)return;
        if(beat.erCue==='shutter')soundManager.playCameraShutter();
        else if(beat.erCue==='line')soundManager.playIntercomBurst();
        else soundManager.playSpatialCue(beat.erCue,this.controller.position.clone().add(new THREE.Vector3(1.2,0,.7)));
      });
    }
    const finishDialogue=()=>{
      if(offerPromise(beat,this.manager,this.uiManager,()=>void this.completeBeat()))return;
      if(beat.photoAlbum||beat.inspectPhoto){
        let reviewed=false,closed=false;
        this.busy=true;
        const sequence=beat.inspectPhoto?photoSequence(beat.inspectPhoto,this.manager.currentIdentity):sharedAlbum(beat.photoAlbum,this.manager.currentIdentity);
        this.uiManager.openMemorySequence(sequence,()=>{
          if(closed)return;
          closed=true;this.busy=false;
          if(reviewed){
            if(!beat.inspectPhoto)this.uiManager.showSubtitle('內心','「隔壁監控室好像還在播放……去對一下現在的畫面。」',3800);
            void this.completeBeat();
          }else{
            this.controller.enabled=true;
            this.renderObjective();
          }
        },()=>{reviewed=true;});
        return;
      }
      if(beat.glimpse6f){
        // The elevator transition owns the physical preview before arrival.
        // This landing beat must never replay it after stepping onto 8F.
        void this.completeBeat();
        return;
      }
      if(beat.cctvCg){
        void soundManager.ensureRunning().then(ready=>{
          if(!ready)return;
          soundManager.playComputerBeep();
          setTimeout(()=>soundManager.playDoorLockClack(),520);
        });
        const sequence={
          id:'ZHANG_CCTV_DOPPELGANGER',
          title:'第二院區 2F｜監控異常回放',
          mode:'CCTV',
          source:'LIVE CCTV / BUFFER REPLAY',
          frames:[
            {stamp:'CAM 02 / 17:42:11',title:'天橋入口',caption:'一名白袍值班醫師從第二院區方向走入畫面。',narration:'我的錶才五點。怎麼已經錄到五點四十二分了？'},
            {stamp:'CAM 02 / 17:42:14',title:'畫面失步',caption:'影像跳掉三格；同一個走廊位置同時出現兩個白袍輪廓。',narration:'其中一個人在往前走，另一個卻停在原地看著鏡頭。'},
            {stamp:'CAM 06 / 17:42:16',title:'無法對應人員',caption:'系統框選第二個白袍輪廓：STAFF MATCH = NONE。',narration:'這個人沒有門禁刷卡紀錄，也沒有被任何入口攝影機拍到。'},
            {stamp:'CAM 02 / 17:42:19',title:'回放終止',caption:'第二個輪廓突然轉向鏡頭；下一格只剩雪花。',narration:'監控主機自行停止回放。桌上的電話隨即開始響。'}
          ]
        };
        this.gameState.setFlag('ZHANG_CCTV_CG_SEEN',true);
        this.playAutoMemorySequence(sequence,()=>{void this.completeBeat();},{interval:900,hold:650});
        return;
      }
      if(beat.chenCctvCg){
        void soundManager.ensureRunning().then(ready=>{
          if(!ready)return;
          soundManager.playComputerBeep();
          setTimeout(()=>soundManager.playWheelchairRattle(.12),420);
        });
        const sequence={
          id:'CHEN_CCTV_WHEELCHAIR_DOPPELGANGER',
          title:'第二院區 2F｜跨院監控異常',
          mode:'CCTV',
          source:'LIVE CCTV / SKYBRIDGE BUFFER',
          frames:[
            {stamp:'CAM BR-02 / 17:18:42',title:'天橋中央',caption:'灰滾邊白袍推著舊輪椅。每過一道接縫，左前輪就抖三下。',narration:'我認得那個聲音。可是，錶上還沒到五點。'},
            {stamp:'CAM BR-02 / 17:18:46',title:'門禁矛盾',caption:'畫面人物沒有刷卡，天橋門禁卻已自行開啟。',narration:'同一時間，5F 分機仍顯示值班室通話中。'},
            {stamp:'CAM BR-03 / 17:18:50',title:'人物比對失敗',caption:'STAFF MATCH = PARTIAL｜ROLE: CROSS-CAMPUS SUPPORT｜ID PREFIX: MED-89••••',narration:'完整姓名與照片欄無法解析。'},
            {stamp:'CAM BR-03 / 17:18:53',title:'輪椅消失',caption:'畫面跳格後，只剩空輪椅停在天橋中央。',narration:'監控主機反覆播放三聲「喀啦、喀啦、喀啦」。'}
          ]
        };
        this.gameState.setFlag('CHEN_CCTV_WHEELCHAIR_SEEN',true);
        this.playAutoMemorySequence(sequence,()=>{void this.completeBeat();},{interval:930,hold:700});
        return;
      }
      if(beat.identityM6Cg){
        playIdentityM6Memory(this,soundManager);
        return;
      }
      if(beat.chenM6Cg){
        void soundManager.ensureRunning().then(ready=>{
          if(!ready)return;
          soundManager.playWheelchairRattle(.11);
          setTimeout(()=>soundManager.playDoorLockClack(),380);
        });
        const sequence={
          id:'CHEN_6F_PROCEDURAL_REPLAY',
          title:'6F｜程序性記憶重播',
          mode:'CCTV',
          source:'PROCEDURAL MEMORY / SENSORIMOTOR REPLAY',
          frames:[
            {stamp:'MEMORY 01',title:'5042',caption:'手指不看刻度就停在 5－0－4－2。',narration:'我今晚已經親手打開那個保險箱。不是猜到，是手先知道。'},
            {stamp:'MEMORY 02',title:'灰滾邊',caption:'MED-89••••／跨院支援住院醫師／姓名欄被救護出入戳印覆蓋。',narration:'這張證件就在我身上。它能打開只有跨院支援人員才會使用的通道。'},
            {stamp:'MEMORY 03',title:'偏軸輪椅',caption:'左輪卡住；握把抵著髖骨；跨接縫三聲喀啦。',narration:'監控裡那個人和我推輪椅的手感完全一樣。'},
            {stamp:'MEMORY 04',title:'目的地',caption:'預填目的地出現在醫囑、臨時床位與急診交接單據。',narration:'每一次「流程往下走」，都把人推向同一個不存在的目的地。'}
          ]
        };
        this.gameState.setFlag('CHEN_M6_PROCEDURAL_MEMORY_CONFIRMED',true);
        this.playAutoMemorySequence(sequence,()=>{void this.completeBeat();},{interval:900,hold:750});
        return;
      }
      if(beat.accidentCg){
        const sequence={
          id:'ZHANG_6F_ACCIDENT_MEMORY',
          title:'6F｜1998 事故回放＋自傳體記憶',
          mode:'CCTV',
          source:'CORRUPTED MEMORY / FIRST-PERSON RECONSTRUCTION',
          frames:[
            {stamp:'1998 / 02:16',title:'B-Panel 過熱',caption:'電氣火花、排煙異常、走廊警鈴。',narration:'有人大喊不要照舊手冊拉下三個開關。'},
            {stamp:'02:17',title:'防火門落下',caption:'煙開始沿走廊擴散。',narration:'第一人稱視角在門的另一側。手上不是控制盤，而是病歷與藍色印泥。'},
            {stamp:'02:17:20',title:'409',caption:'規律敲擊：4 下、停、9 下。',narration:'我記得自己一直要求先確認裡面的人是誰。'},
            {stamp:'02:18',title:'技能中心',caption:'CPR 人偶、焦黑教學床、白袍人影。',narration:'黑咖啡、捲袖、藍印泥。這不是別人的記憶，我是從那雙手裡往外看。'},
            {stamp:'MEMORY END',title:'不要再覆寫',caption:'畫面被大量雪花吞沒。',narration:'名字仍然想不起來，但這段事故視角確實屬於我。'}
          ]
        };
        this.gameState.setFlag('FLOOR6_STETHOSCOPE_FOUND',true);
        this.gameState.setFlag('FLOOR6_STETHOSCOPE_INSPECTED',true);
        this.gameState.setFlag('SIX_FLOOR_HISTORY_CONFIRMED',true);
        this.playAutoMemorySequence(sequence,()=>{void this.completeBeat();},{interval:950,hold:900});
        return;
      }
      if(beat.chenLockbox){
        if(this.gameState.getFlag('CHEN_5042_LOCKBOX_OPENED')){
          this.worldRouter.activeZoneInstance?.syncStoryState?.();
          void this.completeBeat();
          return;
        }
        this.uiManager.openChen5042Lockbox({
          onUnlock:()=>{
            this.gameState.setFlag('CHEN_5042_PROCEDURAL_MEMORY',true);
            persistentMemory.addJournalNote('CHEN_5042_MEMORY','5F 私人金屬保險箱：手指在沒有名字記憶的情況下仍能輸入 5042。');
            this.worldRouter.activeZoneInstance?.syncStoryState?.();
            void this.completeBeat();
          }
        });
        return;
      }
      if(beat.chenBadgeInspect){
        this.uiManager.openChenBadgeInspection({
          onComplete:()=>{
            this.worldRouter.activeZoneInstance?.syncStoryState?.();
            void this.completeBeat();
          }
        });
        return;
      }
      if(beat.chenWheelchairPush){
        this.gameState.setFlag('CHEN_WHEELCHAIR_BLOCKING',true);
        this.worldRouter.activeZoneInstance?.syncStoryState?.();
        void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playWheelchairRattle(.16);});
        this.worldRouter.activeZoneInstance?.pushChenWheelchair?.(()=>{
          this.gameState.setFlag('CHEN_WHEELCHAIR_MOTOR_MEMORY',true);
          persistentMemory.addJournalNote('CHEN_WHEELCHAIR_MEMORY','老舊輪椅左前輪偏軸；跨過地面接縫時固定發出三聲喀啦。');
          void this.completeBeat();
        });
        return;
      }
      if(beat.chenCrosscheck||beat.zhangCareReview||beat.zhouWarningReview){
        const review=beat.chenCrosscheck||beat.zhangCareReview||beat.zhouWarningReview;
        let submitted=false;
        const ask=()=>this.uiManager.openStoryChoice({
          title:review.title,body:review.body,hint:review.retry,primaryText:review.primary,secondaryText:review.secondary,
          onPrimary:()=>{
            if(submitted)return;
            submitted=true;
            this.uiManager.closeStoryChoice(false);
            persistentMemory.addJournalNote(beat.flag,review.note);
            this.uiManager.showDialogue([{speaker:'內心',text:review.note}],()=>{void this.completeBeat();});
          },
          onSecondary:()=>{
            if(submitted)return;
            submitted=true;
            this.uiManager.closeStoryChoice(false);
            this.uiManager.showDialogue([{speaker:'內心',text:review.retry}],()=>{
              if(this.bindingFor().auto){submitted=false;ask();return;}
              this.controller.enabled=true;
              this.renderObjective();
            });
          }
        });
        ask();
        return;
      }
      if(beat.chenTransportChoice){
        this.uiManager.openStoryChoice({
          title:'第一院區 2F 急診｜醫囑單',paper:true,
          body:'傳真機吐出一張已經填好的「無名男性留觀個案 → 既定病區」醫囑單。\n\n要扣留這張來源可疑的單據，還是順著既有流程簽署？',
          hint:'單上的目的地早於床邊評估，也沒有接收人。留下原單，請急診連線查來源。',
          primaryText:'扣留單據，拒絕盲從',
          secondaryText:'簽署交接，送入既定病區',
          systemTrap:'secondary',
          onPrimary:()=>{
            this.uiManager.closeStoryChoice(false);
            this.gameState.setFlag('CHEN_ER_TRANSFER_REJECTED',true);
            this.gameState.setFlag('ER0033_SLIP_COLLECTED',true);
            persistentMemory.addJournalNote('CHEN_ER_TRANSFER_REJECTED','急診拒絕把身分未核對的男性沿既有單據送入既定病區；保留 1998-ER-0217 存根連線查驗。');
            this.uiManager.showDialogue([
              {speaker:'值班醫師',text:'「不行。第二院區怎麼可能事先替第一院區開好目的地未核對的醫囑單？」'},
              {speaker:'值班醫師',text:'「把單據扣下。1998-ER-0217 存根給我，請連線 316。」'}
            ],()=>{void this.completeBeat();});
          },
          onSecondary:()=>{
            this.uiManager.closeStoryChoice(false);
            this.gameState.setFlag('CHEN_ER_TRANSFER_SIGNED',true);
            void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playWheelchairApproach();});
            this.uiManager.showDialogue([
              {speaker:'現場',text:'HANDOFF SIGNED｜DESTINATION PREASSIGNED。'},
              {speaker:'現場',text:'床簾被拉開。剛才躺著劉志遠的位置空了。'},
              {speaker:'內心',text:'下一秒，推車上的四點約束扣在我自己的手腕與腳踝。'},
              {speaker:'HIS',text:'PATIENT DISPATCHED TO PREASSIGNED DESTINATION｜TRANSIT COMPLETE.'}
            ],()=>this.onEnding({type:'BAD_END',reason:'CHEN_ER_TRANSFER_PATIENTIZATION'}));
          }
        });
        return;
      }
      if(beat.chenDispatchServiceLift){
        this.gameState.setFlag('CHEN_DISPATCH_SERVICE_LIFT_UNLOCKED',true);
        this.gameState.setFlag('CHEN_DISPATCH_ROUTE_VERIFIED',true);
        persistentMemory.addJournalNote(
          'CHEN_DISPATCH_ROUTE_VERIFIED',
          'B1 調度白板、灰滾邊證件與車次 094 交接簽名完成三合一核對；後勤工務電梯已解鎖返回 3F／316。'
        );
        void soundManager.ensureRunning().then(ready=>{
          if(!ready)return;
          soundManager.playElevatorChime();
          soundManager.playElevatorMotor();
        });
        this.busy=true;
        this.controller.enabled=false;
        void (async()=>{
          await this.prepareZone('first_campus_3f');
          this.worldRouter.loadZone('first_campus_3f','m0_316_office');
          this.busy=false;
          await this.completeBeat();
        })().catch(error=>{
          console.error('[IdentityRouteDirector] Chen dispatch lift failed',error);
          this.busy=false;
          this.controller.enabled=true;
        });
        return;
      }
      if(beat.chenDispatchBadgeSwipe){
        if(!this.gameState.getFlag('CHEN_GREY_BADGE_COLLECTED')){
          this.uiManager.showDialogue([
            {speaker:'內心',text:'「讀卡器還有電，但我身上沒有能刷開這個鎖櫃的證件。」'}
          ],()=>{this.controller.enabled=true;});
          return;
        }
        void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playDoorLockClack();});
        this.gameState.setFlag('CHEN_DISPATCH_LOCKER_OPENED',true);
        persistentMemory.addJournalNote('CHEN_DISPATCH_BADGE_MATCH','灰滾邊 MED-89•••• 識別證成功刷開 B1 跨院調度鎖櫃。');
        this.worldRouter.activeZoneInstance?.syncStoryState?.();
        void this.completeBeat();
        return;
      }
      if(beat.transferSignChoice){
        this.uiManager.openStoryChoice({
          title:'第二院區｜醫囑單',paper:'轉出聯',
          body:'聯號　QL-0409-33\n轉出　第二院區　504B\n預填　第一院區　409-A　／　第 33 床\n接收人簽名　＿＿＿＿＿＿\n\n'+(this.gameState.getFlag('BED33_RESOLVED')?'這個聯號，我在四樓退回過。':'人還在床上。是誰先蓋了完成章？'),
          hint:'查到病人是誰，還要查目的地是否成立。這張單在查核前就填好病區，應先退回。',
          primaryText:'不簽名，退回重核',
          secondaryText:'簽名核准醫囑單',
          systemTrap:'secondary',
          onPrimary:()=>{
            this.uiManager.closeStoryChoice(false);
            this.gameState.setFlag('M4_CHEST_RESOLVED',true);
            this.gameState.setFlag('CHEST_RECORD_MATCH',true);
            this.gameState.setFlag('M4_409A_ORDER_REJECTED',true);
            void this.completeBeat();
          },
          onSecondary:()=>{
            this.uiManager.closeStoryChoice(false);
            this.gameState.setFlag('M4_SIGNED_409A_ORDER',true);
            this.uiManager.showDialogue([
              {speaker:'內心',text:'簽名落下的瞬間，「送入預填病區」從醫囑單反向寫進自己的值班身分。'},
              {speaker:'現場',text:'ORDER SIGNED｜DESTINATION PREASSIGNED｜SUBJECT RECLASSIFICATION STARTED.'}
            ],()=>this.onEnding({type:'BAD_END',reason:'M4_409A_ORDER_PATIENTIZATION'}));
          }
        });
        return;
      }
      if(beat.erRegistrationChoice){
        const liCharting=this.step==='LI_ER_2005';
        this.uiManager.openStoryChoice({
          title:liCharting?'急診醫師電腦｜建立新病歷嗎？':'2F 急診｜身分待確認',
          body:liCharting
            ?'病人已完成床邊核對，工務吊牌與既有資料可以對上。HIS 仍把「建立新病歷」列為標準流程。\n\n要建立新的無名病歷，還是沿用已核對的既有紀錄書寫本次評估？'
            :'HIS 找不到這名男子的有效掛號。\n\n你要直接建立一筆「無名病人」新病歷，還是先核對他的工務吊牌與既有舊掛號？',
          hint:'從病人身上的工務吊牌回查舊資料。找到能對上的來源，再沿用那筆紀錄。',
          primaryText:liCharting?'沿用既有紀錄，完成評估紀錄':'先核對身分，不新建病歷',
          secondaryText:'建立無名新病歷',
          systemTrap:this.manager.currentIdentity==='LI'?'secondary':null,
          onPrimary:()=>{
            this.uiManager.closeStoryChoice(false);
            this.gameState.setFlag('ER_IDENTITY_VERIFICATION_CHOSEN',true);
            void this.completeBeat();
          },
          onSecondary:()=>{
            this.uiManager.closeStoryChoice(false);
            this.gameState.setFlag('ER_CREATED_UNVERIFIED_RECORD',true);
            this.uiManager.showDialogue([
              {speaker:'HIS',text:'TEMPORARY UNKNOWN PATIENT RECORD CREATED.'},
              {speaker:'內心',text:'畫面上的姓名欄突然開始反向覆寫到我的值班身分。'}
            ],()=>this.onEnding({type:'BAD_END',reason:'ER_UNVERIFIED_RECORD_PATIENTIZATION'}));
          }
        });
        return;
      }
      if(beat.ghostRegistrationChoice){
        this.uiManager.openStoryChoice({
          title:'00:33｜有紀錄，但沒有病人',
          body:'系統已有 1998-ER-0217，建檔時間 00:33；檢傷區、候診區、留觀床卻完全找不到對應的人。\n\n要只查閱既有舊索引，還是把這筆異常直接建立成新的「無名病人」病歷？',
          hint:'現場三處都找不到病人。用原本的流水號連線查舊索引。',
          primaryText:'只查既有紀錄，不新建',
          secondaryText:'建立無名新病歷',
          systemTrap:'secondary',
          onPrimary:()=>{
            this.uiManager.closeStoryChoice(false);
            this.gameState.setFlag('ER0033_SLIP_COLLECTED',true);
            this.gameState.setFlag('LI_0033_NO_DUPLICATE_RECORD',true);
            this.uiManager.showDialogue([
              {speaker:'內心',text:'「現場沒有人。請把 316 的查詢結果傳到急診。」'}
            ],()=>{void this.completeBeat();});
          },
          onSecondary:()=>{
            this.uiManager.closeStoryChoice(false);
            this.gameState.setFlag('ER0033_DUPLICATE_RECORD_CREATED',true);
            this.uiManager.showDialogue([
              {speaker:'HIS',text:'NEW UNKNOWN PATIENT RECORD CREATED｜SOURCE: 1998-ER-0217.'},
              {speaker:'內心',text:'現場明明沒有人。新增的病人欄位卻開始反向套用到我的值班身分。'},
              {speaker:'現場',text:'PATIENT LOCATION ASSIGNED｜409-A.'}
            ],()=>this.onEnding({type:'BAD_END',reason:'ER0033_DUPLICATE_RECORD_PATIENTIZATION'}));
          }
        });
        return;
      }
      if(beat.forcedBridgeReveal){
        this.playForcedBridgeReveal(()=>{
          this.uiManager.showDialogue([
            bridgeReply(this.manager.runSave.evidence)||{speaker:'內心',text:this.manager.runSave.evidence['porter:imprint']
                ?'玻璃裡的推床單正往回飄。簽收欄那串編號，我已經認得了。身後的輪子還在轉。'
                :'橋上的接縫一條接一條。輪子每過一道就響兩聲。我停下來，第三聲從腳跟下傳來。'}
          ],()=>this.openBridgeChoice());
        });
        return;
      }
      if(beat.bridgeChoice){
        this.openBridgeChoice();
        return;
      }
      if (beat.puzzle) {
        this.uiManager.openStoryChoice({
          title: 'B-Panel 備援控制',
          body: '舊手冊要求 1 → 3 → 4；現場紀錄卻顯示這個順序會鎖死防火門並停止排煙。你要採取哪個操作？',
          hint: '工務技師提到的「紫色」就是備援排煙。啟動它，讓煙排出去。',
          primaryText: '啟動紫色備援排煙',
          secondaryText: '依舊手冊拉下 1 → 3 → 4',
          systemTrap:this.manager.currentIdentity==='LI'?'secondary':null,
          onPrimary: () => {
            this.uiManager.closeStoryChoice(false);
            if(this.manager.currentIdentity==='ZHOU'){
              this.uiManager.showDialogue([
                {speaker:'內心',text:'「這次我不拍了。」'}
              ],()=>{void this.completeBeat();});
              return;
            }
            void this.completeBeat();
          },
          onSecondary: () => {
            this.uiManager.closeStoryChoice(false);
            this.gameState.setFlag('M7_WRONG_PROCEDURE_SEEN', true);
            this.gameState.setFlag('M7_HISTORICAL_ERROR_REPLAYED', true);
            void soundManager.ensureRunning().then(ready=>{
              if(!ready)return;
              soundManager.playVentilationCollapse();
              setTimeout(()=>soundManager.playDoorLockClack(),180);
              setTimeout(()=>soundManager.playBed33KnockPattern(.18),520);
            });
            this.uiManager.showDialogue([
              {speaker:'現場',text:'1。3。4。最後一支開關落下。'},
              {speaker:'現場',text:'天花板上的排煙聲突然反向抽空，防火門重重砸落，濃煙沿走廊正面灌來。'},
              {speaker:'內心',text:'「不對……這就是當年的錯誤。」'},
              {speaker:'現場',text:'視野猛地翻轉。皮革約束帶扣住手腕與腳踝：409-A。'}
            ],()=>this.onEnding({type:'BAD_END',reason:'M7_HISTORICAL_PROCEDURE_PATIENTIZATION'}));
          }
        });
        return;
      }
      if(beat.restDelayMs){
        this.busy=true;
        this.uiManager.showSubtitle('內心','「先坐一下，把剛才的紀錄整理完。」',Math.max(1600,beat.restDelayMs-400));
        setTimeout(()=>{
          this.busy=false;
          if(!this.manager.runSave.runEnded)void this.completeBeat();
        },beat.restDelayMs);
        return;
      }
      void this.completeBeat();
    };
    if(this.beatIndex===0&&askAtEmergency(this.step,this.manager,this.uiManager,()=>{
      if(beat.annieFlag)this.uiManager.showDialogue(this.dialogueLines(beat).slice(1,3),finishDialogue);
      else finishDialogue();
    }))return;
    const speak=()=>this.uiManager.showDialogue(this.dialogueLines(beat),finishDialogue);
    if(!offerSwitchboard(beat,this.manager,this.uiManager,speak))speak();
  }

  taskGuide(binding,beat){
    if(binding.id==='B2_FINAL_TERMINAL')return '面對綠色封存終端，向右轉。沿黃線走進新開的覆核室。兩側是姓名章和名冊底聯，正前方的螢幕可以送件。';
    if(this.worldRouter.activeZoneId==='b2_archive'&&this.awaitingZone)return '背對綠色螢幕，走回另一端的 EXIT 逃生門。對準門把按 E 離開。離開後無法返回。';
    if(this.awaitingZone==='b2_archive')return '留在一樓警衛台後。關閉排煙面板後，再對同一扇紫色門按 E，從這裡進入 B2。';
    if(this.awaitingZone&&this.worldRouter.activeZoneId==='first_campus_2f')return '從 208 走向檢傷櫃台，從櫃台旁的出口離開。左轉進候診區，再左轉回電梯。另一端只進不出。';
    if(binding.dutyRoomEntry&&!this.awaitingZone)return '走出護理站，穿過兩道感應門。面對電梯右轉，盡頭的木門就是醫師值班室。';
    if(this.awaitingZone==='second_campus_5f'){
      if(this.worldRouter.activeZoneId==='first_campus_8f')return '沿院史長廊走到天橋入口，過橋後走右手邊櫃台旁的通道，左轉搭電梯上五樓。';
      if(this.worldRouter.activeZoneId==='second_campus_2f')return '從天橋入口沿走廊到 203 值班室，走旁邊的通道到電梯，搭到五樓。';
      if(this.worldRouter.activeZoneId==='skybridge')return '沿天橋走向第二院區。過橋後走右手邊櫃台旁的通道，左轉搭電梯上五樓。';
    }
    if(this.awaitingZone){
      const from=this.worldRouter.activeZoneId;
      if(this.awaitingZone==='phantom_6f'){
        if(from==='first_campus_3f'||from==='first_campus_8f')return '回到電梯廳，搭一般電梯回四樓值班室。';
        if(from==='first_campus_4f')return '從護理站穿過雙扇門，搭一般電梯到一樓警衛台查門禁。';
      }
      if(from==='first_campus_4f'&&this.awaitingZone==='first_campus_2f')return '從值班室出門左轉，或從護理站穿過雙扇門。搭電梯到二樓急診。';
      if(from==='first_campus_3f'&&this.awaitingZone==='first_campus_4f')return '電梯在白色「夜間聯絡」板對面。對準亮燈的按鈕按 E，選四樓。';
      if(from==='phantom_6f')return '回到入口電梯按 E。到一樓後，找警衛台上的十字鑰匙。';
      if(from==='first_campus_4f'||from==='second_campus_5f')return '從護理站穿過櫃台後方的雙扇門就到電梯。若還在病房外，先找藥車旁有黃鈕的玻璃門回站。';
      if(from==='skybridge')return '走向第一院區，穿過八樓院史長廊到電梯。';
      if(from==='first_campus_8f'&&this.awaitingZone==='first_campus_3f')return '沿院史長廊往電梯方向走，搭到三樓找 316。';
      if(this.awaitingZone==='first_campus_3f')return '搭電梯到第一院區三樓。若還沒有 316 鑰匙，先找夜間警衛查哨點。';
      return beat.review||beat.label;
    }
    if(binding.id==='GUARD_SIGN_2117')return '從電梯直走，對準白色「夜間聯絡」板按 E，翻看查哨副聯。也可沿長廊到查哨點核對正本。';
    if((binding.evidenceSweep||this.step==='ZHANG_3F_ARCHIVE')&&!this.gameState.getFlag('ARCHIVE_ACCESS_KEY'))return '進入電梯廳西側的行政辦公室，與科秘書林佩文交談，借用文史館鑰匙。';
    if(binding.evidenceSweep){
      if(!this.gameState.getFlag('ADMIN_OFFICE_ENTERED'))return '沿走廊往電梯走，在電梯廳找行政辦公室。對門按 E 即可核對名冊。';
      if(!this.gameState.getFlag('ARCHIVE_ROOM_ENTERED'))return '從電梯廳回走廊，經過 316 往查哨點走。對面靠近坐著的人偶處就是文史館，對門按 E。';
      return '回到 316，找黑底綠字的終端機。';
    }
    if(binding.officeEntry){
      if(!this.gameState.getFlag('FOUND_316_SPARE_KEY'))return '在 316 門前敲門借鑰匙，或面對門向左，沿窗走到山景壁畫。右牆查哨點白色表格下有警衛的備鑰。';
      return this.gameState.getFlag('OPENED_316')?'穿過門口，走到桌燈旁邊。':'沿走廊回到掛有「316 總醫師辦公室」門牌的木門，對準門把按 E。';
    }
    if(this.step==='ZHANG_OPEN_4F'&&binding.id==='IDENTITY_4F_NURSE_STATION'){
      return '面對 409 封條，稍微低頭。玻璃下方的長方形呼叫盤亮著橘燈，對準燈按 E。也可以用靠窗的白色螢幕。';
    }
    const target=this.boundTarget?.object||this.anchor;
    const point=target?.getWorldPosition?.(new THREE.Vector3())||target?.position;
    const note=this.step==='M9'?'回到 316，從電話那側繞過前桌，走到最裡面。對右邊黑底綠字的舊終端按 E。'
      :this.step==='CHEN_4F_DESTINATION_CHECK'&&binding.id==='BED33_409_SEALED'?'找藥車旁有黃鈕的玻璃門，刷卡到 408 對面，沿玻璃牆外側走向輪椅與貼封條的 409。'
      :this.step==='CHEN_4F_DESTINATION_CHECK'&&binding.id==='IDENTITY_4F_NURSE_STATION'?'沿玻璃牆折返，從 408 對面的玻璃門刷卡回護理站，找靠窗的白色螢幕。'
      :binding.id==='IDENTITY_4F_NURSE_STATION'?'看向 409 封條，玻璃下方亮橘燈的呼叫盤按 E。也可用靠窗的白色螢幕。'
      :binding.id==='IDENTITY_SECOND_5F_NURSE_STATION'?'刷開第一道鐵門，走到第二道門再按 E，護理師會來接你。若門已開，可直接用左邊靠窗的白色螢幕。'
      :binding.id==='408C_BED_PLAQUE'?'對藥車旁亮黃鈕的玻璃門按 E。出門右轉，沿右牆越過貼封條的 409，進隔壁 408。對病人或 C 床牌按 E。'
      :binding.type==='workstation'&&this.step==='M1'?'找 316 裡左側白色螢幕的 HIS 工作站。按 E 讀卡登入，核對交班內容後按下送出。'
      :binding.id==='BED33_409_SEALED'?'出 408 左轉，繞過輪椅。靠走廊這側沿玻璃走，別進護理站。左手邊貼黃封條的門就是 409。'
      :binding.id==='316_PHONE'?'留在 316。找桌燈旁、靠桌沿的深綠色電話，對準聽筒按 E。'
      :binding.id==='CHEN_5042_LOCKBOX'?'從護理站回電梯間，找長椅旁的醫師值班室木門，查看桌下保險箱。'
      :binding.id==='4F_DUTY_PHONE'?'進入值班室，找電腦右側、靠牆的深綠色電話。'
      :binding.id==='IDENTITY_GUARD_PHONE'?'繞到警衛台側面，對準警衛身後正在響的電話按 E。'
      :binding.id==='FLOOR6_STETHOSCOPE_SEARCH'?'在半垂的燈管下，找病床左側地上的焦黑托盤。靠近後按 E。'
      :binding.id==='B2_ARCHIVE_TERMINAL'?'沿中央通道走到底，對準黑底綠字的封存終端按 E。兩側白色螢幕是查閱席。'
      :binding.id==='BED33_ASSIGNMENT'?'護理站雙扇門旁那排桌子走到底，藍綠資料夾旁是醫囑單的床位分配聯。也可先在床位板回放呼叫。'
      :binding.id==='2F_JANE_DOE_ASSESSMENT'?'從電梯出來右轉，刷卡進急診，找 208 對面的 OBS 留觀區。進門右轉到底就是 01 床。'
      :binding.id==='SECOND_2F_CCTV_DESK'?'找監控室桌面「席位 01」的螢幕。牆上六個畫面只能看歷史錄影。'
      :binding.transfer?'留在 504B 床邊，再對準 B 床按 E，接過護理師帶來的醫囑單。'
      :binding.id==='SECOND_CHEST_PATIENT'?'刷開藥車旁有黃鈕的玻璃門，沿右牆走過 509、508 到活動區。面向紙船後方那排病房，最左邊是 504，進去找 B 床。'
      :binding.receipt?'找「急診檢傷與護理站」櫃台中央、印表機前的紅頭存根。對準紙張或櫃台互動。'
      :binding.id==='ER_DOCTOR_CHARTING'?'找 OBS 留觀區正對面的 208 急診醫師診療研究室。進門後看最裡面的桌上螢幕。'
      :binding.id==='ER_NURSE_COMPUTERS'?'在急診檢傷櫃台前即可操作，不用進玻璃門。'
      :beat.review||beat.label;
    if(!point)return note;
    const {position,yaw}=this.controller;
    const x=point.x-position.x,z=point.z-position.z;
    const sector=Math.round((Math.atan2(x,-z)+yaw)*4/Math.PI);
    const direction=['正前方','右前方','右側','右後方','身後','左後方','左側','左前方'][((sector%8)+8)%8];
    return note+'　'+direction+' · 直線約 '+Math.hypot(x,z).toFixed(1)+' 公尺';
  }

  renderObjective() {
    this.panel.render();
    const beat = this.beats[this.beatIndex];
    if (!beat || !this.step) return;
    this.objectiveZone=this.worldRouter.activeZoneId;
    const evidence=this.manager.runSave.evidence;
    this.worldRouter.activeZoneInstance?.showLastCall?.(callState(evidence));
    const lead=callLead(this.worldRouter.activeZoneId,evidence);
    const search=!evidence['archive:verdict']&&leadForRoom(this.worldRouter.activeZoneId,evidence);
    const person=!['M6','M7','B2','M8','M9'].includes(this.step)&&interviewLead(this.worldRouter.activeZoneId,this.manager.currentIdentity,evidence);
    const zoneLabels = {
      first_campus_1f: '第一院區 1F',
      first_campus_2f: '第一院區 2F 急診',
      first_campus_3f: '第一院區 3F',
      first_campus_4f: '第一院區 4F',
      first_campus_8f: '第一院區 8F',
      second_campus_1f: '第二院區 1F',
      second_campus_2f: '第二院區 2F',
      second_campus_5f: '第二院區 5F',
      skybridge: '空中天橋',
      phantom_6f: '異常樓層',
      b2_archive: 'B2 封存層',
      b1_dispatch_hub: 'B1 地下救護車接駁調度室'
    };
    const binding=this.bindingFor();
    let objective, hint;
    if(this.awaitingZone==='b2_archive'){
      objective='再按一次紫色門，進入 B2 封存層';
      hint='一樓警衛台後，排煙面板所在的同一扇門。';
    }else if(this.awaitingZone&&this.worldRouter.activeZoneId==='b2_archive'){
      objective=evidence['archive:verdict']?'從 EXIT 離開 B2，回三樓 316 選姓名':'經逃生門離開 B2，前往'+zoneLabels[this.awaitingZone];
      hint='背對終端，沿中間通道走到 EXIT。離開後無法返回。';
    }else if(this.step==='M1'&&this.awaitingZone&&this.manager.currentIdentity==='ZHOU'){
      objective='前往第一院區 3F，回 316 補交班';
    }else if(this.step==='LI_ER_2005'){
      objective=this.beatIndex===0?'到急診留觀區 01 床評估新病人':'到急診電腦書寫紀錄';
    }else if(this.step==='LI_ER_0033'){
      objective=this.awaitingZone?'搭電梯到一院 2F 急診，查 00:33 的掛號':'進急診左手邊的 208，查看無名氏異常病歷';
    }else if(this.step==='LI_OUTBOUND_8F'&&this.awaitingZone){
      objective='離開急診，搭電梯到一院 8F 院史長廊，走天橋前往二院';
    }else if(this.step==='LI_316_ARCHIVE'){
      objective=this.beatIndex===0?'接收 316 索引':'接聽轉接來電';
    }else if(this.step==='LI_3F_EVIDENCE'){
      const admin=this.gameState.getFlag('ADMIN_OFFICE_ENTERED');
      const archive=this.gameState.getFlag('ARCHIVE_ROOM_ENTERED');
      objective=this.awaitingZone
        ? (this.worldRouter.activeZoneId==='b2_archive'?'離開 B2，返回 3F 行政辦公室與文史館':'前往第一院區 3F 行政辦公室與文史館')
        : admin&&archive?'回 316 辦公室':!admin?'打開行政辦公室':
          this.gameState.getFlag('ARCHIVE_ACCESS_KEY')?'打開文史館':'向行政辦公室的科秘書林佩文借文史館鑰匙';
    }else if(this.step==='M6'&&this.awaitingZone==='phantom_6f'){
      objective=['ZHANG','CHEN'].includes(this.manager.currentIdentity)?'搭一般電梯到一樓找警衛查門禁':'搭一般電梯回四樓值班室';
    }else if(this.step==='M1'&&!this.awaitingZone&&this.beatIndex>0&&this.beatIndex<6){
      const next=['','翻開值班簿，簽到並閱讀交班附註','從書桌下方活動櫃取得 HIS 登入卡','使用 HIS 工作站完成電子交班','依值班簿的附註解開電子櫃','從櫃中領取正式鑰匙與感應卡'][this.beatIndex];
      objective='完成 316 交班（可自由操作）｜'+next;
      hint={1:'打開桌上的值班簿，選「快速交班」即可直接領匙。',5:'走到牆角的綠燈電子櫃，對準金色鑰匙按 E。',2:'繞到書桌電話那一側，找桌下帶兩個把手的木抽屜。',3:'面對兩台電腦，使用左邊的白色螢幕。讀卡後按右下角「確認電子交班」。',4:'找牆角黑櫃正面的紅燈。輸入值班簿上的交班開始時間，格式為四位數。'}[this.beatIndex];
    }else if(this.step==='M1'&&!this.awaitingZone&&this.beatIndex===0){
      if(!this.gameState.getFlag('FOUND_316_SPARE_KEY')){
        objective='進入 316 總醫師辦公室';
        hint='對準門按 E 敲門借鑰匙。也可沿窗到山景畫旁的查哨點取得 316 備援鑰匙。';
      }
      else if(!this.gameState.getFlag('OPENED_316')) objective='回到 316 門口，用備援鑰匙開門';
      else objective='走進 316 辦公室，開始正式交班';
    }else{
      objective = this.awaitingZone
        ? `前往${zoneLabels[this.awaitingZone] || '下一個區域'}｜${beat.review || beat.label || ROUTE_STEPS[this.step].label}`
        : ((binding?.id||binding?.type) && binding.prompt || beat.review || beat.label);
      if(!this.awaitingZone){
        if(beat.knock409)hint='想回應敲門聲，可以靠近門口，讓手電筒照住封條（F 切換開關）。也可直接查看。';
        if(binding.id==='408C_BED_PLAQUE')hint='對藥車旁的玻璃門按 E。出門右轉，走過 409 封條，對準 408 木門按 E 開鎖。';
        if(binding.id==='IDENTITY_SECOND_5F_NURSE_STATION')hint='進入第一道鐵門後，第二道仍要刷卡。也能用靠窗的白色螢幕。';
        if(binding.id==='B2_FINAL_TERMINAL')hint='面對原終端右轉，沿黃線到正前方的覆核台。';
        else if(this.signal&&this.step==='B2')hint='看看綠色螢幕。把視線移開，再看一次。';
        if(binding?.proximityBridge)hint='到天橋中段會聽見身後的動靜。繼續往前，直到走出天橋。';
        else if(this.step==='M9')hint='找 316 右側的黑色舊終端。可比對開局地點與記憶物件，只需選姓名。';
        else if(beat.chenLockbox)hint='回五樓電梯間，長椅旁木門是醫師值班室。找桌下的四位數保險箱。';
        else if(beat.cartCheck)hint='工作車就在護理站旁。靠近查看車上的藥盒、托盤、血壓計及血氧機。';
      }
    }
    // Detours taken after reaching a task have no awaitingZone. Keep the original
    // task and name its floor so the player can get back without a new waypoint.
    const home=beat.zoneId||ROUTE_STEPS[this.step].zoneId;
    const detour=!this.awaitingZone&&home!==this.worldRouter.activeZoneId&&zoneLabels[home]&&home.includes('_campus_');
    if(detour)objective='返回'+zoneLabels[home]+'｜'+objective;
    const ward=this.objectiveZone==='first_campus_4f'&&wardLead(this.manager.runSave);
    const gallery=evidence['stairs:'+this.objectiveZone]&&!evidence['rule:gallery:'+this.objectiveZone]&&galleryReminder(this.objectiveZone,this.manager.runSave);
    const legend=legendLead(this.manager.runSave,this.objectiveZone,this.worldRouter.activeZoneInstance);
    const chalkKey=this.worldRouter.activeZoneInstance?.chalkPage?.userData.key;
    const chalk=chalkKey&&evidence['rule:secretary']&&!evidence['archive:verdict']&&!evidence['rule:chalk:'+chalkKey]&&chalkScenes[chalkKey];
    const family=this.objectiveZone==='first_campus_4f'&&familyLead(this.manager.runSave);
    // Keep route instructions, solutions and directions behind the player's hint request.
    const place=this.awaitingZone||home;
    if(this.awaitingZone&&typeof window!=='undefined'&&!document.getElementById?.('asset-loading-mask'))anticipateFloor(place);
    const desk=['316 總醫師辦公室','316 值班簿','316 活動櫃','316 HIS 工作站','316 電子櫃','316 值班鑰匙'];
    const handoff={
      M8:'身分覆核',ZHOU_1F_WARNING_CALL:'警衛台・折起的便條',ZHOU_2F_WARNING_READBACK:'檢傷櫃台・通話紀錄',
      CHEN_2F_HANDOFF_RECEIPT:'急診交接單',CHEN_3F_ROUTE_RECONCILE:'316・轉送紀錄',
      LI_3F_EVIDENCE:'行政辦公室與文史館',LI_OUTBOUND_8F:'天橋門禁',ZHANG_OUTBOUND_8F:'天橋門禁'
    };
    const note=this.step==='M1'&&desk[this.beatIndex]||binding.dutyRoomEntry&&'值班室・交班紀錄'||({
      IDENTITY_4F_NURSE_STATION:this.step==='M2'||this.step==='ZHANG_OPEN_4F'?'護理站・408C 呼叫':'護理站・接收紀錄', '408C_BED_PLAQUE':'408 C 床查房',
      BED33_409_SEALED:'409 病房封條',BED33_ASSIGNMENT:'護理站・床位分配聯',
      IDENTITY_SECOND_5F_NURSE_STATION:'護理站報到',SECOND_CHEST_PATIENT:binding.transfer?'504 B 床醫囑單':'504 B 床會診',
      '2F_JANE_DOE_ASSESSMENT':'留觀區 01 床',ER_NURSE_COMPUTERS:'檢傷櫃台存根',
      MEMORY_M5_GUARD_REST_LOG:'警衛休息室・值勤照片',SECOND_2F_CCTV_DESK:'隔壁監控室・回放機',
      B2_FINAL_TERMINAL:'覆核室原件',B2_ARCHIVE_TERMINAL:'封存終端',
      IDENTITY_HISTORY_GROUP_PHOTO:'院史長廊・1998 團隊合照',IDENTITY_4F_CLINICAL_CART:'護理站工作車',
      IDENTITY_GUARD_PHONE:'警衛台・來電',ER_DOCTOR_CHARTING:this.step==='LI_ER_0033'?'急診・00:33 掛號':'急診電腦・留觀紀錄',
      OLD_GUARD_POST:this.step==='CHEN_1F_TRANSIT_LOG'?'警衛台・跨院出入簿':'警衛台・值勤交接',
      '1F_HIDDEN_SERVICE_DOOR':beat.puzzle?'B-Panel 備援面板':'警衛台後方・工務紀錄'
    })[binding.id]||handoff[this.step]||beat.label||ROUTE_STEPS[this.step].label;
    const entry=this.step==='M6'&&this.awaitingZone?'夜間電梯・樓層顯示':binding.proximityBridge?'天橋・回程':
      [this.awaitingZone&&this.objectiveZone==='b2_archive'?'離開 B2':null,detour?'返回'+zoneLabels[place]:zoneLabels[place],this.step==='M9'?'316 簽退':
      this.step==='M1'&&this.awaitingZone?'316 補交班':note].filter(Boolean).join('・');
    this.currentObjective=entry;
    this.uiManager.updateTime?.();
    this.uiManager.renderTaskBoard('待辦任務', [
      {
        id: 'identity-route-objective',
        state: 'active',
        text:entry,card:nameCard(this.manager.runSave),from:this.worldRouter.activeZoneId,to:place,
        guide:()=>[hint,detour?'天橋連接一院八樓和二院二樓。':
          !hint&&((this.awaitingZone||(!binding.auto&&!binding.proximityBridge))&&this.taskGuide(binding,beat)||objective),family&&familyDirection(this.manager.runSave)].filter(Boolean).join('\n')
      },
      ...(this.worldRouter.activeZoneId==='first_campus_3f'&&!this.gameState.getFlag('ARCHIVE_ROOM_ENTERED')&&
        (this.gameState.getFlag('ARCHIVE_LOCKED_SEEN')||this.gameState.getFlag('ARCHIVE_ACCESS_KEY')||this.step==='ZHANG_3F_ARCHIVE'||binding.evidenceSweep)
        ?[{id:'archive-loan',state:'optional',text:this.gameState.getFlag('ARCHIVE_ACCESS_KEY')?'經過 316，前往東廊查哨點對面的文史館':'電梯廳西側行政辦公室・向科秘書林佩文借文史館鑰匙'}]:[]),
      ...(family?[{id:'ward-family',state:'optional',text:family}]:[]),
      ...(chalk?[{id:'chalk-story',state:'optional',text:chalk.place+'，翻看《'+chalk.mark+'》'}]:[]),
      ...(gallery?[{id:'gallery-rule',state:'optional',text:gallery}]:[]),
      ...(ward?[{id:'ward-mystery',state:'optional',text:ward.text}]:[]),
      ...(legend?[{id:'night-rule',state:'optional',text:legend}]:[]),
      ...(this.manager.runSave.wardTape?.stage==='done'&&!this.manager.runSave.wardTape.partner&&!this.manager.runSave.b2Entered&&person!==false?[{id:'4b-contact',state:'optional',text:'找一名願意作證的人，委託對方接應 B2'}]:[]),
      ...(search?[{id:'room-investigation',state:'optional',text:search}]:[]),
      ...(person?[{id:'night-interview',state:'optional',text:person}]:[]),
      ...(lead?[{id:'night-last-call',state:'optional',text:lead}]:[])
    ]);
  }

  async finishWard(){
    if(!this.manager.completeRouteStep('M2'))throw new Error('Ward handoff rejected');
    await this.loadCurrentStep({forceLoad:false});
    this.uiManager.showSubtitle('打卡機・第二聯',doubleShift,7800);
  }

  async completeBeat() {
    const beat = this.beats[this.beatIndex];
    if (!beat || this.busy || this.manager.runSave.runEnded) return false;

    if (this.step === 'M9') {
      this.removeInteractionTarget();
      this.controller.enabled = false;
      this.panel.openM9({ onCommit: result => this.finishEnding(result),onDefer:()=>leaveSignOut(this.controller,this.manager,this.uiManager) });
      return true;
    }

    this.busy = true;
    this.controller.enabled = false;
    this.removeInteractionTarget();

    try {
      if(beat.flag==='ZHANG_4F_SPARE_KEY_BORROWED')this.ensureWardLoan();
      else if (beat.flag) this.gameState.setFlag(beat.flag, true);
      if((this.step==='M3'&&this.beatIndex===2)||(this.step==='LI_316_ARCHIVE'&&this.beatIndex===0)){
        for(const flag of ['ER0033_SLIP_COLLECTED','M3_316_DECODED','LEGEND_ER0033_RESOLVED','ER0033_INDEX_MATCH','B2_LEGACY_SOURCE'])this.gameState.setFlag(flag,true);
        persistentMemory.rememberEvidence('M3_316_LEGACY_INDEX');
        persistentMemory.addJournalNote('ER0033_DECODED_IDENTITY_LOOP','急診收到 316 回傳的 1998-ER-0217 索引。工務識別 ENG-860214，責任醫師 MED-87，完整姓名欄受損。');
        soundManager.playComputerBeep();
      }
      if (beat.annieFlag) this.gameState.setFlag(beat.annieFlag, true);
      if (beat.cartCheck) this.gameState.setFlag('M2_CART_CHECKED',true);
      if (beat.clearFlag) this.gameState.setFlag(beat.clearFlag, false);
      if (beat.flag==='SECOND_5F_CONSULT_KEY_BORROWED' || beat.clearFlag==='SECOND_5F_CONSULT_KEY_BORROWED') {
        this.worldRouter.activeZoneInstance?.setIdentitySecondConsultKeyBorrowed?.(
          this.gameState.getFlag('SECOND_5F_CONSULT_KEY_BORROWED')
        );
      }

      if(this.step==='M2'){
        const zhang=this.manager.currentIdentity==='ZHANG';
        const reportBeat=zhang?-1:0;
        const normalBeat=zhang?0:1;
        const sealBeat=zhang?1:2;
        if(this.beatIndex===reportBeat&&reportBeat>=0&&!this.gameState.isTaskComplete('P1_4F_REPORT')){
          this.gameState.markTaskComplete('P1_4F_REPORT');
        }
        if(this.beatIndex===normalBeat&&!this.gameState.isTaskComplete('P1_NORMAL_EVENT_DONE')){
          this.gameState.markTaskComplete('P1_NORMAL_EVENT_DONE');
        }
        if(this.beatIndex===sealBeat){
          this.gameState.setFlag('FOURF_409_SEAL_CHECKED_AFTER_408C',true);
        }
      }
      if(this.step==='M4'&&this.beatIndex===this.beats.length-1){
        this.gameState.setFlag('M4_CHEST_RESOLVED',true);
      }
      if(this.step==='LI_2117_PATROL'&&this.beatIndex===this.beats.length-1){
        this.gameState.setFlag('LI_2117_ENV_DRIFT',true);
      }
      if(this.step==='M5'&&beat.label==='監視器室回放'){
        this.gameState.setFlag('M5_CCTV_RESOLVED',true);
      }
      if(this.step==='LI_316_ARCHIVE'&&this.beatIndex===1){
        this.gameState.setFlag('SECOND_CAMPUS_ACCESS',true);
        this.gameState.setFlag('BRIDGE_ACCESS',true);
        this.gameState.setFlag('SECOND_CAMPUS_OBJECTIVE_ACTIVE',true);
      }

      // Compatibility flags let the original physical doors/elevators remain the
      // actual traversal mechanism while V2 owns the narrative state.
      if(this.step==='M6'&&this.manager.currentIdentity==='ZHANG'&&this.beatIndex===0){
        this.gameState.setFlag('FLOOR6_STETHOSCOPE_FOUND',true);
        this.gameState.setFlag('FLOOR6_STETHOSCOPE_INSPECTED',true);
        this.gameState.setFlag('SIX_FLOOR_HISTORY_CONFIRMED',true);
      }
      if (this.step === 'M6' && this.beatIndex === this.beats.length - 1) {
        this.gameState.setFlag('FLOOR6_STETHOSCOPE_FOUND', true);
        this.gameState.setFlag('FLOOR6_STETHOSCOPE_INSPECTED', true);
        this.gameState.setFlag('M6_FLOOR6_RESOLVED', true);
      }
      const m7KeyBeat=this.manager.currentIdentity==='ZHANG'?1:0;
      if (this.step === 'M7' && this.beatIndex === m7KeyBeat) {
        this.gameState.setFlag('FIRST_FLOOR_GUARD_KEY', true);
        this.gameState.setFlag('HIDDEN_SERVICE_DOOR_DISCOVERED', true);
        this.worldRouter.activeZoneInstance?.syncStoryState?.();
      }
      if (this.step === 'B2' && this.beatIndex === 1) {
        this.gameState.setFlag('B2_TERMINAL_CONTACTED', true);
        this.gameState.setFlag('B2_FIRE_RECAP_SEEN', true);
        this.gameState.setFlag('RECORD_OVERWRITE_ACTIVE', true);
        if(this.manager.currentIdentity==='CHEN')this.gameState.setFlag('CHEN_B1_DISPATCH_ACCESS',true);
      }

      this.manager.recordEvidence({
        id: `route:${this.step}:${this.beatIndex}`,
        category: 'route',
        milestone: this.step,
        label: beat.label,
        source: this.worldRouter.activeZoneId,
        summary: beat.review || beat.label,
        verifiedFact: false,
        // Dialogue is perspective evidence, not a verified historical fact.
        visibleText: `${beat.label}：${beat.review || (typeof beat.lines.at(-1)==='string' ? beat.lines.at(-1) : beat.lines.at(-1)?.text || '')}`
      });

      if(this.step==='B2'&&this.beatIndex===0)this.uiManager.showSubtitle('夜班筆記','四份檔案都缺了姓名。先到主廳盡頭讀綠色終端，再沿黃線進覆核室。',5300);

      if(this.step==='M3'&&this.manager.currentIdentity==='CHEN'&&this.beatIndex===0&&this.beats.length>2){
        this.beatIndex=2;
        await this.placeBeat({forceLoad:false});
      } else if (this.beatIndex + 1 < this.beats.length) {
        this.beatIndex += 1;
        await this.placeBeat({ forceLoad: false });
      } else {
        if(this.step==='M1'){
          this.ensureIdentityDutyAccess();
          this.worldRouter.activeZoneInstance?.setIdentityDutyItemsVisible?.(false);
        }
        if(this.step==='M2'){
          await this.finishWard();
          return true;
        }
        const nextStep = this.manager.route[this.manager.route.indexOf(this.step) + 1];
        if (!this.manager.completeRouteStep(this.step)) throw new Error('Route completion rejected');
        if (nextStep) await this.loadCurrentStep({ forceLoad: false });
        if(this.step==='M7')this.uiManager.showSubtitle('從六樓帶回的紙條',returnTicket,8400);
      }
      this.onBeatCompleted?.(this.step);

      return true;
    } finally {
      this.busy = false;
      this.controller.enabled = !this.manager.runSave.runEnded && !this.uiManager.dialogueSequence;
      this.renderObjective();
    }
  }

  triggerPatientization(reason='IDENTITY_ROUTE_PATIENTIZATION'){
    if(this.manager.runSave.runEnded)return false;
    this.stopZhangArchivePressure();
    this.onEnding({type:'BAD_END',reason});
    return true;
  }

  qaInteractCurrentBeat() {
    if (this.busy || this.manager.runSave.runEnded || this.uiManager.dialogueSequence) return false;
    const beat=this.beats[this.beatIndex];
    if(beat?.chenLockbox){
      this.gameState.setFlag('CHEN_5042_LOCKBOX_OPENED',true);
      this.gameState.setFlag('CHEN_5042_PROCEDURAL_MEMORY',true);
      this.worldRouter.activeZoneInstance?.syncStoryState?.();
      void this.completeBeat();
      return true;
    }
    if(beat?.chenBadgeInspect){
      this.gameState.setFlag('CHEN_GREY_BADGE_INSPECTED',true);
      this.gameState.setFlag('CHEN_GREY_BADGE_COLLECTED',true);
      this.worldRouter.activeZoneInstance?.syncStoryState?.();
      void this.completeBeat();
      return true;
    }
    if(beat?.chenWheelchairPush){
      this.gameState.setFlag('CHEN_WHEELCHAIR_BLOCKING',false);
      this.gameState.setFlag('CHEN_WHEELCHAIR_PUSHED',true);
      this.gameState.setFlag('CHEN_WHEELCHAIR_MOTOR_MEMORY',true);
      this.worldRouter.activeZoneInstance?.setChenWheelchairBlocking?.(false);
      this.worldRouter.activeZoneInstance?.syncStoryState?.();
      void this.completeBeat();
      return true;
    }
    if(beat?.chenDispatchBadgeSwipe){
      this.gameState.setFlag('CHEN_DISPATCH_LOCKER_OPENED',true);
      this.worldRouter.activeZoneInstance?.syncStoryState?.();
      void this.completeBeat();
      return true;
    }
    const binding = this.bindingFor();
    if(binding.evidenceSweep){
      this.gameState.setFlag('ADMIN_OFFICE_ENTERED',true);
      this.gameState.setFlag('ARCHIVE_ROOM_ENTERED',true);
      void this.completeBeat();
      return true;
    }
    if(binding.dutyRoomEntry){
      this.inspect();
      return true;
    }
    if(binding.officeEntry){
      this.gameState.setFlag('FOUND_316_SPARE_KEY',true);
      this.gameState.setFlag('OPENED_316',true);
      this.m1EntryTriggered=true;
      this.inspect();
      return true;
    }
    if(binding.proximityBridge){
      this.gameState.setFlag('BRIDGE_REFLECTION_NOTICE_PENDING',false);
      this.gameState.setFlag('BRIDGE_REFLECTION_NOTICE_SEEN',true);
      this.inspect();
      return true;
    }
    if (binding.auto) {
      this.inspect();
      return true;
    }
    if(binding.passthrough){
      if(binding.completeTask&&!this.gameState.isTaskComplete(binding.completeTask)){
        this.gameState.markTaskComplete(binding.completeTask);
      }
      if(binding.completeFlag&&!this.gameState.getFlag(binding.completeFlag)){
        this.gameState.setFlag(binding.completeFlag,true);
        if(binding.completeFlag==='LOCKER_OPENED'){
          this.worldRouter.activeZoneInstance?.markLockerOpen?.(true);
        }
      }
      void this.completeBeat();
      return true;
    }
    const target = this.boundTarget?.object || this.anchor;
    if (!target) return false;
    return this.handleInteract(target.userData || target);
  }

  qaInteractionState() {
    const binding = this.bindingFor();
    return {
      step: this.step,
      beatIndex: this.beatIndex,
      awaitingZone: this.awaitingZone,
      auto: binding.auto === true,
      boundToWorldObject: !!this.boundTarget,
      contextualHitbox: !!this.anchor,
      visibleSyntheticQuestCard: this.anchor?.name?.startsWith('identity_route_event') === true,
      targetId: (this.boundTarget?.object?.userData || this.boundTarget?.object)?.id || this.anchor?.userData?.label || null
    };
  }

  async qaArriveAtAwaitingZone() {
    if (!this.awaitingZone || this.busy) return false;
    const beat = this.beats[this.beatIndex];
    const route = ROUTE_STEPS[this.step];
    const targetZone = this.awaitingZone;
    await this.prepareZone(targetZone);
    this.worldRouter.loadZone(targetZone, beat?.spawn || route?.spawn);
    await this.onArriveTargetZone();
    return true;
  }

  finishEnding(result) {
    if (!result.ok) return;
    this.stopZhangArchivePressure();
    this.removeInteractionTarget();
    this.controller.enabled = false;
    if (result.type === 'GOOD_END') {
      this.gameState.setFlag('FINAL_SUCCESS_RECAP_MANAGED', true);
      this.gameState.setFlag('GAME_COMPLETE', true);
      this.gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE', false);
      this.uiManager.updateTasks();
    }
    return this.onEnding(result);
  }
}
