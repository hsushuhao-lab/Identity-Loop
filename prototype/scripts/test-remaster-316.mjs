// Run after building. Use the actual zone in a clean browser, then move the QA
// camera to valid standing spots to check the same ray used by the player.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { preview } from 'vite';
import { chromium } from 'playwright';

const out = process.argv[3] ?? 'qa-results/room316';
await mkdir(out, {recursive:true});
const remote = /^https?:/.test(process.argv[2]);
const server = remote ? null : await preview({configFile:false,base:'./',build:{outDir:process.argv[2] ?? 'dist'},
  preview:{host:'127.0.0.1',port:0}});
const browser = await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const errors=[];
  const page=await browser.newPage({viewport:{width:1120,height:700}});
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('[art]'))console.warn(m.text());});
  const base=remote?process.argv[2]:'http://127.0.0.1:'+server.httpServer.address().port+'/';
  await page.goto(base+'?qa=story&identity=LI',{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>performance.getEntriesByName('remaster:room316:ready').length>0);
  const shot=async name=>{
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await page.screenshot({path:out+'/'+name+'.png'});
  };
  await shot('door');
  const pose=async(name,position,target,expected)=>{
    const result=await page.evaluate(({position,target})=>{
      const q=window.__storyQA, c=q.controller;
      if(c.checkCollision(position[0],position[2]))throw Error('Blocked camera '+position);
      c.teleport(...position);
      return q.lookAt(target);
    },{position,target});
    await shot(name);
    console.log(name,result.current);
    assert.equal(result.current,expected);
  };
  await pose('lock',[2.8,1.7,1.4],[2.77,1.05,2.33],'316_OFFICE_DOOR');
  await pose('glass',[2.5,1.7,1.55],[2.4,1.63,2.46],'316_OFFICE_DOOR');
  await pose('phone',[5.45,1.7,5.08],[5.45,.92,5.72],'316_PHONE');
  await pose('register',[6.4,1.7,5.08],[6.4,.85,6],'DUTY_LOG');
  await pose('drawer',[6.75,1.7,4.53],[6.75,.39,5.37],'316_CREDENTIAL_DRAWER');
  await page.evaluate(()=>{
    const q=window.__storyQA;
    q.gameState.setGameTime('21:17');
    q.worldRouter.activeZoneInstance.syncStoryState();
  });
  await pose('late',[2.4,1.7,.35],[2.4,1.63,2.46],'316_OFFICE_DOOR');
  assert(await page.evaluate(()=>{
    const zone=window.__storyQA.worldRouter.activeZoneInstance;
    zone.open316Door();
    const level=zone.levelInstance;
    return level.officeDoorLeaf.getObjectByName('Door316')?.position.length()===0
      && !level.colliders.includes(level.officeDoorCollider);
  }));
  await shot('open');
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  await server?.close();
}
