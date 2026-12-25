import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import * as THREE from 'three';
import {openAt,reopen,askedIn,checkQuestion} from './scripts/story/play.mjs';
import {IdentityManager,IDENTITY_STORAGE_KEY} from './src/core/IdentityManager.js';
import {IDENTITY_ROUTES} from './src/story/IdentityRoutes.js';
import {soundManager} from './src/audio/SoundManager.js';
import {GeometryFactory} from './src/world/shared/GeometryFactory.js';
import {B2Archive} from './src/world/zones/B2Archive.js';
import {B1DispatchHub} from './src/world/zones/B1DispatchHub.js';
import {FPSController} from './src/player/FPSController.js';
import {gameState} from './src/core/GameState.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {preloadAssetNames} from './src/art/AssetRegistry.js';
const noop=()=>{},texts=[];
const ctx=new Proxy({fillText:t=>texts.push(String(t)),measureText:s=>({width:String(s).length*18})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={addEventListener:noop,exitPointerLock:noop,querySelector:()=>null,createElement:()=>({style:{},dataset:{},getContext:()=>ctx})};
soundManager.ensureRunning=async()=>false;
const load=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){const b=readFileSync(new URL('./public'+url,import.meta.url));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
try{await preloadAssetNames(['workDesk','officeChair','storageCabinet','hospitalBed','bench','printer','plant']);}finally{GLTFLoader.prototype.loadAsync=load;}
const checks=[];
async function test(name,fn){try{const detail=await fn();checks.push({name,status:'PASS',detail});console.log('PASS',name);}catch(e){checks.push({name,status:'FAIL',error:e.message});console.log('FAIL',name,e.message);}}
const store=value=>({value,getItem(){return this.value;},setItem(_,value){this.value=value;}});
await test('Zhou leaves 4F for the guard, the photo, the phone and the ER, without adding steps',async()=>{
 const r=IDENTITY_ROUTES.ZHOU;assert.equal(r.length,16);assert.deepEqual(r.slice(3,8),['M1','M2','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK','M3']);
 // Whatever he answers at the door, the way goes down to the key cabinet, and downstairs they know which it was.
 for(const [side,said,cabinet] of [[0,/四樓說你馬上下來/,/鎖上了/],[1,/四樓的對講機我開著。你下來的時候/,/還開著/]]){
  const {run}=await askedIn('ZHOU','M2','ZHOU_M2_DOOR'),{screen,director}=run,taken=screen.card;
  assert.equal([taken.primaryText,taken.secondaryText].length,2);
  await screen.answer(side);await screen.finish();
  assert.equal(director.step,'ZHOU_1F_PHOTO');assert.equal(director.awaitingZone,'first_campus_1f');assert.match(screen.objective,/一樓警衛台/);
  await director.qaArriveAtAwaitingZone();
  assert.equal(director.bindingFor().id,'OLD_GUARD_POST');const from=screen.shown.length;
  await screen.begin();await screen.finish();
  assert.equal(director.bindingFor().id,'IDENTITY_GUARD_REFLECTION_PHOTO');await screen.begin();await screen.finish();
  const words=screen.shown.slice(from).map(line=>line.text).join('\n');
  assert.match(words,said);assert.match(words,cabinet);assert.match(words,/照片/);
  assert.equal(director.step,'ZHOU_SECURITY_TALK');assert.equal(director.awaitingZone,null,'the phone rings at the same desk');
  assert.equal(director.bindingFor().id,'OLD_GUARD_POST');await screen.begin();
  while(!screen.card)await screen.read();
  assert.match(screen.card.title,/批示人/);await screen.answer(side);
  const after=screen.shown.length;await screen.finish();
  assert.match(screen.shown.slice(after).map(line=>line.text).join('\n'),/要找拍照的醫師/,'the call that sends him to the ER');
  assert.equal(director.step,'M3');assert.equal(director.awaitingZone,'first_campus_2f');
 }
});
await test('Zhou bedside handoff: the open sheet is only in his hands after both stops, and 316 is asked inside the ER',async()=>{
 const run=await openAt('ZHOU','M3'),{director:d,screen,gameState:state,router}=run;
 assert.deepEqual(d.beats.map(beat=>beat.bind.ids[0]),['2F_JANE_DOE_ASSESSMENT','ER_NURSE_COMPUTERS']);
 await screen.begin();await screen.finish();
 assert.equal(d.beatIndex,1);assert.notEqual(state.getFlag('ER0033_SLIP_COLLECTED'),true,'nothing is handed over at the bedside');assert.equal(router.activeZoneId,'first_campus_2f');
 await screen.begin();assert.match(screen.text,/你的單還開著/);await screen.finish();
 assert.equal(state.getFlag('ER0033_SLIP_COLLECTED'),true);
 assert.equal(d.step,'ZHOU_1F_WARNING_CALL');assert.equal(d.awaitingZone,null,'the next call is answered on the same floor');
 assert.equal(d.bindingFor().id,'ER_DESK_PHONE');assert(d.bindingFor().also.includes('ER_NURSE_COMPUTERS'),'the nurse beside it still answers');assert.equal(state.getFlag('PHONE_RING_ACTIVE'),true,'and it rings');
 await screen.begin();await screen.finish();
 assert.equal(state.getFlag('ZHOU_WARNING_SENT'),true);assert.equal(d.step,'ZHOU_2F_WARNING_READBACK');assert.equal(d.awaitingZone,null);
 assert.equal(router.activeZoneId,'first_campus_2f');assert.equal(d.bindingFor().id,'ER_DOCTOR_CHARTING');
});
await test('The readback is answered where it is read, either way, and is confirmed only then',async()=>{
 for(const side of [0,1]){
  const {run}=await askedIn('ZHOU','ZHOU_2F_WARNING_READBACK','ZHOU_READBACK'),{director:d,screen,gameState:state,router}=run;
  assert.match(run.screen.shown.map(line=>line.text).join('\n'),/409 封閉房，無病人/,'he has heard what will be sent');
  assert.notEqual(state.getFlag('ZHOU_WARNING_READBACK_CONFIRMED'),true);assert.equal(screen.card.required,true,'no way past it');
  await screen.answer(side);assert.equal(router.activeZoneId,'first_campus_2f');assert.equal(d.awaitingZone,null);
  await screen.finish();
  assert.equal(state.getFlag('ZHOU_WARNING_READBACK_CONFIRMED'),true);assert.equal(d.step,'ZHOU_2117_RETURN');
 }
 await checkQuestion('ZHOU','ZHOU_2F_WARNING_READBACK','ZHOU_READBACK');
});
await test('Zhou receipt survives a reload only when the chapter was finished in this shift',async()=>{
 const half=await openAt('ZHOU','M3',{beat:1});
 let back=await reopen(half);
 assert.equal(back.director.step,'M3');assert.equal(back.director.beatIndex,0,'half a chapter starts over');
 assert.equal(back.gameState.getFlag('ER0033_SLIP_COLLECTED')===true,false);assert.equal(back.gameState.getFlag('M3_316_DECODED')===true,false);
 await half.screen.begin();await half.screen.finish();
 back=await reopen(half);
 assert.equal(back.director.step,'ZHOU_1F_WARNING_CALL');assert.equal(back.gameState.getFlag('ER0033_SLIP_COLLECTED'),true);
 // A note of the first draft proves nothing about a chapter that has not been played.
 const old=await openAt('ZHOU','M3');old.manager.recordEvidence({id:'route:M3:1',category:'route',milestone:'M3',visibleText:'已取得原始掛號聯'});
 back=await reopen(old);assert.equal(back.director.step,'M3');assert.equal(back.director.beatIndex,0);assert.equal(back.gameState.getFlag('ER0033_SLIP_COLLECTED')===true,false);
});
await test('All 16 old Zhou checkpoints retain identity, evidence and current chapter by name',()=>{
 const old=['ZHOU_OPEN_8F','M4','M5','M1','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK','M3','M2','ZHOU_1F_WARNING_CALL','ZHOU_2F_WARNING_READBACK','ZHOU_2117_RETURN','M6','M7','B2','M8','M9'];
 for(const [i,step] of old.entries()){
  const original={currentIdentity:'ZHOU',zhouRouteRevision:1,runSeed:941,currentRouteStep:i,completedStoryModules:old.slice(0,i),evidence:{original:{id:'original',visibleText:'保留'}}};
  const storage=store(JSON.stringify({version:2,metaSave:{completedGoodEnds:['LI']},runSave:original})),m=new IdentityManager(storage);
  assert.equal(m.currentRouteStep,step);assert.equal(m.runSave.zhouRouteRevision,2);assert.equal(m.runSave.runSeed,941);assert.deepEqual(m.runSave.evidence,original.evidence);assert.deepEqual(m.runSave.completedStoryModules,original.completedStoryModules);
  assert.equal(new IdentityManager(storage).currentRouteStep,step);
  if(step==='M2'){m.completeRouteStep('M2');assert.equal(m.currentRouteStep,'ZHOU_1F_WARNING_CALL','old already-played guard/ER must not replay');}
 }
});
await test('B2 sign and E prompt share neutral exit wording; no destination hard-coded on door',()=>{
 const before=texts.length,z=new B2Archive(new THREE.Scene(),new GeometryFactory()).build();
 const text=texts.slice(before).join('\n');assert.match(text,/經由逃生門離開/);assert.doesNotMatch(text,/返回 3F/);
 assert.equal(z.interactables.find(o=>o.userData.id==='B2_ONE_WAY_EXIT').userData.label,'經由逃生門離開');z.cleanup();
});
await test('B1 has a detailed rescue vehicle, supported evidence, real locker and unobstructed walking path',()=>{
 gameState.setFlag('CHEN_DISPATCH_LOCKER_OPENED',false);gameState.setFlag('CHEN_DISPATCH_LOG_VERIFIED',false);
 const scene=new THREE.Scene(),z=new B1DispatchHub(scene,new GeometryFactory()).build();z.zoneGroup.updateMatrixWorld(true);
 for(const name of ['B1_Ambulance_Windshield','B1_Ambulance_Grille','B1_Ambulance_DrapedCover','B1_DispatchWorkstation','B1_DispatchBoard_Frame','B1_LockerShelf','B1_ServiceLift_Frame','B1_CeilingPipes','B1_ParkingMarkings'])assert.ok(z.zoneGroup.getObjectByName(name),name);
 const plaque=z.zoneGroup.getObjectByName('B1_WorkstationWallPlaque');assert.ok(plaque);assert.ok(Math.abs(plaque.position.x+8.85)<.04,'workstation sign must stay flush with the west wall');
 assert.equal(z.driverLog.visible,false);assert.equal(z.driverLog.userData.interactable,false);
 gameState.setFlag('CHEN_DISPATCH_LOCKER_OPENED',true);z.syncStoryState();z.zoneGroup.updateMatrixWorld(true);
 const shelf=new THREE.Box3().setFromObject(z.zoneGroup.getObjectByName('B1_LockerShelf')),log=new THREE.Box3().setFromObject(z.driverLog);
 assert.ok(Math.abs(shelf.max.y-log.min.y)<.005,'ledger must sit on real shelf');assert.ok(log.min.x>=shelf.min.x&&log.max.x<=shelf.max.x&&log.min.z>=shelf.min.z&&log.max.z<=shelf.max.z);
 assert.equal(z.driverLog.userData.interactable,true);assert.ok(Math.abs(z.lockerDoor.rotation.y)>1);
 const c=new FPSController(new THREE.PerspectiveCamera(68,1,.1,220),{addEventListener:noop},z.colliders,z.interactables,z.walkables);
 c.teleport(0,1.7,1.2);
 for(const [x,zz] of [[-4,1],[-5,-3.5],[-3,-3.5],[-3,-12.5],[0,-12.5],[0,-6],[6.8,-6],[7.4,-4.2]]){
  c.moveWithCollision(x-c.position.x,zz-c.position.z);assert.ok(Math.hypot(c.position.x-x,c.position.z-zz)<.05,'blocked route '+[x,zz]);
 }
 assert.ok(c.checkCollision(3.8,-10.8),'vehicle needs collision');assert.ok(c.checkCollision(-4.8,-13.9),'locker needs collision');
 const pose={position:c.position.toArray(),meshes:0};z.zoneGroup.traverse(o=>{if(o.isMesh)pose.meshes++;});
 gameState.setFlag('CHEN_DISPATCH_LOG_VERIFIED',true);z.syncStoryState();assert.equal(z.serviceLiftHit.userData.interactable,true);
 z.cleanup();assert.equal(scene.children.length,0);return pose;
});
const out=process.argv[2]||'qa-results/zhou-b1';mkdirSync(out,{recursive:true});writeFileSync(out+'/functional.json',JSON.stringify({checks,verdict:checks.every(x=>x.status==='PASS')?'PASS':'FAIL'},null,2));
if(checks.some(c=>c.status==='FAIL'))process.exitCode=1;
process.exit(process.exitCode||0);
