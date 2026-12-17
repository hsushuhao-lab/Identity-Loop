import * as THREE from 'three';
import { gameState } from './core/GameState.js';
import { soundManager } from './audio/SoundManager.js';
import { TRUE_NAME_CANON } from './core/PersistentMemory.js';
import { legendState, NodeState } from './core/LegendStateManager.js';
import { resumeM9WorldInput } from './ui/IdentityLoopPanel.js';

export function createShiftEvents(runtime) {
  const {
    identityLoopMode, identityManager, prefetchDestinationAssets, persistentMemory, controller,
    cinematicDirector, worldRouter, uiManager, identityLoopPanel, identityRouteDirector,
    actPresentationDirector, finalPatientizationDirector, finalSuccessDirector, b2FireRecapDirector,
    loopManager, restartFreshExperience
  } = runtime;

  let fastPathWorldPreload=Promise.resolve();
  function registerBed33Clue(clueId){
    const previous=legendState.getState('LEGEND_BED33');
    const state=legendState.registerClue('LEGEND_BED33',clueId);
    if(state===NodeState.UNDERSTOOD&&previous!==NodeState.UNDERSTOOD){
      gameState.setFlag('BED33_UNDERSTOOD',true);
      gameState.setFlag('WHERE_0409',true);
      persistentMemory.learnCode('code_0409');
      persistentMemory.addJournalNote('INFER_0409','04:09……不是時間。是 409？');
      uiManager.showSubtitle('值班醫師','「04:09……不是時間。是 409？」',3600);
    }
    return state;
  }

  function trigger409PostSealKnock(){
    if(!gameState.isTaskComplete('P1_NORMAL_EVENT_DONE'))return false;
    if(gameState.getFlag('KNOCK_408C_POST_SEAL_PLAYED')||gameState.getFlag('KNOCK_408C_POST_SEAL_PENDING'))return false;

    gameState.setFlag('KNOCK_408C_POST_SEAL_PENDING',true);
    const expectedZone='first_campus_4f';

    setTimeout(async()=>{
      if(worldRouter.activeZoneId!==expectedZone){
        gameState.setFlag('KNOCK_408C_POST_SEAL_PENDING',false);
        return;
      }

      const ready=await soundManager.ensureRunning();
      if(!ready||worldRouter.activeZoneId!==expectedZone){
        gameState.setFlag('KNOCK_408C_POST_SEAL_PENDING',false);
        return;
      }

      gameState.setFlag('KNOCK_408C_POST_SEAL_PENDING',false);
      gameState.setFlag('KNOCK_408C_POST_SEAL_PLAYED',true);
      if(identityLoopMode&&identityManager.currentIdentity==='LI')soundManager.playFuriousWallKnockPattern(.16);
      else soundManager.playBed33KnockPattern(.16);
      uiManager.showSubtitle(
        '值班醫師',
        '「409 確實封鎖了……剛才那個敲擊聲，我也聽到了。」',
        4200
      );
    },520);

    return true;
  }

  uiManager.setBed33Handlers({
    onConfirm:()=>identityLoopMode
      ? identityRouteDirector.triggerPatientization('M2_BED33_APPROVAL_PATIENTIZATION')
      : loopManager.triggerBed33Override(),
    onDefer:()=>uiManager.showSubtitle('值班醫師','「先別簽。床位板、HIS 和 409 的狀態對不起來。」',3200),
    onReject:()=>{
      legendState.resolve('LEGEND_BED33');
      gameState.setFlag('BED33_RESOLVED',true);
      gameState.setFlag('WHERE_0409',true);
      gameState.markTaskComplete('LEGEND_BED33_RESOLVED');
      gameState.addEvidence(1);
      persistentMemory.learnCode('code_0409');
      persistentMemory.setProof('space',true);
      persistentMemory.setTrueNameFragment('frag_employeePrefix','MED-87');
      persistentMemory.resolveLegend('bed33');
      persistentMemory.addJournalNote('BED33_RESOLVED','409A 的床位單不是正常流程；上面的電子簽名也不是我留下的。');
      uiManager.showSubtitle('夜班護理師','「409 整修中？……奇怪，這張不是我印的。可是上面是你的電子簽名。」',5200);
      uiManager.updateTasks();
    }
  });

  function triggerPost2117DutyRoomSequence(){
    if(!gameState.getFlag('BOOTSTRAP_2117_RESOLVED'))return false;
    if(gameState.getFlag('POST_2117_DUTY_CALL_DONE'))return false;
    if(gameState.getFlag('POST_2117_DUTY_ROOM_TRIGGERED'))return true;

    gameState.setFlag('POST_2117_DUTY_ROOM_TRIGGERED',true);
    gameState.setFlag('POST_2117_RETURN_TO_DUTY_ROOM',false);
    controller.cancelAutoMove();
    uiManager.updateTasks();
    const paper=document.createElement('canvas');paper.width=1024;paper.height=640;
    const texture=new THREE.CanvasTexture(paper);texture.colorSpace=THREE.SRGBColorSpace;
    const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});
    const record=new THREE.Mesh(new THREE.PlaneGeometry(.72,.45),material);
    record.name='DutyRoom_2117_RecapRecord';record.position.set(-10,.84,3.24);record.rotation.x=-Math.PI/2;
    const room=worldRouter.activeZoneInstance.zoneGroup;room.add(record);
    const drawRecord=count=>{
      const ctx=paper.getContext('2d');ctx.fillStyle='#e8e0ce';ctx.fillRect(0,0,1024,640);
      ctx.fillStyle='#263b32';ctx.font='bold 44px sans-serif';ctx.fillText('值班紀錄',50,76);
      ctx.font='36px sans-serif';
      ['21:17 — 被預先寫好的巡查','316 — 身分與權限','409 — 封鎖房間的敲擊'].slice(0,count).forEach((line,i)=>ctx.fillText(line,50,180+i*120));
      texture.needsUpdate=true;soundManager.playPaperSign();
    };
    const delta=new THREE.Vector3(-10,.84,3.24).sub(controller.position);
    const targetYaw=Math.atan2(-delta.x,-delta.z)-controller.yaw;
    const targetPitch=Math.atan2(delta.y,Math.hypot(delta.x,delta.z))-controller.pitch;
    void cinematicDirector.play({
      id:'21_17_DUTY_ROOM_ACTIVATION',durationMs:7000,
      keyframes:[{at:.12,yaw:targetYaw,pitch:targetPitch},{at:.9,yaw:targetYaw,pitch:targetPitch},{at:1,yaw:0,pitch:0}],
      cues:[
        {at:0,run:()=>{drawRecord(0);uiManager.showSubtitle('值班醫師','「把 21:17 / 316 / 409 記錄下來。」',6000);}},
        {at:.18,run:()=>drawRecord(1)},
        {at:.35,run:()=>drawRecord(2)},
        {at:.52,run:()=>drawRecord(3)},
        {at:.82,run:()=>{gameState.setGameTime('23:55');uiManager.showSubtitle('值班醫師','「已經半夜了？剛剛的數字要記錄下來。」',4000);}}
      ],
      onComplete:()=>{
        gameState.setGameTime('00:30');
        void actPresentationDirector.playAct2().then(()=>{
          startStoryPhoneCall('ER_GHOST_0033');
        }).catch(error=>console.error('[presentation] ACT II before phone failed',error));
      }
    }).catch(error=>console.error('[cinematic] 21:17 activation failed',error));
    return true;
  }

  function startStoryPhoneCall(kind){
    if(kind==='FAST_PATH_316')fastPathWorldPreload=prefetchDestinationAssets({zoneId:'first_campus_4f'});
    gameState.setFlag('PHONE_CALL_KIND',kind);
    gameState.setFlag('PHONE_ANSWERED',false);
    gameState.setFlag('PHONE_RING_ACTIVE',true);
    soundManager.startPhoneRing();
    worldRouter.activeZoneInstance?.syncStoryState?.();
    uiManager.updateTasks();
  }

  function unlockSecondCampusAccess(){
    if(gameState.getFlag('SECOND_CAMPUS_ACCESS'))return;
    gameState.setGameTime('01:15');
    gameState.setFlag('SECOND_CAMPUS_ACCESS',true);
    gameState.setFlag('BRIDGE_ACCESS',true);
    gameState.setFlag('SECOND_CAMPUS_OBJECTIVE_ACTIVE',true);
    persistentMemory.addJournalNote('SECOND_CAMPUS_CALL','第二院區護理站主動開了八樓天橋權限；在這之前我根本沒有跨院區資格。');
    uiManager.showDialogue([{speaker:'第二院區護理師',text:'「值班醫師，第二院區 5F 有一位病人需要精神科評估。」'},{speaker:'第二院區護理師',text:'「八樓天橋的門禁權限已開放，請到 5F 護理站報到。」'}]);
    uiManager.updateTasks();
  }

  function completeM5IfReady(){
    if(!gameState.getFlag('M5_ROUTE_CHOICE_RESOLVED'))return false;
    if(!gameState.getFlag('M5_CCTV_RESOLVED')){
      uiManager.updateTasks();
      return false;
    }
    gameState.setGameTime('02:00');
    gameState.setFlag('M5_ROUTE_RESOLVED',true);
    gameState.setFlag('FLOOR6_AVAILABLE',true);
    gameState.setFlag('SIX_FLOOR_HISTORY_CONFIRMED',true);
    if(gameState.getFlag('CHEST_RECORD_MATCH')){gameState.setFlag('IDENTITY_PROOF',true);persistentMemory.setProof('identity',true);}
    uiManager.updateTasks();
    return true;
  }

  function getDeferred316IdentityHints() {
    const hints=[];
    if(!gameState.getFlag('B2_ADMIN_SOURCE'))hints.push('3F 行政辦公室');
    if(!gameState.getFlag('B2_HISTORY_SOURCE'))hints.push('文史封存');
    return hints;
  }

  function establishCanonicalIdentity({at316=false}={}) {
    persistentMemory.setTrueNameFragment('frag_employeePrefix','MED-87');
    persistentMemory.setTrueNameFragment('frag_surname','張');
    persistentMemory.setTrueNameFragment('frag_givenName_1','守');
    persistentMemory.setTrueNameFragment('frag_givenName_2','恆');
    persistentMemory.setTrueNameFragment('frag_title','住院醫師');
    persistentMemory.setTrueNameFragment('frag_employeeFull','MED-870409');
    persistentMemory.resolveTrueName(TRUE_NAME_CANON);
    gameState.setFlag('M7_B2_RESOLVED',true);
    if(at316)gameState.setFlag('M7_IDENTITY_RESOLVED_AT_316',true);
    while(persistentMemory.data.identityErosionLevel<4)persistentMemory.raiseErosion(1);
    return persistentMemory.data.trueNameResolved===true;
  }

  function activateB2OverwriteRoute(){
    const identity=identityLoopMode?identityManager?.currentIdentity:null;
    const zhangIdentityRoute=identity==='ZHANG';
    const chenDispatchRoute=identity==='CHEN';
    const genericIdentityBattle=!identityLoopMode;
    gameState.setFlag('B2_TERMINAL_CONTACTED',true);
    gameState.setFlag('B2_FIRE_RECAP_SEEN',true);
    gameState.setFlag('RECORD_OVERWRITE_ACTIVE',true);
    gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE',genericIdentityBattle);
    gameState.setFlag('M8_CODE_BLACK_ANNOUNCED',genericIdentityBattle);
    gameState.setFlag('LAST_CALL_SEEN',true);
    gameState.setFlag('B2_HISTORY_FALLBACK_ACTIVE',false);
    gameState.setFlag('ARCHIVE_PERSONNEL_OBJECTIVE',zhangIdentityRoute);
    gameState.setFlag('CHEN_B1_DISPATCH_ACCESS',chenDispatchRoute);
    persistentMemory.resolveLegend('lastCall');
    const postB2Objective=identityLoopMode?'面對封存終端右轉，沿黃線到原始卷宗覆核室比對兩份文件。':'返回 316 完成核對。';
    persistentMemory.addJournalNote(
      'B2_FIRE_RECAP',
      `B2 封存終端重播 1998 火災：02:17 的錯誤程序使防火門與備援排煙失常；八名罹難者的最後位置重新對上。回放結束時，一個 UNKNOWN SESSION 正在再次覆寫這些紀錄。${postB2Objective}`
    );
    uiManager.updateTasks();
  }

  function playB2FireRecap(){
    if(gameState.getFlag('B2_FIRE_RECAP_SEEN'))return false;
    gameState.setFlag('B2_TERMINAL_CONTACTED',true);
    controller.enabled=false;
    void b2FireRecapDirector.play({
      hiddenIdentity:identityLoopMode?identityManager?.currentIdentity:null,
      onComplete:()=>{
        activateB2OverwriteRoute();
        const message=identityLoopMode?'「影像讀取完畢。面對螢幕向右轉，沿黃線進入原始卷宗覆核室。兩張離院單都在裡面。」':'「紀錄正在被覆寫。快回 316 阻止這一切。」';
        uiManager.showSubtitle('封存終端',message,7200);
        controller.enabled=true;
      }
    }).catch(error=>{
      console.error('[cinematic] B2 fire recap failed',error);
      activateB2OverwriteRoute();
      controller.enabled=true;
    });
    return true;
  }

  function completeFinalIdentityAt316(name,employeeId,{deferred=false}={}) {
    const sourceVerified=
      gameState.getFlag('B2_FIRE_RECAP_SEEN') ||
      gameState.getFlag('M7_B2_RESOLVED') ||
      gameState.getFlag('HISTORY_PERSONNEL_PROFILES_REVIEWED');
    if(name!==TRUE_NAME_CANON||employeeId!=='0409'||!sourceVerified)return false;
    establishCanonicalIdentity({at316:deferred});
    gameState.setFlag('LAST_CALL_SEEN',true);
    gameState.setFlag('M8_CODE_BLACK_ANNOUNCED',true);
    gameState.setFlag('FINAL_SUCCESS_RECAP_MANAGED',true);
    gameState.setFlag('GAME_COMPLETE',true);
    gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE',false);
    persistentMemory.resolveLegend('lastCall');
    persistentMemory.beginSuccessfulEndingReview();
    uiManager.updateTasks();
    controller.enabled=false;

    const playPerfectRecap=()=>finalSuccessDirector.play({
      onPerfect:()=>{
        gameState.setFlag('FINAL_PERFECT_END',true);
        persistentMemory.completePerfectEnding();
        uiManager.showFinalSuccess(TRUE_NAME_CANON);
        controller.enabled=false;
      },
      onReplay:()=>restartFreshExperience()
    }).catch(error=>{
      console.error('[cinematic] perfect-ending recap failed',error);
      persistentMemory.completePerfectEnding();
      uiManager.showFinalSuccess(TRUE_NAME_CANON);
      controller.enabled=false;
    });

    void cinematicDirector.play({
      id:'FINAL_SHIFT_COMPLETION_CG',
      durationMs:5200,
      keyframes:[{at:.22,yaw:-.22,pitch:-.035},{at:.58,yaw:.12,pitch:-.01},{at:.86,yaw:.035,pitch:.015},{at:1,yaw:0,pitch:0}],
      cues:[
        {at:.18,run:()=>uiManager.showEndingCG(TRUE_NAME_CANON)},
        {at:.56,run:()=>soundManager.playDoorLockClack()},
        {at:.78,run:()=>uiManager.showSubtitle('316 舊終端','「RECORD WRITE COMPLETE｜原始夜班紀錄已恢復。」',4200)}
      ],
      onComplete:()=>void playPerfectRecap()
    }).then(played=>{if(!played)void playPerfectRecap();})
      .catch(error=>{console.error('[cinematic] final shift completion failed',error);void playPerfectRecap();});
    return true;
  }

  function triggerFinalPatientizationFailure(onEscape,conflict=''){
    if(gameState.getFlag('FINAL_PATIENTIZATION_ACTIVE'))return;
    gameState.setFlag('FINAL_PATIENTIZATION_ACTIVE',true);
    gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE',false);
    gameState.setFlag('RECORD_OVERWRITE_ACTIVE',false);
    persistentMemory.recordOverride('FINAL');
    const fullRecap=persistentMemory.claimOnce('finalHistoryRecap');

    uiManager.playLegendOverride({
      legend:'最終覆寫 — 409 PATIENTIZATION',
      reason:conflict||'權限核對失敗；值班醫師身分已被覆寫成 409-A 病人紀錄。'
    },()=>{
      void finalPatientizationDirector.play({
        fullRecap,conflict,
        onAccept:()=>{
          gameState.setFlag('FINAL_PATIENTIZATION_ACTIVE',false);
          gameState.setFlag('FINAL_HOSPITALIZED_END',true);
          gameState.setFlag('RECORD_OVERWRITE_COMPLETE',true);
          gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE',false);
          persistentMemory.completeHospitalizedEnding();
          persistentMemory.addJournalNote('FINAL_HOSPITALIZED_END','最終權限核對失敗後，409-A 病人紀錄被正式封存；張守恆的值班身分未能恢復。');
          uiManager.updateTasks();
          controller.enabled=false;
        },
        onEscape:()=>{
          persistentMemory.beginFinalEscapeAttempt();
          gameState.setFlag('FINAL_PATIENTIZATION_ACTIVE',false);
          gameState.setFlag('FINAL_HOSPITALIZED_END',false);
          gameState.setFlag('FINAL_ESCAPE_RETRY',true);
          gameState.setFlag('RECORD_OVERWRITE_ACTIVE',true);
          const b2ExitIdentity=identityLoopMode?identityManager?.currentIdentity:null;
        gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE',identityLoopMode?b2ExitIdentity==='ZHOU':true);
          controller.enabled=false;
          onEscape?.();
        }
      }).catch(error=>{
        console.error('[cinematic] final Patientization history failed',error);
        gameState.setFlag('FINAL_PATIENTIZATION_ACTIVE',false);
        gameState.setFlag('M8_IDENTITY_BATTLE_ACTIVE',true);
        onEscape?.();
      });
    });
  }

  function revealFinal316Handoff({deferred=false}={}) {
    const openForm=()=>{
      controller.enabled=false;
      if(identityLoopMode){
        identityLoopPanel.openM9({onCommit:result=>identityRouteDirector.finishEnding(result),onDefer:()=>resumeM9WorldInput(controller,identityManager,uiManager)});
        return;
      }
      uiManager.openFinalHandoff(({name,employeeId})=>{
        if(completeFinalIdentityAt316(name,employeeId,{deferred}))return;
        const hasInput=employeeId;
        uiManager.setFinalHandoffStatus(hasInput?'員編末四碼不符｜覆寫模板正在接管交班':'請輸入員編末四碼');
        if(hasInput){
          setTimeout(()=>{
            uiManager.closeFinalHandoff(false);
            triggerFinalPatientizationFailure(()=>{
              openForm();
              uiManager.setFinalHandoffStatus('409-A 臨時病歷已暫時改回「身分待核」｜316 權限視窗重新開啟｜請再次輸入員編末四碼');
            });
          },650);
        }
      });
      const hints=deferred?getDeferred316IdentityHints():[];
      uiManager.setFinalHandoffStatus(
        (hints.length?'線索可能仍在'+hints.join('與')+'。':'')+
        '有人嘗試覆寫模板已在 316 登入｜請輸入真正員編末四碼｜最後一次機會'
      );
    };
    const reveal=()=>uiManager.showSubtitle('316 舊終端','姓名、員編與夜班記憶正在重新排列。必須輸入正確權限，才能阻止紀錄覆寫。',3600);
    const screen=worldRouter.activeZoneInstance.zoneGroup.getObjectByName('DutyTerminal_316_LegacyScreen');
    const originalScreenMaterial=screen?.material;
    const recapCanvas=document.createElement('canvas');recapCanvas.width=1024;recapCanvas.height=640;
    const recapTexture=new THREE.CanvasTexture(recapCanvas);recapTexture.colorSpace=THREE.SRGBColorSpace;
    const recapMaterial=new THREE.MeshBasicMaterial({map:recapTexture});
    const drawRecap=(conflict)=>{
      const ctx=recapCanvas.getContext('2d');ctx.fillStyle=conflict?'#190f0e':'#071b15';ctx.fillRect(0,0,1024,640);
      ctx.fillStyle=conflict?'#df8c72':'#a8cfb4';ctx.font='32px monospace';
      const lines=conflict?['316 / IDENTITY TEMPLATE','LI CHENGLI — OVERWRITE PENDING','姓名欄位衝突｜交班尚未完成']:['316 / EVIDENCE RECOVERED','文史資料｜姓名與事故紀錄','員工資料｜MED-87••••','舊聽診器｜1997 執業誌慶','請以留下的證據確認自己的身分'];
      lines.forEach((line,i)=>ctx.fillText(line,48,90+i*92));recapTexture.needsUpdate=true;
      if(screen)screen.material=recapMaterial;
    };
    const restoreScreen=()=>{if(screen)screen.material=originalScreenMaterial;recapMaterial.dispose();recapTexture.dispose();};
    void cinematicDirector.play({
      id:'316_TRUE_NAME_FINAL_HANDOFF',
      durationMs:5000,
      keyframes:[{at:.28,yaw:-.045,pitch:-.01},{at:.72,yaw:.025,pitch:0},{at:1,yaw:0,pitch:0}],
      cues:[{at:0,run:()=>drawRecap(true)},{at:.18,run:reveal},{at:.40,run:()=>drawRecap(false)},{at:.56,run:()=>soundManager.playComputerBeep()}],
      onComplete:()=>{restoreScreen();controller.enabled=false;uiManager.showDialogue([{speaker:'316 舊終端',text:'紀錄覆寫中。請核對原始名錄與你留下的證據。'},{speaker:'316 舊終端',text:identityLoopMode?'從四份身分中選擇自己的夜班記憶。正式提交只有一次。':'只輸入員編末四碼，保留前導零。錯誤權限將使覆寫完成。'}],openForm);}
    }).then(played=>{if(!played){restoreScreen();openForm();}})
      .catch(error=>{restoreScreen();console.error('[cinematic] final identity reveal failed',error);openForm();});
  }

  function resolveAdminIdentityPuzzleIfReady() {
    if(gameState.getFlag('ADMIN_IDENTITY_PUZZLE_RESOLVED')) return;
    const complete=
      gameState.getFlag('ADMIN_ROSTER_CHECKED') &&
      gameState.getFlag('ADMIN_PRINTER_DOC_CHECKED') &&
      gameState.getFlag('ADMIN_DRAWER_MANUAL_CHECKED');
    if(!complete) return;
    gameState.setFlag('ADMIN_IDENTITY_PUZZLE_RESOLVED',true);
    gameState.setFlag('ECHO_2117_KNOWN',true);
    gameState.markTaskComplete('P1_ADMIN_IDENTITY_PUZZLE');
    gameState.addEvidence(1);
    uiManager.showSubtitle('值班醫師','「名冊是空的，補登單卻寫我 21:17 已完成巡查……而備忘錄又說最後完成交班的人才算值班醫師。這三份資料不可能同時是真的。」',6200);
  }

  return {
    get fastPathWorldPreload(){return fastPathWorldPreload}, registerBed33Clue,
    trigger409PostSealKnock, triggerPost2117DutyRoomSequence, startStoryPhoneCall,
    unlockSecondCampusAccess, completeM5IfReady, establishCanonicalIdentity, playB2FireRecap,
    triggerFinalPatientizationFailure, revealFinal316Handoff, resolveAdminIdentityPuzzleIfReady
  };
}
