// One building: on every floor of a campus the outer wall, the lift hall and the doors on both sides of it are in the same
// place; only what the rooms are used for differs. The sixth floor is another year and stays as it is.
// Headless. node scripts/test-one-building.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{FLOOR_CORNERS,OUTLINE}=await import('../src/world/shared/FloorSkeleton.js'),{CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c);
// Everything from the corner of the ward's corridor, as on the floor all others are measured by: 4F here, 5F there.
const CAMPUS={
  first:{floors:FLOOR_CORNERS,outline:OUTLINE,west:6,east:5.25},
  second:{floors:{second_campus_1f:[72,0],second_campus_2f:[72,2.5],second_campus_5f:[72,0]},outline:[-12,-22,20.8,10],west:null,east:6}
};
// Open air before a door of the house: the bay of the ambulances.
const OUTSIDE={first_campus_2f:[31,-6,39.6,3]};
// A door that nobody opens: behind it is the triage desk, or a room for machines.
const SHUT={east:['first_campus_2f']};
let floors=0,doors=0;
for(const [name,{floors:list,outline:[x1,z1,x2,z2],west,east}] of Object.entries(CAMPUS))for(const [id,[ox,oz]] of Object.entries(list)){
  const zone=router.loadZone(id),box=new THREE.Box3();zone.zoneGroup.updateMatrixWorld(true);c.position.y=1.7;floors++;
  for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);
  zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);zone.unlock302?.();
  for(const w of zone.walkables){
    box.setFromObject(w);const f=[box.min.x-ox,box.min.z-oz,box.max.x-ox,box.max.z-oz],o=OUTSIDE[id];
    if(o&&f[0]>o[0]&&f[1]>o[1]&&f[2]<o[2]&&f[3]<o[3])continue;
    assert(f[0]>x1-.25&&f[1]>z1-.25&&f[2]<x2+.25&&f[3]<z2+.25,`${id}: floor at ${f.map(v=>v.toFixed(2))} lies outside the outer wall`);
  }
  // The lift hall: the lift at 0,10, walls at -8 and 8, open to the north.
  const [cx,cz]=CORE_ORIGINS[id];assert(Math.abs(cx-ox)<.01&&Math.abs(cz-oz-6)<.01,id+': the lift is somewhere else');
  const free=(x,z)=>!c.checkCollision(x+ox,z+oz)&&c.supportedHeight(x+ox,z+oz)!==null,way=(a,b)=>{for(let i=0;i<=30;i++){const t=i/30;if(!free(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false;}return true;};
  // On the seventh floor the post of those who care stands in the middle, as it was drawn: there one goes on at either side of it.
  // On the third two meeting rooms lie straight ahead, as they were drawn: one goes round their corner, into the passage to the library.
  assert(id==='first_campus_3f'?way([0,8.6],[0,4.6])&&way([0,4.6],[4.8,4.6])&&way([4.8,4.6],[4.8,-9.8]):id==='first_campus_7f'?way([0,8.6],[0,6.2])&&way([-3.65,6.2],[-3.65,1])&&way([5.2,6.2],[5.2,1]):way([0,8.6],[0,1]),id+': one walks straight on from the lift');
  const doorway=(x,z)=>[...(zone.wings||[]).flatMap(w=>w.openings),...(zone.passages||[])].some(o=>o.axis==='z'&&Math.abs(o.at-ox-x)<.4&&Math.abs(o.center-oz-z)<o.width/2);
  for(const x of [-8,8])for(const z of [3,4,8.6,9.5])assert(c.checkCollision(x+ox,z+oz)||doorway(x,z),`${id}: neither wall nor door of the lift hall at ${x},${z}`);
  // On the fifth floor two rooms lie on the west, each with a door of its own: one for the dialysis, one to talk in.
  for(const [side,z,from,to] of [...(id==='first_campus_5f'?[4.2,7.8]:[west]).map(z=>['west',z,-7.2,-9]),['east',east,7.2,9.2]]){
    if(z===null)continue;
    const open=[-.3,-.15,0,.15,.3].some(d=>way([from,z+d],[to,z+d]));
    if(SHUT[side]?.includes(id)){
      assert(!open);let leaf=null;zone.zoneGroup.traverse(o=>{if(/^LandingShutDoor/.test(o.name))leaf=o;});assert(leaf,id+': no door on the '+side);
      const p=leaf.getWorldPosition(new THREE.Vector3());assert(Math.abs(p.x-ox-(side==='east'?8:-8))<.35&&Math.abs(p.z-oz-z)<.35,`${id}: the shut door hangs at ${p.x-ox},${p.z-oz}`);
    }else assert(open,`${id}: the door on the ${side} of the lift hall is not at ${z}`);
    doors++;
  }
}
say(`PASS ${floors} floors of two houses: one outer wall each, one lift hall, ${doors} doors beside it in the same places`);process.exit(0);
