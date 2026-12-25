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
const holdInteract=async(expectCard=true)=>{
 await page.waitForFunction(()=>{
   const c=window.__storyQA.controller;
   return c.enabled&&!c.mouseLookBlocked();
 },null,{timeout:10000});
 // Slow software rendering can delay the hold timer beyond a fixed key-up.
 await page.keyboard.down('e');
 try{
   if(expectCard)await card.waitFor({timeout:12000});
   else await page.waitForTimeout(760);
 }
 finally{await page.keyboard.up('e');}
};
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
 await aim([6.2,1.7,6],[7.78,1.49,6],'NIGHT_NOTE_first_campus_4f');
 assert.equal(await page.locator('#task-panel .task-item.optional:visible').count(),0);
 await holdInteract();
 await press('2');await press('e');await page.locator('dialog.ward-card').waitFor({state:'detached'});
 await page.waitForFunction(()=>!window.__storyQA.worldRouter.activeZoneInstance.scareCast.preparing,null,{timeout:15000});
 const breach=await page.evaluate(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
   q.controller.teleport(0,1.7,6);q.lookAt([5,1.6,6]);
   z.scareCast.schedule.remaining=0; // the quiet start of a shift is over
   q.worldRouter.hauntings(z,q.worldRouter.activeZoneId,q.controller.camera,.1,'20:00');
   return [!!z.zoneGroup.getObjectByName('ShiftHaunt_breach'),!!z.zoneGroup.getObjectByName('NightShift_Double'),q.identityRouteDirector.step,q.identityRouteDirector.beatIndex];
 });
 assert.deepEqual(breach,[true,true,'M2',0]);
 console.log('PASS gallery violation and unchanged route');
 await page.evaluate(()=>{
   const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
   q.controller.currentInteractable=z.interactables.find(o=>o.userData.id==='night-station:ward').userData;
 });
 await holdInteract();
 // The rules are available on request. The call starts on the choices.
 assert(await card.locator('nav').isVisible());
 await press('e');
 assert(await card.locator('article').isVisible());
 await press('e');
 assert(await card.locator('nav').isVisible());
 await press('1');await press('e');
 await page.locator('dialog.ward-card').waitFor({state:'detached'});
 await aim([9.28,1.7,-7.7],[7.16,1.42,-7.32],'408C_BED_PLAQUE');
 await holdInteract();await photo('.ward-card .dialogue-face img');
 await press('2');await press('1');await press('1');
 assert.match(await card.innerText(),/再試一次/);
 await press('1');await press('Backspace');await press('1');await press('1');
 await capture('cup');
 await press('2');assert.match(await card.innerText(),/杯底刻著/);
 await press('1');await press('e');await page.locator('dialog.ward-card').waitFor({state:'detached'});
 assert.deepEqual(await page.evaluate(()=>{
   const q=window.__storyQA,d=q.identityRouteDirector;
   return [d.step,d.beatIndex,d.dialogueLines(d.beats.find(b=>b.knock409))[0].speaker];
 }),['M2',0,'408C 病人']);
 console.log('PASS cup retry, erase, 112, main dialogue callback');
 // The ward investigation did not advance the main task. Now talk to the
 // nurse and the patient in sequence, including the intervening choice.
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
 await holdInteract(false); // Even holding E on the current nurse must run the mission once.
 assert.equal(await card.count(),0);
 await finishLines();await resumed();
 await aim([9.28,1.7,-7.7],[7.16,1.42,-7.32],'408C_BED_PLAQUE');
 const bedside=await angles();
 await press('e');
 assert(await page.evaluate(()=>window.__storyQA.uiManager.dialogueSequence.lines.some(line=>line.text.includes('拓的手印'))));
 await finishLines();
 await page.locator('#story-choice-modal.active').waitFor({timeout:5000});
 assert.equal(await page.evaluate(()=>document.pointerLockElement),null);
 await page.locator('#btn-story-primary').click();
 assert.equal(await page.evaluate(()=>document.pointerLockElement),null);
 await finishLines();await resumed();
 assert.deepEqual(await angles(),bedside);
 assert.equal(await page.evaluate(()=>window.__storyQA.identityRouteDirector.bindingFor().id),'BED33_409_SEALED');
 console.log('PASS Annie testimony at 408C and mouse release throughout dialogue, choice and reply');
 await seed('LI_DUTY_CALL_2000');
 await page.evaluate(async()=>{
   const q=window.__storyQA,d=q.identityRouteDirector;
   d.beatIndex=1;await d.placeBeat();q.controller.enabled=true;
 });
 assert.deepEqual(await page.evaluate(()=>{
   const q=window.__storyQA,d=q.identityRouteDirector;
   q.load('first_campus_1f');d.update();
   const away=q.soundManager.phoneRingActive;
   q.load('first_campus_4f');d.update();
   return [away,q.soundManager.phoneRingActive,q.worldRouter.activeZoneInstance.dutyPhone.userData.interactable];
 }),[false,true,true]);
 console.log('PASS pending desk phone muted on detour, restored on return');
 await aim([-9.45,1.7,4.72],[-9.45,.91,3.34],'4F_DUTY_PHONE');
 await press('e');await press('e');await photo('#subtitle-portrait');
 await capture('call');
 assert(await page.locator('#subtitle-box.visible').isVisible());
 assert.deepEqual(await page.evaluate(()=>{
   const q=window.__storyQA;
   return [q.gameState.getFlag('PHONE_RING_ACTIVE'),q.soundManager.phoneRingActive,q.worldRouter.activeZoneInstance.dutyPhone.userData.interactable,q.uiManager.subtitleSpeakerEl.textContent];
 }),[false,false,false,'急診護理師']);
 console.log('PASS legitimate call answered by E with portrait');
 const desk=await angles();
 await page.locator('#subtitle-next').click();
 assert.equal(await page.evaluate(()=>document.pointerLockElement),null);
 await page.locator('#subtitle-next').click();
 await resumed();
 assert.deepEqual(await angles(),desk);
 assert.equal(await page.evaluate(()=>window.__storyQA.identityRouteDirector.step),'LI_ER_2005');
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
