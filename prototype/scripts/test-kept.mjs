// What the owner of the game asked to be left alone (docs/narrative-v3/keep.md). Each release looks for it on
// the real floors: the guard who is suddenly behind you, the figure in the glass of the group photo on the
// eighth floor, and the people whose names and faces are scraped off.
// node scripts/test-kept.mjs
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const HALLS=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f'];
const words=[];const context=new Proxy({measureText:t=>({width:t.length*20}),fillText:t=>words.push(t)},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {SCARE_CATALOG}=await import('../src/art/ScareLibrary.js'),{BehindGuardStalker,NightScareDirector}=await import('../src/art/NightScareDirector.js');
const {PHOTO_AT}=await import('../src/world/zones/FirstCampus8FBridgeEntry.js'),{WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{SHARED_MEDIA,sharedMedia}=await import('../src/story/SharedMedia.js').then(m=>({SHARED_MEDIA:m.SHARED_MEDIA,sharedMedia:m}));
const {IDENTITY_ROUTES}=await import('../src/story/IdentityRoutes.js'),{getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js'),{StalkerEncounters}=await import('../src/story/StalkerEncounters.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url)),seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};

// 1. The guard behind the player: on every hall, on a clock of his own, found by turning round, gone when he has been seen.
for(const id of ['behind_guard','shoulder_tap_guard']){const entry=SCARE_CATALOG.find(e=>e.id===id);assert(entry,id);for(const floor of HALLS)assert(entry.floors.includes(floor),`${id} is missing on ${floor}`);assert(entry.needs.includes('guard'));}
assert.equal(typeof BehindGuardStalker,'function');assert.equal(typeof NightScareDirector.prototype.triggerBehindGuard,'function');
{
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(68,1.6,.1,200),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),zone=router.loadZone('first_campus_3f');scene.updateMatrixWorld(true);
  const d=new NightScareDirector({controller:c,audio:new Proxy({},{get:()=>()=>true}),random:seeded(3),isEnabled:()=>true});assert(d.guardIn>0&&d.guardIn<400,'he has a clock of his own: '+d.guardIn);
}
// 2. The eighth floor: the photograph is the same picture, hung in the same place, and he comes into its glass.
assert.equal(createHash('sha256').update(read('public/assets/identity-v03/history-group.webp')).digest('hex'),'7020d7f92c0d65e46dd4ac6acc37062d32a79ac223e49a36857a5a694497b339','the group photo is another picture');
assert.match(read('src/story/SharedMedia.js').toString(),/夜班合照',caption:'八個人，三個蹲著。後排最右邊那一個，臉被刮掉了，刮到相紙發白。/);
{
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(68,1.6,.1,200),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),zone=router.loadZone('first_campus_8f');scene.updateMatrixWorld(true);
  const photo=zone.zoneGroup.getObjectByName('IdentityHistoryGroupPhoto');assert(photo,'the group photo is gone');const at=photo.getWorldPosition(new THREE.Vector3());assert(at.distanceTo(new THREE.Vector3(...PHOTO_AT))<.3,'the group photo hangs elsewhere: '+at.toArray());
  // At the end of the long gallery: from its other end one looks straight at it, and nothing stands between.
  const out=new THREE.Vector3(0,0,1).transformDirection(photo.matrixWorld);
  for(let d=.6;d<13.4;d+=.2)for(const o of [-1,0,1]){const x=at.x+out.x*d+out.z*o,z=at.z+out.z*d-out.x*o;assert(!zone.colliders.some(b=>b.max.y>.5&&x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z),`something stands in the gallery ${d.toFixed(1)} m before the photograph`);}
  const scraped=[1,2,3,4].map(n=>zone.zoneGroup.getObjectByName('VestibulePortrait_'+n));assert(scraped.every(Boolean),'four portraits');assert(words.filter(t=>String(t).includes('姓名已刮去')).length>=4,'their names are scraped off');
  const d=new StalkerEncounters({controller:c,identityManager:{runSave:{currentRouteStep:3,evidence:{},stalker:{glimpsed:true,seen:{},scratches:0,escapes:0}},save(){}},audio:new Proxy({},{get:()=>()=>true}),doc:globalThis.document,random:seeded(5),isTorchOn:()=>true,routeProgress:()=>({index:3,length:16})});
  c.teleport(at.x+out.x*1.6,1.7,at.z+out.z*1.6,Math.atan2(out.x,out.z));for(let t=0;t<1.5;t+=.1)d.update(.1,zone,'first_campus_8f',camera);void d.cues.play('reflection',{surface:'photo',round:1});assert(zone.zoneGroup.getObjectByName('Stalker_Reflection'),'nobody stands in the glass of the photo');
}
// He is not only in two scenes of two routes: whoever looks at the photograph for a moment finds him, on every route,
// every night, every time they come back; not with the frights switched off, and never while a page is open.
for(const [done,routeStep] of [[[],1],[['LI'],6],[['LI','ZHOU'],9],[['LI','ZHOU','CHEN'],14]]){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(68,1.6,.1,200),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),zone=router.loadZone('first_campus_8f');scene.updateMatrixWorld(true);
  const photo=zone.zoneGroup.getObjectByName('IdentityHistoryGroupPhoto'),at=photo.getWorldPosition(new THREE.Vector3()),out=new THREE.Vector3(0,0,1).transformDirection(photo.matrixWorld),state={on:true,blocked:false},said=[];
  const d=new StalkerEncounters({controller:c,identityManager:{save(){},memory:{completed:done},runSave:{currentRouteStep:routeStep,evidence:{},stalker:{glimpsed:false,seen:{},scratches:0,escapes:0}}},uiManager:{showSubtitle:(who,text)=>said.push(text)},audio:new Proxy({},{get:()=>()=>true}),doc:globalThis.document,random:seeded(5),isTorchOn:()=>true,isEnabled:()=>state.on,isBlocked:()=>state.blocked,routeProgress:()=>({index:0,length:16})});
  const go=sec=>{for(let t=0;t<sec;t+=.1)d.update(.1,zone,'first_campus_8f',camera);},there=()=>zone.zoneGroup.getObjectByName('Stalker_Reflection'),stand=(far,turn=0)=>c.teleport(at.x+out.x*far,1.7,at.z+out.z*far,Math.atan2(out.x,out.z)+turn);
  stand(3,Math.PI);go(3);assert(!there(),'he waits to be looked for');stand(3);state.on=false;go(3);assert(!there(),'frights off');state.on=true;state.blocked=true;go(3);assert(!there(),'a page is open');state.blocked=false;
  go(.8);assert(!there(),'first the picture as it was');go(1.2);assert(there(),'he does not come after '+(done.length+1)+' nights');const x=there().getWorldPosition(new THREE.Vector3());assert(x.distanceTo(at)<1.3&&Math.abs(x.clone().sub(at).dot(out))<.08,'in the picture');
  go(1.5);assert(there().material.opacity>.5,'to be seen');go(60);assert(there(),'he stays while they stand there');stand(3,Math.PI);go(2);assert(there().material.opacity<.05);stand(3);go(2);assert(there().material.opacity>.5,'still there when they look back');
  assert.equal(said.filter(t=>/白袍/.test(t)).length,1);stand(8.2,Math.PI);go(1);assert(!there(),'gone when they have walked away');stand(3);go(2.5);assert(there(),'and there again the next time');
}
const cued=role=>IDENTITY_ROUTES[role].flatMap(step=>getIdentityRouteScene(step,role,{round:1})).flatMap(beat=>beat.play).filter(i=>i.cue==='reflection').map(i=>i.surface);
for(const role of ['ZHANG','ZHOU'])assert(cued(role).includes('photo'),role+' no longer meets him in the photo');
for(const role of ['LI','CHEN'])assert(cued(role).length,role+' no longer meets him in a pane');
// 3. Faces and names scraped off elsewhere: the roster page and the plates.
assert.match(read('src/ui/RosterPage.js').toString(),/personnel-scraped/);
console.log=say;console.log('PASS what was to be left alone is there: the guard behind, the figure in the photo, the scraped people');process.exit(0);
