// The pictures of asphalt and grass arrive after the player does, and with a slow line or the low setting
// never. The ground is their colour meanwhile, not white. node scripts/test-ground-colour.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,createElement:()=>({getContext:()=>context,style:{}}),createElementNS:()=>({style:{}})};
const load=THREE.TextureLoader.prototype.loadAsync;
const {getMaterials,materialForSurface,preloadMaterialSurfaces}=await import('../src/art/MaterialRegistry.js');
const all=getMaterials(),luma=m=>{const d=m.map?.image?.data;assert(d,m.name+' has nothing to show');const c=new THREE.Color().setRGB(d[0]/255,d[1]/255,d[2]/255,THREE.SRGBColorSpace).multiply(m.color);return .2126*c.r+.7152*c.g+.0722*c.b;};
for(const name of ['pathGravel','terrainGrass'])for(const m of [all[name],materialForSurface(name,7,5)]){assert(luma(m)<.30,`${m.name} is ${luma(m).toFixed(2)} bright before its picture is here`);assert(luma(m)>.03);}
assert(!all.wall.map,'indoors nothing is shown before it is ready, so nothing stands in for it');
// And the picture takes its place when it comes, on the shared surfaces too.
THREE.TextureLoader.prototype.loadAsync=async url=>Object.assign(new THREE.Texture({width:4,height:4,src:url}),{name:url});
const big=materialForSurface('pathGravel',7,5);await preloadMaterialSurfaces(['asphalt','ground']);
for(const m of [all.pathGravel,all.terrainGrass,big]){assert(!m.map.userData.standIn,m.name+' kept the stand-in');assert(m.normalMap&&m.roughnessMap);}
assert.equal(big.map.repeat.x,3.5);THREE.TextureLoader.prototype.loadAsync=load;
console.log('PASS asphalt and grass have their own colour before, and their own picture after');process.exit(0);
