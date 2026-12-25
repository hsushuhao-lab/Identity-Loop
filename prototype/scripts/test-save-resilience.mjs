// A shift must survive the things that are not the player's fault: a save that
// cannot be read, a browser that refuses to store, a second tab, a QA link, a
// step that throws, a floor that fails to build, a closed tab during the
// 04:09 deadline, and a confirmation card closed with Esc.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import * as THREE from 'three';

// Vite resolves stylesheet imports. Node only needs them to be empty modules.
register('data:text/javascript,'+encodeURIComponent(
  "export async function load(url,context,next){return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context);}"));

// ---------------------------------------------------------------- fake page
const noop=()=>{};
const soft=base=>new Proxy(base,{get:(t,k)=>k in t?t[k]:(k==='then'||typeof k==='symbol'?undefined:noop)});
const pen=new Proxy({measureText:text=>({width:String(text).length*20})},{get:(own,key)=>own[key]||(()=>({addColorStop(){}}))});
function element(tag){
  const names=new Set();
  return {
    tagName:String(tag).toUpperCase(),children:[],dataset:{},style:{},attributes:{},listeners:{},hidden:false,textContent:'',parent:null,width:0,height:0,
    classList:{add:(...n)=>n.forEach(x=>names.add(x)),remove:(...n)=>n.forEach(x=>names.delete(x)),contains:n=>names.has(n),toggle:(n,on)=>{(on??!names.has(n))?names.add(n):names.delete(n);}},
    getContext:()=>pen,
    setAttribute(key,value){this.attributes[key]=String(value);},
    appendChild(child){child.parent=this;this.children.push(child);return child;},
    remove(){if(this.parent){this.parent.children=this.parent.children.filter(child=>child!==this);this.parent=null;}},
    addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);},
    click(){for(const fn of this.listeners.click||[])fn({});}
  };
}
const page={hidden:false,openDialog:null,head:element('head'),body:element('body'),createElement:element,
  getElementById(id){
    const find=node=>node.id===id?node:node.children.map(find).find(Boolean)||null;
    return find(page.head)||find(page.body);
  },
  querySelector:selector=>String(selector).startsWith('dialog[open]')?page.openDialog:null,
  querySelectorAll:()=>[],exitPointerLock:noop,addEventListener:noop,removeEventListener:noop};
globalThis.document=page;

const {IdentityManager,IDENTITY_STORAGE_KEY:KEY,IDENTITY_DAMAGED_BACKUP_KEY:BACKUP,QA_STORAGE_PREFIX}=await import('../src/core/IdentityManager.js');
const {memoryStorage,browserStorage,namespacedStorage,readJSON}=await import('../src/core/SafeStorage.js');
const {createErrorBoundary,describeFailure}=await import('../src/core/ErrorBoundary.js');
const {PlayCountdown}=await import('../src/core/PlayCountdown.js');
const {archiveReviewFiled}=await import('../src/core/ArchiveReviewState.js');
const {installSaveNotice,SAVE_NOTICES,hideSystemNotice}=await import('../src/ui/SystemNotice.js');
const {readShiftStatus}=await import('../src/ui/ShiftMenu.js');
const {IdentityRouteDirector}=await import('../src/story/IdentityRouteDirector.js');
const {getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js');
const {ROUTE_STEPS}=await import('../src/story/IdentityRoutes.js');
const {fileReview}=await import('../src/story/WardTape.js');
const {GameState}=await import('../src/core/GameState.js');
const {HospitalSimulation}=await import('../src/core/HospitalSimulation.js');
const {soundManager}=await import('../src/audio/SoundManager.js');
const {WorldRouter}=await import('../src/world/WorldRouter.js');
soundManager.ensureRunning=async()=>false;

const source=path=>readFileSync(new URL('../src/'+path,import.meta.url),'utf8');
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
const quiet=async run=>{const {warn,error,info,log}=console;console.warn=console.error=console.info=console.log=noop;try{return await run();}finally{Object.assign(console,{warn,error,info,log});}};
const store=(entries={})=>{const m=new Map(Object.entries(entries));return {m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v));},removeItem:k=>{m.delete(k);}};};
const copy=disk=>store(Object.fromEntries(disk.m));
const evidence=(id,text='查到的事')=>({id,category:'route',milestone:'X',visibleText:text});
function shiftOnDisk(identity,steps=0){
  const disk=store(),manager=new IdentityManager(disk,()=>.3);
  manager.startNewRun({forceIdentity:identity});
  for(let i=0;i<steps;i++)manager.completeRouteStep(manager.currentRouteStep);
  return disk;
}
const passed=[];
const section=async(name,run)=>{await quiet(run);passed.push(name);};

// ------------------------------------------- 1. a save that cannot be read
await section('unreadable save',()=>{
  for(const raw of ['{"version":2,"runSave":{','{','null','[]','42','"text"','\u0000\u0001']){
    const disk=store({[KEY]:raw});
    let manager;
    assert.doesNotThrow(()=>{manager=new IdentityManager(disk,()=>.3);},'starting with '+JSON.stringify(raw));
    assert.deepEqual([manager.health.damaged,manager.health.repaired,manager.health.backupSaved],[true,false,true],raw);
    assert.equal(disk.getItem(BACKUP),raw,'the unreadable text is kept beside the save');
    assert.equal(manager.currentIdentity,null);
    assert.doesNotThrow(()=>JSON.parse(disk.getItem(KEY)),'a clean save replaces it');
    assert.equal(readShiftStatus(store({[KEY]:raw})),'damaged','the title menu answers instead of throwing');
    // "重新開始" from the title menu.
    manager.startNewRun({restart:true});
    assert.ok(manager.currentRouteStep,'a new shift starts');
    const next=new IdentityManager(disk);
    assert.equal(next.currentIdentity,manager.currentIdentity);
    assert.equal(next.health.damaged,false,'the next start is healthy');
    assert.equal(readShiftStatus(disk),'shift');
  }
  // When even the backup cannot be written the game still starts and says so.
  const full=store({[KEY]:'{broken'});
  full.setItem=()=>{throw new Error('QuotaExceededError');};
  const manager=new IdentityManager(full);
  assert.deepEqual([manager.health.damaged,manager.health.backupSaved,manager.health.writeFailed],[true,false,true]);
});

