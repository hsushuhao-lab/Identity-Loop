import {runtimeSource} from './scripts/runtime-source.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openAt,reopen,play,sit,checkQuestion,askedIn,wordsOf} from './scripts/story/play.mjs';
import {IDENTITY_ROUTES,ROUTE_STEPS} from './src/story/IdentityRoutes.js';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
console.warn=console.info=()=>{};

assert.deepEqual(IDENTITY_ROUTES.LI,[
  'M1','M2','LI_DUTY_CALL_2000','LI_ER_2005','LI_RETURN_DUTY_2117','LI_2117_PATROL','LI_RETURN_DUTY_0033',
  'LI_ER_0033','LI_316_ARCHIVE','LI_OUTBOUND_8F','M4','M5','M6','M7','B2','LI_3F_EVIDENCE','M9'
]);
for(const step of IDENTITY_ROUTES.LI)assert.ok(ROUTE_STEPS[step],step);

const main=runtimeSource,ui=readFileSync('./src/ui/UIManager.js','utf8');
const beats=step=>getIdentityRouteScene(step,'LI');
const said=step=>beats(step).flatMap(beat=>beat.lines.map(line=>line.text)).join('\n');

// Where each chapter of the long night happens, and what starts it.
for(const [step,places] of Object.entries({
  LI_ER_2005:['2F_JANE_DOE_ASSESSMENT','ER_DOCTOR_CHARTING','2F_JANE_DOE_ASSESSMENT'],LI_RETURN_DUTY_2117:['ER_NURSE_COMPUTERS'],LI_2117_PATROL:['GUARD_SIGN_2117',undefined],
  LI_RETURN_DUTY_0033:[undefined],LI_ER_0033:['ER_DOCTOR_CHARTING'],LI_316_ARCHIVE:['ER_NURSE_COMPUTERS',undefined],LI_OUTBOUND_8F:['IDENTITY_HISTORY_GROUP_PHOTO',undefined],
  M4:['IDENTITY_SECOND_5F_NURSE_STATION','SECOND_CHEST_PATIENT','SECOND_CHEST_PATIENT']}))assert.deepEqual(beats(step).map(beat=>beat.bind.ids?.[0]),places,step);
const duty=await openAt('LI','LI_DUTY_CALL_2000');
assert.equal(duty.director.bindingFor().dutyRoomEntry,true,'20:00 begins when he walks into the duty room');
assert.match(duty.screen.objective,/值班室/);assert.match(said('LI_DUTY_CALL_2000'),/急診/);
assert.match(said('LI_2117_PATROL'),/21:17/);
assert.match(beats('LI_ER_0033')[0].lines.map(line=>line.text).join('\n')+wordsOf('LI','LI_ER_0033'),/0217/);
assert.doesNotMatch(main,/interactable\.kind==='stairs'/);
assert.match(ui,/playElevatorGlimpse/);

// Two phones of the late night ring at the triage desk, not on another floor.
for(const [step,kind] of [['LI_RETURN_DUTY_2117','LI_RETURN_DUTY_2117'],['LI_316_ARCHIVE','LI_316_ARCHIVE']]){
  const run=await openAt('LI',step);
  assert.equal(run.gameState.getFlag('PHONE_RING_ACTIVE'),true,step);assert.equal(run.gameState.getFlag('PHONE_CALL_KIND'),kind);
  await run.screen.begin();
  assert.equal(run.gameState.getFlag('PHONE_RING_ACTIVE'),false,step+': picked up');
}
// The second campus opens with the last call of the ER, and the gallery is asked for in words, not by floor arithmetic.
const call=sit({identity:'LI',pick:()=>1});
await play(call,run=>run.manager.currentRouteStep==='LI_OUTBOUND_8F');
for(const flag of ['SECOND_CAMPUS_ACCESS','BRIDGE_ACCESS'])assert.equal(call.gameState.getFlag(flag),true,flag);
assert.equal((await reopen(call)).gameState.getFlag('SECOND_CAMPUS_ACCESS'),true,'and stays open after a reload');
const way=await openAt('LI','LI_OUTBOUND_8F');way.router.activeZoneId='first_campus_2f';way.director.awaitingZone='first_campus_8f';way.director.renderObjective();
assert.match(way.screen.objective,/8F/);assert.doesNotMatch(way.screen.objective+way.screen.hint(),/六樓|6F/);

// Every question of the route. Nobody can close one, nobody is asked twice, and a wrong one is never the end of the shift.
for(const [step,flag] of [['M1','LI_M1_WRITEOFF_PRESIGNED'],['M2','LI_M2_FOLLOW_ORDER'],['LI_ER_2005','LI_ER2005_FILE_UNKNOWN'],['LI_ER_2005','LI_ER2005_TAGOUT_SIGNED'],
  ['LI_2117_PATROL','LI_2117_ROLLCALL_ANSWERED'],['LI_ER_0033','LI_ER0033_ORDER_ISSUED'],['M4','LI_M4_EXECUTED_COUNTERSIGNED'],['M5','M5_LOOKED_BACK']])await checkQuestion('LI',step,flag);

// Signing the delivery slip is signing for a man already strapped in: the lights of the ward dip once afterwards.
for(const side of [0,1]){
  const {run}=await askedIn('LI','M4','LI_M4_EXECUTED_COUNTERSIGNED',{floor:{zoneGroup:{traverse(look){look({isLight:true,intensity:1});}}}});
  assert.match(run.screen.card.title,/送達聯/);assert.notEqual(run.gameState.getFlag('LI_SECOND_CAMPUS_LIGHT_FLICKER_SEEN'),true);
  await run.screen.answer(side);await run.screen.finish();
  assert.equal(run.gameState.getFlag('LI_SECOND_CAMPUS_LIGHT_FLICKER_SEEN'),true);assert.equal(run.director.step,'M5');
}
// The guard lounge comes before the screens, and the bridge after them.
assert.deepEqual(beats('M5').map(beat=>beat.bind.bridge?'bridge':beat.bind.ids[0]),['LI_GUARD_LOUNGE_CCTV_CLUE','SECOND_2F_CCTV_DESK','bridge']);
assert.equal(beats('LI_3F_EVIDENCE').length,1);assert.equal(beats('LI_3F_EVIDENCE')[0].bind.archiveDoor,true,'the archive is walked into');
for(const step of IDENTITY_ROUTES.LI.slice(0,-1))assert.doesNotMatch(wordsOf('LI',step),/轉院單|順序自由|\{\{/,step);
assert.doesNotMatch(main,/轉院單/);

assert.match(main,/result\.type==='WRONG_MEMORY_BAD_END'/);
assert.match(main,/identityManager\.startNewRun\(\{forceIdentity:identity,restart:true\}\)/);

console.log('PASS LI expanded procedure-choice route');
process.exit(0);
