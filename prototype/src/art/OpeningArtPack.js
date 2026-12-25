import {Unzip, UnzipInflate} from 'three/addons/libs/fflate.module.js';

// Each received chunk renews the deadline. A slow, advancing download can finish.
// The twelve seconds are counted one at a time: while the page itself is held up by its
// first frames nothing can arrive, and that must not count against the connection.
async function readArt(url,onChunk){
  const controller=new AbortController();
  let timer,left;
  function tick(){
    timer=setTimeout(()=>{if(--left>0)tick();else controller.abort();},1000);
  }
  function watch(){
    clearTimeout(timer);left=12;tick();
  }
  watch();
  try{
    const response=await fetch(url,{signal:controller.signal});
    if(!response.ok)throw new Error('HTTP '+response.status+' '+url);
    const reader=response.body.getReader();
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      watch();
      onChunk(value);
    }
  }finally{clearTimeout(timer);}
}

export async function fetchArt(url){
  const chunks=[];
  await readArt(url,chunk=>chunks.push(chunk));
  return new Blob(chunks);
}

// Decode finished files while the rest of the pack is still in flight.
// If the connection breaks, only the missing files fall back to their own URLs.
function openPack(){
  const entries=new Map();
  let decoded=0;
  function entry(name){
    if(!entries.has(name)){
      let resolve;
      const ready=new Promise(done=>{resolve=done;});
      entries.set(name,{ready,resolve});
    }
    return entries.get(name);
  }
  const unzip=new Unzip(file=>{
    const chunks=[];
    file.ondata=(error,bytes,final)=>{
      if(error)throw error;
      chunks.push(bytes);
      if(final){
        if(++decoded===1)performance.mark('opening:first-pack-file');
        window.openingScreen?.packProgress?.(decoded,__OPENING_ART_COUNT__);
        entry(file.name).resolve(new Blob(chunks));
      }
    };
    file.start();
  });
  unzip.register(UnzipInflate);
  const done=readArt(import.meta.env.BASE_URL+__OPENING_ART_PACK__,chunk=>unzip.push(chunk))
    .then(()=>{
      unzip.push(new Uint8Array(),true);
      performance.mark('opening:pack-ready');
    }).catch(error=>{
      performance.mark('opening:pack-fallback');
      window.openingScreen?.packProgress?.(0,0);
      console.warn('[art] using individual opening files',error);
    });
  return {
    get:name=>Promise.race([entry(name).ready,done]),
    release:name=>entries.delete(name)
  };
}

// The production page can evaluate this small module while the game code is
// still downloading. Later scene requests consume the same in-flight archive.
const pack=typeof __OPENING_ART_PACK__==='undefined'?null:openPack();

export async function readRoomReflection(){
  const file='room-reflection.bin';
  const blob=await pack?.get(file);
  if(!blob||blob.size!==384*512*2)return null;
  pack.release(file);
  const delta=new Uint16Array(await blob.arrayBuffer());
  const rgba=new Uint16Array(delta.length*4);
  let level=0;
  for(let i=0;i<delta.length;i++){
    level=(level+delta[i])&65535;
    rgba[i*4]=rgba[i*4+1]=rgba[i*4+2]=level;
    rgba[i*4+3]=0x3c00; // half-float 1
  }
  return rgba;
}

// Only the production build has the pack. Both paths feed the original bytes to
// the same Three.js decoder. A fresh fetch on retry owns a fresh abort signal.
export async function loadOpeningFile(url,load,{packed=true}={}){
  if(typeof __OPENING_ART_PACK__==='undefined')return load(url);
  const key=url.slice(url.lastIndexOf('/')+1);
  const files=packed?pack:null;
  const blob=await files?.get(key);
  const source=blob||await fetchArt(url);
  const mime=url.endsWith('.avif')?'image/avif':url.endsWith('.jpg')?'image/jpeg':'model/gltf-binary';
  const objectUrl=URL.createObjectURL(source.slice(0,source.size,mime));
  try{
    return await load(objectUrl);
  }finally{
    URL.revokeObjectURL(objectUrl);
    if(blob)files.release(key);
  }
}
