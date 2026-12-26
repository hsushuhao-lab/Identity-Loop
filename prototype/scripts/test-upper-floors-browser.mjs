// The two floors as a player finds them: up by the lift, three things read on the fifth floor and what they come
// to, the four cards on the seventh with a finger, and down again to the errand of the night. Run after a build:
// node scripts/test-upper-floors-browser.mjs [url] [out]
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium,devices} from 'playwright';
import {preview} from 'vite';
const [base,out='qa-results/upper-floors']=process.argv.slice(2);mkdirSync(out,{recursive:true});
const server=base?null:await preview({preview:{host:'127.0.0.1',port:4281,strictPort:true}}),url=base||'http://127.0.0.1:4281/';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  for(const mobile of [false,true]){
    const context=await browser.newContext(mobile?{...devices['iPhone 13']}:{viewport:{width:1100,height:680}}),page=await context.newPage(),errors=[];
    page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url+'?qa=story&identity=ZHOU');
    await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.querySelector('#asset-loading-mask'));
    const free=()=>page.evaluate(()=>{const q=window.__storyQA;clearTimeout(q.identityRouteDirector.autoTimer);q.uiManager.dialogueSequence=null;q.identityRouteDirector.busy=false;q.controller.enabled=true;});
    const press=sel=>mobile?page.locator(sel).tap():page.locator(sel).click();
    const use=id=>page.evaluate(id=>{const q=window.__storyQA,o=q.worldRouter.activeZoneInstance.interactables.map(o=>o.userData||o).find(o=>o.id===id);if(!o)throw Error('no '+id);void q.controller.onInteract(o);},id);
    const lift=async floor=>{
      await free();const here=await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneId);await use(here+'_elevator');
      await press(`button[data-floor="${floor}"]`);await page.waitForFunction(id=>window.__storyQA.worldRouter.activeZoneId===id&&!document.querySelector('#asset-loading-mask,.elevator-glimpse-canvas'),floor);await free();
    };
    const evidence=()=>page.evaluate(()=>Object.keys(window.__storyQA.identityManager.runSave.evidence).filter(k=>k.startsWith('upper:')));
    const closePaper=async()=>{for(let i=0;i<6&&await page.locator('#archive-modal.active').count();i++){await page.keyboard.press('Escape');await page.waitForTimeout(250);}};
    const listen=async()=>{for(let i=0;i<14&&await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence);i++){await page.keyboard.press('KeyE');await page.waitForTimeout(150);}};
    // There is no sixth floor among the buttons.
    const start=await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneId);
    if(!start.startsWith('first')){await page.evaluate(()=>window.__storyQA.enter('first_campus_1f','first_1f_lift'));}
    await free();await use((await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneId))+'_elevator');await page.locator('button[data-floor="first_campus_7f"]').waitFor();
    assert.equal(await page.locator('button[data-floor*="6f"]').count(),0);await page.screenshot({path:`${out}/lift-${mobile?'phone':'desk'}.png`});await page.keyboard.press('Escape');
    await lift('first_campus_5f');await page.screenshot({path:`${out}/five-${mobile?'phone':'desk'}.png`});
    for(const id of ['BOARD','CHAIR','TAG']){await free();await use('UPPER_'+id);await page.locator('#archive-modal.active').waitFor();await closePaper();}
    await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);await listen();
    assert((await evidence()).includes('upper:together'),'the three do not come to anything: '+await evidence());
    await lift('first_campus_7f');await use('UPPER_RULES');await page.locator('#archive-modal.active').waitFor();await closePaper();
    for(const id of ['ZHANG','LI','ZHOU','CHEN']){await free();await use('UPPER_BED_'+id);}
    await free();await use('UPPER_CARDS');await page.locator('#bed-cards').waitFor();assert.equal(await page.locator('.bc-bed[data-seen="false"]').count(),0);
    const put=async(card,bed)=>{await press(`.bc-card[data-card=${card}]`);await press(`.bc-bed[data-bed=${bed}]`);};
    await put('LI','ZHANG');await press('.bc-done');assert.match(await page.locator('.bc-status').innerText(),/還有床沒有名牌/);
    await put('ZHANG','LI');await put('ZHOU','ZHOU');await put('CHEN','CHEN');await press('.bc-done');assert.match(await page.locator('.bc-status').innerText(),/放對了兩張/);
    await page.screenshot({path:`${out}/cards-${mobile?'phone':'desk'}.png`});
    const box=await page.locator('.bc-done').boundingBox();assert(box.height>=40,'a button for a thumb: '+box.height);
    await put('ZHANG','ZHANG');await put('LI','LI');await press('.bc-done');
    await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence&&!document.querySelector('#bed-cards'));await listen();
    assert((await evidence()).includes('upper:home'));
    // The errand of the night is where it was.
    assert(await page.evaluate(()=>!!window.__storyQA.identityRouteDirector.currentObjective));await lift('first_campus_3f');
    assert.deepEqual(errors,[]);await context.close();console.log('PASS',mobile?'with a finger':'with mouse and keys');
  }
}finally{await browser.close();await server?.close();}
