import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {preview} from 'vite';
import {chromium} from 'playwright';

const [build='dist',out='qa-results/316-background-trainer']=process.argv.slice(2);
await mkdir(out,{recursive:true});
// A fully stalled request triggers the game's 12 s inactivity fallback while
// software rendering is still taking a screenshot. Keep a real transfer in
// progress until the interaction, then finish it or disconnect it explicitly.
let receive;
const server=await preview({configFile:false,base:'./',build:{outDir:build},preview:{host:'127.0.0.1',port:4295,strictPort:true},
  plugins:[{name:'slow-trainer',configurePreviewServer(vite){
    vite.middlewares.use(async(req,res,next)=>{
      if(!/^\/assets\/characters\/annie\/annie-trainer\.glb\.[a-f0-9]+\.gz\.bin$/.test(req.url))return next();
      try{
        const data=await readFile(join(build,req.url));
        res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':data.length});
        let sent=0;
        const sendChunk=()=>{res.write(data.subarray(sent,sent+1024));sent+=1024;};
        sendChunk();
        const timer=setInterval(sendChunk,2000);
        res.once('close',()=>clearInterval(timer));
        receive(offline=>{
          clearInterval(timer);
          if(offline)res.destroy();
          else res.end(data.subarray(sent));
        });
      }catch(error){next(error);}
    });
  }}]});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const evidence=[];
