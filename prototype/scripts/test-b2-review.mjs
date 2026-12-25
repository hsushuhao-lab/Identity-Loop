import assert from 'node:assert/strict';
import * as THREE from 'three';
import {B2Archive} from '../src/world/zones/B2Archive.js';
import {GeometryFactory} from '../src/world/shared/GeometryFactory.js';
import {firstWorldSurface} from '../src/player/TapDestination.js';

const ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,createElement:()=>({getContext:()=>ctx})};
const zone=new B2Archive(new THREE.Scene(),new GeometryFactory()).build();
zone.zoneGroup.updateMatrixWorld(true);
const aisle=new THREE.Box3(new THREE.Vector3(.1,.1,-11.65),new THREE.Vector3(11.7,2,-10.35));
assert(!zone.colliders.some(box=>box.intersectsBox(aisle)),'Review room entry obstructed');
assert(zone.walkables.some(mesh=>new THREE.Box3().setFromObject(mesh).expandByScalar(.001).containsPoint(new THREE.Vector3(11,0,-11))));
for(const [id,x,z] of [
  ['B2_ARCHIVE_TERMINAL',0,-11],['B2_ONE_WAY_EXIT',.65,-.5],
  ['B2_FINAL_TERMINAL',11,-11],['B2_CARBON_COPY',8.6,-11.8],['B2_NAME_STAMP',8.6,-10.2]
]){
  const target=zone.interactables.find(o=>o.userData.id===id);
  assert(target,id);
  const eye=new THREE.Vector3(x,1.7,z);
  const aim=new THREE.Box3().setFromObject(target).getCenter(new THREE.Vector3());
  const hit=firstWorldSurface({navigationRoot:zone.zoneGroup,interactables:zone.interactables},new THREE.Raycaster(eye,aim.sub(eye).normalize(),0,2.5));
  assert.equal(hit?.object?.userData.id,id,id+' blocked');
  if(id==='B2_FINAL_TERMINAL'){
    assert.equal(target.userData.type,'archive_document');
    assert.match(target.userData.pages.join(''),/1998[\s\S]*底聯/);
    assert.doesNotMatch(target.userData.pages.join('')+target.userData.documentTitle,/2018|四樓病房|雙案/,'one night, one roster');
  }
}
zone.cleanup();
console.log('B2 review room, evidence and original terminal/exit clear');
