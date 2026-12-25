// The hand-built furniture shares one finish with grain, wear and edges, keeps to the
// hospital's muted colours, brings no pictures of its own, and stays cheap to build and draw.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as THREE from 'three';
let canvases=0;
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>(canvases++,{getContext:()=>context})};
console.info=console.warn=()=>{};
const {addModel}=await import('../src/art/NightFurnishings.js');
const {finishMaterial,kindOf,KIND}=await import('../src/art/FinishSurface.js');
const K=await import('../src/art/WingKit.js');
const F=await import('../src/art/FinishPieces.js');
const G=await import('../src/art/Greenery.js');
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');

// 1. Every piece in the kit can be built, is whole, and says what it is made of.
const stage=new THREE.Group(),material=finishMaterial(),pieces=[];
for(const [name,make] of Object.entries(K))if(typeof make==='function'&&make.length<=4&&/^s\b|^\(s\b/.test(make.toString()))pieces.push([name,s=>make(s)]);
pieces.push(['folded-chair',s=>F.wheelchair(s,0,.22)],['open-chair',s=>F.wheelchair(s)],['sofa',s=>F.sofa(s,3)],['vase',s=>G.bunch(s,0,0,0)],['wreath',s=>G.wreath(s,1)],['flower-basket',s=>G.standingBasket(s,1)],['planter',s=>G.trough(s,2.2,.62,.45,1)],['goods-row',s=>F.goodsRow(s,-.9,.9,0,0,5)]);
assert(pieces.length>50,'the kit lost pieces: '+pieces.length);
const before=canvases;let heaviest=['',0];
for(const [name,make] of pieces){
  const mesh=addModel(stage,'finish-test-'+name,make),g=mesh.geometry,n=g.attributes.position.count;
  assert.equal(mesh.material,material,name+' has a material of its own');
  for(const [key,size] of [['position',3],['normal',3],['color',3],['faceSpot',4],['madeOf',1]]){
    assert.equal(g.attributes[key]?.count,n,name+' lacks '+key);assert.equal(g.attributes[key].itemSize,size);
    assert(g.attributes[key].array.every(Number.isFinite),name+' has a broken '+key);
  }
  assert(g.index.array.every(i=>i<n),name+' points outside its buffer');
  for(let i=0;i<n;i++){const k=Math.floor(g.attributes.madeOf.getX(i));assert(k>=0&&k<=7,name+' is made of nothing known');}
  for(let i=0;i<n;i+=7){const u=Math.hypot(g.attributes.normal.getX(i),g.attributes.normal.getY(i),g.attributes.normal.getZ(i));assert(Math.abs(u-1)<.02,name+' has a normal of length '+u);}
  g.computeBoundingBox();assert(g.boundingBox.min.y>-.06,name+' sinks into the floor: '+g.boundingBox.min.y);
  const triangles=g.index.count/3;if(triangles>heaviest[1])heaviest=[name,triangles];
}
assert(heaviest[1]<14000,`${heaviest[0]} has ${heaviest[1]} triangles`);
assert.equal(canvases,before,'a piece of furniture painted a picture of its own');

// 2. Same kind, same geometry; the kind of a colour follows the hospital palette.
assert.equal(addModel(stage,'finish-test-chair',K.chair).geometry,addModel(stage,'finish-test-chair',K.chair).geometry);
assert.equal(kindOf(F.T.oak),KIND.wood);assert.equal(kindOf(F.T.steel),KIND.metal);assert.equal(kindOf(F.T.black),KIND.rubber);assert.equal(kindOf(F.T.leaf),KIND.leaf);

// 3. No loud colours: the shared palettes stay as muted as the scanned furniture.
for(const [name,c] of [...Object.entries(F.T),...Object.entries(K.C)]){
  const {s,l}=new THREE.Color(c).getHSL({},THREE.SRGBColorSpace);
  assert(s*(1-Math.abs(2*l-1))<.46,`${name} is too loud (${s.toFixed(2)}, ${l.toFixed(2)})`);
}

// 4. The finish is one program and loads nothing.
const source=readFileSync(new URL('../src/art/FinishSurface.js',import.meta.url),'utf8');
assert.match(source,/customProgramCacheKey/);assert.doesNotMatch(source,/TextureLoader|createElement|\.(png|jpe?g|webp|ktx2)['"]/);
for(const file of readdirSync(new URL('../src/art/',import.meta.url)).filter(f=>/^Finish/.test(f)))
  assert.doesNotMatch(readFileSync(new URL('../src/art/'+file,import.meta.url),'utf8'),/CanvasTexture|fetch\(/,file+' brings its own pictures');

// 5. Real assets stand in where there is one, and each hand-built room stays within budget.
const build=id=>{const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();return new WorldRouter(scene,camera,new FPSController(camera,{addEventListener(){}},[],[],[])).loadZone(id).zoneGroup;};
const ward=build('first_campus_2f');let cots=0;ward.traverse(o=>{if(/^cot-/.test(o.name)||/Wing_cot/.test(o.name))cots++;});
assert.equal(cots,0,'the observation room still has home-made beds');
for(const id of ['first_campus_1f','first_campus_4f','b1_dispatch_hub']){
  const own=new Set(),root=build(id);let hand=0;
  root.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.madeOf||o.material.isMeshBasicMaterial)return;hand++;own.add(o.material);});
  assert(hand>20,id+' has hardly any hand-built furniture');assert.equal(own.size,1,`${id}: ${own.size} finish materials`);
}
console.log(`prop finish ok: ${pieces.length} pieces, heaviest ${heaviest[0]} ${heaviest[1]} triangles`);
