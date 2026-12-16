import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const [source='dist',out='qa-results/landings']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const server=source.startsWith('http')?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const url=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({channel:process.env.RELEASE_BROWSER||'chromium'});
const page=await browser.newPage({viewport:{width:960,height:600}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
await page.goto(url+'?qa=story&identity=LI&v='+process.env.GITHUB_SHA,{waitUntil:'domcontentloaded',timeout:90000});
await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
if(process.env.GITHUB_SHA)assert.equal(await page.locator('meta[name=identity-loop-build]').getAttribute('content'),process.env.GITHUB_SHA);
const shot=async name=>{
  await page.evaluate(()=>{const q=window.__storyQA.qualitySettings;q.lastRender=0;q.render(performance.now());});
  await page.screenshot({path:out+'/'+name+'.png'});
};
for(const id of ['second_campus_2f','first_campus_3f','first_campus_4f','second_campus_5f','first_campus_1f','first_campus_2f','first_campus_8f','second_campus_1f']){
  const [x,z]=await page.evaluate(async id=>{
    const q=window.__storyQA,u=q.uiManager;
    u.closeAllTransientOverlays();u.dialogueSequence=null;u.subtitleEl.classList.remove('visible');
    await q.prefetch({zoneId:id});q.load(id);q.controller.enabled=true;
    const [x,z]=q.worldRouter.activeZoneInstance.verticalCore.origin;
    q.controller.teleport(x,1.7,z+1.5);q.lookAt([x,1.33,z-4]);
    return [x,z];
  },id);
  const view=async(eye,aim)=>page.evaluate(({eye,aim})=>{
    const q=window.__storyQA,c=q.controller;
    if(c.checkCollision(...eye)||c.supportedHeight(...eye)===null)throw Error('Invalid standing point '+eye);
    c.teleport(eye[0],1.7,eye[1]);return q.lookAt(aim).current;
  },{eye,aim});
  await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('WetFootsteps')?.children.some(o=>o.visible),null,{timeout:12000});
  await shot(id+'-front');
  await view([x,z-1.14],[x,.87,z-4.2]);
  await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('WetFootsteps').children.filter(o=>o.visible).length===8,null,{timeout:10000});
  await view([x,z-1.14],[x-.95,.94,z+3.6]);
  await shot(id+'-turn');
  if(id==='second_campus_2f'||id==='first_campus_3f'){
    await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('LiftWallVisitor')?.visible===false,null,{timeout:15000});
    await shot(id+'-empty');
  }
  const seal=await page.evaluate(()=>{const q=window.__storyQA;return q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('LiftPaperSeal').getWorldPosition(q.controller.position.clone()).toArray()});
  assert.equal(await view([x-1.63,z+2.32],seal),'LIFT_SEAL_'+id,id+' seal');
  if(id==='second_campus_2f'){
    await page.keyboard.press('KeyE');await page.waitForSelector('#archive-modal.active',{timeout:10000});
    assert.match(await page.locator('#archive-document-page').innerText(),/監視器/);
    await shot(id+'-read');await page.locator('#btn-close-archive').click();
    await view([x+1.58,z+2.3],[74,1.36,9.5]);await shot(id+'-bed');
  }
  assert.equal(await view([x+1.65,z+2.4],[x+1.65,1.23,z+3.72]),id+'_elevator');
  const first=id.startsWith('first'),sz=id==='first_campus_2f'?1:0;
  assert.equal(await view(first?[x+6.2,z+sz]:[x-5,z+2.2],first?[x+7.78,1.47,z+sz]:[x-5,1.47,z+3.78]),'NIGHT_NOTE_'+id);
  if(id==='first_campus_3f'||id==='first_campus_8f'){
    const third=id==='first_campus_3f',px=third?7.06:12.32,eye=[px,third?.45:0];
    if(!third)await page.evaluate(async()=>{const q=window.__storyQA;await q.prefetch({zoneId:'skybridge'});q.load('skybridge');q.controller.enabled=true;});
    const centre=[px,third?1.98:1.86,third?-2.21:1.95];
    await view(eye,centre);await page.waitForTimeout(1050);
    await shot(id+'-window');
    await view(eye,[px,1.7,third?2:-2]);
    await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('CondensationPrint'),null,{timeout:10000});
    await view(eye,centre);await shot(id+'-print');
  }
  console.log('PASS',id);
}
assert.deepEqual(errors,[]);
}finally{await browser.close();await server?.close()}
