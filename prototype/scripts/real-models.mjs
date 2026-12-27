// The chairs, desks, benches, beds and cabinets that are downloaded in the game, for checks that run without
// a browser: read from public/, without their pictures. Import this, then `await realModels()` before the
// first floor is built. A check that leaves them out does not see what stands before a door.
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const plain=file=>{
  const bytes=readFileSync(file),length=bytes.readUInt32LE(12),json=JSON.parse(bytes.subarray(20,20+length).toString('utf8'));
  for(const key of ['images','textures','samplers'])delete json[key];
  json.materials=(json.materials||[]).map(({name})=>({name}));
  if(json.extensionsRequired)json.extensionsRequired=json.extensionsRequired.filter(name=>!/texture|webp|avif|materials/i.test(name));
  let text=JSON.stringify(json);while(Buffer.byteLength(text)%4)text+=' ';
  const head=Buffer.from(text),rest=bytes.subarray(20+length),out=Buffer.alloc(20+head.length+rest.length);
  bytes.copy(out,0,0,20);out.writeUInt32LE(out.length,8);out.writeUInt32LE(head.length,12);head.copy(out,20);rest.copy(out,20+head.length);
  return out.buffer.slice(out.byteOffset,out.byteOffset+out.length);
};
export async function realModels(names=['officeChair','workDesk','storageCabinet','hospitalBed','bench','printer']){
  globalThis.ProgressEvent??=class{constructor(type,data){Object.assign(this,data,{type});}};
  const load=GLTFLoader.prototype.loadAsync;
  GLTFLoader.prototype.loadAsync=async function(url){return this.parseAsync(plain(new URL('../public/assets/models/'+url.split('/').at(-1),import.meta.url)),'');};
  try{const {preloadAssetNames,isAssetReady}=await import('../src/art/AssetRegistry.js');await preloadAssetNames(names);const missing=names.filter(name=>!isAssetReady(name));if(missing.length)throw Error('not read: '+missing);}
  finally{GLTFLoader.prototype.loadAsync=load;}
}

/** People that are fetched long after the floor (art/RemasterAsset.js), from public/ and without their pictures: `await realPeople()`
    before the first fright in which 小滿 stands there herself (art/ChildFigure.js). */
export async function realPeople(names=['person-xiaoman','person-xiaoman-body']){
  globalThis.ProgressEvent??=class{constructor(type,data){Object.assign(this,data,{type});}};
  const read=name=>{
    const file=readFileSync(new URL(`../public/assets/remaster/${name}.glb`,import.meta.url)),end=20+file.readUInt32LE(12),json=JSON.parse(file.subarray(20,end));
    json.materials=json.materials.map(({name,doubleSided})=>({name,doubleSided}));delete json.images;delete json.textures;delete json.samplers;
    for(const key of ['extensionsUsed','extensionsRequired'])json[key]=json[key]?.filter(name=>!/texture/i.test(name));
    json.buffers[0].uri='data:application/octet-stream;base64,'+file.subarray(end+8).toString('base64');return JSON.stringify(json);
  };
  const net=globalThis.fetch,frame=globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame??=fn=>setTimeout(fn,0);
  globalThis.fetch=(what,options)=>{const url=what.url??String(what),name=names.find(name=>url.endsWith('/'+name+'.glb'));return name?Promise.resolve(new Response(read(name))):net(what,options);};
  try{const {preloadRemaster,fetchedRemaster}=await import('../src/art/RemasterAsset.js');await preloadRemaster(names);const missing=names.filter(name=>!fetchedRemaster(name));if(missing.length)throw Error('not read: '+missing);}
  finally{globalThis.fetch=net;if(!frame)delete globalThis.requestAnimationFrame;}
}
