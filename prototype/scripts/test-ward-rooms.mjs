// Local build or published site. Chapter setup uses the story QA route.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [source='dist',out='qa-results/phase3-ward/check']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const server=/^https?:/.test(source)?null:await preview({configFile:false,build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const base=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={base,errors:[],visits:[]};
try{
  for(const touch of [false,true]){
    const device=touch?'mobile':'desktop';
    const page=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1120,height:700},isMobile:touch,hasTouch:touch});
    page.on('pageerror',e=>report.errors.push(e.message));
    await page.goto(base+'?qa=story&identity=ZHANG',{waitUntil:'domcontentloaded',timeout:120000});
    await page.waitForFunction(()=>performance.getEntriesByName('remaster:station4:ready').length&&
      !document.getElementById('asset-loading-mask'),null,{timeout:90000});
    const early=await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/wardRooms.glb')).length);
    assert.equal(early,0,'Ward-room models requested at the station opening');
    await page.evaluate(async()=>{
      const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager,u=q.uiManager;
      d.removeInteractionTarget();u.closeAllTransientOverlays();u.dialogueSequence=null;u.closeStoryChoice(false);
      m.runSave.currentRouteStep=m.route.indexOf('M2');m.runSave.currentMilestone='M2';
      m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);m.save();d.busy=false;
      await d.loadCurrentStep({forceLoad:true});q.task('P1_4F_REPORT');
      q.controller.enabled=true;q.touchControls.refresh();
    });
    async function pose(name,x,z,aim){
      await page.evaluate(({x,z,aim})=>{
        const q=window.__storyQA,c=q.controller;
        if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)throw Error('Unreachable '+x+' '+z);
        c.teleport(x,c.eyeHeight,z);q.lookAt(aim);
      },{x,z,aim});
      await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('WardBatch_BedFittings')!=null,null,{timeout:45000});
      const current=await page.evaluate(async aim=>{
        const q=window.__storyQA;
        const id=q.lookAt(aim).current;
        await new Promise(done=>requestAnimationFrame(()=>{q.qualitySettings.lastRender=0;q.qualitySettings.render(performance.now());requestAnimationFrame(done);}));
        return id;
      },aim);
      await page.screenshot({path:out+'/'+device+'-'+name+'.png'});
      return current;
    }
    async function checkBeds(second){
      const check=await page.evaluate(second=>{
        const zone=window.__storyQA.worldRouter.activeZoneInstance;
        const find=name=>zone.zoneGroup.getObjectByName(name);
        const linen=find(second?'WardBatch_WardBlue':'WardBatch_WardSage');
        const beds=zone.bedAreas.filter(b=>b.id!=='504B');
        const transform=linen.matrix.clone();
        let offCenter=0;
        for(let i=0;i<linen.count;i++){
          linen.getMatrixAt(i,transform);
          if(beds[i].position.some((n,k)=>Math.abs(n-transform.elements[k+12])>.0001))offCenter++;
        }
        const cover=find('Bed_'+beds[0].id).getObjectByName('Folded_cotton_blanket');
        cover.geometry.computeBoundingBox();
        const top=cover.geometry.boundingBox.clone().applyMatrix4(cover.matrixWorld).max.y;
        const gap=linen.geometry.boundingBox.min.y-top;
        if(!second){
          const anchor=beds.find(b=>b.id==='408C').position;
          if(anchor.some((n,i)=>Math.abs(n-find('CallPendant408C').position.toArray()[i])>.0001))throw Error('Disconnected rail pendant');
        }
        return {beds:find('WardBatch_BedFittings').count,linen:linen.count,offCenter,gap,
          pendant:find('CallPendant408C').visible,settee:find('ReadingSettee').visible};
      },second);
      assert.equal(check.beds,second?36:32);
      assert.equal(check.linen,second?35:32);
      assert.equal(check.offCenter,0);
      assert(Math.abs(check.gap)<.0015,'Quilt seam is off its support by '+check.gap);
      assert.equal(check.pendant,!second);assert.equal(check.settee,second);
      report.visits.push({device,second,early,...check});
    }
    await pose('408C',9.69,-8.25,[8.10,.76,-7.30]);
    await checkBeds(false);
    const id=await pose('408C-plaque',9.28,-7.70,[7.16,1.42,-7.32]);
    assert.equal(id,'408C_BED_PLAQUE');
    if(touch)await page.locator('#touch-interact').tap();else await page.keyboard.press('KeyE');
    await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);
    await page.evaluate(()=>{
      const q=window.__storyQA,u=q.uiManager;
      u.closeAllTransientOverlays();u.dialogueSequence=null;
      q.gameState.setGameTime('01:15');q.worldRouter.refreshLighting();
    });
    await pose('408C-night',9.69,-8.25,[8.10,.76,-7.30]);
    await pose('4F-duty',-9.83,6.49,[-11.73,.76,8.02]);
    await page.evaluate(async()=>{
      const q=window.__storyQA;
      await q.prefetch({zoneId:'second_campus_5f'});q.load('second_campus_5f');
      q.controller.enabled=true;q.touchControls.refresh();
    });
    await pose('5F-duty',82.89,7.97,[81.86,.67,9.30]);
    await checkBeds(true);
    await pose('504A',66.52,-18.96,[65.1,.66,-20.24]);
    assert.equal(await pose('loan-book',81.684,7.631,[81.986,.566,8.361]),'WARD_5F_DUTY_BLANKET');
    if(touch)await page.locator('#touch-interact').tap();else await page.keyboard.press('KeyE');
    await page.waitForSelector('#archive-modal.active',{timeout:15000});
    assert.match(await page.locator('#archive-document-title').innerText(),/借物簿/);
    await page.close();
  }
  assert.deepEqual(report.errors,[]);
  console.log(report);
}catch(error){report.failure=String(error);throw error;}
finally{
  await writeFile(out+'/report.json',JSON.stringify(report,null,2));
  await browser.close();await server?.close();
}
