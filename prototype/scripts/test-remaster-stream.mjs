// Check the real compressed delivery, then hold the door model back until
// after the player has opened it. The fault case runs only against local builds.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';

const [source='dist',out='qa-results/remaster-stream']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const local=!/^https?:/.test(source);
const server=local?await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}}):null;
const base=local?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const errors=[],visits=[];
const ready=page=>page.waitForFunction(()=>window.__storyQA?.controller.enabled&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
const detail=(page,key)=>page.waitForFunction(key=>performance.getEntriesByName('remaster:'+key+':ready').length>0,key,{timeout:45000});
try{
  for(const touch of [false,true])for(const [identity,key] of [['LI','room316'],['ZHANG','station4']]){
    const page=await browser.newPage({isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1,
      viewport:touch?{width:390,height:844}:{width:960,height:600}});
    page.on('pageerror',e=>errors.push(e.message));
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:1250000,uploadThroughput:625000});
    if(touch)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
    await page.goto(base+'?qa=story&identity='+identity,{waitUntil:'domcontentloaded',timeout:120000});
    await ready(page);await detail(page,key);
    const visit=await page.evaluate(async key=>{
      const q=window.__storyQA,quality=q.qualitySettings;
      const start=performance.getEntriesByName('opening:render-submitted')[0].startTime;
      const installed=performance.getEntriesByName('remaster:'+key+':ready')[0].startTime;
      const resources=performance.getEntriesByType('resource').filter(r=>r.name.includes('/assets/remaster/'));
      await new Promise(done=>requestAnimationFrame(()=>{quality.lastRender=0;quality.render(performance.now());requestAnimationFrame(done);}));
      return {key,firstSubmission:Math.round(start),installed:Math.round(installed),presentedBy:Math.round(performance.now()),
        assets:resources.map(r=>({file:r.name.split('/').at(-1),start:Math.round(r.startTime),end:Math.round(r.responseEnd),bytes:r.encodedBodySize})),
        scene:quality.snapshot(),node:!!q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName(key==='room316'?'Door316':'CallBay')};
    },key);
    console.log(touch?'touch':'desktop',key,visit.firstSubmission,visit.installed,visit.presentedBy,visit.assets);
    assert(visit.node);assert.equal(visit.assets.length,1);
    assert(visit.assets[0].file.startsWith(key+'.glb.') && visit.assets[0].file.endsWith('.gz.bin'));
    assert(visit.assets[0].start>=visit.firstSubmission);
    visits.push({touch,...visit});
    await page.screenshot({path:out+'/'+key+(touch?'-mobile':'-desktop')+'.png'});
    await page.close();
  }

  if(local){
    const page=await browser.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    let release;
    const held=new Promise(resolve=>{release=resolve;});
    await page.route('**/remaster/room316.glb.*.gz.bin',async route=>{await held;await route.abort();});
    await page.goto(base+'?qa=story&identity=LI',{waitUntil:'domcontentloaded',timeout:120000});
    await ready(page);
    const early=await page.evaluate(()=>{
      const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
      const hit=q.lookAt([2.4,1.63,2.46]).current;
      q.gameState.setGameTime('21:17');
      return [hit,z.open316Door(),!!z.zoneGroup.getObjectByName('Door316')];
    });
    release();
    assert.deepEqual(early,['316_OFFICE_DOOR',true,false]);
    await detail(page,'room316');
    const recovered=await page.evaluate(()=>{
      const z=window.__storyQA.worldRouter.activeZoneInstance,l=z.levelInstance;
      return [l.officeDoorLeaf.rotation.y,l.officeDoorLeaf.getObjectByName('Door316')?.position.length(),
        l.colliders.includes(l.officeDoorCollider),z.wiredPane.material.emissiveIntensity];
    });
    assert.deepEqual(recovered,[-Math.PI/2,0,false,.16]);
    console.log('PASS delayed compressed transfer failure, original GLB, open door and 21:17 glass');
  }
  assert.deepEqual(errors,[]);
}finally{
  await writeFile(out+'/result.json',JSON.stringify({base,visits,errors},null,2));
  await browser.close();await server?.close();
}
