import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [source='dist', output='qa-results/wallpaper-orientation/current', mode='current'] = process.argv.slice(2);
await mkdir(output, {recursive:true});
const remote = /^https?:\/\//.test(source);
const server=remote ? null : await preview({build:{outDir:resolve(source)},preview:{host:'127.0.0.1',port:0}});
const base=remote ? source.replace(/\/?$/,'/') : 'http://127.0.0.1:'+server.httpServer.address().port+'/';
const launch=()=>chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let browser=await launch();
const result={build:source, shots:[], exposure:[], rooms:[], interactions:[], errors:[]};
const reports=()=>writeFile(resolve(output,'report.json'),JSON.stringify(result,null,2));
let page;
let requests=[];
async function start(mobile, identity) {
  const context=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1200,height:720},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
  page=await context.newPage();
  requests=[];
  page.on('response',response=>{
    if(response.url().includes('guard-rest-reservoir'))requests.push({status:response.status(),url:response.url()});
  });
  page.on('requestfailed',request=>{
    if(request.url().includes('guard-rest-reservoir'))requests.push({failure:request.failure()?.errorText,url:request.url()});
  });
  page.on('pageerror',e=>result.errors.push(e.message));
  if(mobile)await page.addInitScript(()=>Object.defineProperty(HTMLElement.prototype,'requestPointerLock',{value:undefined,configurable:true}));
  await page.goto(base+'?qa=story&identity='+identity,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector&&!window.__storyQA.identityRouteDirector.busy&&!document.querySelector('#asset-loading-mask'),null,{timeout:120000});
  if(!result.entry)result.entry=await page.locator('script[type="module"][src]').first().getAttribute('src');
  await page.evaluate(async ()=>{
    const q=window.__storyQA, d=q.identityRouteDirector, m=q.identityManager;
    // Keep input, motion, story and timers live. A static photograph needs a
    // single compositor frame at the player's actual graphics preset.
    const quality=q.qualitySettings,draw=quality.render.bind(quality);
    quality.render=()=>false;
    window.drawSurveyFrame=()=>{quality.lastRender=0;draw(performance.now());};
    q.uiManager.closeAllTransientOverlays(); q.uiManager.dialogueSequence=null;
    m.runSave.currentRouteStep=m.route.indexOf('M5'); m.runSave.currentMilestone='M5';m.save();
    await d.loadCurrentStep({forceLoad:true});
    q.uiManager.dialogueSequence=null;clearTimeout(q.uiManager.subtitleTimer);q.uiManager.subtitleEl.classList.remove('visible');
    q.controller.enabled=true;q.touchControls.refresh();
  });
  return context;
}

async function photograph(name,device) {
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{window.drawSurveyFrame();requestAnimationFrame(resolve);})));
  const file=device+'-'+name+'.png';
  const bytes=await page.screenshot({path:resolve(output,file)});
  const exposure=await page.evaluate(async png=>{
    const img=new Image();img.src='data:image/png;base64,'+png;await img.decode();
    const canvas=document.createElement('canvas');canvas.width=96;canvas.height=64;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(img,img.width*.12,img.height*.22,img.width*.76,img.height*.57,0,0,96,64);
    const pixels=ctx.getImageData(0,0,96,64).data,samples=[];
    for(let i=0;i<pixels.length;i+=4)samples.push(Math.round(.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2]));
    samples.sort((a,b)=>a-b);const at=q=>samples[Math.floor(samples.length*q)];
    return {median:at(.5),p05:at(.05),p95:at(.95),clipped:samples.filter(value=>value>=250).length/samples.length};
  },bytes.toString('base64'));
  result.exposure.push({file,...exposure});
  result.shots.push(file);
  if(mode!=='before-survey')assert(exposure.clipped<.08 && exposure.p95-exposure.p05>10,file+' lost image detail '+JSON.stringify(exposure));
}

