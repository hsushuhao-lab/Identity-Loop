// What the player is told when they ask where to go (H). The hint names doors,
// lifts and corners the way they stand, follows the floor the player is on, and
// never gives the sixth floor away. Also: which things on the floor start a beat.
import assert from 'node:assert/strict';
import {openAt,soft,IDENTITY_ROUTES} from './story/play.mjs';
import {IdentityRouteDirector} from '../src/story/IdentityRouteDirector.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {ROUTE_STEPS} from '../src/story/IdentityRoutes.js';
console.warn=console.info=()=>{};const log=console.log;console.log=()=>{};

const ask=run=>run.director.taskGuide(run.director.bindingFor(),run.director.beats[run.director.beatIndex]);
/** The hint for a chapter that is waiting for the player to reach its floor. */
async function onTheWay(identity,step,here){
  const run=await openAt(identity,step);
  run.director.awaitingZone=run.director.beats[0].zoneId;run.router.activeZoneId=here;
  return run;
}

// 1. Left and right follow the way the player is looking.
{
  const run=await openAt('LI','M1',{things:[{id:'DUTY_LOG',type:'duty_log',x:0,z:-2}]});
  run.gameState.setFlag('OPENED_316',true);
  run.controller.yaw=-Math.PI*8;
  assert.match(ask(run),/桌燈.*正前方 · 直線約 2\.0 公尺/);
  run.controller.yaw+=.9;
  assert.match(ask(run),/右前方/);
  // Outside the office the door comes first, and it needs no key from anywhere.
  run.gameState.setFlag('OPENED_316',false);
  assert.match(ask(run),/316 總醫師辦公室.*木門.*按 E/);
  assert.doesNotMatch(ask(run),/備用|備援|查哨/);
}
// 2. Between floors: the way to the right lift from where the player stands.
{
  assert.match(ask(await onTheWay('LI','M4','second_campus_2f')),/203.*電梯.*五樓/);
  assert.match(ask(await onTheWay('LI','M4','first_campus_8f')),/展示廳右邊的走廊.*天橋.*右手邊.*電梯.*五樓/);
  assert.match(ask(await onTheWay('LI','M4','skybridge')),/第二院區.*櫃台.*電梯/);
  assert.match(ask(await onTheWay('LI','LI_2117_PATROL','first_campus_4f')),/雙扇門.*電梯.*玻璃門/);
  assert.match(ask(await onTheWay('LI','LI_2117_PATROL','first_campus_2f')),/檢傷櫃台.*電梯/);
  const down=ask(await onTheWay('LI','LI_ER_2005','first_campus_4f'));
  assert.match(down,/電梯.*二樓急診/);assert.doesNotMatch(down,/刷卡回護理站/);
  assert.match(ask(await onTheWay('ZHANG','B2','first_campus_1f')),/警衛台後.*服務門/);
  for(const [identity,step] of [['ZHANG','ZHANG_3F_ARCHIVE'],['LI','LI_3F_EVIDENCE'],['CHEN','CHEN_M8_DISPATCH'],['ZHOU','M8']]){
    const out=ask(await onTheWay(identity,step,'b2_archive'));
    assert.match(out,/EXIT.*按 E 離開.*無法返回/,identity);
    assert.doesNotMatch(out,/樓梯|開門.*再按/);
  }
}
// 3. The lift goes to the sixth floor by itself. Nobody announces it.
for(const [identity,floor] of [['ZHANG','一樓'],['LI','一樓'],['CHEN','一樓'],['ZHOU','四樓']]){
  const route=IDENTITY_ROUTES[identity],last=getIdentityRouteScene(route[route.indexOf('M6')-1],identity).at(-1);
  for(const here of ['first_campus_4f','skybridge',last.zoneId]){
    const run=await onTheWay(identity,'M6',here);
    if(here==='first_campus_2f')assert.match(ask(run),/檢傷櫃台.*電梯/,identity+' is shown the way out of the ER first');
    else assert.match(ask(run),new RegExp('一般電梯到'+floor),identity);
    run.director.renderObjective();
    assert.doesNotMatch(run.screen.objective+run.screen.hint(),/六樓|6F|6 樓/,identity+': the sixth floor is a surprise');
  }
}
// 4. In front of the thing itself.
{
  const at=async(identity,step,beat,id,data={})=>openAt(identity,step,{beat,things:[{id,...data}]});
  assert.match(ask(await at('LI','M5',1,'SECOND_2F_CCTV_DESK')),/席位 01/);
  assert.match(ask(await at('LI','M1',3,'316_PHONE')),/桌燈/);
  assert.match(ask(await at('LI','B2',1,'B2_ARCHIVE_TERMINAL')),/黑底綠字/);
  assert.match(ask(await at('LI','B2',2,'B2_FINAL_TERMINAL')),/右轉.*黃線.*覆核室/);
  assert.match(ask(await at('LI','M6',1,'FLOOR6_STETHOSCOPE_SEARCH')),/燈管.*床.*地上/);
  assert.match(ask(await at('CHEN','CHEN_4F_DESTINATION_CHECK',0,'BED33_409_SEALED')),/藥車.*409/);
  assert.match(ask(await at('LI','LI_2117_PATROL',0,'GUARD_SIGN_2117')),/電梯.*聯絡/);
  assert.match(ask(await at('LI','M9',0,'x',{type:'legacy_terminal_316'})),/黑底綠字/);
  // The archive is open tonight: straight to its door, no errand for a key.
  const archive=await openAt('LI','LI_3F_EVIDENCE');
  assert.match(ask(archive),/查哨.*文史館的門/);assert.doesNotMatch(ask(archive),/鑰匙|行政辦公室/);
  assert.equal(archive.gameState.getFlag('ARCHIVE_ACCESS_KEY'),true);
}
// 5. Every place a chapter waits at can be described, for every doctor.
for(const identity of Object.keys(IDENTITY_ROUTES))for(const step of IDENTITY_ROUTES[identity]){
  const beats=getIdentityRouteScene(step,identity);
  for(const [index,beat] of beats.entries()){
    if(!beat.bind.ids||beat.bind.dutyRoom)continue;
    const run=await openAt(identity,step,{beat:index,things:[{id:beat.bind.ids[0],type:beat.bind.ids[0]}]});
    if(run.director.awaitingZone)run.router.activeZoneId=run.director.awaitingZone,run.director.awaitingZone=null,await run.director.placeBeat();
    run.gameState.setFlag('OPENED_316',true);
    assert.match(ask(run),/公尺|按 E/,`${identity}/${beat.key} tells the player nothing`);
    assert.doesNotMatch(ask(run),/四位數|1700|5042|undefined/,`${identity}/${beat.key}`);
  }
}
// 6. The things that belong together start the same beat.
{
  // The nurse comes to the bed by herself: the bed is pressed once, not twice.
  assert.equal(getIdentityRouteScene('M4','LI')[2].bind.auto,true);
  const chest=await openAt('LI','M4',{beat:1});
  assert(chest.director.matchesBinding({id:'SECOND_CHEST_PATIENT'}));
  const m2=await openAt('ZHANG','M2');
  assert(m2.director.matchesBinding({id:'408C_PATIENT'}));assert(m2.director.matchesBinding({id:'408C_BED_PLAQUE'}));
  await m2.director.completeBeat();
  assert(!m2.director.matchesBinding({id:'408C_PATIENT'}),'the next beat is next door');
  assert(m2.director.matchesBinding({type:'duty_door',doorId:'room_409'}));
  await m2.director.completeBeat();
  // The nurse holds the paper: she, her desk, the cart and the sheet are one conversation.
  for(const id of ['BED33_ASSIGNMENT','IDENTITY_4F_NURSE_STATION','staff:lin','IDENTITY_4F_CLINICAL_CART'])assert(m2.director.matchesBinding({id}),id);
  assert.equal(m2.director.handleInteract({id:'IDENTITY_4F_NURSE_STATION'}),true);
  assert(m2.director.busy,'talking to her starts the beat');
}
for(const identity of ['LI','ZHOU']){
  const step=identity==='LI'?'LI_2117_PATROL':'ZHOU_2117_RETURN',run=await openAt(identity,step);
  assert(run.director.matchesBinding({id:'302_CODE_BOARD'}));assert(run.director.matchesBinding({id:'GUARD_SIGN_2117'}));
}
assert(!(await openAt('LI','M1')).director.matchesBinding({id:'302_CODE_BOARD'}));
// The call panel answers while somebody is looking for the station, and only then.
for(const identity of Object.keys(IDENTITY_ROUTES)){
  const first=await openAt(identity,identity==='ZHANG'?'ZHANG_OPEN_4F':'M2');
  assert(first.director.matchesBinding({id:'WARD_CALL_QL32'}),identity);
  const later=await openAt(identity,'M2',{beat:identity==='ZHANG'?0:1});
  assert(!later.director.matchesBinding({id:'WARD_CALL_QL32'}),identity);
}
// 7. The late call to the emergency desk finds LI still standing there.
assert.equal(ROUTE_STEPS.LI_RETURN_DUTY_2117.zoneId,ROUTE_STEPS.LI_ER_2005.zoneId);
for(const beat of getIdentityRouteScene('LI_RETURN_DUTY_2117','LI'))assert.equal(beat.zoneId,ROUTE_STEPS.LI_ER_2005.zoneId);
// 8. Second campus: badging through the second door is reporting in, once.
for(const identity of Object.keys(IDENTITY_ROUTES)){
  const run=await openAt(identity,'M4');
  run.director.meetWardNurse('second_ward');
  assert.equal(run.screen.starts,0,identity+': the first door is only a door');
  run.director.meetWardNurse('second_ward_inner');
  run.director.meetWardNurse('second_ward_glass');
  await new Promise(done=>setTimeout(done,5));
  assert.equal(run.screen.starts,1,identity+': the nurse comes over once');
  assert.equal(run.screen.lines[0].text,run.director.beats[0].lines[0].text,'with the first line of the script');
}
assert(soft&&IdentityRouteDirector);
log('PASS directions, door order, cross-campus lift, silent sixth floor, open archive, bedside transfer and ER phone');
process.exit(0);
