import {unzipSync} from 'three/addons/libs/fflate.module.js';

// Each received chunk renews the deadline. A slow, advancing download can finish.
async function fetchArt(url){
  const controller=new AbortController();
  let timer;
  function watch(){
    clearTimeout(timer);
    timer=setTimeout(()=>controller.abort(),12000);
  }
  watch();
  try{
    const response=await fetch(url,{signal:controller.signal});
    if(!response.ok)throw new Error('HTTP '+response.status+' '+url);
    const reader=response.body.getReader(),chunks=[];
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      chunks.push(value);
      watch();
    }
    return new Blob(chunks);
  }finally{clearTimeout(timer);}
}

let pack;
async function getPack(){
  const path=import.meta.env.BASE_URL+__OPENING_ART_PACK__;
  try{
    const blob=await fetchArt(path);
    const entries=unzipSync(new Uint8Array(await blob.arrayBuffer()));
    performance.mark('opening:pack-ready');
    return entries;
  }catch(error){
    performance.mark('opening:pack-fallback');
    console.warn('[art] using individual opening files',error);
    return {};
  }
}

// Only the production build has the pack. Both paths feed the original bytes to
// the same Three.js decoder. A fresh fetch on retry owns a fresh abort signal.
export async function loadOpeningFile(url,load,{packed=true}={}){
  if(typeof __OPENING_ART_PACK__==='undefined')return load(url);
  const key=url.slice(url.lastIndexOf('/')+1);
  const files=packed?await (pack??=getPack()):null;
  const bytes=files?.[key];
  const source=bytes?new Blob([bytes]):await fetchArt(url);
  const mime=url.endsWith('.jpg')?'image/jpeg':'model/gltf-binary';
  const objectUrl=URL.createObjectURL(source.slice(0,source.size,mime));
  try{
    const result=await load(objectUrl);
    if(bytes)delete files[key];
    return result;
  }finally{URL.revokeObjectURL(objectUrl);}
}
