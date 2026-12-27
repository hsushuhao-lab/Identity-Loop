// The trees, poles and wires seen through the windows stand outside: none of them inside a room or a corridor.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{verge}=await import('../src/art/WindowDepth.js');
const drawn=new Map(),seen=[];
for(const id of ['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','skybridge','second_campus_1f','second_campus_2f','second_campus_5f']){
  const router=new WorldRouter(new THREE.Scene(),new THREE.PerspectiveCamera(),null),zone=router.loadZone(id);zone.zoneGroup.updateMatrixWorld(true);
  let grounds=null;zone.zoneGroup.traverse(o=>{if(o.userData.grounds)grounds=o;});if(!grounds)continue;
  const which=grounds.userData.grounds;if(!drawn.has(which))drawn.set(which,verge(which).attributes.position);
  const at=drawn.get(which),box=new THREE.Box3(),floors=zone.walkables.map(m=>{box.setFromObject(m);return {x1:box.min.x+.05,x2:box.max.x-.05,z1:box.min.z+.05,z2:box.max.z-.05,y:box.max.y};});
  const p=new THREE.Vector3(),inside=new Map();
  for(let i=0;i<at.count;i++){
    p.fromBufferAttribute(at,i).applyMatrix4(grounds.matrixWorld);
    for(const f of floors)if(p.x>f.x1&&p.x<f.x2&&p.z>f.z1&&p.z<f.z2&&p.y>f.y-.05&&p.y<f.y+3.15)inside.set(`${Math.round(p.x)},${Math.round(p.z)}`,1);
  }
  assert.deepEqual([...inside.keys()],[],`${id}: something from the grounds (${which}) stands indoors at`);seen.push(id);
}
console.log=say;assert(seen.length>=4,'windows on '+seen);console.log('PASS the grounds stay outside: '+seen.join(', '));process.exit(0);
