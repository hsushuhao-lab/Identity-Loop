import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {FPSController} from '../src/player/FPSController.js';
import {preloadAssetNames} from '../src/art/AssetRegistry.js';
import {HospitalSimulation} from '../src/core/HospitalSimulation.js';
import {EchoSurvey} from '../src/optional/EchoSurvey.js';

// Production meshes, dimensions and transforms, with no GPU or image downloads.
const paint=new Proxy({measureText:t=>({width:t.length*20})},{get:(obj,key)=>obj[key]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>paint})};
const load=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=function(url){
  const b=readFileSync(new URL('../public'+url,import.meta.url));
  return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
};
try{await preloadAssetNames(['officeChair','workDesk','storageCabinet','hospitalBed','bench','printer','plant']);}
finally{GLTFLoader.prototype.loadAsync=load;}
const camera=new THREE.PerspectiveCamera();
const router=new WorldRouter(new THREE.Scene(),camera,new FPSController(camera,{addEventListener(){}},[],[],[]));
router.hospitalSimulation=new HospitalSimulation({storage:null,runKey:'furnishing-test'});
router.echoSurvey=new EchoSurvey({storage:null,runKey:'furnishing-test'});

function readable(mesh){
  if(!mesh.isMesh)return false;
  for(let p=mesh.parent;p;p=p.parent)if(p.userData.furnishingKind)return false;
  if(mesh.name.startsWith('EraPosterFace/'))return true;
  if(mesh.geometry.type==='CircleGeometry')return mesh.parent.name==='EchoSurvey_LocalTestClock'||
    (mesh.parent.name==='ArtRoot_3F_316'&&mesh.geometry.parameters.radius===.30);
  return mesh.geometry.type==='PlaneGeometry'&&mesh.material.map?.isCanvasTexture&&!mesh.material.transparent&&
    Math.abs(mesh.getWorldDirection(new THREE.Vector3()).y)<.2;
}

// Test the space immediately in front of the readable face, along its own
// normal. Only actual triangles can hide letters; the empty gap above a shelf
// and objects behind a partition must not be treated as solid.
function covers(item,face){
  face.geometry.computeBoundingBox();
  const prism=face.geometry.boundingBox.clone();
  prism.min.z=.0005;prism.max.z=.70/face.getWorldScale(new THREE.Vector3()).z;
  if(!new THREE.Box3().setFromObject(item).intersectsBox(prism.clone().applyMatrix4(face.matrixWorld)))return false;
  const inverse=face.matrixWorld.clone().invert(),tri=new THREE.Triangle();
  let covered=false;
  item.traverseVisible(mesh=>{
    if(covered||!mesh.isMesh||mesh.material.transparent)return;
    const g=mesh.geometry,mat=new THREE.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld);
    const point=(i,out)=>out.fromBufferAttribute(g.attributes.position,g.index?g.index.getX(i):i).applyMatrix4(mat);
    for(let i=0;i<(g.index?.count??g.attributes.position.count);i+=3){
      point(i,tri.a);point(i+1,tri.b);point(i+2,tri.c);
      if(prism.intersectsTriangle(tri)){covered=true;return;}
    }
  });
  return covered;
}

const failures=[];
const oldPlacements={
  first_campus_1f:['queue',17.8,-.35,-1,o=>o.name==='EraPosterFace/poster_01_restraint_sop'],
  ward_service_annex:['peg',5.89,5.05,-1,o=>o.parent.name==='EchoSurvey_LocalTestClock'&&o.position.y<0],
  first_campus_3f:['files',-21.89,8.9,1,o=>o.name==='MemoryEvidenceFace/M1_ADMIN_DUTY_PHOTO'],
  first_campus_4f:['files',-11.89,1,1,o=>o.parent.children.some(n=>n.userData.id==='HOSPITAL_ANNEX_ENTRY')],
  second_campus_1f:['files',74.35,-7.8,0,o=>o.parent.name==='Plaque_EXIT_山側環山步道出口']
};
let itemCount=0,faceCount=0;
for(const zoneId of Object.keys(router.zones)){
  const root=router.loadZone(zoneId).zoneGroup,items=[],faces=[];
  root.updateWorldMatrix(true,true);
  root.traverseVisible(mesh=>{
    if(mesh.userData.furnishingKind)items.push(mesh);
    if(readable(mesh))faces.push(mesh);
  });
  assert(items.length&&faces.length,zoneId+' needs furnishings and readable fixtures');
  itemCount+=items.length;faceCount+=faces.length;
  for(const item of items)for(const face of faces)if(covers(item,face)){
    failures.push(zoneId+' '+item.name+' covers '+(face.name||face.parent.name)+' at '+face.getWorldPosition(new THREE.Vector3()).toArray().map(v=>v.toFixed(2)));
  }
  if(oldPlacements[zoneId]){
    const [kind,x,z,turn,match]=oldPlacements[zoneId];
    const old=items.find(o=>o.userData.furnishingKind===kind).clone();
    old.position.set(x,0,z);old.rotation.y=turn*Math.PI/2;old.updateMatrixWorld(true);
    const target=faces.find(match);
    assert(target&&covers(old,target),zoneId+' historical placement should obscure the original text');
  }
}
assert.deepEqual(failures,[]);
console.log('PASS',Object.keys(router.zones).length,'zones,',itemCount,'furnishings and',faceCount,'readable faces;',Object.keys(oldPlacements).length,'historical obstructions detected');
