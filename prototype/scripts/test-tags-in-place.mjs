// The yellow tags where they hang: for every floor that has a line in art/TagPlaces.js its rooms are built, and each thing
// can be walked to from the lift, stood before at three places at least and aimed at with nothing in between. No piece
// stands in a wall's way or before a door, no lamp is added, and the row in the notebook speaks of something that is there.
// Floors without a line yet are named. node scripts/test-tags-in-place.mjs [zone]
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?t=>({width:t.length*20}):()=>({addColorStop(){}}),set:(o,k,v)=>{o[k]=v;return true;}});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{TAG_PLACES}=await import('../src/art/TagPlaces.js'),{showWings}=await import('../src/world/shared/FloorWings.js');
const {STOPS,YELLOW,looseWindow,stopById}=await import('../src/story/YellowTags.js'),{IdentityManager}=await import('../src/core/IdentityManager.js');
const LIFT={first_campus_1f:[-8,13.5],first_campus_2f:[-8,9],first_campus_3f:[-8,9],first_campus_4f:[0,7.5],first_campus_5f:[0,7.5],first_campus_7f:[0,7.5],first_campus_8f:[-11,11],second_campus_1f:[72,7.5],second_campus_2f:[72,10],second_campus_5f:[72,7.5]};
const V=THREE.Vector3,s=.25,key=(i,j)=>i+','+j; let stops=0,things=0;
const only=process.argv[2]?.split(',');for(const id of only||[])assert(TAG_PLACES[id],id+' is no floor of the tags');
for(const [zoneId,lines] of Object.entries(TAG_PLACES)){
  if(only&&!only.includes(zoneId))continue;
  const item=STOPS.find(other=>other.zone===zoneId);assert(item,zoneId+' is no floor of the tags');
  assert(lines.length,item.floor+' has no place yet');
  const camera=new THREE.PerspectiveCamera(),controller=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),camera,controller),zone=router.loadZone(zoneId),room=zone.yellow;
  assert(lines.some(([id])=>id===item.id),`${item.floor}: the tag itself has no place`);zone.zoneGroup.updateMatrixWorld(true);
  const door=o=>{o.setClosed?.(false);};for(const o of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])door(o);
  const [lx,lz]=LIFT[zoneId],start=[Math.round(lx/s),Math.round(lz/s)],seen=new Set([key(...start)]),queue=[start];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b),x=(i+a)*s,z=(j+b)*s;if(seen.has(k)||controller.checkCollision(x,z)||controller.supportedHeight(x,z)===null)continue;seen.add(k);queue.push([i+a,j+b]);}}
  const spots=[...seen].map(k=>k.split(',').map(n=>n*s)),manager=IdentityManager.createForTest('LI');manager.recordEvidence({id:'route:M4:1',category:'route',milestone:'M4',visibleText:'x'});
  for(const read of [false,true]){
    if(read)manager.metaSave.tags={read:STOPS.map(other=>other.id)};room.sync(manager);
    for(const [id,thing] of room.objects){
      if(!thing.userData.interactable){assert(id.startsWith('WINDOW_8F')&&!read,id+' cannot be pressed');continue;}
      const box=new THREE.Box3().setFromObject(thing),aims=[[.5,.5,.5],[.5,.85,.5],[.25,.6,.5],[.75,.6,.5],[.5,.6,.15],[.5,.6,.85]].map(([a,b,d])=>new V(box.min.x+(box.max.x-box.min.x)*a,box.min.y+(box.max.y-box.min.y)*b,box.min.z+(box.max.z-box.min.z)*d)),middle=box.getCenter(new V());
      const near=spots.filter(([x,z])=>Math.hypot(x-middle.x,z-middle.z)<3.4);let from=0;
      for(const [x,z] of near){
        showWings(zone,{x,y:1.7,z});const eye=new V(x,1.7,z);
        if(aims.some(aim=>{const way=aim.clone().sub(eye),far=way.length();if(far>2.3)return false;
          const hit=new THREE.Raycaster(eye,way.normalize(),0,far+.3).intersectObject(zone.zoneGroup,true).find(h=>{for(let n=h.object;n;n=n.parent)if(!n.visible)return false;return h.object===thing||h.object.isMesh&&h.object.material.visible!==false&&!(h.object.material.transparent&&h.object.material.opacity<.3);});return hit?.object===thing;}))from++;
        if(from>=3)break;
      }
      assert(from>=3,`${item.floor}: ${id} can be pressed from ${from} places`);assert(thing.userData.label&&[...thing.userData.label].length<=14);if(read)things++;
    }
  }
  if(item.id==='8f')assert(room.objects.has('WINDOW_8F_'+looseWindow(manager.runSave.runSeed))&&stopById('8f').panel.loose.every(n=>room.objects.has('WINDOW_8F_'+n)),'a window that may be loose cannot be pressed');
  if(item.id==='1f'){for(const id of ['PLAY_PICTURE','TAG_1F','PLAY_HIGH_SWITCH','1F_PLAY_BOOK'])assert(room.objects.has(id),id);assert(room.acts.ending,'the lamps of the play room are not told of the end');assert.equal(room.objects.get('1F_PLAY_BOOK').userData.label,YELLOW.book.label);
    const all=[];zone.zoneGroup.traverse(o=>all.push(o));for(const o of all)for(const page of o.userData?.pages||[])assert(!/20:15|燈先不要關/.test(page),'the old page of the sign-in book');}
  let lamps=0;zone.zoneGroup.traverse(o=>{if(o.isPointLight)lamps++;});assert(lamps<=12,`${item.floor} has ${lamps} lamps`);
  for(const id of room.objects.keys())assert.equal(zone.interactables.filter(o=>(o.userData||o).id===id).length,1,item.floor+': '+id+' is there twice');stops++;
}
say(`PASS ${stops} floors, ${things} things in their places`);process.exit(0);
