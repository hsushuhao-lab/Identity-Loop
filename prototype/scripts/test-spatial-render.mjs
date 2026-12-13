import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {PerspectiveCamera} from 'three';
import assert from 'node:assert/strict';

const out=process.argv[2]||'qa-results/phase5/audio';
const browser=await chromium.launch();
const rate=44100;
try{
  const page=await browser.newPage();
  const camera=new PerspectiveCamera();
  camera.position.y=1.7;camera.updateMatrixWorld();
  const matrices=[camera.matrixWorld.toArray()];
  camera.rotation.y=Math.PI;camera.updateMatrixWorld();
  matrices.push(camera.matrixWorld.toArray());
  const source=await readFile('src/audio/SpatialFoley.js','utf8');
  const {levels,encoded}=await page.evaluate(async({source,matrices,rate})=>{
    const {startFoley}=await import(URL.createObjectURL(new Blob([source],{type:'text/javascript'})));
    const levels=[],pcm=[];
    for(const kind of ['knock','paper','wheel']){
      const samples=[];
      for(const [i,distance] of [[0,1.6],[1,1.6],[0,6.4]]){
        const ctx=new OfflineAudioContext(2,rate*1.6,rate);
        startFoley(ctx,kind,{x:-distance,y:1.7,z:-.3},{updateWorldMatrix(){},matrixWorld:{elements:matrices[i]}},()=>{});
        const audio=await ctx.startRendering();
        const channels=[audio.getChannelData(0),audio.getChannelData(1)];
        samples.push(channels.map(c=>Math.sqrt(c.reduce((s,x)=>s+x*x,0)/c.length)));
        if(distance===1.6)for(let j=0;j<audio.length;j++)pcm.push(channels[0][j],channels[1][j]);
      }
      levels.push({kind,samples});
    }
    const bytes=new Uint8Array(Int16Array.from(pcm,x=>Math.round(Math.max(-1,Math.min(1,x))*32767)).buffer);
    let words='';
    for(let n=0;n<bytes.length;n+=8192)words+=String.fromCharCode(...bytes.subarray(n,n+8192));
    return {levels,encoded:btoa(words)};
  },{source,matrices,rate});
  await mkdir(out,{recursive:true});
  await writeFile(out+'/levels.json',JSON.stringify(levels,null,2));
  for(const {kind,samples:[left,right,far]} of levels){
    console.log(kind,left,right,far);
    assert(left[0]>left[1]&&right[1]>right[0]&&far[0]<left[0]*.65);
  }
  const pcm=Buffer.from(encoded,'base64'),h=Buffer.alloc(44);
  h.write('RIFF');h.writeUInt32LE(36+pcm.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);
  h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(rate,24);h.writeUInt32LE(rate*4,28);
  h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
  await writeFile(out+'/turn.wav',Buffer.concat([h,pcm]));
}finally{await browser.close();}
