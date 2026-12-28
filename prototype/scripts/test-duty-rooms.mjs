// The two duty rooms and the doctors' lounge between them are lived in, each in its own way, and everything the story
// needs in them can still be walked up to and seen.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const camera=new THREE.PerspectiveCamera(),scene=new THREE.Scene(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c);
const ROOMS=[
  ['first_campus_4f','DutyRoom4F',[-14,2,-8,10],[-9.4,6],['4F_DUTY_PHONE','4F_DUTY_COMPUTER','cabinet:west','duty_bathroom','duty_room']],
  ['second_campus_2f','Lounge203',[80.1,4.7,92.7,12.4],[81.35,8.5],['MOMENT_DUTY_BOARD','MOMENT_DUTY_COAT','MOMENT_LOUNGE_POOL','MOMENT_SUITE_KETTLE','MOMENT_SUITE_SHOWER','MOMENT_LOUNGE_GAME','MOMENT_LOUNGE_COMPUTER']],
  ['second_campus_5f','DutyRoom5F',[80,2,86,10],[80.8,6],['CHEN_5042_LOCKBOX','CHEN_GREY_BADGE','CHEN_5F_DUTY_PHONE','cabinet:east','second_duty_bathroom']]
];
const signatures=[],report=[];
for(const [id,prefix,[x1,z1,x2,z2],from,needs] of ROOMS){
  const zone=router.loadZone(id),root=zone.zoneGroup;root.updateMatrixWorld(true);
  const own=root.getObjectByName(prefix+'_Lived');assert(own,prefix+' is bare');
  for(const material of ['cloth','plastic','steel','enamel'])assert(own.getObjectByName(`${prefix}_Lived_${material}`),`${prefix} has no ${material}`);
  // Doors stand as the story leaves them; for walking about they are open.
  zone.dutyDoor?.setClosed(false);zone.dutyBathroomDoor?.setClosed(false);
  const open=(x,z)=>!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null,step=.15,reach=new Set(),todo=[[Math.round(from[0]/step),Math.round(from[1]/step)]],key=(i,j)=>i+','+j;
  while(todo.length){const [i,j]=todo.pop();if(reach.has(key(i,j))||i*step<x1-1||i*step>x2+1||j*step<z1-1||j*step>z2+1||!open(i*step,j*step))continue;reach.add(key(i,j));for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])todo.push([i+a,j+b]);}
  assert(reach.size*step*step>9,`${prefix}: only ${(reach.size*step*step).toFixed(1)} m² to stand on`);
  // Every corner that is free to stand in can be walked to (5F: behind its own closed store cupboard, z below 4.9, nobody can).
  let cut=0;for(let i=Math.ceil(x1/step);i*step<=x2;i++)for(let j=Math.ceil((prefix==='DutyRoom5F'?4.9:z1)/step);j*step<=z2;j++)if(open(i*step,j*step)&&!reach.has(key(i,j)))cut++;
  assert(cut*step*step<.6,`${prefix}: ${(cut*step*step).toFixed(1)} m² is cut off by the furniture`);
  const at=new THREE.Vector3(),ray=new THREE.Raycaster();
  for(const need of needs){
    const targets=zone.interactables.filter(o=>o.isObject3D&&(o.userData?.id===need||o.userData?.doorId===need));assert(targets.length,`${prefix}: ${need} is gone`);
    const shown=targets.some(o=>{new THREE.Box3().setFromObject(o).getCenter(at);
      return [...reach].some(k=>{const [x,z]=k.split(',').map(v=>v*step),far=Math.hypot(x-at.x,z-at.z);if(far>2||far<.3)return false;
        const eye=new THREE.Vector3(x,1.7,z),dir=at.clone().sub(eye);ray.set(eye,dir.clone().normalize());ray.far=dir.length();
        return !ray.intersectObject(own,true).some(h=>h.object!==o);});});
    assert(shown,`${prefix}: the new things hide ${need}`);
  }
  let draws=0,triangles=0;own.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  assert(draws<=22&&triangles<75000,`${prefix}: ${draws} draws, ${Math.round(triangles)} triangles`);
  signatures.push(Math.round(triangles));report.push(`${prefix} ${draws} draws ${Math.round(triangles)} triangles`);
}
assert.equal(new Set(signatures).size,3,'three rooms, not one room three times');
log('PASS duty rooms: '+report.join(', '));
process.exit(0);
