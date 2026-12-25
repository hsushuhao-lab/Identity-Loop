import { WORLD_SPAWNS } from './world/shared/WorldRoutes.js';
import {inspectCall} from './story/LastCall.js';
import {readKeepsake} from './story/XiaomanKeepsakes.js';
import {guardTopic} from './story/GuardCall.js';
import {guardHandset} from './ui/GuardHandset.js';
import { aimLight } from './player/AimLight.js';
import * as THREE from 'three';
import { prepareZoneWithRetry } from './art/ZoneReadiness.js';
import { archiveReviewFiled } from './core/ArchiveReviewState.js';
import { flaskProgress } from './story/FlaskProgress.js';
import { withFlaskStory } from './story/LoadFlaskStory.js';
import { FlaskPhone } from './story/FlaskPhone.js';
import { wardReply, wardImprint } from './story/WardReply.js';
import { anonymousNarrative } from './story/IdentityPrivacy.js';
import { serviceFloors } from './story/OpenCase.js';
import { toggleCabinet } from './art/NightCabinets.js';
import {inspectCopy} from './story/CabinetCopies.js';
import {wardLead} from './story/WardTape.js';
import {talkToRoundStaff,talkToRestingGuard,talkToSecretary,readChalk,galleryEncounter,talkToWitness,onWardFloor,askAnnie,reviewArchive,compareFinds} from './ui/WardDialogue.js';
import {roomCase} from './story/NightFinds.js';
import { files as wardFiles } from './story/WardWitnesses.js';
import { interview } from './story/NightInterviews.js';
import {porterStops,talkToPorter} from './story/NightPorter.js';
import {talkToClinic} from './ui/WardDialogue.js';
import { gameState } from './core/GameState.js';
import { soundManager } from './audio/SoundManager.js';
import { floorStateManager, GamePhase } from './core/FloorStateManager.js';
import { canAccess } from './core/AccessGraph.js';
import { getMemorySequence, IDENTITY_CANDIDATES } from './story/NarrativeV22.js';
import { photoSequence, sharedAlbum, FLOOR_PHOTO_KEYS } from './story/SharedMedia.js';
import { installExploration } from './ui/ExplorationPanel.js';
import { explorePass } from './story/ExplorationFinds.js';

