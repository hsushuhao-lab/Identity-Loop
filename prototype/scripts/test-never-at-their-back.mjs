// The man with the knife hunts from where he can be seen or heard coming. Wherever the player stands and looks, on
// every floor, he is never put down in sight behind their back, nor just round the corner behind them.
// node scripts/test-never-at-their-back.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{StalkerEncounters,STALKER_SCENES}=await import('../src/story/StalkerEncounters.js');
const seeded=n=>()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;},only=process.argv[2]?.split(',');let met=0,none=0;const bad=[],where={};
for(const zoneId of ['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','skybridge','second_campus_1f','second_campus_2f','second_campus_5f']){
  if(only&&!only.includes(zoneId))continue;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),zone=router.loadZone(zoneId),r=seeded(17);
  for(const door of Object.values(zone.accessDoors||{}))if(!door.portal)door.setClosed(false);
  zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);scene.updateMatrixWorld(true);const home={x:c.position.x,z:c.position.z};
  const d=new StalkerEncounters({controller:c,identityManager:{runSave:{currentRouteStep:9,evidence:{},stalker:{glimpsed:true,seen:{},scratches:0,escapes:0}},save(){}},audio:new Proxy({},{get:()=>()=>true}),doc:null,random:r,isTorchOn:()=>true,routeProgress:()=>({index:9,length:16})});
  for(let t=0;t<.6;t+=.1)d.update(.1,zone,zoneId,camera);const cells=d.nav.flood(home,40,9000);
  const scenes=Object.entries(STALKER_SCENES).filter(([,s])=>s.scripted||(s.zone?s.zone===zoneId:s.zones.includes(zoneId)));
  for(let k=0;k<26;k++){
    const at=cells[Math.floor(r()*cells.length)];c.teleport(at.x,1.7,at.z,r()*6.28);
    for(const [id,s] of scenes){
      const spot=d.findSpawn(s,null);if(!spot){none++;continue;}met++;where[id]=(where[id]||0)+1;
      const dx=spot.x-at.x,dz=spot.z-at.z,far=Math.hypot(dx,dz),ahead=(dx*-Math.sin(c.yaw)+dz*-Math.cos(c.yaw))/far,seen=d.nav.lineOfSight(spot,at);
      if(seen&&ahead<.2)bad.push(`${zoneId} ${id}: in sight at their back, ${far.toFixed(1)} m`);
      if(!seen&&ahead<-.25&&spot.distance<12)bad.push(`${zoneId} ${id}: just round the corner behind them, ${spot.distance.toFixed(1)} m on foot`);
    }
  }
}
console.log=say;bad.slice(0,20).forEach(b=>console.log('FAIL',b));assert.deepEqual(bad,[]);assert(only||met>150,met+' places');
assert(!/sight:'behind'/.test(JSON.stringify(STALKER_SCENES)));
console.log(`PASS ${met} places he might come from, none at the player's back (${Object.entries(where).map(e=>e.join(' ')).join(', ')}; ${none} times he stays away)`);process.exit(0);
