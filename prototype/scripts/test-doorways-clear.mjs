// Wall pieces streamed in after a doorway was cut do not hang in it or over it, in
// front of the player; what stands beside the doorway stays exactly as it was.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {readFileSync} from 'node:fs';
import {clearDoorways} from '../src/world/shared/FloorWings.js';
const opening={axis:'x',at:0,center:0,width:1.6,outer:.1,inside:-1,corridor:1};
const zone={wings:[{openings:[opening]}]};
const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).toNonIndexed().translate(x,y,z);
// One mesh, as the baked models arrive: a panel over the door, its picture lamp, and two frames beside it.
const panel=box(1.1,.7,.04,.1,1.7,.14),lamp=box(.5,.06,.2,.1,2.45,.30),left=box(.9,.7,.04,-2.2,1.7,.14),right=box(.9,.7,.04,2.2,1.7,.14);
const mesh=new THREE.Mesh(mergeGeometries([panel,lamp,left,right])),root=new THREE.Group();root.add(mesh);
const gone=clearDoorways(zone,root);
assert.equal(gone,2,'the panel and its lamp');
mesh.geometry.computeBoundingBox();
const p=mesh.geometry.attributes.position;let beside=0;
for(let i=0;i<p.count;i++){assert(Math.abs(p.getX(i))>1.2,'something is left in the doorway');beside++;}
assert.equal(beside,left.attributes.position.count*2,'the frames beside it are whole');
assert.equal(clearDoorways(zone,root),0,'a second time there is nothing to do');
assert.equal(clearDoorways({wings:[]},root),0);
// Every floor with new doors and late models asks for it.
for(const f of ['FirstCampus8FBridgeEntry','FirstCampus2FER','FirstCampus3F','Skybridge']){
  const source=readFileSync(new URL(`../src/world/zones/${f}.js`,import.meta.url),'utf8');
  assert.match(source,/attachRemaster\([\s\S]{0,1200}clearDoorways\(this,root\)/,f);
}
console.log('PASS late models leave the doorways clear');
