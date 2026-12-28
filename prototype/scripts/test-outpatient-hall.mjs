import assert from 'node:assert/strict';
import * as THREE from 'three';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {CollisionFactory} from '../src/world/shared/CollisionFactory.js';
import {firstWorldSurface} from '../src/player/TapDestination.js';

// Build the complete dressed floor without a player or movement controller.
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,createElement:()=>({getContext:()=>context})};
const zone=new WorldRouter(new THREE.Scene(),new THREE.PerspectiveCamera(),null).loadZone('first_campus_1f');
// The things of the play room get their labels from the night's state, as they do in the game.
const {IdentityManager}=await import('../src/core/IdentityManager.js');zone.yellow.sync(IdentityManager.createForTest('LI'));
const root=zone.zoneGroup;
const clear=(label,x,z,x2=x,z2=z)=>{
  assert(CollisionFactory.testTraversal(zone.colliders,[x,1.4,z],[x2,1.4,z2],.32,48).passable,label);
};
clear('Cashier access behind all three stations',.05,7,5.95,7);
clear('Pass between the service counters',-1.65,-2.7,5.55,-2.7);
clear('Information staff side access',-2.4,1.2,-.72,1.2);clear('Round the garden to the records room',-2.4,-3.2,-5.2,-3.2);
clear('Entry to registration',1,-7.1,1,-1.1);
clear('Access to pharmacy dispensing bench',21.5,-6.45,21.5,-3.95);
clear('Clinic desk to examination bay',20.76,4.82,20.76,5.96);
for(const z of [-4,4]){
  const aisle=new THREE.Box3(new THREE.Vector3(12.5,.12,z-.6),new THREE.Vector3(19.2,1.9,z+.6));
  assert(!zone.colliders.some(box=>box.intersectsBox(aisle)),'Service entrance needs 1.2 m of clear width');
}
const info=root.getObjectByName('LobbyInformationDesk'),billing=root.getObjectByName('BillingWindows');
assert(info&&billing);
const windows=new THREE.Box3().setFromObject(billing);
assert(windows.max.z>7.6&&windows.max.z<7.8,'canopy must meet the back wall');
assert(Math.hypot(info.position.x-1,info.position.z)<.1,'central volunteer desk');
clear('Public aisle in front of billing',-3,3.6,8,3.6);
for(const [name,n] of [['LobbyInformationDesk',1],['BillingWindows',3]]){
  let keys=0;
  root.getObjectByName(name).traverse(o=>{if(o.name==='WorkstationKeyboardKeys')keys++;});
  assert.equal(keys,n,name+' workstations');
}
const surface=(origin,target)=>{
  const eye=new THREE.Vector3(...origin);
  return firstWorldSurface({navigationRoot:root,interactables:zone.interactables},new THREE.Raycaster(eye,target.clone().sub(eye).normalize(),0,2.5));
};
const checked=new Set();
for(const [prefix,x,z] of [
  ['1F_MAIN_DOOR',1,-6.5],['1F_DOCTOR_ROSTER',6.4,-5.9],['1F_SHOP_TAB',13.3,13.4],['1F_BLANK_LAMP',-20.3,4.7],['1F_PRAYER_BOOK',-21.3,1.3],['1F_RECORDS_INDEX',-17.7,-4.55],['call:desk',3,4],
  ['call:bag',8.25,-.3],['OPD_NIGHT_DISPENSER',6.72,4.22],['1F_INFO_MAP',1.59,-1.8],['staff:volunteer',1.24,-1.13],
  ['IDENTITY_GUARD_REFLECTION_PHOTO',-13.9,-3.6],['OLD_GUARD_POST',-10.2,-3.2],
  ['MEMORY_M7_GUARD_0217',-14.45,-2.35],
  ['first_campus_1f_elevator',-6.35,14.3],['first_campus_1f_elevator_leaf_-1',-8.56,13.8],['first_campus_1f_elevator_leaf_1',-7.44,13.8],
  ['FOUND_ITEM_first_campus_1f',-11.25,10.1],
  ['WATER_1F_LOBBY',-14.7,6.75],['DRINKS_first_campus_1f',11.95,5.9],['WATER_1F_CLINICS',6.29,-9.4],['CLINIC_VIEWER_03',11.9,-14.0],['MOMENT_SHOP_OVEN',13.3,13.75],['MOMENT_PRAYER_BOWL',-20.1,6.0],['MOMENT_RECORDS_SHELF',-20.6,-4.35],['MOMENT_KITCHEN_LINE',4.0,13.45],['MOMENT_MUSALLA_SHOES',-18.55,9.6],['MOMENT_MUSALLA_WATER',-17.68,9.45],['CHECKUP_SCALE',21.9,3.9],['CHECKUP_EYES',18.25,5.62],['CLINIC_XYLOPHONE_05',21.9,-12.1],['CLINIC_VIEWER_04',17.0,-14.6],['MOMENT_TRACER_02',7.7,-14.4],['MOMENT_SKELETON_04',15.4,-13.2],['1F_PLAY_BOOK',-10.55,-9.3],['PLAY_PICTURE',-6.65,-9.5],['TAG_1F',-7.88,-9.2],['PLAY_HIGH_SWITCH',-7.88,-9.2],['MOMENT_PLAY_THEATRE',-7.9,-14.0],['MOMENT_PLAY_HORSE',-13.5,-11.9],['MOMENT_DEPOT_BOX',-17.0,-14.5]
]){
  const o=zone.interactables.find(item=>item.userData.id.startsWith(prefix));
  assert(o,prefix);
  const id=o.userData.id;
  checked.add(id);
  clear(id+' viewing area',x,z);
  const hit=surface([x,1.7,z],new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()));
  if(id==='OLD_GUARD_POST'){
    // It is inactive until M7. Verify the geometry without enabling the quest.
    assert(o.getObjectById(hit.hit.object.id),'guard counter obscured');
  }else assert.equal(hit?.object?.userData.id,id,id+' obstructed by '+hit?.hit?.object.name);
}
// Inactive story hit boxes must be in front of the door/phone, without triggering the story.
for(const [id,x,z] of [['1F_HIDDEN_SERVICE_DOOR',-13.0,-6.4],['IDENTITY_GUARD_PHONE',-10.04,-4.41]]){
  clear(id,x,z);
  const target=zone.interactables.find(item=>item.userData.id===id);
  const eye=new THREE.Vector3(x,1.7,z);
  const aim=new THREE.Box3().setFromObject(target).getCenter(new THREE.Vector3());
  const hits=new THREE.Raycaster(eye,aim.sub(eye).normalize(),0,2.5).intersectObject(root,true);
  assert.equal(hits.find(h=>h.object===target||h.object.visible&&h.object.material.visible&&h.object.material.opacity>.5)?.object.name,target.name);
  checked.add(id);
}
// Optional exploration props: each needs a free standing spot in front of it and
// must be the first thing a ray from that spot meets.
for(const o of zone.interactables.filter(item=>['explore_prop','x17_trace','piano'].includes(item.userData.type))){
  const {id,type}=o.userData,w=o.getWorldPosition(new THREE.Vector3()),entry=o.userData.entry||{x:w.x,z:w.z,yaw:o.rotation.y};
  // Beside the stool of the piano, whichever way it is turned.
  const beside=type==='piano'?new THREE.Vector3(1,0,1.05).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())):new THREE.Vector3(Math.sin(entry.yaw)*.95,0,Math.cos(entry.yaw)*.95);
  const x=entry.x+beside.x,z=entry.z+beside.z;
  clear(id+' viewing area',x,z);
  const eye=new THREE.Vector3(x,1.7,z),box=new THREE.Box3().setFromObject(o),aim=new THREE.Vector3();
  let seen=false;
  for(const fx of [.5,.3,.7])for(const fy of [.5,.75,.25]){
    aim.set(box.min.x+(box.max.x-box.min.x)*fx,box.min.y+(box.max.y-box.min.y)*fy,box.min.z+(box.max.z-box.min.z)*fx);
    const hit=new THREE.Raycaster(eye,aim.sub(eye).normalize(),0,2.6).intersectObject(root,true)
      .find(h=>type==='piano'&&h.object===o||h.object.visible&&h.object.material.visible&&h.object.material.opacity>.3);
    if(hit&&(hit.object===o||hit.object.parent===o)){seen=true;break;}
  }
  assert(seen,id+' cannot be aimed at from in front');
  checked.add(id);
}
// The doors of the rooms are pressed in test-room-doors.mjs, every one of them from both sides; whoever is awake in the
// kitchen is spoken to in test-night-folk.mjs, and everybody else on the floor in test-crew.mjs.
assert.deepEqual(zone.interactables.filter(o=>o.userData.type!=='room_door'&&!/^(FOLK|CREW)_/.test(o.userData.id)&&!checked.has(o.userData.id)).map(o=>o.userData.id),[]);
const ray=new THREE.Raycaster();
function between(from,to){
  const eye=new THREE.Vector3(...from),target=new THREE.Vector3(...to);
  ray.far=eye.distanceTo(target)-.02;
  ray.set(eye,target.sub(eye).normalize());
  return ray.intersectObject(root,true).filter(h=>h.object.material.visible&&h.object.material.opacity>.4);
}
for(const x of [9.4,11.4,13.4])for(const z of [-2.25,0,2.25])
  assert(!between([x,1.22,z],[11.4,2.66,-5.62]).length,'Waiting room board hidden');
for(const x of [16.79,17.64])
  assert(!between([x,1.22,-.65],[19.66,2.48,-4]).length,'Pharmacy display hidden from bench');
for(const side of [-1,0,1]){
  const occlusion=between([15.15,1.65,4+side],[21.0,.95,6.8]);
  assert(occlusion.some(h=>h.object.name==='ConsultationCurtain'),'Exam couch visible from public lobby');
}
console.log('PASS lobby staff access, service stations, public documents, queue board and exam privacy');
