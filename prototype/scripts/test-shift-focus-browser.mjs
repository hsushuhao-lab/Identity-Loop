// Pause the render loop between actions so timing also works under software WebGL.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {readFile,readdir,mkdir} from 'node:fs/promises';
const out='qa-results/shift-focus';
await mkdir(out,{recursive:true});
const files=await readdir('dist/assets');
const js=await readFile('dist/assets/'+files.find(f=>/^index-.*\.js$/.test(f)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4299,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:720}});
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
async function shot(name){
 await page.evaluate(()=>window.__storyQA.qualitySettings.composer.render());
 await page.waitForTimeout(450);
 await page.screenshot({path:out+'/'+name+'.png'});
}
async function aim(pos,look,id){
 const hit=await page.evaluate(([pos,look])=>{
   const q=window.__storyQA,c=q.controller,z=q.worldRouter.activeZoneInstance;
   z.zoneGroup.updateMatrixWorld(true);
   c.teleport(...pos);
   if(c.checkCollision(pos[0],pos[2])||c.supportedHeight(pos[0],pos[2])===null)throw Error('blocked '+pos);
   return q.lookAt(look).current;
 },[pos,look]);
 if(id)assert.equal(hit,id);
}
const press=()=>page.keyboard.press('e');
try{
 await page.addInitScript(name=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>{if(fn.name===name){window.frame=fn;return 0}return raf(fn)};
   localStorage.setItem('IdentityLoop_Quality_v1','performance');
 },loop);
 await page.goto('http://127.0.0.1:4299/?qa=story&identity=LI&briefing=1',{timeout:90000});
 const sheet=page.locator('#shift-sheet');
 await sheet.waitFor({timeout:90000});
 assert.equal(await sheet.locator('li').count(),5);
 assert.doesNotMatch(await sheet.innerText(),/輪迴|身分|找回/);
 await page.screenshot({path:out+'/sheet.png'});
 await press();
 await page.waitForFunction(()=>window.frame&&window.__storyQA?.controller.enabled&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
 const q=fn=>page.evaluate(fn);
 assert(await page.locator('#rounds-scares').isChecked());
 const board=page.locator('#task-panel');
 assert.match(await board.innerText(),/值班待辦事項/);
 assert.doesNotMatch(await board.textContent(),/主線|支線|小滿|可略過/);
 await page.keyboard.press('Tab');
 await page.locator('#journal-sheet').click({timeout:5000});
 await sheet.waitFor();
 await press();
 assert(await page.locator('#journal-modal.active').isVisible());
 await page.keyboard.press('Escape');
 await aim([18.8,1.7,.01],[19,1.08,1.60],'316_SPARE_KEY');
 await shot('patrol');
 await press();
 assert(await q(()=>window.__storyQA.gameState.getFlag('FOUND_316_SPARE_KEY')));
 await q(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
   q.interact({type:'office_316_door'});
   if(!q.gameState.getFlag('OPENED_316'))throw Error('door');
   q.controller.teleport(3.8,1.7,4);q.identityRouteDirector.update();
 });
 await page.waitForFunction(()=>window.__storyQA.uiManager.dialogueSequence,null,{timeout:6000});
 await page.locator('#subtitle-skip').click({timeout:4000});
 await page.waitForFunction(()=>window.__storyQA.identityRouteDirector.beatIndex===1,null,{timeout:5000});
 await q(()=>window.__storyQA.interact({id:'DUTY_LOG'}));
 await page.locator('#btn-batch-handoff').click({timeout:8000});
 const steps=await q(async()=>{
   const q=window.__storyQA,d=q.identityRouteDirector,g=q.gameState;
   for(let i=0;i<8;i++){d.update();await new Promise(r=>setTimeout(r,40));}
   const m=q.identityManager.runSave;
   return [d.beatIndex,g.getFlag('LOCKER_OPENED'),g.isTaskComplete('E_HANDOFF'),g.isTaskComplete('KEY_PICKUP'),m.m1HandoffCheckpoint.flags.LOCKER_OPENED,[1,2,3,4].every(i=>!!m.evidence['route:M1:'+i])];
 });
 assert.deepEqual(steps,[5,true,true,false,true,true]);
 await aim([3.6,1.7,7.44],[2.414,.98,7.55],'KEY_PICKUP');
 await shot('locker');
 await press();
 assert(await q(()=>window.__storyQA.gameState.getFlag('STAFF_ACCESS_CARD')));
 console.log('PASS physical spare, fast handoff, saved beat entries, physical duty key');
 await q(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
   z.adminOfficeDoor.setClosed(false);
   q.controller.teleport(-18.13,1.7,7.74);
   window.frame();
 });
 await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('WitnessFace_admin')?.visible,null,{timeout:15000});
 await aim([-18.37,1.7,7.68],[-20.55,1.54,7.58],'staff:admin');
 await press();
 const card=page.locator('dialog.ward-card[open]');
 await card.waitFor({timeout:5000});
 assert.match(await card.innerText(),/林佩文/);
 await shot('admin');
 await page.keyboard.press('1');
 assert.match(await card.innerText(),/316/);
 await page.keyboard.press('1');
 await page.keyboard.press('3');
 assert.match(await card.innerText(),/小滿/);
 await press();
 await page.waitForFunction(()=>window.__storyQA.controller.enabled);
 await press();await card.waitFor({timeout:5000});
 await card.locator('nav button').nth(1).click();
 await card.locator('nav button').last().click();
 await page.waitForFunction(()=>window.__storyQA.controller.enabled);
 assert.doesNotMatch(await board.textContent(),/主線|支線|小滿/);
 console.log('PASS induction, journal re-read, secretary questions, mouse, keyboard, repeat and restored input');
 await aim([-17.5,1.7,8.86],[-19.55,1.2,5.32]);
 await shot('desk');
 await q(()=>window.__storyQA.worldRouter.activeZoneInstance.unlock302());
 await aim([-8.6,1.7,-4.36],[-8.72,.4,-5.82],'MUSEUM_KEY_302');
 await shot('archive');
 console.log('PASS administrative staff portrait, both desks and physical archive key');
 await q(()=>{
   const q=window.__storyQA,m=q.identityManager;
   m.recordEvidence({id:'rule:shadow',category:'route',visibleText:'點名'});
   q.sightings.breach();
 });
 await page.waitForFunction(()=>document.querySelector('#glass-visitor img').naturalWidth);
 assert(await page.locator('#glass-visitor').isHidden());
 const state=await q(()=>{
   const q=window.__storyQA,m=q.identityManager;
   m.recordEvidence({id:'rule:trail',category:'route',visibleText:'足跡'});
   q.sightings.breach();
   return [m.currentRouteStep,q.identityRouteDirector.beatIndex,q.controller.enabled];
 });
 await page.waitForTimeout(1000);
 await q(()=>window.__storyQA.sightings.tick(.05,true));
 assert.match(await page.locator('#glass-visitor').innerText(),/大哥哥，陪我玩嗎？/);
 await page.screenshot({path:out+'/rollcall.png'});
 await page.keyboard.press('w');
 assert(await page.locator('#glass-visitor').isHidden());
 assert.deepEqual(await q(()=>{
   const q=window.__storyQA;
   return [q.identityManager.currentRouteStep,q.identityRouteDirector.beatIndex,q.controller.enabled];
 }),state);
 console.log('PASS second violation: one dismissible Xiao-man scare with unchanged route');
 assert.deepEqual(errors,[]);
}finally{
 await browser.close();await server.close();
}
