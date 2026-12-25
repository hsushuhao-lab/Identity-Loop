// 316, beat by beat. A closed tab keeps every finished beat with its keys, card and
// answers, takes back the one it interrupted, and never hands out what was not earned.
import assert from 'node:assert/strict';
import {openAt,reopen,memoryStorage,IdentityManager,GameState} from './scripts/story/play.mjs';
import {captureM1Checkpoint,restoreM1Checkpoint,firstPendingM1Beat,validateM1Checkpoint} from './src/core/M1HandoffCheckpoint.js';
import {stalkerScratches} from './src/story/CaseNotes.js';
console.warn=console.info=()=>{};

const told=({manager:{runSave}})=>JSON.stringify({flags:runSave.story?.flags||{},notes:runSave.notes||[],struck:runSave.struckNotes||[],scars:stalkerScratches(runSave)});
const disk=run=>JSON.parse([...run.storage.entries()][0][1]).runSave;
const cards={LI:[1,'LI_M1_WRITEOFF_PRESIGNED','A'],ZHOU:[1,'ZHOU_M1_COSIGN','STAMPED']};
for(const identity of ['LI','ZHANG','ZHOU','CHEN']){
  const storage=memoryStorage();
  let run=await openAt(identity,'M1',{storage});
  const {runSeed}=run.manager.runSave,chapters=[...run.manager.runSave.completedStoryModules],beats=run.director.beats;
  const keysAt=beats.findIndex(beat=>beat.tasks.includes('KEY_PICKUP'));
  assert.equal(restoreM1Checkpoint(new GameState(),run.manager.runSave.m1HandoffCheckpoint,run.manager.runSave),false,'nothing has been done yet');
  assert.equal(run.gameState.areRequiredTasksComplete(),false);
  assert(beats.length>=3&&keysAt>0,identity);

  for(let index=0;index<beats.length;index++){
    const where=`${identity}/${beats[index].key}`,before=told(run);
    assert.equal(run.director.beatIndex,index,where+': goes on exactly here');
    // Interrupted: with the first page still open, or with the answer already on disk.
    await run.screen.begin();
    assert(run.screen.lines,where+': the beat speaks');
    if(cards[identity]?.[0]===index){
      const [,flag,value]=cards[identity];
      while(!run.screen.card)await run.screen.read();
      await run.screen.answer(0);
      assert.equal(disk(run).story.flags[flag],value,where+': the answer was written');
      assert.notEqual(told(run),before);
    }
    run=await reopen(run);
    assert.equal(run.director.beatIndex,index,where+': an interrupted beat starts over');
    assert.equal(told(run),before,where+': and takes its answer, notes and scratch back');
    assert.equal(!!run.gameState.getFlag('STAFF_ACCESS_CARD'),index>keysAt,where+': the card is there only once it was taken');

    // The whole beat. The tab closes on its last line.
    await run.screen.begin();await run.screen.finish(()=>0);
    if(index===beats.length-1)break;
    const after=told(run),checkpoint=run.manager.runSave.m1HandoffCheckpoint;
    assert.equal(run.manager.currentRouteStep,'M1');
    assert(checkpoint,where+': keys and signature are on file');
    assert.equal(run.manager.saveM1HandoffCheckpoint(captureM1Checkpoint(run.gameState,run.manager.runSave)),false,'duplicate must not write');
    run=await reopen(run);
    const {manager,gameState}=run;
    assert.equal(run.director.beatIndex,index+1,where+': a finished beat is not asked again');
    assert.equal(told(run),after,where+': what was answered and noted is still there');
    assert(manager.runSave.evidence[`route:M1:${index}`],where+': its journal entry was written with it');
    for(const task of beats[index].tasks)assert(gameState.isTaskComplete(task),`${where}: ${task}`);
    assert.equal(!!gameState.getFlag('STAFF_ACCESS_CARD'),index>=keysAt,where);
    assert.equal(manager.currentIdentity,identity);assert.equal(manager.runSave.runSeed,runSeed);
    assert.deepEqual(manager.runSave.completedStoryModules,chapters,where+': no other chapter was finished by it');
    assert.equal(manager.runSave.b2Entered,false);assert.equal(manager.runSave.m9CommittedChoice,null);

    // Somebody else's paper, another shift's, or one that skips a prerequisite is refused.
    for(const bad of [{...checkpoint,runSeed:runSeed+1},{...checkpoint,identity:'WRONG'},{...checkpoint,version:2},
      {...checkpoint,flags:{},tasks:['E_HANDOFF']},{...checkpoint,flags:{LOCKER_OPENED:true},tasks:['E_HANDOFF']}])assert.equal(validateM1Checkpoint(bad,manager.runSave),null);
  }
  const {manager}=run,saved={version:1,runSeed,identity,flags:{FOUND_316_SPARE_KEY:true,OPENED_316:true},tasks:['DUTY_LOG']};
  assert.notEqual(manager.currentRouteStep,'M1',identity+': the handoff is over');
  assert.equal(manager.runSave.m1HandoffCheckpoint,null);assert.equal(manager.runSave.story.handoff,undefined);
  assert.equal(manager.saveM1HandoffCheckpoint(saved),false,'316 is closed');
  manager.startNewRun({forceIdentity:identity,restart:true});
  assert.equal(manager.runSave.m1HandoffCheckpoint,null);assert.deepEqual(manager.runSave.evidence,{});assert.equal(manager.runSave.b2Entered,false);

  // The cupboard was opened on its own keypad, then the tab closed: open it stays, empty it is not.
  let half=await openAt(identity,'M1',{beat:keysAt});
  half.gameState.setFlag('FOUND_316_SPARE_KEY',true);half.gameState.setFlag('OPENED_316',true);half.gameState.setFlag('LOCKER_OPENED',true);
  half=await reopen(half);
  assert.equal(half.director.beatIndex,keysAt);
  assert.equal(half.gameState.getFlag('LOCKER_OPENED'),true);assert.equal(!!half.gameState.getFlag('STAFF_ACCESS_CARD'),false,'no card without taking it');

  // A handoff begun before the present story: it starts at the duty book, and what it had earned is kept.
  const old=await reopen(half,{edit:({runSave})=>{delete runSave.story;delete runSave.stepState;
    runSave.evidence['route:M1:1']={id:'route:M1:1',category:'route',milestone:'M1',visibleText:'Reviewed entry'};
    runSave.m1HandoffCheckpoint={version:1,runSeed:runSave.runSeed,identity,flags:{FOUND_316_SPARE_KEY:true,OPENED_316:true,HIS_CREDENTIALS:true},tasks:['DUTY_LOG','HIS_CREDENTIALS_FOUND','E_HANDOFF']};}});
  assert.equal(old.director.beatIndex,0,identity+': the new words are not skipped');
  for(const task of ['DUTY_LOG','E_HANDOFF'])assert(old.gameState.isTaskComplete(task));
  assert.equal(old.gameState.getFlag('OPENED_316'),true);
  assert.equal(firstPendingM1Beat(old.gameState,{story:{at:{step:'M1',beat:'x'}}},beats),0,'a damaged position is the beginning');
  assert.equal(firstPendingM1Beat(old.gameState,{story:{at:{step:'M1',beat:99}}},beats),keysAt,'and never further than the keys really taken');
}
assert(IdentityManager);
console.log('PASS M1 transaction persistence, four Seed recovery, old save, stale data, chapter and new-run isolation');
process.exit(0);
