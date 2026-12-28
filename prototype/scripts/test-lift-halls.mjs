// Stepping out of a lift: each hall is furnished on both sides, keeps a straight
// clear way from the lift to the ward or corridor, and nobody has to squeeze past.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const {CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js');
const {foyerDepth}=await import('../src/world/shared/FloorSkeleton.js');
const camera=new THREE.PerspectiveCamera(),scene=new THREE.Scene(),controller=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,controller);
const open=(x,z)=>!controller.checkCollision(x,z)&&controller.supportedHeight(x,z)!==null;
let widestAll=0;
for(const id of ['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f']){
  // Where there is no gate the hall goes on to the glass, and is asked the same as far as that.
  const deep=foyerDepth(id),zone=router.loadZone(id),[cx,cz]=CORE_ORIGINS[id],hall=zone.verticalCore.root.getObjectByName('LiftLanding');
  const sides=hall.children.filter(o=>o.name.startsWith('LiftHall_'));
  assert.equal(sides.length,2,id+' furnishes both sides');
  assert.equal(hall.children.filter(o=>o.name==='LiftHallPillar').length,2,id+' pillars');
  assert(hall.getObjectByName('LiftHallNumeral_floor'),id+' floor number');
  // On the third floor the wall of the meeting rooms lies straight ahead; there one goes round its corner, into the passage to the library.
  const round=id==='first_campus_3f';
  for(let z=3;z>=-3.3-(round?0:deep);z-=.1)for(const x of [-.7,0,.7])assert(open(cx+x,cz+z),`${id}: the way out of the lift is blocked at ${x},${z.toFixed(1)}`);
  if(round){for(let x=0;x<=5.5;x+=.1)for(const z of [-1.4,-1.65,-1.9])assert(open(cx+x,cz+z),`${id}: the way to the passage is blocked at ${x.toFixed(1)},${z}`);for(let z=-3;z>=-3.3-deep;z-=.1)for(const x of [4.1,4.8,5.5])assert(open(cx+x,cz+z),`${id}: the passage is blocked at ${x},${z.toFixed(1)}`);}
  // Walk all round both islands and into each corner of the hall.
  const reach=new Set(),todo=[[0,15]],key=(i,j)=>i+','+j;
  while(todo.length){const [i,j]=todo.pop();if(Math.abs(i)>39||j>19||j<-18||reach.has(key(i,j))||!open(cx+i*.2,cz+j*.2))continue;reach.add(key(i,j));for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])todo.push([i+a,j+b]);}
  for(const side of [-1,1])for(const z of [-1.7,1.9])assert([0,1,2,3,4].some(n=>[0,1,-1].some(m=>reach.has(key(side*(34-n),Math.round(z/.2)+m)))),`${id}: cannot get behind the ${side<0?'left':'right'} island at ${z}`);
  let widest=0;
  for(let x=-7;x<=7;x+=.25)for(let z=-3-deep;z<=3;z+=.25){
    let room=Math.min(7.9-Math.abs(x),3.9-z,3.9+deep+z);
    for(const b of zone.colliders)if(b.max.y>.3&&b.min.y<1.6)room=Math.min(room,Math.hypot(Math.max(b.min.x-cx-x,0,cx+x-b.max.x),Math.max(b.min.z-cz-z,0,cz+z-b.max.z)));
    widest=Math.max(widest,room);
  }
  assert(widest<2.75,`${id}: ${(widest*2).toFixed(1)} m of bare floor`);widestAll=Math.max(widestAll,widest);
}
console.log(`PASS 8 lift halls furnished on both sides, clear way out, widest bare floor ${(widestAll*2).toFixed(1)} m`);
process.exit(0);
