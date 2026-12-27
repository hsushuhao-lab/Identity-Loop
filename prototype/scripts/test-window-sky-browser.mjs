import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {UnsignedByteType} from 'three';
import {preview} from 'vite';

const [out='qa-results/window-sky',base]=process.argv.slice(2);
await mkdir(out,{recursive:true});
const server=base?null:await preview({preview:{host:'127.0.0.1',port:4265,strictPort:true}});
const url=base||'http://127.0.0.1:4265/';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const samples=[],errors=[];
try{
  for(const mobile of [false,true]){
    const device=mobile?'touch':'desktop';
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:960,height:600},isMobile:mobile,hasTouch:mobile});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/Shader Error|GL_INVALID|INVALID_OPERATION/.test(m.text()))errors.push(m.text());});
    for(const [zone,pos,target] of [
      ['skybridge',[32,1.65,1.35],[32,9.5,12]],
      ['first_campus_3f',[4.65,1.65,-1.85],[4.65,8,-10]],
      ['first_campus_2f',[27,1.65,2.6],[34,8,12]],
      ['first_campus_1f',[1.65,1.65,-7.2],[1.65,8,-16]],
      ['first_campus_8f',[10,1.65,-11.3],[10.5,8,-20]]]){
      await page.goto(url+'?mode=linear&qa=story&zone='+zone,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>{
        const root=window.__storyQA?.worldRouter.activeZoneInstance?.zoneGroup;
        const banks=root?.getObjectsByProperty('name','Reservoir beyond the windows');
        return banks?.length&&banks.every(b=>(b.material.map||b.material.uniforms?.westMap?.value)?.image.width===1920
          &&(!b.material.uniforms?.eastMap||b.material.uniforms.eastMap.value.image.width===1920));
      });
      await page.evaluate(({pos,target})=>{
        const q=window.__storyQA;q.uiManager.closeAllTransientOverlays();q.controller.teleport(...pos);q.lookAt(target);
        q.qualitySettings.lastRender=0;q.qualitySettings.render(performance.now());
      },{pos,target});
      await page.screenshot({path:out+'/'+device+'-'+zone+'.png'});
      const metrics=await page.evaluate(({zone,byteType})=>{
        // Isolate the actual sky meshes so glass, mullions and the HUD cannot hide a seam.
        const q=window.__storyQA,scene=q.worldRouter.scene,renderer=q.qualitySettings.renderer;
        const sky=scene.getObjectByName('Campus atmospheric sky');
        const banks=scene.getObjectsByProperty('name','Reservoir beyond the windows');
        const cam=q.controller.camera.clone();cam.layers.set(30);cam.fov=1;cam.aspect=1;cam.updateProjectionMatrix();
        const meshes=[sky,...banks];for(const mesh of meshes)mesh.layers.enable(30);
        banks[0].getWorldPosition(cam.position);
        const gl=renderer.getContext(),old=scene.background,priorTarget=renderer.getRenderTarget();
        scene.background=old.clone().setHex(0xff00ff);
        const target=q.qualitySettings.composer.readBuffer.clone();target.texture.type=byteType;
        target.texture.colorSpace='srgb';target.setSize(5,5);renderer.setRenderTarget(target);
        const result=[];
        function sample(yaw,pitch){
          const a=yaw*Math.PI/180,b=pitch*Math.PI/180;
          cam.lookAt(cam.position.x+Math.sin(a)*Math.cos(b),cam.position.y+Math.sin(b),cam.position.z+Math.cos(a)*Math.cos(b));
          renderer.render(scene,cam);
          const px=new Uint8Array(4);gl.readPixels(2,2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
          return Array.from(px).slice(0,3);
        }
        // Crossing the original top edge and both azimuth joins must change continuously.
        for(const time of ['17:00','21:17','05:00']){
          q.gameState.setGameTime(time);
          for(const yaw of [0,90,180,-90]){
            const bridge=zone==='skybridge';
            const oldTop=Math.atan(bridge?21.5/(yaw%180===0?30:64.5):27/76)*180/Math.PI;
            const pairs=[[yaw,oldTop-.08,yaw,oldTop+.08],[yaw-.08,12,yaw+.08,12],[yaw,89.8,yaw+180,89.8]];
            for(const [a,b,c,d] of pairs){
              const p=sample(a,b),n=sample(c,d);
              result.push({time,yaw,pitch:b,delta:Math.max(...p.map((v,i)=>Math.abs(v-n[i]))),void:[p,n].some(v=>v[0]>210&&v[1]<12&&v[2]>210)});
            }
          }
        }
        renderer.setRenderTarget(priorTarget);target.dispose();scene.background=old;for(const mesh of meshes)mesh.layers.disable(30);
        return result;
      },{zone,byteType:UnsignedByteType});
      samples.push({device,zone,metrics});
    }
    await page.close();
  }
  await writeFile(out+'/samples.json',JSON.stringify(samples,null,2));
  assert.deepEqual(errors,[]);
  for(const {device,zone,metrics} of samples){
    assert(metrics.every(m=>!m.void),device+' '+zone+' exposed the clear color');
    const worst=Math.max(...metrics.map(m=>m.delta));
    assert(worst<=12,device+' '+zone+' sky seam channel jump '+worst+' / 255');
  }
  console.log('PASS 5 exterior backdrops on desktop and touch, three times of day, 360 seam comparisons');
}finally{await browser.close();await server?.close();}
