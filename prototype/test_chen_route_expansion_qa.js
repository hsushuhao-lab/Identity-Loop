import {runtimeSource} from './scripts/runtime-source.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openAt,checkQuestion,cardOf,wordsOf} from './scripts/story/play.mjs';
import {IDENTITY_ROUTES,ROUTE_STEPS} from './src/story/IdentityRoutes.js';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
import {buildVictimMap} from './src/story/B2FireRecapDirector.js';
import {getGoodEnding} from './src/story/IdentityLoopEndings.js';
import {goodEndingPages,endingContext} from './src/story/EndingScript.js';
console.warn=console.info=()=>{};

assert.deepEqual(IDENTITY_ROUTES.CHEN,[
  'CHEN_OPEN_SKYBRIDGE','M4','M5','M1','M2','CHEN_1F_TRANSIT_LOG','M3','CHEN_2F_HANDOFF_RECEIPT','CHEN_4F_DESTINATION_CHECK','CHEN_3F_ROUTE_RECONCILE','M6','M7','B2','CHEN_M8_DISPATCH','M9'
]);
assert.equal(ROUTE_STEPS.CHEN_M8_DISPATCH.zoneId,'b1_dispatch_hub');
assert.equal(ROUTE_STEPS.CHEN_M8_DISPATCH.spawn,'chen_b1_dispatch');

const source=path=>readFileSync(new URL('./src/'+path,import.meta.url),'utf8');
const ward=source('world/shared/WardFloorplan.js'),sound=source('audio/SoundManager.js'),router=source('world/WorldRouter.js');
const routes=source('world/shared/WorldRoutes.js'),dispatch=source('world/zones/B1DispatchHub.js');
const main=runtimeSource;
const beat=(step,id)=>getIdentityRouteScene(step,'CHEN').find(({key})=>key===step+':'+id);
const said=(step,id)=>beat(step,id).lines.map(line=>line.text).join('\n');

// The hands remember first: a wheel that catches, before anybody mentions a wheelchair.
assert.match(said('CHEN_OPEN_SKYBRIDGE','1'),/左前輪[\s\S]*手上是空的/);
assert.match(said('CHEN_OPEN_SKYBRIDGE','2'),/504[\s\S]*0217[\s\S]*409-A/,'the call names the bed, the number and where it is going');
const greeting=said('CHEN_OPEN_SKYBRIDGE','2')+said('M4','1');
assert.doesNotMatch(greeting,/陳醫師/,'nobody calls the player by name');

// The box in the duty room: the goal says where it is, never the number. The hands know it.
const box=beat('M4','3');
assert.deepEqual(box.bind.ids.slice(0,2),['CHEN_5042_LOCKBOX','CHEN_GREY_BADGE']);
assert.match(box.goal,/值班室/);
const boxRun=await openAt('CHEN','M4',{beat:2,things:[{id:'CHEN_5042_LOCKBOX'},{id:'CHEN_GREY_BADGE'}]});
assert.match(boxRun.screen.objective,/值班室/);
assert.doesNotMatch(boxRun.screen.objective+boxRun.screen.hint(),/5\D*0\D*4\D*2/,'the hint does not open it for the player');
assert.match(said('M4','3'),/5、0、4、2/);assert.match(said('M4','3'),/灰邊的證件[\s\S]*姓名和編號兩格蓋滿/,'the badge has no readable name');
assert.notEqual(boxRun.gameState.getFlag('CHEN_GREY_BADGE_COLLECTED'),true);
await boxRun.screen.begin();await boxRun.screen.finish();
for(const flag of ['CHEN_5042_LOCKBOX_OPENED','CHEN_GREY_BADGE_COLLECTED'])assert.equal(boxRun.gameState.getFlag(flag),true,flag);

// The chair stands in the way until it is pushed aside, whatever is done with the coat on it.
assert.equal(boxRun.director.bindingFor().id,'CHEN_WHEELCHAIR');assert.equal(boxRun.gameState.getFlag('CHEN_WHEELCHAIR_BLOCKING'),true);
await boxRun.screen.begin();await boxRun.screen.finish(()=>1);
assert.equal(boxRun.gameState.getFlag('CHEN_WHEELCHAIR_BLOCKING'),false);assert.equal(boxRun.gameState.getFlag('CHEN_WHEELCHAIR_PUSHED'),true);
assert.match(wordsOf('CHEN','CHEN_M8_DISPATCH'),/左前輪是歪的/,'the same wheel waits in the basement');
await checkQuestion('CHEN','M4','CHEN_M4_COAT');

