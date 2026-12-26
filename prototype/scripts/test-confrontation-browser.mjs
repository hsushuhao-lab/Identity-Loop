// Putting a paper in front of somebody, in the production bundle: keyboard on a desk,
// fingers on a phone held both ways.
//   node scripts/test-confrontation-browser.mjs [output folder]
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {preview} from 'vite';
const out=process.argv[2]||'qa-results/confrontation';await mkdir(out,{recursive:true});
const server=await preview({root:fileURLToPath(new URL('..',import.meta.url)),preview:{host:'127.0.0.1',port:4274,strictPort:true}});
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={checks:[],errors:[]};let page,context;
const NOTES=['ZHANG_M2_ISSUE_SLIP','ZHANG_OPEN_LIN','ZHANG_M2_408C','ZHANG_M1_ROSTER','ZHANG_M1_PHONE','ZHANG_M4_DELIVERY_SLIP','ZHANG_M4_504B_CHECK','ZHANG_SECURITY_ZHAO','ZHANG_2F_DOOR_LOG'];
const ok=async name=>{report.checks.push(name);await writeFile(out+'/result.json',JSON.stringify(report,null,2));console.log('PASS',name);};
async function start(viewport,touch=false){
  await context?.close();
  context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch});page=await context.newPage();page.setDefaultTimeout(45000);
  page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto('http://127.0.0.1:4274/?qa=story&identity=ZHANG',{timeout:120000});
  await page.waitForFunction(()=>{const q=window.__storyQA,d=q?.identityRouteDirector;return q?.worldRouter?.activeZoneInstance&&(!d.busy||q.uiManager.dialogueSequence);},null,{timeout:120000});
}
const chapter=step=>page.evaluate(async([step,notes])=>{
  const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager,u=q.uiManager,n=m.route.indexOf(step);
  d.removeInteractionTarget();u.closeAllTransientOverlays();u.dialogueSequence=null;
  Object.assign(m.runSave,{currentRouteStep:n,completedStoryModules:m.route.slice(0,n),currentMilestone:step,notes:notes.map(id=>({id}))});m.save();
  d.busy=false;await d.loadCurrentStep({forceLoad:true});clearTimeout(d.autoTimer);
},[step,NOTES]);
async function talk(zone,id){
  await page.evaluate(async zone=>{const q=window.__storyQA;clearTimeout(q.identityRouteDirector.autoTimer);if(q.worldRouter.activeZoneId!==zone){await q.prefetch({zoneId:zone});q.load(zone);}q.uiManager.closeAllTransientOverlays();q.uiManager.dialogueSequence=null;},zone);
  // People take their places a moment after the floor is there.
  await page.waitForFunction(id=>window.__storyQA.worldRouter.activeZoneInstance.interactables.some(o=>o.userData?.id===id),id);
  await page.evaluate(id=>{const q=window.__storyQA;q.controller.enabled=true;q.identityRouteDirector.busy=false;void q.interact(q.worldRouter.activeZoneInstance.interactables.find(o=>o.userData?.id===id).userData);},id);
}
const strip=()=>page.locator('.confront-strip:visible'),table=()=>page.locator('dialog.confront'),stage=()=>table().getAttribute('data-stage');
const card=text=>page.locator('.confront-table button').filter({hasText:text}).first();
const selected=()=>page.locator('.confront-table button[aria-selected=true] span').innerText();
try{
  await start({width:1280,height:720});await chapter('ZHANG_4F_WITNESS_RETURN');
  // 1. Two papers that do not fit: the person closes up, the route does not move.
  await talk('first_campus_8f','staff:history');await strip().waitFor();
  assert.match(await strip().innerText(),/班表寫誰就是誰/);
  const before=await page.evaluate(()=>{const m=window.__storyQA.identityManager;return [m.currentRouteStep,window.__storyQA.identityRouteDirector.beatIndex,m.runSave.notes.length];});
  await page.keyboard.press('c');await table().waitFor();assert.equal(await stage(),'pick');
  // A pocketful of things by now, four of them on the table, and the right one is among them.
  assert.equal(await page.locator('.confront-table button').count(),4);assert.equal(await page.locator('.confront-table button').filter({hasText:'班表第十四頁'}).count(),1);
  const options=await page.locator('dialog.ward-card nav button').count();
  await page.keyboard.press('e');assert.equal(await stage(),'wrong');await page.screenshot({path:out+'/wrong.png',timeout:120000});
  await page.keyboard.press('e');assert.equal(await stage(),'pick');assert.equal(await page.locator('.confront-table button:disabled').count(),1);
  assert.equal(await page.locator('.confront-mood i.on').count(),1);
  while(/班表第十四頁/.test(await selected()))await page.keyboard.press('ArrowRight');
  await page.keyboard.press('e');await page.keyboard.press('e');assert.match(await page.locator('.confront-line').innerText(),/我要鎖櫃子了/);
  await page.keyboard.press('e');await table().waitFor({state:'detached'});
  assert.equal(await strip().count(),0,'she will not talk about it any more');assert.equal(await page.locator('.ask-witness:visible').count(),0);
  assert.equal(await page.locator('dialog.ward-card nav button').count(),options,'no key reached the conversation behind');
  assert.deepEqual(await page.evaluate(()=>{const m=window.__storyQA.identityManager;return [m.currentRouteStep,window.__storyQA.identityRouteDirector.beatIndex,m.runSave.notes.length];}),before);
  await page.keyboard.press('Escape');await page.locator('dialog.ward-card').waitFor({state:'detached'});
  await ok('two wrong papers close the subject and change nothing else');

  // 2. The next chapter she listens again. The right one is found with the arrows.
  await chapter('ZHANG_3F_OBSERVATION_RECORD');await talk('first_campus_8f','staff:history');await strip().waitFor();
  await page.keyboard.press('c');await table().waitFor();
  for(let n=0;n<30&&!/班表第十四頁/.test(await selected());n++)await page.keyboard.press('ArrowRight');
  assert.match(await selected(),/班表第十四頁/);await page.screenshot({path:out+'/chosen.png',timeout:120000});
  await page.keyboard.press('e');assert.equal(await stage(),'right');await page.waitForTimeout(900);await page.screenshot({path:out+'/right.png',timeout:120000});
  for(let n=0;n<3;n++)await page.keyboard.press('e');
  assert.equal(await stage(),'note');assert.match(await page.locator('.confront-line').innerText(),/^謝玉琴改口：/);await page.screenshot({path:out+'/note.png',timeout:120000});
  await page.keyboard.press('e');await table().waitFor({state:'detached'});assert.equal(await strip().count(),0);
  await page.keyboard.press('Escape');await page.locator('dialog.ward-card').waitFor({state:'detached'});
  await page.waitForFunction(()=>window.__storyQA.controller.enabled);
  assert(await page.evaluate(()=>Object.values(localStorage).some(v=>v.includes('truth:history'))),'it is in the save');
  await page.evaluate(()=>window.__storyQA.uiManager.openFieldNotes());
  const line=page.locator('.question-log em');await line.first().waitFor();assert.match(await line.first().innerText(),/謝玉琴改口/);
  await line.first().scrollIntoViewIfNeeded();await page.screenshot({path:out+'/notebook.png',timeout:120000});
  await ok('the right paper strikes the sentence out and stays in the notebook under its question');

  // 3. A phone, sideways and upright: everything is on the screen and works with a finger.
  for(const [name,viewport,zone,id,want] of [['landscape',{width:844,height:390},'second_campus_5f','staff:ward5','趙志成'],['portrait',{width:390,height:844},'first_campus_4f','staff:lin','409 門禁']]){
    await start(viewport,true);await chapter('ZHANG_4F_WITNESS_RETURN');await talk(zone,id);
    const open=strip().locator('button');await open.waitFor();await open.scrollIntoViewIfNeeded();
    await page.screenshot({path:`${out}/${name}-talk.png`,timeout:120000});await open.tap();await table().waitFor();
    const target=card(want);await target.scrollIntoViewIfNeeded();await target.tap();await page.screenshot({path:`${out}/${name}-table.png`,timeout:120000});
    const boxes=await page.evaluate(()=>['.confront-act','.confront-leave','.confront-page','.confront blockquote'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,r.left,r.top,r.right,r.bottom];}));
    for(const [s,l,t,r,b] of boxes)assert(l>=0&&t>=0&&r<=viewport.width+1&&b<=viewport.height+1,`${name}: ${s} leaves the screen ${[l,t,r,b]}`);
    const [act,leave,text]=boxes;assert(text[4]<=act[2]+1&&text[4]<=leave[2]+1,name+': a button covers the paper');
    assert(act[4]-act[2]>=43,name+': too small for a thumb');
    await page.locator('.confront-act').tap();assert.equal(await stage(),'right');
    for(let n=0;n<4;n++)await page.locator('.confront-act').tap();
    await table().waitFor({state:'detached'});
    await ok('phone '+name+': '+id);
  }
  assert.deepEqual(report.errors,[]);
}catch(error){await page?.screenshot({path:out+'/failure.png'}).catch(()=>{});throw error;}
finally{await browser.close();await server.close();}
