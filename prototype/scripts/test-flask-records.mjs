import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';
import {flaskDocument} from '../src/story/FlaskRecords.js';

const ids=['FLASK_302','FLASK_316','FLASK_STATION','FLASK_401','FLASK_DUTY'];
const eyePositions=[[-9.75,-5.25],[6.57,7.59],[-2.24,-1.40],[-10.44,-3],[-10.44,8.41]];
const freshMemory=()=>({data:{journalNotes:[]},addJournalNote(id,text){
  if(!this.data.journalNotes.some(note=>note.id===id))this.data.journalNotes.push({id,text});
}});
for(const id of ids){
  const voices=['ZHANG','LI','ZHOU','CHEN'].map(identity=>flaskDocument(id,identity,freshMemory()).pages[1]);
  assert.equal(new Set(voices).size,4);
}
const wardOpening=flaskDocument('FLASK_STATION','ZHANG',freshMemory());
assert.match(wardOpening.pages.at(-1),/401.*明信片/);
assert.match(wardOpening.pages.at(-1),/值班室的鑰匙.*316/);
for(const order of [ids,[...ids].reverse()]){
  const memory=freshMemory();
  for(const id of order)flaskDocument(id,'ZHOU',memory).onComplete();
  assert.equal(memory.data.journalNotes.length,6);
  const reread=flaskDocument(order[0],'ZHOU',memory);
  assert.match(reread.pages.at(-1),/比對兩聯/);
  reread.onComplete();
  assert.equal(memory.data.journalNotes.length,6);
}
if(process.argv.includes('--story-only'))process.exit(0);

