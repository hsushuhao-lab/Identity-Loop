import assert from 'node:assert/strict';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {paperWall,dressHospitalWalls} from '../src/art/HospitalWallpaper.js';

const size=256,ink=new Uint8ClampedArray(size*size*4);
for(let y=0;y<size;y++)for(let x=0;x<size;x++)ink[(y*size+x)*4]=90+(x===0?60:0)+(y===0?50:0);
const ctx=new Proxy({getImageData:()=>({data:ink})},{get:(target,key)=>target[key]||(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const original=new THREE.MeshStandardMaterial();
for(const [zone,z,rounded] of [['skybridge',2,false],['skybridge',-2,false],['first_campus_8f',-8,true],['first_campus_8f',-12,false],['first_campus_3f',-2.42,false]]){
  const geometry=rounded?new RoundedBoxGeometry(20,.5,.35,2,.012):new THREE.BoxGeometry(20,.5,.35);
  const mesh=new THREE.Mesh(geometry,original);mesh.position.set(10,2.95,z);
  const originalUV=geometry.attributes.uv.clone(),oldGroups=geometry.groups.slice(),oldIndex=geometry.index?.clone();
  paperWall(mesh,zone);
  assert.equal(mesh.material.length,2);
  assert.equal(geometry.groups.length,2,'one draw per actual finish');
  const preserved=geometry.groups.find(g=>mesh.material[g.materialIndex]===original);
  const kept=new Set();
  for(let j=preserved.start;j<preserved.start+preserved.count;j++){
    const k=geometry.index.getX(j);kept.add(k);
    assert.equal(geometry.attributes.uv.getX(k),originalUV.getX(k));
    assert.equal(geometry.attributes.uv.getY(k),originalUV.getY(k));
  }
  for(const group of oldGroups){
    const outward=zone==='first_campus_3f'||z<(zone==='first_campus_8f'?-10:0)?5:4;
    const expected=[2,3,outward].includes(group.materialIndex);
    for(let j=group.start;j<group.start+group.count;j++)assert.equal(kept.has(oldIndex?oldIndex.getX(j):j),expected);
  }
}
const root=new THREE.Group(),partition=new THREE.Mesh(new THREE.BoxGeometry(.4,3.2,6),original);
partition.position.set(70,1.6,-7.5);partition.userData.wallpaper=true;root.add(partition);
const glass=new THREE.Mesh(new THREE.PlaneGeometry(60,1.8),new THREE.MeshStandardMaterial({transparent:true,opacity:.22}));root.add(glass);
const glassUV=glass.geometry.attributes.uv.clone(),glassMaterial=glass.material;
dressHospitalWalls(root,'second_campus_2f');
assert.equal(partition.geometry.groups.length,2);
const styles=partition.material.map(m=>m.userData.wallpaperStyle);
assert.deepEqual(new Set(styles),new Set(['linen','clinic']));
for(const material of partition.material){
  const normal=material.normalMap;
  assert(material.map && !material.bumpMap && normal && material.roughnessMap,'indoor Standard shader map combination');
  assert.equal(material.map.colorSpace,THREE.SRGBColorSpace);
  assert.equal(normal.colorSpace,THREE.NoColorSpace);
  assert.equal(normal.flipY,material.map.flipY);
  assert.equal(normal.wrapS,THREE.RepeatWrapping);
  assert.equal(normal.wrapT,THREE.RepeatWrapping);
  assert.equal(normal.image.width,size);
  const channel=(x,y,n)=>normal.image.data[(y*size+x)*4+n];
  assert(channel(size-1,3,0)<128&&channel(1,3,0)>128,'height slope wraps across the horizontal wallpaper seam');
  assert(channel(3,size-1,1)>128&&channel(3,1,1)<128,'canvas-down and UV-up slope wraps across the vertical seam');
  assert.equal(channel(3,3,2),255,'flat paper faces out');
  assert.equal(material.roughnessMap.image.data[1],255);
  assert.equal(material.roughness,.86);
}
assert.equal(partition.material[0].roughnessMap,partition.material[1].roughnessMap,'shared neutral roughness');
for(const group of partition.geometry.groups){
  for(let j=group.start;j<group.start+group.count;j++){
    const i=partition.geometry.index.getX(j),nx=partition.geometry.attributes.normal.getX(i);
    if(Math.abs(nx)<.99)continue;
    assert.equal(styles[group.materialIndex],nx<0?'linen':'clinic');
    const worldZ=partition.position.z+partition.geometry.attributes.position.getZ(i);
    assert.ok(Math.abs(partition.geometry.attributes.uv.getX(i)*.64+nx*worldZ)<.00001);
  }
}
assert.equal(glass.material,glassMaterial);
assert.deepEqual([...glass.geometry.attributes.uv.array],[...glassUV.array]);
let afterPaint,atIdle;
globalThis.requestAnimationFrame=fn=>{afterPaint=fn;};
globalThis.requestIdleCallback=fn=>{atIdle=fn;};
const paper=new THREE.Mesh(new THREE.BoxGeometry(3,3,.2),original);
paperWall(paper,'first_campus_4f');
const wall=paper.material,albedo=wall.map;
assert.equal(wall.normalMap.image.width,1,'initial shader already has a neutral normal map');
const timer=globalThis.setTimeout;
try{
  globalThis.setTimeout=fn=>fn();
  afterPaint();assert.equal(wall.normalMap.image.width,1);
  atIdle();assert.equal(wall.normalMap.image.width,size);
  assert.equal(wall.map,albedo,'first and settled wallpaper use exactly the same colour print');
}finally{
  globalThis.setTimeout=timer;delete globalThis.requestAnimationFrame;delete globalThis.requestIdleCallback;
}
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
const noPixels=new THREE.Mesh(new THREE.BoxGeometry(3,3,.2),original);
paperWall(noPixels,'b2_archive');
assert.equal(noPixels.material.normalMap.image.width,1,'headless geometry audits need no pixel renderer');
console.log('PASS wallpaper: interior metric repeat, original outward faces and sill UVs, glazing, same first-frame print, shared Standard shader channels and wrapped baked relief');
