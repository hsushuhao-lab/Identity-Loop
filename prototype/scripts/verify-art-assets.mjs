import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Box3, Vector3 } from 'three';
import { inMetres } from '../src/art/ModelUnits.js';
import { getMaterials, materialForSurface } from '../src/art/MaterialRegistry.js';
import { assetManifest, instantiateAsset } from '../src/art/AssetRegistry.js';
globalThis.ProgressEvent ??= class extends Event { constructor(type, values) { super(type); Object.assign(this, values); } };
const assets=new URL('../public/assets/',import.meta.url);
const records=[];
async function record(file, details={}) {
 const bytes=await readFile(new URL(file,assets));
 records.push({file,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),...details});
 return bytes;
}
for(const [key,file] of Object.entries(assetManifest)) {
 const buffer=await readFile(new URL(`models/${file}`,assets));
 let scene;
 if(file.endsWith('.glb')) {
  if(buffer.readUInt32LE(0)!==0x46546c67||buffer.readUInt32LE(4)!==2||buffer.readUInt32LE(8)!==buffer.length) throw new Error(`Invalid GLB ${file}`);
  if (key === 'campusTree') {
    const jsonLength=buffer.readUInt32LE(12),gltf=JSON.parse(buffer.subarray(20,20+jsonLength).toString());
    gltf.buffers[0].uri='data:application/octet-stream;base64,'+buffer.subarray(28+jsonLength).toString('base64');
    delete gltf.images;delete gltf.textures;delete gltf.materials;
    for(const mesh of gltf.meshes)for(const primitive of mesh.primitives)delete primitive.material;
    scene=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(JSON.stringify(gltf),'')).scene;
  } else scene=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength),'')).scene;
  inMetres(scene);let meshes=0;scene.traverse(o=>{if(o.isMesh)meshes++;});
  if(meshes<(key==='campusTree'?3:10))throw new Error(`Insufficient asset detail ${key}`);
  await record(`models/${file}`,{meshes,dimensions:new Box3().setFromObject(scene).getSize(new Vector3()).toArray()});
 } else throw new Error(`Unexpected model format ${file}`); // leaves are grown in src/art/Greenery.js, not downloaded
}
for(const file of await readdir(new URL('textures/',assets))) {
 if(!file.endsWith('.jpg'))continue;
 const bytes=await record(`textures/${file}`);
 if(bytes[0]!==255||bytes[1]!==216)throw new Error(`Invalid JPEG ${file}`);
}
const annieBytes=await record('characters/annie/annie-trainer.glb');
if(annieBytes.readUInt32LE(0)!==0x46546c67||annieBytes.readUInt32LE(4)!==2||annieBytes.readUInt32LE(8)!==annieBytes.length)throw new Error('Invalid Annie GLB');
const annieManifest=JSON.parse(await readFile(new URL('characters/annie/manifest.json',assets),'utf8'));
if(!JSON.stringify(annieManifest).includes(createHash('sha256').update(annieBytes).digest('hex')))throw new Error('Annie provenance hash mismatch');
for(const file of await readdir(new URL('characters/annie/',assets)))if(file!=='annie-trainer.glb')await record(`characters/annie/${file}`);
const pendingChair=instantiateAsset('officeChair');
if(getMaterials()!==getMaterials()||materialForSurface('wall',3,2)!==materialForSurface('wall',3,2)||pendingChair?.userData.pendingAsset!=='officeChair')throw new Error('Offline registry/cache contract failed');
for(const file of (await readdir(new URL('textures/opening/',assets))).sort()) await record('textures/opening/'+file);
await record('artpass2/night-enamels.webp');
await record('characters/xiaoman.webp');
for(const file of ['masked','witnesses/outpatient'])await record('characters/'+file+'.webp');
for(const file of ['night-prints','heritage-portraits','enamel-boards','reservoir-dusk','reservoir-east','guard-rest-reservoir','night-wear-atlas','administration-reservoir'])await record('artpass2/'+file+'.webp');
for(const file of ['night-guard','night-desk'])await record('characters/security/'+file+'.webp');
for(const file of ['bay-01','ward-504b'])await record('characters/patients/'+file+'.webp');
for(const file of ['room316','station4','guardDesk','guard','emergency2','gallery8','wardRooms','bridgeWatch',...['lin','watch','resident','office','bridge','stalker','triage','ward5','mother','outpatient','pharmacist','salon','volunteer','admin','log','rounds','technician','clerk','cleaner','history','monitor','second','er','patient','cook','library','student','dialysis','theatre','waiting','carer','grandpa','grandma','gardener','mail','lab','crewm','crewf','gown','visitorm','visitorf','porter','janitor','shop','launder','tech','sleeper','therapist','xiaoman','xiaoman-body'].map(who=>'person-'+who)])await record('remaster/'+file+'.glb');
await writeFile(new URL('asset-integrity.json',assets),JSON.stringify({format:1,records},null,2)+'\n');
console.log(`PASS: ${Object.keys(assetManifest).length} GLBs parsed, ${records.length} local files hashed; ${records.reduce((sum,r)=>sum+r.bytes,0)} bytes`);
