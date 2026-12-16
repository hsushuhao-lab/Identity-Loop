// Complete a real loan, then reopen the same save without a forced identity.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';

const files=await readdir('dist/assets');
const js=await readFile('dist/assets/'+files.find(f=>/^index-.*\.js$/.test(f)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4326,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage();
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const url='http://127.0.0.1:4326/?qa=story';
const press=()=>page.keyboard.press('e');
const ready=()=>page.waitForFunction(()=>window.__storyQA?.controller.enabled&&!window.__storyQA.identityRouteDirector.busy&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
const status=()=>page.evaluate(()=>{
 const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,d=q.identityRouteDirector,g=q.gameState;
 return {step:d.step,beat:d.beatIndex,loan:g.getFlag('ZHANG_4F_SPARE_KEY_BORROWED'),card:g.getFlag('IDENTITY_4F_TEMP_ACCESS_CARD'),formal:g.isTaskComplete('KEY_PICKUP'),onDesk:z.identityWardSpareKey.visible,closed:z.keyedDoors.room_408.closed};
});
async function aim(id,pos,target){
 const current=await page.evaluate(({pos,target})=>{
   const q=window.__storyQA,c=q.controller;
   q.worldRouter.activeZoneInstance.zoneGroup.updateMatrixWorld(true);
   c.teleport(pos[0],1.7,pos[1]);
   if(c.checkCollision(...pos)||c.supportedHeight(...pos)===null)throw Error('Blocked '+pos);
   return q.lookAt(target).current;
 },{pos,target});
 assert.equal(current,id);
}
async function door(){
 await aim('room_408',[5.65,-9],[7,1.15,-9]);
 await press();
}
async function finishDialogue(){
 for(let i=0;i<18&&await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence);i++)await press();
 await ready();
}
const desk=()=>aim('IDENTITY_4F_NURSE_STATION',[-3.3,-3.58],[-3.35,1.12,-2.35]);
try{
 await page.addInitScript(name=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>{
     if(fn.name===name){window.frame=fn;return 0;}
     return raf(fn);
   };
   localStorage.setItem('IdentityLoop_Quality_v1','performance');
 },loop);
 await page.goto(url+'&identity=ZHANG',{timeout:90000});
 await ready();
 await door();assert.equal((await status()).closed,true);
 await desk();await press();await finishDialogue();
 console.log('After reporting',await status());
 assert.equal((await status()).step,'M2');
 await door();assert.equal((await status()).closed,false);
 await page.goto(url,{timeout:90000});await ready();
 console.log('After reload',await status());
 await door();
 assert.deepEqual(await status(),{step:'M2',beat:0,loan:true,card:true,formal:false,onDesk:false,closed:false});
 await page.evaluate(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
   for(let i=0;i<=24;i++)if(q.controller.checkCollision(5.65+i*.12,-9))throw Error('Blocked doorway at '+i);
   z.keyedDoors.room_408.setClosed(true);
   q.gameState.setFlag('ZHANG_4F_SPARE_KEY_BORROWED',false);
   q.gameState.setFlag('IDENTITY_4F_TEMP_ACCESS_CARD',false);
 });
 await desk();await press();
 assert.equal((await status()).loan,true);
 await page.evaluate(()=>{
   const q=window.__storyQA;
   window.frame();
   q.gameState.setFlag('ZHANG_4F_SPARE_KEY_BORROWED',false);
   q.gameState.setFlag('IDENTITY_4F_TEMP_ACCESS_CARD',false);
   q.interact({id:'staff:lin'});
 });
 assert.equal((await status()).loan,true);
 assert.equal((await status()).card,true);
 await door();assert.equal((await status()).closed,false);
 await aim('duty_room',[-6.5,6],[-8,1.3,6]);await press();
 assert.equal(await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneInstance.dutyDoor.closed),true);
 await aim('408C_BED_PLAQUE',[9.28,-7.7],[7.16,1.42,-7.32]);
 await press();
 assert(await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence));
 assert.deepEqual(errors,[]);
 console.log('PASS first loan, 408, reload, loan recovery, duty lock and 408C dialogue');
}finally{await browser.close();await server.close()}