async function walkRooms(device) {
  if(mode==='current'){
    try{
      await page.waitForFunction(()=>{
        const frame=window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('GuardReservoirPainting');
        return frame?.children.some(o=>o.material?.map?.name==='guard-rest-reservoir' && o.material.map.image?.width>1);
      },null,{timeout:45000,polling:100});
    }catch(error){
      result.paintingRequests=requests;
      result.paintingState=await page.evaluate(()=>{
        const q=window.__storyQA;
        const frame=q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('GuardReservoirPainting');
        return {zone:q.worldRouter.activeZoneId,textures:frame?.children.map(o=>[o.material?.map?.name,o.material?.map?.image?.width])};
      });
      throw error;
    }
  }
  for(const [code,x] of [['201',66],['202',74]]) {
    const area=await page.evaluate(({code,x})=>{
      const q=window.__storyQA,c=q.controller,z=q.worldRouter.activeZoneInstance;
      const area=z.roomAreas.find(r=>r.id===code);
      const ground=c.groundHeightAt(x,-1.94,0);
      if(ground===null||c.checkCollision(x,-1.94))throw Error('Unreachable entrance '+code);
      c.teleport(x,c.eyeHeight,-1.94);q.lookAt([x-.34,1.5,-6.8]);
      return {id:area.id,label:area.label,door:area.door,entrance:c.position.toArray()};
    },{code,x});
    await photograph(code+'-entrance',device);
    const inside=await page.evaluate(({code,x})=>{
      const q=window.__storyQA,c=q.controller;
      c.moveWithCollision(0,-4.18);c.camera.position.copy(c.position);
      if(Math.abs(c.position.z+6.12)>.01)throw Error('Doorway blocked '+code+' at '+c.position.toArray());
      q.lookAt([x,1.39,-9.75]);return c.position.toArray();
    },{code,x});
    result.rooms.push({...area,device,inside});
    await photograph(code+'-interior',device);
  }
}

