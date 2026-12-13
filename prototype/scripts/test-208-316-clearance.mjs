// Isolate the architectural pieces. No renderer, game session or player state.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {Box3,Group,MeshStandardMaterial,Vector3} from 'three';
import {applyAct1CollisionHotfix} from '../src/world/CollisionHotfix.js';
import {CollisionFactory} from '../src/world/shared/CollisionFactory.js';
import {Doorway} from '../src/world/shared/Doorway.js';
import {SignAnchor} from '../src/world/shared/SignAnchor.js';
import {GeometryFactory} from '../src/world/shared/GeometryFactory.js';

const pen={fillRect(){},strokeRect(){},fillText(){}};
globalThis.document={createElement:()=>({getContext:()=>pen})};
const bounds=mesh=>new Box3().setFromObject(mesh);
const near=(a,b,label)=>assert.ok(Math.abs(a-b)<.00001,label+' ('+a+' vs '+b+')');

function check208(){
  const source=readFileSync(new URL('../src/world/zones/FirstCampus2FER.js',import.meta.url),'utf8');
  const start=source.indexOf('this.gf.buildWall',source.indexOf('// 6. DOCTOR ON-DUTY CHARTING ROOM'));
  const end=source.indexOf('// Charting desk & computer',start);
  const furniture=source.indexOf('CollisionFactory.addBox',end);
  const stop=source.indexOf('// 7. HILLSIDE',furniture);
  assert.ok(start>=0&&end>start&&furniture>end&&stop>furniture);
  const zoneGroup=new Group(),colliders=[];
  const gf={buildWall:GeometryFactory.prototype.buildWall,materials:{wall:new MeshStandardMaterial()},surface:m=>m};
  vm.runInNewContext(source.slice(start,end)+source.slice(furniture,stop),
    {gf,zoneGroup,colliders,Doorway,SignAnchor,CollisionFactory});
  const [left,right]=colliders.filter(box=>box.min.y===0&&box.min.z>-4).sort((a,b)=>a.min.x-b.min.x);
  const frame=zoneGroup.getObjectByName('Doorway_12.5_-3.5');
  const [lintel,,jamb,,leaf]=frame.children.map(bounds);
  near(left.max.x,lintel.min.x,'208 wall and left jamb');
  near(right.min.x,lintel.max.x,'208 wall and right jamb');
  near(left.min.x,9,'west edge');near(right.max.x,16,'east edge');
  assert.ok(jamb.min.x-leaf.max.x>=1.35,'208 usable opening between leaf and opposite jamb');
  const sign=bounds(zoneGroup.children.find(child=>child.name.startsWith('Plaque_208_')));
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
  near(mount.max.z,8.5-.4/2,'316 rear wall and backing');
  assert.ok(mount.min.z-face.max.z>0&&mount.min.z-face.max.z<.002,'paper sits against backing');
  assert.ok(mount.max.x<4.97-.055/2&&mount.min.x>1.75+1.15/2,'clear cork frame and locker');
  assert.ok(notice.children[1].material.isMeshStandardMaterial,'notice must respond to the flashlight');
}

check208();
check316();
console.log('PASS: 208 aligns with its frame and plaque, 316 notice is mounted and lit.');
