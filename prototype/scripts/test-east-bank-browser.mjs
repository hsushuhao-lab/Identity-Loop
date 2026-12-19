import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [out='qa-results/east-bank',base]=process.argv.slice(2);
await mkdir(out,{recursive:true});
const server=base?null:await preview({preview:{host:'127.0.0.1',port:4279,strictPort:true}});
const url=base||'http://127.0.0.1:4279/';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const rows=[],errors=[];
try{
  for(const [index,identity] of ['LI','ZHANG','ZHOU','CHEN'].entries()){
    const touch=index%2===1;
    const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1000,height:650},isMobile:touch,hasTouch:touch});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/Shader Error|GL_INVALID/.test(m.text()))errors.push(m.text());});
    await page.goto(url+'?qa=story&identity='+identity,{waitUntil:'domcontentloaded'});
    // Chen starts with dialogue. Walking stays disabled until the player responds.
    await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.querySelector('#asset-loading-mask'),null,{timeout:120000});
    // Sample actual frames at the sight. Software renderers must still tick the
    // clock, controls and dialogue while waiting for each image to load.
    await page.evaluate(()=>{
      const quality=window.__storyQA.qualitySettings,render=quality.render.bind(quality);
      window.drawCrossing=()=>{quality.lastRender=0;return render(performance.now());};
      quality.render=()=>false;
    });
    // Advance opening speech using gameplay input. Use the authored bridge
    // entrances to compare identical standing positions on each crossing.
    const interact=()=>touch?page.locator('#touch-interact').tap():page.keyboard.press('e');
    for(let stable=0,attempt=0;attempt<75&&stable<4;attempt++){
      await page.waitForTimeout(300);
      const state=await page.evaluate(()=>{const q=window.__storyQA;return {talk:!!q.uiManager.dialogueSequence,ready:q.controller.enabled&&!q.identityRouteDirector.busy};});
      if(state.talk){if(touch)await page.locator('#touch-continue').tap();else await page.keyboard.press('e');}
      stable=state.ready&&!state.talk?stable+1:0;
    }
    assert(await page.evaluate(()=>window.__storyQA.controller.enabled&&!window.__storyQA.uiManager.dialogueSequence),identity+' opening dialogue');
    await page.evaluate(async()=>{
      const q=window.__storyQA;await q.prefetch({zoneId:'skybridge'});q.load('skybridge','bridge_from_first');
    });
    await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.eastBank?.material.uniforms.eastMap.value.image.width===1920,null,{timeout:60000});
    await page.waitForFunction(()=>!!window.__storyQA.worldRouter.activeZoneInstance.glassTrace,null,{timeout:60000});
    let outbound;
    for(const returning of [false,true]){
      const before=await page.evaluate(returning=>{
        const q=window.__storyQA;
        q.worldRouter.teleportToSpawn(returning?'bridge_from_second':'bridge_from_first');
        const z=q.worldRouter.activeZoneInstance;
        q.controller.teleport(52.15,1.7,-.15);
        const picked=q.lookAt([53.6,1.112,-1.78]).current;
        return {picked,supported:q.controller.supportedHeight(52.15,-.15)!==null,obstructed:q.controller.checkCollision(52.15,-.15),lamp:z.eastBank.material.uniforms.returnPass.value};
      },returning);
      assert.deepEqual(before,{picked:'EAST_BANK_SIGHT',supported:true,obstructed:false,lamp:Number(returning)});
      assert.equal(await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneInstance.glassTrace.visible),false);
      await interact();
      const key=returning?'night-station:bridge-return':'night-station:bridge-bank';
      await page.waitForFunction(key=>window.__storyQA.identityManager.runSave.evidence[key],key);
      if(returning)await page.waitForFunction(()=>{
        const trace=window.__storyQA.worldRouter.activeZoneInstance.glassTrace;
        return trace.visible && trace.material.opacity>.9;
      });
      else assert.equal(await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneInstance.traceAt),null);
      const data=await page.evaluate(()=>{
        const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,c=q.controller;
        c.camera.updateMatrixWorld(true);
        const world=z.bankViewPoint;
        const pixel=(u,y)=>{
          const theta=(u/1920-.5)*Math.PI;
          const pt=world.clone().set(30-64.5*Math.sin(theta),3+(0.5-y/640)*43,-30*Math.cos(theta)).project(c.camera);
          return [Math.round((pt.x+1)*innerWidth/2),Math.round((1-pt.y)*innerHeight/2)];
        };
        q.qualitySettings.lastRender=0;q.qualitySettings.render(performance.now());
        return {text:q.uiManager.subtitleTextEl.textContent,ward:pixel(464,234),water:pixel(464,396),aim:world.clone().project(c.camera).toArray()};
      });
      assert(Math.abs(data.aim[0])<.01&&Math.abs(data.aim[1])<.01);
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
        window.drawCrossing();requestAnimationFrame(done);
      })));
      const frame=await page.screenshot({path:out+'/'+identity+'-'+(returning?'return':'outbound')+'.png'});
      const samples=await page.evaluate(async({frame,points})=>{
        const img=await createImageBitmap(await (await fetch('data:image/png;base64,'+frame)).blob());
        const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
        const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);img.close();
        return points.map(([x,y])=>{
          const pixels=ctx.getImageData(x-6,y-3,13,7).data;
          let sum=0;for(let i=0;i<pixels.length;i+=4)sum+=pixels[i];
          return Math.round(sum/(13*7));
        });
      },{frame:frame.toString('base64'),points:[data.ward,data.water]});
      if(returning){
        assert(outbound[0]-samples[0]>22,'ward light should visibly extinguish');
        assert(Math.abs(outbound[1]-samples[1])<8,'reflected light should remain');
      }else outbound=samples;
      data.meanRed={ward:samples[0],water:samples[1]};
      rows.push({identity,returning,touch,...data});
    }
    await page.close();
  }
  assert.equal(new Set(rows.filter(r=>r.returning).map(r=>r.text)).size,4);
  assert.deepEqual(errors,[]);
  await writeFile(out+'/results.json',JSON.stringify(rows,null,2));
  console.log('PASS two physical bridge crossings and four perspectives',rows.length);
}finally{await browser.close();await server?.close();}
