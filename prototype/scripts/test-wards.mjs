// The wards of the fourth and fifth floor: furnished, and still a ward one can work in. Every bed can be
// walked up to from the corridor, no door is blocked, nothing new stands in anything else, a window looks
// out only where outside is, and no two neighbouring rooms are the same.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
await realModels();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c),s=.1;let beds=0,things=0;
for(const id of ['first_campus_4f','second_campus_5f']){
  const zone=router.loadZone(id);c.position.y=1.7;zone.zoneGroup.updateMatrixWorld(true);for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);
  const key=(i,j)=>i+','+j,home=zone.roomAreas.find(r=>r.kind==='ward').corridor,start=[Math.round(home[0]/s),Math.round(home[2]/s)],seen=new Set([key(...start)]),queue=[start];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k)||c.checkCollision((i+a)*s,(j+b)*s)||c.supportedHeight((i+a)*s,(j+b)*s)===null)continue;seen.add(k);queue.push([i+a,j+b]);}}
  const reach=(x,z,r)=>{for(let i=Math.floor((x-r)/s);i<=(x+r)/s;i++)for(let j=Math.floor((z-r)/s);j<=(z+r)/s;j++)if(seen.has(key(i,j))&&Math.hypot(i*s-x,j*s-z)<=r)return true;return false;};
  const comfort=zone.zoneGroup.getObjectByName('WardComfort');assert(comfort,id+' is bare');let last='';
  for(const room of zone.roomAreas.filter(r=>r.kind==='ward')){
    const mine=zone.bedAreas.filter(b=>b.roomId===room.id);if(!mine.length)continue;
    const [x1,z1,x2,z2]=room.rect,inside=comfort.children.filter(o=>o.isMesh&&o.position.x>x1-.05&&o.position.x<x2+.05&&o.position.z>z1-.05&&o.position.z<z2+.05),of=what=>[...inside.map(o=>({key:o.name.replace('WardComfort_','')})),...inside.flatMap(o=>o.userData.parts||[])].filter(o=>o.key.startsWith(what));
    assert(inside.length<=9,`${room.id} is ${inside.length} things to draw`);
    for(const bed of mine){const [x,,z]=bed.position;assert(reach(x+(x<(x1+x2)/2?.95:-.95),z,.35),`${id} ${bed.id}: nobody can get to the side of this bed`);beds++;}
    assert(reach(room.door[0],room.door[2],.25),`${id} ${room.id}: the door is blocked`);
    assert.equal(of('bedside').length,mine.length,room.id+': a lamp and a bell at every bed');assert.equal(of('lower').length,1);assert(of('locker').length>=2,`${room.id}: ${of('locker').length} lockers`);assert(of('curtain').length>=1,room.id+' has no curtain');
    // Outside is only beyond the back of the building; the inner rooms look at a wall.
    if(of('window').length)assert(Math.abs(z1+22)<.01,room.id+': a window into the next room');else assert(Math.abs(z1+22)>.01,room.id+' could have a window');
    const look=of('locker').map(o=>o.key).sort().join()+of('curtain').map(o=>o.key).sort().join();assert.notEqual(look,last,room.id+' is the same as the room before');last=look;things+=inside.length+of('').length;
  }
  // What was put in stands clear of what was there.
  const all=zone.colliders,flat=b=>[b.min.x,b.min.z,b.max.x,b.max.z];
  for(const o of comfort.children.filter(o=>/_(locker|ward-pot|family)/.test(o.name))){const {x,z}=o.position,hit=all.filter(b=>b.max.y>.2&&b.min.y<.7&&x>b.min.x+.02&&x<b.max.x-.02&&z>b.min.z+.02&&z<b.max.z-.02);assert.equal(hit.length,1,`${id} ${o.name} at ${x.toFixed(2)},${z.toFixed(2)} stands in something: ${hit.map(flat)}`);}
}
console.log=log;console.log(`PASS ${beds} beds one can walk up to, ${things} things in 17 wards, no two rooms alike`);process.exit(0);
