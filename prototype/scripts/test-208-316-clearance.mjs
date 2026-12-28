// Isolate the architectural pieces. No renderer, game session or player state.
import {hangRoomDoors} from '../src/world/shared/RoomDoor.js';
import assert from 'node:assert/strict';
import {Box3,Group,Vector3} from 'three';
import {applyAct1CollisionHotfix} from '../src/world/CollisionHotfix.js';
import {CORK_316,LOCKER_316,SOUTH} from '../src/world/Level3FBlockout.js';
import {GeometryFactory} from '../src/world/shared/GeometryFactory.js';

const pen=new Proxy({measureText:text=>({width:text.length*20})},{get:(own,key)=>own[key]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>pen,dataset:{},style:{}})};
const {FirstCampus2FER}=await import('../src/world/zones/FirstCampus2FER.js');
const bounds=mesh=>new Box3().setFromObject(mesh);
const near=(a,b,label)=>assert.ok(Math.abs(a-b)<.00001,label+' ('+a+' vs '+b+')');

function check208(){
  // Build the real floor. Evaluating a slice of its source broke the first
  // time a furniture line was added inside the slice.
  const quiet=console.info;console.info=()=>{};
  let zone;
  try{zone=new FirstCampus2FER(new Group(),new GeometryFactory());zone.build();}
  finally{console.info=quiet;}
  const {zoneGroup,colliders}=zone;
  zoneGroup.updateMatrixWorld(true);
  // The two wall runs either side of the 208 door, on the corridor line z = -3.5. The room stands wall to wall with the
  // treatment room, so its front begins at their common wall.
  const [left,right]=colliders
    .filter(box=>box.min.y===0&&box.max.y>3&&Math.abs((box.min.z+box.max.z)/2+3.5)<.01&&box.min.x>=8.2-.001&&box.max.x<=16+.001)
    .sort((a,b)=>a.min.x-b.min.x);
  assert.ok(left&&right,'208 front wall must have a run on each side of the door');
  const frame=zoneGroup.getObjectByName('Doorway_12.5_-3.5');
  assert.ok(frame,'208 doorway');
  // Its door hangs in it when the floor is finished (RoomDoor.js), and stands open into the room.
  hangRoomDoors(zone);const door=zone.roomDoors['2f_office'];assert.ok(door&&!door.closed,'208 door');zoneGroup.updateMatrixWorld(true);
  const [lintel,,jamb]=frame.children.map(bounds),leaf=bounds(door.leaves[0]);
  near(left.max.x,lintel.min.x,'208 wall and left jamb');
  near(right.min.x,lintel.max.x,'208 wall and right jamb');
  near(left.min.x,8.2,'west edge');near(right.max.x,16,'east edge');
  assert.ok(jamb.min.x-leaf.max.x>=1.35,'208 usable opening between leaf and opposite jamb');
  const sign=bounds(zoneGroup.children.find(child=>child.name==='Plaque_208_急診醫師診療研究室'));
  assert.ok(sign.max.x+.1<left.max.x&&sign.min.x>left.min.x,'208 plaque must clear the door');
  near(sign.min.z,left.max.z,'208 plaque mounted on corridor wall');
  const opening=new Box3(new Vector3(11.9,.1,-5.5),new Vector3(13.1,2,-2));
  assert.ok(![...colliders,leaf,sign].some(box=>opening.intersectsBox(box)),'208 clear approach');
}

function check316(){
  const scene=new Group();
  assert.ok(applyAct1CollisionHotfix({scene,colliders:[]}).doorwayPassable);
  const notice=scene.getObjectByName('MODELING_316_DUTY_RULES_BOARD');
  notice.updateMatrixWorld(true);
  const [mount,face]=notice.children.map(bounds);
  near(mount.max.z,SOUTH.back,'316 rear wall and backing');
  assert.ok(mount.min.z-face.max.z>0&&mount.min.z-face.max.z<.002,'paper sits against backing');
  assert.ok(mount.max.x<CORK_316-1.53-.055/2&&mount.min.x>LOCKER_316[0]+1.15/2,'clear cork frame and locker');
  assert.ok(notice.children[1].material.isMeshStandardMaterial,'notice must respond to the flashlight');
}

check208();
check316();
console.log('PASS: 208 aligns with its frame and plaque, 316 notice is mounted and lit.');
