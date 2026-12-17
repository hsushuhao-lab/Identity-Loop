// Real key/touch input. Hold the reservoir photos to inspect the early view.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';
const [source='dist',out='qa-results/rounds']=process.argv.slice(2);
const remote=/^https?:/.test(source);
const server=remote?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const base=remote?source:'http://127.0.0.1:'+server.httpServer.address().port+'/';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try{
  for(const touch of [false,true]){
    const device=touch?'touch':'desktop';
    const page=await browser.newPage({isMobile:touch,hasTouch:touch,viewport:touch?{width:844,height:390}:{width:1080,height:640}});
    page.on('pageerror',e=>errors.push(e.message));
    // Keep input and game updates live, but draw stills on demand so
    // software WebGL does not queue more frames behind each screenshot.
    await page.addInitScript(()=>{
      localStorage.setItem('IdentityLoop_Quality_v1','performance');
      function ready(){
        const q=window.__storyQA?.qualitySettings;
        if(!q||document.getElementById('asset-loading-mask'))return requestAnimationFrame(ready);
        window.drawStill=q.render.bind(q);
        q.render=()=>false;
      }
      requestAnimationFrame(ready);
    });
    page.on('console',m=>{if(/Shader Error|GL_INVALID/.test(m.text()))errors.push(m.text());});
    const visit=async(id,key)=>{
      await page.goto(base+'?qa=story&entryOnly=1&identity='+id,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(key=>performance.getEntriesByName('remaster:'+key+':ready').length>0&&
        window.drawStill&&!document.querySelector('#asset-loading-mask'),key,{timeout:90000});
    };
    const shot=async name=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
        const q=window.__storyQA.qualitySettings;q.lastRender=0;window.drawStill(performance.now());requestAnimationFrame(done);
      })));
      return page.screenshot({timeout:90000,path:out+'/'+device+'-'+name+'.png'});
    };
    await visit('LI','room316');
    const door=()=>page.evaluate(()=>{
      const q=window.__storyQA;
      return q.lookAt([2.4,1.63,2.46]).current;
    });
    await page.evaluate(()=>{
      const q=window.__storyQA;
      q.gameState.setGameTime('21:17');q.worldRouter.activeZoneInstance.syncStoryState();
      q.controller.teleport(2.4,1.7,.35);
    });
    const toggle=async()=>{
      if(touch){
        await page.locator('#quality-settings summary').tap();
        await page.locator('#rounds-light').tap();
        await page.locator('#quality-settings summary').tap();
      }else await page.keyboard.press('f');
    };
    const active=()=>page.evaluate(()=>window.__storyQA.controller.camera.getObjectByName('RoundsTorch')?.intensity>0);
    assert.equal(await active(),true);
    await toggle();
    assert.equal(await active(),false);
    assert.equal(await door(),'316_OFFICE_DOOR');
    const before=await shot('door');
    await toggle();
    assert.equal(await active(),true);
    assert.equal(await door(),'316_OFFICE_DOOR');
    const after=await shot('light');
    const gain=await page.evaluate(async frames=>{
      const brightness=[];
      for(const frame of frames){
        const img=await createImageBitmap(await (await fetch('data:image/png;base64,'+frame)).blob());
        const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
        const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);img.close();
        const data=ctx.getImageData(canvas.width/2-54,canvas.height/2-54,108,108).data;
        let sum=0;for(let i=0;i<data.length;i+=4)sum+=data[i]+data[i+1]+data[i+2];
        brightness.push(sum/(108*108*3));
      }
      return brightness[1]-brightness[0];
    },[before,after].map(b=>b.toString('base64')));
    console.log(device,'316 beam brightness gain',gain);
    assert(gain>5);
    await toggle();assert.equal(await active(),false);
    if(touch){
      let resume;
      const gate=new Promise(resolve=>{resume=resolve;});
      await page.route('**/reservoir-*.webp',async r=>{await gate;await r.continue();});
      await visit('CHEN','bridgeWatch');
      await page.evaluate(()=>{
        const q=window.__storyQA;q.controller.teleport(52.15,1.7,-.15);
        q.controller.facePoint(q.worldRouter.activeZoneInstance.bankViewPoint);
      });
      await shot('reservoir-preview');
      assert.equal(await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneInstance.eastBank.material.uniforms.eastMap.value.image.width),240);
      resume();
      await page.waitForFunction(()=>window.__storyQA.worldRouter.activeZoneInstance.eastBank.material.uniforms.eastMap.value.image.width===1920);
      await shot('reservoir');
    }else{
      await visit('ZHOU','gallery8');
      const view=await page.evaluate(()=>{
        const c=window.__storyQA.controller.camera;
        const forward=c.getWorldDirection(c.position.clone());
        return [c.position.x,forward.x];
      });
      assert.equal(view[0],-8);assert(view[1]<-.99);
      await shot('gallery');
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS torch lighting, doorway targets, photo orientation and delayed reservoir');
}finally{await browser.close();await server?.close();}
