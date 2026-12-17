import {chromium} from 'playwright';
import {preview} from 'vite';
import {readFile,readdir,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='qa-results/shift-cast';
await mkdir(out,{recursive:true});
const files=await readdir('dist/assets');
const js=await readFile('dist/assets/'+files.find(f=>/^index-.*\.js$/.test(f)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4352,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1100,height:730}});
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
const run=fn=>page.evaluate(fn);
const key=k=>page.keyboard.press(k);
async function shot(name){
 await run(()=>window.__storyQA.qualitySettings.composer.render());
 await page.waitForTimeout(550);
 await page.screenshot({path:out+'/'+name+'.png'});
}
async function visit(floor){
 await page.evaluate(floor=>{
   const q=window.__storyQA;
   q.load(floor);q.controller.enabled=true;window.frame();
 },floor);
 await page.waitForTimeout(700);
}
async function face(id,at,y){
 const state=await page.evaluate(({id,at,y})=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,c=q.controller;
   const o=z.interactables.find(o=>o.userData.id===id);
   z.zoneGroup.updateMatrixWorld(true);c.teleport(at[0],1.7,at[1]);
   if(c.checkCollision(...at)||c.supportedHeight(...at)===null)throw Error('blocked '+at);
   const p=o.getWorldPosition(o.position.clone()).setY(y);
   return q.lookAt(p.toArray());
 },{id,at,y});
 assert.equal(state.current,id,JSON.stringify(state));
}
const dialog=page.locator('dialog.ward-card[open]');
async function verifyPortrait(name){
 await dialog.waitFor({timeout:6000});
 const img=dialog.locator('.ward-still img');
 await img.evaluate(i=>i.decode());
 assert((await img.getAttribute('src')).endsWith('witnesses/'+name+'.webp'));
}
try{
 await page.addInitScript(name=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>{if(fn.name===name){window.frame=fn;return 0}return raf(fn)};
   localStorage.setItem('IdentityLoop_Quality_v1','performance');
 },loop);
 await page.goto('http://127.0.0.1:4352/?qa=story&identity=LI',{timeout:90000});
 await page.waitForFunction(()=>window.__storyQA?.controller.enabled&&window.frame,null,{timeout:90000});
 await visit('second_campus_1f');
 await face('SECOND_GUARD_PHOTO_ALBUM',[73.45,-3.26],1.21);
 await face('staff:watch',[75.27,-3.42],1.47);
 await shot('watch');await key('e');await verifyPortrait('watch');
 await shot('watch-card');
 const route=()=>run(()=>{const q=window.__storyQA;return [q.identityManager.currentRouteStep,q.identityRouteDirector.beatIndex]});
 const before=await route();
 await dialog.locator('.thread-question').click();
 await key('1');assert.match(await dialog.innerText(),/小滿不是這樣說的/);
 await key('1');await key('2');assert.match(await dialog.innerText(),/這樣小滿會不開心/);
 await key('1');await key('3');assert.match(await dialog.innerText(),/玻璃還在往裡凹/);
 await key('e');await dialog.waitFor({state:'detached'});
 await run(()=>window.__storyQA.uiManager.showSubtitle('警衛・對講機','門禁',1000));
 assert.match(await page.locator('#subtitle-portrait').getAttribute('src'),/witnesses\/watch.webp$/);
 console.log('PASS second campus lobby, portrait, radio');
 await visit('second_campus_2f');
 await face('LI_GUARD_LOUNGE_CCTV_CLUE',[65.28,-7.33],.91);
 await face('keepsake:log',[65.83,-7.23],.98);
 await shot('clock');await key('e');
 await page.locator('#archive-modal.active').waitFor({timeout:4000});
 assert.match(await page.locator('#archive-document-page').innerText(),/十六分/);
 await key('Escape');
 await face('staff:log',[67.24,-7.57],1.16);
 await shot('rest');await key('e');await verifyPortrait('log');
 await shot('rest-card');await key('2');
 assert.match(await dialog.innerText(),/第三下/);
 await key('1');await key('4');await dialog.waitFor({state:'detached'});
 await page.waitForFunction(()=>window.__storyQA.controller.enabled,null,{timeout:2500,polling:50});
 console.log('PASS resting guard and return to play');
 await key('e');await verifyPortrait('log');
 await dialog.locator('.thread-question').click();
 assert.match(await dialog.innerText(),/紅線拴住/);
 await shot('question');
 await key('1');assert.match(await dialog.innerText(),/小滿要來了/);
 await run(()=>window.__storyQA.sightings.tick(.05,false));
 await key('1');await key('3');
 await page.locator('#glass-visitor:not([hidden])').waitFor({timeout:3500});
 assert.equal(await page.locator('#glass-visitor img').count(),0);
 assert.match(await page.locator('#glass-visitor').innerText(),/大哥哥，陪我玩嗎？/);
 await page.screenshot({path:out+'/fourth.png'});
 assert.equal(await run(()=>window.__storyQA.identityManager.runSave.xiaomanMistakes),4);
 assert.deepEqual(await route(),before);
 await key('w');assert(await page.locator('#glass-visitor').isHidden());
 assert(await run(()=>window.__storyQA.controller.enabled));
 console.log('PASS two floors, physical clue, four cumulative mistakes, dismissible visit');

 const transfer=await run(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,c=q.controller;
   c.teleport(69,1.7,0,-Math.PI/2);
   const find=()=>z.interactables.find(o=>o.userData.type==='porter');
   for(let i=0;i<1900&&!find();i++){
     z.scareCast.schedule.tick(.1,z);
     z.porter(.1,true,true);
   }
   const o=find();
   if(!o?.visible)throw Error('no transfer');
   for(let i=0;i<24;i++)z.porter(.1,true,true);
   z.zoneGroup.updateMatrixWorld(true);
   const point=(x,y,z)=>o.localToWorld(o.position.clone().set(x,y,z));
   for(const x of [-2.4,2.4,2,-2]){
     const p=point(x,1.7,-1.34);
     if(c.checkCollision(p.x,p.z)||c.supportedHeight(p.x,p.z)===null)continue;
     c.teleport(p.x,p.y,p.z);
     if(q.lookAt(point(0,1.38,0).toArray()).current==='staff:rounds'){
       q.lookAt(point(0,.97,-.88).toArray());
       return o.position.toArray();
     }
   }
   throw Error('no clear view');
 });
 await shot('transfer');
 assert.equal(await run(()=>{
   const q=window.__storyQA,o=q.worldRouter.activeZoneInstance.interactables.find(o=>o.userData.type==='porter');
   return q.lookAt(o.position.clone().setY(1.38).toArray()).current;
 }),'staff:rounds');
 await key('e');await page.locator('#story-choice-modal.active').waitFor({timeout:4000});
 assert.match(await page.locator('#choice-portrait').getAttribute('src'),/witnesses\/rounds.webp$/);
 await page.locator('#btn-story-secondary').click();
 console.log('PASS moving transfer, testimony and portrait',transfer);
 await visit('first_campus_4f');
 await face('NIGHT_NOTE_first_campus_4f',[6.2,6],1.49);
 await key('e');await page.locator('#btn-archive-listen').waitFor({timeout:4000});
 await key('e');await dialog.waitFor({timeout:4000});
 assert.match(await dialog.innerText(),/病友畫廊/);
 await key('3');await dialog.waitFor({state:'detached'});
 await page.waitForFunction(()=>window.__storyQA.controller.enabled,null,{timeout:2500,polling:50});
 await run(()=>window.__storyQA.identityManager.recordEvidence({id:'found:first_campus_4f',category:'route',visibleText:'呼叫線'}));
 await key('e');await dialog.waitFor({timeout:4000});
 await dialog.getByText('聽畫框背後的敲擊聲').click();
 await dialog.waitFor({timeout:4000});assert.match(await dialog.innerText(),/病友畫廊/);
 await key('3');await dialog.waitFor({state:'detached'});
 console.log('PASS short E opens the gallery encounter with or without a paired item');
 await visit('skybridge');
 assert(await run(()=>{
   const z=window.__storyQA.worldRouter.activeZoneInstance;
   return !z.zoneGroup.getObjectByName('Annie_BRIDGE_MANIFEST')&&!z.porter&&!z.interactables.some(o=>o.userData.id?.startsWith('staff:'));
 }));
 assert.deepEqual(errors,[]);
 console.log('PASS no staff on bridge; Annie present');
}finally{await browser.close();await server.close();}
