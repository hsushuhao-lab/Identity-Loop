import assert from 'node:assert/strict';
import * as THREE from 'three';
import {getMaterials,materialForSurface,preloadMaterialSurfaces,refineIndoorSurfaces} from '../src/art/MaterialRegistry.js';

const textureLoad=THREE.TextureLoader.prototype.loadAsync,imageLoad=THREE.ImageLoader.prototype.loadAsync;
const calls=[],refinements=[];
const retryImage='Wood051_2K-JPG_NormalGL.jpg';
try{
  THREE.TextureLoader.prototype.loadAsync=async url=>{
    calls.push(url);
    // A browser can reject an otherwise intact AVIF during image decode.
    if(url.endsWith('.avif')&&url.includes('PaintedPlaster017'))throw new Error('unsupported image type');
    return new THREE.Texture({src:url});
  };
  const wall=materialForSurface('wall',3,2),floor=materialForSurface('floorWood',6,2);
  await preloadMaterialSurfaces(['plaster','vinyl','terrazzo','wood']);
  assert.equal(calls.filter(url=>url.endsWith('.avif')).length,12);
  assert.equal(calls.filter(url=>url.endsWith('.jpg')).length,3);
  for(const channel of ['Color','NormalGL','Roughness']){
    assert(calls.includes('/assets/textures/PaintedPlaster017_1K-JPG_'+channel+'.jpg'));
  }
  assert.match(floor.map.image.src,/opening\/Wood051_768-JPG_Color\.avif$/);
  assert.match(wall.map.image.src,/PaintedPlaster017_1K-JPG_Color\.jpg$/);
  assert.equal(wall.map.colorSpace,THREE.SRGBColorSpace);
  assert.equal(wall.normalMap.colorSpace,THREE.NoColorSpace);
  assert.equal(floor.roughnessMap.colorSpace,THREE.NoColorSpace);
  const oldMap=floor.map,repeat=floor.map.repeat.clone();
  THREE.ImageLoader.prototype.loadAsync=async url=>{
    const retry=url.endsWith(retryImage)&&!refinements.includes(url);
    refinements.push(url);
    if(retry)throw new Error('transient full-resolution transfer failure');
    return {src:url};
  };
  await refineIndoorSurfaces();
  assert.equal(refinements.length,13);
  assert.equal(new Set(refinements).size,12);
  assert.equal(refinements.filter(url=>url.endsWith(retryImage)).length,2);
  assert.equal(floor.map,oldMap);
  assert(floor.map.repeat.equals(repeat));
  for(const [name,prefix] of Object.entries({wall:'PaintedPlaster017_1K',floor:'Plastic010_2K',floorTile:'Terrazzo001_2K',floorWood:'Wood051_2K'})){
    const base=getMaterials()[name];
    for(const [map,channel] of [['map','Color'],['normalMap','NormalGL'],['roughnessMap','Roughness']]){
      assert(base[map].image.src.endsWith(prefix+'-JPG_'+channel+'.jpg'));
    }
  }
  assert.equal(floor.map.source,getMaterials().floorWood.map.source);
  console.log('PASS: twelve compact maps, original-JPEG decode fallback, all twelve full-resolution maps, single-channel retry and shared UVs.');
}finally{
  THREE.TextureLoader.prototype.loadAsync=textureLoad;THREE.ImageLoader.prototype.loadAsync=imageLoad;
}
