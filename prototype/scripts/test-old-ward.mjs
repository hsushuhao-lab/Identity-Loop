import {preview} from 'vite';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [source='dist',out='qa-results/old-ward/check']=process.argv.slice(2);
const remote=/^https?:/.test(source);
const server=remote?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const url=remote?source:'http://127.0.0.1:'+server.httpServer.address().port+'/';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],visits=[];
try{
  for(const touch of [false,true]){
    const device=touch?'mobile':'desktop';
    const page=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1120,height:700},
      hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference'});
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,320));}});
    await page.goto(url+'?qa=story&identity=LI',{waitUntil:'domcontentloaded',timeout:120000});
    await page.waitForFunction(()=>{
      const z=window.__storyQA?.worldRouter.activeZoneInstance;
      const shadow=z?.zoneGroup.getObjectByName('BehindPrivacyGlass');
      return shadow?.visible && shadow.material.opacity>.69 &&
        performance.getEntriesByType('resource').some(r=>r.name.includes('WallAge'));
    },null,{timeout:90000});
    const shot=async name=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
        const q=window.__storyQA.qualitySettings;q.lastRender=0;q.render(performance.now());requestAnimationFrame(done);
      })));
      await page.screenshot({path:out+'/'+device+'-'+name+'.png'});
    };
    const check=await page.evaluate(()=>{
      const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
      const mark=performance.getEntriesByName('opening:render-submitted')[0].startTime;
      return {version:document.querySelector('meta[name="identity-loop-build"]')?.content,
        id:q.lookAt([2.4,1.63,2.46]).current,
        attached:z.zoneGroup.getObjectByName('ShiftSeal').parent.name,
        details:performance.getEntriesByType('resource').filter(r=>/WallAge|VinylWear|room316\.glb/.test(r.name))
          .map(r=>[r.name.split('/').pop(),Math.round(r.startTime-mark)])};
    });
    assert.equal(check.id,'316_OFFICE_DOOR');
    assert.equal(check.attached,'Door316');
    assert(check.details.length>=3 && check.details.every(([,ms])=>ms>=0),JSON.stringify(check.details));
    await shot('before');
    const inspect=await page.evaluate(()=>{
      const q=window.__storyQA;
      q.controller.teleport(2.5,1.7,1.55);
      return q.lookAt([2.4,1.63,2.46]).current;
    });
    assert.equal(inspect,'316_OFFICE_DOOR');
    await page.waitForFunction(()=>!window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('BehindPrivacyGlass').visible);
    await shot('close');
    if(check.version){
      if(!remote){
        await page.route('**/build-info.json',r=>r.fulfill({json:{commit:'f'.repeat(40)}}));
      }
      const settings=page.locator('#quality-settings summary');
      if(touch)await settings.tap();else await settings.click();
      assert((await page.locator('#shift-version').innerText()).includes(check.version.slice(0,7)));
      if(!remote){
        const link=page.locator('#quality-settings a');
        await link.waitFor({state:'visible'});
        const target=new URL(await link.getAttribute('href'));
        assert.equal(target.searchParams.get('v'),'fffffff');
        assert.equal(target.searchParams.get('identity'),'LI');
      }
      await shot('version');
    }
    visits.push({device,...check});
    console.log(device,check);
    await page.close();
  }
  assert.deepEqual(errors,[]);
}finally{
  await writeFile(out+'/results.json',JSON.stringify({visits,errors},null,2));
  await browser.close();await server?.close();
}
