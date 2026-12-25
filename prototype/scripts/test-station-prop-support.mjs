import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {preloadAssetNames} from '../src/art/AssetRegistry.js';
import {HospitalSimulation} from '../src/core/HospitalSimulation.js';
import {FPSController} from '../src/player/FPSController.js';
import {WorldRouter} from '../src/world/WorldRouter.js';

const context=new Proxy({measureText:text=>({width:text.length*18})},{
  get:(object,key)=>object[key]||(()=>({addColorStop(){}}))
});
globalThis.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context})};
const load=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=function(url){
  const bytes=readFileSync(new URL('../public'+url,import.meta.url));
  return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
};
try{await preloadAssetNames(['officeChair','workDesk','storageCabinet','hospitalBed','bench','printer','plant']);}
finally{GLTFLoader.prototype.loadAsync=load;}

const camera=new THREE.PerspectiveCamera(68,16/10);
const player=new FPSController(camera,{addEventListener(){}},[],[],[]);
const router=new WorldRouter(new THREE.Scene(),camera,player);
router.hospitalSimulation=new HospitalSimulation({runKey:'station-support'});
const bounds=object=>new THREE.Box3().setFromObject(object,true);
const down=new THREE.Vector3(0,-1,0),ray=new THREE.Raycaster();
const failures=[];
let supportCount=0;

function seated(item,support,label){
  assert(item&&support,label);
  const box=bounds(item),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  for(const [u,v] of [[0,0],[-.3,-.3],[-.3,.3],[.3,-.3],[.3,.3]]){
    ray.set(new THREE.Vector3(center.x+u*size.x,box.min.y+.20,center.z+v*size.z),down);
    const hit=ray.intersectObject(support,true)[0];
    const gap=hit?box.min.y-hit.point.y:null;
    if(gap===null||Math.abs(gap)>.0015)failures.push(`${label}: ${gap===null?'beyond the support':`${(gap*100).toFixed(2)} cm off its support`}`);
    supportCount++;
  }
}

function reachable(object,aim=bounds(object).getCenter(new THREE.Vector3())){
  for(const distance of [.75,1.10,1.45,1.8,2.15])for(let i=0;i<20;i++){
    const direction=i*Math.PI/10,x=aim.x+Math.cos(direction)*distance,z=aim.z+Math.sin(direction)*distance;
    if(player.checkCollision(x,z)||player.supportedHeight(x,z)===null)continue;
    player.teleport(x,1.7,z);
    const delta=aim.clone().sub(player.position);
    player.yaw=Math.atan2(-delta.x,-delta.z);
    player.pitch=Math.atan2(delta.y,Math.hypot(delta.x,delta.z));
    player.updateCameraRotation();camera.updateMatrixWorld(true);player.updateRaycast();
    if(player.currentInteractable?.id===object.userData.id)return true;
  }
  return false;
}

for(const [floor,station] of [['first_campus_4f','first_station'],['second_campus_5f','second_station']]){
  const zone=router.loadZone(floor),root=zone.zoneGroup;
  root.updateMatrixWorld(true);
  const find=name=>root.getObjectByName(name);
  const worktop=letter=>zone.workstations.find(w=>w.id===station+'_'+letter).desk.getObjectByName('Laminate_worktop');
  const prop=name=>find('ClinicalProp_'+station+'_'+name);
  for(const letter of 'ABCD'){
    const {screen}=zone.workstations.find(w=>w.id===station+'_'+letter);
    for(const index of [0,4,6,8,11,14,17])seated(screen.children[index],worktop(letter),`${floor} desk ${letter}, item ${index}`);
    seated(screen.getObjectByName('WorkstationKeyboardKeys'),screen.children[4],`${floor} desk ${letter} keyboard caps`);
  }
  for(const item of find('FourF_StationDesktopSet').children.filter(o=>o.name))seated(item,worktop('A'),`${floor} ${item.name}`);
  seated(find('ArtAsset/printer'),worktop('D'),floor+' printer');
  seated(find(floor==='first_campus_4f'?'NightFurnishing_Ward4F_HandoffTray':'NightFurnishing_Ward5F_EnvelopeTray'),worktop('C'),floor+' document tray');
  const key=find(floor==='first_campus_4f'?'Identity4F_WardSpareKey':'IdentitySecond5F_ConsultSpareKey');
  for(const [index,part] of key.children.entries())seated(part,worktop('A'),`${floor} key set part ${index}`);

  assert.equal(key.userData.interactable,false,'inactive loan at '+floor);
  key.userData.interactable=true;
  assert(reachable(key,key.localToWorld(new THREE.Vector3(-.046,.015,.15))),'key blade out of reach at '+floor);
  key.userData.interactable=false;

  const cart=prop('medication_cart'),tray=prop('syringe_tray'),treatment=prop('treatment_cart');
  for(const [label,item,parent] of [['syringe tray',tray,cart],['pressure monitor',prop('bp_device'),treatment],['pulse oximeter',prop('pulse_oximeter'),treatment]]){
    if(item.parent!==parent)failures.push(`${floor} ${label} must move with its cart`);
    seated(item,parent.children[1],floor+' '+label);
  }
  for(const bottle of cart.children.filter(o=>o.geometry?.type==='CylinderGeometry'&&o.geometry.parameters.height===.12))seated(bottle,cart.children[1],floor+' medicine bottle');
  for(const index of [1,3,5])seated(tray.children[index],tray.children[0],floor+' syringe barrel');
  for(const parent of [cart,treatment]){
    seated(parent.children[1],parent.children[0],floor+' cart deck');
    for(const wheel of parent.children.slice(5,9))if(Math.abs(bounds(wheel).min.y)>.0015)failures.push(`${floor} cart wheel is above the floor`);
  }
  const iv=prop('iv_pole'),bag=prop('iv_bag');
  seated(iv.children[0],iv.children[1],floor+' IV pole base');
  if(bag.parent!==iv||!bounds(bag.children[2]??bag).intersectsBox(bounds(iv.children[3])))failures.push(`${floor} IV bag is detached from its hook`);

  if(floor==='first_campus_4f'){
    for(const [name,letter] of [['Bed33_AssignmentForm','A'],['Bed33_HIS409Sheet','B']]){
      const item=find(name);
      seated(item,worktop(letter),name);
      if(!reachable(item))failures.push(`${name} cannot be selected from the aisle`);
    }
    const cartHit=find('First4F_ClinicalCartInteraction');
    cartHit.userData.interactable=true;
    if(!reachable(cartHit))failures.push('The clinical cart cannot be selected from the aisle');
    const shelf=find('HospitalSystems_EquipmentShelf').children[0];
    seated(find('HospitalCase_ReturnReceipt'),shelf,'equipment shelf receipt');
    for(const [id,index] of [['HOSPITAL_TERMINAL',2],['HOSPITAL_PHONE',0],['HospitalSystems_BadgeReader',0]]){
      const reader=id==='HospitalSystems_BadgeReader',item=reader?find(id):zone.interactables.find(o=>o.userData.id===id);
      seated(item.children[index],shelf,id);
      if(reader)assert(!item.userData.interactable,'the reader is only part of the shelf');
      else if(!reachable(item))failures.push(`${id} cannot be selected from the aisle`);
    }
  }else{
    const order=find('SecondCampus_ChestTreatmentOrder');
    seated(order,worktop('B'),'5F treatment order');
    if(!reachable(order))failures.push('5F treatment order cannot be selected from the aisle');
  }
}

assert.deepEqual([...new Set(failures)],[]);
console.log(`PASS ward desktops and cart cargo, ${supportCount} real surface samples; records, clinical cart and shelf devices remain selectable.`);
