import assert from 'node:assert/strict';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';
import {unzipSync} from 'three/addons/libs/fflate.module.js';

const out=process.argv[2]||'qa-results/opening-recovery';
await mkdir(out,{recursive:true});
const packs=(await readdir('dist/assets')).filter(f=>/^opening-.*\.zip$/.test(f));
assert.equal(packs.length,1);
const entries=unzipSync(await readFile('dist/assets/'+packs[0]));
const files=Object.keys(entries);
assert.equal(files.length,18);
for(const name of files){
  const folder=name.endsWith('.glb')?'models':name.includes('_768-')?'textures/opening':'textures';
  assert.deepEqual(Buffer.from(entries[name]),await readFile('public/assets/'+folder+'/'+name),name);
}
let scenario='',chairRequests=0,packRequests=0;
const chair=entries['officeChair.glb'];
const server=await preview({preview:{host:'127.0.0.1',port:4269,strictPort:true},plugins:[{
  name:'simulate-slow-origin',
  configurePreviewServer(s){s.middlewares.use((req,res,next)=>{
    const path=req.url.split('?')[0];
    if(path.endsWith(packs[0])){
      packRequests++;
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
  for(scenario of ['slow-file','stalled-pack','lost-file','module-error','slow-module','stalled-module']){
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
