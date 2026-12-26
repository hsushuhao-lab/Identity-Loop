import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {preloadAssetNames} from './src/art/AssetRegistry.js';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {WorldRouter} from './src/world/WorldRouter.js';
import {FPSController} from './src/player/FPSController.js';

global.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))})})};
// Mirror production's essential-model readiness before measuring workstation bounds.
const originalLoad=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){
  const bytes=readFileSync(new URL('./public'+url,import.meta.url));
  return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
};
try{await preloadAssetNames(['officeChair','workDesk','storageCabinet','hospitalBed','bench','printer','plant']);}
finally{GLTFLoader.prototype.loadAsync=originalLoad;}

const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),r=new WorldRouter(scene,camera,c);
const zone=r.loadZone('second_campus_5f');
const outer=zone.accessDoors.second_ward,inner=zone.accessDoors.second_ward_inner,bypass=zone.accessDoors.second_ward_glass,stationWard=zone.accessDoors.second_station_ward;
for(const d of [outer,inner,bypass,stationWard])assert(d?.closed);

c.teleport(72,1.7,3.2);
function walk(x,z){for(let i=0;i<3500;i++){
 const dx=x-c.position.x,dz=z-c.position.z,d=Math.hypot(dx,dz);if(d<.025)return;
 const before=c.position.clone();c.moveWithCollision(dx/d*Math.min(.04,d),dz/d*Math.min(.04,d));
 assert(c.position.distanceTo(before)>.001,`Ward route blocked ${c.position.toArray()} -> ${x},${z}`);
 }throw Error(`Route exhausted -> ${x},${z}`);}

zone.setWardGateClosed(false);walk(72,1);

// Straight through second iron gate enters nursing station.
zone.setInnerWardGateClosed(false);walk(72,-3.2);
const wx=stationWard.root.position.x,wz=stationWard.root.position.z;
walk(wx,wz+1.1);stationWard.setClosed(false);walk(wx,wz-1.2);
assert.equal(zone.station.facesRoom,'506');

// Return to vestibule, then right-turn / left-turn through glass bypass directly into ward.
walk(wx,wz+1.1);walk(72,-3.2);walk(72,1);walk(78,1);
const gx=bypass.root.position.x,gz=bypass.root.position.z;
walk(gx,gz+1.0);bypass.setClosed(false);walk(gx,gz-1.2);walk(78,-6);walk(78,-12);

// A patient room is closed by default and becomes traversable only after opening.
const room509=zone.roomAreas.find(room=>room.id==='509'),roomDoor=zone.keyedDoors[room509.accessDoorId];
assert.equal(room509.doorType,'knob');assert(roomDoor?.closed);roomDoor.setClosed(false);
walk(room509.corridor[0],room509.corridor[2]);walk(room509.point[0],room509.point[2]);

// Up to each cart from the room and from its end: one stops before it, not in it. Nothing stands before the
// lit call plate, from the first cart to the way out. Then leave down the aisle.
for(const [floor,x] of [['first_campus_4f',0],['second_campus_5f',72]]){
 const ward=r.loadZone(floor);
 for(const z of [-2.15,-1.20]){ // the carts stand side by side along the east wall, their fronts at 3.77
   c.teleport(x+2.7,1.7,z);assert(!c.checkCollision(c.position.x,c.position.z));
   for(let n=0;n<45;n++)c.moveWithCollision(.05,0);
   const gap=x+3.77-c.position.x;
   assert(gap>.22&&gap<.33, // the same distance as lengthwise below: .58 m of floor less .25 to .36 walked
     floor+' cart at '+z+' stops at '+gap);
 }
 for(const direction of [-1,1]){
   c.teleport(x+4.08,1.7,-3.15);
   assert(!c.checkCollision(c.position.x,c.position.z));
   for(let n=0;n<45;n++)c.moveWithCollision(0,.05*direction);
   const travel=direction*(c.position.z+3.15);
   if(direction>0)assert(travel>.25&&travel<.36,floor+' cart stop at '+travel);
   else assert(travel>2.2,floor+' something stands before the call plate, '+travel+' m on');
   walk(x+1.45,-3.15);
 }
 walk(x,-3.15);
 if(floor==='first_campus_4f'){
   const exit=ward.accessDoors.first_station_ward,door=ward.keyedDoors.room_408;
   assert(exit.closed&&door.closed);
   walk(0,-5.18);walk(4,-5.18);walk(4,-7.55);
   exit.setClosed(false);walk(4,-9.5);walk(5.65,-9);
   assert(c.checkCollision(7,-9));
   door.toggle(c.position);
   walk(8.7,-9);walk(9.28,-7.7);
 }
}

// The same coverage must work with rotated, scaled and nested old furniture.
for(const [id,fixtures] of Object.entries({
 first_campus_1f:['ArtAsset/storageCabinet'],
 first_campus_2f:['ER_MedicationCabinet_A','ER_RecordCabinet_B','ER_MedicationCart','ER_TreatmentSupply_A','ER_TreatmentSupply_B','ER_TreatmentCart_A','ER_TreatmentCart_B'],
 first_campus_3f:['ArtAsset/storageCabinet','ArchiveShelf_W1'],
 second_campus_1f:['Second1F_GuardStorage'],
 second_campus_2f:['Second2F_DoctorShelf'],
 phantom_6f:['Floor6_MedicationCart','Floor6_CrashCart'],
 b2_archive:['ArtAsset/storageCabinet','B2_ArchiveShelf_A','B2_ArchiveShelf_B']
})){
 const z=r.loadZone(id);
 for(const name of fixtures){
   const objects=z.zoneGroup.getObjectsByProperty('name',name);
   assert(objects.length,id+' missing '+name);
   for(const obj of objects){
     const bounds=new THREE.Box3().setFromObject(obj);
     const p=bounds.getCenter(new THREE.Vector3());
     assert(z.colliders.some(box=>box.containsPoint(p)),id+' no collider for '+name);
     assert(c.checkCollision(p.x,p.z),id+' can walk through '+name);
   }
 }
}
r.activeZoneInstance.cleanup();
console.log('WARD CIRCULATION V5.2 PASS: outer gate -> vestibule -> station route toward 506; alternate glass bypass -> ward');
