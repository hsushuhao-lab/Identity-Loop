import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';
import {flaskDocument} from '../src/story/FlaskRecords.js';

const ids=['FLASK_302','FLASK_316','FLASK_STATION','FLASK_401','FLASK_DUTY'];
const eyePositions=[[-9.75,-5.25],[6.57,7.59],[-2.24,-1.40],[-10.44,-3],[-10.44,8.41]];
const freshMemory=()=>({data:{journalNotes:[]},addJournalNote(id,text){
  if(!this.data.journalNotes.some(note=>note.id===id))this.data.journalNotes.push({id,text});
}});
for(const id of ids){
  const voices=['ZHANG','LI','ZHOU','CHEN'].map(identity=>flaskDocument(id,identity,freshMemory()).pages[1]);
  assert.equal(new Set(voices).size,4);
}
for(const order of [ids,[...ids].reverse()]){
  const memory=freshMemory();
  for(const id of order)flaskDocument(id,'ZHOU',memory).onComplete();
  assert.equal(memory.data.journalNotes.length,6);
  const reread=flaskDocument(order[0],'ZHOU',memory);
  assert.match(reread.pages.at(-1),/還給妳留了半蓋/);
  reread.onComplete();
  assert.equal(memory.data.journalNotes.length,6);
}
if(process.argv.includes('--story-only'))process.exit(0);

const out='qa-results/flask-records';
await mkdir(out,{recursive:true});
const server=await preview({build:{outDir:process.argv[2]||'dist'},preview:{host:'127.0.0.1',port:4266,strictPort:true}});
let browser;
try{
  browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const results=[];
  for(const touch of [false,true]){
    const identity=touch?'CHEN':'LI';
    const page=await browser.newPage({hasTouch:touch,isMobile:touch,viewport:touch?{width:844,height:390}:{width:1080,height:640}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:4266/?qa=story&identity='+identity,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__storyQA?.controller.enabled&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
    await page.evaluate(()=>{
      const quality=window.__storyQA.qualitySettings,render=quality.render.bind(quality);
      window.renderRecordFrame=()=>{quality.lastRender=0;render(performance.now());};
      quality.render=()=>false;
    });
    for(let stable=0,i=0;stable<4&&i<75;i++){
      await page.waitForTimeout(330);
      const state=await page.evaluate(()=>{const q=window.__storyQA;return {dialogue:!!q.uiManager.dialogueSequence,ready:q.controller.enabled&&!q.identityRouteDirector.busy};});
      if(state.dialogue){
        if(touch)await page.locator('#touch-continue').tap();else await page.keyboard.press('e');
      }
      stable=state.ready&&!state.dialogue?stable+1:0;
    }
    const act=async selector=>touch?page.locator(selector).tap():page.locator(selector).click();
    const interact=async()=>touch?act('#touch-interact'):page.keyboard.press('e');
    const startStep=await page.evaluate(()=>window.__storyQA.identityManager.currentRouteStep);
    for(const [i,id] of [...ids,ids[0]].entries()){
      const index=ids.indexOf(id),stand=eyePositions[index],zone=index<2?'first_campus_3f':'first_campus_4f';
      const pick=await page.evaluate(async({zone,id,stand})=>{
        const q=window.__storyQA;
        if(q.worldRouter.activeZoneId!==zone){await q.prefetch({zoneId:zone});q.load(zone);}
        const mesh=q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName(id);
        const [x,z]=stand;
        q.controller.teleport(x,1.7,z);
        const target=id==='FLASK_316'?[5.542,.876,6.472]:mesh.position.toArray();
        if(id!=='FLASK_316')target[1]+=.02;
        return {blocked:q.controller.checkCollision(x,z),supported:q.controller.supportedHeight(x,z)!==null,picked:q.lookAt(target).current};
      },{zone,id,stand});
      assert.deepEqual(pick,{blocked:false,supported:true,picked:id},identity+'/'+id);
      if(id==='FLASK_DUTY'||id==='FLASK_401'){
        const frameHit=await page.evaluate(id=>{
          const q=window.__storyQA,mesh=q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName(id);
          const print=mesh.children[0],aim=print.getWorldPosition(print.position.clone());
          const hit=q.lookAt(aim.toArray()).current;
          window.renderRecordFrame();return hit;
        },id);
        assert.equal(frameHit,id,'visible framed print');
        await page.screenshot({path:out+'/'+identity+'-'+id+'.png'});
      }
      await interact();
      await page.locator('#archive-modal.active').waitFor({timeout:5000});
      if(i===0){
        await act('#btn-close-archive');
        assert.equal(await page.evaluate(()=>window.__storyQA.persistentMemory.data.journalNotes.some(n=>n.id==='FLASK_302')),false);
        await interact();
        await page.locator('#archive-modal.active').waitFor();
      }
      const title=await page.locator('#archive-document-title').innerText();
      const pages=[await page.locator('#archive-document-page').innerText()];
      while(await page.locator('#btn-archive-next').isEnabled()){
        await act('#btn-archive-next');
        pages.push(await page.locator('#archive-document-page').innerText());
      }
      assert.equal(pages[1],flaskDocument(id,identity,freshMemory()).pages[1]);
      if(i===ids.length-1||i===ids.length)assert.match(pages.at(-1),/還給妳留了半蓋/);
      if(id==='FLASK_DUTY')await page.screenshot({path:out+'/'+identity+'-ending.png'});
      await act('#btn-close-archive');
      const state=await page.evaluate(()=>({enabled:window.__storyQA.controller.enabled,step:window.__storyQA.identityManager.currentRouteStep,
        saved:JSON.parse(localStorage.getItem('IdentyLoop_RuntimeData')).journalNotes.map(n=>n.id)}));
      assert.equal(state.step,startStep);assert(state.enabled&&state.saved.includes(id));
      if(i>=ids.length-1)assert.equal(state.saved.filter(n=>n==='FLASK_RETURN').length,1);
      results.push({identity,id,zone,stand,title,pages:pages.length,selected:pick.picked});
      console.log(identity,id,title,pages.length);
    }
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.__storyQA);
    const restored=await page.evaluate(()=>window.__storyQA.persistentMemory.data.journalNotes.map(note=>note.id));
    for(const id of [...ids,'FLASK_RETURN'])assert.equal(restored.filter(key=>key===id).length,1);
    assert.deepEqual(errors,[]);
    await page.close();
  }
  await writeFile(out+'/results.json',JSON.stringify(results,null,2));
}finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
