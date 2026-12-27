// Build each floor independently. No game session or player movement is involved.
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {preloadAssetNames} from '../src/art/AssetRegistry.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {installWitnesses,shoulderTap} from '../src/art/NightWitnesses.js';
import {installFloorWings} from '../src/art/WingRooms.js';
import {batchStaticWardBeds} from '../src/art/StaticWardBeds.js';
import {leads,signals,zones,serviceFloors} from '../src/story/OpenCase.js';

const context=new Proxy({measureText:t=>({width:String(t).length*12})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const events={};
global.document={querySelector:()=>null,addEventListener(n,f){(events[n]??=[]).push(f);},createElement:()=>({width:0,height:0,style:{},dataset:{},getContext:()=>context})};
const originalLoad=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){const b=readFileSync(new URL('../public'+url,import.meta.url));return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
try{await preloadAssetNames(['workDesk','officeChair','storageCabinet','hospitalBed','bench','printer','plant']);}finally{GLTFLoader.prototype.loadAsync=originalLoad;}

const scene=new T.Scene(),camera=new T.PerspectiveCamera(),router=new WorldRouter(scene,camera,null);
for(const [floor,id] of Object.entries(zones)){
  const z=new router.zones[id](scene,router.gf,{floor:Number(floor[1])||5});
  z.build();
  if(floor==='14'){batchStaticWardBeds(z);installFloorWings(z,id);}
  const blockers=[...z.colliders];
  const tick=installWitnesses(z,floor);
  tick(.016,new T.Vector3());
  if(floor==='14'){
    const batch=z.zoneGroup.getObjectByName('StaticWardBedBatches');
    // Static building-plan checks only. Keep the thresholds of the pantry and the speech room and all three work faces clear.
    for(const [x,depth,w,d] of [[8.2,5.25,1.9,1.1],[21.72,-13.3,1.9,1.1]]){
      const opening=new T.Box3().setFromCenterAndSize(new T.Vector3(x,1,depth),new T.Vector3(w,1.8,d));
      assert(!blockers.some(b=>b.intersectsBox(opening)),'4B threshold obstructed');
    }
    assert(!z.interactables.some(o=>o.userData.type==='ward4b_file'));
    const files=['phone','lift','cooler'].map(name=>z.zoneGroup.getObjectByName('Ward4B_'+name));
    for(const o of files){
      const v=new T.Vector3(0,0,1).applyQuaternion(o.quaternion);
      const origin=o.position.clone().addScaledVector(v,1.45);origin.y=1.35;
      assert(!blockers.some(b=>b.containsPoint(origin)),o.name+' blocked');
      const ray=new T.Raycaster(origin,v.negate(),0,2.1);
      const hit=ray.intersectObjects(z.zoneGroup.children,true).find(h=>h.object.visible);
      assert(hit&&(hit.object===o||hit.object.parent===o),'4B inspection face blocked: '+o.name);
    }
    assert.equal(batch.visible,false);
    z.keyedDoors.room_408.setClosed(false);
    tick(.016,new T.Vector3(),'bed');
    assert(batch.visible&&z.zoneGroup.getObjectByName('Ward408C_Witness').visible);
  }
  const service=serviceFloors.find(f=>f.key===floor);
  if(service)assert(z.interactables.some(o=>o.userData?.id===service.exit),id+' lacks a return lift');
  for(const l of leads.filter(l=>l.floor===floor)){
    const targets=z.interactables.filter(o=>o.userData?.interactable&&signals[l.id].includes(o.userData.id));
    assert(targets.length,l.id+' has no active target');
    for(const o of targets.filter(o=>o.name?.startsWith('NightWitness_'))){
      assert(!blockers.some(b=>b.containsPoint(o.position.clone().setY(1))),o.name+' inside a fixture');
    }
  }
  if(floor==='11'){
    const tap=shoulderTap(z,camera),hand=z.zoneGroup.children.at(-1);
    tap(.24);assert(hand.visible);
    tap(.8);assert(!hand.visible);
  }
  console.log('PASS',id);
  scene.clear();
}
