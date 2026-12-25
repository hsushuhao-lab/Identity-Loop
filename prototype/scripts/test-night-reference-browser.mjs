import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [source='dist',output='qa-results/night-reference/current',mode='after']=process.argv.slice(2);
const before=mode==='before';
await mkdir(output,{recursive:true});
const server=/^https?:\/\//.test(source)?null:await preview({
  build:{outDir:resolve(source)},preview:{port:0,host:'127.0.0.1'}
});
const base=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source.replace(/\/?$/,'/');
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={source,mode,shots:[],errors:[]};
const detailedViews=[
  ['8F-heritage','first_campus_8f',[-7.7,-1.05],[-11.78,1.64,.24]],
  ['1F-desk','first_campus_1f',[1.9,-4.90],[2,1.2,-1.41]],
  ['1F-waiting','first_campus_1f',[8.65,-2.32],[12.5,.87,.65]],
  ['ER-exam','first_campus_2f',[3.47,5.49],[3.46,1.44,8.23]],
  ['ER-office','first_campus_2f',[11.28,-6.65],[13,1.22,-8.62]],
  ['ER-treatment','first_campus_2f',[4.94,-7.91],[3.5,1.18,-9]],
  ['secondary-guard','second_campus_1f',[73.72,-1.93],[73.92,1.25,-4.5]],
  ['4F-night-activity','first_campus_4f',[-2.43,-10.04],[-3.81,.69,-12],'01:15'],
  ['4F-ward','first_campus_4f',[9.69,-8.25],[8.10,.76,-7.30]],
  ['4F-duty','first_campus_4f',[-9.83,6.49],[-11.73,.76,8.02]],
  ['5F-duty','second_campus_5f',[82.89,7.97],[81.86,.67,9.30]],
  ['5F-ward','second_campus_5f',[66.52,-18.96],[65.1,.66,-20.24]],
  ['secondary-201','second_campus_2f',[65.28,-7.76],[65.805,.86,-8.672]]
];
const documents=[
  ['first_campus_3f','ADMIN_WINDOW_RAIN_LEDGER',[6.553,-1.594],[5.989,1.172,-2.159],/漏雨/],
  ['first_campus_2f','ER_WASH_LOG',[3.756,-8.171],[3.453,.918,-8.902],/器械沖洗/],
  ['first_campus_4f','WARD_4F_ACTIVITY_LOG',[-3.674,-10.799],[-3.976,.566,-11.529],/活動點名/],
  ['second_campus_5f','WARD_5F_DUTY_BLANKET',[81.684,7.631],[81.986,.566,8.361],/借物簿/]
];
const capture=async(page,filename,view)=>{
  const info=await page.evaluate(async view=>{
    const q=window.__storyQA,c=q.controller;
    if(view){
      const {eye,aim,time}=view;
      let [x,z]=eye;
      // The two duty rosters put the ER doctor in different parts of 208.
      // Keep the desk in view from a free standing spot on either roster.
      if(view.name==='ER-office'&&c.checkCollision(x,z)){
        const other=[[12.05,-6.65],[12.05,-6.1],[10.48,-6.65]].find(([a,b])=>
          c.supportedHeight(a,b)!==null&&!c.checkCollision(a,b));
        if(other)[x,z]=other;
      }
      // Witnesses pace a few steps around their post and come back. Wait for one who is in the way;
      // furniture does not walk off.
      for(let n=0;n<300&&c.supportedHeight(x,z)!==null&&c.checkCollision(x,z);n++)await new Promise(done=>setTimeout(done,200));
      if(c.supportedHeight(x,z)===null||c.checkCollision(x,z))throw Error('Unusable camera position '+eye);
      c.teleport(x,c.eyeHeight,z);q.lookAt(aim);
      if(time){
        q.gameState.setGameTime(time);q.worldRouter.refreshLighting();
      }
    }
    await new Promise(done=>requestAnimationFrame(()=>{window.drawNightReference();requestAnimationFrame(done);}));
    const root=q.worldRouter.activeZoneInstance.zoneGroup;
    return {zone:q.worldRouter.activeZoneId,eye:c.position.toArray(),
      aim:c.camera.quaternion.toArray(),time:q.gameState.gameTime,
      wear:root.getObjectByName('HospitalLocalizedWear')?.userData.wearPatches.length??0,
      scraps:root.getObjectByName('HospitalFloorScraps')?.userData.scrapSupports.length??0};
  },view);
  const bytes=await page.screenshot({path:resolve(output,filename+'.png'),timeout:90000});
  const luminance=await page.evaluate(async png=>{
    const image=new Image();image.src='data:image/png;base64,'+png;await image.decode();
    const canvas=document.createElement('canvas');canvas.width=100;canvas.height=64;
    const c=canvas.getContext('2d');c.drawImage(image,image.width*.12,image.height*.19,image.width*.76,image.height*.66,0,0,100,64);
    const data=c.getImageData(0,0,100,64).data,values=[];
    for(let i=0;i<data.length;i+=4)values.push(Math.round(.213*data[i]+.715*data[i+1]+.072*data[i+2]));
    values.sort((a,b)=>a-b);
    return {p10:values[640],median:values[3200],p90:values[5760],black:values.filter(v=>v<=5).length/values.length};
  },bytes.toString('base64'));
  if(!before){
    assert(info.wear>0&&info.scraps>0,filename+' has no settled world dressing');
    assert(luminance.p90-luminance.p10>=12&&luminance.black<.28,filename+' lost scene detail');
  }
  report.shots.push({filename,...info,luminance});
};

