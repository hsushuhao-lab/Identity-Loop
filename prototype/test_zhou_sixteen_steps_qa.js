import assert from 'node:assert/strict';
import {IDENTITY_ROUTES,ROUTE_STEPS} from './src/story/IdentityRoutes.js';
import {openAt,checkQuestion,wordsOf} from './scripts/story/play.mjs';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
import {IdentityManager,IDENTITY_STORAGE_KEY} from './src/core/IdentityManager.js';
import {WORLD_SPAWNS} from './src/world/shared/WorldRoutes.js';
console.warn=console.info=()=>{};

assert.equal(IDENTITY_ROUTES.ZHOU.length,16,'Zhou route must contain exactly 16 actual steps');
const expected=['ZHOU_OPEN_8F','M4','M5','M1','M2','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK','M3','ZHOU_1F_WARNING_CALL','ZHOU_2F_WARNING_READBACK','ZHOU_2117_RETURN','M6','M7','B2','M8','M9'];
assert.deepEqual(IDENTITY_ROUTES.ZHOU,expected);
const extra=['ZHOU_1F_WARNING_CALL','ZHOU_2F_WARNING_READBACK'];
const old=['ZHOU_OPEN_8F','M4','M5','M1','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK','M3','M2','ZHOU_2117_RETURN','M6','M7','B2','M8','M9'];
assert.deepEqual([...expected.filter(s=>!extra.includes(s))].sort(),[...old].sort(),'retain original checkpoints; 4F now precedes guard visit');
// What the doctor of this shift may not read about before the sign-out: their own name and number.
const forbidden=/周啟文|MED-880217|THE WARNING|車次 094|身分已/;
const storage=value=>({value,getItem(key){assert.equal(key,IDENTITY_STORAGE_KEY);return this.value;},setItem(_,value){this.value=value;}});
const bindings=[['ER_NURSE_COMPUTERS'],['ER_DOCTOR_CHARTING']];
const marks=['ZHOU_WARNING_SENT','ZHOU_WARNING_READBACK_CONFIRMED'];
for(const [k,step] of extra.entries()){
 assert.equal(WORLD_SPAWNS[ROUTE_STEPS[step].spawn].zoneId,ROUTE_STEPS[step].zoneId);
 const run=await openAt('ZHOU',step),beats=run.director.beats;
 assert.equal(beats.length,bindings[k].length);
 for(const [index,beat] of beats.entries()){
  // Each beat has one thing to touch, and it is on the floor the chapter names.
  const bind=run.director.bindingFor(step,index);
  assert.equal(bind.id,bindings[k][index],`${step}:${index}`);assert(!bind.auto&&bind.prompt);
  assert.equal(beat.zoneId,run.director.beats[0].zoneId,'one floor, no detour in between');
 }
 assert(beats.at(-1).set.includes(marks[k]),step+' leaves its mark in the shift when it is over');
 assert.doesNotMatch(wordsOf('ZHOU',step),forbidden,step);
 for(const id of Object.keys(IDENTITY_ROUTES))if(id!=='ZHOU'){assert(!IDENTITY_ROUTES[id].includes(step));assert.throws(()=>getIdentityRouteScene(step,id));}
}
// Latest route saves stay on the same checkpoint after every reload.
const store=storage(null);let manager=IdentityManager.createForTest('ZHOU',store);
for(const [index,step] of expected.entries()){
 manager=new IdentityManager(store);assert.equal(manager.currentRouteStep,step);assert.equal(manager.runSave.zhouRouteRevision,2);
 assert.deepEqual(manager.runSave.completedStoryModules,expected.slice(0,index));
 assert.equal(manager.completeRouteStep('NOT_THE_CURRENT_STEP'),false);
 if(step==='M9')assert.equal(manager.commitM9('ZHOU','ZHOU').type,'GOOD_END');else assert(manager.completeRouteStep(step));
}
assert.equal(new IdentityManager(store).currentRouteStep,null);
// Upgrade all fourteen old checkpoints by name, not by shifted index. No made-up completion.
for(const [index,step] of old.entries()){
 const state={version:2,metaSave:{completedGoodEnds:['LI'],identityBag:['ZHOU']},runSave:{currentIdentity:'ZHOU',currentRouteStep:index,currentMilestone:step,completedStoryModules:old.slice(0,index),runSeed:731,evidence:{actual:{id:'actual',visibleText:'保留的原始證據'}},b2Entered:index>old.indexOf('B2')}};
 const saved=storage(JSON.stringify(state));const m=new IdentityManager(saved);
 assert.equal(m.currentRouteStep,step);assert.equal(m.runSave.currentRouteStep,expected.indexOf(step));
 assert.deepEqual(m.runSave.completedStoryModules,state.runSave.completedStoryModules);
 assert.deepEqual(m.runSave.evidence,state.runSave.evidence);assert.equal(m.runSave.runSeed,731);
 assert.equal(m.runSave.b2Entered,index>old.indexOf('B2'));assert.deepEqual(m.metaSave.completedGoodEnds,['LI']);
 const persisted=saved.value;assert.equal(new IdentityManager(saved).currentRouteStep,step);assert.equal(saved.value,persisted);
}
for(const correct of [true,false]){
 const ended=storage(JSON.stringify({version:2,metaSave:{completedGoodEnds:correct?['ZHOU']:[]},runSave:{currentIdentity:'ZHOU',currentRouteStep:14,currentMilestone:'M9',completedStoryModules:old,runSeed:42,runEnded:true,m9CommittedChoice:correct?'ZHOU':'LI'}}));
 const m=new IdentityManager(ended);assert.equal(m.currentRouteStep,null);assert.equal(m.runSave.currentRouteStep,16);
 assert.equal(m.commitM9('ZHOU','ZHOU').reason,'ALREADY_COMMITTED');assert.deepEqual(m.runSave.completedStoryModules,old);
}
// The questions these chapters ask, on the real director: one answer, once, taken back with the chapter.
for(const [step,flag] of [['ZHOU_2F_WARNING_READBACK','ZHOU_READBACK'],['ZHOU_SECURITY_TALK','ZHOU_ORDER_DRAFT']])await checkQuestion('ZHOU',step,flag);
console.log('PASS Zhou 16: the warning and its readback, each at its own desk; exact route and bindings; 16 reload checkpoints; 14 legacy migrations; two preserved endings; answers given once, taken back with the chapter');

assert.equal(IDENTITY_ROUTES.CHEN.length,15);
assert.equal(IDENTITY_ROUTES.LI.length,17);
assert.equal(IDENTITY_ROUTES.ZHANG.length,16);
process.exit(0);
