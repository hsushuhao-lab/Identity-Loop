import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [out='qa-results/night-interiors',base]=process.argv.slice(2);
await mkdir(out,{recursive:true});
const server=base?null:await preview({preview:{host:'127.0.0.1',port:4262,strictPort:true}});
const url=base||'http://127.0.0.1:4262/';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const views=[
  ['first_campus_3f','316',[-.8,1.60,-.72],[-1.4,1.42,2.2]],
  ['first_campus_4f','ward',[-6.05,1.6,-4.72],[-7.80,1.45,-6.0]],
  ['first_campus_2f','er',[-7.0,1.62,.05],[-8.35,1.38,-3.2]],
  ['first_campus_8f','portraits',[-3.5,1.65,-9.98],[-1.52,1.70,-12.07]],
  ['skybridge','reservoir',[33,1.62,.18],[46,1.10,23]]
];
const rows=[],errors=[];
try{
  const page=await browser.newPage({viewport:{width:1120,height:650}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/GL_INVALID|INVALID_OPERATION|INVALID_VALUE/.test(m.text()))errors.push(m.text());});
  // Use the linear game entrance for stable art captures independent of the random identity prologue.
  for(const [zone,name,position,target] of views){
    await page.goto(url+'?mode=linear&qa=story&zone='+zone,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.querySelector('#asset-loading-mask'));
    await page.waitForFunction(()=>{
      const root=window.worldRouter.activeZoneInstance.zoneGroup;
      const art=root.getObjectByName('NightWardJoinery');
      const maps=art?.children.map(m=>m.material.map).filter(Boolean)||[];
      const view=root.getObjectByName('Reservoir beyond the windows');
      return maps.some(m=>m.name==='night-prints'&&m.image?.width===1024)
        &&maps.some(m=>m.name==='enamel-boards'&&m.image?.width===512)
        &&(!view||[view.material.uniforms.westMap,view.material.uniforms.eastMap]
          .every(map=>map.value.image.width===1920));
    });
    const state=await page.evaluate(({position,target})=>{
      const q=window.__storyQA;
      q.uiManager.closeAllTransientOverlays();
      q.controller.teleport(...position);q.lookAt(target);
      q.qualitySettings.lastRender=0;q.qualitySettings.render(performance.now());
      const root=q.worldRouter.activeZoneInstance.zoneGroup;
      return {zone:q.worldRouter.activeZoneId,prints:root.getObjectByName('NightWardJoinery').userData.printCount,
        reservoir:!!root.getObjectByName('Reservoir beyond the windows'),blocked:q.controller.checkCollision(position[0],position[2])};
    },{position,target});
    assert.equal(state.zone,zone);
    assert(state.prints>=2);
    assert.equal(state.blocked,false,name+' viewpoint must be walkable');
    if(name==='reservoir'){
      assert(state.reservoir);
      assert(await page.evaluate(()=>{
        const bank=window.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('Reservoir beyond the windows');
        const {westMap,eastMap}=bank.material.uniforms;
        return bank.material.depthWrite&&!bank.material.transparent&&westMap.value!==eastMap.value
          &&westMap.value.image.width===1920&&eastMap.value.image.width===1920;
      }),'both banks must occlude the distant stars after their images arrive');
    }
    if(name==='portraits'||name==='reservoir'){
      await page.waitForFunction(count=>{
        let ready=0;
        window.worldRouter.activeZoneInstance.zoneGroup.traverse(o=>{if(o.material?.map?.userData.archiveReady)ready++;});
        return ready===count;
      },name==='portraits'?4:10);
      await page.evaluate(()=>{const q=window.__storyQA.qualitySettings;q.lastRender=0;q.render(performance.now());});
    }
    await page.screenshot({path:out+'/'+name+'.png'});
    rows.push(state);
  }
  assert.deepEqual(errors,[]);
  await writeFile(out+'/report.json',JSON.stringify(rows,null,2));
  console.log('PASS original wall prints, enamel, furniture viewpoints and reservoir across five hospital spaces');
}finally{await browser.close();await server?.close();}
