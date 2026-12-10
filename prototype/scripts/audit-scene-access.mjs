// Offline scene audit, using the same THREE meshes, colliders and walkables as play.
// node scripts/audit-scene-access.mjs <output.json> [zoneId ...]
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {preloadAssetNames} from '../src/art/AssetRegistry.js';
import {HospitalSimulation} from '../src/core/HospitalSimulation.js';
import {EchoSurvey} from '../src/optional/EchoSurvey.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {FPSController} from '../src/player/FPSController.js';
import {pickTapDestination} from '../src/player/TapDestination.js';

const ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>ctx})};
const orig=GLTFLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){
  const bytes=readFileSync(new URL('../public'+url,import.meta.url));
  return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
};
try{await preloadAssetNames(['officeChair','workDesk','storageCabinet','hospitalBed','bench','printer','plant']);}
finally{GLTFLoader.prototype.loadAsync=orig;}
const camera=new T.PerspectiveCamera(), controller=new FPSController(camera,{addEventListener(){}},[],[],[]);
const router=new WorldRouter(new T.Scene(),camera,controller);
router.hospitalSimulation=new HospitalSimulation({storage:null,runKey:'scene-audit'});
router.echoSurvey=new EchoSurvey({storage:null,runKey:'scene-audit'});
const [out='qa-results/scene-access/latest.json',...selected]=process.argv.slice(2);
const records={};
const round=v=>v.toArray().map(n=>+n.toFixed(6));
const V=(x,y,z)=>new T.Vector3(x,y,z);
const ray=new T.Raycaster();
const label=o=>o?.userData?.id||o?.name||o?.geometry?.type||o?.type;
function bounds(o){
  if(o.isInstancedMesh){o.computeBoundingBox();return o.boundingBox.clone().applyMatrix4(o.matrixWorld);}
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  return o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
}
function indexZone(zone){
  const cells=new Map(),objects=new Set(zone.interactables.filter(o=>o.isObject3D&&o.userData.interactable));
  zone.zoneGroup.traverseVisible(o=>{
    if(!o.isMesh)return;
    let owner=o;
    while(owner&&!objects.has(owner))owner=owner.parent;
    const mats=[o.material].flat();
    if(!owner&&!mats.some(m=>m?.visible!==false&&(!m.transparent||m.opacity>.01)))return;
    const box=bounds(o),entry={o,owner,box};
    // All gameplay takes place close to standing height.
    if(box.max.y<-.5||box.min.y>8)return;
    for(let x=Math.floor(box.min.x/4);x<=Math.floor(box.max.x/4);x++)
      for(let z=Math.floor(box.min.z/4);z<=Math.floor(box.max.z/4);z++){
        const key=x+','+z;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(entry);
      }
  });
  return function first(origin,end,exclude,physicalOnly=false){
    const delta=end.clone().sub(origin),dist=delta.length();
    ray.set(origin,delta.normalize());ray.far=dist+.015;
    const entries=new Set();
    for(let x=Math.floor(Math.min(origin.x,end.x)/4);x<=Math.floor(Math.max(origin.x,end.x)/4);x++)
      for(let z=Math.floor(Math.min(origin.z,end.z)/4);z<=Math.floor(Math.max(origin.z,end.z)/4);z++)
        for(const e of cells.get(x+','+z)||[])entries.add(e);
    const hits=[];
    for(const e of entries){
      if(exclude?.(e.o)||!ray.ray.intersectsBox(e.box))continue;
      if(physicalOnly&&![e.o.material].flat().some(m=>m?.visible!==false&&(!m.transparent||m.opacity>.01)))continue;
      const h=ray.intersectObject(e.o,false)[0];
      if(h)hits.push({h,owner:e.owner});
    }
    hits.sort((a,b)=>a.h.distance-b.h.distance);
    return hits[0];
  };
}
function getStand(x,z){
  const h=controller.supportedHeight(x,z);
  if(h===null||controller.checkCollision(x,z))return null;
  return V(x,h+controller.eyeHeight,z);
}
// Flood from the normal zone arrival, on supported ground at player radius.
// A second pass allows the local doors to be opened. It does not unlock them
// in the game or assert a particular identity is entitled to enter.
function reachableFrom(spawn){
  const step=.30,grid=new Set(),queue=[];
  const walkables=controller.walkables,tiles=new Map();
  for(const w of walkables){
    const b=bounds(w);
    for(let x=Math.floor((b.min.x-.4)/3);x<=Math.floor((b.max.x+.4)/3);x++)
      for(let z=Math.floor((b.min.z-.4)/3);z<=Math.floor((b.max.z+.4)/3);z++){
        const key=x+','+z;if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(w);
      }
  }
  const explored=new Set();
  function visit(ix,iz){
    const key=ix+','+iz;if(explored.has(key))return;
    explored.add(key);
    const x=spawn.x+ix*step,z=spawn.z+iz*step;
    controller.walkables=tiles.get(Math.floor(x/3)+','+Math.floor(z/3))||[];
    if(!getStand(x,z))return;
    queue.push([ix,iz]);grid.add(key);
  }
  visit(0,0);
  for(let i=0;i<queue.length;i++){
    const [x,z]=queue[i];
    visit(x+1,z);visit(x-1,z);visit(x,z+1);visit(x,z-1);
  }
  controller.walkables=walkables;
  return p=>grid.has(Math.round((p.x-spawn.x)/step)+','+Math.round((p.z-spawn.z)/step));
}
function inspect(o,first,reachable=()=>true){
  if(!o.isObject3D){
    const {x,z}=o.position||{};
    for(const radius of [0,.4,.8,1.1])for(let a=0;a<12;a++){
      if(radius>(o.radius??1.5))break;
      const p=getStand(x+radius*Math.cos(a*Math.PI/6),z+radius*Math.sin(a*Math.PI/6));
      if(p&&reachable(p))return {mode:'proximity',stand:round(p)};
    }
    return {mode:'no-proximity-stand'};
  }
  for(let a=o;a;a=a.parent)if(!a.visible)return {mode:'hidden'};
  const b=new T.Box3().setFromObject(o),center=b.getCenter(V()),size=b.getSize(V());
  const aims=[center];
  for(const f of [-.44,.44])for(const axis of ['x','y','z']){
    if(size[axis]<.06)continue;
    const pt=center.clone();pt[axis]+=size[axis]*f;aims.push(pt);
  }
  const blocked=new Map();
  for(const radius of [.8,1.5,2.5,3.8])for(let a=0;a<16;a++){
    const p=getStand(center.x+radius*Math.cos(a*Math.PI/8),center.z+radius*Math.sin(a*Math.PI/8));
    if(!p||!reachable(p))continue;
    for(const aim of aims){
      if(p.distanceTo(aim)>4.5||Math.abs(aim.y-p.y)>Math.hypot(aim.x-p.x,aim.z-p.z)*4)continue;
      const hit=first(p,aim);
      if(hit?.owner===o)return {mode:'visible',stand:round(p),aim:round(hit.h.point)};
      if(hit?.owner?.userData===o.userData)return {mode:'shared-action',stand:round(p),aim:round(hit.h.point)};
      if(hit){const name=label(hit.owner)||label(hit.h.object.parent)||label(hit.h.object);blocked.set(name,(blocked.get(name)||0)+1);}
    }
  }
  return {mode:'unresolved',center:round(center),size:round(size),blockers:[...blocked].sort((a,b)=>b[1]-a[1]).slice(0,3)};
}
// A six-face contact probe for named set pieces. Compound furniture is checked as a
// unit (e.g. chair feet, cabinet legs). Direction records distinguish a floor base
// from a wall bracket or overhead hanger. Unresolved probes require source review.
function supportAudit(zone,first){
  const checks=[];
  zone.zoneGroup.traverseVisible(o=>{
    if(!o.name||!/(artasset\/|bed|cart|chair|desk|bench|cabinet|cctv|monitor|locker|phone|album|photo|roster|lamp|frame|guardpost|ivstand|clipboard|logbook|workstation|flask|rail|plaque|sign|door|window|print|picture|joinery|shelf|painting|galler)/i.test(o.name))return;
    for(let ancestor=o.parent;ancestor;ancestor=ancestor.parent)if(ancestor.name.startsWith('ArtAsset/'))return;
    if(/sensor|hitbox|interaction|_hit$|_glow|_screen|target|spawn/i.test(o.name)||o.isLight)return;
    const b=new T.Box3().setFromObject(o);
    if(b.isEmpty()||b.min.y>4||b.max.y<0)return;
    const center=b.getCenter(V()),size=b.getSize(V());
    if(Math.max(size.x,size.z)>10)return;
    const self=m=>{for(let n=m;n;n=n.parent)if(n===o)return true;return false;};
    const contact={name:o.name,center:round(center),mode:'review'};
    for(const [axis,side,type] of [['y',-1,'base'],['z',1,'side'],['z',-1,'side'],['x',1,'side'],['x',-1,'side'],['y',1,'overhead']]){
      const other=['x','y','z'].filter(k=>k!==axis);
      for(const u of [0,-.35,.35,-.49,.49])for(const v of [0,-.35,.35,-.49,.49]){
        const origin=center.clone();origin[axis]=b[side<0?'min':'max'][axis]-side*.018;
        origin[other[0]]+=size[other[0]]*u;origin[other[1]]+=size[other[1]]*v;
        const end=origin.clone();end[axis]+=side*.055;
        const hit=first(origin,end,self,true)||first(end,origin,self,true);
        if(hit){contact.mode=type;contact.support=label(hit.h.object)||label(hit.h.object.parent);break;}
      }
      if(contact.mode!=='review')break;
    }
    if(contact.mode==='review'){
      const nearby=[];
      for(const axis of ['x','y','z'])for(const side of [-1,1]){
        const origin=center.clone();origin[axis]=b[side<0?'min':'max'][axis];
        const end=origin.clone();end[axis]+=side*.8;
        const hit=first(origin,end,self,true);
        if(hit)nearby.push({axis,side,gap:+hit.h.distance.toFixed(3),surface:label(hit.h.object)||label(hit.h.object.parent)});
      }
      contact.nearest=nearby.sort((a,b)=>a.gap-b.gap).slice(0,2);
    }
    checks.push(contact);
  });
  return checks;
}
for(const id of selected.length?selected:Object.keys(router.zones)){
  const zone=router.loadZone(id);
  zone.zoneGroup.updateMatrixWorld(true);
  const first=indexZone(zone);
  const targets=zone.interactables.map((o,i)=>{
    const data=o.isObject3D?o.userData:o;
    const record={index:i,id:data.id||data.action,type:data.type};
    if(o.isObject3D&&!data.interactable){
      const was=data.interactable;
      // The two shifts deliberately reuse the same patrol board. The spare
      // key is already collected when the evening record is enabled.
      const morning=data.id==='GUARD_SIGN_2117'?zone.spareKeyMesh:null;
      const wasMorning=morning?.userData.interactable;
      if(morning)morning.userData.interactable=false;
      data.interactable=true;
      const probe=inspect(o,indexZone(zone));
      data.interactable=was;
      if(morning)morning.userData.interactable=wasMorning;
      return {...record,mode:'disabled',ifEnabled:probe};
    }
    if(data.interactable===false)return {...record,mode:'disabled',ifEnabled:inspect(o,first)};
    return {...record,...inspect(o,first)};
  });
  const support=supportAudit(zone,first);
  const spawn=controller.position.clone(),closed=reachableFrom(spawn);
  function testPath(o,t,cast,reachable,success){
    if(t.reach||!t.stand)return;
    const p=V(...t.stand);
    const trial=reachable(p)?t:inspect(o,cast,reachable);
    if(trial.stand){t.reach=success;t.stand=trial.stand;t.aim=trial.aim;}
  }
  function checkInput(t,i){
    if(!t.aim)return;
    const o=zone.interactables[i];
    controller.position.set(...t.stand);camera.position.copy(controller.position);camera.lookAt(V(...t.aim));
    controller.updateRaycast();
    const tap=pickTapDestination(controller,null,true);
    t.input={reticle:controller.currentInteractable===o.userData,tap:tap?.focus?.object?.userData===o.userData};
    controller.position.copy(spawn);
  }
  targets.forEach((t,i)=>{testPath(zone.interactables[i],t,first,closed,'arrival');if(t.reach)checkInput(t,i);});
  for(const door of Object.values(zone.keyedDoors||{}))door.setClosed(false);
  for(const door of Object.values(zone.accessDoors||{}))if(!door.portal)door.setClosed(false);
  zone.open316Door?.();
  zone.unlock302?.();
  zone.zoneGroup.updateMatrixWorld(true);
  const open=reachableFrom(spawn),openCast=indexZone(zone);
  targets.forEach((t,i)=>{if(!t.reach&&t.stand){
    const trial=inspect(zone.interactables[i],openCast,open);
    if(trial.stand){t.reach='doors-open';t.stand=trial.stand;t.aim=trial.aim;checkInput(t,i);}else t.reach='stand-only';
  }});
  let visibleMeshes=0;zone.zoneGroup.traverseVisible(o=>{if(o.isMesh)visibleMeshes++;});
  records[id]={targets,support,visibleMeshes};
  const counts={};for(const {mode} of targets)counts[mode]=(counts[mode]||0)+1;
  console.log(id,JSON.stringify(counts));
}
mkdirSync(dirname(out),{recursive:true});
writeFileSync(out,JSON.stringify(records,null,2));
for(const [zone,record] of Object.entries(records))for(const target of record.targets){
  if(target.mode==='disabled')continue;
  assert(['arrival','doors-open'].includes(target.reach),zone+' no walkable approach to '+target.id);
  if(target.mode!=='proximity')assert(target.input?.reticle&&target.input?.tap,zone+' failed to select '+target.id);
}
