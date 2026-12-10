// Render representative viewpoints produced by audit-scene-access.mjs in Chromium.
import {readFile,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'vite';

const path=process.argv[2]||'qa-results/scene-access/latest.json';
const report=JSON.parse(await readFile(path,'utf8')),out=dirname(path);
const server=await createServer({base:'/',logLevel:'warn',server:{host:'127.0.0.1',port:4284,strictPort:true}});
await server.listen();
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:960,height:540}});
  const results=[];
  for(const [zone,id] of [['first_campus_3f','FLASK_316'],['first_campus_4f','FLASK_STATION'],['second_campus_5f','SECOND_CHEST_NAME_CLUE']]){
    const t=report[zone].targets.find(row=>row.id===id);
    await page.goto('http://127.0.0.1:4284/?qa=story&mode=linear&zone='+zone,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__storyQA?.controller&&!document.querySelector('#asset-loading-mask'),{},{timeout:60000});
    const result=await page.evaluate(({t,zone})=>{
      const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,c=q.controller;
      q.uiManager.closeAllTransientOverlays();
      if(t.reach==='doors-open'){
        for(const d of Object.values(z.accessDoors||{}))if(!d.portal)d.setClosed(false);
        for(const d of Object.values(z.keyedDoors||{}))d.setClosed(false);
        z.open316Door?.();z.unlock302?.();
      }
      c.teleport(...t.stand);q.lookAt(t.aim);z.zoneGroup.updateMatrixWorld(true);
      c.updateRaycast();
      const times=[];
      for(let n=0;n<35;n++){
        const before=performance.now();c.updateRaycast();times.push(performance.now()-before);
      }
      times.sort((a,b)=>a-b);
      q.qualitySettings.lastRender=0;q.qualitySettings.render(performance.now());
      return {zone,id:c.currentInteractable?.id,collision:c.checkCollision(t.stand[0],t.stand[2]),focusMs:{median:times[17],p95:times[33]}};
    },{t,zone});
    results.push(result);
    assert.equal(result.id,id);assert.equal(result.collision,false);
    await page.screenshot({path:out+'/'+id+'.jpg',type:'jpeg',quality:83});
  }
  await writeFile(out+'/browser.json',JSON.stringify(results,null,2));
  console.log(results);
}finally{await browser.close();await server.close();}
