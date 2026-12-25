// 離開 B2 之後：下一章在哪一層就在哪一層開始，不會在 B2 裡先講完，也不會每一格重來。
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {openAt,reopen,sit,play,IDENTITY_ROUTES} from './scripts/story/play.mjs';
import {ROUTE_STEPS} from './src/story/IdentityRoutes.js';
import {zoneAssetManifest} from './src/art/ZoneAssetManifest.js';
console.warn=console.info=()=>{};
const checks=[];
async function check(name,run){try{await run();checks.push({name,status:'PASS'});console.log('PASS',name);}catch(e){checks.push({name,status:'FAIL',error:e.message});console.error('FAIL',name,e.message);}}
const archive={floor:{keyedDoors:{'3F_ARCHIVE_DOOR':{}}},things:[{doorId:'3F_ARCHIVE_DOOR',x:0,z:0}]};
const frames=(run,count)=>{for(let n=0;n<count;n++)run.director.update();};

await check('Every playable route destination, including B1, has an explicit loading manifest',()=>{
  const missing=[...new Set(Object.values(ROUTE_STEPS).map(s=>s.zoneId))].filter(id=>!zoneAssetManifest[id]);
  assert.deepEqual(missing,[],'A routed zone must not enter an endless missing-manifest retry');
  assert.ok(zoneAssetManifest.b1_dispatch_hub.essential.models.includes('storageCabinet'));
});
await check('Every doctor leaves B2 for their own next chapter and hears nothing of it before arriving',async()=>{
  const after={LI:['LI_3F_EVIDENCE','first_campus_3f',/三樓文史館.*3F/],ZHANG:['ZHANG_3F_ARCHIVE','first_campus_3f',/三樓文史館.*3F/],CHEN:['CHEN_M8_DISPATCH','b1_dispatch_hub',/地下一樓/],ZHOU:['M8','first_campus_4f',/409.*4F/]};
  for(const [identity,[step,zone,goal]] of Object.entries(after)){
    const run=await openAt(identity,'B2',{beat:2});
    Object.assign(run.gameState,{});run.gameState.setFlag('ADMIN_OFFICE_ENTERED',true);run.gameState.setFlag('ARCHIVE_ROOM_ENTERED',true);
    let left=0;run.director.leaveArchive=()=>{left++;run.controller.enabled=false;};
    if(!run.screen.lines)await run.screen.begin();
    await run.screen.finish();
    assert.equal(run.director.step,step);assert.equal(run.router.activeZoneId,'b2_archive');assert.equal(run.director.awaitingZone,zone);
    // Zhou’s last beat is the walk out itself; the others open the door on their own.
    assert.equal(left,identity==='ZHOU'?1:0,identity);
    assert.equal(run.controller.enabled,identity!=='ZHOU',identity+': free to walk to the door, but not while it closes behind them');
    const starts=run.screen.starts;
    frames(run,120);
    assert.equal(run.screen.starts,starts,identity+': the next floor started talking in B2');assert.equal(run.director.awaitingZone,zone);
    run.director.renderObjective();
    assert.match(run.screen.objective,goal);assert.match(run.screen.hint(),/EXIT/,identity+': the way out is in the hint');
    assert.deepEqual([run.director.currentScene.zoneId,run.director.currentScene.spawn],[ROUTE_STEPS[step].zoneId,ROUTE_STEPS[step].spawn],'what the door reads');
  }
});
await check('Zhang stands still in the lift of the sixth floor until the doors open again',async()=>{
  const run=await openAt('ZHANG','M6',{beat:1});let left=0;
  run.director.leaveSixthFloor=()=>{left++;run.controller.enabled=false;};
  if(!run.screen.lines){if(run.director.qaInteractionState().auto)await run.screen.begin();else run.director.qaInteractCurrentBeat();}
  await run.screen.finish();
  assert.deepEqual([left,run.director.step,run.controller.enabled],[1,'M7',false]);
});
await check('Li: continuous updates cannot restart the active dialogue on 3F',async()=>{
  const run=await openAt('LI','LI_3F_EVIDENCE',{...archive,player:{x:0,z:6}}),{director,screen,ui,manager,controller}=run;
  frames(run,20);assert.equal(screen.starts,0,'the door is still a few steps away');
  controller.position.z=1.5;frames(run,1);
  await new Promise(done=>setTimeout(done,5));
  assert.equal(screen.starts,1);
  const conversation=ui.dialogueSequence;conversation.index=2;
  frames(run,120);
  assert.equal(screen.starts,1,'The first line was restarted every frame');assert.equal(ui.dialogueSequence,conversation);assert.equal(conversation.index,2);
  await screen.finish();
  assert.equal(manager.currentRouteStep,'M9');assert.equal(director.step,'M9');
  const starts=screen.starts;frames(run,120);assert.equal(screen.starts,starts,'nor told again afterwards');
  assert.ok(manager.runSave.evidence['route:LI_3F_EVIDENCE:0']);
});
await check('Li: absent room visits do not get fabricated or auto-completed',async()=>{
  const run=await openAt('LI','LI_3F_EVIDENCE',{...archive,player:{x:0,z:9}});
  for(const visited of [false,true]){run.gameState.setFlag('ADMIN_OFFICE_ENTERED',visited);frames(run,20);assert.equal(run.screen.starts,0);}
  assert.equal(run.director.step,'LI_3F_EVIDENCE');assert.equal(run.manager.runSave.evidence['route:LI_3F_EVIDENCE:0'],undefined);
  assert.notEqual(run.gameState.getFlag('ARCHIVE_ROOM_ENTERED'),true,'nobody was in the archive yet');
  // A floor without the door does not start it either.
  const bare=await openAt('LI','LI_3F_EVIDENCE');frames(bare,20);assert.equal(bare.screen.starts,0);
});
await check('Chen: chapter recovery restores a badge only from a finished M4',async()=>{
  const live=sit({identity:'CHEN',pick:({options})=>options[0].includes('建檔')?1:0});
  await play(live,run=>run.manager.currentRouteStep==='CHEN_M8_DISPATCH');
  const badge=run=>run.gameState.getFlag('CHEN_GREY_BADGE_COLLECTED')===true;
  for(const [name,edit,held] of [['as saved',()=>{},true],['without a chapter state',save=>{delete save.runSave.stepState;},true],
    ['with M4 never finished',save=>{delete save.runSave.stepState;save.runSave.completedStoryModules=save.runSave.completedStoryModules.filter(step=>step!=='M4');},false]]){
    const back=await reopen(live,{edit});
    assert.equal(back.director.step,'CHEN_M8_DISPATCH');
    assert.equal(badge(back),held,name+': no badge should be invented, or lost after recovery');
  }
  // In the middle of M4 the box has been opened, then the tab closes: the chapter begins again without it.
  const half=await openAt('CHEN','M4',{beat:3});assert.equal(badge(half),true);
  const back=await reopen(half);assert.equal(back.director.beatIndex,0);assert.equal(badge(back),false);
});
await check('Route counts, B2 next chapters and final single-commit contract are unchanged',()=>{
  assert.deepEqual(Object.fromEntries(Object.entries(IDENTITY_ROUTES).map(([id,r])=>[id,r.length])),{ZHANG:16,LI:17,ZHOU:16,CHEN:15});
  const next={LI:'LI_3F_EVIDENCE',ZHANG:'ZHANG_3F_ARCHIVE',ZHOU:'M8',CHEN:'CHEN_M8_DISPATCH'};
  for(const [id,step] of Object.entries(next)){const r=IDENTITY_ROUTES[id];assert.equal(r[r.indexOf('B2')+1],step);assert.equal(r.at(-1),'M9');}
});
const out=process.env.B2_RECOVERY_EVIDENCE||'qa-results/b2-recovery';mkdirSync(out,{recursive:true});
writeFileSync(out+'/functional.json',JSON.stringify({checks,verdict:checks.every(c=>c.status==='PASS')?'PASS':'FAIL'},null,2));
process.exit(checks.some(c=>c.status==='FAIL')?1:0);
