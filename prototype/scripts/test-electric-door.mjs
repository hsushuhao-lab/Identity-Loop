// Fifth floor of the first campus: the door between recovery and intensive care is an electric one. It opens by itself
// for whoever comes near, from either side and wide enough for a bed, shuts behind them, and can be shut by hand: then
// it stays shut until one has gone away and comes again.
// node scripts/test-electric-door.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),zone=router.loadZone('first_campus_5f');scene.updateMatrixWorld(true);
const door=zone.electricDoor,{x,z}=door.root.position;assert(door.motion&&door.width>=1.6,'wide enough for a bed');assert.equal(zone.accessDoors.recovery_door,door);
const through=()=>{for(let k=-1.2;k<=1.2;k+=.1)if(c.checkCollision(x+k,z))return false;return true;};
const stand=(px,pz,seconds)=>{for(let t=0;t<seconds;t+=.05){camera.position.set(px,1.7,pz);zone.update(camera,.05,{});}};
// Far away it is shut and nobody gets through; from both sides it opens within a step and a half and lets one pass.
stand(x+5,z+3,.5);assert(door.closed,'open with nobody there');assert(!through());
for(const side of [-1,1]){
  stand(x+side*2.6,z,.4);assert(door.closed,'opens from across the room');stand(x+side*1.4,z,.2);assert(!door.closed,'does not open for somebody '+(side<0?'coming from recovery':'coming from the beds'));assert(through(),'open, and one does not get through');
  stand(x,z,3);assert(!door.closed,'shuts on somebody in the doorway');
  stand(x-side*2.6,z,1.0);assert(!door.closed,'shuts at one\'s heels');stand(x-side*2.6,z,2.0);assert(door.closed,'does not shut behind one');assert(!through());
}
// By hand: what is pressed says what it does; shut by hand it stays shut while one stands there.
const leaf=door.leaves[0];stand(x+1.3,z,.2);assert.match(leaf.userData.label,/^關電動門$/);assert(door.interact?.()??door.toggle?.()??door.use?.());assert(door.closed);assert.match(leaf.userData.label,/^開電動門$/);
stand(x+1.3,z,3);assert(door.closed,'opens again by itself at once');stand(x+3.4,z,.3);stand(x+1.3,z,.2);assert(!door.closed,'does not know one any more');
// No other door of the building moves by itself.
for(const [id,other] of Object.entries(zone.accessDoors))if(other!==door)assert(!other.motion,id);
say('PASS the electric door opens for whoever comes, from both sides, shuts behind them, and stays shut when it was shut by hand');process.exit(0);
