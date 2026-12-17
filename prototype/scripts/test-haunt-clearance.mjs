// Synthetic wall and sign only. No game session, save or player.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {SignAnchor} from '../src/world/shared/SignAnchor.js';
import {shiftHauntings} from '../src/art/ShiftHauntings.js';

const ctx=new Proxy({},{get:()=>()=>ctx});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const camera=new THREE.PerspectiveCamera();
camera.position.y=1.65;
const controller={enabled:true,checkCollision:()=>false,supportedHeight:()=>0};
function project(kind,obstacle){
  const zoneGroup=new THREE.Group();
  const wall=new THREE.Mesh(new THREE.BoxGeometry(6,3.2,.22));
  wall.userData.wallpaper=true;
  wall.position.set(0,1.6,-3.11);
  zoneGroup.add(wall);
  if(obstacle)zoneGroup.add(obstacle);
  zoneGroup.updateMatrixWorld();
  const tick=shiftHauntings({currentIdentity:'LI',runSave:{evidence:{}}},controller,()=>false);
  const random=Math.random;
  try{
    Math.random=()=>kind==='seal'?0:.99;
    const zone={zoneGroup};
    // Let the floor entry grace period elapse before testing projection.
    for(let i=0;i<220&&!zoneGroup.getObjectByName('ShiftHaunt_'+kind);i++){
      tick(zone,'fixture',camera,.1,'17:00');
    }
  }finally{Math.random=random;}
  const mark=zoneGroup.getObjectByName('ShiftHaunt_'+kind);
  assert.ok(mark,'the event must still play');
  return new THREE.Box3().setFromObject(mark);
}

// A sign which sticks out from the papered wall, like the 408C bedside plate.
const plaque=SignAnchor.buildWallPlaque({scene:new THREE.Group(),x:-.68,y:1.42,z:-2.95,
  width:.62,height:.23,code:'C',title:'408',drawWhenVisible:true});
plaque.userData.interactable=true;
const notice=new THREE.Mesh(new THREE.PlaneGeometry(.5,.72));
notice.userData.interactable=true;
notice.position.set(-.65,1.68,-2.94);
const poster=new THREE.Mesh(new THREE.PlaneGeometry(6,3));
poster.name='EraPoster/fixture/clean';
poster.position.set(0,1.6,-2.96);
for(const kind of ['seal','shadow']){
  const empty=project(kind);
  assert.ok(empty.min.x<0&&empty.min.y>.04);
  for(const blocker of [plaque,notice]){
    const bounds=new THREE.Box3().setFromObject(blocker).expandByScalar(.08);
    assert.ok(bounds.intersectsBox(empty),'fixture must obstruct the initial projection');
    const relocated=project(kind,blocker);
    assert.ok(!bounds.intersectsBox(relocated),kind+' overlaps a wall sign');
    assert.ok(relocated.min.y>.04,'prefer a clear part of the same wall');
    blocker.visible=false;
    assert.ok(project(kind,blocker).equals(empty),'a hidden sign should not affect placement');
    blocker.visible=true;
  }
  assert.ok(project(kind,poster).max.y<.04,'use the floor when the entire wall is occupied');
}
console.log('PASS: seals and shadows avoid the bed plaque and notice without suppressing wall events.');