await section('partly readable save',()=>{
  const raw=JSON.stringify({version:2,metaSave:{completedGoodEnds:['LI','NOBODY'],identityBag:'x'},
    runSave:{currentIdentity:'ZHOU',zhouRouteRevision:2,runSeed:77,currentRouteStep:99,completedStoryModules:['M1',5,null],evidence:[1,2]}});
  const disk=store({[KEY]:raw});
  const manager=new IdentityManager(disk);
  assert.deepEqual([manager.health.damaged,manager.health.repaired,manager.health.backupSaved],[true,true,true]);
  assert.equal(disk.getItem(BACKUP),raw);
  assert.equal(manager.currentIdentity,'ZHOU','the doctor is kept');
  assert.equal(manager.currentRouteStep,'M9','an unfinished shift past its last chapter resumes at the last chapter');
  assert.deepEqual(manager.metaSave.completedGoodEnds,['LI']);
  assert.deepEqual(manager.metaSave.identityBag,[]);
  assert.deepEqual(manager.runSave.completedStoryModules,['M1']);
  assert.deepEqual(manager.runSave.evidence,{});
  assert.equal(manager.recordEvidence(evidence('after:repair')),true,'the repaired shift can be played and saved');
  assert.equal(new IdentityManager(disk).health.damaged,false);

  for(const [step,expected] of [[-3,0],[2.7,2],['abc',0],[null,0]]){
    const m=new IdentityManager(store({[KEY]:JSON.stringify({version:2,metaSave:{},runSave:{currentIdentity:'LI',runSeed:5,currentRouteStep:step,completedStoryModules:[],evidence:{}}})}));
    assert.equal(m.runSave.currentRouteStep,expected,'step '+JSON.stringify(step));
    assert.ok(m.currentRouteStep,'there is always a chapter to resume');
  }
  // A finished shift legitimately sits one past the last chapter.
  const ended=new IdentityManager(store({[KEY]:JSON.stringify({version:2,metaSave:{},runSave:{currentIdentity:'LI',runSeed:5,runEnded:true,m9CommittedChoice:'LI',m9ChoiceRevision:2,currentRouteStep:17,completedStoryModules:[],evidence:{}}})}));
  assert.equal(ended.health.damaged,false);
  assert.equal(ended.runSave.currentRouteStep,17);

  // An unknown doctor has no route. The endings already earned stay.
  const ghost=new IdentityManager(store({[KEY]:JSON.stringify({version:2,metaSave:{completedGoodEnds:['CHEN']},runSave:{currentIdentity:'GHOST',currentRouteStep:4}})}),()=>.3);
  assert.equal(ghost.currentIdentity,null);
  assert.deepEqual(ghost.metaSave.completedGoodEnds,['CHEN']);
  ghost.restoreOrStartRun();
  assert.ok(['ZHANG','LI','ZHOU'].includes(ghost.currentIdentity));

  // Healthy and older saves are not reported as damaged.
  const healthy=shiftOnDisk('LI',2);
  assert.equal(new IdentityManager(healthy).health.damaged,false);
  assert.equal(healthy.getItem(BACKUP),null);
  const older=new IdentityManager(store({[KEY]:JSON.stringify({version:2,metaSave:{completedGoodEnds:['LI']},runSave:{currentIdentity:'ZHOU',zhouRouteRevision:1,runSeed:941,currentRouteStep:15,completedStoryModules:[],evidence:{}}})}));
  assert.equal(older.health.damaged,false,'a save from an earlier release is migrated, not flagged');
  assert.equal(older.currentRouteStep,'M9');
});

// --------------------------------------------- 2. a browser that will not store
await section('blocked or failing storage',()=>{
  const denied=()=>{throw new DOMException('The operation is insecure.','SecurityError');};
  const blocked={getItem:denied,setItem:denied,removeItem:denied};
  let manager;
  assert.doesNotThrow(()=>{manager=new IdentityManager(blocked,()=>.3);});
  assert.equal(manager.health.blocked,true);
  assert.doesNotThrow(()=>manager.startNewRun({forceIdentity:'LI'}));
  assert.equal(manager.recordEvidence(evidence('in:memory')),true);
  assert.ok(manager.completeRouteStep(manager.currentRouteStep),'the shift keeps going in memory');
  assert.equal(manager.health.writeFailed,true);
  assert.equal(readShiftStatus(blocked),'blocked');

  // Writes fail for a while (quota, private window), then work again.
  const flaky=store();let failing=true;const write=flaky.setItem;
  flaky.setItem=(k,v)=>{if(failing)throw new Error('QuotaExceededError');write(k,v);};
  const heard=[];
  manager=new IdentityManager(flaky,()=>.3);
  manager.onHealth=kind=>heard.push(kind);
  manager.startNewRun({forceIdentity:'LI'});
  manager.recordEvidence(evidence('kept'));
  assert.deepEqual(heard,['write-failed'],'the player is told once, not on every failed write');
  assert.equal(flaky.getItem(KEY),null);
  assert.equal(manager.flush(),false);
  failing=false;
  assert.equal(manager.flush(),true);
  assert.deepEqual(heard,['write-failed','write-recovered']);
  assert.equal(JSON.parse(flaky.getItem(KEY)).runSave.evidence.kept.id,'kept','nothing played while writes failed is lost');
  assert.equal(manager.flush(),true);
  assert.deepEqual(heard,['write-failed','write-recovered']);
  // A listener that throws cannot break saving.
  manager.onHealth=()=>{throw new Error('notice failed');};
  failing=true;
  assert.doesNotThrow(()=>manager.recordEvidence(evidence('again')));

  // Reading window.localStorage can itself throw.
  const had=Object.getOwnPropertyDescriptor(globalThis,'window');
  try{
    globalThis.window={get localStorage(){return denied();}};
    let fallback=browserStorage();
    assert.equal(fallback.blocked,true);
    fallback.setItem('a','1');assert.equal(fallback.getItem('a'),'1');
    globalThis.window={localStorage:{getItem:denied}};
    fallback=browserStorage();
    assert.equal(fallback.blocked,true);
    assert.doesNotThrow(()=>new IdentityManager().startNewRun({forceIdentity:'CHEN'}));
  }finally{
    if(had)Object.defineProperty(globalThis,'window',had);else delete globalThis.window;
  }
  assert.equal(memoryStorage().blocked,false);
  assert.equal(readJSON({getItem:denied},'x'),null);
  assert.equal(readJSON(store({x:'{bad'}),'x'),null);
});

