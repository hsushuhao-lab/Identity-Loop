import assert from 'node:assert/strict';
import {IDENTITY_ROUTES,ROUTE_STEPS} from './src/story/IdentityRoutes.js';
import {openAt,checkQuestion,wordsOf} from './scripts/story/play.mjs';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
import {IdentityManager,IDENTITY_STORAGE_KEY} from './src/core/IdentityManager.js';
import {WORLD_SPAWNS} from './src/world/shared/WorldRoutes.js';
console.warn=console.info=()=>{};

assert.ok(IDENTITY_ROUTES.CHEN.length>=15,'Chen route must contain at least 15 actual steps');
const expected=['CHEN_OPEN_SKYBRIDGE','M4','M5','M1','M2','CHEN_1F_TRANSIT_LOG','M3','CHEN_2F_HANDOFF_RECEIPT','CHEN_4F_DESTINATION_CHECK','CHEN_3F_ROUTE_RECONCILE','M6','M7','B2','CHEN_M8_DISPATCH','M9'];
assert.deepEqual(IDENTITY_ROUTES.CHEN,expected);
const extra=['CHEN_1F_TRANSIT_LOG','CHEN_2F_HANDOFF_RECEIPT','CHEN_4F_DESTINATION_CHECK','CHEN_3F_ROUTE_RECONCILE'];
const old=['CHEN_OPEN_SKYBRIDGE','M4','M5','M1','M2','M3','M6','M7','B2','CHEN_M8_DISPATCH','M9'];
assert.deepEqual(expected.filter(s=>!extra.includes(s)),old,'retain all original checkpoints in order');
// What the doctor of this shift may not read about before the sign-out: their own name and number.
const forbidden=/陳柏勳|MED-890605|THE TRANSFER|車次 094|身分已/;
const storage=value=>({value,getItem(key){assert.equal(key,IDENTITY_STORAGE_KEY);return this.value;},setItem(_,value){this.value=value;}});
const bindings=[['OLD_GUARD_POST','IDENTITY_GUARD_PHONE'],[undefined,'ER_DOCTOR_CHARTING'],['BED33_409_SEALED','IDENTITY_4F_NURSE_STATION'],['4F_DUTY_PHONE','IDENTITY_4F_NURSE_STATION']];
const marks=['CHEN_TRANSIT_LOG_REVIEWED','CHEN_RECEIPT_PENDING_RECORDED','CHEN_DESTINATION_HELD','CHEN_ROUTE_RECONCILED'];
for(const [k,step] of extra.entries()){
 assert.equal(WORLD_SPAWNS[ROUTE_STEPS[step].spawn].zoneId,ROUTE_STEPS[step].zoneId);
 const run=await openAt('CHEN',step),beats=run.director.beats;
 assert.equal(beats.length,bindings[k].length);
 for(const [index,beat] of beats.entries()){
  // Each beat has one thing to touch, and it is on the floor the chapter names.
  const bind=run.director.bindingFor(step,index);
  assert.equal(bind.id,bindings[k][index],`${step}:${index}`);if(bindings[k][index])assert(!bind.auto&&bind.prompt);else assert.equal(bind.auto,true,'the desk nurse goes on by herself: he is still standing there');
  assert.equal(beat.zoneId,run.director.beats[0].zoneId,'one floor, no detour in between');
 }
 assert(beats.some(beat=>beat.set.includes(marks[k])),step+' leaves its mark in the shift');
 assert.doesNotMatch(wordsOf('CHEN',step),forbidden,step);
 for(const id of Object.keys(IDENTITY_ROUTES))if(id!=='CHEN'){assert(!IDENTITY_ROUTES[id].includes(step));assert.throws(()=>getIdentityRouteScene(step,id));}
}
// Latest route saves stay on the same checkpoint after every reload.
const store=storage(null);let manager=IdentityManager.createForTest('CHEN',store);
for(const [index,step] of expected.entries()){
 manager=new IdentityManager(store);assert.equal(manager.currentRouteStep,step);assert.equal(manager.runSave.chenRouteRevision,1);
 assert.deepEqual(manager.runSave.completedStoryModules,expected.slice(0,index));
 assert.equal(manager.completeRouteStep('NOT_THE_CURRENT_STEP'),false);
 if(step==='M9')assert.equal(manager.commitM9('CHEN','CHEN').type,'GOOD_END');else assert(manager.completeRouteStep(step));
}
assert.equal(new IdentityManager(store).currentRouteStep,null);
// Upgrade all eleven old checkpoints by name, not by shifted index. No made-up completion.
for(const [index,step] of old.entries()){
 const state={version:2,metaSave:{completedGoodEnds:['LI'],identityBag:['ZHOU']},runSave:{currentIdentity:'CHEN',currentRouteStep:index,currentMilestone:step,completedStoryModules:old.slice(0,index),runSeed:731,evidence:{actual:{id:'actual',visibleText:'保留的原始證據'}},b2Entered:index>8}};
 const saved=storage(JSON.stringify(state));const m=new IdentityManager(saved);
 assert.equal(m.currentRouteStep,step);assert.equal(m.runSave.currentRouteStep,expected.indexOf(step));
 assert.deepEqual(m.runSave.completedStoryModules,state.runSave.completedStoryModules);
 assert.deepEqual(m.runSave.evidence,state.runSave.evidence);assert.equal(m.runSave.runSeed,731);
 assert.equal(m.runSave.b2Entered,index>8);assert.deepEqual(m.metaSave.completedGoodEnds,['LI']);
 const persisted=saved.value;assert.equal(new IdentityManager(saved).currentRouteStep,step);assert.equal(saved.value,persisted);
}
for(const correct of [true,false]){
 const ended=storage(JSON.stringify({version:2,metaSave:{completedGoodEnds:correct?['CHEN']:[]},runSave:{currentIdentity:'CHEN',currentRouteStep:11,currentMilestone:'M9',completedStoryModules:old,runSeed:42,runEnded:true,m9CommittedChoice:correct?'CHEN':'LI'}}));
 const m=new IdentityManager(ended);assert.equal(m.currentRouteStep,null);assert.equal(m.runSave.currentRouteStep,15);
 assert.equal(m.commitM9('CHEN','CHEN').reason,'ALREADY_COMMITTED');assert.deepEqual(m.runSave.completedStoryModules,old);
}
// The questions these chapters ask, on the real director: one answer, once, taken back with the chapter.
for(const [step,flag] of [['CHEN_1F_TRANSIT_LOG','CHEN_1F_KEY_STATUS'],['CHEN_2F_HANDOFF_RECEIPT','CHEN_2F_RECEIPT'],['CHEN_3F_ROUTE_RECONCILE','CHEN_3F_CHAIN_CONCLUSION']])await checkQuestion('CHEN',step,flag);
console.log('PASS Chen 15: four two-object chapters; exact route and bindings; 15 reload checkpoints; 11 legacy migrations; two preserved endings; three questions answered once, taken back with the chapter');
process.exit(0);
