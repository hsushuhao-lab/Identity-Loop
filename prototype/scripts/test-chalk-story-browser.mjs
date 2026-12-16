// Pause the render loop between actions so timing also works under software WebGL.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {readFile,readdir,mkdir} from 'node:fs/promises';
const out='qa-results/chalk-story';
await mkdir(out,{recursive:true});
const files=await readdir('dist/assets');
const js=await readFile('dist/assets/'+files.find(f=>/^index-.*\.js$/.test(f)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4306,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({hasTouch:true,viewport:{width:1080,height:720}});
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
 const url='http://127.0.0.1:4306/?qa=story&briefing=1';
 const q=fn=>page.evaluate(fn),card=page.locator('dialog.ward-card[open]');
 await page.goto(url+'&identity=LI',{timeout:90000});
 const sheet=page.locator('#shift-sheet');
 await sheet.waitFor({timeout:90000});
 await page.waitForTimeout(950);
 await page.screenshot({path:out+'/rules.png'});
 await press();
 await page.waitForFunction(()=>window.__storyQA.controller.enabled);
 const step=()=>q(()=>window.__storyQA.identityManager.currentRouteStep);
 const before=await step();
 const visit=async(floor,key,position)=>{
   const target=await page.evaluate(({floor})=>{
     const q=window.__storyQA;
     if(floor!==q.worldRouter.activeZoneId)q.load(floor);
     q.controller.enabled=true;
     window.frame();
     return q.worldRouter.activeZoneInstance.chalkPage.position.toArray();
   },{floor});
   await aim(position,target,'chalk:'+key);
   await press();await card.waitFor({timeout:6000});
   assert.match(await card.innerText(),/小滿的畫/);
   assert.equal(await card.locator('nav button').count(),3);
   await page.keyboard.press('1');await press();
   await page.waitForFunction(()=>window.__storyQA.controller.enabled);
   assert.equal(await step(),before);
   assert.doesNotMatch(await page.locator('#task-panel').innerText(),/主線|支線|小滿/);
   console.log('PASS',key,'entry, choice and return');
 };
 await visit('first_campus_3f','office',[-19.23,1.7,4.29]);
 await aim([5.32,1.7,4.86],[5.45,.94,5.72],'316_PHONE');
 await shot('316');
 await visit('first_campus_1f','lobby',[-2,1.7,-5.2]);
 await visit('first_campus_4f','ward',[5.45,1.7,-6]);
 await press();await card.waitFor({timeout:5000});
 assert.equal(await card.locator('nav button').count(),1);
 assert.match(await card.innerText(),/這次換我等/);
 await press();
 await page.waitForFunction(()=>window.__storyQA.controller.enabled);
 await q(()=>{
   const q=window.__storyQA,c=q.controller,z=q.worldRouter.activeZoneInstance;
   z.zoneGroup.updateMatrixWorld(true);
   const phone=z.interactables.find(o=>o.userData.id==='HOSPITAL_PHONE');
   c.teleport(3.15,1.7,-1.42);
   if(q.lookAt([3.12,.91,-2.25]).current!==phone.userData.id)throw Error('cannot aim at the extension');
 });
 await shot('extension');
 await press();
 const panel=page.locator('#hospital-panel.active');
 await panel.waitFor({timeout:5000});
 for(const digit of ['3','1','7','＊','6'])await panel.locator('.exchange-keys button').filter({hasText:digit}).click();
 assert.equal(await panel.locator('input').inputValue(),'316');
 await panel.locator('.exchange-keys button').last().click();
 assert((await panel.locator('[data-status]').innerText()).length>0);
 await page.screenshot({path:out+'/dial.png'});
 await panel.locator('[data-close]').click();
 await page.goto(url,{timeout:90000});
 await page.waitForFunction(()=>window.__storyQA?.controller.enabled&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
 assert.equal(await sheet.count(),0);
 assert.equal(await q(()=>Object.keys(window.__storyQA.identityManager.runSave.evidence).filter(id=>id.startsWith('rule:chalk:')).length),3);
 console.log('PASS physical extension, keypad, saved pages and briefing after reload');
 await page.setViewportSize({width:390,height:844});
 await page.goto(url+'&identity=CHEN',{timeout:90000});
 await sheet.waitFor({timeout:90000});
 await page.waitForTimeout(850);
 assert.equal(await q(()=>!!window.__storyQA.uiManager.dialogueSequence),false);
 assert(await sheet.evaluate(el=>el.scrollWidth<=el.clientWidth));
 await page.screenshot({path:out+'/mobile.png'});
 await sheet.locator('button').tap();
 await page.waitForFunction(()=>window.__storyQA.uiManager.dialogueSequence);
 assert.match(await page.locator('#subtitle-text').innerText(),/天橋|輪椅/);
 console.log('PASS touch acknowledgement before skybridge dialogue');
 assert.deepEqual(errors,[]);
}finally{await browser.close();await server.close()}
