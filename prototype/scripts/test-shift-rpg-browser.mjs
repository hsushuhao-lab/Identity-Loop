// Seed checkpoints as in the route suite. Limit software rendering, keep key and UI handlers live.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {readFile,readdir,mkdir} from 'node:fs/promises';

const out='qa-results/shift-rpg';
await mkdir(out,{recursive:true});
const files=await readdir('dist/assets');
const js=await readFile('dist/assets/'+files.find(f=>/^index-.*\.js$/.test(f)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4298,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({hasTouch:true,viewport:{width:1200,height:780}});
const errors=[];
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
const press=key=>page.keyboard.press(key);
const angles=()=>page.evaluate(()=>{const c=window.__storyQA.controller;return [c.yaw,c.pitch]});
const resumed=()=>page.waitForFunction(()=>{
 const c=window.__storyQA.controller;
 return c.enabled&&c.isLocked&&document.pointerLockElement===c.domElement;
},null,{timeout:5000});
async function capture(name){
 await page.evaluate(()=>{
   const q=window.__storyQA;
   q.qualitySettings.composer.render();
 });
 await page.waitForTimeout(550);
 await page.screenshot({path:out+'/'+name+'.png'});
}
const card=page.locator('dialog.ward-card[open]');
const photo=selector=>page.waitForFunction(selector=>{
 const el=document.querySelector(selector);
 return el&&!el.hidden&&el.naturalWidth>0&&el.getBoundingClientRect().width>50;
},selector,{timeout:8000});
const aim=async(position,target,id)=>{
 const hit=await page.evaluate(({position,target})=>{
   const q=window.__storyQA,c=q.controller;
   q.worldRouter.activeZoneInstance.zoneGroup.updateMatrixWorld(true);
   c.teleport(...position);
   if(c.checkCollision(position[0],position[2])||c.supportedHeight(position[0],position[2])===null)throw Error('Blocked '+position);
   return q.lookAt(target).current;
 },{position,target});
 assert.equal(hit,id);
};
const seed=step=>page.evaluate(async step=>{
 const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager,u=q.uiManager;
 d.removeInteractionTarget();u.closeAllTransientOverlays();u.dialogueSequence=null;
 m.runSave.currentRouteStep=m.route.indexOf(step);
 m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);
 m.runSave.currentMilestone=step;m.save();
 d.busy=false;await d.loadCurrentStep({forceLoad:true});
 q.controller.enabled=true;
},step);
try{
 await page.addInitScript(name=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>{if(fn.name===name){window.frame=fn;return 0}return raf(fn)};
 },loop);
 await page.goto('http://127.0.0.1:4298/?qa=story&identity=LI',{timeout:90000});
 await page.waitForFunction(()=>window.frame&&window.__storyQA?.identityRouteDirector&&!window.__storyQA.identityRouteDirector.busy,null,{timeout:90000});
 await page.evaluate(()=>window.__storyQA.touchControls.setActive(false));
 // In-game audio must already be running for the glass tap to exercise Web Audio.
 await page.mouse.click(610,365);
 await page.waitForFunction(()=>document.pointerLockElement===window.__storyQA.controller.domElement,null,{timeout:5000});
 await page.evaluate(async()=>{
   const q=window.__storyQA;
   if(!await q.soundManager.ensureRunning())throw Error('Web Audio unavailable');
   q.identityManager.recordEvidence({id:'rule:glass',category:'route',milestone:'M1',visibleText:'窗上的手印'});
 });
 await aim([13.48,1.7,3.69],[13.48,1,5.15],'CPR_ANNE');
 const facing=await angles();
 await page.keyboard.down('w');await page.keyboard.down('z');
 await press('e');await card.waitFor({timeout:5000});
 await page.keyboard.up('w');await page.keyboard.up('z');
 await page.waitForFunction(()=>!document.pointerLockElement);
 assert(await page.evaluate(()=>{
   const c=window.__storyQA.controller;
   return !c.enabled&&!c.keys.forward&&!c.zooming&&c.velocity.length()===0;
 }));
 assert.match(await card.innerText(),/值班的人也要戴手環/);
 assert.equal(await card.locator('nav button').count(),3);
 await photo('.ward-card .dialogue-face img');
 await capture('annie');
 await card.locator('nav button').last().click();
 await resumed();
 assert.deepEqual(await angles(),facing);
 // No stereo output or a failed cue must not strand the second visit.
 await page.evaluate(()=>{
   const s=window.__storyQA.soundManager;
   s.playGlassTaps();
   s.playGlassTaps(NaN);
   s.playGlassTaps=()=>{delete s.playGlassTaps;throw Error('audio device disconnected');};
 });
 await press('e');await card.waitFor({timeout:5000});await press('1');
 assert.match(await card.innerText(),/左手/);
 await press('e');
 await resumed();
 assert.deepEqual(await angles(),facing);
 assert.deepEqual(await page.evaluate(()=>{
   const q=window.__storyQA;
   return [q.identityManager.runSave.evidence['rule:annie'].category,q.identityRouteDirector.step];
 }),['witness','M1']);
 console.log('PASS 3F Annie with sound, mouse dismissal, retry, keyboard response and restored mouse look');
 await seed('M2');
 const state=await page.evaluate(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
   q.task('KEY_PICKUP');q.task('P1_NORMAL_EVENT_DONE');q.setFlag('BED33_RESOLVED');
   q.controller.teleport(-6.44,1.7,6);
   q.interact({id:'duty_room'});
   q.controller.teleport(-9.5,1.7,6);q.identityRouteDirector.update();
   return [z.dutyDoor.closed,q.gameState.getFlag('PHONE_RING_ACTIVE'),q.soundManager.phoneRingActive,z.dutyPhone.userData.interactable,q.gameState.isTaskComplete('P1_ER_CALL_RECEIVED')];
 });
 assert.deepEqual(state,[false,false,false,false,false]);
 console.log('PASS off-task duty room stays quiet');
 // The painting on the gallery wall is a painting. Only the order of the night has a prompt.
 await aim([6.2,1.7,6],[7.78,1.49,6],null);
 assert.equal(await page.locator('#task-panel .task-item.optional:visible').count(),0);
 await page.waitForFunction(()=>!window.__storyQA.worldRouter.activeZoneInstance.scareCast.preparing,null,{timeout:15000});
 const breach=await page.evaluate(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
   q.sightings.breach();
   q.controller.teleport(0,1.7,6);q.lookAt([5,1.6,6]);
   z.scareCast.schedule.remaining=0; // the quiet start of a shift is over
   q.worldRouter.hauntings(z,q.worldRouter.activeZoneId,q.controller.camera,.1,'20:00');
   return [!!z.zoneGroup.getObjectByName('ShiftHaunt_breach'),!!z.zoneGroup.getObjectByName('NightShift_Double'),q.identityRouteDirector.step,q.identityRouteDirector.beatIndex];
 });
 assert.deepEqual(breach,[true,true,'M2',0]);
 console.log('PASS broken rule and unchanged route');
 await page.evaluate(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
   q.controller.currentInteractable=z.interactables.find(o=>o.userData.id==='IDENTITY_4F_NURSE_STATION').userData;
 });
 const finishLines=async()=>{
   const count=await page.evaluate(()=>{
     const seq=window.__storyQA.uiManager.dialogueSequence;
     return seq.lines.length-seq.index+1;
   });
   for(let i=0;i<count;i++)await press('e');
 };
 await press('e');
 assert.equal(await card.count(),0);
 await finishLines();await resumed();
 await aim([9.28,1.7,-7.7],[7.16,1.42,-7.32],'408C_BED_PLAQUE');
 const bedside=await angles();
 await press('e');
 assert(await page.evaluate(()=>window.__storyQA.uiManager.dialogueSequence.lines.some(line=>line.speaker==='408C 病人'&&/四下.*九下/.test(line.text))));
 await finishLines();await resumed();
 assert.deepEqual(await angles(),bedside);
 assert.equal(await page.evaluate(()=>window.__storyQA.identityRouteDirector.bindingFor().id),'BED33_409_SEALED');
 // Asked again he hands over the extension: one choice, answered with the mouse. After that he
 // knows what was rubbed off the pane on the third floor.
 await press('e');
 await page.locator('#story-choice-modal.active').waitFor({timeout:5000});
 assert.equal(await page.evaluate(()=>document.pointerLockElement),null);
 await page.locator('#btn-story-primary').click();
 await resumed();
 assert.deepEqual(await angles(),bedside);
 await press('e');
 assert(await page.evaluate(()=>window.__storyQA.uiManager.dialogueSequence.lines.some(line=>line.text.includes('拓的手印'))));
 await finishLines();await resumed();
 assert.equal(await page.evaluate(()=>window.__storyQA.identityRouteDirector.bindingFor().id),'BED33_409_SEALED');
 console.log('PASS Annie testimony at 408C and mouse release throughout dialogue, choice and reply');
 // The 21:17 call rings on the green phone at the triage desk, and only on that floor.
 await seed('LI_RETURN_DUTY_2117');
 const deskPhone=()=>page.evaluate(()=>{
   const q=window.__storyQA,o=q.worldRouter.activeZoneInstance.interactables.find(o=>o.userData?.id==='ER_DESK_PHONE');
   return [q.gameState.getFlag('PHONE_RING_ACTIVE'),q.soundManager.phoneRingActive,!!o?.userData.interactable];
 });
 assert.deepEqual(await page.evaluate(()=>{
   const q=window.__storyQA,d=q.identityRouteDirector;
   q.load('first_campus_1f');d.update();
   const away=q.soundManager.phoneRingActive;
   q.load('first_campus_2f');d.update();
   return away;
 }),false);
 assert.deepEqual(await deskPhone(),[true,true,true]);
 console.log('PASS pending desk phone muted on detour, restored on return');
 assert.equal(await page.evaluate(()=>{
   const q=window.__storyQA,c=q.controller,z=q.worldRouter.activeZoneInstance;
   z.zoneGroup.updateMatrixWorld(true);c.enabled=true;
   const o=z.interactables.find(o=>o.userData?.id==='ER_DESK_PHONE'),goal=o.getWorldPosition(c.position.clone());
   for(const r of [.9,1.2,1.5,1.9])for(let i=0;i<24;i++){
     const x=goal.x+r*Math.cos(i*Math.PI/12),z2=goal.z+r*Math.sin(i*Math.PI/12);
     if(c.checkCollision(x,z2)||c.supportedHeight(x,z2)===null)continue;
     c.teleport(x,1.7,z2);if(q.lookAt(goal.toArray()).current==='ER_DESK_PHONE')return 'ER_DESK_PHONE';
   }
   return 'cannot reach the phone';
 }),'ER_DESK_PHONE');
 const desk=await angles();
 await press('e');
 await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence,null,{timeout:8000});
 await photo('#subtitle-portrait');
 await capture('call');
 assert(await page.locator('#subtitle-box.visible').isVisible());
 assert.deepEqual((await deskPhone()).slice(0,2),[false,false]);
 assert.match(await page.locator('#subtitle-speaker').textContent(),/王世榮/);
 console.log('PASS legitimate call answered by E with portrait');
 assert.equal(await page.evaluate(()=>document.pointerLockElement),null);
 for(let i=0;i<24&&await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence);i++){await page.locator('#subtitle-next').click();await page.waitForTimeout(60);}
 await resumed();
 assert.deepEqual(await angles(),desk);
 assert.equal(await page.evaluate(()=>window.__storyQA.identityRouteDirector.step),'LI_2117_PATROL');
 console.log('PASS main dialogue finished by mouse with original camera angle');
 await page.evaluate(()=>{
   const q=window.__storyQA;
   q.load('first_campus_1f');q.controller.enabled=true;q.identityRouteDirector.renderObjective();
 });
 await aim([1.24,1.7,-1.2],[1.24,1.42,.92],'staff:volunteer');
 const counter=await angles();
 await press('e');
 await page.locator('#btn-story-primary').click();
 await resumed();
 assert.deepEqual(await angles(),counter);
 console.log('PASS conversation choice returns mouse control without a turn');
 await press('e');
 assert.equal(await page.locator('#story-choice-modal.active').count(),0);
 assert.match(await page.locator('#subtitle-text').innerText(),/我替你看表/);
 await page.evaluate(()=>window.__storyQA.load('first_campus_1f'));
 await page.setViewportSize({width:390,height:844});
 await page.waitForFunction(()=>document.querySelector('#canvas-container canvas').clientWidth===390);
 await page.evaluate(()=>window.__storyQA.touchControls.setActive(true));
 await page.waitForFunction(()=>!document.pointerLockElement);
 await aim([1.24,1.7,-1.2],[1.24,1.42,.92],'staff:volunteer');
 await page.locator('#touch-interact').tap({timeout:8000});await photo('#choice-portrait');
 await capture('volunteer');
 assert.match(await page.locator('#story-choice-modal').innerText(),/紅書包/);
 await page.locator('#btn-story-secondary').tap();
 assert(await page.evaluate(()=>window.__storyQA.controller.enabled));
 assert.deepEqual(errors,[]);
 console.log('PASS volunteer portrait and touch interaction at 390px');
}finally{
 await browser.close();await server.close();
}
