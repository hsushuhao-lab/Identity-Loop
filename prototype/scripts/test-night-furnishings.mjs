import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {FPSController} from '../src/player/FPSController.js';
import {preloadAssetNames} from '../src/art/AssetRegistry.js';
import {HospitalSimulation} from '../src/core/HospitalSimulation.js';
import {EchoSurvey} from '../src/optional/EchoSurvey.js';
import {buildNightWear} from '../src/art/NightWear.js';
import {buildNightLitter} from '../src/art/NightLitter.js';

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
// The recording job hangs in the service corridor only after the fan there is settled.
router.hospitalSimulation.data.sideCase.outcome='verify';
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

function checkWallDisplays(root){
  const walls=[],objects=[],displays=[];
  root.traverseVisible(o=>{
    if(!o.isMesh||o.isInstancedMesh||
      [o.material].flat().every(mat=>mat.visible===false||mat.transparent&&mat.opacity<.75))return;
    o.geometry.computeBoundingBox();
    const bounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
    if(bounds.min.y>4||bounds.max.y<.3)return;
    objects.push({o,bounds});
    if(o.userData.wallpaper)walls.push(o);
    const {width,height}=o.geometry.parameters||{};
    if(o.geometry.type==='PlaneGeometry'&&!o.material.transparent&&width>=.12&&height>=.045&&
      (o.material.map||/EraPosterFace|MemoryEvidenceFace|IDENTITY_FLOOR_PHOTO|IdentityHistoryGroupPhoto/.test(o.name))){
      const normal=o.getWorldDirection(new THREE.Vector3());
      if(Math.abs(normal.y)>.18)return;
      displays.push({o,normal,point:(u,v)=>o.localToWorld(new THREE.Vector3(u*width,v*height,0))});
    }
    if(o.material.name==='hospital/framed-night-print'){
      const p=o.geometry.attributes.position,normal=o.geometry.attributes.normal;
      for(let i=0;i<p.count;i+=4){
        const vector=k=>new THREE.Vector3().fromBufferAttribute(p,i+k).applyMatrix4(o.matrixWorld);
        const a=vector(0),right=vector(1).sub(a),down=vector(2).sub(a);
        displays.push({o,normal:new THREE.Vector3().fromBufferAttribute(normal,i).transformDirection(o.matrixWorld),
          point:(u,v)=>a.clone().addScaledVector(right,u+.5).addScaledVector(down,.5-v)});
      }
    }
  });
  const ray=new THREE.Raycaster(),cases=[];
  const grid=[-.47,-.38,-.25,-.12,0,.12,.25,.38,.47];
  for(const {o,normal,point} of displays){
    const center=point(0,0),front=normal.clone().negate();
    ray.set(center.clone().addScaledVector(normal,-.002),front);ray.far=.33;
    if(!ray.intersectObjects(walls,false).length)continue;
    const scan=new THREE.Box3().setFromPoints([point(-.5,-.5),point(.5,.5),point(-.5,-.5).addScaledVector(normal,.8),point(.5,.5).addScaledVector(normal,.8)]);
    const candidates=objects.filter(item=>item.o!==o&&item.bounds.intersectsBox(scan)).map(item=>item.o);
    const blockers=new Set();
    ray.far=.791;
    for(const u of grid)for(const v of grid){
      ray.set(point(u,v).addScaledVector(normal,.8),front);
      const hit=ray.intersectObjects(candidates,false)[0];
      if(hit)blockers.add(hit.object.name||hit.object.parent.name||hit.object.geometry.type);
    }
    cases.push({face:o.name||o.parent.name,center:center.toArray().map(v=>+v.toFixed(3)),blockers:[...blockers]});
  }
  return cases;
}

const failures=[];
const oldPlacements={
  first_campus_1f:['queue',17.8,-.35,-1,o=>o.name==='EraPosterFace/poster_01_restraint_sop'],
  ward_service_annex:['peg',5.89,5.05,-1,o=>o.parent.name==='EchoSurvey_LocalTestClock'&&o.position.y<0],
  first_campus_3f:['files',-21.89,8.9,1,o=>o.name==='MemoryEvidenceFace/M1_ADMIN_DUTY_PHOTO'],
  first_campus_4f:['files',-11.89,1,1,o=>o.parent.children.some(n=>n.userData.id==='HOSPITAL_ANNEX_ENTRY')],
  second_campus_1f:['files',74.35,-7.8,0,o=>o.parent.name==='Plaque_EXIT_山側環山步道出口']
};
let itemCount=0,faceCount=0,wearCount=0,scrapCount=0;
const wallDisplays={};
const sampleWear=new THREE.MeshStandardMaterial();
for(const zoneId of Object.keys(router.zones)){
  const zone=router.loadZone(zoneId),root=zone.zoneGroup,items=[],faces=[];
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
    assert(target);
    const y=target.parent.position.y;
    // The real mountain exit sign was also moved after the monitor obscured it.
    if(zoneId==='second_campus_1f'){target.parent.position.y=1.8;target.parent.updateWorldMatrix(true,true);}
    const obscured=covers(old,target);
    target.parent.position.y=y;target.parent.updateWorldMatrix(true,true);
    assert(obscured,zoneId+' historical placement should obscure the original text');
  }
  wallDisplays[zoneId]=checkWallDisplays(root);
  for(const face of wallDisplays[zoneId].filter(item=>item.blockers.length)){
    failures.push(zoneId+' '+face.face+' '+face.center+' covered by '+face.blockers.join(', '));
  }
  const wear=buildNightWear(zone,zoneId,sampleWear);
  assert(wear?.userData.wearPatches?.length>=2,zoneId+' needs at least two supported wear patches');
  assert(!zone.interactables.includes(wear));
  const hits=[];
  wear.raycast(new THREE.Raycaster(),hits);
  assert.equal(hits.length,0);
  wearCount+=wear.userData.wearPatches.length;
  const scraps=buildNightLitter(zone,zoneId)?.userData.scrapSupports;
  assert(scraps?.length>=5,zoneId+' needs floor-supported scraps');
  for(const {position:[,y],floor} of scraps)assert(y-floor>0&&y-floor<.002);
  scrapCount+=scraps.length;
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(wallDisplays,null,2));
assert.deepEqual(failures,[]);
const wallCount=Object.values(wallDisplays).reduce((count,zone)=>count+zone.length,0);
console.log('PASS',Object.keys(router.zones).length,'zones,',itemCount,'furnishings,',faceCount,'readable faces,',
  wallCount,'wall displays with 81 clearance probes each,',wearCount,'supported wear patches and',scrapCount,'floor scraps;',
  Object.keys(oldPlacements).length,'historical obstructions detected');