async function settled(page){
  if(before)return;
  await page.waitForFunction(()=>{
    const q=window.__storyQA,z=q.worldRouter.activeZoneInstance?.zoneGroup;
    return z?.getObjectByName('HospitalLocalizedWear')&&z?.getObjectByName('HospitalFloorScraps');
  },null,{timeout:60000,polling:100});
}
async function run(mobile){
  const device=mobile?'mobile':'desktop';
  const context=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1120,height:700},
    isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  const page=await context.newPage();
  page.on('pageerror',e=>report.errors.push(e.message));
  try{
    for(const [identity,zone] of [['LI','first_campus_3f'],['ZHANG','first_campus_4f'],['ZHOU','first_campus_8f'],['CHEN','skybridge']]){
      await page.goto(base+'?qa=story&identity='+identity,{waitUntil:'domcontentloaded',timeout:120000});
      await page.waitForFunction(zone=>window.__storyQA?.worldRouter.activeZoneId===zone&&
        !document.querySelector('#asset-loading-mask'),zone,{timeout:120000});
      await settled(page);
      await page.evaluate(()=>{
        const {qualitySettings:q}=window.__storyQA,render=q.render.bind(q);
        window.drawNightReference=()=>{q.lastRender=0;render(performance.now());};
        q.render=()=>false;
      });
      await capture(page,device+'-'+identity+'-opening');
      if(!mobile&&identity==='LI'){
        if(!before)await page.waitForFunction(()=>{
          const root=window.__storyQA.worldRouter.activeZoneInstance.zoneGroup;
          return root.getObjectByName('Reservoir beyond the windows')?.material.uniforms.officeMap?.value.image?.width>1;
        },null,{timeout:60000,polling:100});
        await capture(page,'desktop-3F-reservoir',{eye:[6.20,-.76],aim:[7.42,1.72,-8.72]});
        await capture(page,'desktop-3F-upper-sky',{eye:[7.10,-1.59],aim:[7.10,5.5,-9.50]});
      }
      // Clear route state before navigating to a different cold entry.
      await page.evaluate(()=>localStorage.clear());
    }
    if(!mobile)for(const [name,zone,eye,aim,time='17:00'] of detailedViews){
      await page.evaluate(async({zone,name})=>{
        const q=window.__storyQA;
        if(q.worldRouter.activeZoneId!==zone){await q.prefetch({zoneId:zone});q.load(zone);}
        if(name==='4F-ward')q.worldRouter.activeZoneInstance.accessDoors?.room_408?.setClosed(false);
        q.uiManager.closeAllTransientOverlays();
        q.uiManager.dialogueSequence=null;
        q.uiManager.subtitleEl.classList.remove('visible');
        clearTimeout(q.uiManager.subtitleTimer);
      },{zone,name});
      await settled(page);
      await capture(page,'desktop-'+name,{name,eye,aim,time});
    }
    if(!mobile&&!before){
      report.reads=[];
      for(const [zone,id,eye,aim,expected] of documents){
        const selected=await page.evaluate(async({zone,eye,aim})=>{
          const q=window.__storyQA,c=q.controller;
          q.uiManager.closeAllTransientOverlays();q.uiManager.dialogueSequence=null;
          await q.prefetch({zoneId:zone});q.load(zone);
          const [x,z]=eye;
          if(c.supportedHeight(x,z)===null||c.checkCollision(x,z))return null;
          c.enabled=true;c.teleport(x,c.eyeHeight,z);
          return q.lookAt(aim).current;
        },{zone,eye,aim});
        assert.equal(selected,id);
        await page.keyboard.press('e');
        await page.waitForSelector('#archive-modal.active',{timeout:15000});
        const title=await page.locator('#archive-document-title').innerText();
        const text=await page.locator('#archive-document-page').innerText();
        assert.match(title,expected);assert(text.length>12,id);
        await page.locator('#btn-close-archive').click();
        await page.waitForSelector('#archive-modal.active',{state:'hidden'});
        report.reads.push({zone,id,eye,title});
      }
    }
  }finally{await context.close();}
}
try{
  await run(false);
  await run(true);
  assert.deepEqual(report.errors,[]);
}catch(error){
  report.errors.push(error.stack);
  throw error;
}finally{
  await writeFile(resolve(output,'report.json'),JSON.stringify(report,null,2));
  await browser.close();
  await server?.close();
}
