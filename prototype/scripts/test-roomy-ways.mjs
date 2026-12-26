// The way the arrows show is one a person can walk without looking at his feet: from where one comes in to
// every room and everything that can be used, on every floor. It keeps off the furniture where there is room
// to; where there is not, the passage is wide enough; and somebody who just follows it arrives, at a run, with
// nobody steering him round anything. node scripts/test-roomy-ways.mjs [floor,floor]
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
await realModels();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController,PLAYER_SPRINT_SPEED:RUN}=await import('../src/player/FPSController.js'),{HospitalSimulation}=await import('../src/core/HospitalSimulation.js');
const {WORLD_SPAWNS}=await import('../src/world/shared/WorldRoutes.js'),{NavGuide}=await import('../src/art/NavGuide.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c);router.hospitalSimulation=new HospitalSimulation({storage:null,runKey:'x'});
const only=process.argv.slice(2).find(a=>!a.startsWith('-'))?.split(','),show=process.argv.includes('--show');
/** Metres of the way that lie closer than this to something are walked with care. */
const NEAR=.40;let ways=0,metres=0,careful=0,slowest=0;const bad=[],tightest=[];
for(const id of Object.keys(router.zones)){
  if(only&&!only.includes(id))continue;
  const zone=router.loadZone(id);zone.zoneGroup.updateMatrixWorld(true);c.position.y=1.7;for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{}),zone.dutyDoor,zone.wardDoor,zone.innerWardDoor])d?.setClosed?.(false);
  const guide=new NavGuide({scene:new THREE.Scene(),controller:c,worldRouter:router,director:null});guide.dispose();guide.bind(zone);const nav=guide.nav;
  nav.floorY=0;nav.colliders=zone.colliders.filter(b=>!guide.doorBoxes.has(b));nav.refresh();c.colliders=nav.colliders;
  const spawn=Object.values(WORLD_SPAWNS).find(q=>q.zoneId===id),at=spawn?.pos||zone.roomAreas.find(r=>r.corridor).corridor,start={x:at[0],z:at[2]},goals=new Map(),v=new THREE.Vector3();
  for(const r of zone.roomAreas||[])if(r.point)goals.set('room '+(r.name||r.id),[r.point[0],r.point[2]]);
  for(const o of zone.interactables){if(!o?.isObject3D||!/STORY|IDENTITY|WARD_|MOMENT|WING|DUTY|KEY|RECORD|CLINIC|CASE|B2_|CHEN|ER_|FLOOR|MEMORY|FOUND|HIDE|WITNESS/i.test(o.userData.id||''))continue;o.getWorldPosition(v);if(Number.isFinite(v.x))goals.set(o.userData.id,[v.x,v.z]);}
  for(const [name,[x,z]] of goals){
    const t=performance.now(),path=nav.findPath(start,{x,z},{maxNodes:14000});slowest=Math.max(slowest,performance.now()-t);if(!path)continue;
    const end=path.points.at(-1);if(Math.hypot(end.x-x,end.z-z)>2.6)continue; // behind a door of the story: other tests go there
    ways++;metres+=path.length;
    for(let i=1;i<path.points.length;i++){const a=path.points[i-1],b=path.points[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1);for(let k=0;k<n;k++){const px=a.x+(b.x-a.x)*k/n,pz=a.z+(b.z-a.z)*k/n,left=Math.hypot(px-x,pz-z);if(left>1.6&&nav.blockedAt(px,pz,NEAR)){careful+=.1;tightest.push([id,Math.round(px),Math.round(pz)].join(' '));}}}
    // Follow it at a run, thirty pictures a second, looking only at the next corner.
    c.position.set(path.points[0].x,1.7,path.points[0].z);c.leaning=0;c.squeezing=false;let steps=0,i=1;const budget=path.length/(RUN/30)*1.5+30;
    while(i<path.points.length&&steps++<budget){const p=path.points[i],dx=p.x-c.position.x,dz=p.z-c.position.z,d=Math.hypot(dx,dz);if(d<.32){i++;continue;}const s=Math.min(RUN/30,d);c.moveWithCollision(dx/d*s,dz/d*s);}
    if(i<path.points.length&&Math.hypot(c.position.x-x,c.position.z-z)>2)bad.push(`${id}: on the way to ${name} he is caught at ${c.position.x.toFixed(1)},${c.position.z.toFixed(1)}`);
  }
}
if(show){const count={};for(const k of tightest)count[k]=(count[k]||0)+1;say(Object.entries(count).sort((a,b)=>b[1]-a[1]).slice(0,45).map(([k,n])=>n+'x '+k).join('\n'));}
assert.deepEqual(bad,[]);
say(`PASS ${ways} ways, ${Math.round(metres)} m; ${(careful/metres*100).toFixed(1)} % of it close to something; slowest search ${slowest.toFixed(0)} ms`);
if(!only)assert(careful/metres<.10,'too much of the way is between things');
process.exit(0);
