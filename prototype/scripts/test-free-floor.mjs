// Nobody may be walled off: on every floor the places one can stand on hang together, and what
// lies behind furniture stays a corner, not a room. Headless. node scripts/test-free-floor.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c),step=.15,cell=step*step;
// m² one can walk to, and m² of free floor out of reach, as they are now. Rooms behind story locks count here.
const NOW={first_campus_1f:[570,1.9],first_campus_2f:[555,1.5],first_campus_3f:[338,37.4],first_campus_8f:[179,0.0],skybridge:[183,0.0],b2_archive:[218,0.4],second_campus_1f:[328,0.3],phantom_6f:[119,0.0],b1_dispatch_hub:[390,0.4],ward_service_annex:[186,0.0],first_campus_4f:[452,0.2],second_campus_std:[426,0.0],second_campus_4f_story:[383,1.3],second_campus_5f:[396,0.0],second_campus_2f:[256,20.6]};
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
