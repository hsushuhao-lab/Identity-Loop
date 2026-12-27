import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [source='dist',out='qa-results/phase3-gallery']=process.argv.slice(2);
const local=!/^https?:/.test(source);
const server=local?await preview({configFile:false,build:{outDir:source},preview:{host:'127.0.0.1',port:0}}):null;
const origin=local?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={errors:[],views:[],read:[]};
await mkdir(out,{recursive:true});
try{
  const page=await browser.newPage({viewport:{width:1024,height:640}});
  page.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message);});
  async function load(query,key){
    await page.goto(origin+'?qa=story&'+query,{waitUntil:'domcontentloaded',timeout:100000});
    await page.waitForFunction(key=>performance.getEntriesByName('remaster:'+key+':ready').length>0&&
      !document.getElementById('asset-loading-mask'),key,{timeout:90000});
    await page.evaluate(()=>{
      const q=window.__storyQA,quality=q.qualitySettings,render=quality.render.bind(quality);
      quality.render=()=>false;
      window.drawExhibit=()=>{quality.lastRender=0;render(performance.now());};
    });
  }
  async function view(name,eye,target,id){
    const result=await page.evaluate(async({eye,target})=>{
      const q=window.__storyQA,c=q.controller;
      if(c.checkCollision(eye[0],eye[2])||c.supportedHeight(eye[0],eye[2])===null)throw Error('No footing '+eye);
      c.teleport(...eye);
      q.lookAt(target);
      await new Promise(resolve=>requestAnimationFrame(resolve));
      window.drawExhibit();
      c.updateRaycast();
      return c.currentInteractable?.doorId??c.currentInteractable?.id??null;
    },{eye,target});
    await page.screenshot({path:out+'/'+name+'.png'});
    console.log(name,result);
    report.views.push({name,eye,target,result});
    if(id)assert.equal(result,id,name);
  }
  async function read(title){
    await page.keyboard.press('e');
    await page.locator('#archive-modal.active').waitFor({timeout:9000});
    assert.equal(await page.locator('#archive-document-title').innerText(),title);
    // Both halves of the card are on the one sheet.
    assert.equal(await page.locator('#btn-archive-next').isVisible(),false);assert((await page.locator('#archive-document-page').innerText()).split('\n\n').length>=2);
    await page.locator('#btn-close-archive').click();
    await page.waitForFunction(()=>window.__storyQA.controller.enabled);
    report.read.push(title);
  }
  await load('identity=ZHOU','gallery8');
  await view('photo',[-5.2,1.7,-14.6],[-5.2,1.62,-18.33],'IDENTITY_HISTORY_GROUP_PHOTO');
  await view('gate',[17.6,1.7,-10],[20.5,1.5,-10],'BRIDGE_ACCESS');
  await view('cabinet',[10.35,1.7,-9.42],[10.35,.956,-8.22],'HERITAGE_CAMERA_8F');
  await read('院史攝影室・器材借用卡');
  await page.evaluate(()=>{const q=window.__storyQA;q.gameState.setGameTime('21:17');q.worldRouter.activeZoneInstance.update();});
  await view('after-hours',[10.13,1.7,-8.86],[10.35,.939,-8.21],'HERITAGE_CAMERA_8F');
  assert(await page.evaluate(()=>{
    const z=window.__storyQA.worldRouter.activeZoneInstance,gate=z.accessDoors.BRIDGE_ACCESS;
    gate.setClosed(false);
    const open=gate.leaves.every(leaf=>leaf.children.some(child=>child.name.startsWith('Gate')&&child.position.length()===0));
    gate.setClosed(true);
    return open&&z.lens.material.emissive.getHex()===0xff2112;
  }));
  await load('mode=linear&zone=first_campus_2f','emergency2');
  await view('triage',[3.5,1.7,5],[3.5,1.48,3.48],'ER_NURSE_COMPUTERS');
  await view('doctor',[12.53,1.7,-6.87],[13,1.19,-8.28],'ER_DOCTOR_CHARTING');
  await view('wash',[3.46,1.7,-8.05],[3.45,.89,-8.91]);
  await view('inventory',[4.85,1.7,-7.65],[4.76,1.97,-9.1],'ER_TREATMENT_INVENTORY');
  await read('處置室・夜間交接');
  assert(await page.evaluate(()=>{
    const q=window.__storyQA,z=q.worldRouter.activeZoneInstance;
    if(z.ghostRegistrationSlip.visible)return false;
    q.setFlag('GHOST_REGISTRATION_AVAILABLE');z.registrationStage=3;z.syncStoryState();
    return z.ghostRegistrationSlip.visible;
  }));
  await view('print',[3.5,1.7,4.39],[3.593,1.235,3.602],'ER_NURSE_COMPUTERS');
  assert.deepEqual(report.errors,[]);
}finally{
  await writeFile(out+'/result.json',JSON.stringify(report,null,2));
  await browser.close();await server?.close();
}
