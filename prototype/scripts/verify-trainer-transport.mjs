import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {transposeTrainer} from '../src/art/TrainerTransport.js';

// The two encoded hashes in each pair are backed by a full RGBA comparison.
// Regenerate or repeat the pixel audit with scripts/build-trainer-textures.py.
export function verifyTrainerTransport(original,delivered) {
  const parse=bytes=>{
    assert.equal(bytes.readUInt32LE(0),0x46546c67);
    assert.equal(bytes.readUInt32LE(4),2);
    assert.equal(bytes.readUInt32LE(8),bytes.length);
    const end=20+bytes.readUInt32LE(12);
    assert.equal(bytes.readUInt32LE(end),bytes.length-end-8);
    return {doc:JSON.parse(bytes.subarray(20,end)),bin:bytes.subarray(end+8)};
  };
  const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
  const {doc:a,bin:aBin}=parse(original),{doc:b,bin:bBin}=parse(delivered);
  const variants=JSON.parse(readFileSync(new URL('./trainer-textures/manifest.json',import.meta.url),'utf8'));
  const size=a.bufferViews.length;
  assert.equal(b.bufferViews.length,size);
  const images=new Map(a.images.map((image,i)=>[image.bufferView,i]));
  const replaced=new Set();
  for(let i=0;i<size;i++){
    const av=a.bufferViews[i],bv=b.bufferViews[i];
    const before=aBin.subarray(av.byteOffset||0,(av.byteOffset||0)+av.byteLength);
    const after=bBin.subarray(bv.byteOffset||0,(bv.byteOffset||0)+bv.byteLength);
    assert.equal(after.length,bv.byteLength);
    const image=images.get(i),variant=images.has(i)?variants[hash(before)]:null;
    if(variant){
      assert.equal(b.images[image].mimeType,'image/webp');
      assert.equal(hash(after),variant.webpSHA256,variant.file);
      replaced.add(image);
      b.images[image].mimeType=a.images[image].mimeType;
    }else assert.deepEqual(after,before,'changed buffer view '+i);
    // Only the repacked offsets and image payload lengths may change.
    if(Object.hasOwn(av,'byteOffset'))bv.byteOffset=av.byteOffset;else delete bv.byteOffset;
    bv.byteLength=av.byteLength;
  }
  assert.equal(replaced.size,Object.keys(variants).length);
  for(const [i,texture] of b.textures.entries()){
    const originalSource=a.textures[i].source;
    if(!replaced.has(originalSource))continue;
    assert.deepEqual(texture.extensions.EXT_texture_webp,{source:originalSource});
    assert(!Object.hasOwn(texture,'source'));
    texture.source=originalSource;
    delete texture.extensions.EXT_texture_webp;
    if(!Object.hasOwn(a.textures[i],'extensions'))delete texture.extensions;
  }
  for(const key of ['extensionsUsed','extensionsRequired']){
    assert.deepEqual(b[key],[...(a[key]||[]),'EXT_texture_webp']);
    if(Object.hasOwn(a,key))b[key]=a[key];else delete b[key];
  }
  assert.equal(b.buffers[0].byteLength,bBin.length);
  b.buffers[0].byteLength=a.buffers[0].byteLength;
  // Includes every mesh, material, sampler, accessor, joint, node and animation.
  assert.deepEqual(b,a,'trainer document differs outside its two image encodings');
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const dir=resolve(process.argv[2]||'dist','assets/characters/annie');
  const names=readdirSync(dir).filter(name=>name.endsWith('.gz.bin'));
  assert.equal(names.length,1);
  const original=readFileSync(new URL('../public/assets/characters/annie/annie-trainer.glb',import.meta.url));
  const packed=readFileSync(resolve(dir,names[0]));
  verifyTrainerTransport(original,Buffer.from(transposeTrainer(gunzipSync(packed),false)));
  console.log('Verified trainer GLB buffers, document and lossless image hashes.');
}
