import {chromium} from 'playwright';
import {preview} from 'vite';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [source='dist',out='qa-results/window-depth',version='']=process.argv.slice(2);
const server=/^https?:/.test(source)?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const base=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({channel:process.env.RELEASE_BROWSER||'chromium'});
const visits=[],errors=[];
await mkdir(out,{recursive:true});
try{
  for(const touch of [false,true]){
    const device=touch?'mobile':'desktop';
    const page=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1050,height:630},isMobile:touch,hasTouch:touch});
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,200));}});
    await page.goto(base+'?mode=linear&qa=story&zone=skybridge&v='+version,{waitUntil:'domcontentloaded',timeout:100000});
    if(version)assert.equal(await page.locator('meta[name="identity-loop-build"]').getAttribute('content'),version);
    await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance?.zoneGroup.getObjectByName('Reservoir service line and pines'),null,{timeout:60000});
    for(const [zone,eye,normal,move] of [
      ['skybridge',[30.55,1.68,-1.28],[0,-.15,-1],[2,0,0]],
      ['skybridge',[31.25,1.68,1.26],[0,-.17,1],[1.9,0,0]],
      ['first_campus_3f',[3.51,1.68,-1.8],[0,-.18,-1],[1.52,0,0]],
      ['first_campus_8f',[9.0,1.68,-11.4],[0,-.12,-1],[1.7,0,0]],
      ['first_campus_1f',[.34,1.68,-7.2],[0,0,-1],[1.19,0,0]],
      ['first_campus_2f',[28.7,1.68,1.4],[1,0,.56],[0,0,1.45]]
    ]){
      await page.evaluate(zone=>{
        const q=window.__storyQA;
        if(q.worldRouter.activeZoneId!==zone)q.load(zone);
        q.uiManager.closeAllTransientOverlays();
      },zone);
      await page.waitForFunction(()=>{
        const z=window.__storyQA.worldRouter.activeZoneInstance.zoneGroup;
        const u=z.getObjectByName('Reservoir beyond the windows')?.material.uniforms;
        return z.getObjectByName('Reservoir service line and pines')&&[u.eastMap,u.officeMap,u.westMap].every(t=>t.value.image.width>=1536);
      },null,{timeout:60000});
      const side=normal[2]<0?'north':'south',frames=[];
      for(const index of [0,1]){
        const result=await page.evaluate(({eye,normal,move,index})=>{
          const q=window.__storyQA,c=q.controller,cam=c.camera;
          const pos=eye.map((v,i)=>v+move[i]*index);
          c.teleport(...pos);q.lookAt(pos.map((v,i)=>v+normal[i]*10));
          const s=q.qualitySettings;s.lastRender=0;s.render(performance.now());
          const z=q.worldRouter.activeZoneInstance.zoneGroup;
          const pins=z.getObjectByName('Reservoir service line and pines');
          const bank=z.getObjectByName('Reservoir beyond the windows');
          const project=p=>(p.clone().project(cam).x+1)*innerWidth/2;
          const p=cam.position.clone(),start=p.clone().fromArray(eye);
          let chosen,score=Infinity;
          const attr=pins.geometry.attributes.position;
          for(let i=0;i<attr.count;i+=3){
            p.fromBufferAttribute(attr,i).applyMatrix4(pins.matrixWorld);
            const delta=p.clone().sub(start),depth=delta.x*normal[0]+delta.z*normal[2];
            if(depth<3||depth>19)continue;
            const d=Math.abs(delta.x*normal[2]-delta.z*normal[0])/depth + Math.abs(delta.y/depth)*.5;
            if(d<score){chosen=p.clone();score=d;}
          }
          if(!chosen)throw Error('Missing foreground');
          const dir=chosen.clone().sub(start).normalize();
          c.raycaster.set(start,dir);
          const far=c.raycaster.far;c.raycaster.far=250;
          const hit=c.raycaster.intersectObject(bank)[0];
          c.raycaster.far=far;
          if(!hit)throw Error('No reservoir intersection');
          return {foreground:project(chosen),bank:project(hit.point),at:chosen.toArray(),range:start.distanceTo(chosen),
            distantRange:hit.distance,triangles:attr.count/3,water:!!z.getObjectByName('Near water')};
        },{eye,normal,move,index});
        frames.push(result);
        await page.screenshot({path:out+'/'+device+'-'+zone+'-'+side+'-'+index+'.png',timeout:60000});
      }
      const near=Math.abs(frames[0].foreground-frames[1].foreground),far=Math.abs(frames[0].bank-frames[1].bank);
      assert.deepEqual(frames[0].at,frames[1].at);
      assert(near>far*1.3&&near>far+10,JSON.stringify(frames));
      visits.push({device,zone,side,near,far,frames});
      console.log(device,zone,side,Math.round(near),Math.round(far));
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
}finally{
  await writeFile(out+'/report.json',JSON.stringify({visits,errors},null,2));
  await browser.close();await server?.close();
}
