import assert from 'node:assert/strict';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';
import {unzipSync} from 'three/addons/libs/fflate.module.js';
import {gunzipSync} from 'node:zlib';
import {transposeTrainer} from '../src/art/TrainerTransport.js';
import {verifyTrainerTransport} from './verify-trainer-transport.mjs';

const [out='qa-results/opening-recovery',dist='dist']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const trainerDir=dist+'/assets/characters/annie';
const trainerFiles=(await readdir(trainerDir)).filter(name=>name.endsWith('.gz.bin'));
assert.equal(trainerFiles.length,1);
verifyTrainerTransport(await readFile('public/assets/characters/annie/annie-trainer.glb'),Buffer.from(transposeTrainer(gunzipSync(await readFile(trainerDir+'/'+trainerFiles[0])),false)));
const packs=(await readdir(dist+'/assets')).filter(f=>/^opening-.*\.zip$/.test(f));
assert.equal(packs.length,1);
const zip=await readFile(dist+'/assets/'+packs[0]);
const entries=unzipSync(zip);
const files=Object.keys(entries);
assert.equal(files.length,20);
assert.equal(files[0],'room-reflection.bin');
assert.deepEqual(Buffer.from(entries[files[0]]),await readFile('src/art/room-reflection.bin'));
assert(files.includes('hospitalBed.glb'),'the ward bed travels with the other opening models');
for(const name of files.slice(1)){
  const folder=name.endsWith('.glb')?'models':'textures/opening';
  assert.deepEqual(Buffer.from(entries[name]),await readFile('public/assets/'+folder+'/'+name),name);
}
let scenario='',chairRequests=0,packRequests=0;
const chair=entries['officeChair.glb'];
const afterChair=zip.indexOf(Buffer.from(files[files.indexOf('officeChair.glb')+1]))-30;
assert.equal(zip.readUInt32LE(afterChair),0x04034b50,'keep the complete office-chair entry in the truncated response');
const server=await preview({build:{outDir:dist},preview:{host:'127.0.0.1',port:4269,strictPort:true},plugins:[{
  name:'simulate-slow-origin',
  configurePreviewServer(s){s.middlewares.use((req,res,next)=>{
    const path=req.url.split('?')[0];
    if(path.endsWith(packs[0])){
      packRequests++;
      if(scenario==='partial-pack'){
        // A finished chair must remain usable if later files stop arriving.
        res.writeHead(200,{'Content-Length':zip.length,'Content-Type':'application/zip'});
        res.write(zip.subarray(0,afterChair));
        return;
      }
      if(scenario==='stalled-pack')return;
      if(scenario==='slow-file'||scenario==='lost-file'){
        res.writeHead(503).end();return;
      }
    }
    if(path.endsWith('/officeChair.glb')){
      chairRequests++;
      if(scenario==='lost-file'&&chairRequests===1)return;
      if(scenario==='slow-file'){
        // Real HTTP body progress every four seconds, completing after the old 60s limit.
        res.writeHead(200,{'Content-Length':chair.length,'Content-Type':'model/gltf-binary'});
        let at=0;
        const size=Math.ceil(chair.length/17);
        function send(){
          res.write(chair.subarray(at,at+size));at+=size;
          if(at>=chair.length)res.end();
        }
        send();const timer=setInterval(send,4000);res.on('close',()=>clearInterval(timer));return;
      }
    }
    next();
  });}
}]});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report=[];
try{
  for(scenario of ['partial-pack','slow-file','stalled-pack','lost-file','module-error','slow-module','stalled-module']){
    const page=await browser.newPage();
    chairRequests=packRequests=0;let modules=0;
    if(scenario.includes('module')){
      await page.route('**/assets/index-*.js',async route=>{
        modules++;
        if(scenario==='stalled-module'&&modules===1)return;
        if(scenario==='module-error'&&modules<=2){await route.abort();return;}
        if(scenario==='slow-module')await new Promise(r=>setTimeout(r,14000));
        await route.continue();
      });
    }
    const start=Date.now();
    await page.goto('http://127.0.0.1:4269/?qa=story&identity=LI',{waitUntil:'commit'});
    if(scenario==='partial-pack'){
      await page.waitForFunction(()=>{
        const progress=document.getElementById('asset-pack-progress');
        return progress?.value>0&&progress.value<progress.max;
      });
      await page.screenshot({path:out+'/load-progress.png'});
    }
    if(scenario==='module-error'){
      await page.waitForFunction(()=>performance.getEntriesByType('navigation')[0].type==='reload'&&document.querySelector('#asset-loading-retry')?.getClientRects().length);
      await page.waitForTimeout(2000);assert.equal(modules,2,'bounded automatic reload');
      await page.locator('#asset-loading-retry').click();
    }
    if(scenario==='slow-file'||scenario==='slow-module'){
      await page.locator('#asset-loading-retry').waitFor({state:'visible',timeout:25000});
    }
    await page.waitForFunction(()=>!document.querySelector('#asset-loading-mask')&&window.__storyQA?.worldRouter.activeZoneId==='first_campus_3f',null,{timeout:100000});
    const scene=await page.evaluate(()=>{
      const q=window.__storyQA;
      return {enabled:q.controller.enabled||!!q.uiManager.dialogueSequence,pbr:window.__materialAudit().pbrMeshCount,
        marks:performance.getEntriesByType('mark').map(m=>m.name)};
    });
    assert(scene.enabled&&scene.pbr>0&&scene.marks.includes('opening:render-submitted'));
    if(scenario==='slow-file'){assert(Date.now()-start>=60000);assert.equal(chairRequests,1);}
    if(scenario==='partial-pack'){
      assert(scene.marks.includes('opening:pack-fallback'));
      assert.equal(chairRequests,0,'a complete entry must survive an interrupted pack');
    }
    if(scenario==='stalled-pack'||scenario==='lost-file'){
      assert(scene.marks.includes('opening:pack-fallback'));assert(Date.now()-start<45000);
      if(scenario==='lost-file')assert.equal(chairRequests,2);
    }
    if(scenario==='slow-module')assert.equal(modules,1);
    if(scenario==='stalled-module')assert.equal(modules,2,'a stalled first module gets one fresh request');
    report.push({scenario,elapsedMs:Date.now()-start,chairRequests,packRequests,modules,...scene});
    await writeFile(out+'/recovery.json',JSON.stringify(report,null,2));
    console.log('PASS',scenario,report.at(-1).elapsedMs+'ms');await page.close();
  }
}finally{await browser.close();await server.close();}
