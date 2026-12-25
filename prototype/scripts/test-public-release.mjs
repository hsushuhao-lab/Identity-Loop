import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const base=process.argv[2]||'https://hsushuhao-lab.github.io/Identity-Loop/';
const out=process.argv[3]||'qa-results/public-release';
const expected=process.env.GITHUB_SHA;
assert(expected,'GITHUB_SHA must identify the release being verified');
await mkdir(out,{recursive:true});
const report={base,expected,method:'Public HTTPS production entry in fresh desktop and touch browser contexts; no QA query, chapter fixtures or world writes. Asset hashes are compared to this checkout.',assets:[],visits:[],errors:[]};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const normalizeText=bytes=>Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n'));
async function verifyPublicAssets(){
  const manifest=JSON.parse(await readFile('public/assets/asset-integrity.json','utf8'));
  const pending=[...manifest.records];
  await Promise.all(Array.from({length:4},async()=>{
    while(pending.length){
      const record=pending.shift(),url=new URL('assets/'+record.file,base);
      let bytes;
      for(let attempt=1;attempt<=3;attempt++){
        try{
          const response=await fetch(url,{signal:AbortSignal.timeout(120000)});assert(response.ok,url.href);
          bytes=Buffer.from(await response.arrayBuffer());break;
        }catch(error){if(attempt===3)throw new Error('Could not verify '+record.file,{cause:error});}
      }
      let compared=bytes,expectedBytes=record.bytes,expectedHash=record.sha256,comparison='exact-bytes';
      // Git's Windows checkout can use CRLF for JSON/glTF/license text, while
      // Pages builds on Linux use LF. Verify the manifest against either Git
      // line-ending representation, then compare canonical content. Binary
      // models, buffers and images must always match byte for byte.
      if(/\.(gltf|json|txt|md)$/.test(record.file)){
        const local=await readFile('public/assets/'+record.file),canonical=normalizeText(local);
        const variants=[local,canonical,Buffer.from(canonical.toString('utf8').replace(/\n/g,'\r\n'))];
        assert(variants.some(value=>value.length===record.bytes&&hash(value)===record.sha256),record.file+' source manifest');
        compared=normalizeText(bytes);expectedBytes=canonical.length;expectedHash=hash(canonical);comparison='utf8-lf';
      }
      assert.equal(compared.length,expectedBytes,record.file+' bytes');
      const sha256=hash(compared);assert.equal(sha256,expectedHash,record.file+' hash');
      report.assets.push({file:record.file,bytes:bytes.length,comparison,comparedBytes:compared.length,sha256});
    }
  }));
}

// Select a patch of floor the player can see and walk directly to. The nurse
// starts beside a counter and the 316 opening faces a closed door.
function visibleFloorTap(){
  const c=window.worldRouter.controller,before=c.position.toArray(),viewport=c.domElement.getBoundingClientRect();
  const ray=new c.clickRaycaster.constructor();
  for(const distance of [1.65,1.15])for(const angle of [0,.24,-.24,.48,-.48]){
    const dx=-Math.sin(c.yaw+angle)*distance,dz=-Math.cos(c.yaw+angle)*distance;
    const floor=c.supportedHeight(before[0]+dx,before[2]+dz);
    if(floor===null)continue;
    const point=c.position.clone().set(before[0]+dx,floor,before[2]+dz),ndc=point.clone().project(c.camera);
    const x=Math.round(viewport.left+(1+ndc.x)*viewport.width/2),y=Math.round(viewport.top+(1-ndc.y)*viewport.height/2);
    if(ndc.z<0||ndc.z>1||document.elementFromPoint(x,y)!==c.domElement)continue;
    let clear=true;
    for(let step=1;step<=16;step++){
      const sx=before[0]+dx*step/16,sz=before[2]+dz*step/16;
      if(c.checkCollision(sx,sz)||c.supportedHeight(sx,sz)===null){clear=false;break;}
    }
    if(!clear)continue;
    ray.setFromCamera({x:(x-viewport.left)*2/viewport.width-1,y:1-(y-viewport.top)*2/viewport.height},c.camera);
    const hit=ray.intersectObject(c.navigationRoot,true).find(h=>{
      for(let o=h.object;o;o=o.parent)if(!o.visible)return false;
      return [h.object.material].flat().some(m=>m?.visible&&(!m.transparent||m.opacity>.01));
    });
    if(hit&&c.walkables.includes(hit.object)&&hit.point.distanceTo(point)<.03)return {x,y,point:hit.point.toArray(),before};
  }
  return null;
}

async function checkFloorMovement(page,context){
  const touch=await context.newCDPSession(page);
  async function look(x,y){
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:330,y:325}]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{id:1,x,y}]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  await look(330,565);
  let tap;
  for(let turn=0;turn<8;turn++){
    tap=await page.evaluate(visibleFloorTap);
    if(tap)break;
    await look(65,325);
  }
  assert(tap,'no visible patch of directly reachable floor after turning');
  report.tapDestination=tap;
  await page.touchscreen.tap(tap.x,tap.y);
  await page.waitForFunction(({before,point})=>{
    const p=window.worldRouter.controller.position;
    return Math.hypot(before[0]-point[0],before[2]-point[2])-Math.hypot(p.x-point[0],p.z-point[2])>.3;
  },tap,{timeout:15000});
  return {tap,after:await page.evaluate(()=>window.worldRouter.controller.position.toArray())};
}

