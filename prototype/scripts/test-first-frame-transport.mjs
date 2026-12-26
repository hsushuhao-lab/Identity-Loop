import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir, readFile} from 'node:fs/promises';
import {basename,join} from 'node:path';
import {preview} from 'vite';
import {unzipSync} from 'three/addons/libs/fflate.module.js';

// Exercise the timing tool with a real production opening after one reload.
const [out='qa-results/first-frame-transport',dist='dist']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const openingDocument=await readFile(join(dist,'index.html'));
const packName=openingDocument.toString().match(/assets\/opening-[a-f0-9]+\.zip/)?.[0];
assert(packName,'HTML must preload the opening archive');
const pack=await readFile(join(dist,packName));
const files=Object.keys(unzipSync(pack));
assert.equal(files[0],'room-reflection.bin');
assert(files.slice(1,13).every(file=>file.endsWith('.avif'))&&files[13]==='officeChair.glb'&&!files.includes('plant.glb'));
assert.equal(files.at(-1),'hospitalBed.glb','the ward-only model must be at the end of the stream');
const bedStart=pack.indexOf(Buffer.from('hospitalBed.glb'))-30;
assert.equal(pack.readUInt32LE(bedStart),0x04034b50,'the bed entry must begin at a ZIP file header');
let scenario='503',documents=0,packRequests=0;
const server=await preview({configFile:false,base:'./',build:{outDir:dist},preview:{host:'127.0.0.1',port:0},
  plugins:[{name:'first-document-fixture',configurePreviewServer(vite){
    vite.middlewares.use((request,response,next)=>{
      if(scenario==='slow-bed-tail'&&request.url.endsWith(basename(packName))){
        packRequests++;
        response.writeHead(200,{'Content-Type':'application/zip','Content-Length':pack.length});
        response.write(pack.subarray(0,bedStart));
        const timer=setTimeout(()=>response.end(pack.subarray(bedStart)),9000);
        response.on('close',()=>clearTimeout(timer));
        return;
      }
      if(scenario==='slow-html'){
        if(/^\/assets\/opening-[a-f0-9]+\.zip/.test(request.url))packRequests++;
        if(request.url.startsWith('/?qa=')){
          response.setHeader('content-type','text/html; charset=utf-8');
          response.write(openingDocument.subarray(0,8192));
          setTimeout(()=>response.end(openingDocument.subarray(8192)),1600);
          return;
        }
        return next();
      }
      if(scenario==='slow-program'){
        if(/^\/assets\/opening-[a-f0-9]+\.zip/.test(request.url))packRequests++;
        if(/^\/assets\/index-[^/]+\.js/.test(request.url)){setTimeout(next,2500);return;}
        return next();
      }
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
  // What the measurement itself says went wrong belongs in the log, not only in a file on a machine that is gone.
  if(code&&name!=='unavailable')console.error(name,await readFile(output+'.failure.json','utf8').then(text=>text.slice(0,1800),()=>'left no report'));
  return {code,read:async suffix=>JSON.parse(await readFile(output+suffix,'utf8'))};
}
try {
  const failed=await measure('unavailable');
  assert.equal(failed.code,1);
  const failure=await failed.read('.failure.json');
  assert.match(failure.error,/document returned HTTP 503/);
  assert.equal(failure.state.navigation.responseStatus,503);
  assert.deepEqual(failure.httpErrors,[[503,'document',site+'?qa=story&entryOnly=1&identity=LI']]);
  assert.deepEqual(failure.state.completed,[]);
  scenario='retry';documents=0;
  const retried=await measure('reloaded');
  assert.equal(retried.code,0);
  const [sample]=await retried.read('');
  assert.equal(documents,2);
  assert(sample.marks.priorDocumentMs>=950);
  assert.equal(sample.firstFrameMs,sample.marks.frame+sample.marks.priorDocumentMs);
  assert.equal(sample.phaseMs.priorDocument,sample.marks.priorDocumentMs);
  assert.equal(sample.phaseMs.firstByte,sample.nav.responseStart);
  assert(Object.values(sample.phaseMs).every(ms=>ms>=0));
  assert.equal(Object.values(sample.phaseMs).reduce((sum,ms)=>sum+ms,0),sample.firstFrameMs);
  scenario='slow-program';
  const slow=await measure('slow-program');
  assert.equal(slow.code,0);
  const [opening]=await slow.read(''),marks=Object.fromEntries(opening.gameMarks);
  assert.equal(packRequests,1,'preload and scene must use the same archive');
  assert(marks['opening:pack-ready']<marks['opening:renderer-start'],'unpack while the main program is still downloading');
  scenario='slow-html';packRequests=0;
  const streamed=await measure('slow-html');
  assert.equal(streamed.code,0);
  const [streamedOpening]=await streamed.read('');
  const archive=streamedOpening.resources.find(({file})=>/^assets\/opening-[a-f0-9]+\.zip$/.test(file));
  assert.equal(packRequests,1,'streaming the HTML must still request just one archive');
  assert(archive&&archive.start<streamedOpening.nav.responseEnd-400,'discover the archive in the early HTML chunk');
  scenario='slow-bed-tail';packRequests=0;
  const slowBed=await measure('slow-bed-tail');
  assert.equal(slowBed.code,0);
  const [loaded]=await slowBed.read('');
  assert.equal(packRequests,1);
  assert(loaded.gameMarks.some(([name])=>name==='opening:assets-ready'));
  // Slow software graphics may show the frame after the bed has landed, so compare the two moments.
  const at=Object.fromEntries(loaded.gameMarks);
  assert(at['opening:pack-fallback']===undefined,'a late bed is waited for, not given up');
  assert(at['opening:render-submitted']>0&&at['opening:assets-ready']<at['opening:render-submitted']);
  assert((at['opening:pack-ready']??Infinity)>Math.max(9000,at['opening:render-submitted']),
    '316 can render with its complete art while the ward bed is still in flight');
  console.log('PASS HTTP 503, retry timing, early archive discovery, single archive reuse, and 316 opening before a delayed ward bed.');
} finally {await server.close();}
