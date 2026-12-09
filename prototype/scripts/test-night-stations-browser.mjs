import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [out='qa-results/night-stations',base] = process.argv.slice(2);
await mkdir(out,{recursive:true});
const server=base?null:await preview({preview:{host:'127.0.0.1',port:4252,strictPort:true}});
const url=base||'http://127.0.0.1:4252/';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const cases=[
  ['ward','first_campus_4f',[5.96,1.7,-3.9]],
  ['er','first_campus_2f',[-2.2,1.7,-1.72]],
  ['bridge','skybridge',[22.5,1.7,-.14]]
];
const rows=[], errors=[];
try {
  for(const identity of ['LI','ZHANG','ZHOU','CHEN']){
    const touch=identity==='CHEN';
    const page=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1080,height:640},hasTouch:touch,isMobile:touch});
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',m=>{if(/GL_INVALID|INVALID_OPERATION|INVALID_VALUE/.test(m.text()))errors.push(m.text());});
    await page.goto(url+'?qa=story&identity='+identity,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__storyQA?.controller.enabled&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
    await page.evaluate(()=>{
      const quality=window.__storyQA.qualitySettings;
      window.renderStationFrame=()=>{quality.lastRender=0;return render(performance.now());};
      const render=quality.render.bind(quality);
      quality.render=()=>false;
    });
    // Finish the asynchronous opening dialogue before moving off its actual floor.
    for(let stable=0,t=0;t<75 && stable<4;t++){
      await page.waitForTimeout(330);
      const state=await page.evaluate(()=>{const q=window.__storyQA;return {dialogue:!!q.uiManager.dialogueSequence,ready:q.controller.enabled&&!q.identityRouteDirector.busy};});
      if(state.dialogue){
        if(touch)await page.locator('#touch-continue').tap();else await page.keyboard.press('e');
      }
      stable=state.ready&&!state.dialogue?stable+1:0;
    }
    await page.evaluate(()=>{
      const audio=window.__storyQA.soundManager;window.stationSounds=[];
      for(const name of ['playBed33KnockPattern','playTerminalKey','playCameraShutter','playCartWheelRattle','playIntercomBurst','playPaperSign','playTrolleyWheelPass','playWheelchairRattle']){
        const play=audio[name].bind(audio);
        audio[name]=(...args)=>{window.stationSounds.push(name);return play(...args);};
      }
    });
    const step=await page.evaluate(()=>window.__storyQA.identityManager.currentRouteStep);
    for(const [kind,zone,position] of cases){
      const id='night-station:'+kind;
      const pick=await page.evaluate(async({zone,position})=>{
        const q=window.__storyQA;
        // Use a floor and standing-point fixture. Keep normal collision, raycast,
        // proximity, audio, drawing, subtitle and persistence handlers active.
        await q.prefetch({zoneId:zone});
        q.load(zone);
        window.stationSounds.length=0;
        q.controller.teleport(...position);
        const station=q.worldRouter.activeZoneInstance.nightStation;
        return {blocked:q.controller.checkCollision(position[0],position[2]),aim:q.lookAt(station.root.position.toArray()).current};
      },{zone,position});
      assert.deepEqual(pick,{blocked:false,aim:id},identity+'/'+kind);
      await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.nightStation?.printReady,null,{timeout:30000});
      await page.waitForFunction(id=>window.__storyQA.identityManager.runSave.evidence[id],id,{timeout:18000}).catch(async error=>{
        const state=await page.evaluate(()=>{
          const q=window.__storyQA,s=q.worldRouter.activeZoneInstance.nightStation;
          return {zone:q.worldRouter.activeZoneId,p:q.controller.position.toArray(),enabled:q.controller.enabled,
            busy:q.identityRouteDirector.busy,dialogue:!!q.uiManager.dialogueSequence,seen:s?.seen,overlay:[...document.querySelectorAll('.active,.cutscene-overlay.visible')].map(e=>e.id).filter(Boolean)};
        });
        throw new Error(identity+'/'+kind+' proximity '+JSON.stringify({state,errors}),{cause:error});
      });
      if(touch)await page.locator('#touch-interact').tap();else await page.keyboard.press('e');
      const row=await page.evaluate(({id,kind})=>{
        const q=window.__storyQA,s=q.worldRouter.activeZoneInstance.nightStation;
        const visible=q.uiManager.subtitleTextEl.textContent;
        const entry=q.identityManager.runSave.evidence[id];
        // A pixel digest verifies the visible artwork, independently of its caption in the HUD.
        const pixels=s.face.material.map.image.getContext('2d').getImageData(0,90,768,147).data;
        let hash=2166136261;
        for(let i=0;i<pixels.length;i+=4)hash=Math.imul(hash^pixels[i],16777619);
        return {kind,visible,entry,hash,sound:window.stationSounds[0],step:q.identityManager.currentRouteStep,seen:s.seen};
      },{id,kind});
      assert.ok(row.seen&&row.visible.length>15&&row.entry.visibleText.endsWith(row.visible),identity+'/'+kind+' subtitle');
      assert.equal(row.step,step);
      if(identity==='LI'||touch){
        assert.ok(await page.evaluate(()=>window.renderStationFrame()));
        await page.screenshot({path:out+'/'+identity+'-'+kind+'.png'});
      }
      rows.push({identity,...row});
      console.log('PASS',identity,kind);
    }
    if(identity==='LI'){
      await page.waitForFunction(()=>window.__materialAudit().materials.some(m=>m.materialName==='hospital/floorTile'&&m.mapImageWidth===2048),null,{timeout:60000});
      await page.reload({waitUntil:'domcontentloaded'}); // Forced identity intentionally creates a new run.
      await page.waitForFunction(()=>window.__storyQA?.controller.enabled);
      assert.equal(await page.evaluate(()=>Object.keys(window.__storyQA.identityManager.runSave.evidence).some(k=>k.startsWith('night-station:'))),false);
    }else{
      await page.goto(url+'?qa=story',{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.__storyQA?.controller.enabled);
      assert.equal(await page.evaluate(()=>Object.keys(window.__storyQA.identityManager.runSave.evidence).filter(k=>k.startsWith('night-station:')).length),3);
    }
    await page.close();
  }
  for(const [kind] of cases){
    assert.equal(new Set(rows.filter(r=>r.kind===kind).map(r=>r.visible)).size,4);
    assert.equal(new Set(rows.filter(r=>r.kind===kind).map(r=>r.hash)).size,4);
    const sounds=rows.filter(r=>r.kind===kind).map(r=>r.sound);
    assert.ok(sounds.every(Boolean));assert.equal(new Set(sounds).size,4);
  }
  assert.deepEqual(errors,[]);
  await writeFile(out+'/report.json',JSON.stringify(rows,null,2));
} finally {
  await browser.close();await server?.close();
}
