import {preview} from 'vite';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const [source='dist',out='qa-results/wall-age']=process.argv.slice(2);
const server=/^https?:/.test(source)?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const base=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  await mkdir(out,{recursive:true});
  const page=await browser.newPage({viewport:{width:1080,height:640}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'?qa=story&identity=LI',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.querySelector('#asset-loading-mask'));
  for(const [floor,eye,target] of [
    [3,[2.4,1.7,.35],[2.4,1.63,2.46]],
    [2,[3.5,1.7,5],[3.5,1.48,3.48]],
    [1,[-8.1,1.7,.95],[-10.7,1.4,3.2]]
  ]){
    await page.evaluate(({floor,eye,target})=>{
      const q=window.__storyQA;
      if(floor!==3)q.load('first_campus_'+floor+'f');
      q.controller.teleport(...eye);q.lookAt(target);
    },{floor,eye,target});
    const result=await (await page.waitForFunction(()=>{
      const zone=window.__storyQA.worldRouter.activeZoneInstance;
      let map;
      zone.zoneGroup.traverseVisible(o=>{if(o.material?.userData?.wallpaperStyle)map=o.material.map;});
      if(!map||map.image.width!==1280)return false;
      const pixels=map.image.getContext('2d').getImageData(0,0,map.image.width,map.image.height).data;
      let different=0;
      for(let i=0;i<pixels.length-128*4;i+=4*47){
        if(Math.abs(pixels[i]-pixels[i+128*4])>22)different++;
      }
      return {width:map.image.width,height:map.image.height,repeat:map.repeat.toArray(),different};
    },null,{timeout:60000})).jsonValue();
    console.log(floor,result);
    assert.equal(result.height,floor===1?800:640);
    assert.deepEqual(result.repeat,[.1,floor===1?.16:.2]);
    assert(result.different>800,'weathering must vary between adjacent rolls');
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
      const s=window.__storyQA.qualitySettings;s.lastRender=0;s.render(performance.now());requestAnimationFrame(done);
    })));
    await page.screenshot({path:out+'/'+floor+'F.png'});
  }
  assert.deepEqual(await page.evaluate(()=>{
    const assets=performance.getEntriesByType('resource').filter(r=>r.name.includes('/WallAge-'));
    return [assets.length,assets[0].startTime>performance.getEntriesByName('opening:render-submitted')[0].startTime];
  }),[1,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS distinct stains on contiguous wallpaper, one deferred transfer, 316, ER and lobby');
} finally {await browser.close();await server?.close();}