await section('title menu and notices',()=>{
  assert.equal(readShiftStatus(store()),'none');
  assert.equal(readShiftStatus(store({[KEY]:JSON.stringify({version:2,metaSave:{},runSave:{}})})),'none');
  assert.equal(readShiftStatus(store({[KEY]:JSON.stringify({runSave:'x'})})),'damaged');
  assert.equal(readShiftStatus(store({[KEY]:JSON.stringify({version:2,metaSave:{},runSave:{currentMilestone:'M10'}})})),'shift');
  assert.equal(readShiftStatus(shiftOnDisk('ZHANG',1)),'shift');
  const menu=source('ui/ShiftMenu.js');
  assert.doesNotMatch(menu,/JSON\.parse\(localStorage/,'the menu never parses the save unguarded');
  assert.match(menu,/resume\.disabled=status!=='shift'/);
  assert.match(menu,/if\(!hasShift\(\)\)return finish\('restart'\)/,'restart always answers, with or without a readable shift');

  const lines=()=>(page.getElementById('system-notice')?.children||[]).map(line=>line.children[0].textContent);
  const said=text=>lines().includes(text);
  installSaveNotice(new IdentityManager(store({[KEY]:'{broken'})));
  assert.ok(said(SAVE_NOTICES.damagedKept));
  installSaveNotice(new IdentityManager(store({[KEY]:JSON.stringify({version:2,metaSave:{},runSave:{currentIdentity:'LI',runSeed:1,currentRouteStep:2,evidence:[]}})})));
  assert.ok(said(SAVE_NOTICES.repairedKept)&&!said(SAVE_NOTICES.damagedKept),'a repaired shift is not described as lost');

  const flaky=store();let failing=true;const write=flaky.setItem;
  flaky.setItem=(k,v)=>{if(failing)throw new Error('QuotaExceededError');write(k,v);};
  const manager=new IdentityManager(flaky,()=>.3);
  let reloads=0;
  installSaveNotice(manager,{reload:()=>{reloads+=1;}});
  manager.startNewRun({forceIdentity:'LI'});
  assert.ok(said(SAVE_NOTICES.writeFailed),'a failed write is said on screen');
  failing=false;manager.flush();
  assert.ok(said(SAVE_NOTICES.writeRecovered)&&!said(SAVE_NOTICES.writeFailed));

  const other=new IdentityManager(flaky,()=>.3);
  other.completeRouteStep(other.currentRouteStep);
  manager.noticeExternalChange();
  assert.ok(said(SAVE_NOTICES.superseded));
  const line=page.getElementById('system-notice').children.find(entry=>entry.dataset.notice==='save-tab');
  line.children[1].click();
  assert.equal(reloads,1,'the notice offers the reload');
  for(const text of Object.values(SAVE_NOTICES))assert.ok(text.length>6&&!/TODO|待補|xxx/i.test(text));
  for(const id of ['save','save-tab','save-damaged'])hideSystemNotice(id);
  assert.deepEqual(lines(),[]);
});

// ------------------------------------------------------------ 3. two tabs
await section('two tabs',()=>{
  const disk=shiftOnDisk('LI',1);
  const oldTab=new IdentityManager(disk,()=>.3),missed=new IdentityManager(disk,()=>.3),newTab=new IdentityManager(disk,()=>.3);
  const heard=[];oldTab.onHealth=kind=>heard.push(kind);
  newTab.completeRouteStep(newTab.currentRouteStep);
  newTab.recordEvidence(evidence('new:tab','新分頁查到的'));
  const ahead=disk.getItem(KEY);

  // The storage event reaches the old tab.
  assert.equal(oldTab.noticeExternalChange(),false);
  assert.deepEqual(heard,['superseded']);
  oldTab.recordEvidence(evidence('stale'));
  oldTab.completeRouteStep(oldTab.currentRouteStep);
  oldTab.saveStepState({flags:{},tasks:[]});
  oldTab.startNewRun({restart:true});
  oldTab.retryCurrentStep('BRIDGE_LOOKBACK_PATIENTIZATION');
  oldTab.flush();
  assert.equal(disk.getItem(KEY),ahead,'the old tab never writes over newer progress, not even by starting over');
  assert.deepEqual(heard,['superseded'],'and says so once');

  // A tab that never received the event still checks before it writes.
  missed.recordEvidence(evidence('stale:2'));
  assert.equal(missed.health.superseded,true);
  assert.equal(disk.getItem(KEY),ahead);

  // Reloading the old tab shows the newer shift and saves normally again.
  const reloaded=new IdentityManager(disk,()=>.3);
  assert.equal(reloaded.currentRouteStep,newTab.currentRouteStep);
  assert.ok(reloaded.runSave.evidence['new:tab']);
  reloaded.recordEvidence(evidence('after:reload'));
  assert.ok(JSON.parse(disk.getItem(KEY)).runSave.evidence['after:reload']);
  // That write is newer than the tab that had been ahead: now it stands down.
  newTab.recordEvidence(evidence('late'));
  assert.equal(newTab.health.superseded,true);
  assert.equal(JSON.parse(disk.getItem(KEY)).runSave.evidence.late,undefined);

  // A different shift on disk (restart in another tab) also outranks this one.
  const a=new IdentityManager(disk,()=>.3);
  new IdentityManager(disk,()=>.8).startNewRun({forceIdentity:'CHEN',restart:true});
  const restarted=disk.getItem(KEY);
  a.completeRouteStep(a.currentRouteStep);
  assert.equal(disk.getItem(KEY),restarted);
  assert.equal(new IdentityManager(disk).currentIdentity,'CHEN');

  // Endings are merged, never erased: this tab is ahead in the shift, the other
  // one unlocked an ending this tab has not heard about.
  const shared=shiftOnDisk('LI',1);
  const ahead2=new IdentityManager(shared,()=>.3),behind=new IdentityManager(shared,()=>.3);
  behind.metaSave.completedGoodEnds.push('CHEN');behind.save();
  ahead2.runSave.currentRouteStep+=1;ahead2.runSave.currentMilestone=ahead2.currentRouteStep;
  ahead2.recordEvidence(evidence('ahead'));
  const merged=JSON.parse(shared.getItem(KEY));
  assert.deepEqual(merged.metaSave.completedGoodEnds,['CHEN'],'an ending unlocked in another tab survives this tab saving');
  assert.ok(merged.runSave.evidence.ahead);
  assert.equal(ahead2.health.superseded,false);

  const main=source('main.js');
  assert.match(main,/window\.addEventListener\('storage',event=>\{[^}]*identityManager\.noticeExternalChange\(\)/s,'the running game listens for other tabs');
  assert.match(main,/installSaveNotice\(identityManager\)/);
});

// --------------------------------------------------------------- 4. QA links
await section('QA save slot',()=>{
  const disk=shiftOnDisk('LI',3);
  const player=new IdentityManager(disk);
  disk.setItem('IdentityLoop_Hospital_v1',JSON.stringify({runKey:String(player.runSave.runSeed),taskPower:false}));
  const before=new Map(disk.m);

  // What main.js builds for ?qa=story&identity=ZHOU.
  const qa=namespacedStorage(QA_STORAGE_PREFIX,disk);
  const fixture=new IdentityManager(qa,()=>.6);
  fixture.startNewRun({forceIdentity:'ZHOU',restart:true});
  fixture.completeRouteStep(fixture.currentRouteStep);
  fixture.recordEvidence(evidence('qa:only'));
  new HospitalSimulation({storage:qa,runKey:fixture.runSave.runSeed}).save();

  for(const [key,value] of before)assert.equal(disk.getItem(key),value,key+' is untouched by the QA fixture');
  assert.equal(JSON.parse(disk.getItem(QA_STORAGE_PREFIX+KEY)).runSave.currentIdentity,'ZHOU');
  assert.ok(disk.getItem(QA_STORAGE_PREFIX+'IdentityLoop_Hospital_v1'));
  const resumed=new IdentityManager(disk);
  assert.equal(resumed.currentIdentity,'LI');
  assert.equal(resumed.currentRouteStep,player.currentRouteStep);
  assert.equal(resumed.runSave.evidence['qa:only'],undefined);
  assert.equal(readShiftStatus(disk),'shift');
  // The fixture keeps working across its own reloads.
  assert.equal(new IdentityManager(namespacedStorage(QA_STORAGE_PREFIX,disk)).currentIdentity,'ZHOU');
  // A QA slot with nothing in it starts clean; it does not read the player's shift.
  assert.equal(new IdentityManager(namespacedStorage(QA_STORAGE_PREFIX,copy(shiftOnDisk('CHEN',2)))).currentIdentity,null);
  assert.throws(()=>fixture.startNewRun({forceIdentity:'NOBODY',restart:true}),/Unknown identity/);

  const main=source('main.js');
  assert.match(main,/const qaStorage=query\.get\('qa'\)==='story'\?namespacedStorage\(QA_STORAGE_PREFIX\):undefined;/);
  assert.match(main,/new IdentityManager\(exploring\?roundsStorage:qaStorage\)/);
  assert.match(main,/hospitalStorage = exploring\?roundsStorage:\(qaStorage\|\|localStorage\)/,'side systems follow the fixture into the QA slot');
  const forced=main.match(/if\(identityLoopMode&&forcedIdentity&&[^\n]*get\('qa'\)==='story'\)\{\n\s*try\{identityManager\.startNewRun\(\{forceIdentity:forcedIdentity,restart:true\}\);\}\n\s*catch/);
  assert.ok(forced,'identity= is honoured only for QA fixtures and a bad value cannot stop start-up');
  assert.equal(main.match(/forceIdentity:forcedIdentity/g).length,1);
  assert.ok(main.indexOf('const qaStorage=')<main.indexOf('forceIdentity:forcedIdentity'),'the QA slot exists before identity= can write');
});

// ------------------------------------------------- 5. errors nobody caught
await section('error boundary',()=>{
  const listeners={};
  const target={addEventListener:(type,fn)=>{listeners[type]=fn;},removeEventListener:(type,fn)=>{if(listeners[type]===fn)delete listeners[type];}};
  let clock=0,recovered=0;const scheduled=[],boot=[],runtime=[];
  const boundary=createErrorBoundary({target,onBootFailure:f=>boot.push(f),onRuntimeFailure:f=>runtime.push(f),
    recoverInput:()=>{recovered+=1;return true;},now:()=>clock,schedule:fn=>scheduled.push(fn),log:{error:noop,warn:noop}});
  // Starting up.
  listeners.unhandledrejection({reason:new Error('optional art missing')});
  listeners.error({message:'Script error.'});
  listeners.error({});
  assert.equal(boot.length,0,'optional loading and resource errors do not end start-up');
  listeners.error({error:new TypeError('start-up broke')});
  assert.equal(boot.length,1);
  assert.equal(boot[0].message,'start-up broke');
  assert.equal(runtime.length,0);
  // Playing.
  boundary.started();
  listeners.unhandledrejection({reason:Object.assign(new Error('lock refused'),{name:'NotAllowedError'})});
  listeners.unhandledrejection({reason:Object.assign(new Error('cancelled'),{name:'AbortError'})});
  listeners.unhandledrejection({reason:undefined});
  assert.equal(runtime.length,0,'refused pointer lock and cancelled requests are not faults');
  assert.equal(scheduled.length,0);
  listeners.unhandledrejection({reason:new Error('interaction handler broke')});
  assert.equal(runtime.length,1,'the player is told');
  assert.equal(scheduled.length,1);
  scheduled.shift()();
  assert.equal(recovered,1,'input an aborted handler left locked is handed back');
  clock+=1000;
  listeners.error({error:new Error('again')});
  assert.equal(runtime.length,1,'not told again within the quiet period');
  assert.equal(scheduled.length,1,'input is still recovered');
  clock+=31000;
  listeners.error({message:'later, without an error object'});
  assert.equal(runtime.length,2);
  assert.equal(boot.length,1,'a running shift never shows the start-up failure');
  // A step of the frame loop that throws every frame.
  clock+=31000;
  assert.equal(boundary.frameFailed(new Error('director step')),'told');
  for(let frame=0;frame<600;frame++)assert.equal(boundary.frameFailed(new Error('director step')),'repeat');
  assert.equal(runtime.length,3,'ten seconds of the same failing frame is one notice');
  assert.equal(boundary.state.frameRepeats,601);
  assert.notEqual(boundary.frameFailed(new Error('another step')),'repeat');
  boundary.dispose();
  assert.deepEqual(Object.keys(listeners),[]);

  const fragile=createErrorBoundary({target,recoverInput:()=>{throw new Error('recovery broke');},schedule:fn=>scheduled.push(fn),log:{error:noop,warn:noop}});
  fragile.started();
  fragile.handle('error',new Error('x'));
  assert.doesNotThrow(()=>scheduled.at(-1)());
  assert.deepEqual(describeFailure('plain text'),{name:'',message:'plain text',routine:false});

  const main=source('main.js'),loop=source('FrameLoop.js');
  assert.ok(main.indexOf('createErrorBoundary({')<main.indexOf('window.openingScreen.moduleReady()'),'the boundary is listening before anything can fail');
  assert.match(main,/onBootFailure:\(\)=>window\.openingScreen\.failed\(/);
  assert.match(main,/runtime\.errorBoundary=errorBoundary;\s*\n\s*const animate=createFrameLoop\(/);
  assert.match(main,/errorBoundary\.started\(\);\s*\nanimate\(\);/);
  assert.match(main,/recoverStrandedInput=\(\)=>\{/);
  const animate=loop.slice(loop.indexOf('function animate()'),loop.indexOf('function frame()'));
  assert.match(animate,/requestAnimationFrame\(animate\);[\s\S]*try\{frame\(\);\}\s*catch\(error\)\{[\s\S]*errorBoundary\?\.frameFailed\(error\)[\s\S]*qualitySettings\.render\(/,
    'a throwing step is reported, the next frame is still scheduled and the picture is still drawn');
});

// ------------------------------------------- 6. a floor that fails to build
await section('floor load rollback',async()=>{
  const scene=new THREE.Scene();
  const controller={position:new THREE.Vector3(),yaw:0,pitch:0,colliders:[],walkables:[],interactables:[],
    teleport(x,y,z,yaw){this.position.set(x,y,z);if(Number.isFinite(yaw))this.yaw=yaw;},updateCameraRotation:noop,highlightSurface:noop};
  const router=new WorldRouter(scene,new THREE.PerspectiveCamera(),controller);
  const failures=[];
  router.onZoneLoadFailed=(error,info)=>failures.push(info);
  const floor=router.loadZone('first_campus_3f');
  assert.equal(router.activeZoneId,'first_campus_3f');
  controller.teleport(1.5,1.7,-2,.7);controller.pitch=.2;
  const solid=controller.colliders.length;
  assert.ok(solid>0);

  let cleaned=0;
  class BrokenFloor{
    constructor(scene){this.scene=scene;this.zoneGroup=new THREE.Group();this.zoneGroup.name='BrokenFloor';this.colliders=[new THREE.Box3()];this.walkables=[];this.interactables=[];}
    build(){this.scene.add(this.zoneGroup);throw new Error('floor data missing');}
    cleanup(){cleaned+=1;this.scene.remove(this.zoneGroup);}
  }
  router.zones.qa_broken_floor=BrokenFloor;
  try{
    let error=null;
    try{router.loadZone('qa_broken_floor');}catch(caught){error=caught;}
    assert.ok(error,'the caller still hears about the failure');
    assert.equal(error.message,'floor data missing');
    assert.equal(error.zoneRolledBack,true);
    assert.equal(error.zoneId,'qa_broken_floor');
    assert.equal(cleaned,1,'what the broken floor had put in the scene is removed');
    assert.equal(scene.getObjectByName('BrokenFloor'),undefined);
    assert.equal(router.activeZoneId,'first_campus_3f','the player is back on the floor they came from');
    assert.ok(router.activeZoneInstance&&router.activeZoneInstance!==floor,'rebuilt, not a torn-down leftover');
    assert.equal(controller.colliders,router.activeZoneInstance.colliders);
    assert.equal(controller.colliders.length,solid,'walls are solid again');
    assert.ok(controller.walkables.length>0);
    assert.deepEqual(controller.position.toArray().map(n=>+n.toFixed(3)),[1.5,1.7,-2],'standing where they stood');
    assert.deepEqual([controller.yaw,controller.pitch],[.7,.2]);
    assert.deepEqual(failures,[{zoneId:'qa_broken_floor',previousZoneId:'first_campus_3f',restored:true}]);
    assert.equal(router.zoneLoadGuarded,false);
    // The router is not left in a guarded or half state: a later failure rolls back again.
    assert.throws(()=>router.loadZone('qa_broken_floor'),/floor data missing/);
    assert.equal(router.activeZoneId,'first_campus_3f');
    assert.equal(failures.length,2);
    assert.throws(()=>router.loadZone('never_prepared'),/not prepared/);
    assert.equal(failures.length,2,'an unprepared floor never tears anything down');
  }finally{
    delete router.zones.qa_broken_floor;
  }

  // Nothing to go back to: no invisible walls from a floor that is gone, and the game says so.
  const seen=[];let partial=0;
  const bare={activeZoneId:null,zones:{only:1},controller:{colliders:[1],walkables:[1],interactables:[1]},activeZoneInstance:null,
    loadZone(){this.activeZoneInstance={cleanup(){partial+=1;}};this.activeZoneId='only';throw new Error('first floor failed');},
    onZoneLoadFailed:(error,info)=>seen.push(info)};
  let error=null;
  try{WorldRouter.prototype.loadZoneWithRollback.call(bare,'only','spawn');}catch(caught){error=caught;}
  assert.equal(error?.zoneRolledBack,false);
  assert.equal(partial,1);
  assert.deepEqual([bare.activeZoneId,bare.activeZoneInstance,bare.zoneLoadGuarded],[null,null,false]);
  assert.deepEqual([bare.controller.colliders,bare.controller.walkables,bare.controller.interactables],[[],[],[]]);
  assert.deepEqual(seen,[{zoneId:'only',previousZoneId:null,restored:false}]);
  // A notice that throws cannot hide the original failure.
  bare.onZoneLoadFailed=()=>{throw new Error('notice broke');};
  assert.throws(()=>WorldRouter.prototype.loadZoneWithRollback.call(bare,'only'),/first floor failed/);

  // The chapter that asked for the floor waits for the player to reach it instead of stranding the shift.
  const disk=shiftOnDisk('LI',2);
  const manager=new IdentityManager(disk,()=>.3);
  const target=getIdentityRouteScene(manager.currentRouteStep,'LI',manager.runSave.runSeed)[0].zoneId||ROUTE_STEPS[manager.currentRouteStep].zoneId;
  const fallen={activeZoneId:'somewhere_else',scene:{add:noop,remove:noop},activeZoneInstance:soft({interactables:[]}),rolledBack:true,
    loadZone(){throw Object.assign(new Error('floor failed'),{zoneRolledBack:this.rolledBack});}};
  const director=new IdentityRouteDirector({manager,gameState:new GameState(),controller:soft({enabled:true,interactables:[],position:new THREE.Vector3()}),
    worldRouter:fallen,uiManager:soft({dialogueSequence:null}),panel:soft({root:null}),prepareZone:async()=>{}});
  director.renderObjective=noop;director.removeInteractionTarget=noop;director.maybeShowMainlinePulse=noop;
  await director.loadCurrentStep({forceLoad:true});
  assert.equal(director.awaitingZone,target,'the chapter waits for arrival');
  assert.equal(manager.currentRouteStep,director.step);
  fallen.rolledBack=false;
  await assert.rejects(director.loadCurrentStep({forceLoad:true}),/floor failed/,'a floor that could not be put back is not swallowed');

  const main=source('main.js');
  assert.match(main,/worldRouter\.onZoneLoadFailed=\(error,\{restored\}\)=>\{\s*showSystemNotice\('floor'/);
});

// ----------------------------------------------------- 7. the 04:09 deadline
await section('archive deadline',async()=>{
  const c=new PlayCountdown(10000);
  assert.equal(c.tick(5000,true),10000,'the first frame spends nothing');
  assert.equal(c.tick(5100,true),9900);
  assert.equal(c.tick(5200,false),9900);
  assert.equal(c.tick(905200,false),9900,'paused time is not owed afterwards');
  assert.equal(c.tick(905300,true),9800);
  assert.equal(c.tick(1505300,true),9550,'a stalled or sleeping tab spends one long frame at most');
  assert.equal(new PlayCountdown(10000,4000).remaining,6000);
  assert.equal(new PlayCountdown(10000,99999).expired,true);
  assert.equal(new PlayCountdown(10000,'x').remaining,10000);

  const LIMIT=12*60*1000;
  const realClock=Object.getOwnPropertyDescriptor(globalThis,'performance');
  let now=1000;
  Object.defineProperty(globalThis,'performance',{value:{now:()=>now,mark:noop,measure:noop},configurable:true,writable:true});
  try{
    const disk=shiftOnDisk('ZHANG');
    {
      const manager=new IdentityManager(disk);
      const at=manager.route.indexOf('ZHANG_3F_ARCHIVE');
      Object.assign(manager.runSave,{currentRouteStep:at,completedStoryModules:manager.route.slice(0,at),currentMilestone:'ZHANG_3F_ARCHIVE'});
      manager.recordEvidence(evidence('route:B2:1','B2 讀到的名冊'));
    }
    const sit=()=>{
      const manager=new IdentityManager(disk);
      const ui={dialogueSequence:null,dialogues:[],subtitles:[],showDialogue(lines,done){this.dialogues.push({lines,done});},showSubtitle(...args){this.subtitles.push(args);}};
      const controller={enabled:true,interactables:[],position:new THREE.Vector3(0,1.7,0)};
      const endings=[];
      const director=new IdentityRouteDirector({manager,gameState:new GameState(),controller,worldRouter:{activeZoneId:'first_campus_3f',scene:new THREE.Scene(),activeZoneInstance:soft({interactables:[]})},
        uiManager:soft(ui),panel:soft({root:null}),prepareZone:async()=>{},onEnding:result=>endings.push(result)});
      director.step='ZHANG_3F_ARCHIVE';
      const play=(ms,frame=100)=>{for(let spent=0;spent<ms;spent+=frame){now+=frame;director.updateZhangArchivePressure();}};
      return {manager,ui,controller,director,endings,play,left:()=>director.archivePressureClock.remaining};
    };
    let s=sit();
    s.director.startZhangArchivePressure();
    assert.equal(s.left(),LIMIT);
    assert.match(s.ui.subtitles[0][1],/剩餘 12 分鐘/);
    assert.ok(page.body.classList.contains('zhang-archive-pressure-active'));
    s.play(10000);
    assert.equal(s.left(),LIMIT-10000);
    assert.match(page.getElementById('zhang-archive-pressure').textContent,/剩餘 11:50/);

    // Five minutes each of: a conversation, a cutscene, a hidden tab, an open card, an open settings sheet.
    const frozen=s.left();
    s.ui.dialogueSequence={};s.play(300000);s.ui.dialogueSequence=null;
    s.controller.enabled=false;s.play(300000);s.controller.enabled=true;
    s.director.busy=true;s.play(300000);s.director.busy=false;
    page.hidden=true;s.play(300000);page.hidden=false;
    page.openDialog={};s.play(300000);page.openDialog=null;
    s.controller.mouseLookBlocked=()=>true;s.play(300000);delete s.controller.mouseLookBlocked;
    assert.equal(s.left(),frozen,'the deadline only runs while the player can act');
    // The tab sleeps for an hour, then one frame runs.
    now+=3600000;s.director.updateZhangArchivePressure();
    assert.ok(frozen-s.left()<=250);
    assert.equal(s.endings.length,0);

    // Play on to about seven minutes left, then close the tab without warning.
    s.play(s.left()-(7*60*1000-20000));
    const atClose=s.left();
    const saved=JSON.parse(disk.getItem(KEY)).runSave.archivePressureElapsed;
    assert.ok(LIMIT-saved-atClose>=0&&LIMIT-saved-atClose<=5000,'time spent is kept with the shift, at most five seconds behind');

    // Reload: the deadline continues, and the broadcast says what is really left.
    now+=86400000;
    s=sit();
    s.director.startZhangArchivePressure();
    assert.equal(s.left(),LIMIT-saved,'a reload neither refunds nor skips time');
    assert.match(s.ui.subtitles[0][1],/剩餘 7 分鐘/);
    assert.doesNotMatch(s.ui.subtitles[0][1],/12 分鐘/);

    // Closing the tab between two five-second saves loses nothing either:
    // main.js asks for a save when the page is hidden or closed.
    s.play(3000);
    const hidden=s.left();
    assert.equal(s.director.saveArchivePressure(),true);
    assert.equal(JSON.parse(disk.getItem(KEY)).runSave.archivePressureElapsed,LIMIT-hidden);
    assert.equal(s.director.saveArchivePressure(),false,'nothing new to write');
    s=sit();
    s.director.startZhangArchivePressure();
    assert.equal(s.left(),hidden);
    assert.match(source('main.js'),/addEventListener\('pagehide',\(\)=>\{identityRouteDirector\.saveArchivePressure\(\);identityManager\.flush\(\);\}\)/);
    assert.match(source('main.js'),/addEventListener\('visibilitychange',\(\)=>\{if\(document\.hidden\)identityRouteDirector\.saveArchivePressure\(\);/);

    // Leaving the chapter keeps the count as well.
    s.play(30000);
    const beforeStop=s.left();
    s.director.stopZhangArchivePressure();
    assert.equal(s.manager.runSave.archivePressureElapsed,LIMIT-beforeStop);
    assert.equal(page.getElementById('zhang-archive-pressure'),null);
    assert.ok(!page.body.classList.contains('zhang-archive-pressure-active'));
    s.director.startZhangArchivePressure();
    assert.equal(s.left(),beforeStop);

    // Out of time: one purge, one ending.
    s.play(beforeStop+1000,250);
    assert.equal(s.ui.dialogues.length,1);
    assert.match(s.ui.dialogues[0].lines[0].text,/04:09/);
    s.play(5000);
    assert.equal(s.ui.dialogues.length,1,'the purge plays once');
    s.ui.dialogues[0].done();
    assert.deepEqual(s.endings,[{type:'BAD_END',reason:'ARCHIVE_PURGE_PATIENTIZATION'}]);

    // What main.js does with that ending: back to the start of this chapter, with a full clock.
    const kept=Object.keys(s.manager.runSave.evidence);
    assert.equal(s.manager.retryCurrentStep('ARCHIVE_PURGE_PATIENTIZATION'),true);
    s=sit();
    assert.equal(s.manager.currentRouteStep,'ZHANG_3F_ARCHIVE');
    assert.deepEqual(Object.keys(s.manager.runSave.evidence),kept,'evidence found before the failure is still there');
    assert.deepEqual(s.manager.takeSetback(),{step:'ZHANG_3F_ARCHIVE',reason:'ARCHIVE_PURGE_PATIENTIZATION'});
    assert.equal(s.manager.takeSetback(),null,'the player is told once');
    assert.equal(new IdentityManager(disk).takeSetback(),null);
    s.director.startZhangArchivePressure();
    assert.equal(s.left(),LIMIT,'the retried chapter gets its twelve minutes back');
    s.director.stopZhangArchivePressure();
  }finally{
    Object.defineProperty(globalThis,'performance',realClock);
    page.hidden=false;page.openDialog=null;
  }
});

// -------------------------------------------- 8. a failed choice mid-route
await section('failed chapter retries in place',()=>{
  for(const identity of ['ZHANG','LI','ZHOU','CHEN']){
    const disk=shiftOnDisk(identity,5);
    const manager=new IdentityManager(disk,()=>.3);
    manager.recordEvidence(evidence('witness:guard','警衛的說法'));
    manager.saveStepState({flags:{M4_CHEST_RESOLVED:true},tasks:['KEY_PICKUP'],duty:3});
    const before=manager.snapshot().runSave;
    assert.equal(manager.retryCurrentStep('M4_409A_ORDER_PATIENTIZATION'),true);
    const again=new IdentityManager(disk,()=>.9);
    assert.equal(again.currentIdentity,identity,'the same doctor');
    assert.equal(again.runSave.currentRouteStep,before.currentRouteStep,'the same chapter, not chapter one');
    assert.equal(again.runSave.runSeed,before.runSeed);
    assert.deepEqual(again.runSave.completedStoryModules,before.completedStoryModules);
    assert.deepEqual(again.runSave.evidence,before.evidence);
    assert.ok(again.stepState?.flags.M4_CHEST_RESOLVED,'doors and items held at the start of the chapter come back');
    assert.equal(again.runSave.stepRetries,1);
  }
  const fresh=IdentityManager.createForTest('LI');
  fresh.runSave.runEnded=true;
  assert.equal(fresh.retryCurrentStep('X'),false,'a finished shift has no chapter to retry');
  const main=source('main.js');
  assert.match(main,/if\(!identityManager\.retryCurrentStep\(result\.reason\)\)identityManager\.startNewRun\(\{forceIdentity:identity,restart:true\}\);\s*\n\s*location\.reload\(\);/,
    'a mid-route bad ending retries the chapter; a new shift is only the fallback');
  assert.match(main,/if\(identityManager\.takeSetback\(\)\)showSystemNotice\('setback'/);
});

// -------------------------- 9. B2: the confirmation card closed with Esc
await section('B2 review closed with Esc',async()=>{
  assert.equal(archiveReviewFiled({evidence:{}},'leave'),false);
  assert.equal(archiveReviewFiled({evidence:{}},'filed'),true);
  assert.equal(archiveReviewFiled(null,null),false);
  const sit=disk=>{
    const manager=new IdentityManager(disk,()=>.3);
    const gameState=new GameState();
    const director=new IdentityRouteDirector({manager,gameState,controller:soft({enabled:true,interactables:[],position:new THREE.Vector3()}),
      worldRouter:{activeZoneId:'b2_archive',scene:{add:noop,remove:noop},loadZone(zone){this.activeZoneId=zone;},activeZoneInstance:soft({interactables:[]})},
      uiManager:soft({dialogueSequence:null,journalModal:null}),panel:soft({root:null}),prepareZone:async()=>{}});
    director.placeBeat=async function(){this.awaitingZone=null;};
    director.renderObjective=noop;director.removeInteractionTarget=noop;director.maybeShowMainlinePulse=noop;
    return {manager,gameState,director};
  };
  for(const identity of ['ZHANG','LI','ZHOU','CHEN']){
    const disk=shiftOnDisk(identity);
    {
      const manager=new IdentityManager(disk);
      const at=manager.route.indexOf('B2');
      Object.assign(manager.runSave,{currentRouteStep:at,completedStoryModules:manager.route.slice(0,at),currentMilestone:'B2',b2Entered:true});
      manager.recordEvidence(evidence('route:B2:0'));manager.recordEvidence(evidence('route:B2:1'));
    }
    const live=sit(disk);
    live.director.step='B2';
    live.director.beats=getIdentityRouteScene('B2',identity,live.manager.runSave.runSeed);
    live.director.beatIndex=2;
    assert.equal(live.director.bindingFor().completeFlag,'B2_REVIEW_FILED');
    live.director.update();await tick();
    assert.equal(live.manager.currentRouteStep,'B2','nothing moves before the review');

    // The player files the review; the card writes the verdict, then shows its
    // one-button confirmation. Esc closes that card and the dialog reports 'leave'.
    fileReview(live.manager,true);
    if(archiveReviewFiled(live.manager.runSave,'leave'))live.gameState.setFlag('B2_REVIEW_FILED',true);
    live.director.update();await tick();
    assert.equal(live.manager.currentRouteStep,'M9',identity+': the mainline moves on to the last handoff');
    assert.equal(live.director.step,'M9');
    live.director.stopZhangArchivePressure();

    // Same moment, but the tab was closed right after the verdict was written.
    const closed=copy(disk);
    const back=JSON.parse(closed.getItem(KEY));
    Object.assign(back.runSave,{currentRouteStep:live.manager.route.indexOf('B2'),currentMilestone:'B2',completedStoryModules:live.manager.route.slice(0,live.manager.route.indexOf('B2'))});
    closed.setItem(KEY,JSON.stringify(back));
    const reloaded=sit(closed);
    assert.equal(reloaded.manager.currentRouteStep,'B2');
    await reloaded.director.loadCurrentStep({forceLoad:true});
    assert.equal(reloaded.gameState.getFlag('B2_REVIEW_FILED'),true,identity+': arriving in B2 with a verdict on file marks the review filed');
    reloaded.director.stopZhangArchivePressure();
  }
  const router=source('InteractionRouter.js');
  const branch=router.slice(router.indexOf("interactable.id==='B2_FINAL_TERMINAL'"),router.indexOf("['B2_CARBON_COPY','B2_NAME_STAMP']"));
  assert.match(branch,/const result=await reviewArchive\(identityManager,soundManager\);[\s\S]*if\(archiveReviewFiled\(identityManager\.runSave,result\)\)gameState\.setFlag\('B2_REVIEW_FILED',true\);/);
  assert.match(branch,/if\(verdict\)\{[\s\S]*gameState\.setFlag\('B2_REVIEW_FILED',true\);/,'using the terminal again with a verdict on file also closes the chapter');
  assert.doesNotMatch(branch,/if\(result==='filed'\)gameState/);
});

console.log(`PASS save resilience: ${passed.join(', ')}.`);
