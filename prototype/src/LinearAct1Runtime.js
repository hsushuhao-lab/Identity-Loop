import { prepareZoneWithRetry } from './art/ZoneReadiness.js';
import { gameState } from './core/GameState.js';
import { soundManager } from './audio/SoundManager.js';

export function createLinearRuntime(runtime,events,helpers) {
  const {
    identityLoopMode, exploring, persistentMemory, controller, cinematicDirector, worldRouter,
    dutyEvents, uiManager, actPresentationDirector, loopManager
  } = runtime;
  const {
    registerBed33Clue, triggerPost2117DutyRoomSequence, startStoryPhoneCall, completeM5IfReady
  } = events;
  const {
    completeFirstCampus4FWardReport, completeSecondCampus5FWardReport
  } = helpers;

  function triggerGhostRegistrationCinematic(){
    const targetYaw=Math.atan2(controller.position.x-13,8.55+controller.position.z);
    const turn=Math.atan2(Math.sin(targetYaw-controller.yaw),Math.cos(targetYaw-controller.yaw));
    const registrationZone=worldRouter.activeZoneInstance;
    const showRegistrationStage=stage=>{registrationZone.registrationStage=stage;registrationZone.syncStoryState();};
    void cinematicDirector.play({
      id:'00_33_GHOST_REGISTRATION',
      durationMs:3200,
      onComplete:()=>showRegistrationStage(3),
      keyframes:[{at:.55,yaw:turn*.72,pitch:-.008},{at:.78,yaw:turn,pitch:0},{at:1,yaw:0,pitch:0}],
      cues:[
        {at:.22,run:()=>{
          document.body.classList.add('his-flicker');
          setTimeout(()=>document.body.classList.remove('his-flicker'),460);
        }},
        {at:0,run:()=>showRegistrationStage(0)},
        {at:.30,run:()=>showRegistrationStage(1)},
        {at:.48,run:()=>{showRegistrationStage(2);soundManager.playComputerBeep();}},
        {at:.72,run:()=>{showRegistrationStage(3);soundManager.playPaperSign();}}
      ]
    }).then(()=>{controller.enabled=true;})
      .catch(error=>{controller.enabled=true;console.error('[cinematic] 00:33 registration failed',error);});
  }

  function update(){
    if(worldRouter.activeZoneId==='first_campus_2f' && controller.enabled && !cinematicDirector.activeId &&
      gameState.getFlag('GHOST_REGISTRATION_AVAILABLE') && !gameState.getFlag('LEGEND_ER0033_RESOLVED') && !gameState.getFlag('CG_00_33_GHOST_REGISTRATION_PLAYED') &&
      controller.position.x>10.5 && controller.position.x<15.5 && controller.position.z>-9.7 && controller.position.z<-4.5){
      triggerGhostRegistrationCinematic();
    }
    actPresentationDirector.update();
    if(gameState.getFlag('BRIDGE_REFLECTION_NOTICE_PENDING')){
      gameState.setFlag('BRIDGE_REFLECTION_NOTICE_PENDING',false);
      gameState.setFlag('BRIDGE_REFLECTION_NOTICE_SEEN',true);
      controller.enabled=false;controller.cancelAutoMove();
      controller.onInteract({type:'bridge_loop_event',forcedReflection:true});
    }
    if(gameState.getFlag('FAST_PATH_3F')&&gameState.getFlag('OPENED_316')&&!gameState.getFlag('FAST_PATH_316_ENTERED')&&worldRouter.activeZoneId==='first_campus_3f'){
      const p=controller.position;
      if(p.x>3.2&&p.x<10.8&&p.z>2.8&&p.z<8.2){
        gameState.setFlag('FAST_PATH_316_ENTERED',true);
        startStoryPhoneCall('FAST_PATH_316');
      }
    }
    if(gameState.getFlag('BRIDGE_OVERRIDE_PENDING')){
      const manualLookback=gameState.getFlag('BRIDGE_MANUAL_LOOKBACK_AFTER_SAFE_CHOICE');
      gameState.setFlag('BRIDGE_OVERRIDE_PENDING',false);
      gameState.setFlag('BRIDGE_NO_LOOKBACK_RULE_ACTIVE',false);
      gameState.setFlag('BRIDGE_MANUAL_LOOKBACK_AFTER_SAFE_CHOICE',false);
      loopManager.triggerLegendOverride('BRIDGE',{
        legend:'LEGEND 04 — 不能回頭的天橋',
        reason:manualLookback
          ?'你明明選擇了忍住不回頭，卻在回程親自轉身看向身後。'
          :'你已經回頭三次。'
      });
    }

    // After the 21:17 bootstrap the player is explicitly sent back to the 4F duty room.
    // Crossing into the room automatically advances the story; no hidden E target is required.
    if(
      !identityLoopMode && !exploring && worldRouter.activeZoneId==='first_campus_4f' &&
      gameState.getFlag('POST_2117_RETURN_TO_DUTY_ROOM') &&
      !gameState.getFlag('POST_2117_DUTY_CALL_DONE')
    ){
      const bounds=worldRouter.activeZoneInstance?.dutyRoom?.bounds;
      if(bounds){
        const [x1,z1,x2,z2]=bounds;
        const p=controller.position;
        if(p.x>=Math.min(x1,x2)&&p.x<=Math.max(x1,x2)&&p.z>=Math.min(z1,z2)&&p.z<=Math.max(z1,z2)){
          triggerPost2117DutyRoomSequence();
        }
      }
    }
  }

  async function interact(interactable){
    if (interactable.type === 'second_campus_nursing_report') {
      // Legacy QA compatibility only; production UI no longer exposes this hotspot.
      completeSecondCampus5FWardReport();
    } else if (interactable.type === 'second_chest_patient') {
      if(!gameState.getFlag('SECOND_CAMPUS_ACCESS')){
        uiManager.showSubtitle('值班醫師','「我現在沒有第二院區權限。」',2200);
        return;
      }
      if(!gameState.getFlag('SECOND_CAMPUS_5F_REPORTED')){
        uiManager.showSubtitle('值班醫師','「先到護理站報到，確認病人身分與床位。」',2600);
        return;
      }
      if(!gameState.getFlag('SECOND_CHEST_PATIENT_SEEN')){
        gameState.setFlag('SECOND_CHEST_PATIENT_SEEN',true);
        persistentMemory.addJournalNote('CHEST_PATIENT','陳怡君因胸悶、心悸與焦慮前來；生命徵象穩定，表現符合焦慮伴隨換氣過度。');
        worldRouter.activeZoneInstance?.syncStoryState?.();
        uiManager.showSubtitle('值班醫師','「生命徵象穩定，心電圖也沒有急性變化。先陪她放慢呼吸，這比較像焦慮引起的換氣過度。」',5200);
      }else uiManager.showSubtitle('陳怡君','「胸口好多了，謝謝醫師。」',2800);
    } else if (interactable.type === 'second_chest_roster_clue') {
      if(!gameState.getFlag('M4_CHEST_RESOLVED')){
        uiManager.showSubtitle('值班醫師','「先完成病人評估與醫囑單查核，再看這張舊名冊。」',2800);
        return;
      }
      if(!gameState.getFlag('M4_NAME_CLUE_FOUND')){
        persistentMemory.setTrueNameFragment('frag_givenName_1','守');
        persistentMemory.addJournalNote('TRUE_NAME_SHOU','第二院區病床旁的舊名冊殘頁：第一線：張 守 [墨漬]。');
        gameState.setFlag('M4_NAME_CLUE_FOUND',true);
        controller.enabled=false;
        uiManager.openArchiveDocument({title:interactable.documentTitle,pages:interactable.pages});
      }
    } else if (interactable.type === 'floor6_stethoscope_search') {
      if(!gameState.getFlag('FLOOR6_STETHOSCOPE_FOUND')){
        gameState.setFlag('FLOOR6_STETHOSCOPE_FOUND',true);
        worldRouter.activeZoneInstance?.syncStoryState?.();
        soundManager.playClick();
        uiManager.showSubtitle('值班醫師','「摸到一個冰冷的金屬物件……是老舊聽診器。」',3600);
      }
    } else if (interactable.type === 'floor6_stethoscope_inspect') {
      if(!gameState.getFlag('FLOOR6_STETHOSCOPE_FOUND')||gameState.getFlag('FLOOR6_STETHOSCOPE_INSPECTED'))return;
      controller.enabled=false;
      uiManager.openStoryChoice({
        title:'6F｜老舊聽診器近距離檢視',
        body:`金屬表面氧化，胸件周圍滿是刮痕，黑色管線已經龜裂。刻字被灰塵和污垢覆住。

  要翻到胸件背面，還是先擦掉表面的灰塵？`,
        primaryText:'翻到胸件背面',
        secondaryText:'擦掉表面灰塵',
        onPrimary:revealTrueName,
        onSecondary:revealTrueName
      });
      function revealTrueName(){
        gameState.setFlag('FLOOR6_STETHOSCOPE_INSPECTED',true);
        gameState.setFlag('M5_NAME_CLUE_FOUND',true);
        persistentMemory.setTrueNameFragment('frag_givenName_2','恆');
        persistentMemory.addJournalNote('TRUE_NAME_HENG','在 6F 焦黑器材旁找到的老舊聽診器，經翻面／拭塵後讀到「祝 守恆 醫師／1997／執業誌慶」。');
        worldRouter.activeZoneInstance?.syncStoryState?.();
        uiManager.showSubtitle('聽診器胸件背面','「祝 守恆 醫師\n1997\n執業誌慶」',4200);
        controller.enabled=true;
      }
    } else if (interactable.type === 'second_chest_transfer') {
      if(!gameState.getFlag('SECOND_CHEST_PATIENT_SEEN')){
        uiManager.showSubtitle('值班醫師','「標題是『病人處置醫囑』。先去 504B 看過陳怡君，再回來核對內容。」',3000);
        return;
      }
      if(gameState.getFlag('M4_CHEST_RESOLVED')){
        uiManager.showSubtitle('值班醫師','「這張醫囑單已經預填「轉入第一院區 409A」，而且已經有我的名字。」',3000);
        return;
      }
      controller.enabled=false;
      uiManager.openStoryChoice({
        title:'第二院區｜病人處置醫囑',
        body:`陳怡君，主訴胸悶與心悸。生命徵象穩定，心電圖沒有急性變化；評估符合焦慮伴隨換氣過度。

  重新核對病人後才發現，這份「病人處置醫囑」已事先填妥「轉入第一院區 409A」，預審醫師「李承禮 MED-820316」。

  護理師：「醫師你剛剛開好了，現在簽名就好。」

  值班醫師（低聲）：「李承禮醫師？我剛剛也有這張醫囑單嗎？」`,
        primaryText:'補上簽名',
        secondaryText:'拒絕簽署並重新查核',
        onPrimary:()=>loopManager.triggerLegendOverride('CHEST',{legend:'LEGEND 03 — 事先填妥的醫囑單',reason:'醫囑已預填轉入 409A。'}),
        onSecondary:()=>{
          gameState.setGameTime('01:45');
          gameState.setFlag('M4_CHEST_RESOLVED',true);
          gameState.setFlag('CHEST_RECORD_MATCH',true);
          persistentMemory.resolveLegend('chestPain');
          persistentMemory.addJournalNote('CHEST_RESOLVED','焦慮引起的胸悶已改善；醫囑單卻事先填妥「轉入第一院區 409A」，並留有「李○○」簽名。');
          persistentMemory.raiseErosion(1);
          uiManager.showSubtitle('第二院區護理師','「這張單明明有李承禮的預審章……你又說 409-A 根本不能收治。」',4400);
          controller.enabled=true;
        }
      });  } else if (interactable.type === 'bridge_loop_event') {
      if(!gameState.getFlag('M5_CCTV_RESOLVED')){
        uiManager.showSubtitle('值班醫師','「第二院區監控室那段影像還沒看完。裡面出現了不存在的 6F，先回去確認。」',4200);
        uiManager.updateTasks();
        return;
      }
      if(gameState.getFlag('M5_BRIDGE_RESOLVED')){
        uiManager.showSubtitle('值班醫師','「一直往前。不要回頭。」',2200);return;
      }
      controller.enabled=false;
      const openBridgeChoice=()=>uiManager.openStoryChoice({
        title:'8F 天橋｜窗戶倒影',
        body:'走到一半，腳步忽然停住。窗戶倒影裡多出一個穿白袍的人影。她站在你身後，雙臂平舉，雙手交疊。\n\n要回頭看清楚，還是忍住不回頭？',
        primaryText:'回頭看清楚',
        secondaryText:'忍住，不要回頭',
        onPrimary:()=>loopManager.triggerLegendOverride('BRIDGE',{legend:'LEGEND 04 — 不能回頭的天橋',reason:'另一位值班醫師已通過。'}),
        onSecondary:()=>{
          gameState.setGameTime('02:00');
          gameState.setFlag('M5_BRIDGE_RESOLVED',true);
          gameState.setFlag('M5_BRIDGE_COMMITTED',true);
          gameState.setFlag('M5_ROUTE_CHOICE_RESOLVED',true);
          gameState.setFlag('BRIDGE_NO_LOOKBACK_RULE_ACTIVE',true);
          gameState.setFlag('BRIDGE_MANUAL_LOOKBACK_AFTER_SAFE_CHOICE',false);
          worldRouter.activeZoneInstance?.armManualNoLookbackRule?.();
          persistentMemory.resolveLegend('bridge');
          persistentMemory.addJournalNote('BRIDGE_SAFE','越過天橋中線後不要回頭；選擇忍住只代表沒有在倒影事件轉身，離開天橋以前仍不能自己回頭。');
          completeM5IfReady();
          uiManager.showSubtitle('值班醫師','「忍住……不要回頭。走出天橋以前，都不要看後面。」',3600);
          controller.enabled=true;
        }
      });
      const bridge=worldRouter.activeZoneInstance;
      if(interactable.forcedReflection&&bridge?.returnBridgeActive){
        void cinematicDirector.play({
          id:'SKYBRIDGE_RETURN_WHITE_COAT',
          durationMs:2900,
          keyframes:[{at:.32,yaw:-1.05,pitch:-.008},{at:.67,yaw:-2.75,pitch:0},{at:.86,yaw:-Math.PI,pitch:0},{at:1,yaw:0,pitch:0}],
          cues:[
            {at:.12,run:()=>soundManager.playDoorLockClack()},
            {at:.34,run:()=>{if(bridge.bridgeAnomalyLight)bridge.bridgeAnomalyLight.intensity=.82;}},
            {at:.53,run:()=>{document.body.classList.add('his-flicker');setTimeout(()=>document.body.classList.remove('his-flicker'),460);}},
            {at:.68,run:()=>soundManager.playTrolleyWheelPass()},
            {at:.78,run:()=>uiManager.showSubtitle('值班醫師','「玻璃裡沒有推床。輪子卻壓過了我剛走過的那條縫。」',2600)}
          ],
          onComplete:openBridgeChoice
        }).then(played=>{if(!played)openBridgeChoice();})
          .catch(error=>{console.error('[cinematic] skybridge return reflection failed',error);openBridgeChoice();});
        return;
      }
      openBridgeChoice();
    } else if (interactable.type === 'floor6_safe_return') {
      if(!gameState.getFlag('FLOOR6_STETHOSCOPE_FOUND')){
        uiManager.showSubtitle('值班醫師','「等等……焦黑器材旁好像有東西在反光，應該先看一下。」',3400);
        return;
      }
      if(!gameState.getFlag('FLOOR6_STETHOSCOPE_INSPECTED')){
        uiManager.showSubtitle('值班醫師','「那個反光的是老舊聽診器，胸件背面像有刻字，應該看清楚。」',3400);
        return;
      }
      if(!gameState.getFlag('M6_FLOOR6_RESOLVED')){
        gameState.setFlag('M6_FLOOR6_RESOLVED',true);
        gameState.setFlag('VERTICAL_PROOF_FRAGMENT',true);
        persistentMemory.resolveLegend('floor6');
        persistentMemory.addJournalNote('FLOOR6_SAFE','文史相簿與監控都證明 6F 臨床技能教學室曾存在。取得證物後不要深入濃煙區；先查警衛門禁。');
        persistentMemory.raiseErosion(1);
      }
      gameState.setFlag('SECURITY_RECORD_OBJECTIVE',true);
      controller.enabled=false;
      await prepareZoneWithRetry('first_campus_1f');
      worldRouter.loadZone('first_campus_1f','first_1f_lift');
      controller.enabled=true;
      if(identityLoopMode)return;      // the route script says what comes next
      uiManager.showSubtitle('值班醫師','「如果這個樓層真的不存在，電梯系統不一定會留下正常紀錄……但夜間門禁和監視系統一定會記錄有人經過。去一樓警衛台。」',5400);
    } else if (interactable.type === 'guard_sign_2117') {
      if(!gameState.getFlag('NIGHT_PATROL_RETURN_3F'))return;
      if(!gameState.getFlag('GUARD_SIGN_EXAMINED')){
        gameState.setFlag('GUARD_SIGN_EXAMINED',true);
        const zone=worldRouter.activeZoneInstance;
        if(zone?.guardLog2117)zone.guardLog2117.userData.interactable=true;
        soundManager.playPaperSign();
        uiManager.showSubtitle('值班醫師','「21:17……三樓巡查完成？現在就是 21:17。這不是剛好，是有人先替我寫好了。」',5200);
        uiManager.updateTasks();
      }else{
        uiManager.showSubtitle('值班醫師','「牌子上的 21:17 沒變。桌上的簽名簿才是關鍵。」',2800);
      }
    } else if (interactable.type === 'guard_book_2117') {
      if(!gameState.getFlag('NIGHT_PATROL_RETURN_3F'))return;
      if(!gameState.getFlag('GUARD_SIGN_EXAMINED')){
        uiManager.showSubtitle('值班醫師','「先把牆上的查哨紀錄看清楚。」',2400);
        return;
      }
      if(!gameState.getFlag('BOOTSTRAP_2117_RESOLVED')){
        gameState.setFlag('BOOTSTRAP_2117_RESOLVED',true);
        gameState.setFlag('TIME_PROOF_FRAGMENT',true);
        gameState.setFlag('POST_2117_RETURN_TO_DUTY_ROOM',true);
        gameState.setFlag('SANDBOX_MODE',false);
        persistentMemory.learnCode('code_0217');
        persistentMemory.addJournalNote('ECHO_2117','17點看到的「21:17 三樓巡查完成」，最後是我自己回來完成的。');
        gameState.setGameTime('21:17');
        soundManager.playPaperSign();
        uiManager.showSubtitle('值班醫師','「筆跡不是我的……但簽的卻是我的名字。原來那行 21:17，不是預言，是我正在把它完成。」',6200);
        setTimeout(()=>uiManager.showSubtitle('值班醫師','「先回 4F 值班室。我要把今晚發生的事情整理清楚。」',3600),1500);
        uiManager.updateTasks();
      }else{
        uiManager.showSubtitle('值班醫師','「這一行已經完成了。下一次異常不該現在就出現。」',2600);
      }
    } else if (interactable.type === 'er_exit_notice') {
      uiManager.showSubtitle('夜間出入口告示','「此門只進不出。」',2600);
    } else if (interactable.type === 'er_ghost_registration') {
      if(!gameState.getFlag('GHOST_REGISTRATION_AVAILABLE')){
        uiManager.showSubtitle('急診掛號系統','目前沒有待處理的異常掛號。',2200);
        return;
      }
      if(gameState.getFlag('LEGEND_ER0033_RESOLVED')){
        uiManager.showSubtitle('值班醫師','「00:33 那筆掛號已經查過了。現場始終沒有對應的病人。」',3200);
        return;
      }
      gameState.setGameTime('00:33');
      controller.enabled=false;
      uiManager.openStoryChoice({
        title:'00:33｜急診掛號紀錄',
        body:'掛號編號：1998-ER-0217\n建檔時間：00:33\n\n護理師：「檢傷區、候診區、留觀床都沒有人。」\n\n系統提供「建立新病歷」與「僅查閱舊索引」兩種處理方式。',
        primaryText:'建立新病歷',
        secondaryText:'只查閱，不建立',
        onPrimary:()=>loopManager.triggerLegendOverride('ER0033',{legend:'LEGEND 02 — 00:33 急診掛號',reason:'你已完成掛號。'}),
        onSecondary:()=>{
          gameState.setFlag('ER0033_SLIP_COLLECTED',true);
          persistentMemory.addJournalNote('ER0033_SLIP','00:33 系統已有一筆劉志遠／ENG-860214 的 1998-ER-0217 掛號，但急診現場沒有病人。先不要建新檔，把舊掛號聯帶回 316 查封存索引。');
          uiManager.showSubtitle('值班醫師','「不能用現在的 HIS 建檔。把這張 1998-ER-0217 帶回 316 查舊索引。」',4400);
          controller.enabled=true;
        }
      });
    } else if (interactable.type === 'p1_action') {
      const action=interactable.action;
      if(action==='NURSE_REPORT'){
        // Legacy compatibility only. Production reporting is completed by opening
        // a ward access door; no separate nursing-board interaction is required.
        completeFirstCampus4FWardReport();
      } else if(action==='NORMAL_EVENT'){
        if(!gameState.isTaskComplete('P1_4F_REPORT')) return uiManager.showSubtitle('值班醫師','「先去護理站報到。」',2500);
        if(gameState.isTaskComplete('P1_NORMAL_EVENT_DONE')) return;
        dutyEvents.complete('P1_NORMAL_EVENT_DONE','19:30');
        interactable.interactable=false;
        registerBed33Clue('KNOCK_408C_49');
        worldRouter.activeZoneInstance?.setDutyDoorClosed?.(true);
        uiManager.showDialogue([
          {speaker:'408C 老先生',text:'「隔壁有人敲牆，固定四下，停一下，再九下。」'},
          {speaker:'值班醫師',text:'「只有敲擊聲嗎？有聽到人說話嗎？」'},
          {speaker:'408C 老先生',text:'「只有敲牆，沒有人說話。」'},
          {speaker:'值班醫師',text:'「其他人也聽到了嗎？會不會是水管、推車或整修的聲音？」'},
          {speaker:'408C 老先生',text:'「我問過了，他們說沒聽到。我也不知道是不是水管。」'},
          {speaker:'值班醫師',text:'「409 明明封閉整修。是環境聲音，還是知覺異常？先確認現場，現在還不能下結論。」'}
        ]);
        uiManager.updateTasks();
      } else if(action==='ER_ASSESS'){
        if(!gameState.getFlag('P1_ER_CALL_ANSWERED')) return uiManager.showSubtitle('值班醫師','「先接聽值班室電話，確認急診通知。」',2500);
        dutyEvents.complete('P1_ER_ASSESSMENT_DONE','20:25');
        gameState.setFlag('ER_JANE_DOE_WRISTBAND',false);
        gameState.setFlag('ER_UNKNOWN_MALE_TAG',true);
        gameState.setFlag('B_PANEL_CLUE_KNOWN',true);
        persistentMemory.rememberEvidence('M3_ER_PHOTO');
        gameState.setFlag('ER_LIU_IDENTITY_REVEALED',true);
        persistentMemory.addJournalNote('LIU_MAINTENANCE_TAG','劉志遠／ENG-860214／工務機電技師。燒焦吊牌另標示 6F SKILL LAB／B-PANEL；劉志遠反覆說「不要拉三個、紫色燈、王世榮有鑰匙」。');
        worldRouter.activeZoneInstance?.syncStoryState?.();
        uiManager.showDialogue([
          {speaker:'工務識別吊牌',text:'劉志遠／ENG-860214／工務機電技師'},
          {speaker:'值班醫師',text:'「這名字好熟悉，在哪裡看過？」'},
          {speaker:'劉志遠',text:'「不要……不要拉三個……六樓……紫色的燈……B-Panel 在一樓警衛台後面……王世榮有鑰匙……」'}
        ]);
      } else if(action==='ER_NOTE'){
        if(!gameState.isTaskComplete('P1_ER_ASSESSMENT_DONE')) return uiManager.showSubtitle('值班醫師','「先完成病人評估。」',2500);
        dutyEvents.complete('P1_ER_NOTE_DONE','20:30');
        worldRouter.activeZoneInstance?.syncStoryState?.();
        gameState.setFlag('FORCE_3F_ELEVATOR_STOP',true);
        uiManager.showSubtitle('值班醫師','「評估紀錄：劉志遠，ENG-860214，工務機電技師。他沒有任何機房鑰匙；他只知道 B-Panel 與王世榮。鑰匙應該在警衛系統。」',5200);
      } else if(action==='END_SHIFT'){
        if(!gameState.isTaskComplete('P1_RETURN_4F')) return uiManager.showSubtitle('值班醫師','「還沒到可以休息的時候。」',2500);

        if(gameState.getFlag('BOOTSTRAP_2117_RESOLVED')&&!gameState.getFlag('POST_2117_DUTY_CALL_DONE')){
          triggerPost2117DutyRoomSequence();
          return;
        }

        if(gameState.isTaskComplete('ACT1_NORMAL_FLOW')||gameState.getFlag('NIGHT_PATROL_RETURN_3F')) return;
        dutyEvents.complete('ACT1_NORMAL_FLOW','21:00');
        uiManager.showSubtitle('值班醫師','「桌上怎麼有熱咖啡？剛剛值班室鑰匙都在我身上，是誰進來了？」');
        setTimeout(()=>{
          if(gameState.getFlag('NIGHT_PATROL_RETURN_3F')) return;
          gameState.setGameTime('21:15');
          startStoryPhoneCall('NIGHT_PATROL_2115');
        },2200);
      }
      controller.currentInteractable=null;uiManager.showPrompt(null);
    }
  }

  return {interact,update};
}
