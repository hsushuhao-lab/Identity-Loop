import {confirmSignOut,fillSignOut,reachBoard} from './sign-out-steps.mjs';
import {assertRead,readFilm} from './film-steps.mjs';
// Exercise the production menu, save loader, hit tests and normal interaction
// handlers. We move to known clear positions to avoid replaying a whole shift.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {readdir,readFile,mkdir} from 'node:fs/promises';
import {IdentityManager,IDENTITY_STORAGE_KEY} from '../src/core/IdentityManager.js';
const out='qa-results/name';
await mkdir(out,{recursive:true});

const files=await readdir('dist/assets');
const js=await readFile('dist/assets/'+files.find(f=>/^index-.*\.js$/.test(f)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4742,strictPort:true}});
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
let p,scenario;
async function start(identity,mobile=false,final=false,evidence=[]){
 p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1100,height:720},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 p.setDefaultTimeout(30000);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 let save;
 if(identity){
    const m=IdentityManager.createForTest(identity);
    m.runSave.inducted=true;m.runSave.openingHookSeen=true;
    if(final){
      while(m.currentRouteStep!=='M9')assert(m.completeRouteStep(m.currentRouteStep));
      // A run that skipped the chapters is an older save: sign-out lays its notes out.
      delete m.runSave.notesRevision;
    }
    for(const item of evidence)m.recordEvidence(item);
    save=m.save();
 }
 await p.addInitScript(([key,save,loop])=>{
   // Step the 3D renderer between actions, leaving DOM, timers and input live.
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>{if(fn.name===loop){window.frame=fn;return 0}return raf(fn)};
   if(save&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save));
   localStorage.setItem('IdentityLoop_Quality_v1','performance');
 },[IDENTITY_STORAGE_KEY,save,loop]);
 await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/',{timeout:90000});
 if(identity)await p.locator('#shift-continue')[mobile?'tap':'click']();
 else{
   await p.locator('#shift-restart').click();
   assert.equal(await p.locator('#shift-sheet li').count(),5);
   await p.locator('#shift-sheet button').click();
 }
 await p.waitForFunction(()=>window.worldRouter?.activeZoneInstance&&!document.getElementById('asset-loading-mask'),null,{timeout:120000});
 assert.equal(await p.evaluate(()=>typeof window.__storyQA),'undefined');
}
async function aim(pos,target,id){
 const hit=await p.evaluate(([pos,to])=>{
   const w=worldRouter,c=w.controller;
   w.activeZoneInstance.zoneGroup.updateMatrixWorld(true);
   if(c.checkCollision(pos[0],pos[2])||c.supportedHeight(pos[0],pos[2])===null)throw Error('blocked '+pos);
   const dx=to[0]-pos[0],dy=to[1]-pos[1],dz=to[2]-pos[2];
   c.teleport(...pos,Math.atan2(-dx,-dz));
   c.pitch=Math.atan2(dy,Math.hypot(dx,dz));c.updateCameraRotation();
   w.camera.updateMatrixWorld(true);c.updateRaycast();
   return c.currentInteractable?.id;
 },[pos,target]);
 assert.equal(hit,id);
}
const shot=name=>p.screenshot({path:out+'/'+name+'.png',timeout:25000});
const run=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).runSave,IDENTITY_STORAGE_KEY);
const press=()=>p.keyboard.press('e');
const admin=()=>aim([-18.37,1.7,7.68],[-20.55,1.54,7.58],'staff:admin');
// The trainer in 316 with blood on the pane behind her is what makes the guard ring.
const item=()=>aim([13.48,1.7,3.69],[13.48,1,5.15],'CPR_ANNE');
// Nobody rings the player unasked, however long he looks at it.
async function noRing(){
 for(let i=0;i<8;i++){
   await p.waitForTimeout(420);
   assert(await p.evaluate(()=>{window.frame();return !document.getElementById('guard-handset')&&!document.body.innerText.includes('警衛室來電');}),'a guard rings unasked');
 }
}
const card=()=>p.locator('dialog.ward-card[open]');
const ready=()=>p.waitForFunction(()=>worldRouter.controller.enabled&&!document.querySelector('dialog[open],.modal-overlay.active'));
async function enterOffice(interact){
 await aim([-14.65,1.7,7.5],[-16,1.3,7.5],'3F_ADMIN_OFFICE_DOOR');
 await interact();
 await p.waitForFunction(()=>!worldRouter.activeZoneInstance.adminOfficeDoor.closed);
 await p.evaluate(()=>window.frame());
}
const print={id:'rule:glass',category:'route',milestone:'M1',visibleText:'窗上的手印'};
async function quietAtAnnie(){await item();await noRing();}
// Verify real hit testing at each button's centre, including options below
// the first screen of a scrolling conversation.
async function checkActions(selector){
 const buttons=p.locator(selector);
 assert(await buttons.count()>0,selector);
 for(const button of await buttons.all()){
   await button.scrollIntoViewIfNeeded();
   const hit=await button.evaluate(el=>{
     const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
     return b.height>=42&&b.width>=42&&el.contains(document.elementFromPoint(x,y));
   });
   assert(hit,'Covered touch action: '+await button.innerText());
 }
}
async function office(mobile=false){
 await start('LI',mobile,false,[print]);
 const interact=()=>mobile?p.locator('#touch-interact').tap():press();
 const act=sel=>p.locator(sel)[mobile?'tap':'click']();
 const path=mobile?'mobile':'desktop';
 if(mobile){
   await act('#touch-objective');await shot('mobile-task');
   await p.setViewportSize({width:320,height:568});
   await checkActions('#task-guide,#task-fold');
   await shot('small-task');await act('#touch-objective');
 }
 await quietAtAnnie();
 await enterOffice(interact);
 await admin();
 await p.evaluate(()=>window.frame());
 await interact();
 await card().waitFor();
 assert.match(await card().innerText(),/林佩文/);
 const inquiry=card().locator('.ask-witness');
 assert.match(await inquiry.innerText(),/名牌能補發嗎/);
 if(mobile)await act('[data-ask-key=Q]');
 else await p.keyboard.press('q');
 assert.match(await inquiry.innerText(),/簽全名/);
 await shot(path+'-admin');
 if(mobile){
   for(const [width,height] of [[320,568],[568,320]]){
     await p.setViewportSize({width,height});
     await checkActions('dialog.ward-card[open] :is(.ask-witness,nav) button:visible');
     await shot('small-admin-'+width);
   }
   await p.setViewportSize({width:390,height:844});
   await act('[data-ask-key=Q]');
 }
 else await p.keyboard.press('q');
 assert.match(await inquiry.innerText(),/底聯還留著/);
 assert.equal(await card().locator('nav button').count(),4);
 await card().locator('nav button').nth(2)[mobile?'tap':'click']();
 assert.match(await card().innerText(),/文史館/);
 assert((await run()).evidence['asked:admin:follow']);
 await shot(path+'-key');
 await card().locator('nav button').last()[mobile?'tap':'click']();
 await ready();
 if(mobile)await act('#touch-journal');else await p.keyboard.press('Tab');
 await p.locator('#journal-modal.active').waitFor();
 assert.match(await p.locator('#journal-modal').innerText(),/底聯還留著/);
 assert.equal((await run()).currentRouteStep,0);
 await shot(path+'-notes');
 console.log('PASS',path,'no unasked ring, two questions, archive key and journal');
 await p.close();
}
async function ignore(){
 await start('LI',false,false,[print]);
 await quietAtAnnie();
 await press();
 await card().waitFor();
 assert.match(await card().innerText(),/安妮的左手/);
 await p.keyboard.press('1');
 assert.equal((await run()).evidence['rule:annie'].category,'witness');
 console.log('PASS no answer, and the trainer is still there to be looked at');
 await p.close();
}
async function fresh(){
 await start();
 const board=p.locator('#task-panel');
 assert.match(await board.innerText(),/今晚要查清楚\n[^\n]+？\n[^\n]{3,}/);
 assert.doesNotMatch(await board.innerText(),/主線|支線|怪談/);
 await shot('start');
 console.log('PASS fresh intro');
 await p.close();
}
async function terminal(mismatch=false){
 await start('LI',mismatch,true);
 const target=await p.evaluate(()=>{
    const w=worldRouter, c=w.controller;
    w.activeZoneInstance.zoneGroup.updateMatrixWorld(true);
    const station=c.interactables.find(o=>o.userData?.type==='legacy_terminal_316');
    const goal=station.getWorldPosition(c.position.clone());
    for(const d of [.85,1.15,1.5,1.9])for(let i=0;i<24;i++){
      const x=goal.x+d*Math.cos(i*Math.PI/12),z=goal.z+d*Math.sin(i*Math.PI/12);
      if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;
      c.teleport(x,1.7,z,Math.atan2(x-goal.x,z-goal.z));
      c.pitch=Math.atan2(goal.y-1.7,d);c.updateCameraRotation();c.updateRaycast();
      if(c.currentInteractable?.id===station.userData.id)return station.userData.id;
    }
 });
 assert.equal(target,'316_LEGACY_TERMINAL');
 await p.evaluate(()=>window.frame());
 await press();
 await p.locator('#subtitle-box.dialogue-clickable.visible').waitFor();
 // The way in is the script's: the room, then the book that wants a name.
 const way=[];
 while(await p.locator('#subtitle-box.dialogue-clickable.visible').count()&&way.length<14){
   way.push(await p.locator('#subtitle-text').innerText());await press();await p.waitForTimeout(90);
 }
 assert.match(way[0],/值班簿攤在今晚那一頁/);
 // Three notes of the night lie beside the question, put there by themselves; one is about the minute that is asked for.
 await reachBoard(p);
 const beside=await p.locator('.m9-open .so-note').allInnerTexts();
 assert.equal(beside.length,3);assert(beside.some(text=>/鞋尖踩上去|02:16:58/.test(text)),beside.join('\n'));
 if(mismatch){
   await fillSignOut(p,'ZHANG',{mobile:true});
   await shot('mobile-seal');
   const answer=await confirmSignOut(p,{mobile:true});
   assert(answer.some(line=>line.startsWith('張守恆。02:17')));
   assert(!answer.join('').includes('李承禮'),'the answer does not give the right name away');
   const result=await run();
   assert.equal(result.m9CommittedChoice,'ZHANG');
   assert(result.runEnded);
   // He is put on the other side of the door for it. No page says whose name was right.
   const said=new Set();
   const read=await readFilm(p,'#patientization-film',{mobile:true,onShot:async name=>{
     said.add(await p.locator('#patientization-film').innerText());
     if(name==='strap'){await checkActions('#patientization-film [data-film-next]');await shot('conflict');}
   }});
   assertRead(read,16);
   assert(![...said].join('').includes('李承禮'));
   // And then the paper lies there again. Nothing of the night is lost.
   await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).runSave.runEnded===false,IDENTITY_STORAGE_KEY,{timeout:60000});
   await p.locator('#shift-continue').tap();
   await p.waitForFunction(()=>window.worldRouter?.activeZoneInstance&&!document.getElementById('asset-loading-mask'),null,{timeout:120000});
   assert.equal(await p.evaluate(()=>worldRouter.activeZoneId),'first_campus_3f','the player stands on the floor of the terminal');assert.match(await p.locator('#task-panel').textContent(),/316/);
   const again=await run();assert.deepEqual(again.notes,result.notes);assert.equal(again.m9CommittedChoice,null);
   console.log('PASS touch exclusion and wrong-memory explanation at 316, and the way back to the terminal');
   await p.close();
   return;
 }
 await shot('signout');
 await fillSignOut(p,'LI');
 assert.deepEqual(await confirmSignOut(p),[]);
 const result=await run();
 assert(result.runEnded);
 assert.equal(result.m9CommittedChoice,'LI');
 assert(!result.evidence['rule:homecoming']);
 console.log('PASS 316 review and sign-out');
 await p.close();
}
async function nurse(){
 await start('ZHANG',true);
 await aim([-3.3,1.7,-3.58],[-3.35,1.12,-2.35],'IDENTITY_4F_NURSE_STATION');
 await p.evaluate(()=>window.frame());
 await p.locator('#touch-interact').tap();
 const box=p.locator('#subtitle-box.visible.dialogue-clickable');
 await box.waitFor();
 const line=await box.locator('#subtitle-text').innerText();
 // The script's own lines carry no questions beside them.
 assert.equal(await box.locator('.ask-witness').count(),0);
 assert((await box.locator('#subtitle-text').boundingBox()).width>260);
 await p.waitForTimeout(380);
 await shot('nurse-ask');
 await p.setViewportSize({width:844,height:390});
 assert((await box.locator('#subtitle-text').boundingBox()).width>440);
 await shot('nurse-landscape');
 await p.setViewportSize({width:390,height:844});
 await p.locator('#touch-continue').tap();
 assert.notEqual(await box.locator('#subtitle-text').innerText(),line);
 await box.locator('#subtitle-skip').tap();
 await ready();
 assert((await run()).completedStoryModules.includes('ZHANG_OPEN_4F'));
 console.log('PASS nurse lines fit the phone both ways and touch advance completes the handoff');
 await p.close();
}
try{
 for(const mode of process.argv.slice(2).length?process.argv.slice(2):['fresh','desktop','mobile','ignore','terminal','mismatch','nurse']){
    scenario=mode;
    if(mode==='fresh')await fresh();
    else if(mode==='nurse')await nurse();
    else if(mode==='terminal')await terminal();
    else if(mode==='mismatch')await terminal(true);
    else if(mode==='ignore')await ignore();
    else if(mode==='desktop'||mode==='mobile')await office(mode==='mobile');
    else throw Error('Unknown scenario '+mode);
 }
 assert.deepEqual(errors,[]);
}catch(e){
 if(p&&!p.isClosed()){
   console.log(await p.locator('body').innerText().then(t=>t.slice(-520)));
   await shot('failure-'+scenario);
 }
 throw e;
}finally{await browser.close();await server.close()}
