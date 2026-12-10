import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

// One self-contained binary, the same samplers and accessors, native WebP
// decoding. The original GLB stays available on browsers needing the fallback.
export function buildTrainerGlb(source) {
  const directory=new URL('./trainer-textures/',import.meta.url);
  const variants=JSON.parse(readFileSync(new URL('manifest.json',directory),'utf8'));
  const jsonEnd=20+source.readUInt32LE(12);
  const doc=JSON.parse(source.subarray(20,jsonEnd));
  const binary=source.subarray(jsonEnd+8);
  const replacements=new Map(),webpSources=new Set();
  for(const [i,image] of doc.images.entries()){
    if(image.mimeType!=='image/png')continue;
    const view=doc.bufferViews[image.bufferView],start=view.byteOffset||0;
    const variant=variants[createHash('sha256').update(binary.subarray(start,start+view.byteLength)).digest('hex')];
    if(!variant)continue;
    const replacement=readFileSync(new URL(variant.file,directory));
    if(createHash('sha256').update(replacement).digest('hex')!==variant.webpSHA256)throw Error('Trainer texture mismatch: '+variant.file);
    replacements.set(image.bufferView,replacement);
    webpSources.add(i);
    image.mimeType='image/webp';
  }
  if(!webpSources.size)return source;
  for(const texture of doc.textures){
    if(!webpSources.has(texture.source))continue;
    texture.extensions={...texture.extensions,EXT_texture_webp:{source:texture.source}};
    delete texture.source;
  }
  for(const key of ['extensionsUsed','extensionsRequired'])doc[key]=[...new Set([...(doc[key]||[]),'EXT_texture_webp'])];
  const blocks=[];
  let length=0;
  for(const [i,view] of doc.bufferViews.entries()){
    const start=view.byteOffset||0;
    const bytes=replacements.get(i)??binary.subarray(start,start+view.byteLength);
    const padding=(4-bytes.length%4)%4;
    view.byteOffset=length;
    view.byteLength=bytes.length;
    blocks.push(bytes,Buffer.alloc(padding));length+=bytes.length+padding;
  }
  doc.buffers[0].byteLength=length;
  const json=Buffer.from(JSON.stringify(doc));
  const jsonPadding=Buffer.alloc((4-json.length%4)%4,0x20);
  const header=Buffer.from(source.subarray(0,20)),binHeader=Buffer.from(source.subarray(jsonEnd,jsonEnd+8));
  header.writeUInt32LE(28+json.length+jsonPadding.length+length,8);
  header.writeUInt32LE(json.length+jsonPadding.length,12);
  binHeader.writeUInt32LE(length);
  return Buffer.concat([header,json,jsonPadding,binHeader,...blocks]);
}
