// The places nobody is shown round (B1, B2, the service corridor, the ambulance bay, the far side of the
// health check) are furnished now. Everything the story
// needs there can still be walked up to, every doorway is open, the ways are wide enough to run through,
// and no floor pays for it with more than two lamps.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=console.error=()=>{};
await realModels();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{sparePlaces,spareArea}=await import('../src/art/SparePlaces.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c),s=.15,v=new THREE.Vector3();let used=0,things=0;
assert.deepEqual(sparePlaces,['b1_dispatch_hub','b2_archive','ward_service_annex','first_campus_2f','first_campus_1f']);
for(const id of sparePlaces){
  const zone=router.loadZone(id),root=zone.zoneGroup.getObjectByName('SparePlaces');zone.zoneGroup.updateMatrixWorld(true);c.position.y=1.7;for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);
  assert(root,id);const box=new THREE.Box3();for(const w of zone.walkables)box.expandByObject(w);
  // Where one can stand, and where one can stand with somebody beside one: a chase needs the second.
  const look=colliders=>{c.colliders=colliders;const free=new Set();for(let i=Math.ceil(box.min.x/s);i*s<box.max.x;i++)for(let j=Math.ceil(box.min.z/s);j*s<box.max.z;j++)if(!c.checkCollision(i*s,j*s)&&c.supportedHeight(i*s,j*s)!==null)free.add(i+','+j);return free;};
  // As it would be without them: a corner behind the old shelves nobody got to then is not their doing.
  const without=look(zone.colliders.filter(b=>!root.userData.colliders.includes(b))),free=look(zone.colliders),wide=new Set();assert(root.userData.colliders.length>0);
  const [ax,az,bx,bz]=spareArea(id),here=set=>[...set].filter(k=>{const [i,j]=k.split(',').map(Number);return i*s>ax&&i*s<bx&&j*s>az&&j*s<bz;});
  for(const k of free){const [i,j]=k.split(',').map(Number);if([[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>free.has((i+a)+','+(j+b))))wide.add(k);}
  const spread=set=>{let best=new Set();const seen=new Set();for(const k of set){if(seen.has(k))continue;const part=new Set([k]),queue=[k];seen.add(k);while(queue.length){const [i,j]=queue.pop().split(',').map(Number);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const m=(i+a)+','+(j+b);if(set.has(m)&&!seen.has(m)){seen.add(m);part.add(m);queue.push(m);}}}if(part.size>best.size)best=part;}return best;};
  const main=spread(free),run=spread(wide),once=spread(without),near=(set,x,z,r)=>{for(const k of set){const [i,j]=k.split(',').map(Number);if(Math.hypot(i*s-x,j*s-z)<=r)return true;}return false;};
  const off=here(free).filter(k=>!main.has(k)&&once.has(k)).length,tight=here(wide).filter(k=>!run.has(k)&&once.has(k)).length;assert(here(free).length>900);assert(off<here(free).length*.015,`${id}: ${off} places are cut off`);assert(tight<here(wide).length*.015,`${id}: ${tight} places can only be reached through a passage too narrow to run through`);
  for(const o of zone.interactables){if(!o?.isObject3D||!(o.userData.id||o.userData.type))continue;o.getWorldPosition(v);if(!Number.isFinite(v.x+v.z))continue;assert(near(main,v.x,v.z,1.75),`${id}: nobody can get to ${o.userData.id||o.userData.type}`);used++;}
  for(const room of zone.roomAreas||[])if(room.door&&ax<-90)assert(near(run,room.door[0],room.door[2],.45),`${id} ${room.id}: the doorway is blocked`);
  // It hangs from a ceiling or stands on the floor or on a table.
  for(const o of root.children.filter(o=>o.isMesh)){things++;o.geometry.computeBoundingBox();const y=o.position.y+o.geometry.boundingBox.min.y;if(!/Pendant|pipeRun|tea|gownRack/.test(o.name))assert(Math.abs(y)<.05,o.name+' floats at '+y.toFixed(2));if(/Pendant/.test(o.name))assert(y>1.95,'one would walk into a lamp');}
  const lamps=root.children.filter(o=>o.isPointLight).length;assert(lamps<=2&&(lamps>=1||id==='first_campus_1f'),id+' has '+lamps+' lamps'); // the health check has its own
}
console.log=log;console.log(`PASS ${sparePlaces.length} floors, ${things} things, ${used} places of the story within reach`);process.exit(0);
