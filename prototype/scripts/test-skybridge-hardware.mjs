import assert from 'node:assert/strict';
import * as THREE from 'three';
import {solid} from '../src/art/ArtDetails.js';
import {GeometryFactory} from '../src/world/shared/GeometryFactory.js';
import {Skybridge} from '../src/world/zones/Skybridge.js';

const paint=new Proxy({measureText:text=>({width:text.length*20})},{
  get:(context,key)=>context[key]||(()=>({addColorStop(){}}))
});
globalThis.document={querySelector:()=>null,createElement:()=>({getContext:()=>paint})};
const bridge=new Skybridge(new THREE.Scene(),new GeometryFactory());
bridge.build();
bridge.zoneGroup.updateMatrixWorld(true);
const art=bridge.zoneGroup.getObjectByName('ArtRoot_Bridge');
const matrix=new THREE.Matrix4(),vertex=new THREE.Vector3(),expected=new THREE.Vector3();
for(const [name,size,y,first,step] of [
  ['BridgeWindowMullions',[.055,1.8,.08],1.8,2.5,5],
  ['BridgeHandrailBrackets',[.03,.12,.13],1.02,1,2]
]){
  const batch=art.getObjectByName(name);
  assert(batch.isInstancedMesh);
  const reference=solid(new THREE.Group(),bridge.gf.materials.metal,[0,0,0],size);
  assert.equal(batch.material,reference.material);
  assert.equal(batch.castShadow,reference.castShadow);
  assert.equal(batch.receiveShadow,reference.receiveShadow);
  for(const key of ['position','normal','uv'])
    assert.deepEqual(batch.geometry.attributes[key].array,reference.geometry.attributes[key].array);
  const positions=batch.geometry.attributes.position,original=reference.geometry.attributes.position;
  let index=0;
  for(const z of [-1.8,1.8]) for(let x=first;x<60;x+=step){
    reference.position.set(x,y,z);reference.updateMatrix();
    batch.getMatrixAt(index++,matrix);
    assert(matrix.elements.every((value,i)=>Math.abs(value-reference.matrix.elements[i])<1e-6));
    matrix.premultiply(batch.matrixWorld);
    reference.matrixWorld.multiplyMatrices(art.matrixWorld,reference.matrix);
    for(let i=0;i<positions.count;i++){
      vertex.fromBufferAttribute(positions,i).applyMatrix4(matrix);
      expected.fromBufferAttribute(original,i).applyMatrix4(reference.matrixWorld);
      assert(vertex.distanceTo(expected)<1e-6);
    }
  }
  assert.equal(batch.count,index);
  assert(!bridge.interactables.includes(batch));
}
// The original structural posts have independent physical collision at both windows.
for(const z of [-2,2]) for(let x=5;x<60;x+=5){
  const center=new THREE.Vector3(x,1.8,z);
  const box=bridge.colliders.find(collider=>collider.getCenter(new THREE.Vector3()).distanceTo(center)<1e-6);
  assert(box&&box.getSize(new THREE.Vector3()).distanceTo(new THREE.Vector3(.3,1.8,.35))<1e-6);
}
console.log('PASS 84 hardware transforms and all world vertices, metal, normals, UVs, shadows and 22 structural colliders');
