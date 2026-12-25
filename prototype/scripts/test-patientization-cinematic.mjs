import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {assertRead,readFilm} from './film-steps.mjs';
import {preview} from 'vite';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
const output=process.argv[2]||'qa-results/patientization';
const publicUrl=process.argv[3];
const server=publicUrl?null:await preview({root:fileURLToPath(new URL('..',import.meta.url)),preview:{port:4173,strictPort:true}});
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={sourceSha:process.env.GITHUB_SHA||'working-tree',verdict:'FAIL',errors:[],runs:[]};
try{
  await mkdir(output,{recursive:true});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on('pageerror',e=>report.errors.push(e.message));
  // A fixed doctor: CHEN's shift opens with pages of its own, which hold the controls until read.
  await page.goto(`${publicUrl||'http://localhost:4173/'}?qa=story&identity=ZHANG`);
  await page.waitForFunction(()=>window.__storyQA);
  const film=page.locator('#patientization-film');
  for(const skip of [false,true]){
    const before=await page.evaluate(()=>window.__storyQA.persistentMemory.data.loopCount);
    await page.evaluate(()=>window.__storyQA.loopManager.triggerBed33Override());
    await page.waitForFunction(()=>document.querySelector('#patientization-film')?.dataset.state==='playing',null,{timeout:60000});
    await page.waitForTimeout(1100);
    const scene=await page.evaluate(()=>{
      const root=document.querySelector('#patientization-film'),names=[];
      window.__storyQA.patientization.film.set.scene.traverse(o=>{if(o.name)names.push(o.name);});
      const skip=root.querySelector('[data-film-skip]');
      return {canvas:!!root.querySelector('canvas'),names:[...new Set(names)],skippable:!!skip&&!skip.hidden&&skip.offsetParent!==null,enabled:window.__storyQA.controller.enabled};
    });
    assert(scene.canvas&&scene.names.includes('Wristband')&&scene.names.includes('Patient409A'));
    assert.equal(scene.enabled,false);
    // It has to be read once. From then on it can be passed over.
    assert.equal(scene.skippable,skip);
    await page.screenshot({path:`${output}/${skip?'skip':'natural'}-patientization.png`});
    let read={pages:[]};
    if(skip)await page.locator('#patientization-film [data-film-skip]').click();
    else{read=await readFilm(page,'#patientization-film');assertRead(read,16);assert(read.shots.length>8);}
    await film.waitFor({state:'detached',timeout:20000});
    await page.waitForTimeout(800);
    const after=await page.evaluate(()=>({loop:window.__storyQA.persistentMemory.data.loopCount,zone:window.__storyQA.worldRouter.activeZoneId,enabled:window.__storyQA.controller.enabled,film:!!document.querySelector('.page-film'),held:document.body.classList.contains('identity-ending-playing')}));
    assert.deepEqual(after,{loop:before+1,zone:'first_campus_3f',enabled:true,film:false,held:false});
    report.runs.push({skip,scene,pages:read.pages.length,after});
  }
  assert.deepEqual(report.errors,[]);report.verdict='PASS';
}finally{
  await writeFile(`${output}/result.json`,JSON.stringify(report,null,2));
  await browser.close();if(server)await new Promise(r=>server.httpServer.close(r));
}
console.log(JSON.stringify(report));
