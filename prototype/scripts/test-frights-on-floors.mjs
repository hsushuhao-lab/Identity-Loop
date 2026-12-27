// Every fright on the real floors: on every hall there is, most of them find a place for themselves from where one happens
// to stand, and the guard behind the player does; none of them stands in a wall or in a piece of furniture. The rooms of a
// new floor may be built so that nothing ever happens there, and nobody would notice. node scripts/test-frights-on-floors.mjs [floors]
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {realModels,realPeople}=await import('./real-models.mjs');await realModels();await realPeople();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{HALL_FLOORS,SCARE_CATALOG}=await import('../src/art/ScareLibrary.js'),{stageScare,prepareAnnie}=await import('../src/art/ScareStagings.js'),{findBehindFloorSpot}=await import('../src/art/HallClearance.js');await prepareAnnie();
const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;},only=process.argv[2]?.split(','),said=[];
for(const zoneId of HALL_FLOORS){
  if(only&&!only.includes(zoneId))continue;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(72,1.6,.1,200),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),zone=router.loadZone(zoneId),r=seeded(31+zoneId.length);
  for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);scene.updateMatrixWorld(true);c.position.y=1.7;
  // Everywhere one can walk to.
  const s=.4,key=(i,j)=>i+','+j,start=[Math.round(c.position.x/s),Math.round(c.position.z/s)],seen=new Set([key(...start)]),queue=[start],cells=[];
  while(queue.length){const [i,j]=queue.pop();cells.push([i*s,j*s]);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k)||c.checkCollision((i+a)*s,(j+b)*s)||c.supportedHeight((i+a)*s,(j+b)*s)===null)continue;seen.add(k);queue.push([i+a,j+b]);}}
  const env={zone,zoneId,camera,controller:c,audio:new Proxy({},{get:()=>()=>true}),random:r,reduced:false,torchOn:true,gentle:false,evidence:9,left:new Map(),lamp(){},shock(){},subtitle(){}},ids=SCARE_CATALOG.filter(e=>e.floors.includes(zoneId)&&!e.needs.includes('guard')&&e.id!=='lift_crowd').map(e=>e.id),found={};let guard=0,tries=0;
  for(let k=0;k<70;k++){
    const [x,z]=cells[Math.floor(r()*cells.length)],a=Math.floor(r()*8)*Math.PI/4;c.teleport(x,1.7,z,a);camera.position.set(x,1.7,z);camera.lookAt(x-Math.sin(a)*5,1.7,z-Math.cos(a)*5);camera.updateMatrixWorld(true);tries++;
    if(findBehindFloorSpot(c,camera,undefined,zone))guard++;
    for(const id of ids){
      if(found[id]>=3)continue;const before=zone.colliders.length,one=stageScare(id,env);if(!one)continue;found[id]=(found[id]||0)+1;
      const actor=one.figure?.root||one.stool||one.annie||one.gurney?.root||one.chair?.root;if(actor&&id!=='false_turn'){const p=actor.getWorldPosition(new THREE.Vector3());assert(!c.checkCollision(p.x,p.z),`${zoneId} ${id} stands in something at ${p.x.toFixed(1)},${p.z.toFixed(1)}`);assert(Math.abs(p.y-(c.supportedHeight(p.x,p.z)??9))<.02,`${zoneId} ${id} does not stand on the floor`);}
      one.thing=null;one.dispose();assert.equal(zone.colliders.length,before);
    }
  }
  const never=ids.filter(id=>!found[id]);said.push(`${zoneId} ${ids.length-never.length}/${ids.length}`);
  assert(guard/tries>.25,`${zoneId}: the guard finds a place behind the player ${guard} times in ${tries}`);
  assert(never.length<=Math.floor(ids.length*.35),`${zoneId}: no place for ${never}`);
}
console.log=say;console.log('PASS frights find room on every hall: '+said.join(', '));process.exit(0);
