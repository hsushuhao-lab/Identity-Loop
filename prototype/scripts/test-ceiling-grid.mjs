import assert from 'node:assert/strict';
import {BoxGeometry, Group, MeshStandardMaterial} from 'three';
import {addCeilingGrid} from '../src/art/CeilingGrid.js';

for(const [width,depth,thickness,height,shadow] of [[20,5,.012,.02,true],[24,24,.014,.012,false],[60,4,.014,.012,false]]){
  const parent=new Group(),material=new MeshStandardMaterial();
  addCeilingGrid(parent,material,6,3.184,-2,width,depth,thickness,height,shadow);
  const [batch]=parent.children;
  assert.equal(parent.children.length,1);
  assert.equal(batch.material,material);
  assert.deepEqual(batch.position.toArray(),[6,3.184,-2]);
  assert.equal(batch.castShadow,shadow);
  assert.equal(batch.receiveShadow,shadow);
  const originals=[];
  for(let u=-width/2+.6;u<width/2;u+=.6)originals.push(new BoxGeometry(thickness,height,depth).translate(u,0,0));
  for(let v=-depth/2+.6;v<depth/2;v+=.6)originals.push(new BoxGeometry(width,height,thickness).translate(0,0,v));
  for(const name of ['position','normal','uv']){
    assert.deepEqual(Array.from(batch.geometry.attributes[name].array),originals.flatMap(g=>Array.from(g.attributes[name].array)));
  }
  const indices=originals.flatMap((g,i)=>Array.from(g.index.array,k=>k+i*g.attributes.position.count));
  assert.deepEqual(Array.from(batch.geometry.index.array),indices);
}
console.log('PASS ceiling rails retain all vertices, indices, UVs, normals, material and shadow settings');