// Each approach begins in the public corridor. Movement uses the production
// character radius, floor probe and collision handling through the room door.
async function aimAt(id, room) {
  return page.evaluate(({id,room})=>{
    const q=window.__storyQA,c=q.controller,z=q.worldRouter.activeZoneInstance;
    z.zoneGroup.updateWorldMatrix(true,true);
    const item=c.interactables.find(o=>o.userData?.id===id);
    if(!item?.userData.interactable)throw Error('Expected active target '+id);
    const center=item.getWorldPosition(c.position.clone());
    const doorX=room===201?66:74;
    const dy=id==='SECOND_2F_CCTV_ARCHIVE_WALL'?.43:0;
    const target=center.toArray();target[1]+=dy;
    // First along the front of the room and then to the wall; where a piece of furniture is in the way, the other way round.
    for(const alongFirst of [true,false])for(const r of [1.55,1.9,1.2,2.2,.9])for(const a of [0,.44,-.44,.88,-.88,1.36,-1.36,2,-2]) {
      const x=center.x+r*Math.sin(a),zEnd=center.z+r*Math.cos(a);
      if(zEnd>=-4.9 || zEnd<=-10.02 || Math.abs(x-doorX)>3.62)continue;
      c.teleport(doorX,c.eyeHeight,-1.94);
      c.moveWithCollision(0,-4.18);
      if(alongFirst){c.moveWithCollision(x-c.position.x,0);c.moveWithCollision(0,zEnd-c.position.z);}else{c.moveWithCollision(0,zEnd-c.position.z);c.moveWithCollision(x-c.position.x,0);}
      if(Math.hypot(c.position.x-x,c.position.z-zEnd)>.04)continue;
      c.camera.position.copy(c.position);
      const look=q.lookAt(target);
      if(look.current===id)return {id,room,eye:look.position,target,label:item.userData.label,distance:center.distanceTo(c.position)};
    }
    throw Error('No reachable, selectable approach '+id+' at '+center.toArray());
  },{id,room});
}
async function use(device, selector) {
  if(selector)return device==='mobile'?page.locator(selector).tap():page.locator(selector).click();
  if(device==='mobile')await page.locator('#touch-interact').tap();
  else await page.keyboard.press('e');
}
async function readDialogue(device){
  // When nothing answers, say what the game was doing: a press that is lost cannot be told from one that is slow otherwise.
  // The game answers a key two frames later. A machine without a graphics card can take seconds over one frame, so there the
  // answer is owed within thirty frames; everywhere else within seven seconds.
  const from=await page.evaluate(()=>{const f=window.__drawn??={n:0};if(!f.on){f.on=true;const next=()=>{f.n++;requestAnimationFrame(next);};requestAnimationFrame(next);}return {n:f.n,at:performance.now()};});
  await page.waitForFunction(from=>{
    if(window.__storyQA.uiManager.dialogueSequence)return true;
    const frames=window.__drawn.n-from.n,ms=performance.now()-from.at;if(ms>7000&&frames>30)throw Error(`No answer in ${Math.round(ms)} ms, ${frames} frames`);return false;
  },from,{timeout:60000}).catch(async error=>{
    const state=await page.evaluate(()=>{const q=window.__storyQA,d=q.identityRouteDirector,s=q.nightScareDirector,aim=q.controller.currentInteractable;return {enabled:q.controller.enabled,aim:aim?.userData?.id??aim?.id??null,busy:d.busy,hunting:!!d.hunting,awaitingZone:!!d.awaitingZone,beat:d.beatIndex,scare:s?.active?.type??s?.active?.id??!!s?.active,threat:q.nightThreatDirector?.activeThreat?.type??null,open:[...document.querySelectorAll('.active,dialog[open]')].map(n=>n.id||n.className).slice(0,8),said:document.getElementById('subtitle-text')?.innerText.slice(0,60)};}).catch(()=>null);
    throw new Error(error.message+' '+JSON.stringify(state));
  });
  const lines=[],waiting=()=>page.evaluate(()=>({line:!!window.__storyQA.uiManager.dialogueSequence,card:document.getElementById('story-choice-modal').classList.contains('active'),busy:window.__storyQA.identityRouteDirector.busy}));
  for(let n=0,now=await waiting();n<400&&(now.line||now.card||now.busy);n++,now=await waiting()){
    if(now.line){
      lines.push(await page.locator('#subtitle-text').innerText());
      if(device==='mobile')await use(device,'#touch-continue');else await page.keyboard.press('e');
    }else if(now.card)await use(device,'#btn-story-secondary');
    else await page.waitForTimeout(60);
  }
  return lines;
}
async function readDocument(device,id,room) {
  const approach=await aimAt(id,room);
  await use(device);
  await page.waitForSelector('#archive-modal.active',{timeout:7000});
  const title=await page.locator('#archive-document-title').innerText();
  const pages=[await page.locator('#archive-document-page').innerText()];
  while(await page.locator('#btn-archive-next').isEnabled()){
    await use(device,'#btn-archive-next');pages.push(await page.locator('#archive-document-page').innerText());
  }
  assert(pages.join('\n\n').split('\n\n').length>=2 && pages.every(p=>p.trim().length>=8),title);
  await use(device,'#btn-close-archive');
  await page.waitForFunction(mobile=>window.__storyQA.controller.enabled&&(mobile||document.pointerLockElement===window.__storyQA.controller.domElement),device==='mobile');
  result.interactions.push({device,...approach,title,pages});
}
async function playRooms(device) {
  await readDocument(device,'SECOND_2F_CCTV_ARCHIVE_WALL',202);
  for(const [room,id,needle] of [[201,'LI_GUARD_LOUNGE_CCTV_CLUE','帶子'],[202,'SECOND_2F_CCTV_DESK','鏡頭']]){
    const approach=await aimAt(id,room);
    await use(device);
    const lines=await readDialogue(device);
    assert(lines.some(l=>l.includes(needle)),id+' '+lines.join(' '));
    result.interactions.push({device,...approach,lines});
  }
}
async function playBound(device,identity,beat,id,room,needle) {
  const context=await start(device==='mobile',identity);
  try{
    if(beat)await page.evaluate(async beat=>{
      const q=window.__storyQA;q.identityRouteDirector.beatIndex=beat;
      await q.identityRouteDirector.placeBeat({forceLoad:true});
    },beat);
    const approach=await aimAt(id,room);
    await use(device);
    const lines=await readDialogue(device);
    assert(lines.some(line=>needle.test(line)),id+' '+lines.join(' '));
    result.interactions.push({device,...approach,lines});
  }finally{await context.close();}
}

