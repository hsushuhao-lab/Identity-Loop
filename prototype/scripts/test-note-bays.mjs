import assert from 'node:assert/strict';
import * as THREE from 'three';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {WORLD_SPAWNS} from '../src/world/shared/WorldRoutes.js';
import {CORE_ORIGINS} from '../src/world/shared/VerticalCore.js';

const ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>ctx})};
const router=new WorldRouter(new THREE.Scene(),new THREE.PerspectiveCamera(),null);let pictures=0;
for(const id of Object.keys(CORE_ORIGINS)){
  // Include the full set dressing without a player or a game session.
  const zone=router.loadZone(id);
  zone.zoneGroup.updateMatrixWorld(true);
  assert(!zone.interactables.some(o=>o.userData?.kind==='stairs'||o.userData?.type==='travel_selector'),id+' still offers stair travel');
  assert.equal(zone.interactables.filter(o=>o.userData?.id===id+'_elevator').length,1);
  assert(!zone.zoneGroup.getObjectByName('OpenStairLanding'));
  if(id==='first_campus_4f'){
    // Families wait before the ward gate: between the two rows of seats, up to the telephone. The pantry opens on the
    // same hall: along the painted line to the tables, to the lift, before the sinks on both sides, before the counter.
    assert(zone.colliders.some(b=>b.containsPoint(new THREE.Vector3(9.65,1.2,2))),'the meal wing must not lead past the ward gate');
    for(const [x1,z1,x2,z2] of [[.15,1,11.6,1],[2.9,3.35,6.9,3.35],[.1,3,.1,9],[5.5,5.25,20.6,5.25],[9.9,3.46,9.9,8.96],[9.9,3.46,17.2,3.46],[9.9,9.0,18.0,9.0],[20.4,5.25,20.4,9.6],[23.9,3.8,23.9,9.4],[15.9,1.05,18.4,1.05],[18.4,.45,19.6,.45]]){
      const path=new THREE.Box3(new THREE.Vector3(x1-.28,.1,z1-.28),new THREE.Vector3(x2+.28,1.8,z2+.28));
      assert(!zone.colliders.some(b=>b.intersectsBox(path)),'blocked ward aisle '+[x1,z1,x2,z2]);
    }
    for(const [name,x,z] of [['phone',6.4,3.9],['lift',9.9,8.96],['cooler',19.4,-.4]]){
      const eye=new THREE.Vector3(x,1.7,z),target=zone.zoneGroup.getObjectByName('Ward4B_'+name);
      const direction=target.position.clone().setY(1.4).sub(eye).normalize();
      const ray=new THREE.Raycaster(eye,direction,0,2.5);
      const hit=ray.intersectObject(zone.zoneGroup,true).find(h=>h.object.visible&&h.object.material?.opacity!==0);
      let node=hit?.object;while(node&&node!==target)node=node.parent;
      assert(node===target,name+' is hidden');
      assert(!zone.interactables.includes(target),name+' still asks to be read');
    }
  }
  const bay=zone.zoneGroup.getObjectByName('NightNoteBay');
  const furnishings=bay.getObjectByName('GalleryBench');
  assert(furnishings?.isMesh,id+' missing gallery seating');
  const furnitureBox=new THREE.Box3().setFromObject(furnishings);
  assert(Math.abs(furnitureBox.min.y)<.003,id+' floating furniture');
  const base=furnitureBox.clone().expandByScalar(-.025);
  base.max.y=.3;
  assert.equal(zone.colliders.filter(b=>b.intersectsBox(base)).length,1,id+' furniture footprint must have a single collider');
  const point=(x,y,z)=>bay.localToWorld(new THREE.Vector3(x,y,z));
  const walk=(x,z,w,d)=>{
    const swept=new THREE.Box3().setFromCenterAndSize(point(x,1,z),new THREE.Vector3(w,1.96,d));
    assert(!zone.colliders.some(b=>swept.intersectsBox(b)),id+' blocked passage');
  };
  if(id==='first_campus_5f')walk(1.43,1.6,2.2,1.3); // beside the lifts, before the wall the beds do not go through
  else if(id.startsWith('first')){
    walk(0,2.64,4.32,1.06);
    walk(0,6.1,4.2,1.06);
  }else{
    walk(0,2.64,1.06,4.32);
    walk(-2.5,4.78,5.8,1.06);
  }
  // The old stair footprint now offers a wide cross aisle in front of the furnishings.
  if(id==='first_campus_5f');
  else if(id.startsWith('first'))walk(1.52,1.74,1.44,2.12);
  else walk(1.52,1.74,2.12,1.44);
  // The painting hangs where it did, in clear view, and asks nothing of the player.
  {
    assert(!zone.interactables.some(o=>/^(NIGHT_NOTE_|LIFT_SEAL_)/.test(o.userData?.id||'')),id+' still has a note to read');
    const picture=bay.getObjectByName('PatientRelief');
    assert(picture&&bay.getObjectByName('GalleryOil_'+id),id+' lost its painting');
    const eye=bay.localToWorld(new THREE.Vector3(1.43,1.7,2.05)),aim=picture.getWorldPosition(new THREE.Vector3());
    const hit=new THREE.Raycaster(eye,aim.sub(eye).normalize(),0,2.4).intersectObject(zone.zoneGroup,true).find(h=>{
      for(let n=h.object;n;n=n.parent)if(!n.visible)return false;
      return h.object.material?.opacity!==0;
    });
    let node=hit?.object;while(node&&node!==picture)node=node.parent;
    assert(node===picture,id+' painting hidden by '+(hit?.object.name||hit?.object.parent?.name));
    pictures++;
  }
  for(const key of id==='first_campus_1f'?['FOUND_ITEM_'+id]:[]){
    const targets=zone.interactables.filter(o=>o.userData?.id===key);
    assert.equal(targets.length,1,key);
    const data=targets[0].userData;
    assert.equal(data.type,'archive_document');
    assert.equal(data.pages.length,2);
    assert(data.pages.every(p=>p.length>8));
    const eye=zone.verticalCore.root.localToWorld(new THREE.Vector3(-3.25,1.7,-2.05));
    const clearance=new THREE.Box3().setFromCenterAndSize(eye.clone().setY(1),new THREE.Vector3(.74,1.96,.74));
    assert(!zone.colliders.some(b=>clearance.intersectsBox(b)),key+' blocked reading position');
    const ray=new THREE.Raycaster(eye,targets[0].getWorldPosition(new THREE.Vector3()).sub(eye).normalize(),0,2.1);
    const hit=ray.intersectObject(zone.zoneGroup,true).find(h=>h.object.visible&&h.object.material?.opacity!==0);
    assert(hit?.object===targets[0]||hit?.object.parent===targets[0],key+' occluded by '+hit?.object.name);
  }
}
assert.equal(pictures,12);
assert(!Object.keys(WORLD_SPAWNS).some(key=>key.endsWith('_stairs')));
console.log('PASS 12 paintings in clear view, no gallery or seal notes, one lost item, lifts only');