let browser;
try{
  const fingerprint=await fetch(new URL('build-info.json?verify='+expected,base),{signal:AbortSignal.timeout(30000)});
  assert(fingerprint.ok);report.build=await fingerprint.json();assert.equal(report.build.commit,expected);
  browser=await chromium.launch({channel:process.env.RELEASE_BROWSER||'chrome',headless:true,args:process.env.CI?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]});
  report.browser=browser.version();report.platform=process.platform;
  for(const mobile of [false,true]){
    const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
    const page=await context.newPage();
    const loading=new Set();
    page.on('request',request=>loading.add(request));
    for(const over of ['requestfinished','requestfailed'])page.on(over,request=>loading.delete(request));
    page.on('pageerror',error=>report.errors.push(error.message));
    page.on('console',message=>{if(message.type()==='error')report.errors.push(message.text());});
    page.on('response',response=>{if(response.status()>=400)report.errors.push(response.status()+' '+response.url());});
    page.on('requestfailed',request=>report.errors.push(request.url()+': '+request.failure()?.errorText));
    await page.goto(base,{waitUntil:'load',timeout:120000});
    assert.equal(await page.locator('meta[name="identity-loop-build"]').getAttribute('content'),expected);
    const restart=page.locator('#shift-restart');
    await restart.waitFor({state:'visible',timeout:120000});
    assert(await page.locator('#shift-continue').isDisabled());
    assert(await page.locator('#shift-review').isVisible());
    if(mobile)await restart.tap();else await restart.click();
    await page.waitForFunction(()=>window.worldRouter?.activeZoneInstance&&!document.getElementById('asset-loading-mask'),null,{timeout:120000});
    assert.equal(await page.evaluate(()=>typeof window.__storyQA),'undefined');
    assert.equal(await page.locator('#debug-zone-selector,[data-route-action]').count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const induction=page.locator('#shift-sheet');
    await induction.waitFor({state:'visible'});
    assert.equal(await induction.locator('li').count(),5);
    if(mobile)await induction.locator('button').tap();else await page.keyboard.press('e');
    await induction.waitFor({state:'detached'});
    // Any random ordinary opening may lead with dialogue before moving is enabled.
    const continueButton=page.locator(mobile?'#touch-continue':'#subtitle-next');
    let settled=0;
    for(let tick=0;tick<180&&settled<3;tick++){
      if(await continueButton.isVisible()){
        if(mobile)await continueButton.tap();else await page.keyboard.press('e');
      }
      const ready=await page.evaluate(()=>window.worldRouter.controller.enabled&&!window.worldRouter.controller.tapNavigationBlocked?.());
      settled=ready?settled+1:0;
      await page.waitForTimeout(500);
    }
    assert.equal(settled,3,'ordinary opening must finish through native dialogue controls');
    let mobileControls;
    if(mobile){
      await page.locator('#touch-objective').tap();await page.locator('#touch-objective').tap();
      let movement;
      try{
        movement=await checkFloorMovement(page,context);
      }catch(error){
        report.tapDiagnostic=await page.evaluate(()=>{
          const w=window.worldRouter,c=w.controller;
          return {zone:w.activeZoneId,position:c.position.toArray(),yaw:c.yaw,pitch:c.pitch,enabled:c.enabled,
            blocked:!!c.tapNavigationBlocked?.(),colliding:c.checkCollision(c.position.x,c.position.z),
            supportedHeight:c.supportedHeight(c.position.x,c.position.z),target:c.autoMoveTarget?.toArray(),
            focus:c.autoMoveFocus?.id,origin:c.autoMoveOrigin,dialogueVisible:document.querySelector('#touch-continue')?.getClientRects().length};
        });
        await page.screenshot({path:out+'/ordinary-tap-failure.png'});throw error;
      }
      await page.locator('#touch-objective').tap();await page.locator('#touch-objective').tap();
      assert.equal(await page.evaluate(()=>window.worldRouter.controller.autoMoveTarget),null);
      await page.locator('#touch-fullscreen').tap();await page.waitForFunction(()=>!!document.fullscreenElement);
      assert.equal(await page.locator('#touch-fullscreen').getAttribute('aria-pressed'),'true');
      await page.locator('#touch-fullscreen').tap();await page.waitForFunction(()=>!document.fullscreenElement);
      assert.equal(await page.locator('#touch-fullscreen').getAttribute('aria-pressed'),'false');
      mobileControls={nativeFloorTap:true,realTimeMovement:true,movement,uiCancel:true,nativeFullscreenEnterExit:true};
    }
    const visit=await page.evaluate(()=>({zone:window.worldRouter.activeZoneId,enabled:window.worldRouter.controller.enabled,position:window.worldRouter.controller.position.toArray(),resources:performance.getEntriesByType('resource').map(r=>r.name).filter(n=>n.includes('/assets/'))}));
    assert(visit.position.every(Number.isFinite));
    // Capture evidence separately from the interaction and startup deadlines.
    console.log('Ordinary controls verified',mobile?'touch':'desktop',visit.zone);
    await page.screenshot({path:`${out}/${mobile?'touch':'desktop'}-opening.png`,timeout:90000});
    report.visits.push({mobile,mobileControls,...visit});
    // Art for later floors streams in behind the opening. Let it land: closing the page would cut it off.
    for(let n=0;n<240&&loading.size;n++)await page.waitForTimeout(500);
    assert.deepEqual([...loading].map(request=>request.url()),[],'every background download comes to an end');
    await context.close();
  }
  assert.deepEqual(report.errors,[]);
  await verifyPublicAssets();
  report.verdict='PASS';
}catch(error){report.verdict='FAIL';report.failure=error.stack;process.exitCode=1;console.error(error);}
finally{await browser?.close();report.verifiedAt=new Date().toISOString();await writeFile(out+'/result.json',JSON.stringify(report,null,2));}
console.log('PUBLIC_RELEASE',report.verdict,'assets',report.assets.length,'production visits',report.visits.length);
