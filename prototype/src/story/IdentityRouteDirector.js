import {anticipateFloor} from '../world/ZoneModules.js';
import * as THREE from 'three';
import { ROUTE_STEPS } from './IdentityRoutes.js';
import { getIdentityRouteScene } from './IdentityRouteScenes.js';
import { scriptContext, storyStep, holds } from './StoryScript.js';
import { flyleaf } from './script/shared.js';
import { PLACES, RINGING, ringsNow, cupboardLocked } from './StoryBindings.js';
import { BeatPlayer } from './BeatPlayer.js';
import { playPageSound } from './StorySounds.js';
import { setStoryFlag } from './StoryState.js';
import * as stalker from './StalkerEncounters.js';
import { claimLeads } from './Confrontation.js';
import { SideThreads } from './SideReplies.js';
import { storyAct, openBPanel } from '../ui/StoryAct.js';
import { doorFlash } from '../ui/DoorFlash.js';
import {legendLead} from './HospitalRules.js';
import {familyLead,familyDirection} from './FamilyRound.js';
import {SIDE_TIES,nightTurn} from './NightQuestions.js';
import {interviewLead} from './NightInterviews.js';
import { callLead, callState } from './LastCall.js';
import { nightSignal } from '../art/NightSignals.js';
import { nightGuardOnDuty } from './NightGuardPresence.js';
import { traceLead } from './Xiaoman.js';
import { pianoLead } from './FourHands.js';
import { upperLead } from './UpperFloors.js';
import { recall } from './TheyRemember.js';
import { WORLD_SPAWNS } from '../world/shared/WorldRoutes.js';
import { soundManager } from '../audio/SoundManager.js';
import { TapeAudio } from '../audio/TapeAudio.js';
import { M1_FLAGS, M1_TASKS, captureM1Checkpoint, restoreM1Checkpoint, firstPendingM1Beat } from '../core/M1HandoffCheckpoint.js';
import { leaveSignOut } from '../ui/IdentityLoopPanel.js';
import { DRAFTS, STRUCK_NOTES, addScar, badgeRadical, prepareSignOut, recordNote, scratchNote, shiftRound, stalkerScratches } from './CaseNotes.js';
import { restoreEarnedArchiveAccess } from '../core/ArchiveAccessRecovery.js';
import { captureStepState, finishStep, restoreStepState, replayCompletedSteps } from '../core/RouteProgressState.js';

// Why a chapter starts over. The ending code words the pages for each.
const HARD_FAILURES=Object.freeze({'unknown-record':'ER_UNVERIFIED_RECORD_PATIENTIZATION','b-panel':'M7_HISTORICAL_PROCEDURE_PATIENTIZATION'});
const copy=value=>JSON.parse(JSON.stringify(value));
/** Tonight's four drafts as pages of one folder. */
const draftPages=()=>DRAFTS.map(d=>[`${d.key}　${d.title}`,'',...d.rows,...(d.foot?['','頁尾：'+d.foot]:[])].join('\n'));

