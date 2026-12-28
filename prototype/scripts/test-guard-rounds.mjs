// Wang moves: he walks on his own feet, does what a man does in twelve hours at a desk, stays behind it, and
// is in his place, facing whoever comes, before they have crossed the hall. node scripts/test-guard-rounds.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {inMetres} from '../src/art/ModelUnits.js';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};globalThis.ProgressEvent=class{};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {guardPerformance}=await import('../src/art/GuardPerformance.js'),{GuardRounds,PLACES,guardBody,legRig}=await import('../src/art/GuardRounds.js');
const seeded=n=>()=>{n=Math.imul(n,1664525)+1013904223>>>0;return n/4294967296;},DT=1/30;
// 1. Alone all night: he goes everywhere he has a reason to go to, and no farther.
const been=new Set(),done=new Set();let far=0,walked=0,longest=0,still=0;
for(let seed=1;seed<=4;seed++){
  const he=new GuardRounds(seeded(seed));let last=[he.x,he.z,he.yaw];
  for(let t=0;t<420;t+=DT){
    he.update(DT,false);far=Math.max(far,Math.hypot(he.x,he.z));if(he.act){been.add(he.place);done.add(he.act[0]);}
    const moved=Math.hypot(he.x-last[0],he.z-last[1]);assert(moved<=.03,'he slid '+moved);assert(Math.abs(Math.atan2(Math.sin(he.yaw-last[2]),Math.cos(he.yaw-last[2])))<.12,'he snapped round');
    // Nothing at all happening is what the player complained of.
    still=moved>1e-5||he.act||Math.abs(he.yaw-last[2])>1e-5?0:still+DT;longest=Math.max(longest,still);last=[he.x,he.z,he.yaw];
  }
  walked+=he.walked;
}
assert.deepEqual([...been].sort(),Object.keys(PLACES).sort());assert(done.size>=7,[...done].join());assert(far<1.75,'he wanders off: '+far);assert(walked/4>25,'he walked '+(walked/4).toFixed(0)+' m in seven minutes');assert(longest<3.6,'he stands like a post for '+longest.toFixed(1)+' s');
// 2. Somebody comes, whatever he was doing: back at his place, facing the desk, and he stays there.
let slowest=0;
for(let seed=1;seed<=60;seed++){
  const he=new GuardRounds(seeded(seed*7));for(let t=0;t<20+seed*2.3;t+=DT)he.update(DT,false);
  let t=0;while(t<12&&(Math.hypot(he.x,he.z)>.02||Math.abs(he.yaw)>.06)){he.update(DT,true);t+=DT;}slowest=Math.max(slowest,t);
  for(let k=0;k<40;k+=DT){he.update(DT,true);assert(Math.hypot(he.x,he.z)<.02&&Math.abs(he.yaw)<.06,'he walks away from somebody');assert(!he.act||he.act[0]==='tea');}
}
assert(slowest<4.4,'he keeps people waiting '+slowest.toFixed(1)+' s');
// 3. The floor he walks on is there and is free, on the way too.
const {realModels}=await import('./real-models.mjs');await realModels();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c),zone=router.loadZone('first_campus_1f'),post=zone.guardPostObject;post.updateWorldMatrix(true,true);
const place=new THREE.Object3D();place.position.set(.16,.005,-.87);place.rotation.y=.08;post.add(place);place.updateWorldMatrix(true,false);const desk=new THREE.Box3().setFromObject(post),v=new THREE.Vector3();
for(const [name,{x,z}] of Object.entries(PLACES))for(let k=0;k<=1;k+=.1){
  place.localToWorld(v.set(x*k,0,z*k));const hit=zone.colliders.find(b=>!b.isEmpty()&&b.max.y>.2&&b.min.y<1.6&&v.x>b.min.x-.16&&v.x<b.max.x+.16&&v.z>b.min.z-.16&&v.z<b.max.z+.16&&!(b.max.y<1.2&&b.min.x<-11&&b.min.z<3));
  assert(!hit,`${name}: he walks into ${hit&&[...hit.min.toArray(),...hit.max.toArray()].map(n=>n.toFixed(1))}`);
}
// 4. The body: at rest it is the body it was; walking, one sole is always on the floor and none under it.
const bytes=readFileSync(new URL('../public/assets/remaster/guard.glb',import.meta.url)),end=20+bytes.readUInt32LE(12),gltf=JSON.parse(bytes.subarray(20,end));
gltf.materials=gltf.materials.map(()=>({}));delete gltf.images;delete gltf.textures;gltf.buffers[0].uri='data:application/octet-stream;base64,'+bytes.subarray(end+8).toString('base64');
const {scene,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(JSON.stringify(gltf),''),mesh=scene.getObjectByName('NightGuard_OnDuty'),before=[];inMetres(scene);scene.updateMatrixWorld(true);
const count=mesh.geometry.attributes.position.count,skin=i=>mesh.getVertexPosition(i,v).clone();for(let i=0;i<count;i+=7)before.push(skin(i));
legRig(mesh);assert.equal(legRig(mesh),mesh.skeleton,'once is enough');scene.updateMatrixWorld(true);mesh.skeleton.update();
for(let i=0,k=0;i<count;i+=7,k++)assert(skin(i).distanceTo(before[k])<.002,'the legs moved him '+skin(i).distanceTo(before[k]));
const perform=guardPerformance(scene,animations),body=guardBody(scene),he=new GuardRounds(()=>.5),visitor=new THREE.Vector3(0,1.6,9),low=[];
for(let i=0;i<count;i++)if(mesh.geometry.attributes.position.getY(i)<.09)low.push(i);
const sole=()=>{scene.updateMatrixWorld(true);mesh.skeleton.update();const y={R:9,L:9};for(const i of low){const p=skin(i);const s=mesh.geometry.attributes.position.getX(i)<0?'R':'L';y[s]=Math.min(y[s],p.y);}return y;};
let reach=0;Object.assign(he,{speed:.62});for(let k=0;k<30;k++){perform(DT,visitor,false,'',false,'');body(he,DT);}
for(let phase=0;phase<Math.PI*2;phase+=.2){he.phase=phase;perform(DT,visitor,false,'',false,'');body(he,DT);const {R,L}=sole(),floor=Math.min(R,L);assert(Math.abs(floor)<.045,`at ${phase.toFixed(1)} his lower foot is at ${floor.toFixed(3)}`);reach=Math.max(reach,Math.abs(scene.getObjectByName('FootR').getWorldPosition(new THREE.Vector3()).z-scene.getObjectByName('FootL').getWorldPosition(new THREE.Vector3()).z));}
assert(reach>.32,'he shuffles: '+reach.toFixed(2)+' m a step');
// 5. The cup reaches his lips, and is nowhere else.
const cup=scene.getObjectByName('Guard_TeaCup'),jaw=scene.getObjectByName('Jaw');Object.assign(he,{speed:0,act:['tea',5.6]});
let nearest=9;for(let t=0;t<5.6;t+=DT){he.time=t;perform(DT,visitor,false,'',false,'');body(he,DT);scene.updateMatrixWorld(true);if(!cup.visible)continue;const a=cup.getWorldPosition(new THREE.Vector3()),b=jaw.getWorldPosition(new THREE.Vector3());b.z+=.10;nearest=Math.min(nearest,a.distanceTo(b));}
assert(nearest<.16,'the cup stays '+nearest.toFixed(2)+' m from his mouth');he.act=['ledger',6];he.time=2;body(he,DT);assert.equal(cup.visible,false);
console.log=say;console.log(`PASS ${been.size} places, ${done.size} things to do, ${(walked/4).toFixed(0)} m in seven minutes; back at the desk within ${slowest.toFixed(1)} s; ${reach.toFixed(2)} m between his feet`);process.exit(0);
