import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium, request} from 'playwright';
import {preview} from 'vite';

const source = process.argv[2] || 'dist';
const remote = /^https?:\/\//i.test(source);
const output = resolve(process.argv[3] || 'qa-results/wheelchair-play/current');
const reference = process.argv[4] && JSON.parse(await readFile(process.argv[4], 'utf8'));
await mkdir(output, {recursive: true});
const server = remote ? null : await preview({build: {outDir: resolve(source)}, preview: {port: 0, host: '127.0.0.1'}});
const base = remote ? source.replace(/\/?$/, '/') : 'http://127.0.0.1:' + server.httpServer.address().port + '/';
const url = base + '?qa=story';
const http = await request.newContext();
async function servedText(url) {
  const response = await http.get(url);
  assert(response.ok(), response.status() + ' ' + url);
  return response.text();
}
const html = await servedText(base);
const script = html.match(/<script\b(?=[^>]*\btype=["']module["'])[^>]*\bsrc=["']([^"']+)["']/i);
assert(script, 'No production module script on ' + base);
const entryUrl = new URL(script[1],base);
const entry = entryUrl.pathname.split('/').pop(), bundle = await servedText(entryUrl.href);
await http.dispose();
const loop = bundle.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)?.[1];
assert(loop, 'Expected production animation loop');
const report = {base,entry, method: 'Served production bundle, software WebGL. QA fixtures jump to M2 or CHEN M4 beat 7 and place an eye-height camera on supported floor outside colliders. Native keyboard or emulated touch operates production prompts, dialogue and push buttons. Refresh and room reconstruction read earned state. Screenshots draw game frames on demand; these are not performance measurements.', cases: {}, failures: [], errors: []};
const save = () => writeFile(output + '/results.json', JSON.stringify(report, null, 2));
const browser = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
let page;

async function start(mobile, identity) {
  const context = await browser.newContext({viewport: mobile ? {width:390,height:844} : {width:1120,height:720}, hasTouch:mobile, isMobile:mobile, deviceScaleFactor:1});
  page = await context.newPage();
  page.on('pageerror', error => report.errors.push({identity,device:mobile?'mobile':'desktop',url:page.url(),message:error.message,stack:error.stack}));
  await page.addInitScript(({loop,mobile}) => {
    const raf = requestAnimationFrame.bind(window);
    window.requestAnimationFrame = fn => {
      if (fn.name !== loop) return raf(fn);
      window.__chairFrame = fn;
      return 0;
    };
    if (mobile) Object.defineProperty(HTMLElement.prototype, 'requestPointerLock', {value:undefined, configurable:true});
  }, {loop,mobile});
  await page.goto(url + '&identity=' + identity, {timeout:120000});
  await ready();
  const actual=await page.locator('script[type="module"][src]').first().getAttribute('src');
  assert.equal(new URL(actual,base).href,entryUrl.href,'The entry changed while testing');
  return context;
}
// The shift opens on a scene of its own, so the director is still busy here; checkpoint() leaves it.
async function ready() {
  await page.waitForFunction(() => window.__storyQA?.identityRouteDirector?.step && !!window.__storyQA.worldRouter.activeZoneInstance && !document.getElementById('asset-loading-mask'), null, {timeout:120000});
}
async function checkpoint(story) {
  await page.evaluate(async story => {
    const q = window.__storyQA, d = q.identityRouteDirector, m = q.identityManager;
    d.removeInteractionTarget(); q.uiManager.closeAllTransientOverlays(); q.uiManager.dialogueSequence = null; q.uiManager.closeStoryChoice(false);
    clearTimeout(q.uiManager.subtitleTimer); q.uiManager.subtitleEl.classList.remove('visible');
    const step = story ? 'M4' : 'M2';
    m.runSave.currentRouteStep = m.route.indexOf(step); m.runSave.currentMilestone = step; m.save();
    d.busy = false;
    await d.loadCurrentStep({forceLoad:true});
    if (story) { d.beatIndex = 3; await d.placeBeat({forceLoad:true}); }
    q.uiManager.dialogueSequence=null;
    clearTimeout(q.uiManager.subtitleTimer); q.uiManager.subtitleEl.classList.remove('visible');
    q.controller.enabled = true;
    q.touchControls.refresh();
  }, story);
}
async function pose(id, angle, fixed, closeup=false) {
  return page.evaluate(({id,angle,fixed,closeup}) => {
    const q = window.__storyQA, c = q.controller, z = q.worldRouter.activeZoneInstance;
    const root = id === 'CHEN_WHEELCHAIR' ? z.chenWheelchair : z.hospitalSystems.wheelchair;
    const origin = root.getWorldPosition(c.position.clone());
    z.zoneGroup.updateMatrixWorld(true);
    const center = origin.clone(); center.y += .57;
    const candidates = [];
    if (fixed) candidates.push(fixed);
    else for (const r of (closeup?[1.15,1.3,1.45]:[1.75,1.45,2.05,1.18])) for (const offset of [0,.18,-.18,.38,-.38,.62,-.62,.8,-.8,.99,-.99,1.15,-1.15]) {
      const a = angle + offset;
      candidates.push([origin.x + r*Math.cos(a), c.eyeHeight, origin.z + r*Math.sin(a)]);
    }
    const ray = new c.raycaster.constructor();
    function visibleSurface(hit) {
      const o = hit.object;
      for (let n=o;n;n=n.parent) if (!n.visible) return false;
      const materials = Array.isArray(o.material) ? o.material : [o.material];
      return materials.some(m => m && m.opacity > .45);
    }
    for (const stand of candidates) {
      c.teleport(...stand);
      if (c.checkCollision(stand[0],stand[2]) || c.supportedHeight(stand[0],stand[2]) === null) continue;
      q.lookAt(center.toArray());
      const screenRight = c.position.clone().set(1,0,0).applyQuaternion(c.camera.quaternion);
      const hits = [];
      for (const height of [.60,.82,.42,.23,.99]) for (const side of [0,.20,-.20,.32,-.32]) {
        const target = origin.clone().addScaledVector(screenRight,side); target.y = origin.y + height;
        const direction = target.clone().sub(c.position);
        ray.set(c.position,direction.normalize()); ray.far = 3.4;
        const hit = ray.intersectObject(z.zoneGroup,true).find(visibleSurface);
        let belongs = false;
        for (let n=hit?.object;n;n=n.parent) if (n === root) belongs = true;
        if (!belongs) continue;
        const aim = hit.point.toArray();
        hits.push({aim, part:hit.object.name || hit.object.geometry.type, selected:q.lookAt(aim).current});
      }
      const picked = hits.find(hit => hit.selected === id);
      if (picked && hits.length>=7) {
        ray.set(c.position,center.clone().sub(c.position).normalize()); ray.far=c.position.distanceTo(center);
        const front=ray.intersectObject(z.zoneGroup,true).find(visibleSurface);
        let clear=!front;
        for(let n=front?.object;n;n=n.parent) if(n===root)clear=true;
        if(!clear)continue;
        q.lookAt(center.toArray());
        return {stand,center:center.toArray(),aim:picked.aim,hits};
      }
    }
    throw Error('No exposed selectable wheelchair from bearing ' + angle + ' (' + id + ')');
  }, {id,angle,fixed,closeup});
}
async function shot(name) {
  await page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    window.__storyQA.qualitySettings.lastRender = 0; window.__chairFrame();
  });
  await page.screenshot({path:output + '/' + name + '.png'});
}
async function snapshot(story) {
  return page.evaluate(story => {
    const q=window.__storyQA, c=q.controller, z=q.worldRouter.activeZoneInstance;
    const chair=story ? z.chenWheelchair : z.hospitalSystems.wheelchair;
    const hit=story ? z.chenWheelchairHit : chair;
    const pos=chair.position.toArray(), bounds=story ? z.chenWheelchairCollider : z.hospitalSystems.collider;
    const contacts=[];
    chair.updateWorldMatrix(true,true);
    chair.traverse(mesh=>{
      const g=mesh.geometry;
      if(!g || g.type!=='TorusGeometry' && !/^Wheelchair_(Rear|Caster)(Left|Right)$/.test(mesh.name)) return;
      const point=c.position.clone(), vertices=g.attributes.position;
      let lowest=Infinity, foot;
      for(let i=0;i<vertices.count;i++){
        point.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld);
        if(point.y<lowest){lowest=point.y;foot=point.clone();}
      }
      const ground=c.groundHeightAt(foot.x,foot.z,0);
      contacts.push({name:mesh.name || g.type,foot:foot.toArray(),ground,gap:ground===null?null:lowest-ground,spin:mesh.rotation.x});
    });
    return {position:pos,yaw:chair.rotation.y,visible:chair.visible,enabled:hit.userData.interactable,
      contacts,collider:bounds && [bounds.min.toArray(),bounds.max.toArray()],
      pad:q.hospitalSimulation.data.wheelchairPad,pushed:q.gameState.getFlag('CHEN_WHEELCHAIR_PUSHED')===true,
      step:q.identityRouteDirector.step,beat:q.identityRouteDirector.beatIndex,
      occupied:c.checkCollision(pos[0],pos[2]),
      coat:q.identityManager.runSave.story?.flags?.CHEN_M4_COAT,
      evidence:!!q.identityManager.runSave.evidence['route:M4:3']};
  }, story);
}
async function watchMotion(story) {
  await page.evaluate(story=>{
    const q=window.__storyQA, c=q.controller, z=q.worldRouter.activeZoneInstance;
    const chair=story?z.chenWheelchair:z.hospitalSystems.wheelchair;
    const start=chair.position.clone(), axis=story?'x':'z', endpoint=story?-2:-1.4;
    const trace=[];
    let nextFrame;
    window.__stopWheelchairMotion=()=>{cancelAnimationFrame(nextFrame);return trace;};
    const sample=()=>{
      const slide=chair.position[axis]-start[axis], self=story?z.chenWheelchairCollider:z.hospitalSystems.collider;
      const prior=trace.at(-1);
      if(!prior || Math.abs(slide-prior.slide)>.035 || (slide===endpoint && prior.slide!==endpoint)){
        chair.updateWorldMatrix(true,true);
        const obstacles=z.colliders.filter(b=>b!==self && b.max.y>.08 && b.min.y<1.2);
        const walls=new Set(), point=c.position.clone(), worldBox=z.colliders[0].clone();
        let throughPlayer=false;
        chair.traverse(o=>{
          if(!o.isMesh || o.isInstancedMesh || (o.material.opacity??1)<.45) return;
          o.geometry.computeBoundingBox();worldBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
          const nearby=obstacles.filter(b=>b.intersectsBox(worldBox));
          const overlapsPlayer=c.position.x+c.playerRadius>worldBox.min.x && c.position.x-c.playerRadius<worldBox.max.x && c.position.z+c.playerRadius>worldBox.min.z && c.position.z-c.playerRadius<worldBox.max.z;
          if(!nearby.length && !overlapsPlayer)return;
          const vertices=o.geometry.attributes.position;
          for(let i=0;i<vertices.count;i++){
            point.fromBufferAttribute(vertices,i).applyMatrix4(o.matrixWorld);
            if(point.y<.025) continue;
            if(overlapsPlayer && Math.hypot(c.position.x-point.x,c.position.z-point.z)<c.playerRadius-.02)throughPlayer=true;
            for(const b of nearby) if(['x','y','z'].every(k=>point[k]>b.min[k]+.015 && point[k]<b.max[k]-.015)) walls.add(z.colliders.indexOf(b));
          }
        });
        trace.push({slide,spin:chair.getObjectByName('Wheelchair_RearLeft')?.rotation.x,throughPlayer,walls:[...walls],
          collider:self && [self.min[axis],self.max[axis]]});
      }
      if(Math.abs(endpoint-slide)>.001)nextFrame=requestAnimationFrame(sample);
    };
    sample();
  },story);
}
async function check(caseName, pass, message) {
  if (!pass) report.failures.push(caseName + ': ' + message);
  await save();
}
async function run(mobile, story) {
  const name = (mobile?'mobile':'desktop') + '-' + (story?'chen':'equipment');
  const id = story ? 'CHEN_WHEELCHAIR' : 'HOSPITAL_WHEELCHAIR';
  const zone = story ? 'second_campus_5f' : 'first_campus_4f';
  const context = await start(mobile, story?'CHEN':'LI');
  const rec = report.cases[name] = {views:{}};
  try {
    await checkpoint(story);
    rec.before = await snapshot(story);
    await check(name,rec.before.contacts.length===4 && rec.before.contacts.every(p=>p.gap!==null&&Math.abs(p.gap)<.012),'four tires must touch walkable floor within 12 mm');
    for (const [view,angle] of Object.entries({front:-Math.PI/2,side:Math.PI,back:Math.PI/2})) {
      const v = await pose(id,angle-rec.before.yaw);
      rec.views[view] = v; await save();
      await shot(name + '-' + view);
      await check(name,v.hits.every(h=>h.selected===id),view+' has visible wheelchair surfaces that the reticle misses');
      if(mobile){
        // The center also hosts the touch action button. Tap visible upholstery
        // or frame pixels on the actual canvas without moving the camera.
        const contact=await page.evaluate(hits=>{
          const c=window.__storyQA.controller,canvas=c.domElement,r=canvas.getBoundingClientRect();
          const points=hits.map(h=>{
            const p=c.position.clone().fromArray(h.aim).project(c.camera);
            const x=Math.round(r.x+(p.x+1)*r.width/2),y=Math.round(r.y+(1-p.y)*r.height/2);
            return {x,y,part:h.part,canvas:document.elementFromPoint(x,y)===canvas};
          });
          return points.find(p=>p.canvas&&p.part.includes('Sling')) || points.find(p=>p.canvas);
        },v.hits);
        assert(contact,view+' has no exposed touchable canvas pixels on the wheelchair');
        v.nativeTap=contact;
        const point=[contact.x,contact.y];
        await page.touchscreen.tap(...point);
        const touch=await page.evaluate(([x,y])=>{
          const q=window.__storyQA,c=q.controller,id=c.autoMoveFocus?.id;
          const surface=document.elementFromPoint(x,y);
          const state={id:id??null,enabled:c.enabled,modal:q.touchControls.blocked(),dialogue:!!q.uiManager.dialogueSequence,
            reticle:c.currentInteractable?.id,element:surface?.id||surface?.tagName,subtitle:document.querySelector('#subtitle-text')?.textContent};
          c.cancelAutoMove();return state;
        },point);
        v.touchFocus=touch.id;
        if(!touch.id)v.touchDiagnostics=touch;
        await check(name,v.touchFocus===id,view+' native canvas tap failed to select the visible wheelchair');
      }
    }
    if(reference){
      const original=reference.cases[name].views.side;
      await pose(id,Math.PI,original.stand);
      await shot(name+'-same-world');
    }
    if(!mobile){
      rec.detail=await pose(id,-3*Math.PI/4-rec.before.yaw,null,true);
      await shot(name+'-detail');
    }
    const aimAt=async v=>page.evaluate(v=>{
      const q=window.__storyQA;
      q.controller.teleport(...v.stand);q.lookAt(v.aim); q.controller.enabled=true; q.touchControls.refresh();
    },v);
    const action=async selector=>mobile ? page.locator(selector).tap() : page.locator(selector).click();
    const interact=async()=>mobile ? action('#touch-interact') : page.keyboard.press('e');
    // Both games permit looking at the chair from the pad that it would enter.
    const [cx,,cz]=rec.before.position, blockedStand=story?[cx-1.75,1.7,cz]:[cx,1.7,cz-1.75];
    const blocked=await pose(id,0,blockedStand);await aimAt(blocked);await interact();
    if(!story)await action('[data-push]');
    rec.blocked={station:blockedStand,prompt:await page.locator(story?'#subtitle-text':'[data-status]').innerText(),state:await snapshot(story)};
    const dialogueOpened=story && await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence);
    if(story)await check(name,!dialogueOpened && rec.blocked.prompt.includes('椅背') && !rec.blocked.state.evidence && !rec.blocked.state.pushed,'standing in sweep must give reposition prompt without earning evidence');
    else {
      await check(name,rec.blocked.state.pad===0 && /離開|讓開/.test(rec.blocked.prompt),'stationary player failed to block the relocation');
      await action('[data-close]');
    }
    await aimAt(rec.views.back);
    await watchMotion(story);
    if(!dialogueOpened) await interact();
    if(story) {
      rec.lines=[];
      const waiting=()=>page.evaluate(()=>({line:!!window.__storyQA.uiManager.dialogueSequence,card:document.getElementById('story-choice-modal').classList.contains('active'),busy:window.__storyQA.identityRouteDirector.step==='M4'}));
      // The nurse calls out from the station; only then is the chapter over.
      for(let turn=0,now=await waiting(); turn<600 && (now.line||now.card||now.busy); turn++,now=await waiting()){
        if(now.line){
          rec.lines.push(await page.locator('#subtitle-text').innerText());
          if(mobile) {await page.evaluate(()=>window.__storyQA.touchControls.refresh()); await action('#touch-continue');}
          else await page.keyboard.press('e');
        }else if(now.card){rec.card=await page.locator('#story-choice-title').innerText();await action('#btn-story-secondary');}
        else await page.waitForTimeout(60);
      }
      await page.waitForFunction(()=>window.__storyQA.gameState.getFlag('CHEN_WHEELCHAIR_PUSHED')===true&&!!window.__storyQA.identityManager.runSave.evidence['route:M4:3'],null,{timeout:20000});
      await check(name,rec.lines.some(s=>s.includes('握把'))&&/白袍/.test(rec.card||''),'the chair must be recognised by the hands and the coat on it asked about');
    } else {
      rec.lines=[await page.locator('#hospital-panel').innerText()];
      assert.match(rec.lines[0],/無名器材盤點單/);
      await action('[data-push]');
      await check(name,await page.locator('#hospital-panel').isHidden(),'successful push must close the panel so the movement is visible');
      const feedback=await page.locator('#subtitle-text').innerText();
      await check(name,/輪|金屬|摩擦/.test(feedback),'push should report wheel sound in the scene');
      await page.waitForFunction(()=>Math.abs(window.__storyQA.worldRouter.activeZoneInstance.hospitalSystems.wheelchair.position.z+6.45)<.001,null,{timeout:6000});
    }
    rec.after=await snapshot(story);
    rec.motion=await page.evaluate(()=>window.__stopWheelchairMotion());
    await check(name,rec.motion.length>=3 && rec.motion.every(f=>!f.throughPlayer&&!f.walls.length),'animated push must stay clear of the player and architectural colliders');
    await check(name,rec.motion.filter(f=>Math.abs(f.slide)>.07).every(f=>f.spin!==undefined&&Math.abs(f.spin*.30-f.slide)<.02),'rear wheel rotation must match linear travel');
    const axis=story?0:2, initial=rec.before.collider;
    await check(name,rec.motion.every(f=>f.collider&&Math.abs(f.collider[0]-initial[0][axis]-f.slide)<.02),'collider must travel with rendered chair');
    const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
    await check(name,Math.abs(dist(rec.before.position,rec.after.position)-(story?2:1.4))<.02,'push did not reach its parking spot');
    const restored=async()=>{await page.evaluate(zone=>window.__storyQA.load(zone),zone);return snapshot(story);};
    await page.evaluate(()=>window.__storyQA.load('first_campus_3f'));
    rec.revisit=await restored();
    await page.goto(url,{timeout:120000});await ready();
    rec.refresh=await restored();
    for (const key of ['after','revisit','refresh']) {
      const s=rec[key]; await check(name,dist(s.position,rec.after.position)<.01 && s.visible && s.occupied && (story ? s.pushed&&!s.enabled&&s.coat==='LEFT'&&s.evidence&&s.step==='M5'&&s.beat===0 : s.pad===1&&s.enabled&&!!s.collider),key+' failed to retain chair placement, blocker, interaction, or story continuation');
      await check(name,s.contacts.length===4 && s.contacts.every(p=>p.gap!==null&&Math.abs(p.gap)<.012),key+' tires must rest on the floor at the parked position');
    }
    rec.originalSpotBlocked=await page.evaluate(([x,,z])=>{
      const c=window.__storyQA.controller;return c.checkCollision(x,z);
    },rec.before.position);
    await check(name,!rec.originalSpotBlocked,'original doorway/pad should be clear after moving');
    if(!story){
      const parked=await pose(id,Math.PI/2); await aimAt(parked); await interact();
      rec.reopened=await page.locator('#hospital-panel').innerText();
      assert.match(rec.reopened,/無名器材盤點單/); assert.match(rec.reopened,/2 號位/);
      await action('[data-close]');
    }
  } finally {await save();await context.close();}
}
try {
  for(const mobile of [false,true]) for(const story of [false,true]) {
    try {await run(mobile,story);} catch(error){report.failures.push(String(error.stack));await save();console.error(error.message);}
  }
} finally {await browser.close();await server?.close();await save();}
console.log(JSON.stringify({entry,cases:Object.keys(report.cases),failures:report.failures,errors:report.errors},null,2));
process.exitCode=Number(!!(report.failures.length || report.errors.length));
