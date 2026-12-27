import {runtimeSource} from './scripts/runtime-source.mjs';
import {openAt,reopen,askedIn,checkQuestion,cardOf,wordsOf} from './scripts/story/play.mjs';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
import assert from 'node:assert/strict';
import { IdentityManager, IDENTITY_PROFILES, IDENTITY_STORAGE_KEY } from './src/core/IdentityManager.js';
import { CANDIDATES, SIGN_OUT_TEXT } from './src/story/CaseNotes.js';
import { IDENTITY_ROUTES, ROUTE_STEPS } from './src/story/IdentityRoutes.js';
import { WORLD_SPAWNS } from './src/world/shared/WorldRoutes.js';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { anonymousNarrative, maskIdentity, worldNarrative } from './src/story/IdentityPrivacy.js';
import { drawCharacterStrip } from './src/art/CharacterPortraitArt.js';
import { buildVictimMap } from './src/story/B2FireRecapDirector.js';
console.warn=console.info=()=>{};
const expected={
  ZHANG:['ZHANG_OPEN_4F','M2','M1','ZHANG_OUTBOUND_8F','M4','ZHANG_SECOND_CAMPUS_SECURITY','M5','M3','ZHANG_2F_PRESENCE_CHECK','ZHANG_4F_WITNESS_RETURN','ZHANG_3F_OBSERVATION_RECORD','M6','M7','B2','ZHANG_3F_ARCHIVE','M9'],
  LI:['M1','M2','LI_DUTY_CALL_2000','LI_ER_2005','LI_RETURN_DUTY_2117','LI_2117_PATROL','LI_RETURN_DUTY_0033','LI_ER_0033','LI_316_ARCHIVE','LI_OUTBOUND_8F','M4','M5','M6','M7','B2','LI_3F_EVIDENCE','M9'],
  ZHOU:['ZHOU_OPEN_8F','M4','M5','M1','M2','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK','M3','ZHOU_1F_WARNING_CALL','ZHOU_2F_WARNING_READBACK','ZHOU_2117_RETURN','M6','M7','B2','M8','M9'],
  CHEN:['CHEN_OPEN_SKYBRIDGE','M4','M5','M1','M2','CHEN_1F_TRANSIT_LOG','M3','CHEN_2F_HANDOFF_RECEIPT','CHEN_4F_DESTINATION_CHECK','CHEN_3F_ROUTE_RECONCILE','M6','M7','B2','CHEN_M8_DISPATCH','M9']
};
const storage=()=>({value:null,getItem(){return this.value;},setItem(_,value){this.value=value;}});
for(const [identity,route] of Object.entries(expected)){
  const store=storage();
  let manager=IdentityManager.createForTest(identity,store);
  assert.deepEqual(manager.route,route);
  assert.deepEqual(IDENTITY_ROUTES[identity],route);
  for(const [index,step] of route.entries()){
    assert.equal(manager.currentRouteStep,step);
    assert.equal(manager.runSave.currentRouteStep,index);
    assert.deepEqual(manager.runSave.completedStoryModules,route.slice(0,index));
    const before=store.value;
    assert.equal(manager.completeRouteStep('INVALID'),false);
    if(step!=='M9'){
      assert.equal(manager.completeRouteStep('M9'),false);
      if(route[index+1]!=='M9')assert.equal(manager.advanceMilestone('M9'),false);
      assert.equal(manager.commitM9(identity,identity).reason,'M9_NOT_ACTIVE');
      assert.equal(store.value,before);
      assert.equal(manager.completeRouteStep(step),true);
      assert.equal(manager.completeRouteStep(step),false);
    }else{
      assert.equal(manager.completeRouteStep(step),false);
      assert.equal(manager.commitM9(identity,identity).type,'GOOD_END');
    }
    manager=new IdentityManager(store);
    if(identity==='ZHANG'&&step==='M2')assert.equal(manager.runSave.completedStoryModules.includes('M1'),false);
  }
  assert.equal(manager.currentRouteStep,null);
  const ended=store.value;
  manager.restoreOrStartRun();
  assert.equal(store.value,ended);
  assert.equal(manager.runSave.runEnded,true);
  assert.equal(manager.commitM9(identity,identity).reason,'ALREADY_COMMITTED');
  assert.deepEqual(manager.runSave.completedStoryModules,route);
  assert.deepEqual(manager.startNewRun({restart:true,forceIdentity:identity}).metaSave.completedGoodEnds,[identity]);
  assert.equal(manager.currentRouteStep,route[0]);
  console.log(`PASS route ${identity}: exact order, guarded progression, reload at every step, one final commit, restart retains good ending`);
}
for(const [step,data] of Object.entries(ROUTE_STEPS)){
  assert.equal(WORLD_SPAWNS[data.spawn]?.zoneId,data.zoneId,step);
  assert.doesNotMatch(data.label,/ZHANG|ZHOU|CHEN|\bLI\b|張|李|周|陳/);
  assert.ok(data.time===null||/^\d{2}:\d{2}$/.test(data.time));
}