const source=process.argv[2]||'dist',out=process.argv[3]||'qa-results/flask-records';
const remote=/^https?:\/\//.test(source);
await mkdir(out,{recursive:true});
const server=remote?null:await preview({build:{outDir:source},preview:{host:'127.0.0.1',port:4266,strictPort:true}});
const base=remote?source.replace(/\/?$/,'/'):'http://127.0.0.1:4266/';
let browser;
try{
  browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const results=[];
  const softwareCI=process.env.CI==='true';
  const rasterScale=softwareCI ? 0.5 : 1;
  console.log(softwareCI?'Interaction QA: SwiftShader, Performance preset, 0.5 raster scale, continuous rendering.':'Interaction QA: SwiftShader, default preset, 1.0 raster scale, continuous rendering.');
  for(const touch of [false,true]){
    const identity=touch?'CHEN':'LI';
    const viewport=touch?{width:844,height:390}:{width:1080,height:640};
    const page=await browser.newPage({hasTouch:touch,isMobile:touch,viewport,deviceScaleFactor:rasterScale});
    if(softwareCI)await page.addInitScript(()=>localStorage.setItem('IdentityLoop_Quality_v1','performance'));
    results.push({identity,action:'interaction test settings',renderer:'SwiftShader',rendering:'continuous',
      preset:softwareCI?'performance':'game default',viewport,rasterScale});
    const errors=[],storyRequests=[];
    page.on('request',req=>{if(/\/FlaskRecords-[^/]+\.js(\?|$)/.test(req.url()))storyRequests.push(req.url());});
    let releaseDownload,started,abortFirst=!touch;
    const downloading=new Promise(resolve=>{started=resolve;});
    const gate=new Promise(resolve=>{releaseDownload=resolve;});
    await page.route('**/FlaskRecords-*.js*',async route=>{
      if(abortFirst){abortFirst=false;await route.abort();return;}
      if(touch){started();await gate;}
      await route.continue();
    });
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'?qa=story&identity='+identity,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
    for(let stable=0,i=0;stable<4&&i<75;i++){
      await page.waitForTimeout(330);
      const state=await page.evaluate(()=>{const q=window.__storyQA;return {dialogue:!!q.uiManager.dialogueSequence,ready:q.controller.enabled&&!q.identityRouteDirector.busy};});
      if(state.dialogue){
        if(touch)await page.locator('#touch-continue').tap();else await page.keyboard.press('e');
      }
      stable=state.ready&&!state.dialogue?stable+1:0;
    }
    assert(await page.evaluate(()=>window.__storyQA.controller.enabled&&!window.__storyQA.uiManager.dialogueSequence),identity+' opening dialogue');
    const act=async selector=>touch?page.locator(selector).tap():page.locator(selector).click();
    const interact=async()=>touch?act('#touch-interact'):page.keyboard.press('e');
    async function readSelected(id,phase){
      await interact();
      try{
        await page.locator('#archive-modal.active').waitFor({timeout:5000});
      }catch(error){
        const state=await page.evaluate(()=>{
          const {controller:c,uiManager:ui,worldRouter:w,identityRouteDirector:r}=window.__storyQA;
          const hits=c.raycaster.intersectObject(c.navigationRoot,true).filter(hit=>{
            for(let node=hit.object;node;node=node.parent)if(!node.visible)return false;
            return true;
          }).slice(0,6).map(hit=>{
            const path=[];for(let node=hit.object;node;node=node.parent)if(node.name||node.userData?.id)path.push(node.name||node.userData.id);
            return {path,distance:hit.distance};
          });
          return {zone:w.activeZoneId,enabled:c.enabled,current:c.currentInteractable?.id,eye:c.position.toArray(),
            aim:c.raycaster.ray.direction.toArray(),locked:c.isLocked,yaw:c.yaw,pitch:c.pitch,hits,busy:r.busy,dialogue:!!ui.dialogueSequence,
            overlays:[...document.querySelectorAll('.modal-overlay.active,.cutscene-overlay.active')].map(el=>el.id),
            subtitle:document.querySelector('#subtitle-text')?.textContent,ring:window.__storyQA.gameState.getFlag('PHONE_RING_ACTIVE')};
        });
        await writeFile(out+'/reader-failure.json',JSON.stringify({identity,id,phase,state,errors},null,2));
        throw error;
      }
    }
    async function closeReader(){
      // Allow a reading pause. Chromium denies repeated pointer locks when
      // automation opens and closes several records in rapid succession.
      if(!touch)await page.waitForTimeout(1200);
      const trace=await page.evaluateHandle(()=>{
        const events=[],title=document.querySelector('#archive-document-title').textContent;
        const snapshot=type=>{const q=window.__storyQA;events.push({type,at:Math.round(performance.now()),
          locked:document.pointerLockElement===q.controller.domElement,enabled:q.controller.enabled,
          gesture:navigator.userActivation.isActive,active:document.activeElement?.id,
          overlays:[...document.querySelectorAll('.modal-overlay.active,.cutscene-overlay.active')].map(el=>el.id)});};
        const observe=e=>snapshot(e.type);
        const types=['click','pointerlockchange','pointerlockerror'];
        for(const type of types)document.addEventListener(type,observe,true);
        snapshot('before close');
        return {title,events,snapshot,stop(){for(const type of types)document.removeEventListener(type,observe,true);}};
      });
      try{
        await act('#btn-close-archive');
        // The pointer lock is an input event, independent of the 3D draw cadence.
        await page.waitForFunction(touch=>window.__storyQA.controller.enabled&&
          (touch||document.pointerLockElement===window.__storyQA.controller.domElement),touch,{polling:100});
      }catch(error){
        const state=await trace.evaluate(t=>{t.snapshot('timeout');return {title:t.title,events:t.events};});
        await writeFile(out+'/close-reader-failure.json',JSON.stringify({identity,state,errors},null,2));
        console.error('CLOSE_READER_FAILURE',JSON.stringify(state));
        throw error;
      }finally{
        await trace.evaluate(t=>t.stop());await trace.dispose();
      }
    }
    async function answerPhone(side,end){
      const hit=await page.evaluate(()=>{
        const q=window.__storyQA;
        q.controller.teleport(5.144,1.7,4.981);
        return q.lookAt([5.379,1.125,5.548]).current;
      });
      assert.equal(hit,'316_PHONE');
      await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.levelInstance.flaskLineLamp.material.emissiveIntensity>0);
      await interact();
      await page.locator('#story-choice-modal.active').waitFor();
      assert.match(await page.locator('#story-choice-title').innerText(),/七號/);
      const frameProbe=await page.evaluateHandle(()=>{
        const probe={count:0,last:performance.now(),frame:0};
        const tick=()=>{probe.count++;probe.last=performance.now();probe.frame=requestAnimationFrame(tick);};
        probe.frame=requestAnimationFrame(tick);
        return probe;
      });
      if(end)await page.screenshot({path:out+'/'+identity+'-phone.png'});
      try{
        await act('#btn-story-'+side);
      }catch(error){
        const state=await page.evaluate(({side,probe})=>{
          const q=window.__storyQA,modal=document.querySelector('#story-choice-modal'),b=document.querySelector('#btn-story-'+side);
          const r=b.getBoundingClientRect(),center=[r.x+r.width/2,r.y+r.height/2],css=getComputedStyle(b);
          return {title:document.querySelector('#story-choice-title').textContent,rect:r.toJSON(),display:css.display,
            visibility:css.visibility,disabled:b.disabled,pointerLock:document.pointerLockElement?.tagName,
            centerHit:document.elementsFromPoint(...center).slice(0,5).map(e=>e.id||e.className||e.tagName),
            pageVisible:document.visibilityState,modalClass:modal.className,
            overlays:[...document.querySelectorAll('.modal-overlay.active,.cutscene-overlay.active')].map(e=>e.id),
            enabled:q.controller.enabled,step:q.identityRouteDirector.step,beat:q.identityRouteDirector.beatIndex,
            ring:q.gameState.getFlag('PHONE_RING_ACTIVE'),pending:q.gameState.getFlag('SECOND_CAMPUS_PHONE_PENDING'),
            animationFrames:probe.count,animationFrameAgeMs:performance.now()-probe.last,
            backdropHeld:q.qualitySettings.heldBackdrop,webGLFrameAgeMs:performance.now()-q.qualitySettings.lastRender,
            frames:q.qualitySettings.samples.slice(-12),
            subtitle:document.querySelector('#subtitle-text').textContent};
        },{side,probe:frameProbe});
        await writeFile(out+'/phone-failure.json',JSON.stringify({identity,side,end,state,errors},null,2));
        console.error('PHONE_CHOICE_FAILURE',JSON.stringify(state));
        await page.screenshot({path:out+'/phone-failure.png',timeout:5000}).catch(()=>{});
        throw error;
      }finally{
        await frameProbe.evaluate(probe=>cancelAnimationFrame(probe.frame));
        await frameProbe.dispose();
      }
      const reply=await page.locator('#subtitle-text').innerText();
      if(touch)await act('#touch-continue');else await page.keyboard.press('e');
      const next=await page.locator('#subtitle-text').innerText();
      if(touch)await act('#touch-continue');else await page.keyboard.press('e');
      assert.match(next,end?/401/:/四樓/);
      results.push({identity,action:'316 call',side,reply,next});
    }
    const startStep=await page.evaluate(()=>window.__storyQA.identityManager.currentRouteStep);
    for(const [i,id] of [...ids,ids[0]].entries()){
      const index=ids.indexOf(id),stand=eyePositions[index],zone=index<2?'first_campus_3f':'first_campus_4f';
      const pick=await page.evaluate(async({zone,id,stand})=>{
        const q=window.__storyQA;
        if(q.worldRouter.activeZoneId!==zone){await q.prefetch({zoneId:zone});q.load(zone);}
        const mesh=q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName(id);
        const [x,z]=stand;
        q.controller.teleport(x,1.7,z);
        const target=id==='FLASK_316'?[5.542,.876,6.472]:mesh.position.toArray();
        if(id!=='FLASK_316')target[1]+=.02;
        return {blocked:q.controller.checkCollision(x,z),supported:q.controller.supportedHeight(x,z)!==null,picked:q.lookAt(target).current};
      },{zone,id,stand});
      assert.deepEqual(pick,{blocked:false,supported:true,picked:id},identity+'/'+id);
      if(i===0){
        assert.equal(storyRequests.length,0,'the actual opening must not request document text');
        if(!touch){
          // Register the observation before the real E. A transient subtitle can be
          // replaced between keyboard.press finishing and the next software-rendered frame.
          await page.evaluate(()=>{
            const text=document.getElementById('subtitle-text'),q=window.__storyQA;
            const messages=window.__flaskFeedback=[];
            let shown;
            window.__flaskRetryVisible=new Promise(resolve=>{shown=resolve;});
            const observer=new MutationObserver(()=>{
              const message={text:text.textContent,at:performance.now(),enabled:q.controller.enabled,visible:q.uiManager.subtitleEl.classList.contains('visible')};
              messages.push(message);
              if(message.enabled&&message.visible&&message.text.includes('重試'))shown();
            });
            observer.observe(text,{childList:true,characterData:true,subtree:true});
            window.__stopFlaskFeedback=()=>observer.disconnect();
          });
          let retryTimer;
          try{
            const deadline=new Promise((_,reject)=>{retryTimer=setTimeout(()=>reject(new Error('Retry subtitle did not appear within 30 seconds')),30000);});
            await Promise.race([Promise.all([page.evaluate(()=>window.__flaskRetryVisible),interact()]),deadline]);
          }catch(error){
            const state=await page.evaluate(()=>{
              const q=window.__storyQA,c=q.controller;
              return {messages:window.__flaskFeedback,zone:q.worldRouter.activeZoneId,step:q.identityRouteDirector.step,
                enabled:c.enabled,selected:c.currentInteractable?.id,eye:c.position.toArray(),yaw:c.yaw,pitch:c.pitch,
                busy:q.identityRouteDirector.busy,dialogue:!!q.uiManager.dialogueSequence,locked:!!document.pointerLockElement,
                ring:q.gameState.getFlag('PHONE_RING_ACTIVE'),subtitle:document.querySelector('#subtitle-text').textContent,
                overlays:[...document.querySelectorAll('.modal-overlay.active,.cutscene-overlay.active')].map(el=>el.id)};
            });
            await writeFile(out+'/retry-failure.json',JSON.stringify({state,abortIssued:!abortFirst,storyRequests,errors},null,2));
            console.error('FLASK_RETRY_FAILURE',JSON.stringify({state,abortIssued:!abortFirst,storyRequests,errors}));
            throw error;
          }finally{clearTimeout(retryTimer);await page.evaluate(()=>window.__stopFlaskFeedback());}
          assert.equal(await page.locator('#archive-modal.active').count(),0);
        }else{
          const wasRinging=await page.evaluate(()=>{const q=window.__storyQA,v=q.gameState.getFlag('PHONE_RING_ACTIVE');q.setFlag('PHONE_RING_ACTIVE',false);return v;});
          await interact();await downloading;
          await page.evaluate(()=>window.__storyQA.setFlag('PHONE_RING_ACTIVE',true));
          const finished=page.waitForEvent('requestfinished',r=>/\/FlaskRecords-/.test(r.url()));
          releaseDownload();await finished;
          await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
          assert.equal(await page.locator('#archive-modal.active').count(),0,'a new mainline ring cancels the delayed reader');
          assert(await page.evaluate(()=>window.__storyQA.controller.enabled));
          await page.evaluate(v=>window.__storyQA.setFlag('PHONE_RING_ACTIVE',v),wasRinging);
        }
      }
      if(id==='FLASK_DUTY'||id==='FLASK_401'){
        const frameHit=await page.evaluate(id=>{
          const q=window.__storyQA,mesh=q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName(id);
          const print=mesh.children[0],aim=print.getWorldPosition(print.position.clone());
          return q.lookAt(aim.toArray()).current;
        },id);
        assert.equal(frameHit,id,'visible framed print');
        await page.waitForFunction(id=>window.__storyQA.controller.currentInteractable?.id===id&&
          document.getElementById('crosshair').classList.contains('active'),id);
        await page.screenshot({path:out+'/'+identity+'-'+id+'.png'});
      }
      await readSelected(id,'first read');
      if(i===0){
        await closeReader();
        // Let normal pointer-lock delivery and reticle updates finish before a second E.
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        assert.equal(await page.evaluate(()=>window.__storyQA.persistentMemory.data.journalNotes.some(n=>n.id==='FLASK_302')),false);
        await readSelected(id,'reopen from the same angle');
      }
      const title=await page.locator('#archive-document-title').innerText();
      const pages=[await page.locator('#archive-document-page').innerText()];
      while(await page.locator('#btn-archive-next').isEnabled()){
        await act('#btn-archive-next');
        pages.push(await page.locator('#archive-document-page').innerText());
      }
      assert.equal(pages[1],flaskDocument(id,identity,freshMemory()).pages[1]);
      if(i===ids.length-1||i===ids.length)assert.match(pages.at(-1),/比對兩聯/);
      if(i===ids.length){
        await act('#btn-archive-compare');
        await page.locator('.flask-inspection[open]').waitFor();
        await act('[data-nudge="-1"]');await act('[data-nudge="-1"]');
        await act('[data-column="office"]');await act('[data-return]');
      }
      if(id==='FLASK_DUTY')await page.screenshot({path:out+'/'+identity+'-ending.png'});
      await closeReader();
      const state=await page.evaluate(()=>({enabled:window.__storyQA.controller.enabled,step:window.__storyQA.identityManager.currentRouteStep,
        saved:JSON.parse(localStorage.getItem('IdentyLoop_RuntimeData')).journalNotes.map(n=>n.id)}));
      assert.equal(state.step,startStep);assert(state.enabled&&state.saved.includes(id));
      if(i>=ids.length-1)assert.equal(state.saved.filter(n=>n==='FLASK_RETURN').length,1);
      results.push({identity,id,zone,stand,title,pages:pages.length,selected:pick.picked});
      console.log(identity,id,title,pages.length);
      if(id==='FLASK_316')await answerPhone('secondary',false);
    }
    await answerPhone(touch?'secondary':'primary',true);
    const cardHit=await page.evaluate(async()=>{
      const q=window.__storyQA;await q.prefetch({zoneId:'first_campus_4f'});q.load('first_campus_4f');
      q.controller.teleport(-10.44,1.7,-3);return q.lookAt([-11.65,.712,-3]).current;
    });assert.equal(cardHit,'FLASK_401');
    await interact();await page.locator('#archive-modal.active').waitFor();
    while(await page.locator('#btn-archive-next').isEnabled())await act('#btn-archive-next');
    const ending=await page.locator('#archive-document-page').innerText();
    assert.match(ending,touch?/沒畫歪/:/媽，茶我喝了/);
    await page.screenshot({path:out+'/'+identity+'-revisit.png'});
    await closeReader();
    results.push({identity,action:'401 revisit',ending});
    assert.equal(storyRequests.length,touch?1:2);
    if(!touch)assert.match(storyRequests[1],/\?retry=1$/);
    results.push({identity,openingStoryRequests:0,storyRequests});
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.__storyQA);
    const restored=await page.evaluate(()=>window.__storyQA.persistentMemory.data.journalNotes.map(note=>note.id));
    for(const id of [...ids,'FLASK_RETURN','FLASK_PAIR_MATCH','FLASK_CALL_STAMP',touch?'FLASK_CALL_MESSAGE':'FLASK_CALL_TEA','FLASK_401_REVISIT'])assert.equal(restored.filter(key=>key===id).length,1);
    assert.deepEqual(errors,[]);
    await page.close();
  }
  await writeFile(out+'/results.json',JSON.stringify(results,null,2));
}finally{await browser?.close();if(server)await new Promise(resolve=>server.httpServer.close(resolve));}
