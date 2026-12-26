// The seven things number seventeen left hang where they can be found: on bare wall, low, with room to stand
// in front of them, over nothing else and in nobody's way. node scripts/test-seventeen.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{TRACES}=await import('../src/story/Xiaoman.js'),{TRACE_PLACES,TRACE_TYPE}=await import('../src/art/SeventeenWalls.js');
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),ray=new THREE.Raycaster(),V=THREE.Vector3;
assert.deepEqual(Object.keys(TRACE_PLACES).sort(),TRACES.map(t=>t.id).sort());
for(const trace of TRACES){
  const zone=router.loadZone(trace.zone);for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);scene.updateMatrixWorld(true);
  const hung=zone.interactables.filter(o=>o.userData?.type===TRACE_TYPE);assert.equal(hung.length,1,trace.zone);
  const sheet=hung[0],{x,y,z,yaw,w,h}=TRACE_PLACES[trace.id],n=new V(Math.sin(yaw),0,Math.cos(yaw)),side=new V(Math.cos(yaw),0,-Math.sin(yaw)),others=[];
  assert.equal(sheet.userData.traceId,trace.id);assert(y-h/2>.3&&y+h/2<1.75,trace.id+': between knee and eyes');
  zone.zoneGroup.traverse(o=>{if(o.isMesh&&o!==sheet&&o.visible)others.push(o);});
  const from=c.position.clone(),reach=[];
  for(const u of [-.45,0,.45])for(const v of [-.45,0,.45]){
    const at=new V(x,y,z).addScaledVector(side,u*w).add(new V(0,v*h,0));
    // Plaster behind it, nothing before it.
    ray.set(at.clone().addScaledVector(n,.9),n.clone().negate());ray.far=2;const first=ray.intersectObjects([sheet,...others],false)[0];assert.equal(first?.object,sheet,`${trace.id}: ${first?.object?.name||first?.object?.parent?.name} is before it`);
    const wall=ray.intersectObjects(others,false)[0];assert(wall&&Math.abs(wall.distance-.9)<.02,`${trace.id}: no wall behind it at ${u},${v}: ${wall?.distance}`);
  }
  // Somebody can walk up to it from where the lift lets them out, and look at it from there.
  const s=.25,key=(i,j)=>i+','+j,start=[Math.round(from.x/s),Math.round(from.z/s)],seen=new Set([key(...start)]),queue=[start];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k)||c.checkCollision((i+a)*s,(j+b)*s)||c.supportedHeight((i+a)*s,(j+b)*s)===null)continue;seen.add(k);queue.push([i+a,j+b]);}}
  for(let d=.5;d<=1.6;d+=.1)for(const o of [0,-.3,.3]){const p=new V(x,0,z).addScaledVector(n,d).addScaledVector(side,o);if(seen.has(key(Math.round(p.x/s),Math.round(p.z/s))))reach.push(d);}
  assert(reach.length>=4,`${trace.id}: nobody gets to it`);
}
console.log=say;console.log(`PASS ${TRACES.length} things on the walls of ${new Set(TRACES.map(t=>t.zone)).size} floors, low, bare and within reach`);process.exit(0);
