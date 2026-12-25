// Visit the normal production floor loader. The QA bridge is used to position
// the camera and snapshot asset readiness without turning on bulk imports.
import assert from 'node:assert/strict';
import {mkdir,readFile,readdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';
const out='qa-results/night-upgrade';
await mkdir(out,{recursive:true});
const entry=(await readdir('dist/assets')).find(n=>/^index-.*\.js$/.test(n));
const js=await readFile('dist/assets/'+entry,'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4285,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
const errors=[],files=[];
page.on('pageerror',err=>errors.push(err.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))});
page.on('response',r=>{files.push(r.url().split('/').at(-1));if(r.status()>=400)errors.push(r.url())});
const shot=name=>page.screenshot({path:out+'/'+name+'.png'});
try{
  await page.addInitScript(name=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>{
      if(fn.name===name){window.nextFrame=fn;return 0}
      return raf(fn);
    };
    localStorage.setItem('IdentityLoop_Quality_v1','performance');
  },loop);
  const url='http://127.0.0.1:4285/?qa=story&entryOnly=1&identity=LI';
  await page.goto(url,{timeout:90000});
  const ready=()=>page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.getElementById('asset-loading-mask'),null,{timeout:90000});
  await ready();
  assert(files.some(f=>f.startsWith('FirstCampus3F-')));
  assert(!files.some(f=>/^(FirstCampus[1248]|SecondCampus|Skybridge-|LinearAct1Runtime-|tree-decoder|history-|floor-photo)/.test(f)));
  const yaw=await page.evaluate(()=>__storyQA.controller.yaw);
  await page.locator('#touch-turn').tap();
  assert(Math.abs((await page.evaluate(()=>__storyQA.controller.yaw))-yaw-Math.PI)<.001);
  await page.locator('#touch-objective').tap();
  await page.locator('#task-guide').tap();
  await page.locator('.transfer-map .here').waitFor({state:'visible'});
  assert.equal(await page.locator('.transfer-map .here').textContent(),'3F');
  assert.equal(await page.locator('.transfer-map .next').textContent(),'3F');
  await shot('map');
  await page.locator('#touch-objective').tap();
  await page.evaluate(()=>{
    const q=__storyQA;
    q.controller.teleport(-15,1.7,0,0);
    q.worldRouter.update(.01);
  });
  await page.waitForFunction(()=>__storyQA.worldRouter.scene.getObjectByName('IdentityFloorPhoto/first_campus_3f').children[1].material.map!==null);
  await page.evaluate(()=>{
    const q=__storyQA;
    q.controller.teleport(14,1.7,0,0);
    q.worldRouter.update(.01);
  });
  await page.waitForFunction(()=>__storyQA.worldRouter.scene.getObjectByName('Archive_HistoryPhotoWall_Face').material.map!==null);
  assert.equal(files.filter(f=>f==='floor-photo-contact-sheet.webp').length,1);
  console.log('PASS isolated opening, turn button, guide map, two photo wings and shared atlas');
  await page.evaluate(async()=>{
    const q=__storyQA;
    document.querySelector('#quality-settings select').value='quality';
    await q.prefetch({zoneId:'first_campus_3f'});
  });
  await page.waitForFunction(()=>__storyQA.getAssetReadiness(['campusTree'])[0].ready,null,{timeout:30000});
  assert(files.some(f=>f.startsWith('tree-decoder-')));
  console.log('PASS Meshopt tree decoded in production browser');
  for(const [zoneId,spawn] of [['first_campus_4f','first_4f_lift'],['first_campus_8f','first_8f_lift'],['skybridge','bridge_from_first'],['second_campus_2f','second_bridge_return']]){
    assert.equal(await page.evaluate(async([zoneId,spawn])=>{
      const q=__storyQA;
      await q.prefetch({zoneId});
      q.load(zoneId,spawn);
      return q.worldRouter.activeZoneId;
    },[zoneId,spawn]),zoneId);
  }
  assert(!files.some(f=>f.startsWith('LinearAct1Runtime-')));
  await page.goto(url+'&mode=linear',{timeout:90000});
  await ready();
  assert(files.some(f=>f.startsWith('LinearAct1Runtime-')));
  await page.evaluate(()=>window.nextFrame());
  assert.deepEqual(errors,[]);
  console.log('PASS elevator floors, cross-campus passage and lazy linear mode');
}catch(error){
  await shot('failure');
  console.error(errors);
  throw error;
}finally{
  await browser.close();await server.close();
}
