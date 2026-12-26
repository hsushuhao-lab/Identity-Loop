// Every observation bed of the emergency floor carries a number. They run on through the whole
// ward, and each can be made out from a way into its part of it.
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
const beds=zone.openWard.beds;
assert.deepEqual(plates.map(p=>p[0]),Array.from({length:22},(_,i)=>i+1));
assert(plates.slice(0,16).every(p=>p[2].z>1)&&plates.slice(16).every(p=>p[2].z<-1),'one side of the ward, then the other');
// The beds themselves, each under its own number.
assert.equal(beds.length,22,'beds on the floor: '+beds.length);
for(const {number,box} of beds)assert.equal(plates.filter(p=>p[2].x>box.min.x&&p[2].x<box.max.x&&p[2].z>box.min.z-.2&&p[2].z<box.max.z+.2).map(p=>p[0]).join(),String(number),'a bed without its number: '+number);
// From the ways into each part of the ward: the glass doors, the nurses' door, the gaps between the rows, the added room.
const ways=[[9.2,1.7,.4],[9.8,1.7,5.7],[14.8,1.7,.9],[14.8,1.7,4.6],[20.8,1.7,.6],[20.6,1.7,5.7],[19.1,1.7,-3.2]],ray=new THREE.Raycaster();
for(const [n,plate,at] of plates){
  let behind='';
  const read=ways.some(way=>{
    const eye=new THREE.Vector3(...way),aim=at.clone().sub(eye);if(Math.abs(aim.z)<.45*Math.abs(aim.x)||aim.length()>8.5)return false;
    ray.set(eye,aim.clone().normalize());ray.far=aim.length()+.3;
    const hit=ray.intersectObject(root,true).find(h=>h.object.visible&&h.object.material?.opacity!==0&&!h.object.material?.transparent);behind=hit?.object.name;return hit?.object===plate;
  });
  assert(read,`${n} cannot be read from any way in, behind ${behind}`);
}
say('PASS 22 observation beds, 01–22 without a gap, each number in view from a way in');process.exit(0);
