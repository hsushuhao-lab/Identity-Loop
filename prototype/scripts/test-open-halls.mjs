// Where nothing is locked, nothing stands in the way: no glass round the tree of the ground floor and none round the
// chairs of the emergency department; no wall in front of the lifts on the second, the third, the fifth, the seventh and
// the eighth floor, where one looks straight at the waiting room, the library, the intensive care, the day room of the
// home and the exhibition. Only the ward keeps the two doors it needs.
// node scripts/test-open-halls.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js');
const {OPEN_FOYERS}=await import('../src/world/shared/FloorSkeleton.js'),{TREE}=await import('../src/art/LobbyHall.js'),{FOYER_PLACES}=await import('../src/art/FoyerPieces.js');
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),V=THREE.Vector3,B=THREE.Box3;
const load=id=>{const zone=router.loadZone(id);c.position.y=1.7;scene.updateMatrixWorld(true);return zone;};
const solids=zone=>zone.colliders.filter(b=>b?.isBox3&&!b.isEmpty());
const tall=(zone,x,z,r=0,over=1.25)=>solids(zone).some(b=>b.min.y<1.6&&b.max.y>over&&Math.hypot(Math.max(b.min.x-x,0,x-b.max.x),Math.max(b.min.z-z,0,z-b.max.z))<=r);
const panes=(zone,area)=>{const found=[];zone.zoneGroup.traverse(o=>{if(!o.isMesh)return;const m=[o.material].flat()[0];if(!(o.userData.wardPane||o.name==='WingPane'||m?.transparent&&m.opacity<.5&&m.opacity>.05&&!m.map))return;const box=new B().setFromObject(o);if(box.max.y-box.min.y>.8&&box.intersectsBox(area))found.push(box);});return found;};
const open=(x,z)=>!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null;
/** Every fifteen centimetres of a straight walk. */
const walk=(from,to)=>{const n=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.15);for(let i=0;i<=n;i++){const x=from[0]+(to[0]-from[0])*i/n,z=from[1]+(to[1]-from[1])*i/n;if(!open(x,z))return [x.toFixed(2),z.toFixed(2)];}return null;};

