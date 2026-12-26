import assert from 'node:assert/strict';
import {mkdir,writeFile,readdir,readFile} from 'node:fs/promises';

// A fresh HTML fingerprint can arrive before the new assets have
// propagated. Compare the published bytes to this checkout, four at a time.
async function verifyReleaseAssets(base,commit){
 const assets=new URL('../public/assets/',import.meta.url);
 const files=['characters/self.webp','characters/turned.webp','characters/xiaoman.webp','models/campusTree.glb'];
 for(const folder of ['gallery','characters/witnesses']){
  for(const name of await readdir(new URL(folder+'/',assets))){
   if(name.endsWith('.webp'))files.push(folder+'/'+name);
  }
 }
 for(let i=0;i<files.length;i+=4){
  await Promise.all(files.slice(i,i+4).map(async file=>{
   const url=new URL('assets/'+file,base);
   url.searchParams.set('v',commit);
   const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(15000)});
   assert(response.ok,file+' HTTP '+response.status);
   const source=await readFile(new URL(file,assets));
   assert(source.equals(Buffer.from(await response.arrayBuffer())),file+' differs from release');
  }));
 }
 return files.length;
}

const base=process.argv[2]||'https://hsushuhao-lab.github.io/Identity-Loop/';
const expected=process.env.GITHUB_SHA;
assert(expected,'GITHUB_SHA is required; do not verify against an unspecified release');
await mkdir('qa-results',{recursive:true});
let observed=null,lastError=null,verified=false;
// The deployment runs every Node check first and takes about twelve minutes; this waits for twenty.
const ATTEMPTS=240;
for(let attempt=1;attempt<=ATTEMPTS;attempt++){
 try{
  const url=new URL('build-info.json',base);url.searchParams.set('verify',`${expected}-${attempt}`);
  const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(15000)});
  assert(response.ok,`HTTP ${response.status}`);observed=await response.json();
  if(observed.commit===expected){
   const page=await fetch(base,{cache:'no-store',signal:AbortSignal.timeout(15000)});assert(page.ok);
   const html=await page.text(),entry=html.match(/<script[^>]+src="([^"]+)"/);
   const documentCommit=html.match(/<meta name="identity-loop-build" content="([^"]+)"\s*\/?\s*>/)?.[1];
   assert.equal(documentCommit,expected,'The ordinary entry document is still on a different release');
   assert(entry,'No production module script found');
   const module=await fetch(new URL(entry[1],base),{signal:AbortSignal.timeout(15000)});assert(module.ok,'Production module unavailable');
   assert((await module.text()).length>1000,'Production module is empty');
   const verifiedAssets=await verifyReleaseAssets(base,expected);
   const result={verdict:'PASS',expected,observed,documentCommit,verifiedAssets,attempt,url:base,verifiedAt:new Date().toISOString()};
   await writeFile('qa-results/live-build.json',JSON.stringify(result,null,2));
   console.log(JSON.stringify(result));
   verified=true;
   break;
  }
  lastError=`Expected ${expected}, observed ${observed.commit}`;
 }catch(e){lastError=e.message;}
 console.log(`Pages propagation check ${attempt}: ${lastError}`);
 if(attempt<ATTEMPTS)await new Promise(r=>setTimeout(r,5000));
}
if(!verified){
 await writeFile('qa-results/live-build.json',JSON.stringify({verdict:'FAIL',expected,observed,error:lastError},null,2));
 throw Error('Live Pages fingerprint not verified: '+lastError);
}
