// Every chapter of every route: save, reload the page, keep playing.
// A reload is a new GameState, a new IdentityManager read from the same store
// and a new director. Nothing the earlier chapters left behind may be missing,
// and the reloaded chapter must be completable through to the next one.
import assert from 'node:assert/strict';

const noop=()=>{};
const soft=base=>new Proxy(base,{get:(t,k)=>k in t?t[k]:(k==='then'||typeof k==='symbol'?undefined:noop)});
globalThis.document=soft({exitPointerLock:noop,getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],body:soft({classList:soft({})})});

const {IdentityRouteDirector}=await import('../src/story/IdentityRouteDirector.js');
const {IdentityManager,IDENTITY_STORAGE_KEY}=await import('../src/core/IdentityManager.js');
const {IDENTITY_ROUTES,ROUTE_STEPS}=await import('../src/story/IdentityRoutes.js');
const {GameState}=await import('../src/core/GameState.js');
const {soundManager}=await import('../src/audio/SoundManager.js');
const {captureStepState,restoreStepState,replayCompletedSteps,STEP_LEGACY}=await import('../src/core/RouteProgressState.js');
soundManager.ensureRunning=async()=>false;

const store=(from)=>{const m=new Map(from?.entries?.()||[]);return {entries:()=>m.entries(),getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v));},removeItem:k=>{m.delete(k);}};};
function session(storage){
  const manager=new IdentityManager(storage,()=>.42);
  const gameState=new GameState();
  const router={activeZoneId:null,scene:{add:noop,remove:noop},loadZone(zone){this.activeZoneId=zone;},activeZoneInstance:soft({interactables:[]})};
  const controller=soft({enabled:true,interactables:[],position:{x:0,y:1.6,z:0,copy:noop}});
  const director=new IdentityRouteDirector({manager,gameState,controller,worldRouter:router,uiManager:soft({dialogueSequence:null}),panel:soft({root:null}),prepareZone:async()=>{}});
  director.placeBeat=async function(){const beat=this.beats[this.beatIndex];const zone=beat?.zoneId||ROUTE_STEPS[this.step]?.zoneId;if(zone)router.activeZoneId=zone;this.awaitingZone=null;};
  director.renderObjective=noop;director.removeInteractionTarget=noop;director.startZhangArchivePressure=noop;director.maybeShowMainlinePulse=noop;
  return {manager,gameState,director};
}
const held=gameState=>new Set([...[...gameState.flags].filter(([,value])=>value===true).map(([flag])=>flag),...[...gameState.completedTasks].map(task=>'task:'+task)]);
// The same expression FirstCampus1F.syncStoryState and the 1F door handler use.
const serviceDoorUsable=gameState=>gameState.getFlag('M6_FLOOR6_RESOLVED')===true&&gameState.getFlag('HIDDEN_SERVICE_DOOR_DISCOVERED')===true&&!gameState.getFlag('B2_EXITED_PERMANENTLY');

async function playStep(run,step){
  let guard=0;
  while(run.manager.currentRouteStep===step&&guard++<40){
    if(step==='B2'&&run.director.beatIndex===run.director.beats.length-1&&!run.manager.runSave.evidence['archive:verdict']){
      run.manager.recordEvidence({id:'archive:verdict',category:'route',milestone:'B2',visibleText:'覆核聯已收好。'});
    }
    assert.equal(await run.director.completeBeat(),true,`${step} beat ${run.director.beatIndex} must complete`);
  }
  assert.notEqual(run.manager.currentRouteStep,step,`${step} must hand over to the next chapter`);
}

let steps=0;
for(const identity of Object.keys(IDENTITY_ROUTES)){
  const disk=store();
  new IdentityManager(disk,()=>.42).startNewRun({forceIdentity:identity});
  const live=session(disk);
  await live.director.loadCurrentStep({forceLoad:true});
  let guard=0;
  while(live.manager.currentRouteStep&&guard++<60){
    const step=live.manager.currentRouteStep;
    steps+=1;
    const where=`${identity}/${step}`;
    const expected=held(live.gameState);

    // 1. Reload with the stored chapter state.
    const reloaded=session(store(disk));
    assert.equal(reloaded.manager.currentRouteStep,step,where+': reload resumes the same chapter');
    await reloaded.director.loadCurrentStep({forceLoad:true});
    const after=held(reloaded.gameState);
    assert.deepEqual([...expected].filter(flag=>!after.has(flag)).sort(),[],where+': nothing earned earlier may be lost on reload');
    assert.equal(reloaded.director.beatIndex,live.director.beatIndex,where+': reload resumes at the same beat as a fresh arrival');
    for(const counter of ['duty','evidence','identity','fatigue'])assert.equal(reloaded.gameState[counter],live.gameState[counter],where+': '+counter);

    // 2. A save written before chapter states existed: rebuild from finished chapters.
    const oldDisk=store(disk);
    const old=JSON.parse(oldDisk.getItem(IDENTITY_STORAGE_KEY));delete old.runSave.stepState;oldDisk.setItem(IDENTITY_STORAGE_KEY,JSON.stringify(old));
    const legacy=session(oldDisk);
    await legacy.director.loadCurrentStep({forceLoad:true});
    const done=legacy.manager.runSave.completedStoryModules;
    for(const finished of done){
      const leaves=STEP_LEGACY[finished];
      for(const flag of [...(leaves?.flags||[]),...(leaves?.[identity]||[])]){
        // M6 re-arms its own lift on entry; every other chapter must find these set.
        if(step==='M6'&&flag==='M6_FLOOR6_RESOLVED')continue;
        assert.equal(legacy.gameState.getFlag(flag),true,`${where}: old save must rebuild ${flag} left by ${finished}`);
      }
      for(const task of leaves?.tasks||[])assert.equal(legacy.gameState.isTaskComplete(task),true,`${where}: old save must rebuild task ${task}`);
    }
    if(done.includes('M6')){
      assert.equal(reloaded.gameState.getFlag('M6_FLOOR6_RESOLVED'),true,where+': sixth-floor resolution survives reload');
      assert.equal(legacy.gameState.getFlag('M6_FLOOR6_RESOLVED'),true,where+': sixth-floor resolution rebuilt for old saves');
    }
    if(done.includes('M7')&&!done.includes('B2')){
      assert.equal(serviceDoorUsable(reloaded.gameState),true,where+': the 1F service door to B2 answers after reload');
      assert.equal(serviceDoorUsable(legacy.gameState),true,where+': the 1F service door to B2 answers for old saves');
    }

    if(step==='M9')break;
    // 3. Both reloaded sessions can finish the chapter and reach the next one.
    await playStep(reloaded,step);
    await playStep(legacy,step);
    // The uninterrupted sitting moves on; its save is what the next reload reads.
    await playStep(live,step);
    assert.equal(reloaded.manager.currentRouteStep,live.manager.currentRouteStep,where+': reloaded and uninterrupted play reach the same next chapter');
  }
  assert.equal(live.manager.currentRouteStep,'M9',identity+' reaches the last handoff');
}

