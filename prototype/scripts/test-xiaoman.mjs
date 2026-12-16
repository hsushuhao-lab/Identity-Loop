import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera,Vector3} from 'three';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {FPSController} from '../src/player/FPSController.js';
import {addRestingGuard,postWitness} from '../src/art/NightWitnesses.js';
import {people} from '../src/story/NightInterviews.js';
import {nightEntries} from '../src/story/NightPromises.js';
import {setKeepsakes} from '../src/art/XiaomanKeepsakes.js';
import {keepsakes,readKeepsake,answerKeepsake,clueKey,memoryKey} from '../src/story/XiaomanKeepsakes.js';

let current;
const store={getItem:()=>current,setItem:(_,value)=>{current=value;}};
const m=IdentityManager.createForTest('LI',store);
const seed=m.runSave.runSeed;
const miss=(m,id)=>answerKeepsake(m,id,(keepsakes[id].right+1)%3);
assert.equal(miss(m,'clerk').reply,'「小滿不是這樣說的」');
assert.equal(miss(m,'er').reply,'「這樣小滿會不開心」');
const resumed=new IdentityManager(store);
assert.equal(resumed.runSave.runSeed,seed);
assert(answerKeepsake(resumed,'er',keepsakes.er.right).correct);
assert.equal(miss(resumed,'er'),undefined);
assert.equal(miss(resumed,'cleaner').reply,'「小滿要來了」');
assert.equal(miss(resumed,'log').visit,true);
assert.equal(resumed.runSave.xiaomanMistakes,4);
assert(!resumed.runSave.evidence['rule:rollcall']);
for(const id of ['clerk','watch','log'])assert(answerKeepsake(resumed,id,keepsakes[id].right).correct);
assert(resumed.runSave.evidence['rule:homecoming']);
assert.equal(resumed.currentRouteStep,'M1');
assert.equal(resumed.runSave.currentRouteStep,0);
assert.equal(resumed.runSave.m1HandoffCheckpoint,null);
resumed.startNewRun({restart:true});
assert(!resumed.runSave.xiaomanMistakes);
assert(!resumed.runSave.evidence['rule:homecoming']);
console.log('PASS wrong answers 1–4, cross-character save, single-credit memories, reset');

const ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={addEventListener(){},querySelector:()=>null,createElement:()=>({getContext:()=>ctx})};
const floors=new Set(Object.values(keepsakes).map(k=>k.floor));
for(const floor of floors){
 const camera=new PerspectiveCamera(68,1.6,.05,100);
 const c=new FPSController(camera,{addEventListener(){}},[],[]);
 const zone=new WorldRouter(new Scene(),camera,c).loadZone(floor);
 if(people[floor])postWitness(zone,floor,0);
 if(floor==='second_campus_2f')addRestingGuard(zone);
 const before=zone.colliders.length;
 setKeepsakes(zone,floor,m.runSave);
 setKeepsakes(zone,floor,m.runSave);
 const ids=Object.keys(keepsakes).filter(id=>keepsakes[id].floor===floor);
 assert.equal(zone.keepsakes.length,ids.length,floor);
 assert.equal(zone.colliders.length,before);
 zone.zoneGroup.updateMatrixWorld(true);
 for(const id of ids){
   const item=zone.interactables.find(o=>o.userData?.keeper===id);
   const at=item.getWorldPosition(new Vector3());
   at.y+=.11;
   let visible=0;
   for(let i=0;i<12;i++){
     const x=at.x+1.31*Math.cos(i*Math.PI/6),z=at.z+1.31*Math.sin(i*Math.PI/6);
     if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;
     c.teleport(x,1.7,z);camera.lookAt(at);c.updateRaycast();
     if(c.currentInteractable===item.userData)visible++;
   }
   console.log('item',id,at.toArray(),visible);
   assert(visible,id+' unreachable');
   readKeepsake(m,id);
   assert(nightEntries(m.runSave.evidence).some(entry=>entry.id===clueKey(id)));
   assert.equal(keepsakes[id].answers.length,3);
   assert(keepsakes[id].answers[keepsakes[id].right]);
   assert(!m.runSave.evidence[memoryKey(id)]);
 }
}
console.log('PASS nine physical items and journal hints');