const furnishingViews={
  ward_service_annex:{eye:[-2.3,6.3],aim:[-5.88,1.55,5.7]},
  b2_archive:{eye:[-1.97,-.77],aim:[-2.95,1.32,1.82]},
  b1_dispatch_hub:{eye:[6.96,-14.35],aim:[8.80,1.50,-13.75]},
  first_campus_4f:{eye:[-3.15,1.35],aim:[-3.15,1.62,.13]},
  first_campus_1f:{eye:[12.45,-.76],aim:[15.25,1.65,-.72]},
  skybridge:{eye:[6.08,.15],aim:[6.95,.68,1.68]}
};

async function observeSurveyControls(){
  await page.evaluate(()=>{
    const q=window.__storyQA,c=q.controller;
    const element=e=>e?.id||e?.tagName||null;
    const state=()=>({
      at:Math.round(performance.now()),zone:q.worldRouter.activeZoneId,activeElement:element(document.activeElement),
      focus:document.hasFocus(),visibility:document.visibilityState,lock:element(document.pointerLockElement),
      enabled:c.enabled,locked:c.isLocked,pointerTarget:element(c.domElement),touchMode:c.touchMode,
      eye:c.position.toArray(),yaw:c.yaw,pitch:c.pitch,target:c.currentInteractable?.id,
      overlays:[...document.querySelectorAll('.modal-overlay.active,.cutscene-overlay.active,#identity-loop-panel.visible,#quality-settings[open],#asset-loading-mask')].map(element),
      step:q.identityRouteDirector.step,beat:q.identityRouteDirector.beatIndex,busy:q.identityRouteDirector.busy,
      dialogue:!!q.uiManager.dialogueSequence,cinematic:q.cinematicDirector.activeId,
      subtitle:q.uiManager.subtitleEl?.classList.contains('visible')?document.querySelector('#subtitle-text')?.textContent:null
    });
    const events=[];
    window.surveyControlTrace={state,events};
    const record=(event,details)=>{events.push({event,...details,...state()});if(events.length>24)events.shift();};
    document.addEventListener('keydown',e=>{
      if(e.code==='KeyE'&&e.isTrusted)record('press E');
    },true);
    const reader=document.getElementById('archive-modal');
    new MutationObserver(()=>{
      if(reader.classList.contains('active')&&reader.checkVisibility({visibilityProperty:true})){
        record('reader visible');
      }
    }).observe(reader,{attributeFilter:['class']});
    document.addEventListener('pointerlockchange',()=>record('pointerlockchange'));
    document.addEventListener('pointerlockerror',()=>record('pointerlockerror'));
    document.addEventListener('click',e=>record('click',{clicked:element(e.target),x:e.clientX,y:e.clientY,trusted:e.isTrusted}),true);
    const request=c.domElement.requestPointerLock;
    c.domElement.requestPointerLock=function(...args){
      const pending=request.apply(this,args);
      pending?.catch(error=>record('requestPointerLock rejected',{reason:error.name+': '+error.message}));
      return pending;
    };
  });
}

