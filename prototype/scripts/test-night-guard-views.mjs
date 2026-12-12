import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {preview} from 'vite';
import {chromium} from 'playwright';

const [build='dist',out='qa-results/night-guard-views',mode]=process.argv.slice(2);
await mkdir(out,{recursive:true});
const remote=/^https?:/.test(build);
const server=remote?null:await preview({configFile:false,base:'./',build:{outDir:build},preview:{host:'127.0.0.1',port:4279,strictPort:true}});
const base=remote?build:'http://127.0.0.1:4279/';
let browser;
const results=[];
try{
  browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  for(const mobile of [false,true]){
    const label=mobile?'mobile':'desktop',viewport=mobile?{width:390,height:844}:{width:1120,height:720};
    const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
    const requests=[],errors=[];
    page.on('request',r=>{
      const url=r.url().replace(/\.[a-f0-9]{12}\.gz\.bin$/,'');
      if(url.includes('/characters/security/')||url.endsWith('/guard.glb'))requests.push(url.split('/').at(-1));
    });
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'?qa=story&identity=ZHOU',{waitUntil:'domcontentloaded',timeout:120000});
    await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.getElementById('asset-loading-mask'),null,{timeout:90000});
    assert.deepEqual(requests,[],'guard images must stay out of opening');
    await page.evaluate(async()=>{
      const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager;
      q.uiManager.dialogueSequence=null;q.uiManager.closeAllTransientOverlays();q.uiManager.closeStoryChoice(false);
      m.runSave.currentRouteStep=m.route.indexOf('ZHOU_1F_PHOTO');m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);
      m.runSave.currentMilestone='ZHOU_1F_PHOTO';d.busy=false;await d.loadCurrentStep({forceLoad:true});q.controller.enabled=true;
    });
    await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.nightGuard?.children[0]?.visible);
    if(mode!=='--baseline'){
      assert.deepEqual(requests,['guard.glb']);
      await page.waitForFunction(()=>!!window.__storyQA.worldRouter.activeZoneInstance.guardPostObject.getObjectByName('Wang_NightDesk'));
    }
    const poses=[['approach',0,2.85,1.40],['profile',Math.PI/2,1.08,1.43],['oblique',.81,1.26,1.54],['rear',Math.PI,1.20,1.40],['talk',0,1.75,1.52]];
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
      const checkGaze=mode!=='--baseline'&&(name==='rear'||name==='talk');
      if(!checkGaze)await page.waitForTimeout(500);
      const frame=await page.evaluate(async checkGaze=>{
        const q=window.__storyQA,s=q.qualitySettings;
        const actor=q.worldRouter.activeZoneInstance.nightGuard.children[0];
        const head=actor.getObjectByName('Head');
        // The guard damps gaze per rendered frame and caps each step at 140 ms.
        // A 500 ms wall-clock pause can cover just one frame on SwiftShader.
        let gaze;
        if(checkGaze){
          const start=performance.now();
          let last=start,pitch=head.rotation.x;
          gaze={initial:pitch,frames:0,animationMs:0};
          while(gaze.animationMs<600){
            await new Promise(requestAnimationFrame);
            const now=performance.now();
            if(now-start>30000)throw Error('guard head stopped animating '+JSON.stringify(gaze));
            if(head.rotation.x===pitch)continue;
            gaze.frames++;
            gaze.animationMs+=Math.min(140,now-last);
            pitch=head.rotation.x;
            last=now;
            if(now-start>=500 && gaze.pitchAt500ms===undefined)gaze.pitchAt500ms=pitch;
          }
        }
        s.lastRender=0;s.render(performance.now());
        const pose=head?[actor.getObjectByName('Spine').rotation.x,head.rotation.y,head.rotation.x]:[...actor.morphTargetInfluences];
        return {pixels:s.renderer.domElement.toDataURL('image/png').split(',')[1],pose,gaze};
      },checkGaze);
      await writeFile(out+'/'+label+'-'+name+'.png',Buffer.from(frame.pixels,'base64'));
      results.push({device:label,view:name,...result,pose:frame.pose,gaze:frame.gaze});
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
        return q.identityRouteDirector.gameState.getFlag('PHONE_RING_ACTIVE') && a.getObjectByName('Spine')?.rotation.x>.604;
      });
      const phone=await page.evaluate(()=>{
        const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,k=q.controller;
        const target=z.interactables.find(o=>o.userData.id==='IDENTITY_GUARD_PHONE');
        const eye=z.guardPostObject.localToWorld(k.position.clone().set(.74,1.65,2.15));
        if(k.checkCollision(eye.x,eye.z)||k.supportedHeight(eye.x,eye.z)===null)throw Error('phone viewpoint blocked');
        k.teleport(...eye.toArray());
        const hand=z.nightGuard.getObjectByName('Digit1L');
        const receiver=z.guardPostObject.getObjectByName('OldGuardPost_DeskPhone_Handset');
        const fingertip=hand.localToWorld(k.position.clone().set(0,-.04,0));
        return {aim:q.lookAt(target.getWorldPosition(k.position.clone()).toArray()).current,
          contact:receiver.worldToLocal(fingertip).toArray(),headYaw:z.nightGuard.getObjectByName('Head').rotation.y};
      });
      await page.screenshot({path:out+'/'+label+'-ring.png'});
      assert.ok(Math.abs(phone.contact[1])<.095 && Math.hypot(phone.contact[0],phone.contact[2])<.05,'hand reaches receiver '+phone.contact);
      assert.ok(phone.headYaw>.25,'looks towards ringing phone');
      assert.equal(phone.aim,'IDENTITY_GUARD_PHONE');
      await interact();
      await page.waitForFunction(()=>!window.__storyQA.identityRouteDirector.gameState.getFlag('PHONE_RING_ACTIVE'));
      results.push({device:label,view:'desk-phone',...phone,answered:true});
      const rear=results.find(r=>r.device===label&&r.view==='rear').pose;
      const talk=results.find(r=>r.device===label&&r.view==='talk').pose;
      assert.equal(talk.length,3);
      assert.ok(rear[2]>talk[2]+.025,`${label} should look up for a visitor (rear ${rear[2]}, talk ${talk[2]})`);
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
  await writeFile(out+'/results.json',JSON.stringify(results,null,2));
  console.log('PASS',out,results.length);
}finally{await browser?.close();await server?.close();}