// Reloading at the chapter the player failed keeps the chapter, the evidence and the identity.
{
  const disk=store();
  const manager=new IdentityManager(disk,()=>.42);
  manager.startNewRun({forceIdentity:'ZHOU'});
  while(manager.currentRouteStep!=='M7')manager.completeRouteStep(manager.currentRouteStep);
  manager.recordEvidence({id:'witness:guard',category:'side',milestone:'M7',visibleText:'警衛的說法'});
  const before=manager.snapshot().runSave;
  assert.equal(manager.retryCurrentStep('M7_HISTORICAL_PROCEDURE_PATIENTIZATION'),true);
  const again=new IdentityManager(disk,()=>.9);
  assert.equal(again.currentIdentity,'ZHOU');
  assert.equal(again.currentRouteStep,'M7','a failed choice returns to the start of that chapter, not the route');
  assert.equal(again.runSave.currentRouteStep,before.currentRouteStep);
  assert.deepEqual(again.runSave.completedStoryModules,before.completedStoryModules);
  assert.deepEqual(Object.keys(again.runSave.evidence),Object.keys(before.evidence));
  assert.equal(again.runSave.runSeed,before.runSeed);
  assert.equal(again.runSave.stepRetries,1);
  assert.equal(again.runSave.lastSetback.step,'M7');
  const ended=IdentityManager.createForTest('LI');
  ended.runSave.runEnded=true;
  assert.equal(ended.retryCurrentStep(),false,'a finished shift has no chapter to retry');
}

// Capture and restore are symmetrical and never carry live moments across.
{
  const a=new GameState();
  a.setFlag('M6_FLOOR6_RESOLVED',true);a.setFlag('PHONE_RING_ACTIVE',true);a.setFlag('ZHANG_ARCHIVE_PRESSURE_STARTED_AT',123);
  a.setFlag('STORAGE_ANNE_VISIT_COUNT',2);a.setFlag('WITH_OBJECT',{a:1});a.markTaskComplete('KEY_PICKUP');
  const state=JSON.parse(JSON.stringify(captureStepState(a)));
  assert.equal(state.flags.PHONE_RING_ACTIVE,undefined);
  assert.equal(state.flags.ZHANG_ARCHIVE_PRESSURE_STARTED_AT,undefined);
  assert.equal(state.flags.WITH_OBJECT,undefined);
  const b=new GameState();
  assert.equal(restoreStepState(b,state),true);
  assert.equal(b.getFlag('M6_FLOOR6_RESOLVED'),true);
  assert.equal(b.getFlag('STORAGE_ANNE_VISIT_COUNT'),2);
  assert.equal(b.getFlag('PHONE_RING_ACTIVE'),false);
  assert.equal(b.isTaskComplete('KEY_PICKUP'),true);
  assert.equal(b.getFlag('STAFF_ACCESS_CARD'),true);
  assert.equal(b.duty,a.duty);
  assert.equal(restoreStepState(new GameState(),null),false);
  assert.equal(restoreStepState(new GameState(),{flags:'x'}),false);
  assert.equal(replayCompletedSteps(new GameState(),{completedStoryModules:['M6'],currentRouteStep:0},['M6','M7'],()=>[]),0,'only chapters before the current one are replayed');
  // A stored state from another shift or chapter is ignored.
  const manager=IdentityManager.createForTest('LI');
  manager.saveStepState(captureStepState(a));
  assert.ok(manager.stepState);
  manager.completeRouteStep(manager.currentRouteStep);
  assert.equal(manager.stepState,null,'a chapter state never applies to a different chapter');
}

console.log(`PASS step resume: ${steps} chapters across four routes reload with nothing lost, old saves rebuild, failed chapters retry in place.`);
