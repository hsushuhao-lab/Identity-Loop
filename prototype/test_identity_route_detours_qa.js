import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import * as THREE from 'three';
import {openAt,reopen,wordsOf} from './scripts/story/play.mjs';
import {IdentityManager,IDENTITY_STORAGE_KEY} from './src/core/IdentityManager.js';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
import {IDENTITY_ROUTES} from './src/story/IdentityRoutes.js';
import {WorldRouter} from './src/world/WorldRouter.js';
import {FPSController} from './src/player/FPSController.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {preloadAssetNames} from './src/art/AssetRegistry.js';
import {gameState} from './src/core/GameState.js';
const noop=()=>{},ctx=new Proxy({measureText:s=>({width:s.length*18})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,addEventListener:noop,exitPointerLock:noop,createElement:()=>({width:0,height:0,dataset:{},getContext:()=>ctx})};
const originalLoad=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){const b=readFileSync(new URL('./public'+url,import.meta.url));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
try{await preloadAssetNames(['workDesk','officeChair','storageCabinet','hospitalBed','bench','printer','plant']);}finally{GLTFLoader.prototype.loadAsync=originalLoad;}
const camera=new THREE.PerspectiveCamera(68,1,.1,220),controller=new FPSController(camera,{addEventListener:noop},[],[],[]),router=new WorldRouter(new THREE.Scene(),camera,controller),results=[];
async function test(name,fn){try{const detail=await fn();results.push({name,status:'PASS',detail});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',error:e.message});console.error('FAIL',name,e.message);}}
const world={router,controller,gameState};
/** A chapter opened on the real floor, the pages read by hand. */
async function open(id,step,options={}){gameState.resetForLoop();return openAt(id,step,{world,...options});}
const wayOf=(id,step)=>getIdentityRouteScene(step,id).map(({key,goal,bind,zoneId})=>({key,goal,bind,zoneId}));
await test('What changes from round to round is what is said, never where to go or how many stops there are',async()=>{
 let checked=0;
 for(const id of Object.keys(IDENTITY_ROUTES))for(const step of IDENTITY_ROUTES[id]){
  const base=wayOf(id,step);
  assert(base.every(beat=>beat.goal&&beat.zoneId),`${id}/${step}: every stop has a task and a floor`);
  assert.equal(new Set(base.map(beat=>beat.key)).size,base.length,`${id}/${step}: two stops share one mark`);
  for(let ends=0;ends<4;ends++)for(const rng of [()=>0,()=>.99]){
   const run=await openAt(id,step,{ends,rng});
   const now=run.director.beats.map(({key,goal,bind,zoneId})=>({key,goal,bind,zoneId})),where=`${id}/${step} round ${ends+1}`;
   assert.deepEqual(now.map(({key,goal,zoneId})=>({key,goal,zoneId})),base.map(({key,goal,zoneId})=>({key,goal,zoneId})),where);
   // Somebody may have done part of a stop already, or left before the player comes. Nobody adds to it.
   for(const [i,{bind}] of now.entries()){
    const usual=base[i].bind;
    if(!usual.ids){assert.deepEqual(bind,usual,where);continue;}
    assert(bind.auto||bind.ids?.length&&bind.ids.every(thing=>usual.ids.includes(thing)),`${where}: ${now[i].key} asks for ${bind.ids}`);
    if(ends<2)assert.deepEqual(bind,usual,`${where}: the first two shifts leave nothing out`);
   }
   checked++;
  }
  assert.doesNotMatch(wordsOf(id,step),/確認設備與通道後繼續|我將設備歸零/,`${id}/${step}: no chore nobody asked for`);
 }
 return {shifts:checked};
});
await test('Li: after the 21:17 board the extension rings on the same floor, and after a reload as well',async()=>{
 const run=await open('LI','LI_2117_PATROL'),{director,screen}=run;
 const board=director.findExistingTarget(director.bindingFor());assert(board?.isObject3D,'the board hangs on the wall');
 for(let beat=0;beat<2;beat++){await screen.begin();await screen.finish(()=>1);}
 assert.equal(director.step,'LI_RETURN_DUTY_0033');assert.equal(director.awaitingZone,null);assert.equal(router.activeZoneId,'first_campus_3f');
 assert.match(screen.objective,/分機/);clearTimeout(director.autoTimer);
 assert.equal(gameState.getFlag('LI_2117_ENV_DRIFT'),true);
 const back=await reopen(run,{world});
 assert.equal(back.manager.currentRouteStep,'LI_RETURN_DUTY_0033');assert.equal(back.director.awaitingZone,null);assert.equal(back.manager.runSave.runSeed,run.manager.runSave.runSeed);
 assert.equal(back.screen.objective,screen.objective);clearTimeout(back.director.autoTimer);
 return {next:director.step,objective:screen.objective};
});
await test('Zhou: the camera and the bridge send him to a real wall of photographs, then to the screens, then over the bridge',async()=>{
 assert.match(wordsOf('ZHOU','M4'),/拍|相機|快門/,'the fifth floor gives him the reason');
 const run=await open('ZHOU','M5'),{director}=run,z=router.activeZoneInstance;
 assert.equal(router.activeZoneId,'second_campus_2f');
 assert.deepEqual(director.beats.map(beat=>beat.bind.ids?.[0]||(beat.bind.bridge?'bridge':'here')),['MEMORY_M5_GUARD_REST_LOG','SECOND_2F_CCTV_DESK','bridge']);
 const photo=director.findExistingTarget(director.bindingFor());assert(photo?.isObject3D,'must use the existing wall photo');assert(z.interactables.includes(photo));
 const at=photo.getWorldPosition(new THREE.Vector3()),away=room=>Math.hypot(room.point[0]-at.x,room.point[2]-at.z);
 const lounge=[...z.roomAreas].sort((a,b)=>away(a)-away(b))[0];
 assert.equal(lounge.id,'201','it hangs in the guard lounge');assert(at.z<lounge.door[2],'behind its door, not in the corridor');
 assert.match(director.beats[0].goal,/201 警衛休息室/);assert.match(director.beats[1].goal,/202 監控室/);
 assert.equal(director.beats[2].zoneId,'skybridge');assert.equal(director.bindingFor('M5',2).proximityBridge,true);
 clearTimeout(director.autoTimer);
 return {photo:photo.name,position:at.toArray(),route:run.manager.route.length};
});
await test('Zhou: the talk in front of the photographs is held once; a second press or a closed tab skips nothing',async()=>{
 const run=await open('ZHOU','M5'),{director,screen,manager}=run,wall={id:'MEMORY_M5_GUARD_REST_LOG',type:'memory_installation'};
 assert.equal(director.handleInteract(wall),true);await new Promise(r=>setTimeout(r,0));
 assert.equal(screen.starts,1);assert.equal(director.busy,true);
 director.handleInteract(wall);await new Promise(r=>setTimeout(r,0));assert.equal(screen.starts,1,'pressing again starts no second talk');
 assert.notEqual(gameState.getFlag('ZHOU_GUARD_REST_PHOTOS_REVIEWED'),true,'a talk that has begun is not over');assert.equal(director.beatIndex,0);
 const cut=await reopen(run);assert.equal(cut.director.beatIndex,0);assert.equal(cut.manager.runSave.notes.length,0);assert.equal(cut.gameState.getFlag('ZHOU_GUARD_REST_PHOTOS_REVIEWED')===true,false);
 const late=run.ui.dialogueSequence.onComplete;assert.equal(typeof late,'function');
 await screen.finish();
 assert.equal(director.beatIndex,1);assert.equal(gameState.getFlag('ZHOU_GUARD_REST_PHOTOS_REVIEWED'),true);assert.notEqual(gameState.getFlag('M5_CCTV_RESOLVED'),true,'the tape is next door');
 late();await new Promise(r=>setTimeout(r,0));assert.equal(director.beatIndex,1,'a page that closes twice skips no screen');
 clearTimeout(director.autoTimer);await screen.begin();
 const said202=screen.shown.length;await screen.finish();
 assert.match(screen.shown.slice(said202-1).map(line=>line.text).join(''),/01:15.*LIVE/);assert.equal(gameState.getFlag('M5_CCTV_RESOLVED'),true);
 assert.equal(director.beatIndex,2);assert.equal(director.awaitingZone,'skybridge');
 const said=screen.shown.map(line=>line.speaker+line.text).join('\n');
 assert.match(said,/夜班照片/);assert.match(said,/橋/);assert.doesNotMatch(said,/周啟文|MED-880217|守恆|滑鼠|強制拉/);
 // The wall itself stays an album that may be opened again.
 assert.equal(!!director.handleInteract(wall)&&screen.starts>3,false);
 assert.equal(manager.runSave.completedStoryModules.includes('M5'),false);
 return {pages:screen.shown.length};
});
await test('Zhou: whichever way he looks on the bridge, the next stop is 316, not a detour',async()=>{
 for(const side of [0,1]){
  const run=await open('ZHOU','M5',{beat:2}),{director,screen}=run;
  assert.equal(router.activeZoneId,'second_campus_2f');assert.equal(director.awaitingZone,'skybridge');
  await director.qaArriveAtAwaitingZone();await screen.begin();await screen.finish(()=>side);
  assert.equal(director.step,'M1');assert.equal(director.awaitingZone,'first_campus_3f');assert.match(screen.objective,/316/);
  assert.equal(gameState.getFlag('M5_BRIDGE_RESOLVED'),true);
  const back=new IdentityManager(run.storage);assert.equal(back.currentRouteStep,'M1');assert.equal(back.runSave.story.flags.ZHOU_BRIDGE_LOOKBACK_SEEN,side?'false':'true');
 }
});
await test('No route leaves the ward without its cart and its open order; route lengths and save namespace unchanged',async()=>{
 for(const id of Object.keys(IDENTITY_ROUTES))for(const ends of [0,3]){
  const run=await open(id,'M2',{ends}),{director,screen}=run;
  assert.equal(gameState.getFlag('M2_CART_CHECKED')===true,false,id);
  assert.match(wordsOf(id,'M2'),/工作車把手上[\s\S]*0217 代管袋/,id+': the tag hangs on the cart');
  const target=director.beats.find(beat=>beat.set.includes('M2_CART_CHECKED'));assert(target,id+': some stop credits the cart');
  assert(router.activeZoneInstance.interactables.some(object=>object.userData?.id===target.bind.ids[0]),`${id}: ${target.bind.ids[0]} is on the ward`);
  while(director.step==='M2'){await screen.begin();await screen.finish(()=>1);}
  for(const flag of ['M2_CART_CHECKED','BED33_RESOLVED','FOURF_409_SEAL_CHECKED_AFTER_408C'])assert.equal(gameState.getFlag(flag),true,`${id}: ${flag}`);
  clearTimeout(director.autoTimer);
 }
 assert.deepEqual(Object.fromEntries(Object.entries(IDENTITY_ROUTES).map(([id,r])=>[id,r.length])),{ZHANG:16,LI:17,ZHOU:16,CHEN:15});
 assert.equal(IDENTITY_STORAGE_KEY,'IdentyLoop_IdentityState_v1');
});
const out=process.env.ROUTE_EVIDENCE;if(out){mkdirSync(out,{recursive:true});writeFileSync(out+'/route-detours.json',JSON.stringify({method:'Production handlers and real GLB/Three.js bindings; Node canvas stub, not rendered browser',results},null,2));}
assert.equal(results.filter(r=>r.status==='FAIL').length,0);console.log('PASS route detour regression:',results.length,'checks');
process.exit(0);
