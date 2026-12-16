import assert from 'node:assert/strict';
import * as THREE from 'three';
import {CORE_ORIGINS} from '../src/world/shared/VerticalCore.js';
import {dressLanding} from '../src/art/LiftLanding.js';
import {buildWardArchive} from '../src/art/WardArchive.js';

const labels=[];
const ctx=new Proxy({fillText:title=>labels.push(title),createRadialGradient:()=>({addColorStop(){}})},{get:(obj,key)=>obj[key]||(()=>{})});
global.document={createElement:()=>({getContext:()=>ctx})};
const names=new Set();
for(const id of [...Object.keys(CORE_ORIGINS),'b1_dispatch_hub','b2_archive','phantom_6f']){
  const zoneGroup=new THREE.Group();
  const zone={zoneGroup,interactables:[],colliders:[]};
  if(CORE_ORIGINS[id])zone.verticalCore={root:zoneGroup,origin:CORE_ORIGINS[id]};
  dressLanding(zone,id);
  zoneGroup.updateMatrixWorld(true);
  const box=zoneGroup.getObjectByName('LostProperty');
  assert.equal(box.userData.id,'FOUND_ITEM_'+id);
  assert(zone.interactables.includes(box));
  assert.equal(box.userData.pages.length,2);
  names.add(box.userData.documentTitle);
  const bounds=new THREE.Box3().setFromObject(box);
  assert(!zone.colliders.some(b=>bounds.intersectsBox(b)),id);
  const aim=box.getWorldPosition(new THREE.Vector3());
  const from=box.localToWorld(new THREE.Vector3(0,.1,1.6));
  const ray=new THREE.Raycaster(from,aim.sub(from).normalize(),0,2);
  assert.equal(ray.intersectObjects(zone.interactables,false)[0]?.object,box,id);
}
assert.equal(names.size,13);
const zone={zoneGroup:new THREE.Group(),colliders:[],interactables:[],gf:{materials:{},buildFloor(){},buildCeiling(){},buildCeilingLight(){}}};
buildWardArchive(zone,{rect(){},line(){},cut(){}});
assert.deepEqual(zone.interactables.map(o=>o.userData.id),['4b:news','4b:lift','4b:cooler']);
assert.doesNotMatch(labels.join('\n'),/4B|舊四樓/);
for(const text of ['四樓病房・家屬區','家屬室','← 病房・護理站','撤 稿','MH-2018-09','退藥盤・停電處理單'])assert(labels.includes(text),text);
console.log('PASS 13 distinct lost-property records, landing fixture clearances and direct interaction rays');
