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
// Third floor: on the left the glass of the classroom, up to the corner; right of it one hall as far as the library.
{
  const id='first_campus_3f',zone=load(id),[cx,cz]=CORE_ORIGINS[id],room=zone.wings.find(w=>w.id==='3f_classroom'),library=zone.wings.find(w=>w.id==='3f_library'),into=library.openings[0],corner=-2.7;
  for(let z=-4;z>=-16;z-=.5)for(let x=corner+.4;x<=(z<=-9.5?6.7:7.8);x+=.2)assert(!solids(zone).some(b=>b.max.y>2.2&&cx+x>b.min.x&&cx+x<b.max.x&&cz+z>b.min.z&&cz+z<b.max.z),`${id}: a wall in the hall at ${x.toFixed(1)},${z}`);
  for(const [axis,at,from,to] of [['x',cz-4,cx-7.8,cx+corner],['z',cx-2.6,cz-8,cz-4.1]]){
    let glass=0,n=0;for(let u=from;u<=to;u+=.2){n++;const [x,z]=axis==='x'?[u,at]:[at,u];assert(tall(zone,x,z,.12,2.2),`${id}: the classroom is open at ${x.toFixed(1)},${z.toFixed(1)}`);}
    for(const pane of panes(zone,axis==='x'?new B(new V(from,1,at-.2),new V(to,2.6,at+.2)):new B(new V(at-.2,1,from),new V(at+.2,2.6,to))))glass+=axis==='x'?pane.max.x-pane.min.x:pane.max.z-pane.min.z;assert(glass>(to-from)*.9,`${id}: ${glass.toFixed(1)} m of glass before the classroom`);
  }
  assert(Math.abs(into.at-(cz-16.6))<.2&&into.axis==='x',id+': the library is not at the end of the hall');
  assert.equal(walk([cx,cz+3],[cx,cz-14]),null,id+': not straight on from the lift');assert.equal(walk([cx,cz-14],[into.center,into.at+1.3])||walk([into.center,into.at+1.3],[into.center,into.at-1.5]),null,id+': not straight into the library');
  assert.equal(walk([cx+1,cz-9.6],[room.openings[0].at-1.4,room.openings[0].center]),null,id+': not into the classroom');
  const {showWings}=await import('../src/world/shared/FloorWings.js');for(const [x,z] of [[0,3],[-7,3],[7,3],[2,-5],[7,-7.5],[20,-7.5]]){showWings(zone,{x:cx+x,y:1.7,z:cz+z});assert(room.group.visible,`${id}: the classroom vanishes seen from ${x},${z}`);}
  for(let z=-3.8;z>=-5;z-=.2)assert(tall(zone,cx+8,cz+z,.12,2.2),`${id}: the east side is open at ${z.toFixed(1)}`);
}
// Fifth floor: up to the front of the intensive care nothing stands; seventh: no wall at all, and on either side of the post of
// those who care, which stands in the middle, a way into the day room.
for(const [id,wingId,wall] of [['first_campus_5f','5f_icu',true],['first_campus_7f','7f_day',false]]){
  const zone=load(id),wing=zone.wings.find(w=>w.id===wingId),{showWings}=await import('../src/world/shared/FloorWings.js');
  for(let x=-6.8;x<=7.6;x+=.2)assert(!tall(zone,x,2,0,2.2),`${id}: a wall in front of the lifts at ${x.toFixed(1)}`);
  let front=0;for(let x=-6.8;x<=6.8;x+=.2)if(tall(zone,x,0,.05,2.2))front++;assert(wall?front>50:front===0,`${id}: ${front} of 69 places in front of the lifts are walls`);
  for(const [from,to] of wall?[[[0,9],[0,.7]]]:[[[-3.65,6.2],[-3.65,-4]],[[5.2,6.2],[5.2,-4.2]]])assert.equal(walk(from,to),null,id+': not straight on from the lift');assert.equal(walk([-6.6,4.6],[6.6,4.6]),null,id+': not across the hall from the left door to the right one');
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
