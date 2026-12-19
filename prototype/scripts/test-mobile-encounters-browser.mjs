// A real touch turn in a fresh WebGL context for each orientation. The QA
// clock advances only at selected frames, so GPU readback is not a phone FPS.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
const out=process.argv[2]||'qa-results/mobile-encounters';
await mkdir(out,{recursive:true});
const entry=(await readdir('dist/assets')).find(n=>/^index-.*\.js$/.test(n));
const js=await readFile('dist/assets/'+entry,'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)?.[1];
assert(loop,'game frame loop');
const server=await preview({preview:{host:'127.0.0.1',port:0}});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/';
const browser=await chromium.launch({args:['--disable-gpu-compositing','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const errors=[],runs=[];
try{
 for(const [width,height] of [[390,844],[844,390]]){
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height},deviceScaleFactor:2});
  page.setDefaultTimeout(120000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(name=>{
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name===name?(window.gameFrame=fn,0):raf(fn);
    const gl=WebGL2RenderingContext.prototype;
    const metrics=window.metrics={links:0,actorBytes:0,sounds:0};
    const buffers=window.actorArrays=new WeakSet();
    const link=gl.linkProgram,upload=gl.bufferData,create=BaseAudioContext.prototype.createBuffer;
    gl.linkProgram=function(...args){metrics.links++;return link.apply(this,args);};
    gl.bufferData=function(...args){
      if(buffers.has(args[1]))metrics.actorBytes+=args[1].byteLength;
      return upload.apply(this,args);
    };
    BaseAudioContext.prototype.createBuffer=function(...args){metrics.sounds++;return create.apply(this,args);};
  },loop);
  await page.goto(url+'?qa=story&identity=LI&openingShock=1');
  await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.querySelector('#asset-loading-mask'));
  await page.evaluate(async()=>{
    const q=window.__storyQA;
    if(!q.qualitySettings.coarse||q.qualitySettings.mode!=='performance')throw Error('not running touch preset');
    await q.soundManager.ensureRunning();
    q.controller.teleport(0,1.7,0,Math.PI/2);
    q.worldRouter.update(.01);
    window.gameFrame();
  });
  await page.waitForFunction(()=>{
    const cast=window.__storyQA.worldRouter.scareCast;
    return !cast.preparing&&cast.glove&&cast.patrol?.root.getObjectByName('WitnessFace_patrol')?.visible;
  });
  await page.evaluate(()=>{
    const q=window.__storyQA,w=q.worldRouter,z=w.activeZoneInstance,cast=w.scareCast;
    const {controller:p,qualitySettings:quality,nightScareDirector:d,soundManager:audio}=q;
    const camera=p.camera,gl=quality.renderer.getContext(),pixel=new Uint8Array(4);
    q.uiManager.closeAllTransientOverlays();q.uiManager.dialogueSequence=null;
    q.identityRouteDirector.busy=false;p.enabled=true;q.touchControls.refresh();
    audio.updateSpatialListener(camera);
    if(!audio.userUnlocked||!audio.isAudioReady())throw Error('audio disabled');
    const porter=cast.transfer.pose;
    for(const actor of [cast.guard.root,cast.glove,porter.root])actor.traverse(o=>{
      if(!o.geometry)return;
      for(const attr of [...Object.values(o.geometry.attributes),o.geometry.index])if(attr)actorArrays.add(attr.array);
    });
    const frames=window.framesQA=[];
    function frame(name,act=()=>{}){
      const before={...metrics},start=performance.now();
      act();
      const cpu=performance.now();
      quality.composer.render();
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      frames.push({name,eventMs:+(cpu-start).toFixed(2),drawMs:+(performance.now()-cpu).toFixed(1),
        links:metrics.links-before.links,actorBytes:metrics.actorBytes-before.actorBytes,sounds:metrics.sounds-before.sounds});
    }
    const reverse=()=>{p.yaw+=Math.PI;p.updateCameraRotation();camera.updateMatrixWorld(true);};
    const control=()=>{frame('baseline');frame('reverse',reverse);frame('return',reverse);};
    const blocked=()=>z.colliders.some(b=>b!==porter.body&&b.intersectsBox(porter.body));
    window.testGuard=()=>{
      control();cast.schedule.tick(160,z);
      frame('guard',()=>{
        if(!d.triggerBehindGuard(z,camera,p,{withTap:true}))throw Error('no guard');
      });
      const body=new porter.body.constructor().setFromObject(d.stalker.root);
      if(z.colliders.some(b=>b.intersectsBox(body)))throw Error('guard clips a collider');
    };
    window.testPorter=()=>{
      frame('guard turn',()=>d.updateStalkerOnly(.1,z,camera));
      if(d.stalker.state!=='SEEN_STARING')throw Error('guard did not see touch turn');
      d.clearActive();
      p.teleport(8,1.7,0,-Math.PI/2);camera.updateMatrixWorld(true);
      control();cast.schedule.tick(160,z);
      // Measure just the tick which actually registers the bed.
      for(let i=0;i<1600;i++){
        const start=performance.now(),before={...metrics};
        z.porter(.1,true,true);
        if(!porter.root.parent)continue;
        const elapsed=performance.now()-start;
        if(!porter.root.visible||blocked()||d.stalker.active)throw Error('unsafe porter lane');
        frame('porter');
        const f=frames.at(-1);f.eventMs=+elapsed.toFixed(2);
        for(const k of Object.keys(before))f[k]=metrics[k]-before[k];
        return;
      }
      throw Error('no porter');
    };
    window.roll=()=>{
      frame('porter turn');
      const start=porter.root.position.clone();
      const sounds=metrics.sounds;
      for(let i=0;i<90;i++){
        if(i===0)frame('rolling',()=>z.porter(1/30,true,true));
        else z.porter(1/30,true,true);
        if(!porter.root.visible||blocked())throw Error('bed intersects an obstacle');
      }
      if(metrics.sounds!==sounds)throw Error('audio synthesized during bed movement');
      if(start.distanceTo(porter.root.position)<1.5)throw Error('bed did not move');
      return frames;
    };
    testGuard();
  });
  const turn=async()=>{
    const yaw=await page.evaluate(()=>__storyQA.controller.yaw);
    await page.locator('#touch-turn').tap();
    const delta=await page.evaluate(before=>__storyQA.controller.yaw-before,yaw);
    assert(Math.abs(delta-Math.PI)<.001,'touch turn must rotate by 180 degrees');
  };
  await turn();
  await page.evaluate(()=>testPorter());
  await turn();
  const frames=await page.evaluate(()=>roll());
  runs.push({width,height,frames});
  console.log(width,height);console.table(frames);
  await page.close();
 }
 assert.deepEqual(errors,[]);
 for(const run of runs){
   for(const event of run.frames){
     // Room turns on their own can expose new materials. Test both actors
     // against identical views and catch uploads specific to the encounter.
     if(['baseline','reverse','return'].includes(event.name))continue;
     const label=run.width+' '+event.name;
     assert.equal(event.actorBytes,0,label+' uploaded geometry');
     assert.equal(event.links,0,label+' linked shaders');
     assert.equal(event.sounds,0,label+' synthesized audio');
   }
 }
 console.log('PASS native 180° turns, guard and porter in portrait and landscape');
}finally{
 await writeFile(out+'/results.json',JSON.stringify({runs,errors},null,2));
 await browser.close();await server.close();
}
