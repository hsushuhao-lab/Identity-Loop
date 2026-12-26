import assert from 'node:assert/strict';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {preview} from 'vite';
import {chromium} from 'playwright';

const [build='dist',out='qa-results/er-patient/final',mode,patient='er']=process.argv.slice(2);
const ward=patient==='504B';
const target=ward?'SECOND_CHEST_PATIENT':'2F_JANE_DOE_ASSESSMENT';
await mkdir(out,{recursive:true});
const files=await readdir(build+'/assets');
const source=await readFile(build+'/assets/'+files.find(name=>/^index-.*\.js$/.test(name)),'utf8');
const frameLoop=source.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)?.[1];
assert(frameLoop,'render loop for fixed-camera photographs');
const server=await preview({configFile:false,base:'./',build:{outDir:build},preview:{host:'127.0.0.1',port:4281,strictPort:true}});
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const results=[];
try{
  for(const mobile of mode==='--baseline'?[false]:[false,true]){
    const label=mobile?'touch':'desktop';
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:960,height:600},isMobile:mobile,hasTouch:mobile});
    const errors=[],artRequests=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{if(/BedsidePatientArt-|\/characters\/patients\//.test(request.url()))artRequests.push(request.url().split('/').at(-1));});
    await page.addInitScript(name=>{
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name===name?0:raf(fn);
    },frameLoop);
    await page.goto('http://127.0.0.1:4281/?qa=story&identity=LI');
    await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
    assert.deepEqual(artRequests,[],'first opening does not request patient detail');
    const center=await page.evaluate(async ward=>{
      const q=window.__storyQA,m=q.identityManager,d=q.identityRouteDirector;
      q.uiManager.dialogueSequence=null;q.uiManager.closeAllTransientOverlays();
      const step=ward?'M4':'LI_ER_2005';
      m.runSave.currentRouteStep=m.route.indexOf(step);
      m.runSave.currentMilestone=step;m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);
      d.busy=false;await d.loadCurrentStep({forceLoad:true});q.controller.enabled=true;
      if(ward){d.beatIndex=1;await d.placeBeat();}
      const z=q.worldRouter.activeZoneInstance,p=ward?z.zoneGroup.getObjectByName('SecondCampus_ChestPainPatient'):z.janeDoePatient;
      return p.getWorldPosition(q.controller.position.clone()).toArray();
    },ward);
    const anatomy=await page.evaluate(ward=>{
      const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,k=q.controller;
      const p=ward?z.zoneGroup.getObjectByName('SecondCampus_ChestPainPatient'):z.janeDoePatient;
      p.updateWorldMatrix(true,true);
      const v=(x=0,y=0,z=0)=>k.position.clone().set(x,y,z);
      const band=p.children.find(o=>o.geometry?.type==='TorusGeometry');
      const arm=p.getObjectByName(p.name+'_Forearm_'+(ward?1:-1))||p.children.find(o=>o.geometry?.type==='CapsuleGeometry'&&(ward?o.position.x>0:o.position.x<0));
      const center=arm.worldToLocal(band.getWorldPosition(v()));
      const axisDistance=Math.hypot(center.x,center.z,Math.max(0,Math.abs(center.y)-arm.geometry.parameters.length/2));
      const wristAxis=v(0,0,1).applyQuaternion(band.quaternion),armAxis=v(0,1,0).applyQuaternion(arm.quaternion);
      const tagAboveWrist=band.children[0]?band.children[0].getWorldPosition(v()).y-band.getWorldPosition(v()).y:0;
      const direction=v(1,0,0).transformDirection(p.matrixWorld);
      const ray=new k.raycaster.constructor(p.localToWorld(v(-1,.002,ward ? .52 : .447)),direction,0,2);
      const neck=ray.intersectObjects(p.children.filter(o=>o!==z.janeDoeHit&&!o.name.includes('Pillow')),true).length>0;
      const iv=(ward?[]:['ER_IVStand_A','ER_IVStand_B']).map(name=>{
        const o=z.zoneGroup.getObjectByName(name),pos=o.getWorldPosition(v());
        const clear=[-.52,.52].some(dx=>!k.checkCollision(pos.x+dx,pos.z)&&k.supportedHeight(pos.x+dx,pos.z)!==null);
        return {name,visible:o.visible,clear};
      });
      return {axisDistance,alignment:Math.abs(wristAxis.dot(armAxis)),tagAboveWrist,neck,bedBlocks:k.checkCollision(p.position.x,p.position.z),iv};
    },ward);
    if(mode==='--baseline'){
      assert(anatomy.axisDistance>(ward?.065:.15));assert.equal(anatomy.neck,false);
    }else{
      assert(anatomy.axisDistance<.003);assert(anatomy.alignment>.995);assert(anatomy.neck);if(!ward)assert(anatomy.tagAboveWrist>.045);
    }
    assert(anatomy.bedBlocks);assert(anatomy.iv.every(stand=>stand.visible&&stand.clear));
    const views=[];
    const [cx,,cz]=center;
    const shots=[['side',[cx-.97,1.7,cz+.15],[cx,.86,cz+.18]],['bedside',[cx-1.05,1.7,cz-1.02],[cx-.02,.85,cz+.08]]];
    if(mode!=='--baseline')shots.push(['head',[cx-.94,1.7,cz+(ward?-.65:.65)],[cx,.88,cz+(ward?-.65:.65)]]);
    for(const [name,eye,aim] of shots){
      const shot=await page.evaluate(({name,eye,aim,target,cx,cz})=>{
        const q=window.__storyQA,k=q.controller,s=q.qualitySettings;
        const options=[eye];
        const zs=name==='side'?[.08,-.18,-.40,-.61]:[-1.10,1.10,-1.36,1.36];
        for(const dz of zs)for(const offset of [-.94,.94,-.88,.88,-1.02,1.02,-1.15,1.15])options.push([cx+offset,1.7,cz+dz]);
        const stand=options.find(([x,y,z])=>{
          if(k.checkCollision(x,z)||k.supportedHeight(x,z)===null)return false;
          k.teleport(x,y,z);return q.lookAt(aim).current===target;
        });
        if(!stand)throw Error('no reachable clear '+name+' view');
        s.lastRender=0;s.render(performance.now());
        return {id:k.currentInteractable.id,stand};
      },{name,eye,aim,target,cx,cz});
      assert.equal(shot.id,target);
      if(mode!=='--baseline'){
        await page.waitForFunction(ward=>{
          const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
          const p=ward?z.zoneGroup.getObjectByName('SecondCampus_ChestPainPatient'):z.janeDoePatient;
          return p.userData.beddingReady&&p.userData.portraitReady;
        },ward);
      }
      const frame=await page.evaluate(()=>{
        const s=window.__storyQA.qualitySettings;s.lastRender=0;s.render(performance.now());
        return s.renderer.domElement.toDataURL('image/png').split(',')[1];
      });
      await writeFile(out+'/'+label+'-'+name+'.png',Buffer.from(frame,'base64'));
      views.push({name,eye:shot.stand,aim,id:shot.id});
    }
    if(mobile){await page.evaluate(()=>window.__storyQA.touchControls.refresh());await page.locator('#touch-interact').tap();}
    else await page.keyboard.press('KeyE');
    await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);
    const speakers=[],lines=[];
    for(let i=0;i<10&&await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence);i++){
      speakers.push(await page.locator('#subtitle-speaker').innerText());
      lines.push(await page.locator('#subtitle-box').innerText());
      if(mobile)await page.locator('#touch-continue').tap();else await page.keyboard.press('KeyE');
    }
    if(ward){
      await page.locator('.story-conversation #btn-story-primary').click();
      await page.keyboard.press('KeyE');
    }
    const next=await page.evaluate(()=>window.__storyQA.identityRouteDirector.bindingFor().id);
    assert.equal(next,ward?'SECOND_CHEST_TRANSFER':'ER_DOCTOR_CHARTING');
    assert(lines.some(text=>text.includes(ward?'我胸口一直悶':'紫色')),'patient delivers the bedside line');assert.deepEqual(errors,[]);
    results.push({device:label,anatomy,views,speakers,next,artRequests});
    await page.close();
  }
  await writeFile(out+'/results.json',JSON.stringify(results,null,2));
  console.log('PASS',out,results.map(r=>r.device));
}finally{await browser.close();await server.close();}
