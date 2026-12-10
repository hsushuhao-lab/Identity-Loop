import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {preview} from 'vite';
import {chromium} from 'playwright';

const [build='dist',out='qa-results/night-guard-views',mode]=process.argv.slice(2);
await mkdir(out,{recursive:true});
const server=await preview({configFile:false,base:'./',build:{outDir:build},preview:{host:'127.0.0.1',port:4279,strictPort:true}});
let browser;
const results=[];
try{
  browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  for(const mobile of [false,true]){
    const label=mobile?'mobile':'desktop',viewport=mobile?{width:390,height:844}:{width:1120,height:720};
    const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
    const requests=[],errors=[];
    page.on('request',r=>{if(r.url().includes('/characters/security/'))requests.push(r.url().split('/').at(-1));});
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:4279/?qa=story&identity=ZHOU',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.getElementById('asset-loading-mask'),null,{timeout:90000});
    assert.deepEqual(requests,[],'guard images must stay out of opening');
    await page.evaluate(async()=>{
      const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager;
      q.uiManager.dialogueSequence=null;q.uiManager.closeAllTransientOverlays();q.uiManager.closeStoryChoice(false);
      m.runSave.currentRouteStep=m.route.indexOf('ZHOU_1F_PHOTO');m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);
      m.runSave.currentMilestone='ZHOU_1F_PHOTO';d.busy=false;await d.loadCurrentStep({forceLoad:true});q.controller.enabled=true;
    });
    await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.nightGuard?.children[0]?.visible);
    const poses=[['approach',0,2.85,1.40],['profile',Math.PI/2,1.08,1.43],['rear',Math.PI,1.20,1.40],['talk',0,1.75,1.52]];
    for(const [name,angle,radius,targetY] of poses){
      const result=await page.evaluate(({angle,radius,targetY})=>{
        const q=window.__storyQA,c=q.controller,z=q.worldRouter.activeZoneInstance,actor=z.nightGuard.children[0];
        actor.updateWorldMatrix(true,true);
        const target=actor.localToWorld(c.position.clone().set(0,targetY,0));
        let eye;
        for(const r of [radius,radius+.2,radius+.5,radius+.85])for(const turn of [0,.1,-.1,.20,-.20]){
          const p=actor.localToWorld(c.position.clone().set(Math.sin(angle+turn)*r,1.7,Math.cos(angle+turn)*r));
          if(!eye&&!c.checkCollision(p.x,p.z)&&c.supportedHeight(p.x,p.z)!==null)eye=p;
        }
        if(!eye)throw Error('no standing viewpoint');
        c.teleport(eye.x,1.7,eye.z);q.lookAt(target.toArray());
        return {standing:c.position.toArray(),aim:c.currentInteractable?.id??null,actorYaw:z.nightGuard.rotation.y};
      },{angle,radius,targetY});
      await page.waitForTimeout(500);
      const frame=await page.evaluate(()=>{
        const q=window.__storyQA,s=q.qualitySettings;
        s.lastRender=0;s.render(performance.now());
        const actor=q.worldRouter.activeZoneInstance.nightGuard.children[0];
        return {pixels:s.renderer.domElement.toDataURL('image/png').split(',')[1],pose:[...actor.morphTargetInfluences]};
      });
      await writeFile(out+'/'+label+'-'+name+'.png',Buffer.from(frame.pixels,'base64'));
      results.push({device:label,view:name,...result,pose:frame.pose});
    }
    const interact=async()=>{if(mobile)await page.locator('#touch-interact').tap();else await page.keyboard.press('KeyE');};
    assert.equal(results.at(-1).aim,'OLD_GUARD_POST','desk view can initiate dialogue');
    await interact();
    await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);
    if(mobile)await page.locator('#touch-continue').tap();else await page.keyboard.press('KeyE');
    await page.waitForFunction(()=>{const i=document.querySelector('#subtitle-portrait');return !i.hidden&&i.naturalWidth>0&&getComputedStyle(document.querySelector('#subtitle-box')).opacity==='1';});
    await page.screenshot({path:out+'/'+label+'-dialogue.png'});
    results.push({device:label,view:'dialogue',speaker:await page.locator('#subtitle-speaker').innerText(),requests});
    if(mode!=='--baseline'){
      const step=await page.evaluate(async()=>{
        const q=window.__storyQA,m=q.identityManager,d=q.identityRouteDirector;
        q.uiManager.dialogueSequence=null;q.uiManager.closeAllTransientOverlays();
        m.runSave.currentRouteStep=m.route.indexOf('ZHOU_SECURITY_TALK');
        m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);
        m.runSave.currentMilestone='ZHOU_SECURITY_TALK';d.busy=false;
        await d.loadCurrentStep({forceLoad:true});return d.step;
      });
      assert.equal(step,'ZHOU_SECURITY_TALK');
      await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);
      for(let i=0;i<14&&await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence);i++){
        if(mobile)await page.locator('#touch-continue').tap();else await page.keyboard.press('KeyE');
      }
      await page.waitForFunction(()=>{
        const q=window.__storyQA,a=q.worldRouter.activeZoneInstance.nightGuard.children[0];
        q.qualitySettings.lastRender=0;q.qualitySettings.render(performance.now());
        return q.identityRouteDirector.gameState.getFlag('PHONE_RING_ACTIVE') && a.morphTargetInfluences[1]>.65 && a.morphTargetInfluences[2]>.55;
      });
      const phone=await page.evaluate(()=>{
        const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,k=q.controller;
        const target=z.interactables.find(o=>o.userData.id==='IDENTITY_GUARD_PHONE');
        const eye=z.guardPostObject.localToWorld(k.position.clone().set(.74,1.65,2.15));
        if(k.checkCollision(eye.x,eye.z)||k.supportedHeight(eye.x,eye.z)===null)throw Error('phone viewpoint blocked');
        k.teleport(...eye.toArray());
        return {aim:q.lookAt(target.getWorldPosition(k.position.clone()).toArray()).current,
          pose:[...z.nightGuard.children[0].morphTargetInfluences]};
      });
      assert.equal(phone.aim,'IDENTITY_GUARD_PHONE');
      await interact();
      await page.waitForFunction(()=>!window.__storyQA.identityRouteDirector.gameState.getFlag('PHONE_RING_ACTIVE'));
      results.push({device:label,view:'desk-phone',...phone,answered:true});
      const rear=results.find(r=>r.device===label&&r.view==='rear').pose;
      const talk=results.find(r=>r.device===label&&r.view==='talk').pose;
      assert.equal(talk.length,3);
      assert.ok(rear[2]>talk[2]+.15,'looks up for a visitor at the counter');
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
  await writeFile(out+'/results.json',JSON.stringify(results,null,2));
  console.log('PASS',out,results.length);
}finally{await browser?.close();await server.close();}
