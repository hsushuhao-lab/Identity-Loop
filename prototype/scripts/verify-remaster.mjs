import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {validateBytes} from 'gltf-validator';

const dist=process.argv[2];
const manifest=JSON.parse(await readFile('public/assets/asset-integrity.json','utf8'));
for(const key of ['room316','station4','guardDesk','guard','emergency2','gallery8','wardRooms','bridgeWatch',
  'person-lin','person-watch','person-resident','person-office','person-bridge','person-stalker',
  'person-triage','person-ward5','person-mother','person-outpatient','person-pharmacist','person-salon',
  'person-volunteer','person-admin','person-log','person-rounds','person-technician','person-clerk','person-cleaner','person-history','person-monitor','person-second','person-er','person-patient',
  'person-cook','person-library','person-student','person-dialysis','person-theatre','person-waiting','person-carer','person-grandpa','person-grandma','person-gardener','person-mail','person-lab','person-crewm','person-crewf','person-gown','person-visitorm','person-visitorf','person-porter','person-janitor','person-shop','person-launder','person-tech','person-sleeper','person-therapist','person-xiaoman','person-xiaoman-body']){
  const file=key+'.glb',path='remaster/'+file;
  const bytes=await readFile('public/assets/'+path);
  const report=await validateBytes(bytes,{uri:file});
  const issues=report.issues;
  assert.equal(issues.numErrors+issues.numWarnings,0,
    file+' '+JSON.stringify(issues.messages.filter(m=>m.severity<2).slice(0,4)));
  const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
  // All of them are packed (scripts/blender-people/slim.py): three published extensions, all read by three.js. None asks for
  // a second file.
  const person=key.startsWith('person-');
  assert.deepEqual(gltf.extensionsRequired||[],['EXT_meshopt_compression','EXT_texture_webp','KHR_mesh_quantization'],file+' must be standalone');
  assert(gltf.buffers.every(b=>!b.uri),file+' must be standalone');
  assert.equal(gltf.buffers.filter(b=>!b.extensions?.EXT_meshopt_compression?.fallback).length,1);assert.equal(gltf.buffers.length,2);
  assert(bytes.length<650000,file+' is '+bytes.length+' bytes');
  if(person){
    // The last step of the pipeline (scripts/blender-people/repack.mjs) has been taken: triangles are packed as triangles.
    assert(gltf.meshes.every(m=>m.primitives.every(p=>gltf.bufferViews[gltf.accessors[p.indices].bufferView].extensions.EXT_meshopt_compression.mode==='TRIANGLES')),file+' has not been through repack.mjs');assert(gltf.meshes.every(m=>m.extras.span>0),file+' does not say its unit');}
  assert(gltf.images.length && gltf.images.every(i=>i.bufferView!=null && ['image/jpeg','image/png','image/webp'].includes(i.mimeType)));
  assert(gltf.materials.some(m=>m.pbrMetallicRoughness?.baseColorTexture),file+' should have a textured PBR surface');
  if(key==='guard'){
    assert(gltf.skins.some(s=>s.joints.length>1));
    assert(gltf.nodes.some(n=>n.skin!=null && n.mesh!=null));
    for(const name of ['Idle','Blink','Speak','Listen','LookLeft','LookRight','DeskCall']){
      const clip=gltf.animations.find(c=>c.name===name);
      assert(clip?.channels.length && clip.samplers.some(s=>gltf.accessors[s.input].count>1),name);
    }
  }
  assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.records.find(r=>r.file===path)?.sha256,path);
  let transfer=bytes.length;
  if(dist){
    const dir=dist+'/assets/remaster/';
    const packs=(await readdir(dir)).filter(name=>name.startsWith(file+'.') && name.endsWith('.gz.bin'));
    assert.equal(packs.length,1,file);
    const compressed=await readFile(dir+packs[0]);
    assert(gunzipSync(compressed).equals(bytes) && (await readFile(dir+file)).equals(bytes),file+' must match the original GLB');
    transfer=compressed.length;
  }
  console.log(file,bytes.length,'bytes, transfer',transfer,'meshes',gltf.meshes.length,'materials',gltf.materials.length,
    'textures',gltf.images.length,'clips',gltf.animations?.length??0,'errors',issues.numErrors,'warnings',issues.numWarnings);
}