for(const id of ['CHEN_5042_LOCKBOX','CHEN_GREY_BADGE','CHEN_5F_DUTY_PHONE','CHEN_WHEELCHAIR','pushChenWheelchair'])assert(ward.includes(id),id);
assert.match(ward,/id:'SECOND_CHEST_TRANSFER'.*label:'查看醫囑單'/);
assert.match(sound,/playWheelchairRattle/);
assert.match(source('story/IdentityRouteDirector.js'),/playWheelchairRattle/,'pushing it can be heard');

// Then the screen upstairs, the bridge back, and the two papers that try to make it his doing.
assert.equal(beat('M5','1').bind.ids[0],'SECOND_2F_CCTV_DESK');assert.equal(beat('M5','2').bind.bridge,true);
await checkQuestion('CHEN','M5','M5_BRIDGE_LOOK');
await checkQuestion('CHEN','M3','CHEN_M3_REGISTRATION');
assert.equal(cardOf('CHEN','M3','CHEN_M3_REGISTRATION').options.filter(option=>option.fail).length,1,'one of the two answers makes a nameless patient');
await checkQuestion('CHEN','CHEN_2F_HANDOFF_RECEIPT','CHEN_2F_RECEIPT');

// B2, then out into the dispatch bay: the grey badge opens the cabinet, the slip comes along.
const bay=await openAt('CHEN','CHEN_M8_DISPATCH',{things:[{id:'CHEN_DISPATCH_LOCKER_READER'}]});
assert.equal(bay.director.bindingFor().id,'CHEN_DISPATCH_LOCKER_READER');assert.equal(bay.director.awaitingZone,null);
assert.match(said('CHEN_M8_DISPATCH','1'),/灰卡開了鎖櫃[\s\S]*0217 的輪椅借用單/);
await bay.screen.begin();
while(!bay.screen.act)await bay.screen.read();
assert.match(bay.screen.act.label,/借用單/);assert.equal(bay.director.step,'CHEN_M8_DISPATCH','it is not over before the slip is taken');
await bay.screen.finish();
for(const flag of ['CHEN_DISPATCH_LOCKER_OPENED','CHEN_DISPATCH_LOG_VERIFIED'])assert.equal(bay.gameState.getFlag(flag),true,flag);
assert(bay.manager.runSave.notes.some(note=>(note.id||note)==='CHEN_B2_WHEELCHAIR_SLIP'));
assert.equal(bay.director.step,'M9');
assert.match(source('art/B1DispatchArt.js'),/Chen_1998_Ambulance/);
for(const id of ['CHEN_DISPATCH_BOARD','CHEN_DISPATCH_LOCKER_READER','CHEN_DRIVER_LOG','CHEN_DISPATCH_SERVICE_LIFT'])assert(dispatch.includes(id),id);
assert.match(router,/b1_dispatch_hub/);
assert.match(routes,/chen_b1_dispatch/);

// Before the sign-out he is told neither his name nor his number. Lists name all four or none.
for(const step of IDENTITY_ROUTES.CHEN.slice(0,-1))for(const line of wordsOf('CHEN',step).split('\n')){
  assert.doesNotMatch(line,/MED-890605/,step);
  if(line.includes('陳柏勳'))assert.match(line,/張守恆|李承禮|周啟文/,`${step}: ${line}`);
  assert.doesNotMatch(line,/轉院單|陳○○/,step);
}
const victimMap=buildVictimMap('CHEN');
assert.equal(victimMap.includes('陳柏勳'),false);
assert.equal(victimMap.includes('MED-89••••'),true);
assert.equal(getGoodEnding('CHEN').title,'退單','his own ending is about sending the order back');
assert.match(goodEndingPages('CHEN',endingContext(bay.manager,'CHEN')).map(page=>page.text||'').join('\n'),/陳柏勳/,'and there he is named');
assert.match(main,/ER_UNVERIFIED_RECORD_PATIENTIZATION|playLegendOverride/,'the wrong record has an ending of its own');

console.log('PASS CHEN dedicated procedural-memory route: 5042 -> gray badge -> wheelchair -> CCTV/bridge -> ER record trap -> receipt -> B2 -> B1 dispatch -> M9');
process.exit(0);
