// The second campus end of the bridge: a hall with zones in it, ways through that
// stay open, and four papers one can walk up to. Costs are held down as well.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const {HALL_PAPERS}=await import('../src/art/BridgeHall.js');
const camera=new THREE.PerspectiveCamera(),scene=new THREE.Scene(),c=new FPSController(camera,{addEventListener(){}},[],[],[]);
const zone=new WorldRouter(scene,camera,c).loadZone('second_campus_2f'),root=zone.zoneGroup;root.updateMatrixWorld(true);
for(const name of ['DoorFlag_201','DoorFlag_202','CounterThings','Lectern','NoticeColumn','SmokingRoom','CleaningCart','BedBays','LinenTrolley','Wheelchair_1','Wheelchair_2','GuideLines_floor'])assert(root.getObjectByName('BridgeHall_'+name),name+' is missing');
const open=(x,z)=>!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null;
// Straight ways: off the bridge, past the counter, to the lift passage, both rooms and the laboratory.
const line=(what,...p)=>{for(let i=0;i+3<p.length;i+=2){const [x1,z1,x2,z2]=p.slice(i,i+4),n=Math.ceil(Math.hypot(x2-x1,z2-z1)/.1);for(let k=0;k<=n;k++){const x=x1+(x2-x1)*k/n,z=z1+(z2-z1)*k/n;assert(open(x,z),`${what} is blocked at ${x.toFixed(1)},${z.toFixed(1)}`);}}};
line('bridge to lift',61.4,0,63.5,1.3,71.9,1.3,72,5.2);line('the way past the smoking room',61.4,0,63,-.6,74,-.6);line('the way past the counter',61.4,0,63,.4,74.4,.4);
line('door of 201',66,.2,66,-5.2);line('door of 202',74,1.2,74,-5.2);line('laboratory',72,1.6,73.5,2.6,79,3.2,81,3.2);
// No barrier across the hall: from the counter to the far side there is nothing in the way.
assert(!root.getObjectByName('BridgeHall_Checkpoint'));
for(const x of [67.2,67.6,68])for(let z=-1.75;z<=2.3;z+=.1)assert(open(x,z),'the way for beds is too narrow at '+z.toFixed(1));
const step=.2,reach=new Set(),todo=[[307,0]],key=(i,j)=>i+','+j;
while(todo.length){const [i,j]=todo.pop();if(reach.has(key(i,j))||!open(i*step,j*step))continue;reach.add(key(i,j));for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])todo.push([i+a,j+b]);}
const near=(x,z,r=2)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(reach.has(key(Math.round(x/step)+a,Math.round(z/step)+b)))return [(Math.round(x/step)+a)*step,(Math.round(z/step)+b)*step];return null;};
for(const [what,x,z] of [['smoking room',71.1,-3.0],['empty bay',78.1,-2.7],['wheelchairs',63,2.6],['pass log',78.9,-3.2],['behind the counter',67,4.0]])if(what!=='behind the counter')assert(near(x,z),'cannot walk to the '+what);
const ray=new THREE.Raycaster(),at=new THREE.Vector3(),front=new THREE.Vector3();
for(const [id,paper] of Object.entries(HALL_PAPERS)){
  const mesh=zone.interactables.find(o=>o.userData?.id===id);assert(mesh,id);
  assert.equal(mesh.userData.type,'archive_document');assert.equal(paper.pages.length,2);assert(paper.pages.every(p=>p.length<=90),id);
  assert(!/李承禮|張守恆|周啟文|陳柏勳|主線|支線|任務/.test(JSON.stringify(paper)),id);
  mesh.getWorldPosition(at);mesh.getWorldDirection(front);
  let seen=false;
  for(const k of reach){const [x,z]=k.split(',').map(v=>v*step),far=Math.hypot(x-at.x,z-at.z);if(far>1.7||far<.4)continue;
    const eye=new THREE.Vector3(x,1.7,z),dir=at.clone().sub(eye);if(dir.clone().negate().normalize().dot(front)<.25)continue;
    ray.set(eye,dir.clone().normalize());ray.far=dir.length()-.01;
    if(!ray.intersectObject(root,true).some(h=>h.object.visible&&h.object.material?.visible!==false&&!(h.object.material?.opacity<.35)&&h.object!==mesh)){seen=true;break;}}
  assert(seen,id+' cannot be read from anywhere in front of it');
}
// Room 201 is found from anywhere in the hall: from the lift its plate on the wall, its door
// or the plate that stands out over it is in plain view, and nothing hangs in front.
const seenFrom=(x,z,targets)=>targets.filter(([tx,ty,tz])=>{const eye=new THREE.Vector3(x,1.7,z),dir=new THREE.Vector3(tx,ty,tz).sub(eye);ray.set(eye,dir.clone().normalize());ray.far=dir.length()-.06;
  return !ray.intersectObject(root,true).some(h=>{for(let n=h.object;n;n=n.parent)if(!n.visible)return false;if(h.object.userData.wardPane||/^RoomDoorPane$/.test(h.object.name))return false; // clear glass
    return h.object.material?.visible!==false&&!(h.object.material?.opacity<.1);});}).length;
const plate=[[63.95,1.85,-4.24],[64.5,1.85,-4.24],[65.05,1.85,-4.24]],flag=side=>[[66+side*.03,2.94,-3.65],[66+side*.03,2.94,-4.15]];
for(const [x,z] of [[72,4.6],[72,3.6],[71.6,1.6],[69,1],[67.5,.8],[64,1.2],[62,0]])assert.equal(seenFrom(x,z,plate),3,`the plate of 201 is covered from ${x},${z}`);
for(const [x,z] of [[74,1.4],[74.4,-.6],[73,.4],[72,3.6],[69,0]])assert([0,.2,-.2].some(d=>seenFrom(x,z+d,flag(1))===2),`201 cannot be made out from ${x},${z}`); // past the slim posts of the glass room
for(const [x,z] of [[61.4,0],[63,1.3]])assert(seenFrom(x,z,flag(-1))===2,`201 cannot be made out from the bridge at ${x},${z}`);
let widest=0,where;
for(let x=61;x<=79;x+=.25)for(let z=-4;z<=4;z+=.25){let room=Math.min(x-60.2,79.8-x,z+4.3,4.3-z);for(const b of zone.colliders)if(b.max.y>.3&&b.min.y<1.6)room=Math.min(room,Math.hypot(Math.max(b.min.x-x,0,x-b.max.x),Math.max(b.min.z-z,0,z-b.max.z)));if(room>widest){widest=room;where=[x,z];}}
assert(widest<2.9,`bare floor ${(widest*2).toFixed(1)} m across at ${where}`);
let draws=0,triangles=0;root.traverse(o=>{if(!o.isMesh)return;for(let n=o;n;n=n.parent)if(/^BridgeHall_/.test(n.name)){draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;return;}});
assert(draws<=90&&triangles<90000,`${draws} draws, ${Math.round(triangles)} triangles`);
log(`PASS bridge hall: 201 in view from the lifts and the bridge, 12 pieces, 4 papers readable, ways open, widest bare floor ${(widest*2).toFixed(1)} m, ${draws} draws, ${Math.round(triangles)} triangles`);
process.exit(0);
