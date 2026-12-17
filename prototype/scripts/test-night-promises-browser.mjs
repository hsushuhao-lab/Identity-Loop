import {eliminateOthers} from './mark-case-files.mjs';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [source='dist',out='qa-results/night-promises']=process.argv.slice(2);
const server=/^https?:/.test(source)?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const url=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({channel:process.env.RELEASE_BROWSER||'chromium'});
await mkdir(out,{recursive:true});
const errors=[];
try{
  for(const [id,step,zone,receiver] of [
    ['LI','LI_RETURN_DUTY_0033','first_campus_3f','316_PHONE'],
    ['ZHANG','ZHANG_2F_PRESENCE_CHECK','first_campus_2f','ZHANG_4F_WITNESS_RETURN'],
    ['ZHOU','ZHOU_1F_WARNING_CALL','first_campus_2f','ZHOU_2F_WARNING_READBACK'],
    ['CHEN','CHEN_3F_ROUTE_RECONCILE','first_campus_4f','M6']
  ]){
    const page=await browser.newPage({viewport:{width:1280,height:760}});
    page.on('pageerror',e=>errors.push(String(e)));
    page.setDefaultTimeout(12000);
    const visit=async query=>{
      await page.goto(url+'?qa=story&v='+process.env.GITHUB_SHA+query,{waitUntil:'domcontentloaded',timeout:100000});
      await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector&&!window.__storyQA.identityRouteDirector.busy&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
      if(process.env.GITHUB_SHA)assert.equal(await page.locator('meta[name=identity-loop-build]').getAttribute('content'),process.env.GITHUB_SHA);
    };
    await visit('&identity='+id);
    const shot=async name=>{await page.waitForTimeout(350);await page.screenshot({path:out+'/'+id+'-'+name+'.png'})};
    const seed=async(step,index=0)=>page.evaluate(async({step,index})=>{
      const q=window.__storyQA,m=q.identityManager,d=q.identityRouteDirector,u=q.uiManager;
      u.closeAllTransientOverlays();u.dialogueSequence=null;u.subtitleEl.classList.remove('visible');u.closeStoryChoice(false);
      m.runSave.currentRouteStep=m.route.indexOf(step);m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);m.runSave.currentMilestone=step;m.save();
      d.busy=false;await d.loadCurrentStep({forceLoad:true});
      if(index){d.beatIndex=index;await d.placeBeat({forceLoad:true})}
      q.controller.enabled=true;
    },{step,index});
    const read=async()=>{
      for(let n=0;n<20&&await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence);n++)await page.keyboard.press('KeyE');
    };
    const use=async target=>{
      const hit=await page.evaluate(target=>{
        const q=window.__storyQA,c=q.controller,o=q.identityRouteDirector.boundTarget?.object;
        if(o?.userData.id!==target)throw Error('Unbound '+target);
        o.updateWorldMatrix(true,true);
        const centre=o.getWorldPosition(c.position.clone());
        if(target==='4F_DUTY_PHONE')centre.y=1;
        for(const dist of [1.55,2.1,1.1,2.65,.82]){
          for(let i=0;i<32;i++){
            const a=i*Math.PI/16,x=centre.x+Math.sin(a)*dist,z=centre.z+Math.cos(a)*dist;
            if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;
            c.teleport(x,1.7,z);
            if(q.lookAt(centre.toArray()).current===target)return [x,z];
          }
        }
      },target);
      assert(hit,'no stand for '+target);
      console.log(id,target,hit);
      await page.keyboard.press('KeyE');
      await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence||document.querySelector('.story-conversation.active'));
      await read();
    };
    const reply=async(side='primary')=>{await page.locator('.story-conversation.active #btn-story-'+side).click();await read()};
    await seed('M2',id==='ZHANG'?0:1);
    await use('408C_BED_PLAQUE');await shot('promise');await reply();
    assert(await page.evaluate(()=>!!window.__storyQA.identityManager.runSave.evidence['promise:watch']));
    if(id==='LI'){
      await page.evaluate(()=>{const q=window.__storyQA;q.controller.teleport(4.9,1.7,-3);q.lookAt([6.72,1.18,-3])});
      await page.keyboard.press('KeyF');
      await page.waitForFunction(()=>!!window.__storyQA.identityManager.runSave.evidence['signal:409']);
      assert(await page.evaluate(()=>!!window.__storyQA.worldRouter.activeZoneInstance.keyedDoors.room_409.leaf.getObjectByName('CondensationPrint')));
      await shot('door');await page.keyboard.press('KeyF');
    }
    await seed(step);
    await visit('');
    assert.equal(await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneId),zone);
    if(id==='LI'){
      await use('DUTY_LOG');await use(receiver);
    }else{
      const waitDialogue=()=>page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);
      if(id==='ZHANG')await reply();
      else {await waitDialogue();await read();}
      await waitDialogue();await read();
      const choice=page.locator('#story-choice-modal.active');
      await choice.locator('#btn-story-secondary').click();await read();
      await choice.waitFor();
      assert.equal(await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneId),zone);
      await choice.locator('#btn-story-primary').click();await read();
      await page.waitForFunction(next=>window.__storyQA.identityRouteDirector.step===next,receiver);
    }
    await page.waitForFunction(s=>window.__storyQA.identityRouteDirector.step!==s,step);
    if(id==='LI'){
      await seed('M4',1);await use('SECOND_CHEST_PATIENT');await shot('ticket');await reply('secondary');
      await seed('M7');await use('OLD_GUARD_POST');await shot('radio');await reply();
      for(const [chapter,eye,centre,screen] of [
        ['B2',[0,1.7,-11.3],[0,1.2,-12.92],'B2_ArchiveLegacyTerminal_Screen'],
        ['M9',[8.15,1.7,6.1],[9.65,1.15,6.1],'DutyTerminal_316_Legacy_Screen']
      ]){
        await seed(chapter,chapter==='B2'?1:0);
        const face=async aim=>page.evaluate(({eye,aim,screen})=>{
          const q=window.__storyQA;
          q.controller.teleport(...eye);q.lookAt(aim);
          q.identityRouteDirector.update();
          return q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName(screen)?.material.map.version;
        },{eye,aim,screen});
        const version=await face(centre);
        assert(version,'No CRT found');await shot(chapter+'-before');
        await face(eye.map((x,i)=>2*x-centre[i]));
        assert(await face(centre)>version,'looking away must change the screen');
        await shot(chapter+'-after');
      }
      await page.keyboard.press('KeyE');await read();
      await page.locator('input[name="m9-name"][value="LI"]').check();
      await eliminateOthers(page,'LI');
      await page.locator('.identity-entry-submit').click();
      const letter=page.locator('.night-letter');
      assert.match(await letter.textContent(),/手電筒/);
      await visit('');
      assert.match(await letter.textContent(),/手電筒/);
      await shot('letter');
    }
    console.log('PASS',id,step,zone,receiver);
    await page.close();
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();await server?.close()}
