// The ground floor hall reads as a hospital lobby and can still be crossed:
// the middle is furnished, every service is present, and all the ways through stay open.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context})};
console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const {HIDE_KINDS,installHidingSpots}=await import('../src/art/HidingSpots.js');
const camera=new THREE.PerspectiveCamera(),scene=new THREE.Scene(),controller=new FPSController(camera,{addEventListener(){}},[],[],[]);
const zone=new WorldRouter(scene,camera,controller).loadZone('first_campus_1f'),root=zone.zoneGroup;
installHidingSpots(zone,'first_campus_1f',{groundAt:(x,z)=>controller.supportedHeight(x,z),canStand:(x,z)=>!controller.checkCollision(x,z)&&controller.supportedHeight(x,z)!==null});
for(const name of ['LobbyNameWall','LobbyRosterWall','LobbyQueueLanes','LobbyVestibule','LobbyTree','LobbyGuideLines_floor','LobbyBloodPressure','lobby-seat-row','lobby-kiosk','lobby-folded-chair','LobbyColumn_1','LobbyColumn_4'])
  assert(root.getObjectByName(name),name+' is missing');
const step=.2,key=(i,j)=>i+','+j,open=(x,z)=>!controller.checkCollision(x,z)&&controller.supportedHeight(x,z)!==null;
const reach=new Set(),todo=[[Math.round(-8/step),Math.round(11/step)]];
while(todo.length){
  const [i,j]=todo.pop();if(reach.has(key(i,j))||!open(i*step,j*step))continue;
  reach.add(key(i,j));for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])todo.push([i+a,j+b]);
}
for(const [what,x,z] of [['front doors',1,-6.8],['window 1',4.6,4.4],['window 2',3,4.4],['window 3',1.4,4.4],['volunteer desk',1.2,-1.4],['guard',-9.9,-3.2],['behind the guard',-13,-6.5],['piano',-5.3,-4],['pharmacy',17.9,-4],['clinic',17.9,4],['wheelchairs',-6.0,-6.1],['tree bench',-6.2,1.4],['roster',6.8,-6.4],['kiosks',-1.3,4.5],['lost and found',-2.9,6.6],['fish',-14.2,5]])
  assert([[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>reach.has(key(Math.round(x/step)+a,Math.round(z/step)+b))),'cannot walk to the '+what);
// The old hall had a bare floor 11 m across. No empty circle wider than 5.2 m may remain.
let widest=0,where;
for(let x=-15;x<=14.5;x+=.5)for(let z=-7;z<=7;z+=.5){
  let room=Math.min(x+15.8,15.3-x,z+7.8,7.8-z);
  for(const b of zone.colliders)if(b.max.y>.3&&b.min.y<1.6)room=Math.min(room,Math.hypot(Math.max(b.min.x-x,0,x-b.max.x),Math.max(b.min.z-z,0,z-b.max.z)));
  if(room>widest){widest=room;where=[x,z];}
}
assert(widest<2.6,`empty floor ${(widest*2).toFixed(1)} m across at ${where}`);
// The hospital's name is not covered by the volunteers' sign from the front doors.
root.updateMatrixWorld(true);
const name=root.getObjectByName('LobbyNameWall'),desk=root.getObjectByName('LobbyInformationDesk'),ray=new THREE.Raycaster();
for(const x of [0,1,2])for(const u of [-3.5,-2,0,2,3.5]){
  const target=name.localToWorld(new THREE.Vector3(u,-.1,.06)),eye=new THREE.Vector3(x,1.7,-5);
  ray.set(eye,target.clone().sub(eye).normalize());ray.far=eye.distanceTo(target)-.1;
  assert.equal(ray.intersectObject(desk,true).length,0,'volunteer sign covers the hospital name');
}
// The shop, the kitchen, both prayer rooms, the consulting rooms and the records room are entered on foot from the lift.
for(const [what,x,z] of [['shop',13.8,9.4],['shop till',13.4,13.4],['shop shelves',16.4,10.4],['shop fridge',17.7,15.2],['kitchen',1.8,11.2],['prayer room',-18.2,.4],['altar',-18.8,6.2],['unnamed lamp',-20.2,4.8],['prayer book',-20.6,1.2],['Muslim prayer room',-17,12],['consulting room 02',7.4,-13],['consulting room 03',12.2,-13],['consulting room 04',16.8,-13],['consulting room 05',20.4,-13],['end of the corridor',22.4,-9.8],['play room',-9,-9.6],['paper theatre',-9.2,-12.9],['painted wall',-15.0,-12.4],['slide',-5.4,-12.4],['store of records',-18.1,-9.2],['end of the store',-18.0,-14.6],['tables of the shop',20.1,12.9],['records room',-17,-6.4],['records desk',-17.6,-3.2],['records index',-17.7,-4.6],['records shelves',-20.6,-4.4]])
  assert([[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>reach.has(key(Math.round(x/step)+a,Math.round(z/step)+b))),'cannot walk to the '+what);
assert(![...reach].some(k=>{const [i,j]=k.split(',').map(v=>v*step);return i<-22||i>23.5||j>16.8||j<-16||j<-8&&i>-3.3&&i<4.5;}),'the player can stand outside the building'); // one outer wall, as on every floor of this campus; only the porch between the play room and the consulting rooms is outside
assert(!zone.wingConflicts?.length,'something stands in a new doorway: '+zone.wingConflicts);
for(const id of ['1F_SHOP_TAB','1F_BLANK_LAMP','1F_PRAYER_BOOK','1F_RECORDS_INDEX'])assert(zone.interactables.some(o=>o.userData.id===id&&o.userData.pages.length===2),id);
// No notice on the old walls is cut by a new doorway or its frame.
const frame=new THREE.Box3(),boxed=new THREE.Box3();
for(const wing of zone.wings)for(const o of wing.openings){
  const half=o.width/2+.12,[a,b]=[o.center-half,o.center+half];
  frame.set(...(o.axis==='x'?[new THREE.Vector3(a,.3,o.at-.4),new THREE.Vector3(b,2.5,o.at+.4)]:[new THREE.Vector3(o.at-.4,.3,a),new THREE.Vector3(o.at+.4,2.5,b)]));
  root.traverse(m=>{
    if(!m.isMesh||!m.material?.map?.isCanvasTexture||m.geometry.type!=='PlaneGeometry')return;
    const size=boxed.setFromObject(m).getSize(new THREE.Vector3());
    assert(!(boxed.intersectsBox(frame)&&size.y>.1&&Math.max(size.x,size.z)<3.2&&!m.userData.wallpaper),`a notice at ${boxed.min.x.toFixed(2)},${boxed.min.y.toFixed(2)},${boxed.min.z.toFixed(2)} is cut by the ${wing.id} doorway`);
  });
}
const roster=zone.interactables.find(o=>o.userData.id==='1F_DOCTOR_ROSTER');
assert(roster&&roster.userData.pages.length===2);
// The tree is the middle of the floor: straight ahead of the lifts, in the open (scripts/test-open-halls.mjs).
const tree=root.getObjectByName('LobbyTree').getWorldPosition(new THREE.Vector3());assert(Math.abs(tree.x+8)<.6&&tree.z>-1&&tree.z<4,'the tree stands at '+tree.toArray());
// The piano stands before the guard's desk, the timetable is out of the way of everybody who walks through.
const post=zone.guardPostObject.getWorldPosition(new THREE.Vector3()),grand=root.getObjectByName('LobbyGrand').getWorldPosition(new THREE.Vector3());assert(post.distanceTo(grand)<5,'from the desk to the piano '+post.distanceTo(grand));
const board=root.getObjectByName('LobbyRosterWall').getWorldPosition(new THREE.Vector3());assert(Math.abs(board.z+7.8)<.4,'the timetable stands against the wall');
console.log(`PASS lobby: 12 fittings, 32 places reachable, widest bare floor ${(widest*2).toFixed(1)} m`);
process.exit(0);
