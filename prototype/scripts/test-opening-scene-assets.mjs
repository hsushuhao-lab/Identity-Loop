import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {preview} from 'vite';

const base=process.argv[2];
const server=base?null:await preview({preview:{host:'127.0.0.1',port:4273,strictPort:true}});
const url=base||'http://127.0.0.1:4273/';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  for(const [identity,zone] of [['CHEN','skybridge'],['ZHOU','first_campus_8f']]){
    const page=await browser.newPage();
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
        const a=q.worldRouter.activeZoneInstance.bridgeDoppelganger;
        const hidden=!a.visible;
        await new Promise(done=>q.identityRouteDirector.playForcedBridgeReveal(done));
        return {hidden,visible:a.visible,bones:Object.keys(a.userData.rig.bones).length};
      });
      assert.equal(requests.length,1);
      assert.deepEqual(actor,{hidden:true,visible:true,bones:53});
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
  for(const mode of ['no-gzip-api','lost-packed-trainer']){
    const page=await browser.newPage();
    let raw=0,packed=0;
    page.on('request',r=>{if(r.url().endsWith('/annie-trainer.glb'))raw++;});
    if(mode==='no-gzip-api')await page.addInitScript(()=>{window.DecompressionStream=undefined;});
    await page.route('**/annie-trainer.glb.*.gz.bin',route=>{packed++;return route.abort();});
    await page.goto(url+'?qa=story&identity=LI');
    await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneId==='first_campus_3f'&&!document.querySelector('#asset-loading-mask'));
    await page.waitForFunction(()=>window.worldRouter.activeZoneInstance.levelInstance.anneGroup.userData.assetVersion===1);
    assert.equal(await page.evaluate(()=>Object.keys(window.worldRouter.activeZoneInstance.levelInstance.anneGroup.userData.rig.bones).length),53,mode);
    assert.equal(raw,1,mode);
    assert.equal(packed,mode==='no-gzip-api'?0:1,mode);
    await page.close();
  }
  console.log('PASS both prologues skip Annie, the saved bridge reveal and 8F elevator glimpse use the full model, and 316 keeps all 53 bones when compression is unsupported or the packed model fails');
}finally{await browser.close();await server?.close();}
