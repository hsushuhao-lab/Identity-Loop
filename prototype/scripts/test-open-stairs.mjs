import assert from 'node:assert/strict';
import * as THREE from 'three';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {CORE_ORIGINS} from '../src/world/shared/VerticalCore.js';
import {addTravelFixtures} from '../src/world/shared/TravelFixtures.js';

const ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>ctx})};
const router=new WorldRouter(new THREE.Scene()),titles=new Set();
for(const id of Object.keys(CORE_ORIGINS)){
  // Build the architecture alone. Clearance checks do not load a player or start a run.
  const zone=new router.zones[id](new THREE.Scene(),router.gf,{floor:Number(id.match(/_(\d)f/)?.[1]||5)});
  zone.build();
  addTravelFixtures(zone,id);
  zone.zoneGroup.updateMatrixWorld(true);
  const stairs=zone.zoneGroup.getObjectByName('OpenStairLanding');
  if(id==='first_campus_3f'||id==='first_campus_4f'){
    const sign=stairs.getObjectByName('StairConnectionStatus');
    assert.equal(sign.userData.message,id.endsWith('3f')?'請先從四樓接通':'按下選層接通三樓');
    assert(sign.visible&&sign.material.map.isCanvasTexture);
    zone.setStairConnected();
    assert.equal(sign.userData.message,'三、四樓已接通');
  }
  const point=(x,y,z)=>stairs.localToWorld(new THREE.Vector3(x,y,z));
  const walk=(x,z,w,d)=>{
    const swept=new THREE.Box3().setFromCenterAndSize(point(x,1,z),new THREE.Vector3(w,1.96,d));
    assert(!zone.colliders.some(b=>swept.intersectsBox(b)),id+' blocked passage');
  };
  if(id==='second_campus_2f'){
    walk(-1.33,1.08,3.54,.86);
    walk(0,1.59,.8,1.75);
  }else if(id.startsWith('first')){
    walk(0,2.64,4.32,1.06);
    walk(0,6.1,4.2,1.06);
  }else{
    walk(0,2.64,1.06,4.32);
    walk(-2.5,4.78,5.8,1.06);
  }
  const eye=point(0,1.7,1.58);
  for(const key of [id+'_stairs','STAIR_NOTE_'+id]){
    const targets=zone.interactables.filter(o=>o.userData?.id===key);
    assert.equal(targets.length,1,key);
    const data=targets[0].userData;
    if(data.type==='archive_document'){
      titles.add(data.documentTitle);
      assert.equal(data.pages.length,2);
    }else assert.equal(data.kind,'stairs');
    const ray=new THREE.Raycaster(eye,targets[0].getWorldPosition(new THREE.Vector3()).sub(eye).normalize(),0,2.1);
    const hit=ray.intersectObject(zone.zoneGroup,true).find(h=>h.object.visible&&h.object.material?.opacity!==0);
    assert(hit?.object===targets[0]||hit?.object.parent===targets[0],key+' occluded by '+hit?.object.name);
  }
}
assert.equal(titles.size,10);
console.log('PASS open landings: 10 unobstructed entrances, stair selectors and distinct readable notes');