export function installInteractions(runtime,events) {
  const {
    identityLoopMode, exploring, identityManager, prefetchDestinationAssets, persistentMemory,
    camera, torchSwitch, controller, cinematicDirector, worldRouter, dutyEvents, uiManager,
    hospitalPanel, identityRouteDirector, sightings, hospitalCasePanel, hospitalExcursion,
    signalLedgerPanel, echoSurveyPanel, isBaseScareBlocked, goldenOpeningShock, nightThreatDirector,
    loopManager
  } = runtime;
  const {
    registerBed33Clue, trigger409PostSealKnock, startStoryPhoneCall, unlockSecondCampusAccess,
    completeM5IfReady, establishCanonicalIdentity, playB2FireRecap, revealFinal316Handoff,
    resolveAdminIdentityPuzzleIfReady
  } = events;

  let linearReady;
  function legacy(){
    return linearReady ??= import('./LinearAct1Runtime.js').then(({createLinearRuntime})=>
      createLinearRuntime(runtime,events,{completeFirstCampus4FWardReport,completeSecondCampus5FWardReport}));
  }

  // Setup Raycast Hover & Interaction
  const flaskPhone=new FlaskPhone({memory:persistentMemory,world:worldRouter,controller,ui:uiManager,sound:soundManager,
    canExplore:canInspectFlask,
    reserved:data=>gameState.getFlag('PHONE_RING_ACTIVE')||gameState.getFlag('SECOND_CAMPUS_PHONE_PENDING')||
      (identityLoopMode&&identityRouteDirector.matchesBinding(data))});
  function canInspectFlask(){
    return controller.enabled&&!uiManager.dialogueSequence&&!cinematicDirector.activeId&&!hospitalExcursion.transitioning&&
      !gameState.getFlag('M8_IDENTITY_BATTLE_ACTIVE')&&!document.querySelector('.modal-overlay.active,.cutscene-overlay.active')&&
      (!identityLoopMode||(!identityRouteDirector.busy&&!identityRouteDirector.bindingFor()?.auto&&!identityManager.runSave.runEnded&&identityRouteDirector.step!=='M8'));
  }
  const exploration=installExploration(runtime,{canInspect:canInspectFlask});
  if(sightings){
    const available=()=>!document.hidden&&!isBaseScareBlocked()&&!controller.mouseLookBlocked()&&
      !identityManager.runSave.runEnded&&!identityRouteDirector.bindingFor()?.auto&&
      !gameState.getFlag('PHONE_RING_ACTIVE')&&!gameState.getFlag('SECOND_CAMPUS_PHONE_PENDING')&&
      !flaskPhone.label&&!goldenOpeningShock.active&&!nightThreatDirector.active&&
      !uiManager.subtitleEl.classList.contains('visible')&&!document.querySelector('#mainline-pulse.visible');
    const guard=guardHandset(soundManager,uiManager,available);
    flaskPhone.cancelExtension=()=>guard.cancel();
    // Share the desk line's polling, ringer, preemption and floor changes.
    flaskPhone.updateExtension=(now,free)=>{
      const ok=free&&available();
      const near=ok&&sightings.nearby();
      guard.update(now,worldRouter.activeZoneInstance,near&&guardTopic(identityManager.runSave,near.item,near.action),ok);
    };
    gameState.addListener((event,data)=>{
      if(event==='loop_reset'||event==='flag_changed'&&data.flag==='PHONE_RING_ACTIVE'&&data.val)guard.cancel();
    });
    const before=worldRouter.beforeZoneChange;
    worldRouter.beforeZoneChange=(...args)=>{guard.cancel();before?.(...args);};
    document.getElementById('rule-prompt').addEventListener('click',()=>handleRule());
    controller.onEmptyInteract=()=>handleRule();
    controller.holdAction=target=>{
      const action=sightings.action();
      if(action?.shared)return ()=>handleRule(target,action.stop);
    };
  }
  async function listenAtGallery(){
    controller.enabled=false;
    try{
      if(await galleryEncounter(worldRouter.activeZoneId,identityManager,soundManager))sightings.breach();
    }finally{
      controller.enabled=!identityManager.runSave.runEnded&&!uiManager.dialogueSequence;
      identityRouteDirector.renderObjective();
      controller.onHoverChange(controller.currentInteractable);
    }
  }
  async function handleRule(target,stop){
    if(controller.mouseLookBlocked()||!canInspectFlask()||gameState.getFlag('PHONE_RING_ACTIVE'))return;
    controller.refreshAim();
    const action=sightings.action();
    if(!action||(target&&(controller.currentInteractable!==target||stop!==action.stop)))return;
    controller.cancelAutoMove();controller.resetInput();
    flaskPhone.cancelExtension?.();
    if(action.stop==='gallery')return listenAtGallery();
    if(action.stop==='mark'){
      sightings.listen(torchSwitch.checked);
    }else{
      controller.enabled=false;
      try{
        const violation=action.stop==='annie'
          ?await askAnnie(identityManager,soundManager)
          :await onWardFloor(identityManager,action.stop,soundManager);
        if(violation)sightings.breach();
      }finally{controller.enabled=!identityManager.runSave.runEnded&&!uiManager.dialogueSequence;}
    }
    identityRouteDirector.renderObjective();
    controller.onHoverChange(controller.currentInteractable);
  }
  controller.highlightSurface=aimLight();
  controller.onHoverChange = (interactable) => {
    if (interactable) {
      const key=interactable.id==='ADMIN_ARCHIVE_LOAN'||['key','spare_key_316','station_key'].includes(interactable.type);
      uiManager.promptEl.classList.toggle('key-pickup',key);
      const action=sightings?.action();
      const label=(interactable.id==='316_PHONE'&&flaskPhone.label)||interactable.label;
      const hint=action?.stop==='gallery'?'翻看題記，聽敲擊聲':interactable.type==='keepsake'?'紅線下有字':action?.direct?'查看守則線索':action?.shared?(controller.touchMode?'點提示細看':'長按 E 細看'):
        key?'金色鑰匙':controller.touchMode?'長按觀察':'雙擊走近';
      uiManager.showPrompt(`${controller.touchMode ? '●' : '[E]'} ${identityLoopMode?anonymousNarrative(label):label} · ${hint}`);
    } else {
      uiManager.showPrompt(null);
    }
  };

  function completeFirstCampus4FWardReport(){
    if(identityLoopMode)return false;
    if(worldRouter.activeZoneId!=='first_campus_4f')return false;
    if(!gameState.isTaskComplete('WARD_ENTRY')||gameState.isTaskComplete('P1_4F_REPORT'))return false;

    dutyEvents.complete('P1_4F_REPORT','17:15');

    if(gameState.getFlag('FAST_PATH_3F')){
      dutyEvents.complete('P1_NORMAL_EVENT_DONE','19:30');
      gameState.setFlag('FOURF_409_SEAL_CHECKED_AFTER_408C',true);
      gameState.setFlag('BED33_RESOLVED',true);
      gameState.markTaskComplete('LEGEND_BED33_RESOLVED');
      persistentMemory.addJournalNote(
        'BED33_FAST_PATH',
        '上一輪已確認 408C 的敲擊與 409 封閉狀態；這次打開 4F 感應門即完成報到，直接前往值班室接下一通電話。'
      );
      uiManager.showSubtitle(
        '晚班護理師',
        '「張醫師，感應門已刷開，算你報到了。今晚仍是滿床 32 床；照上一輪的紀錄，408C 與 409 不用再重查。」',
        4300
      );
    }else{
      uiManager.showSubtitle(
        '晚班護理師',
        '「醫師，門禁有你的刷卡紀錄，算你報到了。今晚四樓滿床。408C 又按鈴了，說隔壁有人敲牆。麻煩你現在去聽聽，409 的封條還在。」',
        5600
      );
    }

    uiManager.updateTasks();
    return true;
  }

  function completeSecondCampus5FWardReport(){
    if(identityLoopMode)return false;
    if(worldRouter.activeZoneId!=='second_campus_5f')return false;
    if(!gameState.getFlag('SECOND_CAMPUS_ACCESS')||gameState.getFlag('SECOND_CAMPUS_5F_REPORTED'))return false;

    gameState.setFlag('SECOND_CAMPUS_5F_REPORTED',true);
    persistentMemory.addJournalNote(
      'SECOND_5F_REPORT',
      '第二院區 5F：以醫師感應卡開啟病房門即完成到站報到。陳怡君，504B；李承禮總醫師已預開醫囑並預蓋章，只等值班醫師查核。'
    );
    worldRouter.activeZoneInstance?.syncStoryState?.();
    uiManager.showSubtitle(
      '第二院區護理師',
      '「門禁看到你的刷卡紀錄了，算報到完成。504B 陳怡君在等你，先去看病人。」',
      3900
    );
    uiManager.updateTasks();
    return true;
  }

  function noticeNightStation(station, inspecting=false, eastBank=false) {
    const entryId=eastBank?(station.returningBank?'night-station:bridge-return':'night-station:bridge-bank'):station.face.userData.id;
    const prior=identityManager.runSave.evidence[entryId];
    const {title,sound,line}=eastBank?station.readEastBank(identityManager.currentIdentity):station.reveal(identityManager.currentIdentity);
    if(station.kind==='ward'){
      const e=identityManager.runSave.evidence;
      if(e['ward:bed']||e['ward:desk'])station.readCall('409',e['ward:bed']?.label||'408C');
    }
    if(!prior){
      soundManager[sound]();
      identityManager.recordEvidence({id:entryId,category:'route',milestone:identityManager.currentRouteStep,visibleText:title+'｜'+line});
    }
    if(inspecting || (!prior && !uiManager.subtitleEl.classList.contains('visible'))) uiManager.showSubtitle('內心',line,6400);
  }

  controller.onInteract = async (interactable) => {
    if(runtime.stalkerEncounters?.handleInteract(interactable))return;
    flaskPhone.cancelExtension?.();
    if(interactable.type==='rain_boots'){
      if(!controller.enabled||!interactable.interactable)return;
      controller.cancelAutoMove();controller.resetInput();controller.enabled=false;
      const trace='鞋裡是乾的。鞋底黏著半張回程聯，時間是 04:09。有人用紅蠟筆把「空床」圈了起來，旁邊寫著「那為什麼叔叔要推得那麼用力？」';
      const note=sightings?readKeepsake(identityManager,'cleaner'):null;
      soundManager.playPaperSign();
      uiManager.openArchiveDocument({title:'走廊　／　小紅雨鞋',pages:[trace,...(note?.pages||[])]});
      if(note)identityRouteDirector.renderObjective();
      return;
    }
    if(sightings&&interactable.type==='keepsake'){
      if(!canInspectFlask())return;
      controller.cancelAutoMove();controller.resetInput();controller.enabled=false;
      const prop=worldRouter.activeZoneInstance.keepsakes.find(item=>item.root.userData===interactable);
      if(prop)prop.gleam.visible=false;
      soundManager.playPaperSign();
      uiManager.openArchiveDocument(readKeepsake(identityManager,interactable.keeper));
      identityRouteDirector.renderObjective();
      return;
    }
    if(sightings&&interactable===controller.currentInteractable&&sightings.action()?.stop==='annie'){
      return handleRule(interactable,'annie');
    }
    if(identityLoopMode&&!exploring&&/^(FOUND_ITEM_|NIGHT_NOTE_|CLINIC_RX$|CLINIC_CHART$)/.test(interactable.id)){
      if(!controller.enabled||uiManager.dialogueSequence||identityRouteDirector.busy||cinematicDirector.activeId)return;
      const id=interactable.id.replace(/^FOUND_ITEM_/,'found:').replace(/^NIGHT_NOTE_/,'stairs:');
      const e=identityManager.runSave.evidence;
      if(!e[id])identityManager.recordEvidence({id,category:'route',milestone:identityManager.currentRouteStep,
        visibleText:interactable.documentTitle+'　'+interactable.pages.join(' ')});
      const pairing=roomCase(id,worldRouter.activeZoneId,e);
      // A recovered item can turn the caption into a comparison. Both readers
      // offer the same short-press path to the sound behind the frame.
      const canListen=interactable.id.startsWith('NIGHT_NOTE_')&&sightings.action()?.stop==='gallery';
      if(pairing||canListen){
        controller.cancelAutoMove();controller.resetInput();controller.enabled=false;
        if(pairing){
          try{
            const choice=await compareFinds(identityManager,pairing,interactable,soundManager,canListen);
            if(choice==='listen')await listenAtGallery();
          }finally{
            controller.enabled=!identityManager.runSave.runEnded&&!uiManager.dialogueSequence;
            identityRouteDirector.renderObjective();
          }
        }else{
          uiManager.openArchiveDocument({title:interactable.documentTitle,pages:interactable.pages,onListen:listenAtGallery});
        }
        return;
      }
      identityRouteDirector.renderObjective();
    }
    if(identityLoopMode&&!exploring&&interactable.id==='B2_FINAL_TERMINAL'){
      if(!controller.enabled||identityRouteDirector.busy||uiManager.dialogueSequence||cinematicDirector.activeId)return;
      if(!gameState.getFlag('B2_FIRE_RECAP_SEEN')){
        uiManager.showSubtitle('覆核台','影像尚未送達。先到主廳最深處，對綠色的封存終端按 E。',4500);
        return;
      }
      const verdict=identityManager.runSave.evidence['archive:verdict'];
      if(verdict){
        // The verdict is the record. A closed confirmation card must not leave the chapter open.
        gameState.setFlag('B2_REVIEW_FILED',true);
        uiManager.showSubtitle('覆核台',verdict.visibleText+'　沿黃線回主廳，從 EXIT 離開。',6000);
        return;
      }
      controller.enabled=false;
      controller.resetInput();
      const result=await reviewArchive(identityManager,soundManager);
      // Esc on the confirmation card returns 'leave' after the review was already filed.
      if(archiveReviewFiled(identityManager.runSave,result))gameState.setFlag('B2_REVIEW_FILED',true);
      controller.enabled=true;
      return;
    }
    if(identityLoopMode&&!exploring&&['B2_CARBON_COPY','B2_NAME_STAMP'].includes(interactable.id)){
      const id=interactable.id==='B2_CARBON_COPY'?'archive:copy':'archive:stamp';
      if(!identityManager.runSave.evidence[id])identityManager.recordEvidence({
        id,category:'route',milestone:'B2',visibleText:interactable.documentTitle+'　'+interactable.pages.join(' ')
      });
      identityRouteDirector.renderObjective();
    }
    if(sightings&&interactable.type==='round_staff'){
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector.busy||identityManager.runSave.runEnded)return;
      if(!identityRouteDirector.awaitingZone&&identityRouteDirector.handleInteract(interactable))return;
      const id=interactable.id==='404A_PATIENT'?'bed-404':interactable.id.slice(6);
      controller.cancelAutoMove();controller.resetInput();controller.enabled=false;
      try{
        const order=id==='director'&&wardLead(identityManager.runSave)?.stop==='order';
        const violation=order?await onWardFloor(identityManager,'order',soundManager):
          await talkToRoundStaff(id,identityManager,soundManager,identityRouteDirector.bindingFor().id,hospitalCasePanel?.simulation);
        if(violation)sightings.breach();
      }finally{
        controller.enabled=!identityManager.runSave.runEnded&&!uiManager.dialogueSequence;
        identityRouteDirector.renderObjective();
      }
      return;
    }
    if(interactable.type==='ward4b_file'){
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector.busy)return;
      const stop=interactable.id.slice(3);
      const [,title,body]=wardFiles[stop];
      controller.enabled=false;
      controller.resetInput();
      if(identityLoopMode&&!exploring&&!identityManager.runSave.runEnded&&!identityManager.runSave.evidence[interactable.id]&&!identityManager.runSave.evidence['archive:verdict']){
        if(await onWardFloor(identityManager,stop,soundManager))sightings.breach();
        identityRouteDirector.renderObjective();
        controller.enabled=true;
        return;
      }
      soundManager.playPaperSign();
      uiManager.openArchiveDocument({title,pages:[body]});
      return;
    }
    if(interactable.type==='night_cabinet'){
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector?.busy)return;
      const open=toggleCabinet(worldRouter.activeZoneInstance,interactable);
      soundManager.playDoorLockClack();
      if(open&&identityLoopMode&&!exploring&&!identityManager.runSave.runEnded){
        const note=inspectCopy(interactable,identityManager);
        identityRouteDirector.renderObjective();
        uiManager.showSubtitle('櫃內的複寫紙',note,9200);
      }
      return;
    }
    if(interactable.type==='clinic_staff'&&identityLoopMode&&!exploring){
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector.busy||identityManager.runSave.runEnded)return;
      controller.enabled=false;
      controller.resetInput();
      await talkToClinic(interactable.clinicId,identityManager,soundManager);
      identityRouteDirector.renderObjective();
      controller.enabled=true;
      return;
    }
    if(!identityLoopMode&&interactable.id==='staff:watch'){
      uiManager.showSubtitle('趙志成','「找監視器？上二樓，休息室隔壁就是 202。看見空床別伸手去接。」',5400);
      return;
    }
    if(interactable.type==='rest_guard'){
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector.busy)return;
      controller.cancelAutoMove();controller.resetInput();controller.enabled=false;
      try{
        const result=await talkToRestingGuard(identityRouteDirector.step,identityManager.currentIdentity,soundManager,sightings?identityManager:null);
        if(result==='xiaoman')sightings.visit();
      }
      finally{controller.enabled=!uiManager.dialogueSequence;}
      return;
    }
    if(interactable.type==='porter'){
      if(!identityLoopMode){
        uiManager.showSubtitle('夜班推床員',porterStops[worldRouter.activeZoneId].opening,5500);
        return;
      }
      const ready=exploring?runtime.rounds?.canAct():canInspectFlask();
      if(!ready||identityManager.runSave.runEnded)return;
      controller.cancelAutoMove();controller.resetInput();controller.enabled=false;
      talkToPorter(worldRouter.activeZoneId,identityManager,uiManager,exploring?'':identityRouteDirector.currentObjective);
      return;
    }
    if(interactable.type==='secretary'||interactable.type==='chalk_page'){
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityManager.runSave.runEnded||identityRouteDirector.busy)return;
      controller.enabled=false;
      controller.resetInput();
      try{
        if(interactable.type==='secretary'){
          const result=await talkToSecretary(identityManager,gameState,identityRouteDirector.currentObjective,soundManager);
          if(result==='xiaoman')sightings.visit();
        }else if(await readChalk(identityManager,interactable.key,soundManager,worldRouter.activeZoneInstance.chalkPage)){
          sightings.breach();
        }
      }finally{
        controller.enabled=!identityManager.runSave.runEnded&&!uiManager.dialogueSequence;
        if(identityLoopMode&&!exploring)identityRouteDirector.renderObjective();
      }
      return;
    }
    if(interactable.type==='volunteer'){
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector?.busy)return;
      const zone=worldRouter.activeZoneInstance;
      const e=identityLoopMode&&!exploring?identityManager.runSave.evidence:{};
      const clue=e['call:answer']?'answer':e['call:echo']?'echo':e['call:bag']?'bag':e['rule:gallery:first_campus_1f']?'gallery':'start';
      if(zone.volunteerClue===clue){
        uiManager.showSubtitle('志工・楊阿姨','「我替你看表，你先忙。」　'+(identityRouteDirector?.currentObjective||'批價掛號在正門對面，病房電梯在警衛台旁。'),4600);
        return;
      }
      zone.volunteerClue=clue;
      const advice=clue==='gallery'&&e['rule:gallery:first_campus_1f']?.category==='route'?'「你剛才是不是點名了？整排椅子都熱了。快去看中排紅書包，別再叫她的名字。」':
        e['call:answer']?'「她認得你吹的暗號。剛才她牽著我，說要去警衛台等爸爸下班。你聽，這次只有我們兩個人的腳步。」':
        e['call:echo']?'「剛才叫到四〇九了吧？四樓沒人能來領她。你去查房時，別替那間房簽名。」':
        e['call:bag']?'「你看過書包裡那張紙了？正門對面靠牆，第二個窗口。麥克風只認她爸爸下班的哨聲。」':
        '「你還在值班吧？先別替十七號叫家屬。去看看候診椅中排的紅書包。她把爸爸下班的暗號畫在裡頭了。」';
      controller.cancelAutoMove();
      controller.enabled=false;
      uiManager.openStoryChoice({title:'志工服務台　／　楊阿姨',conversation:true,
        body:advice,primaryText:'問掛號和病房方向',secondaryText:'記住了，我去值班',
        onPrimary:()=>{
          uiManager.onTerminalClose();
          uiManager.showSubtitle('志工・楊阿姨','「掛號批價在正門對面那面牆。去病房就往警衛台走，旁邊電梯上四樓。穿過第一道門，靠右進病房，直走是護理站。」',7500);
        },
        onSecondary:()=>uiManager.onTerminalClose()
      });
      const conversation=uiManager.storyChoiceHandlers;
      zone.volunteerSpeaking=()=>uiManager.storyChoiceHandlers===conversation||
        (uiManager.subtitleEl.classList.contains('visible')&&uiManager.subtitleSpeakerEl.textContent.includes('楊阿姨'));
      return;
    }
    if(identityLoopMode&&!exploring&&controller.enabled&&!uiManager.dialogueSequence&&
       worldRouter.activeZoneId==='first_campus_4f'&&identityRouteDirector.checkWardLoan(interactable.id))return;
    if(interactable.type==='witness'&&identityLoopMode&&!exploring){
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector.busy||identityManager.runSave.runEnded)return;
      if(identityRouteDirector.matchesBinding(interactable)&&identityRouteDirector.handleInteract(interactable))return;
      controller.enabled=false;
      controller.resetInput();
      const zone=worldRouter.activeZoneId;
      const choice=await talkToWitness(zone,identityManager,soundManager);
      if(choice?.startsWith('round:')&&await onWardFloor(identityManager,choice.slice(6),soundManager))sightings.breach();
      if(choice==='xiaoman')sightings.visit();
      identityRouteDirector.renderObjective();
      if(choice==='case')interview(zone,identityManager,uiManager,soundManager,()=>identityRouteDirector.renderObjective());
      else controller.enabled=true;
      return;
    }
    if(interactable.type==='last_call'){
      if(!identityLoopMode||exploring){
        uiManager.showSubtitle('過號廣播','「十七號的家屬，請到一樓批價窗口。」叫號聲裡夾著一長一短的哨音。',4700);
        return;
      }
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||identityRouteDirector.busy||identityManager.runSave.runEnded)return;
      controller.enabled=false;
      inspectCall(interactable.id,identityManager,uiManager,soundManager,()=>identityRouteDirector.renderObjective());
      return;
    }
    if(runtime.rounds?.interact(interactable))return;
    if(interactable.type==='east_bank_sight'){
      if(!controller.enabled||uiManager.dialogueSequence||cinematicDirector.activeId||(identityLoopMode&&identityRouteDirector.busy))return;
      if(gameState.getFlag('BRIDGE_NO_LOOKBACK_RULE_ACTIVE')){
        uiManager.showSubtitle('內心','手已經搭上銅片。我還記得剛才的約定，先走完這段路。',4200);
        return;
      }
      const zone=worldRouter.activeZoneInstance,station=zone.nightStation;
      controller.facePoint(zone.bankViewPoint);
      zone.inspectEastGlass(camera);
      if(identityLoopMode)noticeNightStation(station,true,true);
      else uiManager.showSubtitle('東岸病房',station.readEastBank('LI').line,6400);
      return;
    }
    if(flaskPhone.pick(interactable))return;
    if(interactable.type==='flask_record'){
      if(!canInspectFlask())return;
      const zone=worldRouter.activeZoneInstance;
      const aimed=controller.currentInteractable===interactable;
      const dutyCall=()=>gameState.getFlag('PHONE_RING_ACTIVE')||gameState.getFlag('SECOND_CAMPUS_PHONE_PENDING');
      const alreadyRinging=dutyCall();
      void withFlaskStory(({flaskDocument})=>{
        controller.cancelAutoMove();controller.enabled=false;
        uiManager.openArchiveDocument(flaskDocument(interactable.id,identityLoopMode?identityManager.currentIdentity:null,persistentMemory,flaskProgress(persistentMemory)));
      },()=>worldRouter.activeZoneInstance===zone&&canInspectFlask()&&(alreadyRinging||!dutyCall())&&(!aimed||controller.currentInteractable===interactable),
      text=>uiManager.showSubtitle('七號寄物',text,2400));
      return;
    }
    if(interactable.type==='explore_prop'){exploration.use(interactable);return;}
    if(interactable.type==='echo_survey'){echoSurveyPanel.open(interactable.target);return;}
    if(interactable.type==='hospital_ledger'){signalLedgerPanel.open(interactable.point);return;}
    if(interactable.type==='hospital_annex'){await hospitalExcursion.travel(interactable.action);return;}
    if(interactable.type==='hospital_case'){hospitalCasePanel.open(interactable.id);return;}
    if(interactable.type==='hospital_system'&&!canInspectFlask())return;
    if(interactable.type==='hospital_system') { hospitalPanel.open(interactable.id); return; }
    if(identityLoopMode&&!exploring&&worldRouter.activeZoneId==='first_campus_4f'){
      const id=interactable.id;
      if((id==='WARD_CALL_QL32'||id==='408C_PATIENT')&&identityRouteDirector.matchesBinding(interactable)){
        if(id==='WARD_CALL_QL32')soundManager.playIntercomBurst();
        identityRouteDirector.handleInteract(interactable);
        return;
      }
      const stop=sightings.action()?.stop;
      if((id==='408C_PATIENT'&&stop==='mother')||(id==='BED33_BOARD'&&stop==='board')){
        return handleRule(interactable,stop);
      }
      const revisit=id==='408C_BED_PLAQUE'&&!identityRouteDirector.matchesBinding(interactable)&&gameState.isTaskComplete('P1_NORMAL_EVENT_DONE');
      if(interactable.type==='ward_call'||revisit||id==='night-station:ward'||(id==='BED33_BOARD'&&!identityManager.runSave.evidence['ward:desk'])){
        if(id==='night-station:ward'&&!worldRouter.activeZoneInstance.nightStation.seen)noticeNightStation(worldRouter.activeZoneInstance.nightStation);
        if(id==='BED33_BOARD')registerBed33Clue('BEDBOARD_33_409A');
        wardReply(revisit?'408C':interactable.bed,identityManager,uiManager,worldRouter.activeZoneInstance.nightStation,controller,soundManager);
        return;
      }
    }
    if(identityLoopMode&&!exploring){
      if(identityRouteDirector.handleInteract(interactable)) return;
      if(!identityRouteDirector.allowWorldInteraction(interactable)){
        const atDesk=identityRouteDirector.step==='M1'&&identityRouteDirector.beatIndex===0&&gameState.getFlag('OPENED_316');
        uiManager.showSubtitle('值班醫師',atDesk?'「站在門口看不清。再往辦公室裡走，靠近桌燈下的簿子。」':'「先把眼前這件事處理完。」',2400);
        return;
      }
    }
    console.log('Interacting with:', interactable);
    if(interactable.type==='night_station'){
      if(identityLoopMode) noticeNightStation(worldRouter.activeZoneInstance.nightStation,true);
      else uiManager.showSubtitle('值班醫師','院方留下的老設備。邊緣已經被磨亮了。',3200);
      return;
    }

    if(interactable.type==='bathroom_door'){
      const door=worldRouter.activeZoneInstance?.keyedDoors?.[interactable.doorId];
      if(door?.toggle(controller.position))soundManager.playDoorLockClack();
      return;
    }
    if (interactable.type === 'access_door') {
      const door=worldRouter.activeZoneInstance.accessDoors?.[interactable.doorId];
      if(!door)return;
      if(interactable.doorId==='SECOND_1F_HILLSIDE'){
        soundManager.playDoorLockClack();
        uiManager.showSubtitle('值班醫師','「打不開，這邊也是只進不出。」',2800);
        return;
      }
      if(door.portal){
        if(interactable.doorId==='BRIDGE_SECOND'&&gameState.getFlag('M5_BRIDGE_COMMITTED')){
          soundManager.playDoorLockClack();
          uiManager.showSubtitle('門禁','「通往第二院區的門已從另一側鎖上。繼續往第一院區走。」',3200);
          return;
        }
        if(!identityLoopMode&&['BRIDGE_ACCESS','BRIDGE_FIRST','BRIDGE_SECOND'].includes(interactable.doorId)&&!canAccess(gameState,interactable.doorId==='BRIDGE_ACCESS'?'FIRST_TO_SECOND_BRIDGE':'SECOND_TO_FIRST_BRIDGE')){
          soundManager.playDoorLockClack();
          uiManager.showSubtitle('門禁','「夜間跨院區權限尚未開啟。」',2800);
          return;
        }
        controller.enabled=false;controller.cancelAutoMove();
        uiManager.runDoorTransition(async()=>{
          await prepareZoneWithRetry(WORLD_SPAWNS[door.portal].zoneId);
          worldRouter.teleportToSpawn(door.portal);
        });
      }else{
        if(interactable.doorId==='ER_HILLSIDE'){
          soundManager.playDoorLockClack();
          uiManager.showSubtitle('門禁','「此門只進不出。」',2600);
          return;
        }
        if(interactable.doorId==='3F_ARCHIVE_DOOR'&&!gameState.getFlag('ARCHIVE_ACCESS_KEY')){
          soundManager.playClick();
          uiManager.showSubtitle('值班醫師','「到電梯廳西側行政辦公室，向林佩文借文史館鑰匙。」',3200);
          return;
        }
        if(!identityLoopMode&&!gameState.getFlag('STAFF_ACCESS_CARD')){
          soundManager.playClick();
          uiManager.showSubtitle('門禁','「需要先到 316 領取值班室鑰匙與感應卡。」',2800);
          controller.currentInteractable=null;uiManager.showPrompt(null);
          return;
        }
        const wasClosed=door.closed;
        const changed=door.toggle(controller.position);
        if(changed)soundManager.playClick();
        else uiManager.showSubtitle('門禁','請離開門幅後再關門。',2500);
        const zone=worldRouter.activeZoneInstance;
        if(door===zone.wardDoor)zone.wardGateClosed=door.closed;
        if(door===zone.dutyDoor)zone.dutyDoorClosed=door.closed;
        if(door===zone.acuteGateDoor)zone.acuteGateClosed=door.closed;

        const openedNow=changed&&wasClosed&&!door.closed;
        const isWardArrivalDoor=openedNow&&(
          door===zone.wardDoor ||
          door===zone.innerWardDoor ||
          door===zone.glassBypassDoor
        );
        if(isWardArrivalDoor){
          if(worldRouter.activeZoneId==='first_campus_4f')completeFirstCampus4FWardReport();
          if(worldRouter.activeZoneId==='second_campus_5f')completeSecondCampus5FWardReport();
          if(identityLoopMode&&!exploring)identityRouteDirector.meetWardNurse(interactable.doorId);
        }
      }
      controller.currentInteractable=null;uiManager.showPrompt(null);
    } else if (interactable.type === 'duty_door') {
      if(interactable.doorId==='room_409'){
        if(gameState.isTaskComplete('P1_NORMAL_EVENT_DONE')){
          gameState.setFlag('FOURF_409_SEAL_CHECKED_AFTER_408C',true);
          trigger409PostSealKnock();
        }
        registerBed33Clue('DOOR_409_SEALED');
        soundManager.playDoorLockClack();
        uiManager.showSubtitle('值班醫師','「409 整修封閉中……可護理站那張舊床位卡卻還寫著 409A。」',3400);
        uiManager.updateTasks();
        return;
      }
      if(interactable.doorId==='3F_ADMIN_OFFICE_DOOR'){
        const zone=worldRouter.activeZoneInstance;
        const keyedDoor=zone.keyedDoors?.[interactable.doorId];
        if(!keyedDoor)return;
        const wasClosed=keyedDoor.closed;
        const changed=keyedDoor.toggle(controller.position);
        if(changed){
          soundManager.playClick();
          if(wasClosed&&!gameState.getFlag('ADMIN_OFFICE_ENTERED')){
            gameState.setFlag('ADMIN_OFFICE_ENTERED',true);
            if(identityLoopMode&&identityRouteDirector.step==='LI_3F_EVIDENCE'){
              identityRouteDirector.renderObjective();
              uiManager.showSubtitle('值班醫師',gameState.getFlag('ARCHIVE_ROOM_ENTERED')?'「名冊和文史館的紀錄對上了。回 316。」':'「今晚的名冊上也有那個名字。先跟林佩文確認文史館的鑰匙，再去核對。」',3800);
            }else uiManager.showSubtitle('值班醫師','「行政辦公室還沒鎖。順便核對一下今晚的值勤名冊。」',3000);
          }
        }else uiManager.showSubtitle('門鎖','請先離開門幅後再關門。',2500);
        controller.currentInteractable=null;uiManager.showPrompt(null);
        return;
      }
      if(interactable.doorId==='3F_ARCHIVE_DOOR'){
        const zone=worldRouter.activeZoneInstance;
        const keyedDoor=zone.keyedDoors?.[interactable.doorId];
        if(!keyedDoor)return;
        if(!gameState.getFlag('ARCHIVE_ACCESS_KEY')){
          gameState.setFlag('ARCHIVE_LOCKED_SEEN',true);
          soundManager.playDoorLockClack();
          if(identityLoopMode&&!exploring)identityRouteDirector.renderObjective();
          uiManager.showSubtitle('文史館','鑰匙請洽電梯廳西側行政辦公室，找科秘書林佩文。',4600);
          return;
        }
        const wasClosed=keyedDoor.closed;
        const changed=keyedDoor.toggle(controller.position);
        if(changed){
          soundManager.playClick();
          if(wasClosed&&!keyedDoor.closed&&!gameState.getFlag('ARCHIVE_ROOM_ENTERED')){
            gameState.setFlag('ARCHIVE_ROOM_ENTERED',true);
            if(identityLoopMode&&!exploring)identityRouteDirector.renderObjective();
            if(identityLoopMode&&identityManager.currentRouteStep==='LI_3F_EVIDENCE'){
              uiManager.showSubtitle('內心',gameState.getFlag('ADMIN_OFFICE_ENTERED')?'「兩邊都確認過了。回 316。」':'「還差一份名冊，在電梯旁的行政辦公室。」',3200);
            }
          }
        }else uiManager.showSubtitle('門鎖','請先離開門幅後再關門。',2500);
        controller.currentInteractable=null;uiManager.showPrompt(null);
        return;
      }
      const borrowedWardSpareKey=
        identityLoopMode &&
        worldRouter.activeZoneId==='first_campus_4f' &&
        gameState.getFlag('ZHANG_4F_SPARE_KEY_BORROWED') &&
        /^room_40[1-8]$/.test(interactable.doorId||'');
      const consultDoor=identityLoopMode&&worldRouter.activeZoneId==='second_campus_5f'&&interactable.doorId==='room_504'
        ? worldRouter.activeZoneInstance.keyedDoors?.room_504 : null;
      const borrowedSecondConsultKey=consultDoor&&gameState.getFlag('SECOND_5F_CONSULT_KEY_BORROWED');
      const consultAccess=borrowedSecondConsultKey||consultDoor?.consultUnlocked;
      const sharedStorage=identityLoopMode&&worldRouter.activeZoneId==='second_campus_5f'&&interactable.doorId==='storage_STORE_ENTRY';
      if (!gameState.isTaskComplete('KEY_PICKUP') && !borrowedWardSpareKey && !consultAccess && !sharedStorage && !explorePass(identityManager,worldRouter.activeZoneId,interactable.doorId)) {
        soundManager.playClick();
        let lockLine='「這是傳統喇叭鎖，先去 316 拿值班室鑰匙與感應卡。」';
        if(worldRouter.activeZoneId==='first_campus_4f'&&interactable.doorId==='duty_room'){
          lockLine='醫師值班室要用三樓 316 電子櫃裡的值班鑰匙。護理站的備用鑰匙只開病房。';
        }else if(identityLoopMode&&identityManager.currentIdentity==='ZHANG'&&worldRouter.activeZoneId==='first_campus_4f'&&/^room_40[1-8]$/.test(interactable.doorId||'')){
          lockLine='先回護理站，對準靠窗的白色電腦螢幕按 E，向晚班護理師借病房備用鑰匙。';
        }else if(consultDoor){
          lockLine='「504 病房門鎖著。先回護理站借這次會診用的備用鑰匙。」';
        }else if(identityLoopMode&&worldRouter.activeZoneId==='second_campus_5f'&&/^room_5/.test(interactable.doorId)){
          lockLine='「會診鑰匙只開 504。回到活動區，面向紙船後方那排病房，走到最左邊的門。」';
        }
        uiManager.showSubtitle('值班醫師',lockLine,5000);
        return;
      }
      const zone=worldRouter.activeZoneInstance;
      const keyedDoor=zone.keyedDoors?.[interactable.doorId] || (interactable.doorId==='duty_room'?zone.dutyDoor:null);
      if(!keyedDoor)return;
      const wasClosed=keyedDoor.closed;
      const changed=keyedDoor.toggle(controller.position);
      // The nurse takes the key at the bedside. Closing this door does not relock it.
      if(changed&&consultAccess){
        consultDoor.consultUnlocked=true;
        if(consultDoor.closed)consultDoor.interactionData.label='喇叭鎖：開門';
      }
      if(changed)soundManager.playClick();
      else if(identityLoopMode&&!exploring&&interactable.doorId==='room_408'&&identityRouteDirector.bindingFor().id==='408C_BED_PLAQUE'){
        uiManager.showSubtitle('408C','再往房內走一步，避開門把，對著病人按 E。',3200);
      }else uiManager.showSubtitle('門鎖','請先離開門幅後再關門。',2500);
      if(keyedDoor===zone.dutyDoor)zone.dutyDoorClosed=keyedDoor.closed;
      if(!identityLoopMode&&!exploring&&changed&&wasClosed&&keyedDoor===zone.dutyDoor&&gameState.isTaskComplete('P1_NORMAL_EVENT_DONE')&&gameState.getFlag('BED33_RESOLVED')&&!gameState.isTaskComplete('P1_ER_CALL_RECEIVED')){
        dutyEvents.complete('P1_ER_CALL_RECEIVED','20:00');
        gameState.setFlag('P1_ER_CALL_ANSWERED',false);
        startStoryPhoneCall('ER_JANE_2005');
      }
      controller.currentInteractable = null;
      uiManager.showPrompt(null);
    } else if (['admin_roster_3f','admin_printer_doc_3f','admin_drawer_manual_3f'].includes(interactable.type)) {
      // FAST_PATH_3F may skip repeated handoff chores, but evidence documents must
      // remain readable on every loop. A player can trigger HANDOFF_DEFAULT before
      // ever inspecting the admin office, so loopCount alone is not evidence progress.
      const config={
        admin_roster_3f:['ADMIN_ROSTER_CHECKED','P1_ADMIN_ROSTER_CHECK'],
        admin_printer_doc_3f:['ADMIN_PRINTER_DOC_CHECKED','P1_ADMIN_PRINTER_DOC'],
        admin_drawer_manual_3f:['ADMIN_DRAWER_MANUAL_CHECKED','P1_ADMIN_DRAWER_MANUAL']
      }[interactable.type];
      const [flag,taskId]=config;
      if(!gameState.getFlag(flag)){
        gameState.setFlag(flag,true);
        gameState.markTaskComplete(taskId);
        soundManager.playPaperSign();
      }
      controller.enabled=false;
      uiManager.openArchiveDocument({title:interactable.documentTitle,pages:interactable.pages});
      resolveAdminIdentityPuzzleIfReady();
    } else if (interactable.type === 'spare_key_316') {
      if(!gameState.getFlag('FOUND_316_SPARE_KEY')){
        gameState.setFlag('FOUND_316_SPARE_KEY',true);
        gameState.markTaskComplete('FOUND_316_SPARE_KEY');
        if(interactable.targetGroup)interactable.targetGroup.visible=false;
        interactable.interactable=false;
        soundManager.playKeyPickup();
        if (identityLoopMode) {
          const observation = {
            ZHANG: '黃銅牌背面磨出一道凹痕。我用拇指把它遮住，免得刮到病人的手。',
            LI: '拿到鑰匙，我先去摸口袋裡的筆。借用人那一格很窄。我握著筆，竟寫不下第一個字。',
            ZHOU: '鑰匙取下來，牆上留了一圈淡色的印。我退了半步，剛好把空鉤和那幅山景框在一起。',
            CHEN: '我把鑰匙收進靠走廊那側的口袋，另一隻手自然空了出來，像還要扶著什麼過門。'
          }[identityManager.currentIdentity];
          identityManager.recordEvidence({id:'patrol:spare-key',category:'route',milestone:'M1',visibleText:'查哨點｜'+observation});
          uiManager.showSubtitle('內心',observation,5200);
        } else uiManager.showSubtitle('值班醫師','「警衛查哨點裡真的留了 316 的備援鑰匙。先回去開門。」',3200);
        uiManager.showPrompt(null);
      }
    } else if (interactable.type === 'office_316_door') {
      if(!gameState.getFlag('FOUND_316_SPARE_KEY')){
        soundManager.playDoorLockClack();
        if(identityLoopMode&&!exploring&&identityRouteDirector.step==='M1'){
          controller.enabled=false;
          controller.resetInput();
          uiManager.openStoryChoice({
            title:'316　／　門裡的人',conversation:true,
            body:'我敲了兩下。裡頭有人把椅子拖到門邊。\n「又忘了帶鑰匙？我這裡還有一把。別讓他們看見你拿著它。」',
            primaryText:'接過門縫下的鑰匙',secondaryText:'不接，去查哨點拿備鑰',
            onPrimary:()=>{
              gameState.setFlag('FOUND_316_SPARE_KEY',true);
              gameState.markTaskComplete('FOUND_316_SPARE_KEY');
              const spare=worldRouter.activeZoneInstance.spareKeyMesh;
              spare.userData.interactable=false;
              spare.userData.targetGroup.visible=false;
              identityManager.recordEvidence({id:'office:inside',category:'route',milestone:'M1',visibleText:'門縫下遞出一把繫著舊封條的鑰匙。金屬還是溫的。'});
              soundManager.playKeyPickup();
              uiManager.showSubtitle('門內的聲音','「開門吧。簽到簿幫你翻好了。」',3900);
              identityRouteDirector.renderObjective();
              controller.enabled=true;
            },
            onSecondary:()=>{
              uiManager.showSubtitle('門牌下的箭頭','面對木門向左，沿窗走到山景畫。鑰匙掛在右牆查哨表下。',5700);
              controller.enabled=true;
            }
          });
        }else uiManager.showSubtitle('316 總醫師辦公室','門把只轉了半圈。門牌下的小箭頭指向走廊盡頭的山景壁畫；備援鑰匙在那裡的查哨箱。',4800);
        return;
      }
      if(!gameState.getFlag('OPENED_316')){
        const opened=worldRouter.activeZoneInstance.open316Door?.();
        if(opened){
          gameState.setFlag('OPENED_316',true);
          gameState.markTaskComplete('OPENED_316');
          soundManager.playClick();
          uiManager.showSubtitle(
            '值班醫師',
            identityLoopMode
              ? '「門開了。進去 316，完成今晚的交接。」'
              : gameState.getFlag('FAST_PATH_3F')
                ? '「門開了。這些流程我已經走過，先進去接電話。」'
                : '「開了。先找值班手冊，學長應該有留下交班方式。」',
            3200
          );
        }
      }
    } else if (interactable.type === 'locker_316') {
      if(gameState.isTaskComplete('KEY_PICKUP')){
        uiManager.showSubtitle('值班醫師','「櫃子空了。鑰匙和感應卡都在我身上。」');
        return;
      }
      if(gameState.getFlag('LOCKER_OPENED')){
        uiManager.showSubtitle('值班醫師','綠燈已亮。往下看，對準金色鑰匙或藍色感應卡按 E 領取。');
        return;
      }
      if(!identityLoopMode&&!gameState.isTaskComplete('DUTY_LOG')){
        soundManager.playClick();
        uiManager.showSubtitle('值班醫師','「四位數電子鎖……先看看桌上的值班手冊有沒有寫什麼。」',3000);
        return;
      }
      controller.enabled=false;
      uiManager.openLocker();
    } else if (interactable.type === 'key') {
      if (!gameState.isTaskComplete('KEY_PICKUP')) {
        soundManager.playKeyPickup();
        gameState.markTaskComplete('KEY_PICKUP');
        const locker=worldRouter.activeZoneInstance?.lockerMesh;
        if(locker)locker.userData.label='值班櫃｜鑰匙與感應卡已領取';
        uiManager.showSubtitle('值班醫師', '「拿到值班室鑰匙與感應卡了。」');
        if (interactable.targetGroup) {
          interactable.targetGroup.visible = false;
        }
        interactable.interactable = false;
        uiManager.showPrompt(null);
        checkElevatorReady();
      }
    } else if (interactable.type === 'office_302_inspect') {
      controller.enabled=false;
      uiManager.open302Inspect();
    } else if (interactable.type === 'office_302_keypad') {
      if(gameState.getFlag('OFFICE_302_UNLOCKED')){
        worldRouter.activeZoneInstance.unlock302?.();
        return;
      }
      if(!gameState.getFlag('INTERACTED_302')){
        gameState.setFlag('INTERACTED_302',true);
        soundManager.playDoorLockClack();
        uiManager.showSubtitle('值班醫師','「鎖上了……需要四位數密碼。看來跟對面的夜間告示有關。」',3200);
      }
      controller.enabled=false;
      uiManager.open302Keypad();
    } else if (interactable.type === 'office_phone_316') {
      if(gameState.getFlag('FAST_PATH_3F')&&gameState.getFlag('PHONE_RING_ACTIVE')&&gameState.getFlag('PHONE_CALL_KIND')==='FAST_PATH_316'&&!gameState.getFlag('FAST_PATH_316_CALL_DONE')){
        gameState.setFlag('PHONE_RING_ACTIVE',false);
        gameState.setFlag('PHONE_ANSWERED',true);
        gameState.setFlag('PHONE_CALL_KIND',null);
        gameState.setFlag('FAST_PATH_316_CALL_DONE',true);
        gameState.markTaskComplete('P1_316_COMPLETE');
        gameState.markTaskComplete('DUTY_LOG');
        gameState.markTaskComplete('E_HANDOFF');
        await events.fastPathWorldPreload;
        soundManager.playClick();
        uiManager.showSubtitle('316 電話','「密碼一樣，拿了鑰匙跟感應卡後就去四樓吧。東西還在櫃子裡。」',4800);
        uiManager.updateTasks();
      }else if(gameState.getFlag('SECOND_CAMPUS_PHONE_PENDING')){
        gameState.setFlag('SECOND_CAMPUS_PHONE_PENDING',false);
        gameState.setFlag('PHONE_RING_ACTIVE',false);
        gameState.setFlag('PHONE_ANSWERED',true);
        soundManager.playClick();
        uiManager.showDialogue([{speaker:'值班醫師',text:'「……怎麼知道我在 316 辦公室？」'}],unlockSecondCampusAccess);
      }else if(gameState.getFlag('PHONE_RING_ACTIVE')&&!gameState.getFlag('PHONE_ANSWERED')){
        gameState.setFlag('PHONE_ANSWERED',true);
        gameState.setFlag('PHONE_RING_ACTIVE',false);
        soundManager.playClick();
        soundManager.duckAmbient(.18,4300);
        const loopCount=persistentMemory.data.loopCount;
        if(loopCount>0){
          const lines=['「……你還在三樓嗎？」','「嘻嘻，你還在三樓。」','「嘻嘻，你逃不掉的。」','「你又回來了。」'];
          uiManager.showSubtitle('電話',`（三秒雜音）\n${lines[Math.min(loopCount,lines.length-1)]}`,4300);
          return;
        }
        uiManager.showSubtitle('電話','（三秒雜音）\n「……你還在三樓嗎？」\n嘟——　嘟——　嘟——',4300);
      }else{
        uiManager.showSubtitle('值班醫師','「普通的院內電話。」',1800);
      }
    } else if (interactable.type === 'story_phone') {
      const callKind=gameState.getFlag('PHONE_CALL_KIND');
      if(identityLoopMode||exploring||!gameState.getFlag('PHONE_RING_ACTIVE')||!['ER_JANE_2005','NIGHT_PATROL_2115','ER_GHOST_0033'].includes(callKind))return;
      gameState.setFlag('PHONE_RING_ACTIVE',false);
      gameState.setFlag('PHONE_ANSWERED',true);
      soundManager.playClick();
      soundManager.duckAmbient(.18,4300);
      if(callKind==='ER_JANE_2005'){
        gameState.setFlag('PHONE_CALL_KIND',null);
        gameState.setFlag('P1_ER_CALL_ANSWERED',true);
        gameState.setFlag('ER_JANE_PRESENT',true);
        gameState.setGameTime('20:05');
        uiManager.showSubtitle('急診護理師',persistentMemory.data.journalNotes.some(note=>note.id==='LIU_MAINTENANCE_TAG')?'「值班醫師，劉志遠身上有燒焦與煙灰、意識混亂，麻煩精神科下來評估。」':'「值班醫師，急診有一名身分待確認的男性，身上有燒焦與煙灰、意識混亂，麻煩精神科下來評估。」',5400);
      }else if(callKind==='NIGHT_PATROL_2115'){
        gameState.setFlag('PHONE_CALL_KIND',null);
        gameState.setFlag('NIGHT_PATROL_RETURN_3F',true);
        floorStateManager.setPhase(GamePhase.NIGHT_PATROL);
        uiManager.showSubtitle('護理站','「值班醫師，三樓警衛說你剛才在查哨點少簽一個名字，21:17 前要送巡查大表。你現在立刻下去補簽。」\n值班醫師：「我？我一直在四樓值班室啊……」\n護理站：「三樓說看著你的背影走過去的。快去吧。」',7200);
      }else if(callKind==='ER_GHOST_0033'){
        gameState.setFlag('PHONE_CALL_KIND',null);
        gameState.setFlag('POST_2117_DUTY_CALL_DONE',true);
        gameState.setFlag('GHOST_REGISTRATION_ARMED',true);
        gameState.setFlag('GHOST_REGISTRATION_AVAILABLE',true);
        gameState.setGameTime('00:33');
        const roomLights=[];
        worldRouter.activeZoneInstance.zoneGroup.traverse(object=>{if(object.isPointLight)roomLights.push(object);});
        const lightPosition=new THREE.Vector3();
        roomLights.sort((a,b)=>a.getWorldPosition(lightPosition).distanceToSquared(controller.position)-b.getWorldPosition(lightPosition).distanceToSquared(controller.position));
        const practical=roomLights[0];
        if(practical){
          const brightness=practical.intensity;
          practical.intensity=brightness*.15;
          setTimeout(()=>{practical.intensity=brightness;},180);
        }
        if(roomLights[1])roomLights[1].intensity*=.4;
        uiManager.showSubtitle('急診護理師','「值班醫師，不好意思。系統裡突然多了一筆掛號資料，可是我們這邊找不到病人。你對這筆資料有印象嗎？」\n值班醫師：「我沒有印象。我下去看看病歷紀錄。」',6200);
      }else return;
      worldRouter.activeZoneInstance?.syncStoryState?.();
      uiManager.updateTasks();
    } else if (interactable.type === 'cpr_anne') {
      const stage=gameState.getFlag('ANNE_STAGE')||0;
      uiManager.showSubtitle('值班醫師',stage===0?'「CPR 訓練用假人安妮。新的，看起來還沒怎麼用過。」':'「……剛才它是這個方向嗎？」',2600);
    } else if (interactable.type === 'duty_log') {
      if(!gameState.getFlag('OPENED_316'))return;
      controller.enabled = false;
      uiManager.openDutyLog();
      checkElevatorReady();
    } else if (interactable.type === 'credential_drawer_316') {
      if(!gameState.getFlag('OPENED_316'))return;
      if(!gameState.getFlag('HIS_CREDENTIALS')){
        gameState.setFlag('HIS_CREDENTIALS',true);
        gameState.markTaskComplete('HIS_CREDENTIALS_FOUND');
        soundManager.playPaperSign();
      }
      controller.enabled=false;
      uiManager.openArchiveDocument({title:interactable.documentTitle,pages:interactable.pages});
    } else if (interactable.type === 'legacy_terminal_316') {
      if(!gameState.getFlag('ER0033_SLIP_COLLECTED')){
        uiManager.showSubtitle('316 舊資料終端','「ARCHIVE CLIENT｜目前沒有待查的舊索引。」',2600);
        return;
      }
      if(identityLoopMode){
        if(gameState.getFlag('M3_316_DECODED')){
          uiManager.showSubtitle('316 舊資料終端','「1998-ER-0217｜工務識別 ENG-860214｜責任醫師員編前綴 MED-87｜完整姓名欄受損。」',3600);
          return;
        }
        gameState.setFlag('M3_316_DECODED',true);
        gameState.setFlag('LEGEND_ER0033_RESOLVED',true);
        gameState.setFlag('ER0033_INDEX_MATCH',true);
        gameState.setFlag('B2_LEGACY_SOURCE',true);
        persistentMemory.rememberEvidence('M3_316_LEGACY_INDEX');
        persistentMemory.addJournalNote('ER0033_DECODED_IDENTITY_LOOP','316 舊終端解出 1998-ER-0217：工務識別 ENG-860214；責任醫師員編前綴 MED-87，完整姓名欄受損。');
        soundManager.playComputerBeep();
        uiManager.showSubtitle('316 舊資料終端','「ARCHIVE LINK ESTABLISHED｜1998-ER-0217｜ENG-860214｜RESPONSIBLE PHYSICIAN: MED-87••••／NAME FIELD CORRUPTED。」',5200);
        return;
      }
      if(gameState.getFlag('M3_316_DECODED')){
        uiManager.showSubtitle('316 舊資料終端','「1998-ER-0217｜病人：劉志遠／ENG-860214｜責任醫師員編前綴 MED-87｜姓氏：張。」',3600);
        return;
      }
      gameState.setFlag('M3_316_DECODED',true);
      gameState.setFlag('LEGEND_ER0033_RESOLVED',true);
      gameState.setFlag('ER0033_INDEX_MATCH',true);
      persistentMemory.resolveLegend('er0033');
      persistentMemory.setTrueNameFragment('frag_surname','張');
      persistentMemory.addJournalNote('ER0033_DECODED','316 舊終端解出劉志遠／ENG-860214 的 1998-ER-0217：責任醫師員編以 MED-87 開頭，姓氏是「張」。');
      if(gameState.getFlag('TIME_PROOF_FRAGMENT')){
        gameState.setFlag('TIME_PROOF',true);
        persistentMemory.setProof('time',true);
      }
      gameState.setFlag('SECOND_CAMPUS_PHONE_PENDING',true);
      gameState.setFlag('PHONE_ANSWERED',false);
      gameState.setFlag('PHONE_RING_ACTIVE',true);
      gameState.setFlag('B2_LEGACY_SOURCE',true);
      soundManager.startPhoneRing();
      uiManager.showSubtitle('316 舊資料終端','「1998-ER-0217｜病人：劉志遠／ENG-860214｜責任醫師：張○○｜員編前綴：MED-87。」\n\n終端機停止後，桌上的院內電話立刻響起。',5200);
    } else if (interactable.type === 'workstation') {
      if(gameState.getFlag('M8_IDENTITY_BATTLE_ACTIVE')&&gameState.getFlag('B2_FIRE_RECAP_SEEN')&&worldRouter.activeZoneId==='first_campus_3f'){
        revealFinal316Handoff({deferred:gameState.getFlag('B2_HISTORY_FALLBACK_ACTIVE')});
        return;
      }
      controller.enabled = false;
      uiManager.openWorkstation();
      if(!gameState.getFlag('HIS_CREDENTIALS')){
        uiManager.showSubtitle('值班醫師','「但是我沒有帳號密碼……」',2800);
      }
      checkElevatorReady();
    } else if (interactable.type === 'identity_floor_photo') {
      controller.enabled=false;
      uiManager.openMemorySequence(photoSequence(FLOOR_PHOTO_KEYS[interactable.photoCell],identityManager.currentIdentity));
    } else if (interactable.type === 'identity_photo') {
      controller.enabled=false;
      const key=interactable.photoKey||(interactable.id==='IDENTITY_HISTORY_GROUP_PHOTO'?'group':'reflection');
      uiManager.openMemorySequence(photoSequence(key,identityManager.currentIdentity));
    } else if (interactable.type === 'memory_evidence') {
      const sequence=getMemorySequence(interactable.memoryId);
      if(!sequence)return;
      if(identityLoopMode){
        controller.enabled=false;uiManager.openMemorySequence(sequence);return;
      }
      persistentMemory.rememberEvidence(sequence.id);
      if(sequence.id==='M1_ADMIN_DUTY_PHOTO')gameState.setFlag('B2_ADMIN_SOURCE',true);
      if(sequence.id==='M1_ARCHIVE_6F_ALBUM')gameState.setFlag('B2_HISTORY_SOURCE',true);
      if(sequence.id==='M6_6F_PLAYBACK')gameState.setFlag('SIX_FLOOR_HISTORY_CONFIRMED',true);
      controller.enabled=false;
      uiManager.openMemorySequence(sequence);
    } else if (interactable.type === 'era_poster') {
      controller.enabled=false;
      uiManager.openPoster(interactable.posterData);
    } else if (interactable.type === 'er_nurse_computer') {
      uiManager.showSubtitle('值班醫師','「這個電腦是護理師專用，請醫師用醫師診療室專用電腦。」',3600);
    } else if (interactable.type === 'archive_document') {
      controller.enabled = false;
      if(identityLoopMode&&['SECOND_GUARD_PHOTO_ALBUM','ARCHIVE_HISTORY_PHOTO_WALL'].includes(interactable.id)){
        const guard=interactable.id==='SECOND_GUARD_PHOTO_ALBUM';
        const required=identityManager.currentIdentity==='ZHANG'&&identityManager.currentRouteStep===(guard?'ZHANG_SECOND_CAMPUS_SECURITY':'ZHANG_3F_ARCHIVE');
        const onRead=required?()=>{
          const flag=guard?'ZHANG_GUARD_ALBUM_REVIEWED':'ARCHIVE_HISTORY_WALL_REVIEWED';
          gameState.setFlag(flag,true);
          persistentMemory.addJournalNote(flag,guard?'已翻閱警衛台舊相簿。下一步向警衛核對現場。':'已逐頁檢視院史影像。下一步核對封存名錄。');
          uiManager.updateTasks();
        }:null;
        uiManager.openMemorySequence(sharedAlbum(interactable.id,identityManager.currentIdentity),null,onRead);
        return;
      }
      const archiveComplete=interactable.id==='ARCHIVE_PERSONNEL_1998'
        ? ()=>{
            gameState.setFlag('HISTORY_PERSONNEL_PROFILES_REVIEWED',true);
            gameState.setFlag('ARCHIVE_PERSONNEL_OBJECTIVE',false);
            if(gameState.getFlag('B2_EXITED_PERMANENTLY'))gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE',true);
            persistentMemory.addJournalNote('ARCHIVE_PERSONNEL_REVIEWED','完成 1998 夜班核心人員名錄七頁核對。返回 316，以正確權限阻止紀錄覆寫。');
            uiManager.updateTasks();
          }
        : interactable.id==='ARCHIVE_HISTORY_PHOTO_WALL'
          ? ()=>{
              gameState.setFlag('ARCHIVE_HISTORY_WALL_REVIEWED',true);
              persistentMemory.addJournalNote('ARCHIVE_HISTORY_WALL_REVIEWED','已核對文史館院史影像牆；下一步查看 1998 夜班核心人員名錄。');
              uiManager.updateTasks();
            }
          : interactable.id==='SECOND_GUARD_PHOTO_ALBUM'
            ? ()=>{
                gameState.setFlag('ZHANG_GUARD_ALBUM_REVIEWED',true);
                persistentMemory.addJournalNote('ZHANG_GUARD_ALBUM_REVIEWED','已翻閱第二院區警衛台舊相簿：捲袖白袍、黑咖啡與 2F 監控室提示。');
                uiManager.updateTasks();
              }
            : null;
      uiManager.openArchiveDocument({title:interactable.documentTitle,pages:interactable.pages,onComplete:archiveComplete});
      gameState.addEvidence(1);
      if(interactable.id?.startsWith('ADMIN_'))gameState.setFlag('B2_ADMIN_SOURCE',true);
      if(interactable.id?.startsWith('ARCHIVE_'))gameState.setFlag('B2_HISTORY_SOURCE',true);
      if(interactable.id==='ARCHIVE_UNINDEXED_HANDOFF'&&gameState.getFlag('ARCHIVE_OBJECTIVE')){
        gameState.markTaskComplete('ARCHIVE_CLUE_FOUND');
        gameState.setFlag('ARCHIVE_CLUE_FOUND',true);
        gameState.setFlag('ANNE_STAGE',2);
        gameState.setFlag('GUARD_FUTURE_ENTRY',true);
        gameState.setFlag('HOOK_409_ZERO_ROOM',true);
        registerBed33Clue('ARCHIVE_0409');
        persistentMemory.learnCode('code_0217');
        persistentMemory.learnCode('code_0316');
        gameState.setFlag('HOOK_0316_COMMAND_POINT',true);
        gameState.setFlag('HOOK_1F_HIDDEN_DOOR',true);
        gameState.setFlag('HOOK_0217',true);
        floorStateManager.setPhase(GamePhase.AFTER_ARCHIVE);
        worldRouter.activeZoneInstance?.applyGamePhase?.(GamePhase.AFTER_ARCHIVE,gameState);
        worldRouter.activeZoneInstance?.syncHorrorState?.();
      }
    } else if (interactable.type === 'bed33_board') {
      registerBed33Clue('BEDBOARD_33_409A');
      controller.enabled=false;
      uiManager.openArchiveDocument({title:interactable.documentTitle,pages:interactable.pages});
    } else if (interactable.type === 'bed33_his_status') {
      registerBed33Clue('HIS_409_CLOSED');
      controller.enabled=false;
      uiManager.openArchiveDocument({title:interactable.documentTitle,pages:interactable.pages});
    } else if (interactable.type === 'bed33_409_sealed') {
      if(gameState.isTaskComplete('P1_NORMAL_EVENT_DONE')){
        gameState.setFlag('FOURF_409_SEAL_CHECKED_AFTER_408C',true);
        trigger409PostSealKnock();
      }
      registerBed33Clue('DOOR_409_SEALED');
      uiManager.updateTasks();
      controller.enabled=false;
      uiManager.openArchiveDocument({title:interactable.documentTitle,pages:interactable.pages});
    } else if (interactable.type === 'bed33_assignment') {
      if(!gameState.isTaskComplete('P1_4F_REPORT')){
        uiManager.showSubtitle('夜班護理師','「先完成護理站交班，再處理這張床位單。」',2500);
        return;
      }
      if(!gameState.isTaskComplete('P1_NORMAL_EVENT_DONE')){
        uiManager.showSubtitle('值班醫師','「先去 408C 評估病人的聽覺經驗與可能的環境聲源。」',2500);
        return;
      }
      if(!gameState.getFlag('FOURF_409_SEAL_CHECKED_AFTER_408C')){
        uiManager.showSubtitle('值班醫師','「先去確認 409 的封條，再回護理站核對這張床位單。」',3200);
        return;
      }
      controller.enabled=false;
      const openAssignment=()=>uiManager.openBed33Assignment({
        canReject:true,
        imprint:identityLoopMode?wardImprint(identityManager.runSave.evidence):'',
        rememberedRule:persistentMemory.data.survivalRules.neverSignBed33
      });
      void cinematicDirector.play({
        id:'FIRST_409_BED33_ANOMALY',
        durationMs:2200,
        keyframes:[{at:.48,yaw:.035,pitch:.025},{at:1,yaw:0,pitch:0}],
        cues:[
          {at:.08,run:()=>{
            if(identityLoopMode){soundManager.playPaperSign();return;}
            document.body.classList.add('his-flicker');
            setTimeout(()=>document.body.classList.remove('his-flicker'),460);
          }},
          {at:.4,run:()=>uiManager.showSubtitle('值班醫師',gameState.getFlag('M4_409A_ORDER_REJECTED')?'「QL-0409-33……這是我在 504B 退回的那張。」':'「今晚只有 32 床。這張紙下面，怎麼還壓著一行字？」',1300)}
        ],
        onComplete:openAssignment
      }).catch(error=>console.error('[cinematic] first 409 anomaly failed',error));
    } else if (interactable.type === 'acute_gate') {
      const changed = worldRouter.activeZoneInstance.toggleAcuteGate(controller.position);
      if (changed) {
        soundManager.playClick();
      } else {
        uiManager.showSubtitle('門禁', '請先離開鐵門門幅，再刷卡關門。', 2500);
      }
      controller.currentInteractable = null;
      uiManager.showPrompt(null);
    } else if (interactable.type === 'guard_post_inspection') {
      if(gameState.getFlag('M6_FLOOR6_RESOLVED')!==true||gameState.getFlag('B2_EXITED_PERMANENTLY'))return;
      gameState.setFlag('B2_SECURITY_SOURCE',true);
      gameState.setFlag('SECURITY_RECORD_OBJECTIVE',false);
      const learnedPanel=gameState.getFlag('B_PANEL_CLUE_KNOWN')===true;
      if(learnedPanel&&!gameState.getFlag('B_PANEL_KEY')){
        gameState.setFlag('B_PANEL_KEY',true);
        gameState.setFlag('FIRST_FLOOR_GUARD_KEY',true);
        persistentMemory.addJournalNote('WANG_B_PANEL_KEY','王世榮 SEC-760117 的值勤簿記載：B-Panel 十字鑰匙屬警衛門禁設備，實體仍掛在警衛台金屬鑰匙櫃。');
      }
      if(!gameState.getFlag('HIDDEN_SERVICE_DOOR_DISCOVERED')){
        gameState.setFlag('HIDDEN_SERVICE_DOOR_DISCOVERED',true);
        worldRouter.activeZoneInstance?.syncStoryState?.();
        soundManager.playClick();
        const keyLine=learnedPanel?'鑰匙櫃裡那把褪色紫牌十字鑰匙正標著「B-PANEL」。':'鑰匙櫃裡有一排老舊機房鑰匙。';
        uiManager.showSubtitle('值班醫師','「王世榮的值勤簿……'+keyLine+'」\nCCTV 最後一頁停在 02:17，警衛設備旁的牆面浮出一道舊門框接縫。',5600);
      }else{
        uiManager.showSubtitle('值班醫師','「舊門框就在警衛台後面。王世榮留下的門禁紀錄和 B-Panel 鑰匙都對上了。」',3200);
      }
    } else if (interactable.type === 'hidden_service_door_1f') {
      if(gameState.getFlag('M6_FLOOR6_RESOLVED')!==true)return;
      if(!gameState.getFlag('HIDDEN_SERVICE_DOOR_DISCOVERED')){
        uiManager.showSubtitle('值班醫師','先檢查警衛台上的 CCTV、值勤簿和鑰匙櫃。',2600);
        return;
      }
      if(!gameState.getFlag('B_PANEL_KEY')){
        uiManager.showSubtitle('值班醫師','「牆面接縫不像一般裝修……B-Panel 的十字鑰匙應該還在警衛設備裡。」',3200);
        return;
      }
      if(gameState.getFlag('B2_EXITED_PERMANENTLY')){
        soundManager.playDoorLockClack();
        uiManager.showSubtitle('值班醫師','「門已經從 B2 那一側永久鎖死。沒有第二次機會。」',3400);
        return;
      }
      if(gameState.getFlag('M7_B2_OPEN')){controller.enabled=false;await prepareZoneWithRetry('b2_archive');worldRouter.loadZone('b2_archive','b2_archive_entry');controller.enabled=true;return;}
      gameState.setGameTime('02:17');
      controller.enabled=false;
      uiManager.openStoryChoice({
        title:'02:17｜警衛台後方 B-Panel',
        body:'02:17。舊工務手冊要求依序拉下 1 → 3 → 4；監控卻顯示這個動作讓防火門鎖死、備援排煙停止。旁邊另有一個必須插入十字鑰匙才能轉動的紫色備援排煙旋鈕。',
        primaryText:'照舊手冊拉下 1 → 3 → 4',
        secondaryText:'用十字鑰匙啟動紫色備援排煙',
        onPrimary:()=>loopManager.triggerLegendOverride('TIMELOOP',{legend:'02:17 — 重演',reason:'你成了事故紀錄裡的人。'}),
        onSecondary:async()=>{
          controller.enabled=false;
          await prepareZoneWithRetry('b2_archive');
          gameState.setFlag('M7_B2_OPEN',true);
          gameState.setFlag('B2_DOOR_READY',true);
          gameState.setFlag('B2_IDENTITY_ATTEMPT_USED',false);
          persistentMemory.setProof('time',true);
          persistentMemory.addJournalNote('B2_OPEN','02:17 的 1→3→4 是歷史錯誤。我改用王世榮保管的十字鑰匙啟動紫色備援排煙；隱藏服務門因此鬆開。');
          worldRouter.loadZone('b2_archive','b2_archive_entry');
          controller.enabled=true;
        }
      });
    } else if (interactable.type === 'b2_archive_terminal') {
      gameState.setFlag('B2_TERMINAL_CONTACTED',true);

      // FIRST CONTACT CONTRACT:
      // No matter whether B2 identity evidence is complete, incomplete, resolved,
      // or already consumed, the first terminal interaction always plays the
      // 1998 fire-history recap. The recap itself is the mandatory bridge to 316.
      if(!gameState.getFlag('B2_FIRE_RECAP_SEEN')){
        playB2FireRecap();
        return;
      }

      if(identityLoopMode){
        const lead=identityManager.currentIdentity==='ZHANG'?'CURRENT SELF：CORRUPTED｜409-A 死者姓名欄遭除籍塗銷｜員編前綴 MED-87••••。腕帶裡還有我的指印。':'';
        uiManager.showSubtitle('封存終端',identityManager.runSave.evidence['archive:verdict']?'調查已完成。請由 EXIT 離開，回 316 交班。':lead+'面對螢幕右轉。沿黃線進原始卷宗覆核室，核對章印和底聯。',6000);
        return;
      }

      // After the fire recap, the player is already allowed to leave B2 and
      // return to 316. Keep the old one-shot identity matrix as an OPTIONAL
      // second interaction for players who still want to compare the candidates.
      if(gameState.getFlag('M7_B2_RESOLVED')||gameState.getFlag('B2_IDENTITY_ATTEMPT_USED')){
        uiManager.showSubtitle(
          '封存終端',
          '「UNKNOWN SESSION / OVERWRITE ACTIVE。火災紀錄已讀取；有人正在再次覆蓋人員與事故資料。立即離開 B2，回到 316，用正確權限阻止這一切。」',
          5200
        );
        return;
      }

      const missing=[];
      if(!gameState.getFlag('B2_ADMIN_SOURCE'))missing.push('3F 行政辦公室');
      if(!gameState.getFlag('B2_HISTORY_SOURCE'))missing.push('文史封存');
      if(!gameState.getFlag('B2_LEGACY_SOURCE'))missing.push('316 舊終端');
      if(!gameState.getFlag('B2_SECURITY_SOURCE'))missing.push('夜間門禁來源');
      if(!persistentMemory.hasEvidence('B2_VICTIM_MAP'))missing.push('B2 火災罹難者位置圖');
      const fragments=persistentMemory.data.trueNameFragments;
      if(!fragments.frag_surname||!fragments.frag_givenName_1||!fragments.frag_givenName_2)missing.push('姓名片段');
      if(missing.length)gameState.setFlag('B2_IDENTITY_INCOMPLETE',true);

      controller.enabled=false;
      uiManager.openIdentityMatrix({
        candidates:IDENTITY_CANDIDATES,
        onSelect:candidate=>{
          if(gameState.getFlag('B2_IDENTITY_ATTEMPT_USED'))return {resolved:false,message:'身分建立嘗試已用盡。'};
          gameState.setFlag('B2_IDENTITY_ATTEMPT_USED',true);
          if(candidate.id!=='ZHANG_SHOUHENG'||missing.length){
            return {
              resolved:false,
              message:candidate.id==='ZHANG_SHOUHENG'
                ?'來源資料不足，候選身分比對未完成。火災回放已完成；可直接返回 316 進行最後權限驗證。'
                :candidate.contradiction+'\n候選身分比對失敗。火災回放已完成；可直接返回 316。'
            };
          }
          establishCanonicalIdentity();
          persistentMemory.addJournalNote(
            'B2_ARCHIVE_VERIFY',
            'B2 身分矩陣排除其他候選；時間、病歷、門禁與院史人員資料一致指向張守恆 MED-870409。'
          );
          return {
            resolved:true,
            message:'>>> IDENTITY RECONSTRUCTED\n>>> 張守恆 / MED-870409\n>>> 火災封存紀錄已讀取｜請返回 316 阻止覆寫'
          };
        }
      });
      if(missing.length){
        uiManager.setIdentityMatrixStatus(
          '火災封存紀錄已播放。資料仍不完整：'+missing.join('、')+'。身分矩陣為選擇性比對；可直接離開 B2 返回 316。',
          'error'
        );
      }
    } else if (interactable.type === 'b2_exit_door') {
      if(!gameState.getFlag('B2_FIRE_RECAP_SEEN')){
        soundManager.playDoorLockClack();
        uiManager.showSubtitle(
          '值班醫師',
          '「先啟動 B2 封存終端。這扇單向門一旦關上，就沒有機會再回來看火災紀錄。」',
          4200
        );
        return;
      }

      const filed=identityLoopMode&&identityManager.runSave.evidence['archive:verdict'];
      if(identityLoopMode&&!exploring&&identityManager.currentRouteStep==='B2'&&!filed){
        uiManager.showSubtitle('封存層','還沒覆核離院單。面對綠色封存終端，沿右手邊黃線走進覆核室。',5200);
        return;
      }
      const resolved=identityLoopMode||gameState.getFlag('M7_B2_RESOLVED')===true;
      const leaveB2=()=>{
         gameState.setFlag('B2_EXITED_PERMANENTLY',true);
        gameState.setFlag('M7_B2_OPEN',false);
        gameState.setFlag('HIDDEN_SERVICE_DOOR_DISCOVERED',false);
        gameState.setFlag('SECURITY_RECORD_OBJECTIVE',false);
        gameState.setFlag('RECORD_OVERWRITE_ACTIVE',true);
        const exitIdentity=identityLoopMode?identityManager?.currentIdentity:null;
        gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE',!filed&&(!identityLoopMode||exitIdentity==='ZHOU'));
        gameState.setFlag('M8_CODE_BLACK_ANNOUNCED',!filed&&(!identityLoopMode||exitIdentity==='ZHOU'));
        gameState.setFlag('LAST_CALL_SEEN',true);
        controller.enabled=false;
        worldRouter.activeZoneInstance?.beginExitClosure?.();

        if(!resolved){
          gameState.setFlag('B2_IDENTITY_INCOMPLETE',true);
          persistentMemory.addJournalNote(
            'B2_EXIT_INCOMPLETE',
            'B2 身分矩陣尚未完整重建，但火災回放已證明紀錄正在被重新覆寫。B2 關閉後直接返回 316，以已掌握的正確權限進行最後驗證。'
          );
        }else{
          const exitIdentity=identityLoopMode?identityManager?.currentIdentity:null;
          const nextEvidence=filed?'卷宗已覆核。回三樓 316 辦公室選擇姓名。':exitIdentity==='CHEN'
            ? '封存層永久關閉；地下後勤路線仍通往 B1 救護車接駁調度室。'
            : exitIdentity==='ZHANG'
              ? '封存層永久關閉；前往 3F 文史館，在系統核銷前完成最後歷史核對。'
              : exitIdentity==='LI'
                ? '封存層永久關閉；回 3F 行政辦公室與文史館取得兩個獨立來源。'
                : '封存層永久關閉；繼續目前身分路線的最後核對。';
          persistentMemory.addJournalNote('B2_EXIT_RESOLVED',`B2 火災回放已完成。${nextEvidence}`);
        }

        const finishLeavingB2=async()=>{
          const identity=identityLoopMode?identityManager?.currentIdentity:null;
          const destination=filed
            ? {zone:'first_campus_3f',spawn:'m0_3f_corridor',message:'「調查已完成。進 316 辦公室，找右側黑底綠字的舊終端，選自己的名字。」'}
            : identity==='CHEN'
            ? {zone:'b1_dispatch_hub',spawn:'chen_b1_dispatch',message:'「地下後勤通道解除一處封鎖。B1 救護車接駁調度室仍可進入。」'}
            : identity==='ZHANG'
              ? {zone:'first_campus_3f',spawn:'m0_3f_corridor',message:'「04:09 系統資料總核銷即將封存。立即前往文史館取得最後歷史拼圖。」'}
              : identity==='LI'
                ? {zone:'first_campus_3f',spawn:'m0_3f_corridor',message:'「返回 3F：打開行政辦公室與文史館確認後，回 316。」'}
                : identity==='ZHOU'
                  ? {zone:'first_campus_4f',spawn:'m3_4f_nursing_station',message:'「IDENTITY REJECTION ACTIVE。值班身分正在被重新分類。」'}
                  : {zone:'first_campus_3f',spawn:'m0_316_office',message:'「RECORD OVERWRITE ACTIVE。請立即返回 316。」'};
          await prepareZoneWithRetry(destination.zone);
          worldRouter.loadZone(destination.zone,destination.spawn);
          gameState.setGameTime('03:30');
          soundManager.playDoorLockClack();
          setTimeout(()=>uiManager.showSubtitle('全院廣播',destination.message,7200),700);
          uiManager.updateTasks();
          controller.enabled=true;
        };

        const lights=[];
        worldRouter.activeZoneInstance?.zoneGroup?.traverse(object=>{if(object.isLight)lights.push(object);});
        const shutLights=count=>lights.slice(0,count).forEach(light=>{light.intensity=0;});
        void cinematicDirector.play({
          id:'B2_PERMANENT_CLOSURE',
          durationMs:1900,
          keyframes:[{at:.35,yaw:-.08,pitch:.012},{at:.74,yaw:-.14,pitch:.01},{at:1,yaw:0,pitch:0}],
          cues:[
            {at:.18,run:()=>shutLights(Math.ceil(lights.length/3))},
            {at:.42,run:()=>shutLights(Math.ceil(lights.length*2/3))},
            {at:.68,run:()=>shutLights(lights.length)},
            {at:.84,run:()=>soundManager.playDoorLockClack()}
          ],
          onComplete:finishLeavingB2
        }).then(played=>{if(!played)finishLeavingB2();})
          .catch(error=>{console.error('[cinematic] B2 closure failed',error);finishLeavingB2();});
      };

      leaveB2();
    } else if (interactable.type === 'security_monitor_anomaly') {
      gameState.setFlag('CCTV_SELF_DUPLICATE_SEEN',true);
      gameState.setFlag('M5_CCTV_RESOLVED',true);
      gameState.setFlag('SIX_FLOOR_HISTORY_CONFIRMED',true);
      persistentMemory.rememberEvidence('M5_SECURITY_PLAYBACK');
      persistentMemory.addJournalNote('CCTV_SELF_DUPLICATE','第二院區監控抽幀先拍到 1998 的 6F、劉志遠與警衛衝突；即時畫面又同時出現我和另一個值班醫師。辨識框短暫顯示 LI_CHENG_LI / MED-820316。');
      controller.enabled=false;
      uiManager.openMemorySequence(getMemorySequence('M5_SECURITY_PLAYBACK'),()=>{
        completeM5IfReady();
        uiManager.updateTasks();
      });
    } else if (interactable.type === 'exit_door' || interactable.type === 'closed_door') {
      soundManager.playClick();
      if (interactable.id === '1F_MAIN_DOOR') {
        uiManager.showSubtitle('值班醫師', '「值班時間都會關起來，出不去。」', 3500);
      } else if (interactable.id === '1F_PHARM_GATE') {
        uiManager.showSubtitle('值班醫師', '「夜間門診藥局已打烊，非急診調劑時段不開放。」', 3500);
      } else if (interactable.id === '2F_ACUTE_GATE') {
        uiManager.showSubtitle('值班醫師', '「2F 急診封閉式病房區，夜間門禁管制鎖定中。」', 3500);
      } else {
        uiManager.showSubtitle('值班醫師', interactable.subtitle || '「夜間門禁管制時間，此區域暫不開放。」', 3000);
      }
    } else if (interactable.type === 'elevator' || interactable.type === 'travel_selector') {
      if(!identityLoopMode&&!gameState.getFlag('STAFF_ACCESS_CARD')){
        soundManager.playClick();
        uiManager.showSubtitle('門禁','「電梯尚未授權。先到總醫師辦公室領取感應卡。」',2800);
        return;
      }
      controller.enabled = false;
      const travelFrom=worldRouter.activeZoneId;
      const destinations=worldRouter.floorDestinations(interactable.kind);
      if(exploring&&!travelFrom.startsWith('second_')&&interactable.kind==='elevator')destinations.push(...serviceFloors);
      uiManager.openTravelSelector(destinations, travelFrom, async destination => {
        if(interactable.kind==='elevator'&&destination.zoneId.startsWith('first_campus_')&&gameState.getFlag('FLOOR6_AVAILABLE')&&!gameState.getFlag('M6_FLOOR6_RESOLVED')){
          const returnZone=destination.zoneId;
          return Promise.all([
            prepareZoneWithRetry('phantom_6f'),
            cinematicDirector.play({
              id:'ELEVATOR_STOP_AT_ERASED_6F',
              durationMs:1650,
              keyframes:[{at:.28,yaw:-.025,pitch:-.012},{at:.7,yaw:.018,pitch:0},{at:1,yaw:0,pitch:0}],
              cues:[{at:.42,run:()=>uiManager.showSubtitle('電梯樓層顯示器','6',1600)},{at:.62,run:()=>soundManager.playDoorLockClack()}]
            })
          ]).then(()=>{
            gameState.setFlag('PHANTOM6_RETURN_ZONE',returnZone);
            gameState.setFlag('FLOOR6_AVAILABLE',false);
            floorStateManager.setPhase(GamePhase.ELEVATOR_GLITCH);
            worldRouter.loadZone('phantom_6f','phantom_6f_lift');
            controller.enabled=true;
          });
          return;
        }
        if(destination.zoneId==='phantom_6f')gameState.setFlag('PHANTOM6_RETURN_ZONE',travelFrom);
        if(interactable.kind==='elevator'&&travelFrom==='first_campus_2f'&&destination.zoneId==='first_campus_4f'&&gameState.getFlag('FORCE_3F_ELEVATOR_STOP')&&!gameState.getFlag('FORCED_3F_ELEVATOR_STOP_DONE')){
          gameState.setFlag('FORCED_3F_ELEVATOR_STOP_DONE',true);
          floorStateManager.setPhase(GamePhase.ELEVATOR_GLITCH);
          gameState.setGameTime('20:40');
          await prepareZoneWithRetry('first_campus_3f');
          worldRouter.loadZone('first_campus_3f','first_3f_lift');
          uiManager.showSubtitle('值班醫師','「……不是 4F。電梯怎麼停在三樓？」',3200);
          controller.enabled=true;
          return;
        }
        if (destination.zoneId === 'first_campus_4f') gameState.markTaskComplete('WARD_ENTRY');
        worldRouter.loadZone(destination.zoneId, destination.spawn);
        const dutyLine=!exploring&&dutyEvents.onZoneEntered(destination.zoneId);
        worldRouter.activeZoneInstance?.syncStoryState?.();
        if(dutyLine){
          uiManager.showSubtitle(dutyLine.speaker,dutyLine.text);
        }
        controller.enabled = true;
      }, interactable.kind, destination => prefetchDestinationAssets({...destination,allowCancel:true}));
    } else if (interactable.type === 'ward_gate') {
      const changed = worldRouter.activeZoneInstance.toggleWardGate(controller.position);
      if (changed) soundManager.playClick();
      else uiManager.showSubtitle('門禁', '請先離開門口，再刷卡關門。', 2500);
      controller.currentInteractable = null;
      uiManager.showPrompt(null);
    } else {
      return (await legacy()).interact(interactable);
    }
  };

  function checkElevatorReady() {
    const ready = gameState.areRequiredTasksComplete();
    if (worldRouter.activeZoneInstance?.updateElevatorLight) {
      worldRouter.activeZoneInstance.updateElevatorLight(ready);
    }
  }

  return {flaskPhone, canInspectFlask, completeFirstCampus4FWardReport, completeSecondCampus5FWardReport, noticeNightStation, legacy};
}