// The tree stands in the hall: within four and a half metres no pane, nothing over the hip but itself, a way to it from every side.
{
  const zone=load('first_campus_1f'),[x,z]=TREE;assert.deepEqual(panes(zone,new B(new V(x-4.7,0,z-4.2),new V(x+4.7,3.2,z+4.8))),[],'glass beside the tree');
  for(let a=0;a<48;a++)for(const r of [2.2,3.1,4.0]){const px=x+Math.cos(a*Math.PI/24)*r,pz=z+Math.sin(a*Math.PI/24)*r;assert(!tall(zone,px,pz),`something stands beside the tree at ${px.toFixed(1)},${pz.toFixed(1)}`);}
  let free=0;for(let a=0;a<48;a++){const at=r=>[x+Math.cos(a*Math.PI/24)*r,z+Math.sin(a*Math.PI/24)*r];if(!walk(at(4.3),at(2.0)))free++;}assert(free>=22,`one gets to the tree from ${free} of 48 sides`);
  assert.equal(walk([-8,11],[-8,3.4]),null,'from the lifts straight to it');
}
// The chairs of the emergency department: only the wall with the numbers behind them, open to the hall on the other three sides.
{
  const zone=load('first_campus_2f'),wing=zone.wings.find(w=>w.id==='2f_waiting'),[x1,z1,x2,z2]=wing.rect;
  assert.deepEqual(panes(zone,new B(new V(x1-.4,0,z1+.3),new V(x2+.4,3.2,z2+.4))),[],'glass round the waiting area');
  for(let z=z1+.6;z<z2+.4;z+=.3)for(const x of [x1-.1,x2+.1])assert(!solids(zone).some(b=>b.max.y>1.25&&x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z),`a wall beside the chairs at ${x.toFixed(1)},${z.toFixed(1)}`);
  for(let x=x1;x<x2;x+=.3)assert(!solids(zone).some(b=>b.max.y>1.25&&x>b.min.x&&x<b.max.x&&z2+.1>b.min.z&&z2+.1<b.max.z),`a wall before the chairs at ${x.toFixed(1)}`);
  assert.equal(walk([-14.8,2.1],[-1,2.1]),null,'one cannot walk across in front of the chairs');for(const x of [-14.4,-2.0])assert.equal(walk([x,2.4],[x,-13]),null,'the way past the chairs is shut at '+x);
  assert(zone.zoneGroup.getObjectByName('Wing_QueueBoard'),'the numbers are not called any more');
}
// From the lift to the front: one room, sixteen metres wide, with two pillars in it.
assert.deepEqual([...OPEN_FOYERS].sort(),['first_campus_2f','first_campus_3f','first_campus_5f','first_campus_7f','first_campus_8f']);
{
  const id='first_campus_8f',zone=load(id),[cx,cz]=CORE_ORIGINS[id],wing=zone.wings.find(w=>w.id==='8f_auditorium'),door=wing.openings[0];
  for(let x=-7.6;x<=7.6;x+=.2)assert(!tall(zone,cx+x,cz-4,0,2.2),`${id}: a wall in front of the lifts at ${x.toFixed(1)}`);
  assert(Math.abs(door.at-(cz-6))<.2,id+': the front is not where the foyer ends');
  assert.equal(walk([cx,cz+3],[cx,cz-7]),null,id+': not straight in from the lift');
  // Seen from the lift the room behind the front is there.
  const {showWings}=await import('../src/world/shared/FloorWings.js');for(const [x,z] of [[0,3],[-7,3],[7,3]]){showWings(zone,{x:cx+x,y:1.7,z:cz+z});assert(wing.group.visible,`${id}: the room vanishes seen from ${x},${z}`);}
  // Both sides are walls up to the corner of the plan: no narrow piece beside it that leads nowhere.
  for(const side of [-1,1])for(let z=-3.8;z>=-5.8;z-=.2)assert(tall(zone,cx+side*8,cz+z,.12,2.2),`${id}: the ${side<0?'west':'east'} side is open at ${z.toFixed(1)}`);
}
// Third floor: straight ahead of the lifts two meeting rooms, one behind the other, with solid walls and doors of wood; right of
// them a passage of four metres to the library. Nothing of the old empty hall is left, and no glass one is looked at through.
{
  const id='first_campus_3f',zone=load(id),[cx,cz]=CORE_ORIGINS[id],rooms=['3f_classroom','3f_meeting'].map(n=>zone.wings.find(w=>w.id===n)),library=zone.wings.find(w=>w.id==='3f_library'),into=library.openings[0],west=2.7,east=6.9,front=-4,end=-16.5;
  for(let z=front-.4;z>=end+.2;z-=.5)for(let x=west+.25;x<=(z<=-9.5?east-.15:east+.9);x+=.2)assert(!solids(zone).some(b=>b.max.y>2.2&&cx+x>b.min.x&&cx+x<b.max.x&&cz+z>b.min.z&&cz+z<b.max.z),`${id}: a wall in the passage at ${x.toFixed(1)},${z.toFixed(1)}`);
  // Closed towards the lifts and towards the passage, but for the two doors; and not one pane in either wall.
  for(let x=-7.8;x<=west;x+=.2)assert(tall(zone,cx+x,cz+front,.12,2.2),`${id}: a meeting room is open to the lifts at ${x.toFixed(1)}`);
  const doors=rooms.map(r=>r.openings.find(o=>o.axis==='z'));for(let z=end+.3;z<=front;z+=.2)assert(tall(zone,cx+west,cz+z,.12,2.2)||doors.some(o=>Math.abs(cz+z-o.center)<o.width/2+.15),`${id}: a meeting room is open to the passage at ${z.toFixed(1)}`);
  assert.equal(panes(zone,new B(new V(cx-7.8,.3,cz+front-.3),new V(cx+west+.3,2.8,cz+front+.3))).length+panes(zone,new B(new V(cx+west-.3,.3,cz+end+.3),new V(cx+west+.3,2.8,cz+front))).length,0,id+': one looks into the meeting rooms');
  for(const o of doors)assert.equal(o.kind,'wood');
  // Both are larger than the classroom was wide, and they share a wall with a door in it.
  const area=r=>(r.rect[2]-r.rect[0])*(r.rect[3]-r.rect[1]);assert(area(rooms[0])>90&&area(rooms[1])>90,'small rooms: '+rooms.map(area));{const o=rooms[0].openings[1],aisle=o.at-1;assert.equal(walk([doors[0].at-1.2,doors[0].center],[doors[0].at-2.6,aisle])||walk([doors[0].at-2.6,aisle],[o.center,aisle]),null,id+': no way through the first room');}
  assert.equal(walk([rooms[0].openings[1].center,rooms[0].openings[1].at-1],[rooms[0].openings[1].center,rooms[0].openings[1].at+1]),null,id+': no door between the meeting rooms');
  assert(Math.abs(into.at-(cz-16.6))<.2&&into.axis==='x'&&into.center-into.width/2>cx+west&&into.center+into.width/2<cx+east+.1,id+': the library is not at the end of the passage');
  const mid=(west+east)/2;assert.equal(walk([cx,cz+3],[cx,cz-.9]),null,id+': no way out of the lift');assert.equal(walk([cx,cz-.9],[cx+mid,cz-1.6]),null,id+': no way to the passage');assert.equal(walk([cx+mid,cz-1.6],[into.center,into.at+1.1])||walk([into.center,into.at+1.1],[into.center,into.at-1.5]),null,id+': not straight into the library');
  for(const o of doors)assert.equal(walk([o.at+1.4,o.center],[o.at-1.3,o.center]),null,id+': not into a meeting room');
  const {showWings}=await import('../src/world/shared/FloorWings.js');for(const [x,z] of [[mid,-1],[mid,-8],[mid,-15],[12,-7.5]]){showWings(zone,{x:cx+x,y:1.7,z:cz+z});assert(rooms.every(r=>r.group.visible),`${id}: a meeting room vanishes seen from ${x},${z}`);}
  // 302 opens on the lift hall, where every floor has a door, and is no neighbour of the door of 316 any more.
  const door=zone.levelInstance.office302Door.getWorldPosition(new V()),desk=zone.levelInstance.officeDoorLeaf.getWorldPosition(new V());assert(Math.abs(door.x-cx-8)<.8&&Math.abs(door.z-cz+.75)<.9,'302 is entered at '+door.toArray().map(v=>v.toFixed(1)));assert(Math.hypot(door.x-desk.x,door.z-desk.z)>5,'302 and 316 are door by door');
  for(let x=.3;x<=3.4;x+=.2)assert(tall(zone,x,2.5,.12,2.2),'302 is still open to the corridor at '+x.toFixed(1));
  for(let z=-3.8;z>=-5;z-=.2)assert(tall(zone,cx+8,cz+z,.12,2.2),`${id}: the east side is open at ${z.toFixed(1)}`);
}
// Fifth floor: up to the front of the intensive care nothing stands; seventh: no wall at all, and on either side of the post of
// those who care, which stands in the middle, a way into the day room.
for(const [id,wingId,wall] of [['first_campus_5f','5f_icu',true],['first_campus_7f','7f_day',false]]){
  const zone=load(id),wing=zone.wings.find(w=>w.id===wingId),{showWings}=await import('../src/world/shared/FloorWings.js');
  for(let x=-6.8;x<=7.6;x+=.2)assert(!tall(zone,x,2,0,2.2),`${id}: a wall in front of the lifts at ${x.toFixed(1)}`);
  let front=0;for(let x=-6.8;x<=6.8;x+=.2)if(tall(zone,x,0,.05,2.2))front++;assert(wall?front>50:front===0,`${id}: ${front} of 69 places in front of the lifts are walls`);
  for(const [from,to] of wall?[[[0,9],[0,.7]]]:[[[-3.65,6.2],[-3.65,-4]],[[5.2,6.2],[5.2,-4.2]]])assert.equal(walk(from,to),null,id+': not straight on from the lift');
  // On the fifth floor rows of chairs stand on either side: from the left door one goes behind them, past the lifts, to the right one.
  const across=wall?[[-6.9,4.6],[-6.9,8.1],[1.2,8.1],[2.4,6.0],[6.8,5.9]]:[[-6.6,4.6],[6.6,4.6]];for(let i=1;i<across.length;i++)assert.equal(walk(across[i-1],across[i]),null,id+': not across the hall from the left door to the right one');
  for(const [x,z] of [[0,9],[-7,9],[7,8.6],[-7,1],[7,1]]){showWings(zone,{x,y:1.7,z});assert(wing.group.visible,`${id}: the room in front vanishes seen from ${x},${z}`);}
  assert(!Object.keys(zone.accessDoors||{}).some(k=>/gate/.test(k)),id+' has a gate');
}
{
  const zone=load('first_campus_4f');let wall=0;for(let x=-7.6;x<=7.6;x+=.2)if(tall(zone,x,2,0,2.2))wall++;assert(wall>50&&zone.wardDoor,'the ward has lost its gate');
}
// Second floor: from the lift over the hall to the numbers one waits for, and on both sides past the chairs.
{
  const id='first_campus_2f',zone=load(id),[cx,cz]=CORE_ORIGINS[id];
  for(const dz of [-4,-5,-6])for(let x=-7.6;x<=7.6;x+=.2)assert(!tall(zone,cx+x,cz+dz,0,2.2),`${id}: a wall in front of the lifts at ${x.toFixed(1)},${dz}`);
  for(const x of [-1.1,0,1.1])assert.equal(walk([cx+x,cz+3],[cx+x,cz-7]),null,id+': not straight on from the lift');
  for(const [from,to] of [[[-14.5,7.5],[-14.5,-13]],[[-1.55,7.6],[-1.55,-13]]])assert.equal(walk(from,to),null,id+': the way along the wall is shut');
  assert(!Object.keys(zone.accessDoors||{}).some(k=>/gate/.test(k)),id+' has a gate');
}
// What was set down there can be walked round.
for(const [id,x,z,r] of [['first_campus_8f',...FOYER_PLACES.model,1.75],['first_campus_8f',...FOYER_PLACES.lung,1.75],['first_campus_3f',...FOYER_PLACES.skeleton,.95]]){
  load(id);let free=0;for(let a=0;a<24;a++)if(open(x+Math.cos(a*Math.PI/12)*r,z+Math.sin(a*Math.PI/12)*r))free++;assert(free>=23,`${id}: only ${free} of 24 places round it are free`);
}
say('PASS no glass round the tree and the chairs, no wall in front of the lifts on five floors, and the ward keeps its gate');process.exit(0);
