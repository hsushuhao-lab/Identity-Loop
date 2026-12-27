import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {preloadAssetNames} from '../src/art/AssetRegistry.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {FPSController} from '../src/player/FPSController.js';

const ctx=new Proxy({measureText:text=>({width:text.length*18})},{
  get:(obj,key)=>obj[key]||(()=>({addColorStop(){}}))
});
globalThis.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>ctx})};
const load=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=function(url){
  const bytes=readFileSync(new URL('../public'+url,import.meta.url));
  return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
};
try{
  await preloadAssetNames(['officeChair','workDesk','storageCabinet','hospitalBed','bench','printer','plant']);
}finally{GLTFLoader.prototype.loadAsync=load;}
const camera=new THREE.PerspectiveCamera(68,16/10);
const player=new FPSController(camera,{addEventListener(){}},[],[],[]);
const router=new WorldRouter(new THREE.Scene(),camera,player);
const bounds=object=>new THREE.Box3().setFromObject(object,true);
const reports={};

const shots={
  first_campus_2f:[
    ['exam',[3.47,5.49],[3.46,1.44,8.23]],
    ['office',[11.28,-6.65],[13,1.22,-8.62]],
    ['treatment',[4.94,-7.91],[3.5,1.18,-9.00]]
  ],
  first_campus_1f:[
    ['reception',[1.90,-4.90],[2,1.20,-1.41]],
    ['waiting',[8.05,-2.32],[11.90,.87,.65]]
  ],
  second_campus_1f:[
    ['hillside-desk',[73.72,-1.93],[73.92,1.25,-4.50]],
    ['patrol-board',[68.90,-5.50],[67.55,1.60,-7.70]],
    ['hillside-corridor',[73.60,-9.05],[76.60,2.35,-10.05]]
  ]
};