// Regression: M1 means "arrive at 316", never "spawn inside 316".
// The actual handoff completes only after using the real patrol-point key,
// opening the real office door, and crossing into the office volume.
assert.equal(ROUTE_STEPS.M1.spawn,'m0_316_entrance');
assert.equal(WORLD_SPAWNS[ROUTE_STEPS.M1.spawn].name,'316 總醫師室門口');
const mainSourceFor316=runtimeSource;
const placesOf=(step,identity)=>getIdentityRouteScene(step,identity).map(beat=>beat.bind.ids||Object.keys(beat.bind));
for(const identity of Object.keys(expected)){
  // The door is only an obstacle once, and never a riddle: the duty book is behind it.
  const run=await openAt(identity,'M1'),{director,screen,gameState,manager}=run;
  assert.equal(director.bindingFor().id,'DUTY_LOG');assert.equal(director.bindingFor().officeGate,true);
  assert.equal(gameState.getFlag('OPENED_316')===true,false);
  assert.match(screen.objective,/316/);assert.match(screen.hint(),/門/,identity+': outside, the hint is about the door');
  gameState.setFlag('OPENED_316',true);director.update();
  assert.doesNotMatch(screen.hint(),/推開|開門/,identity+': inside, it is about the book');
  assert.equal(gameState.isTaskComplete('DUTY_LOG'),false);assert.equal(gameState.isTaskComplete('KEY_PICKUP'),false);
  // Signed in, logged in, keys in hand: only then is the handoff over.
  while(director.step==='M1'){
    if(director.beatIndex<director.beats.length-1)assert.equal(manager.runSave.completedStoryModules.includes('M1'),false);
    await screen.begin();await screen.finish(()=>1);
  }
  for(const task of ['DUTY_LOG','E_HANDOFF','KEY_PICKUP'])assert.equal(gameState.isTaskComplete(task),true,`${identity}: ${task}`);
  for(const flag of ['STAFF_ACCESS_CARD','HIS_CREDENTIALS','LOCKER_OPENED'])assert.equal(gameState.getFlag(flag),true,`${identity}: ${flag}`);
  // The keys are the shift's, not the tab's.
  const back=await reopen(run);
  assert.equal(back.gameState.getFlag('STAFF_ACCESS_CARD'),true);assert.equal(back.gameState.isTaskComplete('KEY_PICKUP'),true);
}
console.log('PASS M1 regression: starts outside locked 316; physical entry starts handoff, which completes only after log/HIS/key-card');

const guardSource=readFileSync(new URL('./src/world/zones/FirstCampus1F.js',import.meta.url),'utf8');
assert.match(guardSource,/reflectionFrame\.position\.set\(-15\.76,1\.92,-4\.35\)/,'on the wall beside the guard, not on his desk');
assert.match(guardSource,/new THREE\.PlaneGeometry\(2\.52,1\.62\)/);
assert.match(guardSource,/id:'IDENTITY_GUARD_PHONE'/);
assert.match(guardSource,/OldGuardPost_DeskPhone_Handset/);
assert.doesNotMatch(guardSource,/label:'查看警衛台上的事故前設備照片'/);

// ZHOU: the wall photo, the guard, the phone on his desk, the ER, and what is read back to him.
const zhou=step=>wordsOf('ZHOU',step);
assert.deepEqual(placesOf('ZHOU_1F_PHOTO','ZHOU'),[['OLD_GUARD_POST'],['IDENTITY_GUARD_REFLECTION_PHOTO','OLD_GUARD_POST']]);
assert.deepEqual(placesOf('ZHOU_SECURITY_TALK','ZHOU'),[['OLD_GUARD_POST']]);
assert.match(zhou('ZHOU_SECURITY_TALK'),/櫃台的電話[\s\S]*要找拍照的醫師/);
assert.match(zhou('ZHOU_2F_WARNING_READBACK'),/409 封閉房，無病人/);
// A memo that was never delivered: first what the pencil brings back, then the sheet itself.
const memo=await openAt('ZHOU','M4',{beat:2});
assert.equal(memo.gameState.getFlag('UNDELIVERED_MEMO_FRAGMENT')===true,false);
await memo.screen.begin();
while(!memo.screen.act)await memo.screen.read();
assert.equal(memo.screen.act.act,'hold');assert.match(memo.screen.act.label,/塗/);
await memo.screen.finish();
assert.equal(memo.gameState.getFlag('UNDELIVERED_MEMO_FRAGMENT'),true);
await memo.screen.begin();await memo.screen.finish();
const memoWords=memo.screen.shown.map(line=>line.text).join('\n');
assert.match(memoWords,/那張單子不要簽/);assert.match(memoWords,/我要叫誰等一下？/);
assert.doesNotMatch(memoWords,/守恆|承禮|啟文|柏勳/,'whoever it was for cannot be read');
assert.doesNotMatch(zhou('ZHOU_OPEN_8F')+zhou('M4'),/煙嗆死/);
// The bridge: he may look back or not. Neither rolls the route back.
await checkQuestion('ZHOU','M5','ZHOU_BRIDGE_LOOKBACK_SEEN');
for(const side of [0,1]){
  const {run}=await askedIn('ZHOU','M5','ZHOU_BRIDGE_LOOKBACK_SEEN');
  assert.equal(run.gameState.getFlag('M5_BRIDGE_RESOLVED')===true,false);
  await run.screen.answer(side);await run.screen.finish();
  assert.equal(run.gameState.getFlag('M5_BRIDGE_RESOLVED'),true);assert.equal(run.director.step,'M1');
}
// The ward knows him by his face and by the hour. The knocking has a number.
assert.match(zhou('M2'),/408C/);assert.match(zhou('M2'),/四下，停，九下/);
const routeDirectorSource=readFileSync(new URL('./src/story/IdentityRouteDirector.js',import.meta.url),'utf8');
assert.match(routeDirectorSource,/ensureIdentityDutyAccess\(\)/);
assert.match(routeDirectorSource,/setFlag\('STAFF_ACCESS_CARD', true\)/);
assert.match(routeDirectorSource,/\['KEY_PICKUP','DUTY_LOG','E_HANDOFF'\]/);
// The camera is his. At the last door he uses it or he reads aloud, and both are heard.
const door=await openAt('ZHOU','M8');
assert.deepEqual(placesOf('M8','ZHOU')[0],['BED33_409_SEALED']);assert.match(zhou('M8'),/快門|相機|閃/);
assert.equal(door.director.bindingFor().id,'BED33_409_SEALED');
const soundSource=readFileSync(new URL('./src/audio/SoundManager.js',import.meta.url),'utf8');
assert.match(soundSource,/playCameraShutter\(\)/);
console.log('PASS Zhou polish: pencil rubbing -> the memo itself -> a look back on the bridge without route rollback -> the camera at the last door');
console.log('PASS Zhou regression: guard -> wall photo -> ringing phone -> 2F -> what is read back; M1 grants durable duty access');

