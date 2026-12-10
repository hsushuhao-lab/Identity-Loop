import assert from 'node:assert/strict';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';
import {flaskDocument} from '../src/story/FlaskRecords.js';

const out=process.argv[2]||'qa-results/characters-ui';
const build=process.argv[3]||'dist';
await mkdir(out,{recursive:true});
const files=await readdir(build+'/assets');
const source=await readFile(build+'/assets/'+files.find(name=>/^index-.*\.js$/.test(name)),'utf8');
const loop=source.match(/function ([$\w]+)\(\)\{requestAnimationFrame\(\1\)/)?.[1];
assert(loop);
const server=await preview({build:{outDir:build},preview:{host:'127.0.0.1',port:4251,strictPort:true}});
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const result={method:'Rendered production game at a seeded story checkpoint and supported eye-level position, real E-key and touch; document paging with the normal reader API.',devices:[],errors:[]};
async function verifyPromptView(page,model,label) {
  const metrics=await page.evaluate(model=>{
    const q=window.__storyQA, c=q.controller, group=q.worldRouter.activeZoneInstance.zoneGroup;
    const object=model==='guard'?group.getObjectByName('NightGuard_OnDuty'):group.getObjectByName('FLASK_DUTY').children[0];
    q.qualitySettings.lastRender=0;q.qualitySettings.render(performance.now());
    const box=q.uiManager.promptEl.getBoundingClientRect();
    const vertices=object.geometry.attributes.position,points=[];
    for(let i=0;i<vertices.count;i++){
      const v=c.position.clone().fromBufferAttribute(vertices,i).applyMatrix4(object.matrixWorld).project(c.camera);
      points.push([(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]);
    }
    const subject={left:Math.min(...points.map(p=>p[0])),right:Math.max(...points.map(p=>p[0])),
      top:Math.min(...points.map(p=>p[1])),bottom:Math.max(...points.map(p=>p[1]))};
    const overlaps=b=>box.left<b.right&&box.right>b.left&&box.top<b.bottom&&box.bottom>b.top;
    const obstructed=[...document.querySelectorAll('#hospital-hud-bar,#task-panel,#quality-settings,#subtitle-box.visible,#touch-controls button')].filter(el=>{
      const b=el.getBoundingClientRect();return b.width&&b.height&&getComputedStyle(el).visibility==='visible'&&overlaps(b);
    }).map(el=>el.id);
    return {viewport:[innerWidth,innerHeight],prompt:box.toJSON(),subject,overlap:overlaps(subject),obstructed};
  },model);
  assert(metrics.prompt.width>0&&metrics.prompt.left>=0&&metrics.prompt.right<=metrics.viewport[0],label);
  assert.equal(metrics.overlap,false,label+' prompt covers subject');
  assert.deepEqual(metrics.obstructed,[],label+' prompt overlaps HUD');
  await page.screenshot({path:out+'/'+label+'.png'});
  return metrics;
}
try{
  for(const mobile of [false,true]){
    const label=mobile?'touch':'desktop';
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile,hasTouch:mobile});
    page.setDefaultTimeout(15000);
    const requests=[];
    page.on('pageerror',err=>result.errors.push(err.message));
    page.on('request',r=>{if(r.url().includes('/characters/security/'))requests.push(r.url().split('/').at(-1));});
    await page.addInitScript(loop=>{
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name===loop?0:raf(fn);
    },loop);
    await page.goto('http://127.0.0.1:4251/?qa=story&identity=ZHOU',{timeout:120000});
    await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector&&!document.querySelector('#asset-loading-mask'),null,{timeout:120000});
    assert.deepEqual(requests,[],'opening should make no guard image request');
    await page.evaluate(async()=>{
      const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager,u=q.uiManager;
      u.dialogueSequence=null;u.closeAllTransientOverlays();u.closeStoryChoice(false);
      m.runSave.currentRouteStep=m.route.indexOf('ZHOU_1F_PHOTO');
      m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);
      m.runSave.currentMilestone='ZHOU_1F_PHOTO';
      d.busy=false;await d.loadCurrentStep({forceLoad:true});q.controller.enabled=true;
    });
    await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance?.nightGuard?.children[0]?.visible);
    const pose=await page.evaluate(()=>{
      const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,c=q.controller,post=z.guardPostObject,actor=z.nightGuard.children[0];
      post.updateWorldMatrix(true,true);
      const at=(x,y,z)=>post.localToWorld(c.position.clone().set(x,y,z));
      const eye=at(.10,1.65,2.15); c.teleport(...eye.toArray());
      const target=at(.10,1.52,-.87);
      const aim=q.lookAt(target.toArray());
      q.qualitySettings.lastRender=0;q.qualitySettings.render(performance.now());
      return {aim:aim.current,feet:actor.geometry.attributes.position.getY(actor.geometry.attributes.position.count-1),
        triangles:actor.geometry.index.count/3,supported:c.supportedHeight(eye.x,eye.z)!==null,blocked:c.checkCollision(eye.x,eye.z)};
    });
    assert.equal(pose.feet,0);assert.equal(pose.supported,true);assert.equal(pose.blocked,false);assert.equal(pose.aim,'OLD_GUARD_POST');
    const views=[await verifyPromptView(page,'guard',label+'-guard')];
    if(mobile){
      await page.setViewportSize({width:844,height:390});
      views.push(await verifyPromptView(page,'guard','landscape-guard'));
      await page.setViewportSize({width:390,height:844});
    }
    if(mobile){await page.evaluate(()=>window.__storyQA.touchControls.refresh());await page.locator('#touch-interact').tap();}
    else await page.keyboard.press('KeyE');
    const next=()=>mobile?page.locator('#touch-continue').tap():page.keyboard.press('KeyE');
    await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);
    await next();
    await page.waitForFunction(()=>{const i=document.querySelector('#subtitle-portrait');return !i.hidden&&i.naturalWidth>0;});
    assert.equal(await page.locator('#subtitle-speaker').innerText(),'警衛');
    // Capture the fully opaque dialogue, after its brief entrance transition.
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#subtitle-box')).opacity==='1');
    await page.screenshot({path:out+'/'+label+'-conversation.png'});
    while(await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence))await next();
    assert.equal(await page.locator('#subtitle-box.visible').count(),0);
    const {title,pages}=flaskDocument('FLASK_316','ZHOU',{data:{journalNotes:[]}});
    await page.evaluate(({title,pages})=>{
      const q=window.__storyQA;
      q.uiManager.openArchiveDocument({title,pages,onComplete:()=>{window.__archiveRead=(window.__archiveRead||0)+1;}});
    },{title,pages});
    await page.locator('#archive-modal.active').waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'btn-close-archive');
    await page.screenshot({path:out+'/'+label+'-reader.png'});
    if(mobile)await page.locator('#btn-archive-next').tap();else await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#archive-page-indicator').innerText(),'2 / 2');
    if(mobile){await page.locator('#btn-archive-prev').tap();await page.locator('#btn-archive-next').tap();}
    else {await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowRight');}
    assert.equal(await page.evaluate(()=>window.__archiveRead),1);
    if(mobile)await page.locator('#btn-close-archive').tap();else await page.keyboard.press('Escape');
    assert.equal(await page.locator('#archive-modal.active').count(),0);
    assert.equal(await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence),false);
    if(mobile){
      await page.setViewportSize({width:844,height:390});
      await page.evaluate(({title,pages})=>window.__storyQA.uiManager.openArchiveDocument({title,pages}),{title,pages});
      await page.locator('#btn-archive-next').tap();
      await page.locator('#btn-close-archive').tap();
      assert.equal(await page.locator('#archive-modal.active').count(),0);
      await page.setViewportSize({width:390,height:844});
    }
    const phone=await page.evaluate(()=>{
      const q=window.__storyQA,c=q.controller,z=q.worldRouter.activeZoneInstance;
      const o=z.interactables.find(o=>o.userData.id==='IDENTITY_GUARD_PHONE');
      o.userData.interactable=true;
      const eye=z.guardPostObject.localToWorld(c.position.clone().set(.74,1.65,2.15));
      c.teleport(...eye.toArray());
      return q.lookAt(o.getWorldPosition(c.position.clone()).toArray()).current;
    });
    assert.equal(phone,'IDENTITY_GUARD_PHONE');
    await page.evaluate(async()=>{
      const q=window.__storyQA,m=q.identityManager;
      m.runSave.currentRouteStep=m.route.indexOf('M7');await q.identityRouteDirector.loadCurrentStep({forceLoad:true});
    });
    assert.equal(await page.evaluate(()=>Boolean(window.__storyQA.worldRouter.activeZoneInstance?.nightGuard?.visible)),false);
    await page.evaluate(async()=>{
      const q=window.__storyQA;
      await q.prefetch({zoneId:'first_campus_4f'});q.load('first_campus_4f');
      const print=q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('FLASK_DUTY').children[0];
      q.controller.enabled=true;q.controller.teleport(-10.44,1.7,8.41);
      q.worldRouter.activeZoneInstance.zoneGroup.updateMatrixWorld(true);
      q.lookAt(print.getWorldPosition(q.controller.position.clone()).toArray());
    });
    await page.waitForFunction(()=>{
      const q=window.__storyQA,print=q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('FLASK_DUTY').children[0];
      return q.controller.currentInteractable?.id==='FLASK_DUTY'&&print.material.map.image.width>2;
    });
    views.push(await verifyPromptView(page,'photo',label+'-duty-photo'));
    if(mobile){
      await page.setViewportSize({width:844,height:390});
      views.push(await verifyPromptView(page,'photo','landscape-duty-photo'));
    }
    result.devices.push({label,pose,phone,requests,archiveCompletionCalls:1,views});
    await page.close();
  }
  assert.deepEqual(result.errors,[]);
  result.pass=true;
}finally{
  await writeFile(out+'/guard-reader.json',JSON.stringify(result,null,2));
  await browser.close();await new Promise(done=>server.httpServer.close(done));
}