try {
  for(const scenario of ['walk','leave','offline']){
    const mobile=scenario==='offline';
    const page=await browser.newPage({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:390,height:844}:{width:960,height:600}});
    if(process.env.CI)page.setDefaultTimeout(90000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const held=new Promise(resolve=>{receive=resolve;});
    if(mobile)await page.route('**/annie-trainer.glb',route=>route.abort());
    await Promise.all([
      page.waitForRequest('**/annie-trainer.glb.*.gz.bin'),
      page.goto('http://127.0.0.1:4295/?qa=story&identity=LI',{waitUntil:'domcontentloaded'})
    ]);
    const finishDownload=await held;
    const initial=await page.evaluate(()=>{
      const z=window.worldRouter?.activeZoneInstance;
      return {mask:!!document.querySelector('#asset-loading-mask'),zone:window.worldRouter?.activeZoneId,
        seen:z?.isAnneVisibleToPlayer(window.__storyQA.controller.camera),patrol:z?.patrolAnnie.visible};
    });
    evidence.push({scenario,initial});
    assert.equal(initial.mask,false,'the mannequin request must start after the playable opening');
    assert.deepEqual(initial,{mask:false,zone:'first_campus_3f',seen:false,patrol:false});
    const before=await page.evaluate(()=>{
      const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,l=z.levelInstance,c=q.controller;
      q.uiManager.closeAllTransientOverlays();q.uiManager.dialogueSequence=null;c.enabled=true;
      // Put the player at the reachable foot of the storage cart with the model request still held.
      c.teleport(13.6,1.7,3.1);z.update(c.camera);
      const stand={supported:c.supportedHeight(13.6,3.1)!==null,blocked:c.checkCollision(13.6,3.1),target:q.lookAt([13.48,1,5.15]).current};
      window.trainerFixture={z,l,target:l.anneHit,cart:l.anneGroup,patrol:z.patrolAnnie};
      return {...stand,fallback:!!l.anneGroup.userData.characterResources,stage:l.anneStage};
    });
    assert.deepEqual(before,{supported:true,blocked:false,target:'CPR_ANNE',fallback:true,stage:0});
    evidence.at(-1).storage=before;
    if(scenario==='walk')await page.screenshot({path:out+'/cart-while-downloading.png'});
    if(mobile){await page.evaluate(()=>window.__storyQA.touchControls.refresh());await page.locator('#touch-interact').tap();}
    else await page.keyboard.press('KeyE');
    await page.waitForFunction(()=>document.querySelector('#subtitle-box').textContent.includes('假人安妮'));
    if(scenario==='leave') await page.evaluate(()=>window.__storyQA.load('first_campus_8f'));
    else if(scenario==='walk') await page.evaluate(()=>{
      const {z,l}=window.trainerFixture;
      const q=window.__storyQA;
      l.setAnneStage(1);q.setFlag('LI_2117_PATROL_ACTIVE',true);z.syncStoryState();
      window.trainerFixture.saved=JSON.stringify(q.identityManager.snapshot());
    });
    const missing=mobile?page.waitForEvent('requestfailed',{predicate:r=>r.url().endsWith('annie-trainer.glb')}):null;
    finishDownload(mobile);
    if(scenario==='walk'){
      await page.waitForFunction(()=>window.trainerFixture.z.patrolAnnie.userData.assetVersion===1);
      const state=await page.evaluate(()=>{
        const {z,l,cart,patrol,target}=window.trainerFixture;
        const a=l.anneGroup,b=z.patrolAnnie;
        return {bones:[a,b].map(o=>Object.keys(o.userData.rig.bones).length),oldRetired:[cart,patrol].every(o=>o.parent===null&&o.userData.characterResources.disposed),
          sameTarget:l.anneHit===target,head:a.getObjectByName('Annie_Head')===l.anneHead,stool:a.getObjectByName('Annie_Stool')===l.anneStool&&!l.anneStool.visible,
          stage:l.anneStage,cartPosition:a.position.toArray(),cartYaw:a.rotation.y,cartVisible:a.visible,patrolVisible:b.visible,patrolLocation:b.userData.storyLocation,
          sameRun:window.trainerFixture.saved===JSON.stringify(window.__storyQA.identityManager.snapshot())};
      });
      assert.deepEqual(state,{bones:[53,53],oldRetired:true,sameTarget:true,head:true,stool:true,stage:1,cartPosition:[13.48,0,3.3],cartYaw:Math.PI,cartVisible:false,patrolVisible:true,patrolLocation:'PATROL_CHECKPOINT_SEATED',sameRun:true});
      evidence.at(-1).state=state;
      const photo=await page.evaluate(()=>{
        const {l,z}=window.trainerFixture,q=window.__storyQA,s=q.qualitySettings;
        q.setFlag('LI_2117_PATROL_ACTIVE',false);l.setAnneStage(0);z.syncStoryState();z.zoneGroup.updateMatrixWorld(true);
        const target=q.lookAt([13.48,1,5.15]);
        const canvas=document.createElement('canvas');canvas.width=240;canvas.height=150;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        function pixels(visible){
          l.anneGroup.visible=visible;s.lastRender=0;s.render(performance.now());
          ctx.drawImage(s.renderer.domElement,0,0,240,150);return ctx.getImageData(65,60,110,32).data;
        }
        const empty=pixels(false),model=pixels(true);let different=0;
        for(let i=0;i<empty.length;i+=4)if(Math.abs(model[i]-empty[i])+Math.abs(model[i+1]-empty[i+1])+Math.abs(model[i+2]-empty[i+2])>20)different++;
        return {different,selected:target.current,stand:target.position,hits:target.hits};
      });
      evidence.at(-1).photo=photo;
      assert(photo.different>200,'the detailed model must draw over the cart');
      assert.equal(photo.selected,'CPR_ANNE');
      await page.screenshot({path:out+'/cart-after-download.png'});
    }else if(scenario==='leave'){
      // Await the same in-flight load, then allow its continuation to run on the departed zone.
      await page.evaluate(()=>window.__storyQA.prefetch({zoneId:'first_campus_3f'}));
      assert.equal(await page.evaluate(()=>{const {z,l,cart}=window.trainerFixture;return z.zoneGroup.children.length===0&&l.anneGroup===cart&&z.levelInstance===null;}),true);
    }else{
      await missing;
      assert.equal(await page.evaluate(()=>window.__storyQA.controller.enabled&&!!window.trainerFixture.l.anneGroup.userData.characterResources),true);
    }
    assert.deepEqual(errors,[]);
    evidence.at(-1).verdict='PASS';
    await page.close();
  }
  console.log('PASS delayed model follows storage and patrol state, discards departed zones, and allows mobile interaction offline');
} catch(error) {evidence.push({failure:error.message});throw error;}
finally {await writeFile(out+'/results.json',JSON.stringify(evidence,null,2));await browser.close();await server.close();}