const close=(a,b,label)=>assert(Math.abs(a-b)<.003,label+': '+a+' / '+b);
function obscuredSamples(root,view,face){
  const [, [x,z],aim]=view;
  const eye=new THREE.Vector3(x,1.7,z);
  camera.position.copy(eye);
  camera.lookAt(...aim);
  camera.updateMatrixWorld(true);
  const local=face.geometry.parameters;
  const ray=new THREE.Raycaster();
  const solids=[];
  root.traverseVisible(object=>{
    if(object.isMesh&&object!==face&&!object.material.transparent)solids.push(object);
  });
  const blocked=[];
  const samples=[-.44,-.30,-.15,0,.15,.30,.44];
  for(const u of samples)for(const v of samples){
    const target=face.localToWorld(new THREE.Vector3(u*local.width,v*local.height,0));
    const screen=target.clone().project(camera);
    assert(Math.abs(screen.x)<1&&Math.abs(screen.y)<1,face.parent.name+' must be in view');
    const direction=target.clone().sub(eye);
    ray.far=direction.length()-.003;
    ray.set(eye,direction.normalize());
    const hit=ray.intersectObjects(solids,false)[0];
    if(hit)blocked.push(hit.object);
  }
  return blocked;
}
for(const [zoneId,views] of Object.entries(shots)){
  const zone=router.loadZone(zoneId),root=zone.zoneGroup;
  root.updateMatrixWorld(true);
  const get=name=>{
    const object=root.getObjectByName(name);
    assert(object,zoneId+' misses '+name);
    return object;
  };
  const contact=[],clearSigns=[];
  const supported=(name,height)=>{
    const box=bounds(get(name));
    close(box.min.y,height,name);
    contact.push({name,supportHeight:height,bottom:box.min.y});
    return box;
  };
  if(zoneId==='first_campus_2f'){
    supported('ER_ExamChair',0);
    const wash=supported('ER_TreatmentWashStation',0);
    assert(wash.max.x>wash.min.x);
    assert(!root.getObjectByName('ER_WASH_LOG'),'the rinse sheet has nothing to say about the night');
    const examLedge=get('ER_ExamLedge'),ledge=bounds(examLedge);
    assert(ledge.min.z<8.30&&ledge.max.z>=8.30,'exam ledge enters the actual rear wall');
    const office=bounds(get('ER_OfficeChartingDetails'));
    assert(office.min.x>=12&&office.max.x<=14.02&&office.min.z>=-9.0&&office.max.z<=-8.05,
      'the lamp, papers and cabinet stay on the existing work desk');
    // One notice hangs here, about a patient without a name. The rest are gone.
    get('ER_TreatmentWallRail');
    for(const gone of ['01_restraint_sop','03_doppelganger_delusion','05_derealization_dissociation'])
      assert(!root.getObjectByName('EraPosterFace/poster_'+gone),gone);
    for(const [posterId,perspective] of [
      ['poster_08_er_jane_doe_triage',views.find(([name])=>name==='exam')]
    ]){
      const face=get('EraPosterFace/'+posterId);
      const [,[x,z]]=perspective;
      assert(player.supportedHeight(x,z)!==null&&!player.checkCollision(x,z),'invalid poster viewpoint '+posterId);
      const blocked=obscuredSamples(root,perspective,face);
      assert.equal(blocked.length,0,face.name+' blocked by '+blocked.map(o=>o.name||o.parent.name));
      clearSigns.push({name:face.name,nowBlocked:0,samples:49});
    }
    const examAt=examLedge.position.x,examWidth=examLedge.scale.x;
    examLedge.position.x=3.46;examLedge.scale.x=1;examLedge.updateMatrixWorld(true);
    const examFace=get('EraPosterFace/poster_08_er_jane_doe_triage');
    const oldExam=obscuredSamples(root,views[0],examFace).filter(mesh=>mesh===examLedge).length;
    assert(oldExam>0,'old exam ledge must reproduce the photographed poster obstruction');
    examLedge.position.x=examAt;examLedge.scale.x=examWidth;examLedge.updateMatrixWorld(true);
    clearSigns.find(sign=>sign.name===examFace.name).previousBlocked=oldExam;
  }else if(zoneId==='first_campus_1f'){
    assert(!root.getObjectByName('FIRST_1F_REGISTRATION_SLIP'));
    supported('First1F_WaitingSeatRow',0);
    const rows=[];
    root.traverse(mesh=>{if(mesh.name==='First1F_WaitingSeatRow')rows.push(mesh);});
    assert.equal(rows.length,3);
    assert(rows.every(row=>row.geometry===rows[0].geometry));
    const bumper=bounds(get('First1F_WaitingWallBumper'));
    close(bumper.max.z,7.8,'bumper must touch actual lobby wall');
  }else{
    supported('Second1F_IdentityBlackCoffee',1.18);
    supported('Second1F_IdentityGuardLogbook',1.18);
    supported('Second1F_GuardPhotoAlbum',1.18);
    const board=bounds(get('Second1F_PatrolKeyBoard'));
    assert(board.min.z<=-7.8&&board.max.z>-7.8,'patrol key board mounts into south wall');
    const sign=get('Plaque_EXIT_山側環山步道出口'),surface=sign.children.find(o=>o.material?.map);
    const monitor=get('Second1F_DeskCCTV');
    // It hangs in the corridor to the hillside door now, and is read on the way there from the hall. Where it hung before,
    // over the guard's desk, the monitor stood in front of it.
    const view=views.find(([name])=>name==='hillside-desk'),way=views.find(([name])=>name==='hillside-corridor');
    assert(player.supportedHeight(...way[1])!==null&&!player.checkCollision(...way[1]),'one can stand where the exit sign is read');
    assert.equal(obscuredSamples(root,way,surface).length,0,'exit sign must be clear from the lobby-side approach');
    const hung=sign.position.clone();
    sign.position.set(74.5,1.8,-7.78);sign.updateMatrixWorld(true);
    const before=obscuredSamples(root,view,surface).filter(mesh=>mesh.parent===monitor).length;
    assert(before>0,'original exit sign must reproduce the photographed monitor obstruction');
    sign.position.copy(hung);sign.updateMatrixWorld(true);
    clearSigns.push({name:sign.name,previousBlocked:before,nowBlocked:0,samples:49});
  }
  reports[zoneId]={contact,clearSigns,shots:views.map(([name,[x,z],aim])=>{
    const floor=player.supportedHeight(x,z);
    assert(floor!==null,name+' needs actual floor support');
    close(floor,0,name+' at floor level');
    assert(!player.checkCollision(x,z),name+' stumbles into furniture');
    return {name,eye:[x,1.7,z],aim};
  })};
}
const output=process.argv[2];
if(output){
  mkdirSync(dirname(output),{recursive:true});
  writeFileSync(output,JSON.stringify(reports,null,2));
}
console.log('PASS supported furnishings, clear capture positions, the ER notice and the hillside exit sign; 2 historical obstructions reproduced');
