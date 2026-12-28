// What stands on the 4F shelf, the wall behind it, the roster in 316, the desk on 1F
// and the phone on 2F: each is reached with a real aim, used with a real key or tap,
// and does something in the shift. Production bundle.
//   node scripts/test-echo-survey-browser.mjs [output folder] [address] [sign|posts|wall]
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {preview} from 'vite';
import {watchPage} from './page-watch.mjs';
const out=process.argv[2]||'qa-results/echo-browser';await mkdir(out,{recursive:true});
const server=process.argv[3]?null:await preview({root:fileURLToPath(new URL('..',import.meta.url)),preview:{host:'127.0.0.1',port:4273,strictPort:true}});
const part=name=>!process.argv[4]||process.argv[4]===name; // one third of it, to run them side by side
const base=process.argv[3]||'http://127.0.0.1:4273/';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={checks:[],errors:[]};let page,context,touch=false,step='';
const ok=async name=>{report.checks.push(name);await writeFile(out+'/result.json',JSON.stringify(report,null,2));console.log('PASS',name);};
async function start(identity,viewport={width:1024,height:640},phone=false){
  await context?.close();touch=phone;
  context=await browser.newContext({viewport,hasTouch:phone,isMobile:phone,deviceScaleFactor:process.env.CI?.5:1});page=await context.newPage();page.setDefaultTimeout(process.env.CI?120000:45000); // drawn by the processor alone, a floor can take a minute there
  step='start '+identity;watchPage(page,{doing:()=>step});
  page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto(base+'?qa=story&identity='+identity,{timeout:120000});
  await page.waitForFunction(()=>{const q=window.__storyQA,d=q?.identityRouteDirector;return q?.worldRouter?.activeZoneInstance&&(!d.busy||q.uiManager.dialogueSequence);},null,{timeout:120000});
}
const chapter=(step,beat=0)=>page.evaluate(async([step,beat])=>{
  const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager,u=q.uiManager,n=m.route.indexOf(step);
  d.removeInteractionTarget();u.closeAllTransientOverlays();u.dialogueSequence=null;
  Object.assign(m.runSave,{currentRouteStep:n,completedStoryModules:m.route.slice(0,n),currentMilestone:step,beatIndex:beat});m.save();
  d.busy=false;await d.loadCurrentStep({forceLoad:true});clearTimeout(d.autoTimer);
},[step,beat]);
const floor=zone=>page.evaluate(async zone=>{const q=window.__storyQA;clearTimeout(q.identityRouteDirector.autoTimer);if(q.worldRouter.activeZoneId!==zone){await q.prefetch({zoneId:zone});q.load(zone);}q.uiManager.closeAllTransientOverlays();q.uiManager.dialogueSequence=null;q.controller.enabled=true;q.identityRouteDirector.busy=false;},zone);
/** Stand somewhere a person can stand and look at the thing itself until it can be used. */
const aim=(id,area=null)=>page.evaluate(([id,area])=>{
  const q=window.__storyQA,c=q.controller,z=q.worldRouter.activeZoneInstance,o=z.interactables.find(o=>o.userData?.id===id);
  if(!o)throw Error('Missing '+id);
  z.zoneGroup.updateMatrixWorld(true);
  const box=c.colliders[0].clone().setFromObject(o),center=box.getCenter(c.position.clone());
  if(id==='ECHO_TECHNICIAN')center.y=1.4;
  for(const r of [1.2,1.5,.9,1.8,2.1])for(let i=0;i<48;i++){
    const a=i*Math.PI/24,x=center.x+r*Math.cos(a),y=center.z+r*Math.sin(a);
    if(area&&(x<area[0]||x>area[1]||y<area[2]||y>area[3]))continue;
    if(c.checkCollision(x,y)||c.supportedHeight(x,y)===null)continue;
    c.teleport(x,1.7,y);if(q.lookAt(center.toArray()).current===id){c.enabled=true;return [x,y];}
  }
  throw Error('Cannot be aimed at from anywhere: '+id);
},[id,area]);
const use=async(id,area)=>{step='use '+id;const at=await aim(id,area);if(touch)await page.locator('#touch-interact').tap();else await page.keyboard.press('KeyE');return at;};
const said=()=>page.evaluate(()=>document.querySelector('#subtitle-text')?.textContent||document.querySelector('#subtitle-box')?.textContent||'');
/** Reads a conversation to its end; returns all of it. The key that opened it may still be on its way. */
async function read(){
  step+=' read';
  await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);
  const all=await page.evaluate(()=>(window.__storyQA.uiManager.dialogueSequence?.lines||[]).map(l=>l.text));
  for(let n=0;n<40&&await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence);n++){
    await page.evaluate(()=>window.__storyQA.uiManager.confirmDialogue());await page.waitForTimeout(90);
  }
  assert.equal(await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence),false,'the conversation ends');
  return all.join('\n');
}
const evidence=id=>page.evaluate(id=>!!window.__storyQA.identityManager.runSave.evidence[id],id);
const shot=name=>page.screenshot({path:`${out}/${name}.png`,timeout:90000});
const free=()=>page.waitForFunction(()=>window.__storyQA.controller.enabled&&!document.querySelector('.modal-overlay.active'));
try{
  // 1. The roster: opened by the story, signed by hand, and it says where the keys are.
  if(part('sign'))for(const [name,view,phone] of [['desktop',{width:1024,height:640},false],['phone',{width:390,height:844},true],['phone-wide',{width:844,height:390},true]]){
    // The real beat, on the third time round: the desk, a few lines, then the book itself.
    await start('LI',view,phone);
    await page.evaluate(()=>{const q=window.__storyQA;q.identityManager.runSave.attempt=q.identityRouteDirector.round;Object.defineProperty(q.identityRouteDirector,'round',{get:()=>3,configurable:true});q.uiManager.closeAllTransientOverlays();q.uiManager.dialogueSequence=null;});
    await chapter('M1');await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneId==='first_campus_3f');
    assert.equal(await page.evaluate(()=>window.__storyQA.identityRouteDirector.bindingFor()?.id),'DUTY_LOG');
    await page.evaluate(()=>{const q=window.__storyQA;q.uiManager.closeAllTransientOverlays();q.uiManager.dialogueSequence=null;q.controller.enabled=true;});
    // In through the door of 316, as every shift begins.
    await use('316_OFFICE_DOOR');await page.waitForFunction(()=>window.__storyQA.gameState.getFlag('OPENED_316'));await page.waitForTimeout(900);
    await page.evaluate(()=>{window.__storyQA.controller.enabled=true;});await use('DUTY_LOG');
    for(let n=0;n<60&&!await page.evaluate(()=>document.querySelector('#dutylog-modal').classList.contains('active'));n++){await page.evaluate(()=>window.__storyQA.uiManager.confirmDialogue());await page.waitForTimeout(120);}
    const book=page.locator('#dutylog-modal.active');await book.waitFor();
    assert.equal(await book.locator('.earlier-shift').count(),2);assert.equal(await page.locator('#btn-close-log').isVisible(),false);
    assert.equal(await page.locator('#log-key-reminder').isVisible(),false);await page.waitForTimeout(400);await shot('sign-'+name+'-open');
    if(!phone){await page.keyboard.press('Escape');assert(await book.isVisible(),'it is not put away unsigned');}
    const button=page.locator('#btn-sign-log');
    const inside=async()=>{const b=await button.boundingBox();assert(b&&b.y>=0&&b.y+b.height<=view.height+1&&b.x>=0&&b.x+b.width<=view.width+1,name+' button out of view '+JSON.stringify(b));};
    await inside();
    if(phone)await button.tap();else await page.keyboard.press('KeyE');
    await page.locator('#dutylog-modal[data-story=signed]').waitFor();assert.equal(await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence),false,'the story waits for the book');
    await page.waitForTimeout(1100);assert(await page.locator('#log-key-reminder').isVisible());assert.match(await page.locator('#log-key-reminder').innerText(),/鑰匙/);
    assert.match(await book.innerText(),/已完成簽到/);await inside();await shot('sign-'+name+'-signed');
    if(phone)await button.tap();else await page.keyboard.press('KeyE');
    await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence||window.__storyQA.identityRouteDirector.beatIndex>0);assert.equal(await page.locator('#dutylog-modal.active').count(),0);
    await ok('the roster is signed, stamped and names the keys: '+name);
  }
  // 2. The desk on 1F always answers.
  if(part('posts')){
  await start('LI');await floor('first_campus_1f');await use('OLD_GUARD_POST');await page.waitForTimeout(400);
  assert.match(await said(),/值勤簿|書面/);await shot('guard-desk');await ok('the guard desk answers when it is not today\'s business');
  // 3. A call to the ER is a phone on the desk, reached from the public side.
  await chapter('LI_RETURN_DUTY_2117');await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneId==='first_campus_2f');
  assert.equal(await page.evaluate(()=>window.__storyQA.identityRouteDirector.bindingFor()?.id),'ER_DESK_PHONE');
  await page.evaluate(()=>{const q=window.__storyQA;q.uiManager.closeAllTransientOverlays();q.uiManager.dialogueSequence=null;q.controller.enabled=true;});
  const stood=await use('ER_DESK_PHONE');report.erPhoneFrom=stood;
  await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);await shot('er-phone');await ok('the ringing ER phone is aimed at and picked up');
  }
  // 4. The shelf: a log to copy, an extension that rings elsewhere, a chair that moves.
  if(part('wall')){
  await start('LI');await chapter('M2');await floor('first_campus_4f');
  await use('HOSPITAL_TERMINAL');await page.locator('.modal-overlay.active').first().waitFor();await shot('call-log');
  assert(await evidence('paper:HOSPITAL_CALL_LOG'));
  await page.evaluate(()=>window.__storyQA.uiManager.closeAllTransientOverlays());await floor('first_campus_4f');
  await use('HOSPITAL_PHONE');await page.locator('#story-choice-modal.active').waitFor();await shot('extension');
  await page.locator('#story-choice-modal button').filter({hasText:'三樓走廊'}).first().click();await free();
  assert.match(await said(),/三樓的電話響了/);
  assert(await page.evaluate(()=>window.__storyQA.stalkerEncounters.cooldown>200));
  await use('HOSPITAL_PHONE');await page.locator('#story-choice-modal button').filter({hasText:'409'}).first().click();assert.match(await read(),/四下|叩、叩/);await free();
  await ok('call log copied, extension draws him off, 409 answers');
  // 5. The wall: recorder, three places, a tape, and somebody to play it to.
  await page.evaluate(()=>{window.__storyQA.hospitalSimulation.data.sideCase.outcome='verify';});await floor('ward_service_annex');await page.waitForTimeout(300);
  await use('ECHO_RELAY');assert.match(await read(),/聽不清楚/);
  await use('ECHO_TECHNICIAN');assert.match(await read(),/借你/);
  await aim('ECHO_AIR');await shot('wall-panel');
  for(const id of ['ECHO_AIR','ECHO_PAPER']){await use(id);await read();assert.equal(await evidence('paper:wall-tape'),false);}
  await use('ECHO_RELAY');assert.match(await read(),/四下，停，九下/);assert(await evidence('paper:wall-tape'));
  await use('ECHO_TECHNICIAN');assert.match(await read(),/放給他聽/);await free();await shot('wall-after');
  await ok('three places in any order end with a tape that is evidence');
  }
  assert.deepEqual(report.errors,[]);report.verdict='PASS';
}catch(error){report.verdict='FAIL';report.failure=error.stack;process.exitCode=1;console.error(error);await page?.screenshot({path:out+'/failure.png'}).catch(()=>{});}
finally{await writeFile(out+'/result.json',JSON.stringify(report,null,2));await browser.close();await server?.close();}
console.log('ECHO_BROWSER',report.verdict,report.checks.length);
