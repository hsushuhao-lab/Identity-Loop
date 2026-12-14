// Build each floor independently. No game session or player movement is involved.
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {preloadAssetNames} from '../src/art/AssetRegistry.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {installWitnesses,shoulderTap} from '../src/art/NightWitnesses.js';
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
  if(floor==='14')batchStaticWardBeds(z);
  const blockers=[...z.colliders];
  const tick=installWitnesses(z,floor);
  tick(.016,new T.Vector3());
  if(floor==='14'){
    const batch=z.zoneGroup.getObjectByName('StaticWardBedBatches');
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