const wardSource=readFileSync(new URL('./src/world/shared/WardFloorplan.js',import.meta.url),'utf8');
assert.match(wardSource,/Identity4F_WardSpareKey/);
assert.match(wardSource,/Identity4F_TemporaryAccessCard/);
assert.doesNotMatch(wardSource,/Identity4F_Nurse_LinWanZhen|IdentitySecond5F_Nurse_LinWanZhen/);
assert.match(wardSource,/first_station_A/);
assert.match(wardSource,/second_station_A/);
assert.doesNotMatch(wardSource,/Identity4F_Intercom/);
assert.match(wardSource,/Identity4F_NurseStationComputer/);
assert.doesNotMatch(wardSource,/IdentitySecond5F_Intercom/);
assert.match(wardSource,/使用護理站電腦聯絡晚班護理師/);
assert.doesNotMatch(wardSource,/按下護理站對講機/);
assert.match(wardSource,/IDENTITY_4F_NURSE_STATION/);
assert.doesNotMatch(wardSource,/IDENTITY_403_PATIENT|Identity403PatientInteraction|identity_patient_403/);
assert.match(routeDirectorSource,/ZHANG_4F_SPARE_KEY_BORROWED/);
assert.match(routeDirectorSource,/IDENTITY_4F_TEMP_ACCESS_CARD/);
assert.doesNotMatch(routeDirectorSource,/IDENTITY_403_PATIENT/);
for(const identity of Object.keys(expected)){
  const stops=placesOf('M2',identity).flat();
  assert.deepEqual(stops.filter(id=>/408C|409/.test(id)),['408C_BED_PLAQUE','BED33_409_SEALED'],identity);
  assert.doesNotMatch(stops.join(),/BED33_BOARD|BED33_HIS_409/,identity);
}
assert.ok(mainSourceFor316.includes("borrowedWardSpareKey"));
assert.ok(mainSourceFor316.includes("/^room_40[1-8]$/.test"));
for(const [identity,route] of Object.entries(expected))for(const step of route)assert.doesNotMatch(wordsOf(identity,step),/403 病人|403 床邊紀錄|詢問 403/);
// ZHANG begins at the nurse station, coming in from outside, and is lent a key and a card there.
assert.deepEqual(placesOf('ZHANG_OPEN_4F','ZHANG'),[['IDENTITY_4F_NURSE_STATION']]);
const early=await openAt('ZHANG','ZHANG_OPEN_4F');
assert.equal(early.gameState.getFlag('ZHANG_4F_SPARE_KEY_BORROWED')===true,false);
await early.screen.begin();
assert.match(early.screen.text,/又從外面進來/);assert.match(early.screen.text,/408C 按鈴按一個下午了/,'and is told which bed is waiting');
await early.screen.finish();
assert.equal(early.gameState.getFlag('ZHANG_4F_SPARE_KEY_BORROWED'),true);assert.equal(early.gameState.getFlag('IDENTITY_4F_TEMP_ACCESS_CARD'),true);
assert.equal(early.director.step,'M2');assert.equal(early.director.bindingFor().id,'408C_BED_PLAQUE');
assert.match(routeDirectorSource,/triggerPatientization\(reason='IDENTITY_ROUTE_PATIENTIZATION'/);
assert.match(mainSourceFor316,/M2_BED33_APPROVAL_PATIENTIZATION/);
assert.match(readFileSync(new URL('./src/story/StorySounds.js',import.meta.url),'utf8'),/playBed33KnockPattern/);
assert.match(routeDirectorSource,/return !IDENTITY_STORY_CRITICAL_TYPES\.has\(data\?\.type\)/);
console.log('PASS M2 mainline: 4F workstation dialogue anchor -> 408C; other seeds retain 409/Bed33 branch; no floating 4F intercom');

assert.match(wardSource,/IdentitySecond5F_ConsultSpareKey/);
assert.match(wardSource,/IDENTITY_SECOND_5F_NURSE_STATION/);
assert.doesNotMatch(wardSource,/IdentitySecond5F_Nurse_LinWanZhen/);
assert.match(wardSource,/setIdentitySecondConsultKeyBorrowed/);
assert.match(routeDirectorSource,/SECOND_5F_CONSULT_KEY_BORROWED/);
for(const identity of Object.keys(expected))assert.deepEqual(placesOf('M4',identity)[0],['IDENTITY_SECOND_5F_NURSE_STATION'],identity);
assert.ok(mainSourceFor316.includes("borrowedSecondConsultKey"));
assert.ok(mainSourceFor316.includes("interactable.doorId==='room_504'"));
// Whoever comes to 5F before 316 has no keys yet: the nurse lends one for 504, and takes it back.
for(const [identity,returned] of [['ZHOU',2],['CHEN',1]]){
  const run=await openAt(identity,'M4'),{director,screen,gameState}=run,held=()=>gameState.getFlag('SECOND_5F_CONSULT_KEY_BORROWED')===true;
  assert.equal(director.bindingFor().id,'IDENTITY_SECOND_5F_NURSE_STATION');assert.equal(held(),false);
  for(let beat=0;beat<=returned;beat++){
    assert.equal(held(),beat>0,`${identity}: before stop ${beat+1}`);
    await screen.begin();await screen.finish();assert.equal(director.beatIndex,beat+1);
  }
  assert.equal(held(),false,identity+': and given back');
}
for(const identity of ['ZHANG','LI'])assert.equal(getIdentityRouteScene('M4',identity).some(beat=>beat.set.includes('SECOND_5F_CONSULT_KEY_BORROWED')),false,identity+' has the keys of 316');
console.log('PASS pre-handoff M4: Zhou/Chen borrow 504-only consult key, assess patient, review transfer, return key');

const uiManagerSource=readFileSync(new URL('./src/ui/UIManager.js',import.meta.url),'utf8');
// The handoff: the book, the terminal with the card from the drawer, the cupboard. No senior
// doctor stands there to explain it. Later rounds may find a part of it done.
for(const identity of Object.keys(expected)){
  const beats=getIdentityRouteScene('M1',identity);
  assert.equal(beats[0].bind.ids[0],'DUTY_LOG',identity);assert(beats[1].bind.ids.includes('workstation'),identity);assert.equal(beats[2].bind.ids[0],'locker_316',identity);
  assert(!beats.flatMap(beat=>beat.lines).some(line=>line.speaker==='學長'),identity);
  // Book, drawer and cupboard are only asked for in that order; what is not asked for stays shut.
  const run=await openAt(identity,'M1',{flags:{},things:[{id:'DUTY_LOG',type:'duty_log'},{type:'workstation'},{type:'locker_316'},{id:'KEY_PICKUP',type:'key'}]}),{director}=run;
  run.gameState.setFlag('OPENED_316',true);
  assert.equal(director.matchesBinding({type:'locker_316'}),false,identity+': not the cupboard first');
  assert.equal(director.matchesBinding({id:'DUTY_LOG',type:'duty_log'}),true);
  await director.completeBeat();assert.equal(director.matchesBinding({type:'workstation'}),true,identity);assert.equal(director.matchesBinding({type:'locker_316'}),false);
  await director.completeBeat();assert.equal(director.matchesBinding({type:'locker_316'}),true,identity);
}
assert.match(uiManagerSource,/SYSTEM WARNING：CURRENT DUTY PHYSICIAN 與歷史值班索引不一致/);
assert.match(uiManagerSource,/if\(isIdentityRouteMode\(\)\)\{[\s\S]*M1_HANDOFF_CHOICE_RESOLVED[\s\S]*commitNightHandoff/);
assert.match(uiManagerSource,/錯誤：未插入夜間值班醫師登入卡｜終端處於待機鎖定/);
assert.match(uiManagerSource,/我沒有密碼。登入卡應該還在這間辦公室裡/);
assert.match(uiManagerSource,/CURRENT DUTY PHYSICIAN：PRESENT｜NAME SOURCE：NULL｜HISTORICAL POINTER：409-A／CORRUPTED/);
assert.match(uiManagerSource,/請輸入交班時間代碼（HHMM）/);
assert.match(routeDirectorSource,/setIdentityDutyItemsVisible/);
// Calls that send the player on: who rings, and where it leads.
assert.match(wordsOf('LI','M1'),/電話|話筒|分機/);assert.deepEqual(placesOf('M1','LI').at(-1),['316_PHONE']);
assert.deepEqual(placesOf('LI_DUTY_CALL_2000','LI'),[['4F_DUTY_PHONE']]);
assert.deepEqual([...new Set(placesOf('LI_ER_2005','LI').flat().filter(id=>id&&id!=='auto'))],['2F_JANE_DOE_ASSESSMENT'],'the whole visit is told at the bedside');
assert.match(wordsOf('ZHANG','M1'),/0217 找到了，在我們五樓[\s\S]*走天橋過去/);
assert.equal(expected.ZHANG[expected.ZHANG.indexOf('M1')+1],'ZHANG_OUTBOUND_8F');
// The paper of 0217 is a real question upstairs, whichever way it is answered. It ends nothing.
await checkQuestion('ZHANG','M4','ZHANG_M4_ORDER');
assert.equal(cardOf('ZHANG','M4','ZHANG_M4_ORDER').options.some(option=>option.fail),false);
// Three switches of the first night against the key of this one.
const panel=await openAt('ZHANG','M7',{beat:3,puzzle:()=>'wrong'});
assert.equal(panel.gameState.getFlag('M7_B2_OPEN')===true,false);
await panel.screen.begin();await panel.screen.finish();
assert.deepEqual([panel.failures[0]?.reason,panel.failures[0]?.type],['M7_HISTORICAL_PROCEDURE_PATIENTIZATION','BAD_END']);
assert.equal(panel.gameState.getFlag('M7_HISTORICAL_ERROR_REPLAYED'),true);assert.equal(panel.gameState.getFlag('M7_B2_OPEN')===true,false,'the way down stays shut');
const freed=await openAt('ZHANG','M7',{beat:3});
await freed.screen.begin();await freed.screen.finish();
assert.equal(freed.gameState.getFlag('M7_B2_OPEN'),true);assert.equal(freed.director.step,'B2');
assert.match(routeDirectorSource,/playVentilationCollapse/);
// The archive has no clock running against the player: what is read there may be read slowly.
assert.doesNotMatch(routeDirectorSource+mainSourceFor316,/startZhangArchivePressure|ARCHIVE_PURGE_PATIENTIZATION|zhang-archive-pressure-active/);
assert.match(wordsOf('ZHANG','ZHANG_3F_ARCHIVE'),/04:09 夜間核銷即將送出/);
assert.doesNotMatch(routeDirectorSource,/playElevatorGlimpse/,'arrival dialogue must not own the preview');
assert.match(uiManagerSource,/shouldPreviewSixthFloor/,'elevator ascent owns the preview');
const glimpseSource=readFileSync('./src/story/ElevatorGlimpseScene.js','utf8');
assert.match(glimpseSource,/playElevatorCableScrape/);
assert.match(glimpseSource,/playAmbuBagBurst/);
// ZHANG on the second campus: the guard's coffee, the tape upstairs, a phone that asks for him, the bridge.
const zhang=step=>wordsOf('ZHANG',step);
assert.match(zhang('ZHANG_SECOND_CAMPUS_SECURITY'),/咖啡/);assert.match(zhang('ZHANG_SECOND_CAMPUS_SECURITY'),/帶子在二樓，你自己看/);
assert.deepEqual(placesOf('ZHANG_SECOND_CAMPUS_SECURITY','ZHANG'),[['IDENTITY_SECOND_GUARD_COFFEE']]);
const cctv=await openAt('ZHANG','ZHANG_SECOND_CAMPUS_SECURITY');
assert.equal(cctv.gameState.getFlag('ZHANG_CCTV_HINT_RECEIVED')===true,false);
await cctv.screen.begin();await cctv.screen.finish();
assert.equal(cctv.gameState.getFlag('ZHANG_CCTV_HINT_RECEIVED'),true,'the screens are worth a look only after his hint');
assert.deepEqual(placesOf('M5','ZHANG'),[['SECOND_2F_CCTV_DESK'],['bridge']]);
assert.match(zhang('M5'),/畫面跳到 LIVE/);assert.match(zhang('M5'),/一院急診。有一位滿身煙灰/,'the phone in the same room sends him to the ER');
// On the bridge somebody walks behind. Looking or not is the player's, and neither is the end.
for(const [identity,flag] of [['ZHANG','ZHANG_M5_LOOKED_BACK'],['LI','M5_LOOKED_BACK'],['CHEN','M5_BRIDGE_LOOK']]){
  await checkQuestion(identity,'M5',flag);
  assert.equal(cardOf(identity,'M5',flag).options.some(option=>option.fail),false,identity);
}
assert.doesNotMatch(routeDirectorSource+mainSourceFor316,/BRIDGE_LOOKBACK_PATIENTIZATION'|BRIDGE_MANUAL_LOOKBACK_PATIENTIZATION'\s*\}/);
// The one record that must not be opened for a man who can speak.
await checkQuestion('ZHANG','M3','ZHANG_M3_REGISTRATION');
const record=await askedIn('ZHANG','M3','ZHANG_M3_REGISTRATION');
await record.run.screen.answer(record.card.options.findIndex(option=>option.fail));await record.run.screen.finish();
assert.equal(record.run.failures[0].reason,'ER_UNVERIFIED_RECORD_PATIENTIZATION');
assert.deepEqual(placesOf('ZHANG_3F_ARCHIVE','ZHANG'),[['ARCHIVE_HISTORY_PHOTO_WALL']]);
for(const [identity,route] of Object.entries(expected))for(const step of route)assert.doesNotMatch(wordsOf(identity,step),/安妮[^\n]*回頭啊/);
const second1FSource=readFileSync(new URL('./src/world/zones/SecondCampus1F.js',import.meta.url),'utf8');
assert.match(second1FSource,/SECOND_GUARD_PHOTO_ALBUM/);
assert.match(second1FSource,/警衛台舊相簿/);
const skybridgeSource=readFileSync(new URL('./src/world/zones/Skybridge.js',import.meta.url),'utf8');
assert.match(skybridgeSource,/deviation>95\*Math\.PI\/180/);
assert.match(skybridgeSource,/this\.lookbackTimer<\.40/);
assert.match(skybridgeSource,/deviation<45\*Math\.PI\/180/);
const second2FSource=readFileSync(new URL('./src/world/zones/SecondCampus2F.js',import.meta.url),'utf8');
assert.match(second2FSource,/Second2F_CCTV_Phone/);
assert.match(second2FSource,/IDENTITY_SECOND_2F_CCTV_PHONE/);
assert.match(second2FSource,/SECOND_2F_CCTV_ARCHIVE_WALL/);
assert.match(second2FSource,/SECOND_2F_CCTV_DESK/);
assert.match(second2FSource,/ZHANG_CCTV_HINT_RECEIVED/);
const first3FSource=readFileSync(new URL('./src/world/zones/FirstCampus3F.js',import.meta.url),'utf8');
assert.match(first3FSource,/ARCHIVE_HISTORY_PHOTO_WALL/);
const b2RecapSource=readFileSync(new URL('./src/story/B2FireRecapDirector.js',import.meta.url),'utf8');
const b2Doctors={
  ZHANG:{name:'張守恆',full:'MED-870409',masked:'MED-87••••'},
  LI:{name:'李承禮',full:'MED-820316',masked:'MED-82••••'},
  ZHOU:{name:'周啟文',full:'MED-880217',masked:'MED-88••••'},
  CHEN:{name:'陳柏勳',full:'MED-890605',masked:'MED-89••••'}
};
const b2NeutralMap=buildVictimMap();
for(const [identity,profile] of Object.entries(b2Doctors)){
  const map=buildVictimMap(identity);
  assert.equal(map,b2NeutralMap,`B2 visible physician map must be seed-neutral: ${identity}`);
  assert.equal(map.includes(profile.name),false,`B2 must redact every physician name: ${identity}`);
  assert.equal(map.includes(profile.full),false,`B2 must redact every full physician employee ID: ${identity}`);
  assert.equal(map.includes(profile.masked),true,`B2 must preserve masked employee prefix: ${identity}`);
}
assert.match(b2RecapSource,/buildVictimMap\(\)/);
assert.match(b2RecapSource,/先比對原件，再完成最後交班/);
assert.doesNotMatch(b2RecapSource,/回 3F 文史館/);
// B2: the terminal, then the desk in the next room with the drafts, then out. In that order.
for(const identity of ['ZHANG','LI','CHEN'])assert.deepEqual(placesOf('B2',identity),[['auto'],['B2_ARCHIVE_TERMINAL'],['B2_FINAL_TERMINAL']],identity);
assert.deepEqual(placesOf('B2','ZHOU'),[['auto'],['B2_FINAL_TERMINAL'],['auto','exit']]);
assert(Object.keys(expected).every(identity=>getIdentityRouteScene('B2',identity).some(beat=>/覆核室/.test(beat.goal))),'the task names the room');
assert.match(mainSourceFor316,/hiddenIdentity:identityLoopMode\?identityManager\?\.currentIdentity:null/);
for(const [identity,route] of Object.entries(expected))for(const step of route.slice(0,-1)){
  assert.doesNotMatch(wordsOf(identity,step),/CURRENT SELF|死者姓名欄/,`${identity}/${step}: no terminal says what has become of the player`);
}
const identityPanelSource=readFileSync(new URL('./src/ui/IdentityLoopPanel.js',import.meta.url),'utf8');
assert.match(identityPanelSource,/new SignOutPanel\(/);
const signOutSource=readFileSync(new URL('./src/ui/SignOutPanel.js',import.meta.url),'utf8');
assert.doesNotMatch(signOutSource,/type:'radio'/,'no list of four names to pick from');assert.match(signOutSource,/PLACES\.map\(place=>this\.placeButton\(place\)\)/,'it asks where, not who');
assert.doesNotMatch(identityPanelSource+signOutSource,/type[:=]\s*'text'/,'nothing has to be typed');
assert.equal(SIGN_OUT_TEXT.where,'02:17，你在哪裡？');assert.equal(SIGN_OUT_TEXT.brief,undefined,'no instructions are needed');
assert.equal(SIGN_OUT_TEXT.sign,'簽名');
assert.deepEqual(CANDIDATES.map(c=>c.name+c.id).sort(),Object.values(IDENTITY_PROFILES).map(p=>p.name+p.employeeId).sort());
const level3Source=readFileSync(new URL('./src/world/Level3FBlockout.js',import.meta.url),'utf8');
assert.match(level3Source,/keyGroup\.position\.set\(LOCKER_316\[0\]\+\.664,1\.062,LOCKER_316\[1\]\)/);
assert.match(level3Source,/316_LockerDoor/);
assert.match(level3Source,/markLockerOpen\(showContents=true\)/);
assert.doesNotMatch(uiManagerSource,/markTaskComplete\('KEY_PICKUP'\);[\s\S]{0,120}markLockerOpen/);
assert.match(uiManagerSource,/櫃門已解鎖｜請關閉畫面並從櫃內拿取實體鑰匙與感應卡/);
console.log('PASS 316 physical handoff: log UI -> credential card -> HIS UI -> code 1700 cabinet -> physical key/card pickup');

console.log('PASS Zhang narrative chain: 316 phone -> 8F/6F glimpse -> 5F -> coffee -> gated CCTV/phone -> forced Annie -> ER choice -> 6F accident -> 1F/B2 -> 3F archive -> 316');
for(const [identity,route] of Object.entries(expected))for(const milestone of ['M1','M2','M8','M9','B2']){
  const store=storage();
  store.setItem(IDENTITY_STORAGE_KEY,JSON.stringify({metaSave:{completedGoodEnds:['LI']},runSave:{currentIdentity:identity,currentMilestone:milestone,evidence:{old:{id:'old'}},b2Entered:true}}));
  const migrated=new IdentityManager(store);
  assert.equal(migrated.currentIdentity,identity);
  assert.equal(migrated.currentRouteStep,route[0]);
  assert.deepEqual(migrated.runSave.completedStoryModules,[]);
  assert.deepEqual(migrated.metaSave.completedGoodEnds,['LI']);
  assert.equal(new IdentityManager(store).currentRouteStep,route[0]);
  assert.equal(JSON.parse(store.value).version,2);
}
console.log('PASS metadata resolves real spawns without identity labels; 20 legacy unfinished saves restart durably without fabricated modules');
const adjacent=IdentityManager.createForTest('LI');
assert.equal(adjacent.advanceMilestone('M2'),true);
assert.deepEqual(adjacent.runSave.completedStoryModules,['M1']);
assert.equal(adjacent.advanceMilestone('M4'),false);
assert.equal(adjacent.currentRouteStep,'M2');
console.log('PASS legacy advanceMilestone permits only the next route step');
const wrongStore=storage();
const wrong=IdentityManager.createForTest('LI',wrongStore);
while(wrong.currentRouteStep!=='M9')assert.equal(wrong.completeRouteStep(wrong.currentRouteStep),true);
wrong.commitM9('CHEN','CHEN');
const restored=new IdentityManager(wrongStore);
restored.restoreOrStartRun();
assert.equal(restored.runSave.runEnded,true);
assert.equal(restored.runSave.m9CommittedChoice,'CHEN');
assert.equal(restored.commitM9('LI','LI').reason,'ALREADY_COMMITTED');
assert.deepEqual(restored.metaSave.completedGoodEnds,[]);
restored.startNewRun();
assert.equal(restored.runSave.runEnded,false);
console.log('PASS good and wrong endings survive restore; only explicit new run replaces ended state');

const doctors=Object.values(IDENTITY_PROFILES).map(({name})=>name),witnesses=['林婉真','王世榮','謝玉琴','劉志遠'],privateNames=[...doctors,...witnesses];
const placeholderNames=['陳○○','林○○','葉○○','許○○','郭○○','鄭○○','王○○'];
// Nobody tells the player who they are. Everybody else has a name.
const OWN='＿＿＿',sample='值班：NAME；床位504B';
maskIdentity(()=>null);
for(const text of ['張守恆醫師／316','工號：MED-870409；17:00','值班：李醫師'])assert.equal(anonymousNarrative(text),text,'without a shift there is nobody to hide');
for(const [identity,{name,employeeId}] of Object.entries(IDENTITY_PROFILES)){
  maskIdentity(()=>identity);
  const given=name.slice(1),others=Object.values(IDENTITY_PROFILES).filter(person=>person.name!==name);
  for(const own of [name,given,[...name].join(' ')])assert.equal(anonymousNarrative(sample.replace('NAME',own)),sample.replace('NAME',OWN),`${identity}: ${own}`);
  for(const title of ['醫師','住院醫師','主治醫師','總醫師'])assert.equal(anonymousNarrative(`${name[0]}${title}／316`),`${OWN}${title}／316`,identity+': '+title);
  assert.equal(anonymousNarrative(`工號：${employeeId}；17:00`),'工號：MED-••••••；17:00');
  // The other three, the staff and the patients keep theirs.
  for(const {name:other,employeeId:number} of others){
    assert.equal(anonymousNarrative(`值班：${other}；床位504B`),`值班：${other}；床位504B`);
    assert.equal(anonymousNarrative(`工號：${number}`),`工號：${number}`);
    if(other[0]!==name[0])assert.equal(anonymousNarrative(`${other[0]}醫師／316`),`${other[0]}醫師／316`);
    // One blank among four names would point at the player: such a list stays as it is.
    assert.equal(anonymousNarrative(`${name}、${other}`),`${name}、${other}`);
  }
  for(const witness of ['林婉真','王世榮','謝玉琴','劉志遠','許阿福','陳怡君','蔡護理督導','陳○○','林○○','葉○○','許○○','郭○○','鄭○○','王○○'])assert.equal(anonymousNarrative(`名冊：${witness}／316`),`名冊：${witness}／316`,`${identity}: ${witness}`);
  assert.equal(anonymousNarrative('4F／409-A／504B／02:17'),'4F／409-A／504B／02:17');
}
console.log('PASS anonymousNarrative: only the doctor of this shift is masked, by name, given name, title and number; everyone else and all clinical identifiers stay');

const textureCases=[
  {file:'./src/world/zones/FirstCampus3F.js',call:/rctx\.fillText\([^;\r\n]*,x\+112,y\+44\)/g,inputs:['林醫師','周醫師','陳醫師','許醫師','江醫師','方醫師'],variable:'name'},
  {file:'./src/world/shared/PlanArchitecture.js',call:/ctx\.fillText\([^;\r\n]*,42,y,940\)/g,inputs:['第一線：李住院醫師　｜　總醫師：316 室','病人：陳怡君　｜　床位：504B'],variable:'text'},
  {file:'./src/world/shared/WardFloorplan.js',call:/ctx\.fillText\([^;\r\n]*,34,170\)/g,inputs:['姓名：陳怡君'],variable:'text',patient:true},
  {file:'./src/world/zones/FirstCampus8FBridgeEntry.js',call:/ctx\.fillText\([^;\r\n]*,\s*128,\s*260\)/g,inputs:[...privateNames,...placeholderNames],variable:'title'},
  {file:'./src/world/zones/Skybridge.js',call:/ctx\.fillText\([^;\r\n]*,\s*128,\s*260\)/g,inputs:[...privateNames,...placeholderNames],variable:'title'}
];
// On a wall all four doctors are blank, in every shift: one blank among four names would be the
// player's. The people they work with and the patients keep their names.
const onWall=text=>doctors.reduce((out,name)=>out.replaceAll(name,OWN),text).replace(/[張李周陳](?=(?:住院|主治|總)?醫師)/g,OWN);
const originalWindow=Object.getOwnPropertyDescriptor(globalThis,'window');
try{
  for(const search of ['','?mode=identity','?mode=linear']){
    Object.defineProperty(globalThis,'window',{value:{location:{search}},writable:true,configurable:true});
    const identityMode=search!=='?mode=linear';
    for(const identity of Object.keys(IDENTITY_PROFILES))for(const fixture of textureCases){
      maskIdentity(()=>identity);
      assert.equal(fixture.inputs.some(input=>onWall(input)!==input),!fixture.patient,'only the bed card is about nobody but the patient: '+fixture.file);
      const calls=readFileSync(new URL(fixture.file,import.meta.url),'utf8').match(fixture.call)||[];
      assert.equal(calls.length,1,`locate actual texture draw: ${fixture.file}`);
      for(const input of fixture.inputs){
        const painted=[];
        const ctx={fillText:value=>painted.push(value)};
        const scope={ctx,rctx:ctx,x:0,y:0,[fixture.variable]:input,worldNarrative};
        runInNewContext(calls[0],scope);
        assert.deepEqual(painted,[identityMode?onWall(input):input],`${fixture.file}: ${search} ${identity} ${input}`);
        if(identityMode&&onWall(input)!==input){
          const leaked=[];
          const leakyCtx={fillText:value=>leaked.push(value)};
          runInNewContext(calls[0],{...scope,ctx:leakyCtx,rctx:leakyCtx,worldNarrative:value=>value});
          assert.throws(()=>assert.deepEqual(leaked,painted),assert.AssertionError,`privacy bypass must fail: ${fixture.file}`);
        }
      }
    }
    for(const cctv of [false,true]){
      const labels=[];let drawingCalls=0;
      const ctx=new Proxy({canvas:{width:1800},fillText:text=>labels.push(text)},{get(target,key){return key in target?target[key]:()=>{drawingCalls+=1;};}});
      drawCharacterStrip(ctx,privateNames,{labels:true,cctv});
      assert.ok(drawingCalls>0,'portrait rendering must still draw figures');
      assert.deepEqual(labels,identityMode?[]:privateNames,`portrait labels: ${search}, cctv=${cctv}`);
    }
  }
}finally{
  if(originalWindow)Object.defineProperty(globalThis,'window',originalWindow);
  else delete globalThis.window;
}
console.log('PASS real roster/board/bed-card/8F/skybridge draw calls blank the four doctors in identity modes, preserve linear text, and reject privacy-bypass controls');
console.log('PASS real CharacterPortrait strips suppress all eight labels in identity modes and preserve linear labels in photo/CCTV rendering');
process.exit(0);
