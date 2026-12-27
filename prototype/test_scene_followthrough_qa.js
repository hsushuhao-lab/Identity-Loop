import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {preloadAssetNames} from './src/art/AssetRegistry.js';
import {WorldRouter} from './src/world/WorldRouter.js';
import {FPSController} from './src/player/FPSController.js';
import {gameState} from './src/core/GameState.js';
import {IdentityRouteDirector} from './src/story/IdentityRouteDirector.js';
import {IdentityManager} from './src/core/IdentityManager.js';
import {getIdentityRouteScene} from './src/story/IdentityRouteScenes.js';
import {WORLD_SPAWNS,LIFT_PANELS} from './src/world/shared/WorldRoutes.js';
import * as glimpse from './src/story/ElevatorGlimpseScene.js';
const ctx=new Proxy({measureText:s=>({width:s.length*18})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const events={};global.document={querySelector:()=>null,addEventListener(n,f){(events[n]??=[]).push(f);},createElement:()=>({width:0,height:0,dataset:{},getContext:()=>ctx})};

const oldLoad=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){const b=readFileSync(new URL('./public'+url,import.meta.url));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
try{await preloadAssetNames(['workDesk','officeChair','storageCabinet','hospitalBed','bench','printer','plant']);}finally{GLTFLoader.prototype.loadAsync=oldLoad;}
const camera=new THREE.PerspectiveCamera(68,1,.1,220),c=new FPSController(camera,{addEventListener(){}},[],[],[]),r=new WorldRouter(new THREE.Scene(),camera,c),results=[];
async function test(name,fn){try{const detail=await fn();results.push({name,status:'PASS',detail});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',error:e.message});console.error('FAIL',name,e.message);}}
function director(id,step,index=0){const m=IdentityManager.createForTest(id);m.runSave.currentRouteStep=m.route.indexOf(step);const d=new IdentityRouteDirector({manager:m,worldRouter:r,controller:c,gameState,uiManager:{},panel:{}});d.step=step;d.beats=getIdentityRouteScene(step,id);d.beatIndex=index;d.renderObjective=()=>{};return d;}
function aim(o,eye){r.activeZoneInstance.zoneGroup.updateMatrixWorld(true);c.teleport(...eye);camera.lookAt(o.getWorldPosition(new THREE.Vector3()));camera.updateMatrixWorld(true);c.updateRaycast();return c.currentInteractable?.id;}
await test('Every stop of the ward round is a real thing on the ward, and the open order hangs on the real cart',()=>{
 const z=r.loadZone('first_campus_4f'),there=id=>z.interactables.find(o=>o.userData?.id===id);
 for(const id of ['ZHANG','LI','ZHOU','CHEN']){
  const beats=getIdentityRouteScene('M2',id);
  for(const [index,beat] of beats.entries()){
   const d=director(id,'M2',index),binding=d.bindingFor();
   assert(there(binding.id)?.isObject3D,`${id}: ${binding.id} is not on the floor`);
   assert.equal(d.findExistingTarget(binding),there(binding.id),id+': an empty hit area stands in for '+beat.key);
  }
  // Whoever has to find the paper finds it: on the clipboard or on the cart it belongs to.
  const paper=beats.findIndex(beat=>beat.bind.ids[0]==='BED33_ASSIGNMENT');
  if(id==='ZHOU'){assert.equal(paper,-1);continue;}
  assert.equal(paper,beats.length-1,id+': the order comes last');
  const d=director(id,'M2',paper);
  for(const thing of ['BED33_ASSIGNMENT','IDENTITY_4F_CLINICAL_CART']){assert(there(thing)?.isObject3D,thing);assert(d.matchesBinding(there(thing).userData),`${id}: ${thing} does not answer`);}
  assert.equal(d.matchesBinding({id:'408C_BED_PLAQUE',type:'bed_plaque'}),false,'and nothing else does');
 }
});
await test('Guard visitor log has real neutral pages and is separate from the old album',()=>{
 const z=r.loadZone('second_campus_1f'),book=z.interactables.find(o=>o.userData?.id==='IDENTITY_SECOND_GUARD_LOGBOOK');
 assert.equal(book?.userData.type,'archive_document');assert(book.userData.pages.length>=2);
 for(const page of book.userData.pages){assert(page.length>60);assert.doesNotMatch(page,/張守恆|李承禮|陳柏勳|周啟文|MED-\d{6}|5042|1700|3082/);}
 assert.notEqual(book,z.interactables.find(o=>o.userData?.id==='SECOND_GUARD_PHOTO_ALBUM'));
 return {pages:book.userData.pages.length};
});
await test('Second 5F storage contains one seated mannequin with local blue cuffs',()=>{
 const z=r.loadZone('second_campus_5f'),a=z.zoneGroup.getObjectByName('Second5F_StorageAnnie');assert(a?.isGroup);
 const room=z.roomAreas.find(r=>r.id==='STORE_ENTRY'),p=a.getWorldPosition(new THREE.Vector3());
 assert(p.x>room.rect[0]&&p.x<room.rect[2]&&p.z>room.rect[1]&&p.z<room.rect[3]);
 for(const side of [-1,1]){const cuff=a.getObjectByName(`Annie_Cuff_${side}`);assert(cuff);assert(cuff.material.color.b>cuff.material.color.r);}
 assert(z.interactables.includes(a));assert.equal(a.userData.type,'archive_document');return {position:p.toArray(),room:room.rect};
});
await test('Second 5F bathroom has a closed, operable privacy door and safe interior path',()=>{
 const z=r.loadZone('second_campus_5f'),b=z.secondDutyBathroom,door=z.keyedDoors.second_duty_bathroom;assert(door,'missing door');
 assert(door.closed);assert(z.colliders.includes(door.closedBox));door.toggle(new THREE.Vector3(81.25,1.7,6.05));assert(!door.closed);
 c.teleport(...b.walkingPath[0]);for(const point of b.walkingPath.slice(1)){c.moveWithCollision(point[0]-c.position.x,point[2]-c.position.z);assert(Math.hypot(c.position.x-point[0],c.position.z-point[2])<.05,'bathroom path blocked');}
 assert(door.toggle(c.position));assert(door.closed);assert(door.toggle(c.position));return {path:b.walkingPath};
});
await test('All four route assessments enable the patient parent and a real E target',async()=>{
 for(const id of ['ZHANG','LI','ZHOU','CHEN']){
  delete global.window;
  const z=r.loadZone('first_campus_2f'),step=id==='LI'?'LI_ER_2005':'M3',d=director(id,step);
  global.window={location:{search:'?qa=story'}};
  gameState.setFlag('ER_JANE_PRESENT',false);await d.placeBeat();z.syncStoryState();
  assert(z.janeDoePatient.visible,id+' patient stays hidden by legacy state');assert(z.janeDoeHit.userData.interactable);
  const eye=[10.5,1.7,5.8];assert(!c.checkCollision(eye[0],eye[2]));assert.equal(aim(z.janeDoeHit,eye),'2F_JANE_DOE_ASSESSMENT');
  let got=null;c.onInteract=data=>{got=data.id;};for(const fn of events.keydown)fn({code:'KeyE',preventDefault(){}});assert.equal(got,'2F_JANE_DOE_ASSESSMENT');
  // He is not gone once he has been spoken to: through the rest of the chapter and into the
  // next one he lies there, and only when the floor has been left is the bed empty again.
  const met=d.beats.findIndex(b=>b.bind?.ids?.includes('2F_JANE_DOE_ASSESSMENT'));assert(met>=0,id);
  for(let i=met;i<d.beats.length;i++){d.beatIndex=i;d.syncAssessmentPresence();z.syncStoryState();assert(z.janeDoePatient.visible,`${id}: he is gone at beat ${i+1}, right after the talk`);}
  const next=getIdentityRouteScene(d.manager.route[d.manager.route.indexOf(step)+1],id);
  assert(!next.some(b=>b.bind?.ids?.includes('2F_JANE_DOE_ASSESSMENT')),id);
  d.beats=next;d.beatIndex=0;d.syncAssessmentPresence();z.syncStoryState();assert(z.janeDoePatient.visible,id+': he vanishes in front of the player');
  r.loadZone('first_campus_4f');d.syncAssessmentPresence();
  const back=r.loadZone('first_campus_2f');d.syncAssessmentPresence();back.syncStoryState();
  assert(!back.janeDoePatient.visible,id+': the bed is empty once the floor has been left');
  d.removeInteractionTarget(); // Dispose the fixture's automatic handoff timer.
 }
});
delete global.window;
await test('The 2F painting hangs on the east wall without a note, and travel metadata only leads to the lift',()=>{
 const z=r.loadZone('first_campus_2f'),bay=z.zoneGroup.getObjectByName('NightNoteBay');
 assert(bay.getObjectByName('PatientRelief'));assert(!z.interactables.some(o=>o.userData?.id==='NIGHT_NOTE_first_campus_2f'));
 const sp=bay.localToWorld(new THREE.Vector3(0,1.7,1.58)).toArray();assert(!c.checkCollision(sp[0],sp[2]));
 assert(Math.abs(bay.getWorldPosition(new THREE.Vector3()).x+.22)<.01,'the painting must hang on the east wall');
 const lift=z.interactables.find(o=>o.userData?.id==='first_campus_2f_elevator');
 assert(lift.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(...LIFT_PANELS.first_campus_2f.position))<.001);
 assert.equal(WORLD_SPAWNS.first_2f_lift.zoneId,'first_campus_2f');
 assert(!WORLD_SPAWNS.first_2f_stairs);
});
await test('ER approach has an existing photographic source and plant clear of the walkway',()=>{
 const z=r.loadZone('first_campus_2f'),photo=z.zoneGroup.getObjectByName('ER_ArrivalPhoto'),plant=z.zoneGroup.getObjectByName('ER_ArrivalPlant');assert(photo);assert(plant);
 const face=z.interactables.find(o=>o.userData?.id==='ER_ARRIVAL_PHOTO');assert.equal(face.userData.type,'identity_photo');assert.equal(face.userData.photoKey,'er');
 c.teleport(-8,1.7,2.5);c.moveWithCollision(6,0);assert(Math.abs(c.position.x+2)<.05,'entrance scenery blocks path');c.moveWithCollision(0,-2.5);assert(Math.abs(c.position.z)<.05,'the way round to the gate is blocked');
});
await test('The nameless-patient notice is the only poster in the emergency hall and clears the medical headwall',()=>{
 const z=r.loadZone('first_campus_2f');
 assert.deepEqual(z.eraPosters.map(o=>o.name.split('/')[1]),['poster_08_er_jane_doe_triage']);
 const box=new THREE.Box3().setFromObject(z.eraPosters[0]);let checked=0;
 z.zoneGroup.updateMatrixWorld(true);z.zoneGroup.traverse(o=>{if(o.name==='ER_MedicalHeadwall'){assert(!box.intersectsBox(new THREE.Box3().setFromObject(o)));checked++;}});assert.equal(checked,2,'one gas rail for each row along a wall');
});
await test('Bridge scene text never forecasts forced view or mouse control',()=>{
 for(const id of ['LI','ZHANG','ZHOU','CHEN'])assert.doesNotMatch(JSON.stringify(getIdentityRouteScene('M5',id)),/視角會被|強制拉|硬生生扯|滑鼠/);
});
await test('Sixth-floor preview belongs to a real ascent before 8F, not arrival dialogue',()=>{
 assert.equal(typeof glimpse.shouldPreviewSixthFloor,'function');
 const flags={},state={getFlag:k=>flags[k]};
 const trip={kind:'elevator',fromFloor:3,destination:{zoneId:'first_campus_8f',floorNum:8},zoneId:'first_campus_3f',gameState:state};
 assert(glimpse.shouldPreviewSixthFloor(trip),'must not depend on unrelated second-campus access');
 assert(!glimpse.shouldPreviewSixthFloor({...trip,kind:'stairs'}));
 assert(!glimpse.shouldPreviewSixthFloor({...trip,destination:{zoneId:'first_campus_4f',floorNum:4}}));
 assert(!glimpse.shouldPreviewSixthFloor({...trip,zoneId:'second_campus_2f'}));
 flags.CG_ELEVATOR_TO_8F_PREVIEW_PLAYED=true;assert(!glimpse.shouldPreviewSixthFloor(trip));
});
const out=process.env.SCENE_EVIDENCE;if(out){mkdirSync(out,{recursive:true});writeFileSync(out+'/scene-functional.json',JSON.stringify({source:'actual production models, controller and route binding; labels canvas stubbed',results},null,2));}
assert.equal(results.filter(r=>r.status==='FAIL').length,0,JSON.stringify(results.filter(r=>r.status==='FAIL')));
console.log('PASS scene follow-through:',results.length,'functional checks');
