// 急診那一夜：三個地方都先說清楚再讓玩家走過去；建不建檔由玩家按，按錯了拿不到單子。
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {openAt,reopen,IDENTITY_ROUTES} from './scripts/story/play.mjs';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
console.warn=console.info=()=>{};
const results=[],ER=[{id:'2F_JANE_DOE_ASSESSMENT'},{id:'ER_NURSE_COMPUTERS',x:2},{id:'ER_DOCTOR_CHARTING',x:4}];
async function test(name,run){try{await run();results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',error:e.message});console.error('FAIL',name,e.message);}}
const words=beat=>beat.play.flatMap(function deep(item){return [item.text||'',...(item.choice?.options||[]).flatMap(option=>(option.then||[]).flatMap(deep))];}).join('\n');
const REASON='ER_UNVERIFIED_RECORD_PATIENTIZATION';

await test('Zhang: bedside and triage desk are announced, and the desk tells the rest without another walk',async()=>{
  const run=await openAt('ZHANG','M3',{things:ER});
  for(const [index,id,goal] of [[0,'2F_JANE_DOE_ASSESSMENT',/急診留觀區 01 床/],[1,'ER_NURSE_COMPUTERS',/檢傷櫃台/]]){
    assert.equal(run.director.beatIndex,index);assert.equal(run.director.bindingFor().id,id);
    assert.equal(run.director.boundTarget.object.userData.id,id,'the thing itself answers');
    assert.match(run.screen.objective,goal);assert.match(run.screen.hint(),/公尺/);
    assert.equal(run.director.awaitingZone,null);assert.equal(run.router.activeZoneId,'first_campus_2f');
    await run.screen.begin();await run.screen.finish(()=>1);
  }
  assert.equal(run.director.bindingFor().auto,true);await run.director.completeBeat();
  assert.equal(run.director.step,'ZHANG_2F_PRESENCE_CHECK','the chapter ends at the same desk');
});
await test('ER receives the archived number for each role with an M3 assessment, without a trip to 316',()=>{
  for(const id of ['ZHANG','ZHOU','CHEN']){
    const beats=getIdentityRouteScene('M3',id),text=beats.map(words).join('\n');
    assert(beats.every(beat=>beat.zoneId==='first_campus_2f'),id);
    assert.match(words(beats.at(-1)),/0217/,id+': the open record is seen before anybody leaves');
    assert.doesNotMatch(text,/回 ?316/,id);
    assert.deepEqual(beats.map(beat=>beat.set.includes('ER0033_SLIP_COLLECTED')),beats.map((_,i)=>i===beats.length-1),id+': the slip comes with the last beat');
  }
});
await test('Safe choice -> hand-written slip -> record, without a second trip',async()=>{
  const run=await openAt('ZHANG','M3',{beat:1,things:ER});
  await run.screen.begin();
  while(!run.screen.card)await run.screen.read();
  assert.match(run.screen.card.primaryText,/不詳男/);assert.equal(run.screen.card.required,true);
  await run.screen.answer(1);
  assert(run.screen.lines,'the answer is acted out at once');
  assert.equal(run.gameState.getFlag('ER0033_SLIP_COLLECTED')===true,false,'nothing is credited before it is read');
  await run.screen.finish();
  assert.equal(run.director.beatIndex,2);assert.equal(run.director.awaitingZone,null);
  assert.equal(run.manager.runSave.story.flags.ZHANG_M3_REGISTRATION,'B');
  assert(run.manager.runSave.notes.some(note=>(note.id||note)==='ZHANG_M3_LIU'));
  await run.screen.begin();await run.screen.finish();
  assert.equal(run.gameState.getFlag('ER0033_SLIP_COLLECTED'),true);assert.deepEqual(run.failures,[]);
});
for(const [identity,beat,side,flag] of [['ZHANG',1,0,'ZHANG_M3_REGISTRATION'],['CHEN',0,0,'CHEN_M3_REGISTRATION']]){
  await test(`${identity}: a new nameless record still fails, hands out nothing, and the chapter begins again`,async()=>{
    const run=await openAt(identity,'M3',{beat,things:ER}),notes=JSON.stringify(run.manager.stepState.story.notes);
    await run.screen.begin();
    while(!run.screen.card)await run.screen.read();
    await run.screen.answer(side);await run.screen.finish();
    assert.deepEqual(run.failures,[{type:'BAD_END',reason:REASON}]);
    assert(!run.gameState.getFlag('ER0033_SLIP_COLLECTED'));assert.equal(run.director.beatIndex,beat);assert.equal(run.director.step,'M3');
    // What main.js does with that ending.
    assert.equal(run.manager.retryCurrentStep(REASON),true);
    const again=await reopen(run,{things:ER});
    assert.equal(again.director.step,'M3');assert.equal(again.director.beatIndex,0);
    assert.equal(again.manager.runSave.story.flags[flag],undefined,'the wrong answer is not remembered');
    assert.equal(JSON.stringify(again.manager.runSave.notes),notes,'nor what was written down on the way to it');
    assert(!again.gameState.getFlag('ER0033_SLIP_COLLECTED'));
    await again.screen.begin();await again.screen.finish(()=>1);
    while(again.director.step==='M3'){await again.screen.begin();await again.screen.finish(()=>1);}
    assert.equal(again.gameState.getFlag('ER0033_SLIP_COLLECTED'),true);assert.deepEqual(again.failures,[]);
  });
}
await test('Route lengths and M3 beats are unchanged',()=>{
  assert.deepEqual(Object.fromEntries(Object.entries(IDENTITY_ROUTES).map(([id,r])=>[id,r.length])),{ZHANG:16,LI:17,ZHOU:16,CHEN:15});
  assert.deepEqual(['ZHANG','ZHOU','CHEN'].map(id=>getIdentityRouteScene('M3',id).length),[3,2,2]);
});
const out=process.env.ZHANG_TERMINAL_EVIDENCE||'qa-results/zhang-terminal';mkdirSync(out,{recursive:true});
writeFileSync(out+'/functional.json',JSON.stringify({checks:results,verdict:results.every(r=>r.status==='PASS')?'PASS':'FAIL'},null,2));
process.exit(results.some(r=>r.status==='FAIL')?1:0);
