// Instrument the production WebGL path at a fixed viewpoint. Separate event
// work from rendering. A one-pixel readback includes queued GPU work here only.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const preset=process.argv[2]||'performance';
assert(['performance','quality','ultra'].includes(preset));
const entry=(await readdir('dist/assets')).find(n=>/^index-.*\.js$/.test(n));
const js=await readFile('dist/assets/'+entry,'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4286,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const page=await browser.newPage({viewport:{width:384,height:240}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))});
try {
  await page.addInitScript(({name,preset})=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name===name?(window.testFrame=fn,0):raf(fn);
    window.links=0;
    const gl=WebGL2RenderingContext.prototype,link=gl.linkProgram;
    gl.linkProgram=function(program){window.links++;return link.call(this,program)};
    localStorage.setItem('IdentityLoop_Quality_v1',preset);
  },{name:loop,preset});
  await page.goto('http://127.0.0.1:4286/?qa=story&identity=LI&openingShock=1',{timeout:90000});
  await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.getElementById('asset-loading-mask'),null,{timeout:90000});
  assert.equal(await page.evaluate(()=>__storyQA.qualitySettings.mode),preset);
  await page.evaluate(async()=>{
    const q=window.__storyQA;
    await q.soundManager.ensureRunning();
    q.controller.teleport(0,1.7,0,Math.PI/2);
    q.worldRouter.update(.01);
    window.testFrame();
  });
  // Let idle jobs run as they do during the opening grace period. No
  // advancing the scene or rendering the guard between measured events.
  await page.waitForFunction(()=>{
    const q=window.__storyQA,cast=q.worldRouter.scareCast;
    return !cast.preparing&&cast.glove&&cast.patrol?.root.getObjectByName('WitnessFace_patrol').visible;
  },null,{timeout:30000});
  assert(await page.evaluate(()=>!!__storyQA.goldenOpeningShock.preparedBadge));
  const results=await page.evaluate(()=>{
    const q=window.__storyQA,w=q.worldRouter,zone=w.activeZoneInstance,id=w.activeZoneId,c=w.camera;
    const {nightScareDirector:d,goldenOpeningShock:g,nightThreatDirector:t,controller:p,qualitySettings:quality}=q;
    const renderer=quality.renderer,gl=renderer.getContext(),pixel=new Uint8Array(4);
    const results=[];
    const frame=(name,fn=()=>{})=>{
      const before=window.links,start=performance.now();
      if(fn()===false)throw Error('Unable to trigger '+name);
      const cpu=performance.now();
      quality.composer.render();
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      const finish=performance.now();
      let lights=0;
      w.scene.traverseVisible(o=>{if(o.isLight)lights++});
      results.push({name,lights,linked:window.links-before,eventMs:+(cpu-start).toFixed(2),drawMs:+(finish-cpu).toFixed(2)});
    };
    const turn=()=>{p.yaw+=Math.PI;p.updateCameraRotation();c.updateMatrixWorld(true)};
    frame('settle');frame('reverse',turn);frame('return',turn);frame('idle');
    frame('badge',()=>g.triggerNow(zone,id,c,{force:true}));
    w.scareCast.schedule.tick(60,zone);
    frame('guard',()=>d.triggerBehindGuard(zone,c,p,{withTap:true}));
    frame('stare',()=>{turn();d.updateStalkerOnly(.1,zone,c)});
    if(d.stalker.state!=='SEEN_STARING')throw Error('guard did not react');
    frame('badge exit',()=>g.clearActive());
    frame('guard exit',()=>{turn();d.clearActive()});
    frame('wet trail',()=>t.triggerThreat('wet_trace',zone,id,c,{force:true}));
    frame('trail exit',()=>t.clearActive());
    const torch=c.getObjectByName('RoundsTorch'),spill=c.getObjectByName('RoundsTorchSpill');
    frame('torch off',()=>document.getElementById('rounds-light').click());
    if(torch.intensity||spill.intensity||torch.shadow.autoUpdate)throw Error('torch still casting light');
    frame('torch on',()=>document.getElementById('rounds-light').click());
    if(!torch.intensity||!spill.intensity||!torch.shadow.autoUpdate)throw Error('torch did not resume');
    if(d.triggerBehindGuard(zone,c,p))throw Error('no quiet interval');
    w.scareCast.schedule.tick(160,zone);
    frame('guard again',()=>d.triggerBehindGuard(zone,c,p));
    frame('stare again',()=>{turn();d.updateStalkerOnly(.1,zone,c)});
    frame('clear',()=>{turn();d.clearActive()});
    w.scareCast.schedule.tick(160,zone);
    frame('patrol',()=>t.triggerThreat('patrol_sweep',zone,id,c));
    if(t.activeThreat.mesh.children.length)throw Error('unexpected patrol mannequin');
    frame('patrol exit',()=>t.clearActive());
    if(w.scareCast.trainer||zone.zoneGroup.getObjectByName('ThreatCornerStalker'))throw Error('unexpected mannequin');
    p.teleport(8,1.7,0,-Math.PI/2);c.updateMatrixWorld(true);
    frame('porter baseline');
    frame('porter reverse',turn);frame('porter return',turn);
    w.scareCast.schedule.tick(160,zone);
    const prepared=w.scareCast.transfer.pose.root;
    frame('porter',()=>{
      for(let i=0;i<1250&&!prepared.parent;i++)zone.porter(.1,true,true);
      if(!prepared.visible||prepared.parent!==zone.zoneGroup)throw Error('missing prepared porter');
    });
    frame('porter seen',turn);
    frame('porter rolls',()=>zone.porter(.1,true,true));
    return results;
  });
  console.table(results);
  assert.deepEqual(errors,[]);
  const idle=results.find(r=>r.name==='idle');
  for(const event of results.slice(4))assert.equal(event.lights,idle.lights,event.name+' changed shader light counts');
  for(const name of ['guard','stare','porter','porter seen','porter rolls']){
    assert.equal(results.find(r=>r.name===name).linked,0,name+' linked a program at encounter time');
  }
  const changes=results.slice(4).filter(r=>!['porter baseline','porter reverse','porter return'].includes(r.name)).reduce((sum,r)=>sum+r.linked,0);
  console.log(preset,'additional program links',changes);
  assert(changes<5,'relinked unrelated hospital materials on a scare');
  console.log('PASS scare lighting and render transitions');
}finally{await browser.close();await server.close()}
