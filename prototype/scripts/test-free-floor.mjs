// Nobody may be walled off: on every floor the places one can stand on hang together, and what
// lies behind furniture stays a corner, not a room. Headless. node scripts/test-free-floor.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
await realModels();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c),step=.15,cell=step*step;
// m² one can walk to, and m² of free floor out of reach, as they are now. Rooms behind story locks count here.
const NOW={first_campus_5f:[703,0.0],first_campus_7f:[643,0.1],first_campus_1f:[727,2.5],first_campus_2f:[711,0.0],first_campus_3f:[543,40.9],first_campus_8f:[375,0.0],skybridge:[205,0.0],b2_archive:[223,1.3],second_campus_1f:[504,0.0],phantom_6f:[127,0.8],b1_dispatch_hub:[365,0.4],ward_service_annex:[194,0.3],first_campus_4f:[619,0.0],second_campus_std:[475,0.0],second_campus_4f_story:[421,1.8],second_campus_5f:[452,0.0],second_campus_2f:[281,21.6]};
const bad=[];let total=0;
for(const id of Object.keys(router.zones)){
  const zone=router.loadZone(id),box=new THREE.Box3();c.position.y=1.7;zone.zoneGroup.updateMatrixWorld(true);
  for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);
  for(const w of zone.walkables)box.expandByObject(w);
  const free=new Set(),seen=new Set(),parts=[];
  for(let i=Math.ceil(box.min.x/step);i*step<=box.max.x;i++)for(let j=Math.ceil(box.min.z/step);j*step<=box.max.z;j++)if(!c.checkCollision(i*step,j*step)&&c.supportedHeight(i*step,j*step)!==null)free.add(i+','+j);
  for(const k of free){if(seen.has(k))continue;const queue=[k];let n=0;seen.add(k);while(queue.length){const [i,j]=queue.pop().split(',').map(Number);n++;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const m=(i+a)+','+(j+b);if(free.has(m)&&!seen.has(m)){seen.add(m);queue.push(m);}}}parts.push(n);}
  parts.sort((a,b)=>b-a);const main=parts[0]*cell,cut=(free.size-parts[0])*cell,[want,most]=NOW[id]||[0,0];total+=main;
  if(process.argv[2]==='--print')say(`${id}:[${Math.floor(main)},${cut.toFixed(1)}],`);
  if(main<want*.985)bad.push(`${id}: ${main.toFixed(1)} m² can be walked to, it was ${want}`);
  if(cut>most+.3)bad.push(`${id}: ${cut.toFixed(1)} m² of free floor is out of reach, it was ${most}`);
}
if(process.argv[2]!=='--print')assert.deepEqual(bad,[]);
say(`PASS ${Math.round(total)} m² on ${Object.keys(router.zones).length} floors can be walked to in one piece`);process.exit(0);
