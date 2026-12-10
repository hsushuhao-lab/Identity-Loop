import assert from 'node:assert/strict';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';

const out=process.argv[2]||'qa-results/flask-stamp';
const dir=process.argv[3]||'dist';
await mkdir(out,{recursive:true});
const assets=await readdir(dir+'/assets');
const source=await readFile(dir+'/assets/'+assets.find(name=>/^index-.*\.js$/.test(name)),'utf8');
const loop=source.match(/function ([$\w]+)\(\)\{requestAnimationFrame\(\1\)/)?.[1];assert(loop);
const server=await preview({build:{outDir:dir},preview:{host:'127.0.0.1',port:4267,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={method:'Fresh production pages, fixtures at supported standing positions, actual E-key and touch interaction. No puzzle-state injection.',runs:[],errors:[]};
try{
  for(const [label,width,height] of [['desktop',1280,800],['touch',390,844],['landscape',844,390]]){
    const touch=label!=='desktop',legacy=label==='landscape';
    const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch});
    const requests=[];
    page.on('request',r=>{if(r.url().includes('FlaskStampInspection'))requests.push(r.url().split('/').at(-1));});
    page.on('pageerror',error=>report.errors.push(error.message));
    await page.addInitScript(({loop,legacy})=>{
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name===loop?0:raf(fn);
      if(legacy&&!localStorage.getItem('IdentyLoop_RuntimeData')){
        const ids=['FLASK_302','FLASK_STATION','FLASK_316','FLASK_401','FLASK_DUTY','FLASK_RETURN'];
        localStorage.setItem('IdentyLoop_RuntimeData',JSON.stringify({version:2,journalNotes:ids.map(id=>({id,text:'舊夜班紀錄'}))}));
      }
    },{loop,legacy});
    const act=selector=>touch?page.locator(selector).tap():page.locator(selector).click();
    const init=async()=>{
      await page.goto('http://127.0.0.1:4267/?qa=story&identity=LI',{waitUntil:'domcontentloaded',timeout:90000});
      await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
      await page.evaluate(()=>{const q=window.__storyQA;q.uiManager.closeAllTransientOverlays();q.uiManager.dialogueSequence=null;q.identityRouteDirector.busy=false;q.controller.enabled=true;});
    };
    const read=async id=>{
      const target=await page.evaluate(async id=>{
        const q=window.__storyQA,c=q.controller,station=id==='FLASK_STATION',zone=station?'first_campus_4f':'first_campus_3f';
        if(q.worldRouter.activeZoneId!==zone){await q.prefetch({zoneId:zone});q.load(zone);}
        c.teleport(station?-2.24:-9.75,1.7,station?-1.4:-5.25);
        const prop=q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName(id),p=prop.position.toArray();
        p[1]+=.02;
        const picked=q.lookAt(p).current;q.touchControls.refresh();
        return {picked,supported:c.supportedHeight(c.position.x,c.position.z)!==null,blocked:c.checkCollision(c.position.x,c.position.z)};
      },id);
      assert.deepEqual(target,{picked:id,supported:true,blocked:false});
      if(touch)await act('#touch-interact');else await page.keyboard.press('e');
      await page.locator('#archive-modal.active').waitFor();
    };
    const last=async()=>{while(await page.locator('#btn-archive-next').isEnabled())await act('#btn-archive-next');};
    const matches=()=>page.evaluate(()=>window.__storyQA.persistentMemory.data.journalNotes.filter(n=>n.id==='FLASK_PAIR_MATCH').length);
    await init();
    const step=await page.evaluate(()=>window.__storyQA.identityManager.currentRouteStep);
    assert.deepEqual(requests,[]);
    if(!legacy){
      await read('FLASK_302');await last();
      assert.equal(await page.locator('#btn-archive-compare').isVisible(),false);
      await act('#btn-close-archive');
    }
    await read('FLASK_STATION');
    assert.equal(await page.locator('#btn-archive-compare').isVisible(),false);
    await last();assert.deepEqual(requests,[]);
    const leaf=await page.locator('#archive-page-indicator').innerText();
    await act('#btn-archive-compare');
    const pane=page.locator('dialog.flask-inspection[open]'),slider=pane.locator('[role=slider]');
    await pane.waitFor();
    const bounds=await pane.boundingBox();
    assert(Math.abs(bounds.x+(bounds.width-width)/2)<2&&Math.abs(bounds.y+(bounds.height-height)/2)<2,'centered in viewport');
    assert((await pane.locator('[data-return]').boundingBox()).height>=44);
    assert.equal(await pane.locator('[data-column=office]').isDisabled(),true);
    assert.equal(await matches(),0);
    await page.screenshot({path:out+'/'+label+'-before.png'});
    if(label==='desktop'){
      const b=await slider.boundingBox();
      await page.mouse.move(b.x+b.width*.6,b.y+b.height*.65);await page.mouse.down();
      await page.mouse.move(b.x+b.width*.49,b.y+b.height*.65,{steps:8});await page.mouse.up();
    }else{
      await act('dialog [data-nudge="-1"]');await act('dialog [data-nudge="-1"]');
    }
    assert.equal(await slider.getAttribute('aria-valuenow'),'0');
    assert.equal(await matches(),0);
    await act('dialog [data-column=family]');
    assert.match(await pane.locator('[role=status]').innerText(),/沒有簽名/);assert.equal(await matches(),0);
    if(label==='desktop'){
      await page.keyboard.press('ArrowRight');
      assert.equal(await pane.locator('[data-column=office]').isDisabled(),true);
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Escape');
    }else await act('dialog [data-return]');
    assert.equal(await pane.count(),0);assert.equal(await page.locator('#archive-page-indicator').innerText(),leaf);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'btn-archive-compare');
    assert.equal(await page.evaluate(()=>window.__storyQA.controller.enabled),false);
    await act('#btn-archive-compare');await pane.waitFor();
    assert.equal(await slider.getAttribute('aria-valuenow'),'0');
    await page.screenshot({path:out+'/'+label+'-aligned.png'});
    if(touch)await act('dialog [data-column=office]');
    else{
      await page.keyboard.press('Shift+Tab');await page.keyboard.press('Shift+Tab');
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.column),'office');
      await page.keyboard.press('Enter');
    }
    assert.equal(await matches(),1);assert.match(await pane.locator('[role=status]').innerText(),/經手欄/);
    await act('dialog [data-return]');await act('#btn-close-archive');
    assert.equal(await page.evaluate(()=>window.__storyQA.controller.enabled),true);
    await init();await read('FLASK_302');await last();assert.equal(await page.locator('#btn-archive-compare').innerText(),'重看對章');
    await act('#btn-archive-compare');await pane.waitFor();
    assert.equal(await matches(),1);assert.equal(await pane.locator('[data-column=office]').isDisabled(),true);
    await act('dialog [data-return]');await act('#btn-close-archive');
    assert.equal(await page.evaluate(()=>window.__storyQA.identityManager.currentRouteStep),step);
    report.runs.push({label,width,height,legacy,requests});
    await page.close();
  }
  assert.deepEqual(report.errors,[]);
  report.pass=true;
}finally{
  await writeFile(out+'/results.json',JSON.stringify(report,null,2));
  await browser.close();await new Promise(done=>server.httpServer.close(done));
}
