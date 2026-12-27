// A stretcher, a wheelchair or a screen that came by itself stays where it stopped, on the real floors:
// solid, in nobody's way, one of each to a floor, and still there after a trip to another floor.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const {putBack,stageScare,prepareAnnie}=await import('../src/art/ScareStagings.js'),{realPeople}=await import('./real-models.mjs');await prepareAnnie();await realPeople();
const {StalkerNav}=await import('../src/art/StalkerNav.js');
const KINDS={gurney_pass:'gurney',wheelchair_turn:'chair',screen_riser:'screen',annie_behind:'annie',torch_face:'stool'},DT=1/30;
const FLOORS=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f'];
const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/0x1_0000_0000;};
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(68,1.6,.1,200),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),left=new Map();
const open=zone=>{for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);};
/** Everywhere one can walk to from here. */
function reach(from){const s=.2,key=(i,j)=>i+','+j,start=[Math.round(from[0]/s),Math.round(from[1]/s)],seen=new Set([key(...start)]),queue=[start];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k)||c.checkCollision((i+a)*s,(j+b)*s)||c.supportedHeight((i+a)*s,(j+b)*s)===null)continue;seen.add(k);queue.push([i+a,j+b]);}}return seen;}
let stood=0;const floors=[];
for(const zoneId of FLOORS){
  const zone=router.loadZone(zoneId);open(zone);scene.updateMatrixWorld(true);c.position.y=1.7;const random=seeded(zoneId.length*7+3),home=[c.position.x,c.position.z];
  const before=reach(home),cells=[...before].map(k=>k.split(',').map(n=>n*.2));let here=0;
  const env={zone,zoneId,camera,controller:c,audio:new Proxy({},{get:()=>()=>true}),random,reduced:false,torchOn:true,evidence:9,left,lamp(){},shock(){},subtitle(){}};
  for(const id of Object.keys(KINDS)){
    let staged=null;
    for(let n=0;n<260&&!staged;n++){const [x,z]=cells[Math.floor(random()*cells.length)],a=Math.floor(random()*8)*Math.PI/4;c.teleport(x,1.7,z,a);camera.position.set(x,1.7,z);camera.lookAt(x-Math.sin(a)*5,1.7,z-Math.cos(a)*5);camera.updateMatrixWorld(true);staged=stageScare(id,env);}
    if(!staged)continue;
    const colliders=zone.colliders.length;let t=0;while(staged.update(DT)&&t<60)t+=DT;staged.dispose();
    const one=zone.leftStanding?.find(q=>q.kind===KINDS[id]);assert(one,`${zoneId} ${id}: it is gone`);assert.equal(zone.colliders.length,colliders+1);assert(one.object.visible);here++;stood++;
    const box=new THREE.Box3().setFromObject(one.object);assert(Math.abs(box.min.y)<.06,id+' does not stand on the floor '+box.min.y);
    for(const other of zone.colliders)if(other!==one.box&&other?.isBox3&&!other.isEmpty()&&other.max.y>.12&&other.min.y<.9)assert(!other.clone().expandByScalar(-.02).intersectsBox(one.box),`${zoneId} ${id} stands in something`);
    // While it stands there and is seen, another of its kind does not come.
    if(Math.hypot(one.object.position.x-c.position.x,one.object.position.z-c.position.z)<4)assert.equal(stageScare(id,env),null,'two of them');
  }
  if(!here)continue;floors.push(zoneId);
  // Nobody is shut in or out by any of it.
  // (Something may have stopped just where this walk began: then it begins beside it.)
  const from=[home,...cells.sort((a,b)=>Math.hypot(a[0]-home[0],a[1]-home[1])-Math.hypot(b[0]-home[0],b[1]-home[1]))].find(([x,z])=>!c.checkCollision(x,z));
  const after=reach(from),taken=zone.leftStanding.map(q=>q.box.clone().expandByScalar(.62));
  const lost=[...before].filter(k=>!after.has(k)).map(k=>k.split(',').map(n=>n*.2)).filter(([x,z])=>!taken.some(b=>x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z));
  assert(lost.length*.04<.5,`${zoneId}: ${(lost.length*.04).toFixed(1)} m² can no longer be reached, at ${lost.slice(0,4).map(p=>p.map(v=>v.toFixed(1)))}`);
  for(const q of zone.leftStanding)for(const thing of zone.interactables){if(!thing?.isObject3D)continue;const p=thing.getWorldPosition(new THREE.Vector3());assert(!q.box.containsPoint(p),`${zoneId}: ${thing.userData?.id} is inside the ${q.kind}`);}
  // Away and back again.
  const was=zone.leftStanding.map(q=>[q.kind,...q.object.getWorldPosition(new THREE.Vector3()).toArray().map(v=>+v.toFixed(3))]);
  router.loadZone(zoneId==='skybridge'?'first_campus_1f':'skybridge');const again=router.loadZone(zoneId);scene.updateMatrixWorld(true);assert(!again.leftStanding?.length);
  putBack({...env,zone:again});const now=again.leftStanding.map(q=>[q.kind,...q.object.getWorldPosition(new THREE.Vector3()).toArray().map(v=>+v.toFixed(3))]);
  for(const q of now)assert.deepEqual(q,was.find(w=>w[0]===q[0]));assert(now.length>=was.length-1&&now.length>0);putBack({...env,zone:again});assert.equal(again.leftStanding.length,now.length,'not twice');
  // The one with the knife goes round them.
  const nav=new StalkerNav({colliders:again.colliders,groundAt:(x,z)=>c.supportedHeight(x,z)});for(const q of again.leftStanding){const m=q.box.getCenter(new THREE.Vector3());assert(nav.blockedAt(m.x,m.z));}
}
assert(floors.length>=6&&stood>=14,`${stood} things on ${floors.length} floors`);
console.log=log;console.log(`PASS ${stood} things on ${floors.length} floors stay where they stopped and are in nobody's way`);process.exit(0);
