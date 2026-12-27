// The way to the sky bridge on the eighth floor: up the gallery, half way to the right, down a glazed passage to the door
// in the outer wall. Everybody finds it, both ways: on foot, by a tap on the floor, by the arrows, and the one who hunts.
// Headless. node scripts/test-bridge-passage.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{WORLD_SPAWNS,ROUTE_PORTALS}=await import('../src/world/shared/WorldRoutes.js');
const {PASSAGE,GALLERY,PHOTO_AT}=await import('../src/world/shared/GalleryPlan.js'),{FLOOR_CORNERS,OUTLINE}=await import('../src/world/shared/FloorSkeleton.js'),{CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js');
const {StalkerNav,makeGroundProbe}=await import('../src/art/StalkerNav.js'),{NavGuide}=await import('../src/art/NavGuide.js'),{installHidingSpots}=await import('../src/art/HidingSpots.js');
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),id='first_campus_8f',zone=router.loadZone(id);
c.position.y=1.7;const free=(x,z)=>!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null;installHidingSpots(zone,id,{groundAt:(x,z)=>c.supportedHeight(x,z),canStand:free});scene.updateMatrixWorld(true);
const [x1,z1,x2,z2]=PASSAGE.rect,mid=PASSAGE.mid,wing=zone.wings.find(w=>w.id==='8f_passage'),door=zone.accessDoors.BRIDGE_ACCESS,at=door.closedBox.getCenter(new THREE.Vector3());

// The door hangs in the outer wall, and nothing is left of the corner where it used to be.
assert(Math.abs(at.x-(FLOOR_CORNERS[id][0]+OUTLINE[2]))<.05&&Math.abs(at.z-mid)<.05,'the bridge begins at the outer wall');assert(door.closed&&door.portal==='bridge_from_first');
for(let z=-7;z<3;z+=.25)assert(c.checkCollision(GALLERY.east,z),'the east wall of the gallery is closed at '+z);

// On foot, both ways, in one walk; and down the middle there is always room for two.
const lift=[CORE_ORIGINS[id][0],CORE_ORIGINS[id][1]+1.5],walk=points=>{for(const [x,z] of points)for(let i=0;;i++){const dx=x-c.position.x,dz=z-c.position.z,d=Math.hypot(dx,dz);if(d<.03)break;const from=c.position.clone();c.moveWithCollision(dx/d*Math.min(.05,d),dz/d*Math.min(.05,d));assert(i<2000&&from.distanceTo(c.position)>.001,'stuck at '+c.position.toArray().map(v=>v.toFixed(1)));}};
const spawn=WORLD_SPAWNS.first_bridge_return.pos,out=[[-5.2,4],[-5.2,mid],[spawn[0],mid]];c.teleport(lift[0],1.7,lift[1]);walk(out);walk([[-5.2,mid],[PHOTO_AT[0],PHOTO_AT[2]+2],[-5.2,4],lift]);
for(let x=x1+.2;x<x2-.4;x+=.2){let best=0,run=0;for(let z=z1;z<z2;z+=.1){run=free(x,z)?run+.1:0;best=Math.max(best,run);}assert(best+2*c.playerRadius>1.9,`only ${(best+2*c.playerRadius).toFixed(1)} m wide at x ${x.toFixed(1)}`);}

// Whoever crosses arrives before the door, looking down the passage; the story sets one down where it begins.
const west=yaw=>[-Math.sin(yaw),-Math.cos(yaw)],back=WORLD_SPAWNS.first_bridge_return,start=WORLD_SPAWNS.m6_8f_bridge_entry;
assert(free(back.pos[0],back.pos[2])&&x2-back.pos[0]>1&&x2-back.pos[0]<2.5&&west(back.yaw)[0]<-.99);assert(free(start.pos[0],start.pos[2])&&Math.abs(start.pos[2]-mid)<1&&start.pos[0]-x1<2&&west(start.yaw)[0]>.99);
const portal=ROUTE_PORTALS.find(p=>p.id==='first_to_bridge'),[low,high]=portal.bounds;assert(low[0]<at.x&&high[0]>at.x&&low[2]<mid&&high[2]>mid&&!(back.pos[0]>low[0]),'the crossing lies at the door, and one does not arrive in it');

// Taps, arrows, and the hunter with his narrower shoulders.
const guide=new NavGuide({scene,controller:c,worldRouter:router,director:{awaitingZone:'second_campus_5f'}});c.enabled=true;
const long=p=>p.reduce((sum,q,i)=>i?sum+Math.hypot(q.x-p[i-1].x,q.z-p[i-1].z):0,0),near=[at.x-.9,mid],spots=[[lift,near],[near,lift],[near,[PHOTO_AT[0],PHOTO_AT[2]+2]],[[-5.2,mid],near]];
const nav=new StalkerNav({colliders:zone.colliders,groundAt:makeGroundProbe(zone.walkables),radius:.28});let ways=0;
for(const [a,b] of spots){
  const from={x:a[0],z:a[1]},to={x:b[0],z:b[1]},tap=guide.way(from,to);assert(tap,'no way for a tap from '+a);assert(Math.hypot(tap.at(-1).x-to.x,tap.at(-1).z-to.z)<.6);
  const hunt=nav.findPath(from,to);assert(hunt?.complete,'he does not find from '+a+' to '+b);assert(long(hunt.points)<Math.hypot(a[0]-b[0],0)+Math.abs(a[1]-mid)+Math.abs(b[1]-mid)+4,'no detour');ways+=2;
}
c.teleport(lift[0],1.7,lift[1]);assert(guide.update()?.length,'arrows from the lift');c.teleport(-5.2,1.7,mid+.3);const arrows=guide.update();assert(arrows?.length&&arrows.at(-1).x>x1+2,'in the gallery the arrows turn into the passage');guide.dispose();

// Hunted down there one has somewhere to go; the photograph is seen down the whole gallery as before.
const spot=zone.hidingSpots.find(s=>s.id==='8f_passage_cupboard');assert(spot&&free(spot.front.x,spot.front.z),'a place to hide');
const ray=new THREE.Raycaster(),photo=zone.zoneGroup.getObjectByName('IdentityHistoryGroupPhoto');assert(photo);
for(const x of [-5.7,-5.2,-4.7])for(const [dx,dy] of [[0,0],[-.9,.7],[.9,.7],[-.9,-.5],[.9,-.5]]){const eye=new THREE.Vector3(x,1.7,3.2),way=new THREE.Vector3(PHOTO_AT[0]+dx,PHOTO_AT[1]+dy,PHOTO_AT[2]).sub(eye);ray.set(eye,way.clone().normalize());ray.far=way.length()+.3;const hit=ray.intersectObject(zone.zoneGroup,true).find(h=>!/WingPane/.test(h.object.name)&&![h.object.material].flat().every(m=>m.visible===false||m.transparent));assert(hit?.object===photo,'something stands before the photograph: '+(hit?.object.name||hit?.object.parent?.name));}
assert(wing.openings[0].width>=2.9,'open to the gallery');
say(`PASS the passage to the bridge: ${(x2-x1).toFixed(1)} m from the gallery to the outer wall, ${ways} ways found, the photograph in sight from the lift end`);process.exit(0);
