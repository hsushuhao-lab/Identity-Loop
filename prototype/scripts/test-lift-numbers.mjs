// The numbers in a lift are floors: on the buttons, on the keys, on the display, on the wall, in the plaque over
// the doors and in the floor of the hall, on every floor of both campuses.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const words=[];const context=new Proxy({measureText:t=>({width:t.length*20}),fillText:t=>words.push(String(t))},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {floorsPassed,floorName}=await import('../src/ui/UIManager.js'),{WorldRouter}=await import('../src/world/WorldRouter.js'),{FIRST_FLOORS,SECOND_FLOORS,LIFT_PANELS}=await import('../src/world/shared/WorldRoutes.js'),{serviceFloors}=await import('../src/story/OpenCase.js');
assert.deepEqual([1,8,-1,-2].map(floorName),['1F','8F','B1','B2']);
assert.deepEqual(floorsPassed(3,1),['3F','2F','1F']);assert.deepEqual(floorsPassed(1,-2),['1F','B1','B2'],'there is no floor 0');
assert.deepEqual(floorsPassed(4,8),['4F','5F','\u00a0','7F','8F'],'the sixth is dark');assert.deepEqual(floorsPassed(4,6),['4F','5F','6F'],'unless one goes there');assert.deepEqual(floorsPassed(8,5),['8F','7F','\u00a0','5F']);
assert.deepEqual(floorsPassed(1,5,'second_campus_5f'),['1F','2F','3F','4F','5F']);assert.deepEqual(floorsPassed(0,3),['3F'],'never from nowhere');
const router=new WorldRouter(new THREE.Scene(),new THREE.PerspectiveCamera(),null);let floors=0;
for(const [campus,list] of [['first',FIRST_FLOORS],['second',SECOND_FLOORS]])for(const n of list){
  const id=`${campus}_campus_${n}f`;words.length=0;const zone=router.loadZone(id);floors++;
  for(const d of router.floorDestinations('elevator')){assert(d.label.startsWith(d.floorNum+'F'),d.label);assert.equal(d.zoneId,`${campus}_campus_${d.floorNum}f`);assert.equal(d.spawn,`${campus}_${d.floorNum}f_lift`);}
  assert.equal(router.floorDestinations('elevator').length,list.length);assert(LIFT_PANELS[id]);
  assert(words.includes(n+'F 電梯'),`${id}: the plaque over the doors says ${words.filter(w=>/電梯$/.test(w))}`);assert(words.filter(w=>/^\d+F 電梯$/.test(w)).every(w=>w===n+'F 電梯'));
  assert(zone.zoneGroup.getObjectByName('LiftHallNumeral_floor')?words.includes(n+'F'):true,id+' has another number in its floor');
}
for(const f of serviceFloors)assert(f.label.startsWith(floorName(f.floorNum)),f.label);
console.log=log;console.log(`PASS every number in the lift is the floor it goes to, on ${floors} floors`);process.exit(0);
