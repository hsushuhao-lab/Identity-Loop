import {chromium} from 'playwright';
import {preview} from 'vite';
import {readFile,readdir,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='qa-results/family-round';
await mkdir(out,{recursive:true});
const files=await readdir('dist/assets');
const js=await readFile('dist/assets/'+files.find(f=>/^index-.*\.js$/.test(f)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4376,strictPort:true}});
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
 await page.goto('http://127.0.0.1:4376/?qa=story&identity=LI',{timeout:90000});
 await page.waitForFunction(()=>window.__storyQA?.controller.enabled&&window.frame,null,{timeout:90000});
 const route=()=>run(()=>{const d=window.__storyQA.identityRouteDirector;return [d.step,d.beatIndex]});
 const before=await route();
 const board=page.locator('#task-panel');
 async function view(p,target){
   return page.evaluate(({p,target})=>{
     const q=window.__storyQA;q.controller.teleport(...p);return q.lookAt(target).current;
   },{p,target});
 }
 const close=async()=>{await key('e');await dialog.waitFor({state:'detached'});await page.waitForFunction(()=>window.__storyQA.controller.enabled)};
 await visit('first_campus_4f');
 await run(()=>{
   const q=window.__storyQA;
   q.identityRouteDirector.renderObjective();
   q.task('KEY_PICKUP');
   q.worldRouter.activeZoneInstance.keyedDoors.room_404.setClosed(false);
 });
 assert.match(await board.innerText(),/待辦任務/);
 assert.doesNotMatch(await board.innerText(),/主線|支線|選查|可略過|解開|取得/);
 // The panel and its hint keep to the one step of the shift. The way to the mother is in the notebook.
 assert.equal(await board.locator('.task-item').count(),1);
 assert.equal(await board.locator('.night-question').count(),1);
 await key('h');assert.doesNotMatch(await board.innerText(),/家屬/);await key('h');
 assert.match(await run(()=>window.__storyQA.uiManager.fieldLeads.find(item=>item.id==='ward-family').way),/第一間是家屬室/);
 await view([4.28,1.7,6.65],[4.28,1,9.4]);await shot('planter');
 await view([10.7,1.7,5.62],[8.96,1.12,5.48]);await shot('tank');
 await face('staff:mother',[11.96,3.45],1.45);
 await shot('mother');await key('e');await verifyPortrait('mother');await shot('mother-dialogue');
 await key('1');await close();
 for(const [id,at,h] of [['news',[14.54,3.99],1.23],['cooler',[14.1,7.5],1.41],['lift',[9.63,8.61],1.43]]){
   await face('4b:'+id,at,h);
   await key('e');await dialog.waitFor({timeout:6500});
   const blue=(await dialog.innerText()).includes('一截藍袖');
   await key(id==='lift'&&!blue?'2':'1');await close();
   console.log('PASS',id,await board.innerText());
 }
 await view([-5.46,1.7,-20.52],[-6.9,.92,-21.02]);
 await run(()=>window.frame());
 await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('Ward404A')?.userData.portraitReady,null,{timeout:25000});
 await face('404A_PATIENT',[-5.51,-20.69],.92);await shot('404');
 await key('e');await verifyPortrait('bed-404');await shot('404-dialogue');
 await key('1');await close();
 await face('staff:mother',[11.96,3.45],1.45);await key('e');await verifyPortrait('mother');
 await key('1');assert.match(await dialog.innerText(),/陪病椅/);await close();
 assert.doesNotMatch(await board.innerText(),/帶給母親/);
 assert.deepEqual(await route(),before);
 console.log('PASS family completed without advancing the shift');
 await run(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
   for(const id of ['4b:ring','4b:mother'])q.identityManager.recordEvidence({id,category:'route',visibleText:'床邊'});
   q.controller.teleport(5.34,1.7,-2.47);window.frame();
 });
 await face('staff:director',[5.34,-2.47],1.48);await shot('director');await key('e');
 await dialog.waitFor({timeout:6000});assert.match(await dialog.innerText(),/出院單/);
 await key('1');await close();
 await view([0,1.7,6],[5,1.6,6]);
 await page.waitForFunction(()=>!window.__storyQA.worldRouter.activeZoneInstance.scareCast.preparing,null,{timeout:15000});
 await run(()=>{
   const q=window.__storyQA,r=q.worldRouter,z=r.activeZoneInstance;
   z.scareCast.schedule.remaining=0; // the quiet start of a shift is over
   z.ruleBreach=1;z.breachRetry=0;r.hauntings(z,r.activeZoneId,r.camera,.1,'20:00');
 });
 await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('WitnessFace_patrol')?.visible,null,{timeout:12000});
 await view([0,1.7,6],[-1.2,1.45,6]);
 await run(()=>{
   const r=window.__storyQA.worldRouter,z=r.activeZoneInstance;
   for(let i=0;i<15;i++)r.hauntings(z,r.activeZoneId,r.camera,.1,'20:00');
 });
 await shot('patrol');
 // Turning away removes the rule apparition. The ambient scare has its own timing.
 await view([0,1.7,6],[5,1.6,6]);
 assert.ok(await run(()=>{
   const q=window.__storyQA,r=q.worldRouter,z=r.activeZoneInstance;
   r.hauntings(z,r.activeZoneId,r.camera,.1,'20:00');
   q.nightScareDirector.clearActive();
   return !z.zoneGroup.getObjectByName('NightShift_Double')&&
     q.nightScareDirector.triggerBehindGuard(z,r.camera,q.controller);
 }));
 await page.waitForFunction(()=>window.__storyQA.nightScareDirector.stalker.root?.getObjectByName('WitnessFace_patrol')?.visible,null,{timeout:12000});
 await view([0,1.7,6],[-1.8,1.51,6]);
 assert.equal(await run(()=>{
   const q=window.__storyQA,r=q.worldRouter,s=q.nightScareDirector.stalker;
   for(let i=0;i<12;i++)s.update(.1,r.activeZoneInstance,r.camera,q.controller);
   return s.state;
 }),'SEEN_STARING');
 await shot('patrol-staring');
 await visit('first_campus_2f');
 assert.equal(await view([2.54,1.7,1.92],[2.54,1.54,3.1]),'staff:triage');
 await shot('nurse');await key('e');await verifyPortrait('triage');await close();
 await visit('second_campus_5f');
 await face('staff:ward5',[73.03,-3.32],1.45);await key('e');await verifyPortrait('ward5');await close();
 assert.deepEqual(await route(),before);
 assert.deepEqual(errors,[]);
 console.log('PASS in-person conversations at 409, triage and second campus nurse station');
}finally{
 await browser.close();await server.close();
}
