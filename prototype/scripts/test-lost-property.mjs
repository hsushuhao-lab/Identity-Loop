import assert from 'node:assert/strict';
import * as THREE from 'three';
import {CORE_ORIGINS} from '../src/world/shared/VerticalCore.js';
import {dressLanding} from '../src/art/LiftLanding.js';
import {buildWardArchive} from '../src/art/WardArchive.js';
import {wardPantry} from '../src/art/WardPantry.js';
import {GeometryFactory} from '../src/world/shared/GeometryFactory.js';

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
  // Two things nobody came back for bear on 0217: the engineer's child, and car 094.
  if(!['first_campus_1f','b1_dispatch_hub'].includes(id)){
    assert(!box,id+' still has a lost-property box');
    assert(!zone.interactables.some(o=>o.userData?.type==='archive_document'),id+' landing still has a paper to read');
    continue;
  }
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
assert.equal(names.size,2);
const zone={zoneGroup:new THREE.Group(),colliders:[],interactables:[],walkables:[],gf:new GeometryFactory()};
zone.gf.buildWall(zone.zoneGroup,zone.colliders,8,1.6,6,.22,3.2,8); // the lift hall, which the pantry opens on
buildWardArchive(zone,{rect(){},line(){},cut(){}});assert.deepEqual(zone.interactables,[]);wardPantry(zone);
assert.deepEqual(zone.interactables.map(o=>o.userData.id),['WING_4F_TRAYS'],'the old ward files are gone; only the meal trolley is left to look at');
assert.doesNotMatch(labels.join('\n'),/4B|舊四樓/);
for(const text of ['家屬等候區','餐具清洗間','家屬電話','配膳室','配藥室','電梯廳・病房','停 用'])assert(labels.includes(text),text);
assert.doesNotMatch(labels.join('\n'),/2018|撤 稿|剪報|退藥盤|請勿代答/);
console.log('PASS 2 lost-property records, 11 bare landings, landing fixture clearances and direct interaction rays');
