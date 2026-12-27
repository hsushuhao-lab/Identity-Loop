import {preview} from 'vite';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [source='dist',out='qa-results/phase5/check']=process.argv.slice(2);
const server=/^https?:/.test(source)?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const url=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({channel:process.env.RELEASE_BROWSER||'chromium'});
const errors=[],shots=[];
await mkdir(out,{recursive:true});
try{
  for(const [id,model,target,eye] of [
    ['LI','room316',[2.4,1.63,2.46],[2.1,1.7,.4]],
    ['ZHANG','station4',[4.568,1.93,-3.63],[1.6,1.7,-3]],
    ['CHEN','bridgeWatch',[38,1.73,-1.946],[36,1.7,0]],
    ['ZHOU','gallery8',[-5.2,1.62,-18.33],[-5.2,1.7,-14.6]]
  ]){
    const touch=id==='ZHANG'||id==='CHEN';
    const page=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1120,height:700},
      hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference'});
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,350))}});
    await page.goto(url+'?qa=story&identity='+id,{waitUntil:'domcontentloaded',timeout:100000});
    await page.waitForFunction(m=>window.__storyQA&&performance.getEntriesByName('remaster:'+m+':ready').length>0,model,{timeout:90000});
    await page.keyboard.press('Shift');
    await page.evaluate(async()=>{
      const q=window.__storyQA;
      q.uiManager.dialogueSequence=null;q.uiManager.closeAllTransientOverlays();q.uiManager.closeStoryChoice(false);
      q.controller.enabled=true;
      await q.soundManager.ensureRunning();
    });
    const shot=async name=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{const s=window.__storyQA.qualitySettings;s.lastRender=0;s.render(performance.now());requestAnimationFrame(done);})));
      await page.screenshot({path:out+'/'+name+'.png',timeout:60000});
      shots.push(name);
    };
    for(const stage of id==='CHEN'?[0,1,2,3]:[0,1,2]){
      const result=await page.evaluate(({id,stage,eye,target})=>{
        const q=window.__storyQA,w=q.worldRouter,c=q.controller;
        const tick=n=>{for(let i=0;i<n;i++)w.update(.1)};
        const count=()=>w.activeZoneInstance.zoneGroup.getObjectsByProperty('name','CondensationPrint').length+
          w.activeZoneInstance.zoneGroup.getObjectsByProperty('name','SecondExposure').length;
        if(id==='CHEN'){
          c.teleport(28+stage*4,1.7,0);q.lookAt(target);tick(2);
        }else{
          c.teleport(...eye);q.lookAt(target);tick(6);
          if(stage){
            q.lookAt(eye.map((a,i)=>2*a-target[i]));tick(6);
          }
        }
        const playing=!!q.soundManager.spatialVoice;
        const focus=q.lookAt(target).current;
        tick(5);
        return {count:count(),focus,playing,context:q.soundManager.ctx?.state,enabled:c.enabled,blocked:c.tapNavigationBlocked?.()};
      },{id,stage,eye,target});
      console.log(id,stage,result);
      // The photograph takes one print; who else appears in it is his business (test-kept.mjs).
      assert.equal(result.count,id==='ZHOU'?Math.min(stage,1):stage);
      if(stage===1)assert(result.playing);
      if(id==='LI')assert.equal(result.focus,'316_OFFICE_DOOR');
      if(id==='ZHOU')assert(result.focus);
      if(stage===2){
        if(id==='CHEN')await page.evaluate(()=>{const q=window.__storyQA;q.controller.teleport(37.6,1.7,-.55);q.lookAt([38.15,1.73,-1.946]);});
        await shot(id);
      }
      await page.waitForFunction(()=>!window.__storyQA.soundManager.spatialVoice);
    }
    if(id==='ZHOU'){
      await page.evaluate(async()=>{
        const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager;
        m.runSave.currentRouteStep=m.route.indexOf('ZHOU_1F_PHOTO');m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);
        m.runSave.currentMilestone='ZHOU_1F_PHOTO';d.busy=false;await d.loadCurrentStep({forceLoad:true});q.controller.enabled=true;
      });
      await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.nightGuard?.children[0]?.visible,null,{timeout:90000});
      const aim=await page.evaluate(()=>{
        const q=window.__storyQA,c=q.controller,g=q.worldRouter.activeZoneInstance.nightGuard.children[0];
        g.updateWorldMatrix(true,true);
        const target=g.localToWorld(c.position.clone().set(0,1.42,0));
        const eye=g.localToWorld(c.position.clone().set(0,1.7,2.7));
        c.teleport(...eye.toArray());
        return q.lookAt(target.toArray()).current;
      });
      console.log('guard',aim);
      await shot('guard');
      await page.keyboard.press('KeyE');
      for(let i=0;i<3;i++){
        await page.locator('#subtitle-next').click({timeout:9000});
      }
      await page.waitForFunction(()=>document.getElementById('subtitle-text').textContent.includes('後面牆上這張'),null,{timeout:8000});
      await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.nightGuard.getObjectByName('ArmR').quaternion.z<-.805,null,{timeout:12000});
      await shot('point');
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
}finally{
  await writeFile(out+'/results.json',JSON.stringify({shots,errors},null,2));
  await browser.close();await server?.close();
}
