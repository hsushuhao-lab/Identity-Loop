import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';

const base=process.argv[2];
const server=base?null:await preview({preview:{host:'127.0.0.1',port:4273,strictPort:true}});
const url=base||'http://127.0.0.1:4273/';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  for(const [identity,zone] of [['CHEN','skybridge'],['ZHOU','first_campus_8f']]){
    const page=await browser.newPage();
    if(process.env.CI)page.setDefaultTimeout(180000);
    const requests=[],errors=[];
    const isTrainer=r=>new URL(r.url()).pathname.includes('/annie-trainer.glb');
    page.on('request',r=>{if(isTrainer(r))requests.push(r.url());});
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url+'?qa=story&identity='+identity);
    await page.waitForFunction(id=>window.__storyQA?.worldRouter.activeZoneId===id&&!document.querySelector('#asset-loading-mask'),zone);
    assert.equal(requests.length,0,identity+' prologue must not wait for the later mannequin');
    const pending=await page.evaluate(()=>{
      const names=[];
      window.worldRouter.activeZoneInstance.zoneGroup.traverseVisible(o=>{
        if(o.userData.pendingAsset&&!/^(fern|shrub|campusTree)/.test(o.userData.pendingAsset))names.push(o.userData.pendingAsset);
      });
      return names;
    });
    assert.deepEqual(pending,[],'all visible indoor furniture ready at entry');
    if(identity==='CHEN'){
      // Resume a saved return trip using the same manager and startup path as a player.
      assert(await page.evaluate(()=>{
        const m=window.__storyQA.identityManager;
        return m.advanceMilestone('M4') && m.advanceMilestone('M5');
      }));
      await page.goto(url+'?qa=story');
      await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector.step==='M5'&&!document.querySelector('#asset-loading-mask'));
      const actor=await page.evaluate(async()=>{
        const q=window.__storyQA;
        // M5 opens in the guard room before the return trip to the bridge.
        await q.prefetch({zoneId:'skybridge'});
        q.enter('skybridge','bridge_from_second');
        const z=q.worldRouter.activeZoneInstance;
        const present=()=>!!z.zoneGroup.getObjectByName('Annie_BRIDGE_MANIFEST');
        const before=present();
        // Half way over, he stands ahead of the player, runs at them, and ends beyond them.
        q.controller.teleport(45,1.7,0);
        await new Promise(done=>setTimeout(done,600));
        const ahead=await q.identityRouteDirector.cue('bridge',{round:1});
        if(!ahead?.shown)throw Error('nobody stands on the bridge');
        if(!(await q.identityRouteDirector.cue('rush',{round:1}))?.shown)throw Error('nobody runs at the player');
        return {before,after:present()};
      });
      assert.equal(requests.length,0,'the return crossing must not load a trainer');
      assert.deepEqual(actor,{before:false,after:false});
    }else{
      await page.goto(url+'?qa=story&mode=linear&zone=first_campus_4f');
      await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneId==='first_campus_4f'&&!document.querySelector('#asset-loading-mask'));
      await page.evaluate(()=>{
        const q=window.__storyQA;
        q.setFlag('STAFF_ACCESS_CARD',true);
        q.setFlag('SECOND_CAMPUS_ACCESS',true);
        for(const task of ['KEY_PICKUP','DUTY_LOG','E_HANDOFF'])q.task(task);
        q.interact({type:'elevator'});
      });
      const arriving=page.waitForResponse(r=>isTrainer(r)&&r.ok());
      await page.locator('button[data-floor="first_campus_8f"]').click();
      await arriving;
      await page.locator('.elevator-glimpse-canvas').waitFor({state:'attached'});
      await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneId==='first_campus_8f'&&window.__storyQA.gameState.getFlag('CG_ELEVATOR_TO_8F_PREVIEW_PLAYED'));
      assert.equal(requests.length,1);
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
  const original=await readFile(new URL('../public/assets/characters/annie/annie-trainer.glb',import.meta.url));
  for(const mode of ['no-gzip-api','lost-packed-trainer']){
    const page=await browser.newPage();
    if(process.env.CI)page.setDefaultTimeout(180000);
    // Resource timing can fill up with room textures before the deferred
    // request. Keep its first-byte and decoded-byte checks on both paths.
    await page.addInitScript(()=>performance.setResourceTimingBufferSize(1500));
    const raw=[],packed=[];
    page.on('request',r=>{
      if(r.url().endsWith('/annie-trainer.glb'))raw.push(r);
      if(r.url().includes('/annie-trainer.glb.'))packed.push(r);
    });
    if(mode==='no-gzip-api')await page.addInitScript(()=>{window.DecompressionStream=undefined;});
    else {
      await page.route('**/annie-trainer.glb.*.gz.bin',route=>route.abort('failed'));
    }
    await page.goto(url+'?qa=story&identity=LI');
    await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneId==='first_campus_3f'&&!document.querySelector('#asset-loading-mask'));
    // Download and model adoption are separate asynchronous steps. Polling the
    // next painted frame conflates both with software rendering of the room.
    const timing=await (await page.waitForFunction(()=>{
      const raw=performance.getEntriesByType('resource').find(r=>r.name.endsWith('/annie-trainer.glb'));
      if(!raw?.responseEnd)return false;
      return {frame:performance.getEntriesByName('opening:render-submitted')[0].startTime,
        request:raw.startTime,firstByte:raw.responseStart,end:raw.responseEnd,bytes:raw.decodedBodySize};
    },null,{polling:100})).jsonValue();
    console.log(mode,'raw HTTP',timing);
    assert.ok(timing.request>=timing.frame,mode+' raw trainer must follow the opening frame');
    assert.equal(timing.bytes,original.length,mode);
    const applied=await (await page.waitForFunction(()=>{
      const zone=window.worldRouter.activeZoneInstance;
      const actors=[zone.levelInstance.anneGroup,zone.patrolAnnie];
      if(!actors.every(a=>a.userData.assetVersion===1))return false;
      return {at:performance.now(),bones:actors.map(a=>Object.keys(a.userData.rig.bones).length)};
    },null,{polling:100})).jsonValue();
    console.log(mode,{downloadMs:timing.end-timing.request,observedApplyMs:applied.at-timing.end,bones:applied.bones});
    assert.deepEqual(applied.bones,[53,53],mode);
    assert.equal(raw.length,1,mode);
    assert.equal(packed.length,mode==='no-gzip-api'?0:1,mode);
    const response=await raw[0].response();
    assert.equal(response.status(),200,mode);
    assert.ok((await response.body()).equals(original),mode+' must use the original GLB bytes');
    await page.close();
  }
  console.log('PASS both prologues skip Annie, the saved bridge reveal and 8F elevator glimpse use the full model, and 316 keeps all 53 bones when compression is unsupported or the packed model fails');
}finally{await browser.close();await server?.close();}