async function inspectFurnishing(id,diagnostic){
  await page.evaluate(()=>{window.surveyControlTrace.events.length=0;});
  const checkpoint=async label=>{
    diagnostic.stage=label;
    if(id==='NIGHT_FURNISHING_phantom_6f_0')diagnostic.steps.push({label,...await page.evaluate(()=>window.surveyControlTrace.state())});
  };
  await checkpoint('find and aim at furniture');
  const {eye,expectedTitle,expectedBody}=await page.evaluate(id=>{
    const q=window.__storyQA,c=q.controller,item=c.interactables.find(o=>o.userData?.id===id);
    if(document.querySelector('#archive-modal.active'))throw Error('Previous document still open before '+id);
    for(const [radius,offset] of [[1.55,0],[1.2,-.6],[1.8,.7],[2.1,0],[.95,.5],[.85,-.65]]){
      const eye=item.localToWorld(c.position.clone().set(offset,c.eyeHeight,radius));
      if(c.groundHeightAt(eye.x,eye.z,0)===null||c.checkCollision(eye.x,eye.z))continue;
      c.teleport(eye.x,c.eyeHeight,eye.z);
      for(const h of [1.36,.95,.50,.70,1.58]){
        const aim=item.localToWorld(c.position.clone().set(0,h,.16));
        if(q.lookAt(aim.toArray()).current===id){
          return {eye:c.position.toArray(),expectedTitle:item.userData.documentTitle,expectedBody:item.userData.pages[0]};
        }
      }
    }
    throw Error('No visible selectable face '+id);
  },id);
  await checkpoint('press E and open document');
  await use('desktop');
  // This reader opens synchronously on E. Measure its visibility transition
  // in the page so a delayed Playwright selector query cannot mask it.
  const events=await page.evaluate(()=>window.surveyControlTrace.events);
  const press=events.find(e=>e.event==='press E'),opened=events.find(e=>e.event==='reader visible');
  assert.equal(press?.target,id);
  assert.equal(opened?.target,id);
  const openMs=opened.at-press.at;
  assert(openMs>=0&&openMs<=7000,id+' reader took '+openMs+'ms');
  assert(await page.locator('#archive-modal.active').isVisible(),id+' reader closed prematurely');
  const title=await page.locator('#archive-document-title').innerText(),body=await page.locator('#archive-document-page').innerText();
  assert.equal(title,expectedTitle,id);
  assert.equal(body,expectedBody,id);
  assert(body.length>=8,id);
  await checkpoint('click close document');
  await use('desktop','#btn-close-archive');
  await checkpoint('wait for document to close');
  await page.waitForSelector('#archive-modal.active',{state:'hidden'});
  await checkpoint('wait for player input to resume');
  await page.waitForFunction(()=>window.__storyQA.controller.enabled);
  // A browser can require a fresh gesture to lock the pointer after closing
  // two readers in quick succession. Verify the ordinary click-to-look path.
  const relocked=await page.waitForFunction(()=>document.pointerLockElement===window.__storyQA.controller.domElement,
    null,{timeout:1500}).then(()=>true,()=>false);
  if(!relocked){
    await checkpoint('click canvas to restore mouse look');
    await page.locator('#canvas-container canvas').click({position:{x:160,y:225}});
    await checkpoint('wait for pointer lock after canvas click');
    await page.waitForFunction(()=>document.pointerLockElement===window.__storyQA.controller.domElement);
  }
  let resumedInput;
  if(id==='NIGHT_FURNISHING_phantom_6f_0'){
    await checkpoint('walk away from the reader with S');
    const origin=await page.evaluate(()=>window.__storyQA.controller.position.toArray());
    await page.keyboard.down('s');
    try{
      await page.waitForFunction(([x,,z])=>{
        const eye=window.__storyQA.controller.position;return Math.hypot(eye.x-x,eye.z-z)>.06;
      },origin,{timeout:5000});
    }finally{await page.keyboard.up('s');}
    await checkpoint('check restored mouse lock after walking');
    const state=await page.evaluate(()=>window.surveyControlTrace.state());
    assert(state.locked&&state.lock==='CANVAS','mouse capture must still belong to the canvas after walking');
    resumedInput={from:origin,to:state.eye,locked:state.locked};
  }
  return {id,eye,title,body,openMs,clickedCanvasToResume:!relocked,resumedInput};
}