const ZONE_LABELS=Object.freeze({
  first_campus_1f:'第一院區 1F',first_campus_2f:'第一院區 2F 急診',first_campus_3f:'第一院區 3F',first_campus_4f:'第一院區 4F',first_campus_5f:'第一院區 5F',first_campus_7f:'第一院區 7F',first_campus_8f:'第一院區 8F',
  second_campus_1f:'第二院區 1F',second_campus_2f:'第二院區 2F',second_campus_5f:'第二院區 5F',
  skybridge:'空中天橋',b2_archive:'地下二樓',b1_dispatch_hub:'地下一樓'
});
// Where things stand, for the player who asks (H). Never what they are for.
const DIRECTIONS=Object.freeze({
  IDENTITY_4F_NURSE_STATION:'看向 409 封條，玻璃下方亮橘燈的呼叫盤按 E。也可用靠窗的白色螢幕。',
  IDENTITY_SECOND_5F_NURSE_STATION:'刷開第一道鐵門，走到第二道門再按 E，護理師會來接你。若門已開，可直接用左邊靠窗的白色螢幕。',
  BED33_409_SEALED:'對著藥車旁的玻璃門按 E，出去就是 408 對面，沿玻璃牆外側走。貼黃封條的門就是 409。',
  BED33_ASSIGNMENT:'護理站雙扇門旁那排桌子走到底，藍綠資料夾旁那張單子。',
  DUTY_LOG:'進 316，走到桌燈下。簿子攤在桌上。',
  credential_drawer_316:'繞到書桌電話那一側，桌下帶兩個把手的木抽屜。也可以直接用左邊的白色螢幕。',
  workstation:'316 裡左側的白色螢幕。',
  locker_316:'316 牆角的黑櫃，正面有一顆燈。',
  '316_PHONE':'桌燈旁、靠桌沿的深綠色電話。',
  GUARD_SIGN_2117:'從電梯廳繞過玻璃教室，走到後面的走廊，對準牆上白色的「夜間聯絡」板按 E。也可沿 316 門口的長廊到查哨點。',
  '4F_DUTY_PHONE':'進入值班室，電腦右側、靠牆的深綠色電話。',
  ARCHIVE_HISTORY_PHOTO_WALL:'經過 316 往查哨點走，對面就是文史館。',
  CHEN_5042_LOCKBOX:'從護理站回電梯間，長椅旁的木門是醫師值班室。看桌下。',
  CHEN_WHEELCHAIR:'值班室門外，擋在往電梯的路上。',
  IDENTITY_GUARD_PHONE:'繞到警衛台側面，警衛身後那支電話。',
  FLOOR6_STETHOSCOPE_SEARCH:'半垂的燈管下，床的左側地上。',
  B2_ARCHIVE_TERMINAL:'沿中央通道走到底，黑底綠字的螢幕。兩側白色螢幕是查閱席。',
  B2_FINAL_TERMINAL:'面對綠色螢幕向右轉，沿黃線走進隔壁的覆核室。',
  '2F_JANE_DOE_ASSESSMENT':'從電梯出來右轉，刷卡進急診，一直走進玻璃門後面的留觀區。右手邊靠牆那一排，第一床就是 01。',
  ER_DOCTOR_CHARTING:'進留觀區的玻璃門，左手邊就是 208 急診醫師診療研究室。進門後看最裡面的桌上螢幕。',
  ER_NURSE_COMPUTERS:'在急診檢傷櫃台前即可操作，不用進玻璃門。',
  ER_DESK_PHONE:'檢傷櫃台上的深綠色電話，在左邊螢幕旁。不用進玻璃門。',
  MEMORY_M5_GUARD_REST_LOG:'201 是離天橋最近的那扇門，裡面亮著黃色立燈。照片掛在立燈旁的牆上。',
  LI_GUARD_LOUNGE_CCTV_CLUE:'201 是離天橋最近的那扇門，裡面亮著黃色立燈。錄影帶在沙發前的桌上。',
  SECOND_2F_CCTV_DESK:'202 在 201 隔壁。進門看桌上「席位 01」的螢幕，牆上六格是以前的錄影。'
});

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
    this.cursor = null;       // where a beat goes on after the player had to walk
    this.anchor = null;
    this.boundTarget = null;
    this.boundInstance = null; // the build of the floor the current beat was placed on
    this.busy = false;
    this.hunting = false;     // he is chasing in the middle of a beat
    this.sound = soundManager;
    this.tape = new TapeAudio(soundManager);
    this.side = new SideThreads(this);
    this.revision = 0;
    this.autoTimer = null;
    this.awaitingZone = null;
    this.m1GateState = null;
    this.m1CheckpointReady = false;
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
  get round() { return shiftRound(this.manager); }
  scene(step) { return getIdentityRouteScene(step, this.manager.currentIdentity, { round: this.round }); }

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
      const firstBeat = this.scene(this.manager.currentRouteStep)[0];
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
      if (body) body.textContent = '四個名字都簽好了。這一班結了。';
      this.gameState.setFlag('GAME_COMPLETE', true);
    }
    this.uiManager.renderTaskBoard('夜班結束', []);
  }

  async loadCurrentStep({ forceLoad = true } = {}) {
    this.m1CheckpointReady = false;
    this.removeInteractionTarget();
    this.step = this.manager.currentRouteStep;
    const route = ROUTE_STEPS[this.step];
    this.beats = this.scene(this.step);
    this.beatIndex = 0;
    this.cursor = null;
    this.revision += 1;
    this.awaitingZone = null;
    this.tape.stop();
    // First load of this page: GameState is empty. Put back what the earlier
    // chapters of this shift left behind before any chapter-specific repair.
    const resuming = !this.progressRestored;
    if (resuming) {
      this.progressRestored = true;
      if (!restoreStepState(this.gameState, this.manager.stepState)) {
        replayCompletedSteps(this.gameState, this.manager.runSave, this.manager.route, step => this.scene(step));
      }
    }
    if (this.step === 'M1' && restoreM1Checkpoint(this.gameState, this.manager.runSave.m1HandoffCheckpoint, this.manager.runSave)) {
      this.beatIndex = firstPendingM1Beat(this.gameState, this.manager.runSave, this.beats);
    }
    // A chapter that starts over starts without the answers given in it. The handoff
    // goes on in the middle, and only the beat that was interrupted is taken back.
    if (resuming) this.rewindStory(this.beatIndex === 0 ? this.manager.stepState?.story : this.handoffMark());

    this.setNextEntry();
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
    // 謝玉琴 is in the archive tonight. Nobody has to borrow its key first.
    if(this.step==='ZHANG_3F_ARCHIVE'||this.step==='LI_3F_EVIDENCE')this.gameState.setFlag('ARCHIVE_ACCESS_KEY',true);
    if(this.manager.currentIdentity==='LI')this.gameState.setFlag('LI_2117_PATROL_ACTIVE',this.step==='LI_2117_PATROL');
    // The chair marks itself once it stands still, which can be after the next chapter was saved.
    if(this.manager.currentIdentity==='CHEN'&&this.step!=='M4'&&this.manager.runSave.evidence['route:M4:3']&&
      !this.worldRouter.activeZoneInstance?.chenChairMoving){
      this.gameState.setFlag('CHEN_WHEELCHAIR_PUSHED',true);
      this.gameState.setFlag('CHEN_WHEELCHAIR_BLOCKING',false);
    }

    if (this.step === 'M6') {
      // M6 must be reached by a real elevator hijack, never by selecting 6F.
      this.gameState.setFlag('FLOOR6_AVAILABLE', true);
      this.gameState.setFlag('M6_FLOOR6_RESOLVED', false);
    }
    if (this.step === 'M9') prepareSignOut(this.manager);

    // Chapter start is the resume point. Keep what GameState and the story hold here with the shift.
    if (this.beatIndex === 0) this.captureStory();
    this.manager.saveStepState?.(this.withStory(captureStepState(this.gameState)));

    // The evidence panel is a journal/deduction surface, not the dialogue box.
    if (!['B2', 'M9'].includes(this.step)) {
      this.panel.root?.classList.remove('visible', 'm9-open');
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
  }

  // --- What the story remembers of this chapter ------------------------------
  // Answers, notes and the scratches they cost belong to the chapter in progress
  // until it is finished. A reload or a failed chapter puts them back as they were
  // when it began. Scratches from being caught are not the script's and stay.

  storyStore(){return this.manager.runSave.story??={};}

  captureStory(){
    const run=this.manager.runSave;
    this.storyStore().stepScars=0;
    this.storyBefore=copy({flags:run.story.flags||{},notes:run.notes||[],struckNotes:run.struckNotes||[]});
  }
  withStory(state){
    const before=this.storyBefore||this.manager.stepState?.story;
    return state&&before?{...state,story:before}:state;
  }
  /** After a finished beat of 316: what a reload in the next one goes back to. */
  markHandoff(){
    const run=this.manager.runSave;
    run.story.handoff={beat:this.beatIndex+1,scars:Number(run.story.stepScars)||0,
      ...copy({flags:run.story.flags||{},notes:run.notes||[],struckNotes:run.struckNotes||[]})};
  }
  handoffMark(){
    const mark=this.manager.runSave.story?.handoff;
    return mark?.beat===this.beatIndex?mark:null;
  }
  rewindStory(before){
    const run=this.manager.runSave;
    if(!before)return false;
    const kept=Math.max(0,Number(before.scars)||0),extra=Math.max(0,(Number(run.story?.stepScars)||0)-kept);
    if(extra&&run.stalker)run.stalker.scratches=Math.max(0,stalkerScratches(run)-extra);
    run.story={...run.story,flags:copy(before.flags),stepScars:kept};
    run.notes=copy(before.notes);
    run.struckNotes=copy(before.struckNotes);
    this.manager.save?.();
    return true;
  }

  // The clock in the corner is the next entry of the duty book (shared.md 7.0).
  // It follows the script and may go back; gameTime keeps driving light and sound.
  setNextEntry(){
    const route=this.manager.route,at=route.indexOf(this.step);
    let time=null;
    for(let i=at;i>=0&&!time;i--)time=storyStep(this.manager.currentIdentity,route[i])?.time||null;
    this.gameState.nextEntry=time||ROUTE_STEPS[this.step]?.time||'17:00';
    this.uiManager.updateTime?.();
  }

  // Consequences that fall after the player has left the chapter: he signs for them.
  leaveStep(step){
    for(const {if:cond,set} of storyStep(this.manager.currentIdentity,step)?.leave||[]){
      if(!holds(cond,scriptContext(this.manager)))continue;
      for(const [flag,value] of Object.entries(set))setStoryFlag(this.manager,flag,value);
      break;
    }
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
    this.uiManager.showSubtitle('林婉真',line+next,4600);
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
    if (this.step === 'B2' && !this.manager.runSave.b2Entered) this.manager.enterB2();
    await this.placeBeat({ forceLoad: false });
    this.renderObjective();
  }

  syncAssessmentPresence(){
    // Once met he stays in the bed: through the rest of that chapter, and after it until
    // the player has left the floor. Nobody sees him go.
    const here=this.beats.slice(0,this.beatIndex+1).some(b=>b.bind?.ids?.includes('2F_JANE_DOE_ASSESSMENT'));
    if(here)this.bedsideKept=true;
    else if(this.worldRouter.activeZoneId!=='first_campus_2f')this.bedsideKept=false;
    this.worldRouter.activeZoneInstance?.setIdentityAssessmentActive?.(here||this.bedsideKept===true);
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
    this.side.tick();
    this.syncAssessmentPresence();
    if(this.uiManager.journalModal?.classList.contains('active'))return;
    if(this.busy||this.hunting||this.manager.runSave.runEnded)return;
    if(this.placeAgain())return;

    if (this.awaitingZone && this.worldRouter.activeZoneId === this.awaitingZone) {
      void this.onArriveTargetZone().catch(error => console.error('[IdentityRouteDirector] arrival binding failed', error));
      return;
    }
    if(this.step==='M1'&&!this.awaitingZone){
      const gateState=this.m1Gate();
      if(gateState!==this.m1GateState){this.m1GateState=gateState;this.renderObjective();}
      // The cupboard was opened on its own keypad. The beat goes on from there.
      if(this.cupboardAsked&&this.gameState.getFlag('LOCKER_OPENED')&&!this.uiManager.dialogueSequence&&
         !this.uiManager.lockerModal?.classList.contains('active')){
        this.cupboardAsked=false;
        this.inspect();
        return;
      }
    }
    if(this.awaitingZone||this.uiManager.dialogueSequence||!this.controller.enabled)return;
    if(this.playerThere(this.bindingFor()))this.inspect();
  }

  m1Gate(){return this.gameState.getFlag('OPENED_316')?'INSIDE':'OPEN_DOOR';}

  // Beats that begin where the player walks, not on a press.
  playerThere(binding){
    if(!binding)return false;
    const p=this.controller.position,zone=this.worldRouter.activeZoneInstance;
    if(binding.proximityBridge){
      // Middle of the bridge, coming back from the second campus.
      if(this.worldRouter.activeZoneId!=='skybridge')return false;
      this.bridgeFrom=Math.max(this.bridgeFrom||0,p.x);
      return p.x<=34&&this.bridgeFrom>=50;
    }
    if(binding.dutyRoomEntry){
      const bounds=zone?.dutyRoom?.bounds;
      if(!bounds)return false;
      const [x1,z1,x2,z2]=bounds;
      return p.x>=Math.min(x1,x2)&&p.x<=Math.max(x1,x2)&&p.z>=Math.min(z1,z2)&&p.z<=Math.max(z1,z2);
    }
    if(binding.archiveDoor){
      const door=zone?.keyedDoors?.['3F_ARCHIVE_DOOR'];
      const at=door&&this.pointOf({doorId:'3F_ARCHIVE_DOOR'});
      return !!at&&Math.hypot(at.x-p.x,at.z-p.z)<2.4;
    }
    if(binding.walk){
      const {near,away,radius}=binding.walk,at=this.pointOf(near||away);
      if(!at)return true;       // the thing is not on this floor: do not hold the story
      const metres=Math.hypot(at.x-p.x,at.z-p.z);
      return near?metres<=radius:metres>=radius;
    }
    return false;
  }

  pointOf({id,room,doorId}){
    if(room){
      const area=this.worldRouter.activeZoneInstance?.roomAreas?.find(item=>item.id===room),at=area?.corridor||area?.point;
      return at?{x:at[0],z:at[2]}:null;
    }
    const target=this.findExistingTarget({id,doorId});
    const at=target?.getWorldPosition?.(new THREE.Vector3())||target?.position;
    return at?{x:at.x,z:at.z}:null;
  }

  /** What the player has to touch, reach or wait for now. */
  bindingFor(step = this.step, index = this.beatIndex) {
    const beat=step===this.step?this.beats[index]:this.scene(step)[index];
    if(!beat)return {auto:true};
    const bind=step===this.step&&this.cursor?.at?{ids:[this.cursor.at]}:beat.bind;
    if(step===this.step&&this.cursor&&!this.cursor.at&&!bind.ids)return {auto:true};
    const prompt=PLACES[bind.ids?.[0]]?.label||beat.goal||'查看';
    if(bind.exit)return {id:'B2_ONE_WAY_EXIT',exit:true,prompt:beat.goal};
    if(bind.bridge)return {proximityBridge:true,prompt:beat.goal};
    if(bind.dutyRoom)return {dutyRoomEntry:true,prompt:beat.goal};
    if(bind.archiveDoor)return {archiveDoor:true,prompt:beat.goal};
    if(bind.walk)return {walk:bind.walk,...(bind.walk.near?.id?{id:bind.walk.near.id}:{}),prompt:beat.goal};
    if(!bind.ids)return {auto:true};
    const [first,...others]=bind.ids,typed=PLACES[first]?.type||first==='legacy_terminal_316';
    return {...(typed?{type:first}:{id:first}),also:others.filter(id=>id!=='316_PHONE'),prompt,
      ...(bind.transfer?{transfer:true}:{}),...(beat.key.startsWith('M1:')&&bind.ids.includes('DUTY_LOG')?{officeGate:true}:{})};
  }

  findExistingTarget(binding) {
    if (!binding?.id && !binding?.type && !binding?.doorId) return null;
    const list = this.worldRouter.activeZoneInstance?.interactables || this.controller.interactables || [];
    const candidates = list.filter(object => {
      const data = object?.userData || object;
      return (!binding.id || data.id === binding.id) && (!binding.type || data.type === binding.type) && (!binding.doorId || data.doorId === binding.doorId);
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

  targetPosition(beat) {
    const zone = this.worldRouter.activeZoneInstance;
    if (beat.bed) {
      const bed = zone?.bedAreas?.find(item => item.id === beat.bed);
      if (bed?.position) return new THREE.Vector3(bed.position[0], 1.15, bed.position[2]);
    }
    if (beat.room) {
      const room = zone?.roomAreas?.find(item => item.id === beat.room);
      if (room?.point) return new THREE.Vector3(room.point[0], 1.15, room.point[2]);
    }
    const spawn = WORLD_SPAWNS[beat.spawn || ROUTE_STEPS[this.step].spawn];
    if (spawn?.pos) {
      const yaw = spawn.yaw || 0;
      return new THREE.Vector3(spawn.pos[0]-Math.sin(yaw)*1.45, 1.45, spawn.pos[2]-Math.cos(yaw)*1.45);
    }
    const forward = new THREE.Vector3();
    this.worldRouter.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    return this.controller.position.clone().addScaledVector(forward, 1.5);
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
    this.bridgeFrom = 0;
    this.cupboardAsked = false;
    this.syncAssessmentPresence();
    const zone = this.boundInstance = this.worldRouter.activeZoneInstance;
    zone?.setNightGuardOnDuty?.(nightGuardOnDuty(this.step));
    if(beat.bind.ids?.includes('CHEN_WHEELCHAIR'))this.gameState.setFlag('CHEN_WHEELCHAIR_BLOCKING',true);
    // The corner can only be searched while nothing has been found there.
    if(beat.bind.ids?.includes('FLOOR6_STETHOSCOPE_SEARCH'))for(const flag of ['FLOOR6_STETHOSCOPE_FOUND','FLOOR6_STETHOSCOPE_INSPECTED'])this.gameState.setFlag(flag,false);
    if(this.step==='M1')this.prepareOffice(beat);

    const key=this.manager.currentIdentity+'/'+beat.key;
    if(!this.cursor&&ringsNow(key,beat,this.round)){
      this.gameState.setFlag('PHONE_CALL_KIND',RINGING[key]);
      this.gameState.setFlag('PHONE_ANSWERED',false);
      this.gameState.setFlag('PHONE_RING_ACTIVE',true);
      void soundManager.ensureRunning().then(ready=>{if(ready)this.syncPhoneAudio();});
    }
    zone?.syncStoryState?.();

    if(this.worldRouter.activeZoneId==='first_campus_3f'){
      zone?.setIdentityDutyItemsVisible?.(this.step==='M1'&&this.gameState.getFlag('LOCKER_OPENED')&&!this.gameState.isTaskComplete('KEY_PICKUP'));
    }
    if(this.worldRouter.activeZoneId==='first_campus_4f'){
      zone?.setIdentityWardSpareKeyBorrowed?.(this.gameState.getFlag('ZHANG_4F_SPARE_KEY_BORROWED'));
    }
    if(this.worldRouter.activeZoneId==='second_campus_5f'){
      zone?.setIdentitySecondConsultKeyBorrowed?.(this.gameState.getFlag('SECOND_5F_CONSULT_KEY_BORROWED'));
    }

    const binding = this.bindingFor();
    if(binding.proximityBridge){
      const echo=this.findExistingTarget({id:'BRIDGE_LOOP_EVENT'});
      if(echo)echo.userData.interactable=false;
    }
    if (binding.proximityBridge || binding.archiveDoor || binding.dutyRoomEntry || (binding.walk && !binding.id)) {
      this.renderObjective();
      return;
    }

    const existing = this.findExistingTarget(binding);
    if (existing) {
      const data = existing.userData || existing;
      this.boundTarget = {
        object: existing,
        originalInteractable: data.interactable,
        originalLabel: data.label
      };
      data.interactable = true;
      data.label = binding.prompt;
      // Aiming at the key itself and speaking at the station share a single loan.
      const loan=beat.set.includes('ZHANG_4F_SPARE_KEY_BORROWED')?zone?.identityWardSpareKey
        :beat.set.includes('SECOND_5F_CONSULT_KEY_BORROWED')?zone?.identitySecondConsultKey:null;
      if(loan?.visible){
        this.boundTarget.loan=loan.userData;
        loan.userData.interactable=true;
      }
      if(this.controller.currentInteractable===data)this.controller.onHoverChange?.(data);
      if(binding.id==='GUARD_SIGN_2117'){
        const board=this.findExistingTarget({id:'302_CODE_BOARD'})?.userData;
        if(board){
          this.boundTarget.patrolCopy={board,label:board.label};
          board.label='查哨板的副聯';
        }
      }
      this.signal=nightSignal(this,existing);
    } else if (binding.id || binding.type) {
      console.warn('[route] object missing, using a plain hit area', this.step, binding.id || binding.type);
      this.installContextTarget(beat, binding);
    }

    this.renderObjective();

    this.armAuto();
  }

  /** A beat that begins by itself does so a moment after everything else is out of the way. */
  armAuto() {
    if (!this.bindingFor().auto || this.waitingForBriefing) return;
    clearTimeout(this.autoTimer);
    this.autoTimer = setTimeout(() => {
      if (!this.busy && !this.hunting && !this.manager.runSave.runEnded) this.inspect();
    }, 180);
  }

  // Someone was here before the player, and used less care each time (shared.md 7.2).
  prepareOffice(beat){
    if(beat.bind.ids?.includes('locker_316')&&!cupboardLocked(this.manager)&&!this.gameState.getFlag('LOCKER_OPENED')){
      this.gameState.setFlag('LOCKER_OPENED',true);
      if(!this.gameState.isTaskComplete('LOCKER_OPENED'))this.gameState.markTaskComplete('LOCKER_OPENED');
      this.worldRouter.activeZoneInstance?.markLockerOpen?.(true);
    }
  }

  // A beat never disappears with a prop: an invisible hit area stands in for it.
  installContextTarget(beat, binding) {
    const anchor = new THREE.Mesh(new THREE.BoxGeometry(.85, 1.35, .55), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    anchor.name = `IdentityContextTarget_${this.step}_${this.beatIndex}`;
    anchor.position.copy(this.targetPosition(beat));
    anchor.userData = { type: 'identity_route_context_event', interactable: true, label: binding.prompt, step: this.step, beatIndex: this.beatIndex };
    this.worldRouter.scene.add(anchor);
    this.controller.interactables.push(anchor);
    this.anchor = anchor;
  }

  releaseBoundTarget() {
    if (!this.boundTarget) return;
    if(this.boundTarget.loan)this.boundTarget.loan.interactable=false;
    const patrol=this.boundTarget.patrolCopy;
    if(patrol)patrol.board.label=patrol.label;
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
    this.side.clear();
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
    this.anchor.material?.dispose?.();
    this.anchor = null;
  }

  // Badging through the second door is reporting in: the nurse comes over.
  meetWardNurse(doorId){
    if(this.step!=='M4'||this.beatIndex!==0||this.awaitingZone||this.busy||this.worldRouter.activeZoneId!=='second_campus_5f')return;
    if(doorId!=='second_ward_inner'&&doorId!=='second_ward_glass')return;
    this.inspect();
  }

  /**
   * A floor is built anew every time it is entered, and its things come back switched off.
   * Whoever leaves in the middle of a beat and returns finds it where they left it. Asked every
   * frame and not once at the door, so a line or an open page only puts it off.
   */
  placeAgain(){
    const zone=this.worldRouter.activeZoneInstance;
    if(!zone||zone===this.boundInstance||!this.step||this.awaitingZone)return false;
    const beat=this.beats[this.beatIndex];
    if(!beat||this.worldRouter.activeZoneId!==(beat.zoneId||ROUTE_STEPS[this.step].zoneId))return false;
    if(!this.controller.enabled||this.uiManager.dialogueSequence||
      typeof document!=='undefined'&&document.querySelector?.('.modal-overlay.active,.cutscene-overlay.active,dialog[open]'))return false;
    void this.placeBeat({forceLoad:false}).catch(error=>console.warn('[route] beat not placed again',this.step,this.beatIndex,error));
    return true;
  }

  matchesBinding(data) {
    const binding = this.bindingFor();
    if (binding.id && data?.id === binding.id) return true;
    if (binding.also?.some(id => data?.id === id || data?.type === id)) return true;
    if(data&&data===this.boundTarget?.loan)return true;
    if(data?.id==='staff:triage')return ['ER_NURSE_COMPUTERS','ER_DESK_PHONE'].includes(binding.id);
    if(data?.id==='staff:ward5')return binding.id==='IDENTITY_SECOND_5F_NURSE_STATION';
    if(data?.id==='408C_PATIENT')return binding.id==='408C_BED_PLAQUE';
    if(data?.id==='staff:watch')return binding.id==='IDENTITY_SECOND_GUARD_COFFEE'||binding.id==='SECOND_2F_CCTV_DESK';
    if(data?.id==='staff:lin')return binding.id==='IDENTITY_4F_NURSE_STATION'||binding.id==='BED33_ASSIGNMENT';
    if(data?.id==='IDENTITY_4F_NURSE_STATION'||data?.id==='IDENTITY_4F_CLINICAL_CART')return binding.id==='BED33_ASSIGNMENT';
    if(data?.id==='WARD_CALL_QL32')return binding.id==='IDENTITY_4F_NURSE_STATION'&&(this.step==='ZHANG_OPEN_4F'||this.step==='M2');
    if(binding.id==='GUARD_SIGN_2117'&&data?.id==='302_CODE_BOARD')return true;
    if (binding.transfer && data?.id==='SECOND_CHEST_TRANSFER') return true;
    if (binding.id==='BED33_409_SEALED'&&data?.doorId==='room_409') return true;
    if (binding.archiveDoor&&data?.doorId==='3F_ARCHIVE_DOOR') return true;
    if (binding.type && data?.type === binding.type) return true;
    return data?.type === 'identity_route_context_event' &&
      data?.step === this.step &&
      data?.beatIndex === this.beatIndex;
  }

  handleInteract(interactable) {
    const data = interactable?.userData || interactable;
    if (!data || this.hunting) return false;
    if (this.awaitingZone || !this.matchesBinding(data)) return this.readAgain(data) || this.side.answer(data);
    if (data.id === 'CHEN_WHEELCHAIR' &&
      this.worldRouter.activeZoneInstance?.chenWheelchairPathOccupied?.(this.controller.position, this.controller.playerRadius)) {
      this.uiManager.showSubtitle('內心', '站在這裡會擋住輪椅。繞到椅背或側面，就能把它推開。', 3200);
      return true;
    }
    const binding=this.bindingFor();
    if(binding.officeGate&&!this.gameState.getFlag('OPENED_316'))return false;
    // The cupboard wants its four digits first, on its own keypad.
    if(this.beats[this.beatIndex]?.bind.ids?.includes('locker_316')&&!this.gameState.getFlag('LOCKER_OPENED')){
      if(!cupboardLocked(this.manager))this.prepareOffice(this.beats[this.beatIndex]);
      else{
        this.cupboardAsked=true;
        this.controller.enabled=false;
        this.uiManager.openLocker();
        return true;
      }
    }
    if (!this.busy && !this.manager.runSave.runEnded) this.inspect();
    return true;
  }

  // Papers the script lets the player open again once they have been read.
  readAgain(data){
    if(this.busy||this.uiManager.dialogueSequence)return false;
    const done=this.manager.runSave.completedStoryModules;
    if(data.id==='DUTY_LOG'&&(done.includes('M1')||this.step==='M1'&&this.beatIndex>0)){
      this.uiManager.openArchiveDocument({title:'值班簿　扉頁',pages:[flyleaf.join('\n')]});
      this.controller.enabled=false;
      return true;
    }
    if(data.id==='B2_ARCHIVE_TERMINAL'&&(done.includes('B2')||this.step==='B2'&&this.gameState.getFlag('B2_FIRE_RECAP_SEEN'))){
      this.uiManager.openArchiveDocument({title:'B2 底稿',pages:draftPages()});
      this.controller.enabled=false;
      return true;
    }
    return false;
  }

  allowWorldInteraction(interactable) {
    const data = interactable?.userData || interactable;
    if (NAVIGATION_TYPES.has(data?.type)) return true;
    return !IDENTITY_STORY_CRITICAL_TYPES.has(data?.type);
  }

  // LI's ward lights dip once after the delivery slip (comfort settings respected).
  playCurrentZoneLightFlicker(){
    const lights=[];
    this.worldRouter.activeZoneInstance?.zoneGroup?.traverse(object=>{
      if(object?.isLight&&Number.isFinite(object.intensity)&&object.intensity>0)lights.push({object,intensity:object.intensity});
    });
    if(!lights.length)return;
    this.gameState.setFlag('LI_SECOND_CAMPUS_LIGHT_FLICKER_SEEN',true);
    const setFactor=factor=>lights.forEach(({object,intensity})=>{object.intensity=intensity*factor;});
    // 「突發驚嚇與閃燈」關閉或系統要求減少動態時，只暗一次、不反覆明滅。
    if(this.calmLights()){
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

  calmLights(){
    return !globalThis.document?.getElementById?.('rounds-scares')?.checked||
      !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  }
  /** ZHOU's note as it is held to the glass: read in B2, its last line scraped clean at the door. */
  memoText(){
    const pages=step=>storyStep('ZHOU',step).beats.flatMap(beat=>beat.play);
    const last=pages('M8').find(item=>item.text?.includes('把泥摳掉'))?.text.match(/「(.+)」/)?.[1]||'';
    // The middle of it was read as the marks left in the pad (M4); it is not said again down in B2.
    const plain=(step,who)=>pages(step).filter(item=>item.who===who).map(item=>item.text.replace(/^「?……|[「」]/g,'')).join('');
    return plain('B2','便條')+plain('M4','便條壓痕')+last;
  }

  // --- Playing a beat ----------------------------------------------------------

  /** The other doctor's part. Missing, switched off or broken: the words go on without him. */
  cue(id,options={}){
    try{
      const beat=this.beats[this.beatIndex];
      const {if:_if,cue:_cue,wait:_wait,...rest}=options;
      return Promise.resolve(stalker.stalkerCue?.(id,{round:this.round,identity:this.manager.currentIdentity,step:this.step,beat:beat?.id,...rest})).catch(()=>null);
    }catch(error){console.warn('[story] cue failed',id,error);return Promise.resolve(null);}
  }

  silencePhone(){
    if(!this.gameState.getFlag('PHONE_RING_ACTIVE')||!Object.values(RINGING).includes(this.gameState.getFlag('PHONE_CALL_KIND')))return;
    this.gameState.setFlag('PHONE_RING_ACTIVE',false);
    this.gameState.setFlag('PHONE_ANSWERED',true);
    this.gameState.setFlag('PHONE_CALL_KIND',null);
    soundManager.stopPhoneRing();
    // Drop the temporary prompt before the floor switches the receiver off.
    this.releaseBoundTarget();
    this.worldRouter.activeZoneInstance?.syncStoryState?.();
  }

  storyHooks(revision){
    const manager=this.manager,run=manager.runSave;
    return {
      context:()=>({...scriptContext(manager),step:this.step}),
      alive:()=>this.revision===revision&&!run.runEnded,
      flag:(id,value)=>{
        setStoryFlag(manager,id,value);
        // Round 1 only: a roll call nobody answered was answered for the player, and
        // the next shift hears about it.
        if(this.round===1&&id.endsWith('ROLLCALL_ANSWERED')){manager.metaSave.answeredForMeRound=['A','YES','true'].includes(value)?null:1;manager.save?.();}
      },
      scar:reason=>{const story=this.storyStore();story.stepScars=(Number(story.stepScars)||0)+1;addScar(manager,reason);},
      note:item=>{if(recordNote(manager,item.note,item.vars||null))this.uiManager.onNote?.(item.note);},
      strike:kind=>scratchNote(manager,STRUCK_NOTES[kind][manager.currentIdentity]),
      // One of them in a chapter says what they remember of tonight, before what the script has for them.
      remembers:page=>{
        const role=this.roleOf?.(page.speaker);
        if(!role||this.storyStore().recalled===this.step)return '';
        const line=recall(manager,role);if(line)this.storyStore().recalled=this.step;return line;
      },
      goal:goal=>{this.goalOverride=goal;},
      cue:(id,item)=>this.cue(id,item),
      act:item=>this.playAct(item),
      register:()=>this.uiManager.signDutyLog?.({earlier:Math.min(3,this.round-1)}),
      puzzle:puzzle=>openBPanel({...puzzle,onLever:()=>soundManager.playDoorLockClack()}),
      opened:flag=>{if(flag)this.gameState.setFlag(flag,true);soundManager.playDoorLockClack();},
      drafts:()=>this.openDrafts(),
      sound:page=>playPageSound(page,soundManager,this.tape),
      tape:what=>{this.tape[what]();},
      blank:()=>this.tape.chair(),
      flash:()=>doorFlash({memo:this.memoText(),calm:this.calmLights()}),
      // While he is after the player the floor belongs to them again.
      free:()=>{
        this.hunting=true;this.busy=false;this.controller.enabled=true;
        return ()=>{this.hunting=false;this.busy=true;this.controller.enabled=false;};
      }
    };
  }

  playAct(item){
    const knock=()=>void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playGlassTaps(0,[[0,1]]);});
    return storyAct({act:item.act,label:item.label,idle:item.idle||0,onPress:item.act==='knock'?knock:()=>soundManager.playClick()});
  }

  /** The B2 drafts. In the player's own hands: turned page by page, closed when they like. */
  openDrafts(){
    return new Promise(done=>this.uiManager.openArchiveDocument({title:'B2 底稿',pages:draftPages(),onClose:done}));
  }

  inspect() {
    if (this.busy || this.hunting || this.manager.runSave.runEnded) return;
    void this.playCurrentBeat().catch(error=>{
      console.error('[IdentityRouteDirector] beat failed',this.step,this.beatIndex,error);
      this.busy=false;this.hunting=false;
      this.controller.enabled=true;
      void this.placeBeat().catch(()=>{});
    });
  }

  async playCurrentBeat(){
    clearTimeout(this.autoTimer);
    const beat=this.beats[this.beatIndex];
    if(!beat)return;
    const revision=this.revision,cursor=this.cursor;
    this.silencePhone();
    document.exitPointerLock?.();
    this.busy=true;
    this.controller.enabled=false;
    if(beat.bind.ids?.includes('CHEN_WHEELCHAIR'))await this.wheelChairAside();
    const player=new BeatPlayer({ui:this.uiManager,hooks:this.storyHooks(revision)});
    const result=await player.play(beat.play,cursor?.from||0,{arrived:!!cursor?.at});
    if(this.revision!==revision)return;
    this.busy=false;
    this.cursor=null;
    if(result.stopped)return;
    if(result.failed){
      if(result.failed==='b-panel')this.playWrongPanel();
      this.triggerPatientization(HARD_FAILURES[result.failed]);
      return;
    }
    if('resume' in result){
      // The rest of the beat waits at the desk, or at the next screen the script names.
      this.cursor={from:result.resume,...(result.at?{at:result.at}:{})};
      if(result.goal)this.goalOverride=result.goal;
      this.controller.enabled=true;
      await this.placeBeat({forceLoad:false});
      return;
    }
    if(this.manager.currentIdentity==='LI'&&beat.key==='M4:3')this.playCurrentZoneLightFlicker();
    await this.completeBeat();
  }

  wheelChairAside(){
    this.worldRouter.activeZoneInstance?.syncStoryState?.();
    void soundManager.ensureRunning().then(ready=>{if(ready)soundManager.playWheelchairRattle(.16);});
  }

  playWrongPanel(){
    this.gameState.setFlag('M7_WRONG_PROCEDURE_SEEN',true);
    this.gameState.setFlag('M7_HISTORICAL_ERROR_REPLAYED',true);
    void soundManager.ensureRunning().then(ready=>{
      if(!ready)return;
      soundManager.playVentilationCollapse();
      setTimeout(()=>soundManager.playDoorLockClack(),180);
    });
  }

  taskGuide(binding,beat){
    const away=this.awaitingZone,here=this.worldRouter.activeZoneId;
    if(away&&here==='b2_archive')return '背對綠色螢幕，走回另一端的 EXIT 逃生門。對準門把按 E 離開。離開後無法返回。';
    if(away&&here==='b1_dispatch_hub')return '背對鎖櫃往回走，左手邊的牆上是後勤工務電梯。對準電梯門按 E。';
    if(away==='b2_archive')return '留在一樓警衛台後。對同一扇服務門按 E，從這裡進入 B2。';
    if(away&&here==='first_campus_2f')return '經過檢傷櫃台，出急診感應門後左轉，沿橫走廊走，電梯廳在左手邊。另一端只進不出。';
    if(away==='second_campus_5f'){
      if(here==='first_campus_8f')return '從電梯廳走玻璃展示廳右邊的走廊，天橋入口在右手邊。過橋後走右手邊櫃台旁的通道，左轉搭電梯上五樓。';
      if(here==='second_campus_2f')return '從天橋入口沿走廊到 203 值班室，走旁邊的通道到電梯，搭到五樓。';
      if(here==='skybridge')return '沿天橋走向第二院區。過橋後走右手邊櫃台旁的通道，左轉搭電梯上五樓。';
    }
    if(away){
      if(away==='phantom_6f')return this.manager.currentIdentity==='ZHOU'?'回到電梯廳，搭一般電梯到四樓。':'回到電梯廳，搭一般電梯到一樓。';
      if(here==='first_campus_4f'&&away==='first_campus_2f')return '從值班室出門左轉，或從護理站穿過雙扇門。搭電梯到二樓急診。';
      if(here==='first_campus_3f'&&away==='first_campus_4f')return '沿走廊往回走，過了玻璃教室的轉角，左手邊就是電梯廳。對著電梯門按 E，選四樓。';
      if(here==='phantom_6f')return '回到入口電梯按 E。';
      if(here==='first_campus_4f'||here==='second_campus_5f')return '從護理站穿過櫃台後方的雙扇門就到電梯。若還在病房外，先從藥車旁的玻璃門回站。';
      if(here==='skybridge')return '走向第一院區。出天橋左轉，走到橫走廊，電梯廳在右前方。';
      if(here==='first_campus_8f'&&away==='first_campus_3f')return '繞過玻璃展示廳回到電梯廳，搭到三樓找 316。';
      if(away==='first_campus_3f')return '搭電梯到第一院區三樓。';
      if(away==='b1_dispatch_hub')return '搭電梯到地下一樓。';
      return '搭電梯到'+(ZONE_LABELS[away]||'下一層')+'。';
    }
    if(binding.exit)return '背對綠色螢幕，走回另一端的 EXIT 逃生門。對準門把按 E。';
    if(binding.officeGate&&this.m1Gate()!=='INSIDE'){
      return '沿走廊找掛有「316 總醫師辦公室」門牌的木門，對準門把按 E。';
    }
    if(binding.dutyRoomEntry)return '走出護理站，穿過兩道感應門。面對電梯右轉，盡頭的木門就是醫師值班室。';
    if(binding.archiveDoor)return '從電梯廳回走廊，經過 316 往查哨點走。對面就是文史館的門。';
    if(binding.proximityBridge)return '沿天橋往第一院區走，走到中段。';
    if(binding.walk?.away)return '離開查哨板，往窗台走。';
    if(this.step==='ZHANG_OPEN_4F')return '面對 409 封條，稍微低頭。玻璃下方的長方形呼叫盤亮著橘燈，對準燈按 E。也可以用靠窗的白色螢幕。';
    const target=this.boundTarget?.object||this.anchor;
    const point=target?.getWorldPosition?.(new THREE.Vector3())||target?.position;
    const id=binding.id||binding.type;
    const note=this.step==='M9'?'從電話那側繞過前桌，走到最裡面。對右邊黑底綠字的舊終端按 E。'
      :id==='408C_BED_PLAQUE'?'對著藥車旁的玻璃門按 E。出門右轉，沿右牆越過貼封條的 409，進隔壁 408。對病人或 C 床牌按 E。'
      :id==='SECOND_CHEST_PATIENT'?(binding.transfer||this.beatIndex>1?'留在 504，對準 B 床按 E。':'打開藥車旁的玻璃門，沿右牆走過 509、508 到活動區。面向紙船後方那排病房，最左邊是 504，進去找 B 床。')
      :DIRECTIONS[id]||'';
    if(!point)return note;
    const {position,yaw}=this.controller;
    const x=point.x-position.x,z=point.z-position.z;
    const sector=Math.round((Math.atan2(x,-z)+yaw)*4/Math.PI);
    const direction=['正前方','右前方','右側','右後方','身後','左後方','左側','左前方'][((sector%8)+8)%8];
    return [note,direction+' · 直線約 '+Math.hypot(x,z).toFixed(1)+' 公尺'].filter(Boolean).join('　');
  }

  renderObjective() {
    this.panel.render();
    const beat = this.beats[this.beatIndex];
    if (!beat || !this.step) return;
    this.objectiveZone=this.worldRouter.activeZoneId;
    const evidence=this.manager.runSave.evidence;
    this.worldRouter.activeZoneInstance?.showLastCall?.(callState(evidence));
    const lead=callLead(this.worldRouter.activeZoneId,evidence),trace=traceLead(this.worldRouter.activeZoneId,this.manager.runSave),piano=pianoLead(this.worldRouter.activeZoneId,this.manager.runSave),upper=upperLead(this.worldRouter.activeZoneId,this.manager.runSave);
    const person=!['M6','M7','B2','M8','M9'].includes(this.step)&&interviewLead(this.worldRouter.activeZoneId,this.manager.currentIdentity,evidence);
    const binding=this.bindingFor();
    const home=beat.zoneId||ROUTE_STEPS[this.step].zoneId,place=this.awaitingZone||home;
    // The goal is the script's own line. A floor is named only when it is another one,
    // and never the floor the lift is about to take the player to by itself.
    const goal=this.goalOverride||beat.goal||ROUTE_STEPS[this.step].label;
    const floor=place!==this.objectiveZone&&place!=='phantom_6f'&&ZONE_LABELS[place];
    const entry=goal+(floor?'　（'+floor+'）':'');
    const detour=!this.awaitingZone&&home!==this.worldRouter.activeZoneId&&!!ZONE_LABELS[home]&&home.includes('_campus_');
    const legend=legendLead(this.manager.runSave,this.objectiveZone,this.worldRouter.activeZoneInstance);
    const family=this.objectiveZone==='first_campus_4f'&&familyLead(this.manager.runSave);
    if(this.awaitingZone&&typeof window!=='undefined'&&!document.getElementById?.('asset-loading-mask'))anticipateFloor(place);
    this.currentObjective=entry;
    this.uiManager.updateTime?.();
    this.uiManager.renderTaskBoard('待辦任務', [
      {
        id: 'identity-route-objective',
        state: 'active',
        text:entry,main:true,from:this.worldRouter.activeZoneId,to:place,
        // Route instructions and directions stay behind the player's hint request.
        guide:()=>detour?'天橋連接一院八樓和二院二樓。':(this.awaitingZone||!binding.auto)&&this.taskGuide(binding,beat)||goal
      },
      // Everything below is for the notebook. The panel shows the one step above and nothing else.
      ...[...claimLeads(this.manager,this.gameState).slice(0,2).map(text=>({id:'confront',state:'optional',text})),
      ...this.side.sync(),
      ...(family?[{id:'ward-family',state:'optional',text:family,way:familyDirection(this.manager.runSave)}]:[]),
      ...(legend?[{id:'night-rule',state:'optional',text:legend}]:[]),
      ...(person?[{id:'night-interview',state:'optional',text:person}]:[]),
      ...(trace?[{id:'seventeen',state:'optional',text:trace}]:[]),
      ...(piano?[{id:'four-hands',state:'optional',text:piano}]:[]),
      ...(upper?[{id:'upper-floors',state:'optional',text:upper}]:[]),
      ...(lead?[{id:'night-last-call',state:'optional',text:lead}]:[])].map(item=>({...item,tie:SIDE_TIES[item.id]||''}))
    ]);
  }

  // Keys, doors and props a finished beat leaves in the building.
  applyBeat(beat){
    const zone=this.worldRouter.activeZoneInstance;
    if(beat.set.includes('CHEN_WHEELCHAIR_PUSHED'))zone?.pushChenWheelchair?.();
    for(const flag of beat.set){
      if(flag==='ZHANG_4F_SPARE_KEY_BORROWED')this.ensureWardLoan();
      // The chair rolls aside by itself and marks this when it has stopped.
      else if(flag==='CHEN_WHEELCHAIR_PUSHED'&&zone?.chenChairMoving)continue;
      else this.gameState.setFlag(flag,true);
    }
    for(const flag of beat.clear)this.gameState.setFlag(flag,false);
    for(const task of beat.tasks)if(!this.gameState.isTaskComplete(task))this.gameState.markTaskComplete(task);
    if([...beat.set,...beat.clear].includes('SECOND_5F_CONSULT_KEY_BORROWED')){
      zone?.setIdentitySecondConsultKeyBorrowed?.(this.gameState.getFlag('SECOND_5F_CONSULT_KEY_BORROWED'));
    }
    if(beat.tasks.includes('KEY_PICKUP'))zone?.setIdentityDutyItemsVisible?.(false);
    zone?.syncStoryState?.();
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
    this.goalOverride = null;
    this.removeInteractionTarget();
    const step = this.step;
    let carried = false, turned = false;

    try {
      this.applyBeat(beat);
      // Written together with the journal entry: a tab closed now goes on after this beat.
      this.storyStore().at = { step, beat: this.beatIndex + 1 };
      if (step === 'M1' && this.beatIndex + 1 < this.beats.length) this.markHandoff();
      else delete this.storyStore().handoff;
      this.manager.recordEvidence({
        id: `route:${step}:${this.beatIndex}`,
        category: 'route',
        milestone: step,
        visibleText: beat.goal || ROUTE_STEPS[step].label
      });

      if (this.beatIndex + 1 < this.beats.length) {
        this.beatIndex += 1;
        await this.placeBeat({ forceLoad: false });
      } else {
        if(step==='M1'){
          this.ensureIdentityDutyAccess();
          this.worldRouter.activeZoneInstance?.setIdentityDutyItemsVisible?.(false);
        }
        finishStep(this.gameState, this.manager.currentIdentity, step);
        this.leaveStep(step);
        const nextStep = this.manager.route[this.manager.route.indexOf(step) + 1];
        if (!this.manager.completeRouteStep(step)) throw new Error('Route completion rejected');
        if (nextStep) await this.loadCurrentStep({ forceLoad: false });
        // One question is answered and the next one asked. The chapter is already saved,
        // and a beat waiting to begin by itself waits for the card.
        const turn = nextStep && nightTurn(this.manager.currentIdentity, step, nextStep);
        if (turn) { turned = true; await this.showNight(turn); }
        // The way out of B2 was the beat itself, and so was stepping into the lift on the sixth floor.
        const leave = beat.bind.exit ? this.leaveArchive : beat.bind.ids?.includes('FLOOR6_SAFE_RETURN') ? this.leaveSixthFloor : null;
        carried = !!leave;
        leave?.();
      }
      this.onBeatCompleted?.(this.step);

      return true;
    } finally {
      this.busy = false;
      if (turned && !this.awaitingZone) this.armAuto();
      // Whoever is being carried off gets their legs back on the next floor.
      if (!carried) this.controller.enabled = !this.manager.runSave.runEnded && !this.uiManager.dialogueSequence;
      this.renderObjective();
    }
  }

  /** The card must never hold the shift: without it, or if it breaks, the story goes on. */
  async showNight(turn){
    try{await this.onNight?.(turn);}catch(error){console.warn('[route] night card skipped',error);}
  }

  triggerPatientization(reason='IDENTITY_ROUTE_PATIENTIZATION'){
    if(this.manager.runSave.runEnded)return false;
    this.onEnding({type:'BAD_END',reason});
    return true;
  }

  /** Does by hand what the player would do at the current beat. For fixtures and tests. */
  qaInteractCurrentBeat() {
    if (this.busy || this.hunting || this.manager.runSave.runEnded || this.uiManager.dialogueSequence) return false;
    const beat=this.beats[this.beatIndex],binding=this.bindingFor();
    if(!beat)return false;
    if(this.step==='M1'){
      this.gameState.setFlag('FOUND_316_SPARE_KEY',true);
      this.gameState.setFlag('OPENED_316',true);
      if(beat.bind.ids?.includes('locker_316')&&!this.gameState.getFlag('LOCKER_OPENED')){
        this.gameState.setFlag('LOCKER_OPENED',true);
        this.worldRouter.activeZoneInstance?.markLockerOpen?.(true);
      }
    }
    const target = this.boundTarget?.object || this.anchor;
    if ((binding.id || binding.type) && !binding.exit && target) return this.handleInteract(target.userData || target);
    this.inspect();
    return true;
  }

  qaInteractionState() {
    const binding = this.bindingFor();
    return {
      step: this.step,
      beatIndex: this.beatIndex,
      cursor: this.cursor,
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
