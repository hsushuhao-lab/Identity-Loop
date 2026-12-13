import {preview} from 'vite';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const [source='dist',out='qa-results/phase7/check']=process.argv.slice(2);
const server=/^https?:/.test(source)?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const url=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({channel:process.env.RELEASE_BROWSER||'chromium'});
await mkdir(out,{recursive:true});
try{
  for(const touch of [false,true]){
    const mode=touch?'touch':'desktop';
    const page=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1120,height:700},hasTouch:touch,isMobile:touch});
    page.on('pageerror',e=>{throw e});
    await page.goto(url+'?qa=story&identity=CHEN&v='+process.env.GITHUB_SHA,{waitUntil:'domcontentloaded',timeout:90000});
    await page.waitForFunction(()=>window.__storyQA&&performance.getEntriesByName('remaster:bridgeWatch:ready').length,null,{timeout:90000});
    await page.evaluate(async()=>{
      const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager;
      q.uiManager.dialogueSequence=null;q.uiManager.subtitleEl.classList.remove('visible');q.uiManager.closeAllTransientOverlays();q.uiManager.closeStoryChoice(false);
      m.runSave.currentRouteStep=m.route.indexOf('CHEN_2F_HANDOFF_RECEIPT');
      m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);
      m.runSave.currentMilestone='CHEN_2F_HANDOFF_RECEIPT';d.busy=false;await d.loadCurrentStep({forceLoad:true});q.controller.enabled=true;
    });
    await page.waitForFunction(()=>performance.getEntriesByName('remaster:emergency2:ready').length,null,{timeout:60000});
    const look=(eye,target)=>page.evaluate(({eye,target})=>{
      const q=window.__storyQA,d=q.identityRouteDirector;
      q.controller.teleport(...eye);
      return {focus:q.lookAt(target).current,task:document.querySelector('#task-panel').textContent,goal:d.bindingFor().id,zone:q.worldRouter.activeZoneId};
    },{eye,target});
    const shot=async name=>{await page.waitForTimeout(450);await page.screenshot({path:out+'/'+mode+'-'+name+'.png'})};
    const result=await look([3.59,1.7,1.7],[3.59,1.3,3.33]);
    console.log(mode,result);
    await shot('desk');
    assert.equal(result.focus,'ER_NURSE_COMPUTERS');
    assert.equal(result.focus,result.goal);
    const press=selector=>touch?page.locator(selector).tap({timeout:7000}):page.locator(selector).click({timeout:7000});
    const use=()=>touch?press('#touch-interact'):page.keyboard.press('KeyE');
    const next=()=>press(touch?'#touch-continue':'#subtitle-next');
    const wait=selector=>page.locator(selector).waitFor({state:'visible',timeout:8000});
    const guide=page.locator('#task-guide-text');
    if(touch){
      await press('#touch-torch');
      assert.equal(await page.locator('#rounds-light').isChecked(),true);
      await press('#touch-torch');
      assert.equal(await page.locator('#rounds-light').isChecked(),false);
      await press('#touch-objective');
    }
    assert(!await guide.isVisible());
    if(touch)await press('#task-guide');else await page.keyboard.press('KeyH');
    await wait('#task-guide-text');
    assert.match(await guide.innerText(),/存根.*前方/);
    await shot('hint');
    await press('#task-guide');
    if(touch)await press('#touch-objective');
    await use();
    await wait('#story-choice-modal.active');
    assert(await page.locator('.story-conversation').isVisible());
    if(touch){
      await page.setViewportSize({width:390,height:844});
      await shot('portrait');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth===390&&innerWidth===390));
      await page.setViewportSize({width:844,height:390});
    }
    await shot('question');
    await press(touch?'#btn-story-secondary':'#btn-story-primary');
    await wait('#subtitle-box.visible');
    assert.match(await page.innerText('#subtitle-box'),touch?/攔過/:/墊著/);
    await next();
    await page.waitForFunction(()=>window.__storyQA.identityRouteDirector.beatIndex===1);
    assert(!await guide.isVisible());
    assert.equal(await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneInstance.handoffReceipt.visible),false);
    const doctor=await look([13,1.7,-6.4],[13,1.2,-8.45]);
    console.log(doctor);
    assert.equal(doctor.focus,'ER_DOCTOR_CHARTING');
    await use();await wait('#subtitle-box.visible');await next();
    await wait('#story-choice-modal.active');
    assert.match(await page.innerText('#story-choice-body'),/1998-ER-0217/);
    await press('#btn-story-primary');await wait('#subtitle-box.visible');await next();
    await page.waitForFunction(()=>window.__storyQA.identityRouteDirector.step==='CHEN_4F_DESTINATION_CHECK');
    const branch=await page.evaluate(async()=>{
      const d=window.__storyQA.identityRouteDirector;
      await d.qaArriveAtAwaitingZone();
      return {first:d.bindingFor().id,second:d.bindingFor(d.step,1).id,reply:d.beats[0].lines[0].text};
    });
    console.log(branch);
    assert.equal(branch.first,touch?'IDENTITY_4F_NURSE_STATION':'BED33_409_SEALED');
    assert.equal(branch.second,touch?'BED33_409_SEALED':'IDENTITY_4F_NURSE_STATION');
    assert.match(branch.reply,touch?/錄音/:/複寫紙/);
    await page.goto(url+'?qa=story&v='+process.env.GITHUB_SHA,{waitUntil:'domcontentloaded',timeout:90000});
    await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector?.step==='CHEN_4F_DESTINATION_CHECK',null,{timeout:60000});
    assert.equal(await page.evaluate(()=>window.__storyQA.identityRouteDirector.bindingFor().id),branch.first);
    await page.close();
  }
}finally{await browser.close();await server?.close()}
