// Read the shipped mesh and its placed vertices without a GPU or texture download.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {preloadAssetNames} from '../src/art/AssetRegistry.js';
import {buildHillsidePreview} from '../src/art/LandscapeArt.js';
const ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={createElement:()=>({getContext:()=>ctx})};
global.ProgressEvent??=class{constructor(type,data){Object.assign(this,data,{type});}};
const gltfLoad=GLTFLoader.prototype.loadAsync,textureLoad=T.TextureLoader.prototype.loadAsync;
GLTFLoader.prototype.loadAsync=async function(url){
  const path=new URL('../public'+url,import.meta.url),json=JSON.parse(fs.readFileSync(path,'utf8'));
  for(const buffer of json.buffers)buffer.uri='data:application/octet-stream;base64,'+fs.readFileSync(new URL(buffer.uri,path)).toString('base64');
  for(const key of ['images','materials','textures','samplers'])delete json[key];
  for(const mesh of json.meshes)for(const p of mesh.primitives)delete p.material;
  return this.parseAsync(JSON.stringify(json),'');
};
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
try{await preloadAssetNames(['fern']);}
finally{GLTFLoader.prototype.loadAsync=gltfLoad;T.TextureLoader.prototype.loadAsync=textureLoad;}
const root=new T.Group();buildHillsidePreview(root);root.updateMatrixWorld(true);
const terrain=root.getObjectByName('Visible hillside terrain'),ray=new T.Raycaster();
const results=[];
root.traverseVisible(o=>{
  if(!o.name.startsWith('ArtAsset/fern_'))return;
  const ground=(p)=>{
    ray.set(new T.Vector3(p.x,p.y+3,p.z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObject(terrain,false)[0];return hit?p.y-hit.point.y:null;
  };
  const gaps=[],origin=o.getWorldPosition(new T.Vector3()),b=new T.Box3().setFromObject(o);
  o.traverse(m=>{
    if(!m.isMesh)return;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const p=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
      if(p.y>b.min.y+.04)continue;
      const gap=ground(p);if(gap!==null)gaps.push(gap);
    }
  });
  results.push({name:o.name,origin:origin.toArray(),rootCentreGap:ground(origin),lowVertices:gaps.length,minGap:Math.min(...gaps)});
});
const target=results.find(r=>Math.abs(r.origin[0]-51.92075)<.01&&Math.abs(r.origin[2]+17.11064)<.01);
if(!target)throw Error('Expected hillside fern was not rendered');
console.log(JSON.stringify({target,targetMesh:'fern_02_c',terrain:terrain.name},null,2));
assert(Math.abs(target.rootCentreGap)<.002,'fern origin must meet the final terrain within 2 mm');
assert(target.lowVertices>0&&target.minGap<=.002,'at least one actual root vertex must meet the slope');
