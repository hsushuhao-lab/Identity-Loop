// Pause the render loop between actions so timing also works under software WebGL.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {readFile,readdir,mkdir} from 'node:fs/promises';
const out='qa-results/renewal';
await mkdir(out,{recursive:true});
const files=await readdir('dist/assets');
const js=await readFile('dist/assets/'+files.find(f=>/^index-.*\.js$/.test(f)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4382,strictPort:true}});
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
 await page.goto('http://127.0.0.1:4382/?qa=story&identity=LI',{timeout:90000});
 await page.waitForFunction(()=>window.frame&&window.__storyQA?.controller.enabled&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
 const q=fn=>page.evaluate(fn);
 const enter=async id=>{
   await page.evaluate(id=>{const q=window.__storyQA;q.load(id);q.controller.enabled=true;window.frame()},id);
   await page.waitForTimeout(800);
 };
 async function ward(){
   await enter('first_campus_4f');
   await aim([3.42,1.7,-12.72],[5.84,1.72,-15.68]);
   await shot('corner406');
   await aim([5.8,1.7,-11.8],[6.12,1.7,-15.76]);
   await shot('corner407');
   await aim([4.5,1.7,-14.41],[4.5,1.2,-16],'room_406');
   await aim([5.32,1.7,-13],[7,1.2,-13],'room_407');
   console.log('PASS 406 and 407 doors');
   await aim([.2,1.7,-13],[4,1.7,-13]);
   const scare=async roll=>page.evaluate(roll=>{
     const q=window.__storyQA,w=q.worldRouter,d=q.nightScareDirector;
     d.clearActive();d.scareCount=2;d.lastKind='';
     const old=Math.random;
     try{
       Math.random=()=>roll;
       if(!d.triggerRandomScare(w.activeZoneInstance,w.activeZoneId,w.camera))throw Error('no event');
     }finally{Math.random=old}
     for(let i=0;i<29;i++)d.updateStalkerOnly(.1,w.activeZoneInstance,w.camera);
     return d.lastKind;
   },roll);
   assert.equal(await scare(.74),'rain_boots');
   await aim([.2,1.7,-13],[-1.45,.22,-13],'WET_RED_BOOTS');await shot('boots');
   await press();
   assert(await q(()=>!!window.__storyQA.identityManager.runSave.evidence['rule:keepsake:cleaner']));
   await q(()=>window.__storyQA.uiManager.closeArchiveDocument());
   await aim([.2,1.7,-13],[4,.4,-13]);
   assert.equal(await scare(.94),'falling_pot');
   await shot('shards');
   assert(await q(()=>!window.__storyQA.controller.interactables.some(o=>o.userData?.id==='WET_RED_BOOTS')));
   console.log('PASS temporary boot clue, shards and cleanup');
 }
 await aim([18.9,1.7,.22],[19,1.4,-1.8],'3F_ARCHIVE_DOOR');
 await shot('museum');await press();
 assert(await q(()=>window.__storyQA.gameState.getFlag('ARCHIVE_LOCKED_SEEN')));
 await aim([-9.48,1.7,-2.1],[-9.5,1.24,-3.47],'302_KEYPAD_DOOR');
 await press();
 await page.fill('#office302-code','3082',{timeout:5000});await page.click('#btn-unlock-302');
 await page.waitForFunction(()=>window.__storyQA.controller.enabled);
 await aim([-8.6,1.7,-4.36],[-8.72,.4,-5.82],'302_CLAIM_SLIP');
 await shot('claim');
 assert(!await q(()=>window.__storyQA.gameState.getFlag('ARCHIVE_ACCESS_KEY')));
 await aim([-14.18,1.7,7.5],[-16,1.35,7.5],'3F_ADMIN_OFFICE_DOOR');
 await press();
 await q(()=>{window.__storyQA.controller.teleport(-18.13,1.7,7.74);window.frame()});
 await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('WitnessFace_admin')?.visible,null,{timeout:15000});
 await aim([-18.37,1.7,7.68],[-20.55,1.54,7.58],'staff:admin');
 await press();
 const card=page.locator('dialog.ward-card[open]');
 await card.waitFor({timeout:5000});
 await shot('secretary');
 await card.getByText('借用文史館鑰匙').click({timeout:5000});
 assert.match(await card.innerText(),/黃銅鑰匙/);
 await card.locator('nav button').last().click();
 await page.waitForFunction(()=>window.__storyQA.controller.enabled);
 await aim([18.9,1.7,.22],[19,1.4,-1.8],'3F_ARCHIVE_DOOR');
 await press();
 assert(await q(()=>window.__storyQA.gameState.getFlag('ARCHIVE_ROOM_ENTERED')));
 console.log('PASS museum door, 302 keypad, independent secretary loan');
 await ward();
 await enter('first_campus_2f');
 await aim([-9.1,1.7,0],[-15,1.8,0]);await shot('entrance');
 await aim([-13.6,1.7,1.22],[-18,1.52,-1.8]);await shot('clinics');
 for(const [x,id] of [[-15,201],[-21,202]]){
   await aim([x,1.7,-2.98],[x+.34,1.37,-6.3]);await shot('room'+id);
   await aim([x,1.7,-4.25],[x+.98,.90,-5.49],'OUTPATIENT_'+id);
 }
 await enter('second_campus_2f');
 await aim([67.2,1.7,8.76],[64.7,1.39,10.28]);await shot('gallery');
 await aim([66.53,1.7,9.06],[64.62,1.31,9.06],'GALLERY_VENDING_SLIP');
 await aim([67.2,1.7,7.98],[64.58,1.27,6.41]);await shot('aquarium');
 console.log('PASS both examination rooms and gallery');
 assert.deepEqual(errors,[]);
} catch(e){
 await page.screenshot({path:out+'/failure.png'});
 throw e;
} finally {
 await browser.close();await server.close();
}