async function surveyZones(before) {
  let context=await start(false,'LI');
  let sessionReads=0;
  try {
    if(!before)await observeSurveyControls();
    const zones=await page.evaluate(()=>Object.keys(window.__storyQA.worldRouter.zones));
    result.zones={};
    for(const zone of zones){
      // Fast survey jumps can close five papers before Chromium renews its
      // pointer-lock allowance. Use a fresh session before reaching that cap.
      if(!before&&sessionReads>=4){
        await context.close();
        await browser.close();
        browser=await launch();
        context=await start(false,'LI');
        await observeSurveyControls();
        sessionReads=0;
      }
      const view=furnishingViews[zone];
      if(before&&!view)continue;
      const inspected=await page.evaluate(async({zone,view})=>{
        const q=window.__storyQA,c=q.controller;await q.prefetch({zoneId:zone});q.load(zone);
        const root=q.worldRouter.activeZoneInstance.zoneGroup;
        root.updateMatrixWorld(true);
        const props=[],styles={},documents=[],all=c.interactables;
        let invalidWalls=0,glassPanes=0,uvError=0;
        root.traverseVisible(o=>{
          if(o.userData.furnishingKind)props.push({name:o.name,kind:o.userData.furnishingKind,position:o.getWorldPosition(c.position.clone()).toArray()});
          // Measured, not read from the shape's parameters: the viewing platform's door is cut out of one pane.
          const pane=zone==='skybridge'&&o.geometry?.attributes?.position&&(o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox));
          if(pane&&Math.abs(pane.max.x-pane.min.x-60)<.01&&Math.abs(pane.max.y-pane.min.y-1.8)<.01){
            if(o.userData.wallpaper||!o.material.transparent)throw Error('Opaque bridge window');
            glassPanes++;
          }
          if(o.userData.wallpaper){
            const m=Array.isArray(o.material)?o.material:[o.material];
            for(const mat of m.filter(m=>m?.userData.wallpaperStyle)){
              const style=mat.userData.wallpaperStyle;styles[style]=(styles[style]||0)+1;
              if(mat.transparent||!mat.map||!o.geometry.attributes.uv)invalidWalls++;
            }
            const g=o.geometry,{position,normal,uv}=g.attributes,point=c.position.clone(),n=point.clone();
            for(const group of g.groups){
              const material=Array.isArray(o.material)?o.material[group.materialIndex]:o.material;
              if(!material?.userData.wallpaperStyle)continue;
              for(let j=group.start;j<group.start+group.count;j++){
                const i=g.index?g.index.getX(j):j;
                n.fromBufferAttribute(normal,i).transformDirection(o.matrixWorld);
                if(Math.abs(n.y)>.7)continue;
                point.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
                const tangent=Math.abs(n.x)>Math.abs(n.z)?-Math.sign(n.x)*point.z:Math.sign(n.z)*point.x;
                uvError=Math.max(uvError,Math.abs(point.y-uv.getY(i)*.64),Math.abs(tangent-uv.getX(i)*.64));
              }
            }
          }
        });
        for(const item of all)if(item.userData?.id?.startsWith('NIGHT_FURNISHING_'))documents.push(item.userData.id);
        let eye,clearSight;
        if(view){
          const [x,z]=view.eye;c.teleport(x,c.eyeHeight,z);q.lookAt(view.aim);
          if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)throw Error('Unsupported survey eye '+zone+' '+view.eye);
          eye=c.position.toArray();
          // Sample the old sign face, including its corners. Earlier builds
          // left the poster selectable while covering its bottom half.
          const poster=root.getObjectByName('EraPosterFace/poster_01_restraint_sop');
          const notice=root.getObjectByName('WallSound_Notice');
          const target=zone==='first_campus_4f'?poster:zone==='ward_service_annex'?notice:null;
          if(target){
            const box=c.colliders[0].clone().setFromObject(target),center=box.getCenter(c.position.clone());
            const span=box.getSize(center.clone()),ray=new c.raycaster.constructor();
            const face=span.x<span.z?'x':'z',along=face==='x'?'z':'x',front=c.position[face]<center[face]?-1:1;
            clearSight=[];
            for(const dz of [-.42,0,.42])for(const dy of [-.4,0,.4]){
              const point=center.clone();point[face]+=front*(span[face]/2+.002);point[along]+=dz*span[along];point.y+=dy*span.y;
              ray.set(c.position,point.clone().sub(c.position).normalize());ray.far=c.position.distanceTo(point);
              const blocked=ray.intersectObject(root,true).find(hit=>{
                for(let a=hit.object;a;a=a.parent)if(a.userData.furnishingKind)return true;
                return false;
              });
              const projected=point.clone().project(c.camera);
              clearSight.push({blocked:!!blocked,inView:Math.abs(projected.x)<1&&Math.abs(projected.y)<1&&projected.z<1});
            }
          }
        }
        return {props,styles,invalidWalls,glassPanes,uvError,documents,eye,clearSight};
      },{zone,view});
      result.zones[zone]=inspected;
      if(view)await photograph(zone,'desktop');
      if(!before){
        assert(inspected.props.length>0&&Object.keys(inspected.styles).length>0,zone+' needs furnishings and wallpaper');
        assert(inspected.uvError<.001 && !inspected.invalidWalls,zone+' wallpaper projection '+inspected.uvError);
        if(zone==='skybridge')assert.equal(inspected.glassPanes,2);
        if(zone==='second_campus_2f')assert(inspected.styles.linen&&inspected.styles.clinic);
        if(['first_campus_4f','ward_service_annex'].includes(zone)){
          assert(inspected.clearSight?.length===9&&inspected.clearSight.every(s=>!s.blocked&&s.inView),zone+' sign not fully visible from the survey viewpoint');
        }
        for(const id of inspected.documents){
          sessionReads++;
          const diagnostic={id,zone,steps:[]};
          try{result.interactions.push(await inspectFurnishing(id,diagnostic));}
          catch(error){
            // Isolate the next zone from any reader left open by this failure.
            sessionReads=4;
            result.errors.push(zone+' '+id+' ['+diagnostic.stage+']: '+error.message);
            diagnostic.error=error.message;
            diagnostic.browser=await page.evaluate(()=>({state:window.surveyControlTrace.state(),events:window.surveyControlTrace.events.slice()}));
            const file=resolve(output,id+'-failure.json');
            await writeFile(file,JSON.stringify(diagnostic,null,2));
            await page.evaluate(()=>window.drawSurveyFrame());
            await page.screenshot({path:resolve(output,id+'-failure.png')});
            const failed=diagnostic.browser.state;
            if(zone==='phantom_6f'&&failed.enabled&&!failed.overlays.length){
              // Preserve the original failure, then check whether keyboard
              // movement is independently available while mouse look is lost.
              await page.keyboard.down('s');
              try{
                diagnostic.walkedAfterFailure=await page.waitForFunction(([x,,z])=>{
                  const eye=window.__storyQA.controller.position;return Math.hypot(eye.x-x,eye.z-z)>.06;
                },failed.eye,{timeout:1500}).then(()=>true,()=>false);
              }finally{await page.keyboard.up('s');}
              diagnostic.afterWalk=await page.evaluate(()=>window.surveyControlTrace.state());
              await writeFile(file,JSON.stringify(diagnostic,null,2));
            }
          }
        }
      }
      await reports();
    }
  }finally{await context.close();}
}

try {
  if(mode==='survey'||mode==='before-survey'){
    await surveyZones(mode==='before-survey');
  }else{
    for (const device of ['desktop','mobile']){
      const context=await start(device==='mobile','LI');
      await walkRooms(device);
      await playRooms(device);
      await reports();
      await context.close();
      await playBound(device,'ZHOU',0,'MEMORY_M5_GUARD_REST_LOG',201,/夜班照片/);
      await playBound(device,'ZHANG',0,'SECOND_2F_CCTV_DESK',202,/天橋/);
    }
  }
  assert.deepEqual(result.errors,[]);
} catch(error){
  result.errors.push(error.stack);throw error;
} finally{
  await reports();await browser.close();
  if(server)await new Promise(resolve=>server.httpServer.close(resolve));
}
