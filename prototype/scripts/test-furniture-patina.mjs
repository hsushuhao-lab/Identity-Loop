import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {FPSController} from '../src/player/FPSController.js';
import {preloadAssetNames} from '../src/art/AssetRegistry.js';
import {HospitalSimulation} from '../src/core/HospitalSimulation.js';
import {EchoSurvey} from '../src/optional/EchoSurvey.js';
import {wearFurniture,wearDoor316} from '../src/art/FurniturePatina.js';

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

let shared,marks=0;
const misses=[];
function check(root,layer,id){
  assert(layer,id);
  assert.equal(layer.material,shared??=layer.material);
  assert.equal(layer.material.depthWrite,false);
  const surfaces=[];
  root.updateMatrixWorld(true);
  root.traverseVisible(o=>{if(o.isMesh&&o!==layer&&!o.isInstancedMesh)surfaces.push(o);});
  const {position,normal}=layer.geometry.attributes;
  const ray=new THREE.Raycaster();
  ray.far=.002;
  for(let i=0;i<position.count;i+=4){
    const points=Array.from({length:4},(_,j)=>new THREE.Vector3().fromBufferAttribute(position,i+j));
    const mid=points[0].clone().lerp(points[2],.5);
    const dir=new THREE.Vector3().fromBufferAttribute(normal,i).negate();
    marks++;
    for(const pt of [...points,mid]){
      const origin=pt.clone().lerp(mid,.03).addScaledVector(dir,-.00008);
      ray.set(origin,dir);
      assert.equal(ray.intersectObject(layer).length,0);
      if(!ray.intersectObjects(surfaces,false).length){
        misses.push([id,i/4,mid.toArray().map(x=>x.toFixed(3)),pt.toArray().map(x=>x.toFixed(3))]);
        break;
      }
    }
  }
}

for(const id of Object.keys(router.zones)){
  const zone=router.loadZone(id);
  const layer=wearFurniture(zone,id);
  if(['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','second_campus_5f'].includes(id))assert(layer,id);
  if(layer)check(zone.zoneGroup,layer,id);
}

// Load just the GLB geometry without decoding the production images.
const b=readFileSync(new URL('../public/assets/remaster/room316.glb',import.meta.url));
const end=20+b.readUInt32LE(12);
const gltf=JSON.parse(b.subarray(20,end));
gltf.materials=gltf.materials.map(()=>({}));
delete gltf.images;delete gltf.textures;
gltf.buffers[0].uri='data:application/octet-stream;base64,'+b.subarray(end+8).toString('base64');
globalThis.ProgressEvent=class{};
const gl=await new GLTFLoader().parseAsync(JSON.stringify(gltf),'');
const panel=gl.scene.getObjectByName('Door316');
panel.removeFromParent();panel.position.setScalar(0);
check(panel,wearDoor316(panel),'316');
assert.deepEqual(misses,[]);
console.log('PASS',marks,'supported furniture details, shared material, no click occlusion');
