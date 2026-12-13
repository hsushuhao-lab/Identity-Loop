import assert from 'node:assert/strict';
import * as THREE from 'three';
import {paperWall} from '../src/art/HospitalWallpaper.js';
import {wearDoor316} from '../src/art/FurniturePatina.js';
import {roomSurface} from '../src/art/WardSurfaceWear.js';

// Exercise the live material hooks using Three's installed physical shader.
function checkRelief(material,reads){
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  material.onBeforeCompile(shader);
  const source=shader.fragmentShader;
  assert(source.includes('float wearHeight'));
  assert(source.includes('dFdx(wearHeight)'));
  assert(source.indexOf('#include <normal_fragment_maps>')<source.indexOf('dFdx(wearHeight)'));
  assert(source.indexOf('dFdx(wearHeight)')<source.indexOf('#include <lights_physical_fragment>'));
  assert.equal(source.match(/texture2D\(/g)?.length||0,reads,'no extra height reads');
}
const door=new THREE.Group();
checkRelief(wearDoor316(door).material,0);

const images=[];
globalThis.Image=class {
  width=1280;
  set src(url){images.push(url);this.onload();}
};
const frames=[];
globalThis.requestAnimationFrame=fn=>frames.push(fn);
const oldLoad=THREE.TextureLoader.prototype.load;
THREE.TextureLoader.prototype.load=(url,loaded)=>{images.push(url);loaded(new THREE.Texture());};
const base=new THREE.MeshStandardMaterial();
const floor=roomSurface(base,'floor');
floor.name='hospital/floor';
floor.userData={repeatX:1,repeatY:1,physicalMetres:3,physicalMetresY:3};
floor.onBeforeRender();
assert.equal(floor.customProgramCacheKey(),base.customProgramCacheKey());
frames.shift()();
assert.equal(images.length,0);
frames.shift()();
THREE.TextureLoader.prototype.load=oldLoad;
delete globalThis.requestAnimationFrame;
const clone=floor.clone();
clone.onBeforeRender();
checkRelief(clone,2);

const paint=new Proxy({getImageData:()=>({data:new Uint8Array(256*256*4)})},{get:(o,k)=>o[k]||(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>paint})};
const finishes=['first_campus_3f','first_campus_4f','first_campus_1f'].map(zone=>
  paperWall(new THREE.Mesh(new THREE.BoxGeometry(3,3,.2),base),zone).material);
await Promise.resolve();
assert.equal(images.length,2,'one wear image and one damp image in total');
assert.equal(finishes[0].roughnessMap,finishes[1].roughnessMap);
assert.notEqual(finishes[0].roughnessMap,finishes[2].roughnessMap);
for(const finish of finishes){
  assert(finish.roughnessMap.repeat.equals(finish.map.repeat));
  assert.equal(finish.roughnessMap.image.width,512);
  assert.equal(finish.roughnessMap.colorSpace,THREE.NoColorSpace);
  assert(finish.normalScale.x>.25);
}
console.log('PASS relief applies after normals, stock samples reused, delayed shared moisture maps align on both wall heights');
