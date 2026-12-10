import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir, readFile} from 'node:fs/promises';
import {preview} from 'vite';

// Exercise the timing tool with a real production opening after one reload.
const out=process.argv[2]||'qa-results/first-frame-transport';
await mkdir(out,{recursive:true});
let scenario='503',documents=0;
const server=await preview({configFile:false,base:'./',build:{outDir:'dist'},preview:{host:'127.0.0.1',port:0},
  plugins:[{name:'first-document-fixture',configurePreviewServer(vite){
    vite.middlewares.use((request,response,next)=>{
      if(!request.url.startsWith('/?qa='))return next();
      documents++;
      if(scenario==='503'){response.writeHead(503,{'content-type':'text/html'});response.end('<title>Unavailable</title>');return;}
      if(documents===1){response.setHeader('content-type','text/html');response.end('<script>setTimeout(()=>location.reload(),1000)</script>');return;}
      next();
    });
  }}]});
const site='http://127.0.0.1:'+server.httpServer.address().port+'/';
async function measure(name) {
  const output=out+'/'+name+'.json';
  const child=spawn(process.execPath,['scripts/measure-first-frame.mjs',output,site,'desktop','forward'],{
    env:{...process.env,OPENING_ONLY_IDENTITY:'LI'},stdio:'ignore'
  });
  const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve);});
  return {code,read:async suffix=>JSON.parse(await readFile(output+suffix,'utf8'))};
}
try {
  const failed=await measure('unavailable');
  assert.equal(failed.code,1);
  const failure=await failed.read('.failure.json');
  assert.match(failure.error,/document returned HTTP 503/);
  assert.equal(failure.state.navigation.responseStatus,503);
  assert.deepEqual(failure.httpErrors,[[503,'document',site+'?qa=story&identity=LI']]);
  assert.deepEqual(failure.state.completed,[]);
  scenario='retry';documents=0;
  const retried=await measure('reloaded');
  assert.equal(retried.code,0);
  const [sample]=await retried.read('');
  assert.equal(documents,2);
  assert(sample.marks.priorDocumentMs>=950);
  assert.equal(sample.firstFrameMs,sample.marks.frame+sample.marks.priorDocumentMs);
  console.log('PASS unavailable document reported as HTTP 503; real opening includes both documents after retry.');
} finally {await server.close();}
