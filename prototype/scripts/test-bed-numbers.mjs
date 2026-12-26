// Every observation bed of the emergency floor carries a number, 01 to 04 on one side of the
// corridor and on from there on the other, and the numbers can be made out from the doors.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const zone=new WorldRouter(new THREE.Scene(),new THREE.PerspectiveCamera(),null).loadZone('first_campus_2f'),root=zone.zoneGroup;root.updateMatrixWorld(true);
for(const door of Object.values(zone.accessDoors||{}))door.setClosed(false);
const plates=[];root.traverse(o=>{if(/^BedNumber_\d/.test(o.name))plates.push([Number(o.name.slice(-2)),o,o.getWorldPosition(new THREE.Vector3())]);});
plates.sort((a,b)=>a[0]-b[0]);
assert.deepEqual(plates.map(p=>p[0]),[1,2,3,4,5,6,7]);
assert(plates.slice(0,4).every(p=>p[2].z>3.5)&&plates.slice(4).every(p=>p[2].z<-3.5),'one side of the corridor, then the other');
// The beds themselves, each under its own number.
const beds=zone.colliders.filter(b=>{const s=b.getSize(new THREE.Vector3());return Math.abs(s.x-.97)<.05&&Math.abs(s.z-2.04)<.08&&s.y<1&&b.min.x>9&&(b.min.z>3.5||b.max.z<-3.5);});
assert.equal(beds.length,7,'beds on the floor: '+beds.length);
for(const bed of beds){const c=bed.getCenter(new THREE.Vector3());assert.equal(plates.filter(p=>Math.abs(p[2].x-c.x)<.1&&p[2].z*c.z>0).length,1,'a bed without a number at '+c.x);}
const ray=new THREE.Raycaster();
for(const [n,plate,at] of plates){
  const eye=n<5?new THREE.Vector3(14.5,1.7,4.1):new THREE.Vector3(19.7,1.7,-4.3),aim=at.clone().sub(eye);
  ray.set(eye,aim.clone().normalize());ray.far=aim.length()+.3;
  const hit=ray.intersectObject(root,true).find(h=>h.object.visible&&h.object.material?.opacity!==0);
  assert.equal(hit?.object,plate,`${n} cannot be read from the door, behind ${hit?.object.name}`);
}
say('PASS 7 observation beds, 01–04 and 05–07, each number in view from its door');process.exit(0);
