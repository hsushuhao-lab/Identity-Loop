import {checkCandidates,confirmSignOut,fillSignOut,reachBoard} from './sign-out-steps.mjs';
import {assertRead,filmState,readFilm} from './film-steps.mjs';
import {chromium} from 'playwright';
import {preview} from 'vite';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {IdentityManager,IDENTITY_STORAGE_KEY as PLAYER_SAVE_KEY,QA_STORAGE_PREFIX,IDENTITY_PROFILES} from '../src/core/IdentityManager.js';
// ?qa=story reads and writes its own save slot, never the player's.
const IDENTITY_STORAGE_KEY=QA_STORAGE_PREFIX+PLAYER_SAVE_KEY;
const out=process.argv[2]||'qa-results/m9/browser';await mkdir(out,{recursive:true});
const supplied=process.argv[3],server=supplied?null:await preview({root:fileURLToPath(new URL('..',import.meta.url)),preview:{host:'127.0.0.1',port:4201,strictPort:true}});
const base=supplied||'http://127.0.0.1:4201/';
const assets=await readdir('dist/assets'),js=await readFile('dist/assets/'+assets.find(x=>/^index-.*\.js$/.test(x)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)?.[1];assert(loop);
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={base,method:'Production bundle, persisted M9 checkpoint fixture. Physically supported unobstructed terminal approach, real E keys, radio controls and final submit. World rendering sampled; the ending film is read page by page with real keys, presses and holds. PNGs taken as each new view opens. Not a whole-route walkthrough.',checks:[],errors:[],resources:[],screenshots:[]};
const save=()=>writeFile(out+'/result.json',JSON.stringify(report,null,2));
let page;
async function shot(name){await page.screenshot({path:`${out}/${name}.png`,timeout:30000});report.screenshots.push(name+'.png');}
async function start(identity,width=1280){
 if(page)await page.close();page=await browser.newPage({viewport:{width,height:860},hasTouch:width<600});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('response',r=>{if(r.status()>=400)report.resources.push(`${r.status()} ${r.url()}`);});
 const manager=IdentityManager.createForTest(identity);while(manager.currentRouteStep!=='M9')manager.completeRouteStep(manager.currentRouteStep);delete manager.runSave.notesRevision;
 await page.addInitScript(({loop,key,state})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,state);
  const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>{if(fn.name===loop){window.__m9WorldFrame=fn;return 0;}return raf(fn);};
 },{loop,key:IDENTITY_STORAGE_KEY,state:JSON.stringify(manager.snapshot())});
 await page.goto(base+'?qa=story',{waitUntil:'load',timeout:120000});
 await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector&&!window.__storyQA.identityRouteDirector.busy,{},{timeout:120000});
 const hit=await page.evaluate(()=>{
  const q=window.__storyQA,z=q.worldRouter.activeZoneInstance,c=q.controller,o=q.identityRouteDirector.boundTarget?.object;
  if(!o)throw Error('M9 terminal not bound');z.zoneGroup.updateMatrixWorld(true);const center=o.getWorldPosition(c.position.clone()),ray=new c.raycaster.constructor();
  const visible=o=>{for(let p=o;p;p=p.parent)if(p.visible===false)return false;return true;};
  for(const dy of [0,.08,-.08])for(const r of [.85,1.2,1.6,2,2.6])for(let i=0;i<48;i++){
   const a=i*Math.PI/24,x=center.x+r*Math.cos(a),zz=center.z+r*Math.sin(a);c.teleport(x,1.7,zz);
   if(c.checkCollision(x,zz)||c.supportedHeight(x,zz)===null)continue;
   const target=center.clone();target.y+=dy;const delta=target.clone().sub(c.camera.position),distance=delta.length();ray.set(c.camera.position,delta.normalize());ray.far=distance+.01;
   const h=ray.intersectObject(z.zoneGroup,true).find(h=>visible(h.object)&&(Array.isArray(h.object.material)?h.object.material:[h.object.material]).some(m=>m&&m.visible!==false&&(!m.transparent||m.opacity>=.85)));
   let own=false;for(let p=h?.object;p;p=p.parent)if(p===o||(o.parent!==z.zoneGroup&&p===o.parent))own=true;
   if(h&&!own&&h.distance<distance-.025)continue;
   if(q.lookAt(target.toArray()).current===o.userData.id){c.enabled=true;window.__m9WorldFrame?.();return {eye:c.camera.position.toArray(),target:target.toArray(),id:o.userData.id};}
  }throw Error('No accessible terminal target');
 });
 await page.keyboard.press('KeyE');
 for(let i=0;i<15;i++){if(!await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence))break;await page.keyboard.press('KeyE');}
 await page.locator('#identity-loop-panel.m9-open').waitFor();
 await reachBoard(page);
 await checkCandidates(page);
 return hit;
}
const choose=name=>fillSignOut(page,name);
async function check(name,fn){const details=await fn();report.checks.push({name,status:'PASS',details});await save();console.log('M9_PASS',name);}
async function current(){return page.evaluate(()=>window.__storyQA.identityManager.snapshot());}
try{
 for(const [i,id]of ['LI','ZHANG','ZHOU','CHEN'].entries()){
  const width=i===3?390:1280;const hit=await start(id,width);
  await check(`${id}: no name is offered, one question stands there and is readable`,async()=>{
   assert.equal(await page.locator('.so-choice').first().isVisible(),true);
   // Nothing is filled in, and no place looks different from the others.
   assert.equal(await page.locator('.so-slip').isVisible(),false);assert.equal(await page.locator('.so-sign').isVisible(),false);
   assert.equal(await page.locator('.so-choice').evaluateAll(type=>new Set(type.map(t=>t.className+getComputedStyle(t).opacity+getComputedStyle(t).color+t.disabled)).size),1);
   assert(await page.locator('.so-choice').evaluateAll(list=>list.every(b=>b.getBoundingClientRect().height>=44)),'large enough for a finger');
   await shot(`${id}-M9-clues-${width}`);
   await choose(id);await page.evaluate(()=>window.__m9WorldFrame?.());await shot(`${id}-M9-choice-name-${width}`);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   return {hit,width,selectedName:IDENTITY_PROFILES[id].name};
  });
  await check(`${id}: correct name plays its own film to the last page, with the player's hands`,async()=>{
   assert.deepEqual(await confirmSignOut(page),[]);
   const saved=await current();assert.equal(saved.runSave.m9CommittedChoice,id);assert.equal(saved.runSave.m9CommittedEmployeeChoice,undefined);assert.deepEqual(saved.metaSave.completedGoodEnds,[id]);
   await page.waitForFunction(()=>window.__storyQA.identityGoodEndingDirector?.status==='playing',{},{timeout:60000});
   assert.equal(await page.locator('#identity-good-ending').getAttribute('data-identity'),id);
   const views=[],order=[];
   const read=await readFilm(page,'#identity-good-ending',{mobile:width<600,onShot:async(name,state)=>{
    assert(state.picture,'the picture was built');
    views.push(JSON.stringify(await page.evaluate(()=>window.__storyQA.identityGoodEndingDirector.film.camera.position.toArray().map(n=>+n.toFixed(2)))));
    await shot(`${id}-ending-${order.push(name)}-${name}`);
   }});
   assertRead(read,14);
   assert(read.acts.length>=1,'the ending is done by hand, not watched');
   assert(new Set(read.shots).size>=5&&new Set(views).size>=4,'every place has its own view');
   assert.equal(await page.evaluate(()=>window.__storyQA.identityGoodEndingDirector.status),'complete');
   await page.locator('#identity-good-ending').waitFor({state:'detached'});
   assert.equal(await page.locator('#final-success-modal.active').count(),0,'do not run the generic linear Zhang ending');
   assert.equal(await page.evaluate(()=>window.__storyQA.identityGoodEndingDirector.film),null);
   assert.deepEqual(await page.evaluate(id=>window.__storyQA.identityLoopPanel.commit(id,id),id),{ok:false,reason:'ALREADY_COMMITTED'});
   assert.deepEqual(await current(),saved);await shot(`${id}-ending-summary`);
   return {read,saved};
  });
  await check(`${id}: finalized reload stays locked, explicit replay waits on every page and skips safely`,async()=>{
   const saved=await current();await page.reload({waitUntil:'load'});await page.waitForFunction(()=>window.__storyQA?.identityManager.runSave.runEnded,{},{timeout:120000});
   assert.equal(await page.locator('#identity-good-ending').count(),0,'it does not play again by itself');
   await page.locator('.identity-ending-replay').click();
   const read=await readFilm(page,'#identity-good-ending',{until:state=>state.page>=2});
   // Left alone, a page stays. Nothing runs on a clock.
   const at=read.pages.at(-1);await page.waitForTimeout(6000);
   assert.equal((await filmState(page,'#identity-good-ending')).page,at);
   await page.locator('#identity-good-ending [data-film-skip]').click();
   await page.locator('#identity-good-ending').waitFor({state:'detached'});assert.deepEqual(await current(),saved);
   return {waitedOn:at,replayedWithoutAnotherCommit:true};
  });
 }
 for(const id of ['LI','ZHANG','ZHOU','CHEN']){
  const name=['LI','ZHANG','ZHOU','CHEN'].find(x=>x!==id);
   await start(id);await choose(name);
   await check(`${id}: wrong name is a bad ending, including reload, and can be taken back at the terminal`,async()=>{
    assert((await confirmSignOut(page)).length>4);await page.waitForFunction(()=>window.__storyQA.identityManager.runSave.runEnded);
    const saved=await current();assert.deepEqual(saved.metaSave.completedGoodEnds,[]);
    assert.equal(saved.runSave.m9CommittedChoice,name);assert.equal(saved.runSave.m9CommittedEmployeeChoice,undefined);
    assert.equal(await page.evaluate(()=>window.__storyQA.identityManager.committedM9Result.type),'WRONG_MEMORY_BAD_END');
    assert.equal(await page.evaluate(()=>window.__storyQA.gameState.getFlag('FINAL_PATIENTIZATION_ACTIVE')),true);
    assert.equal(await page.locator('#identity-good-ending').count(),0);
     await page.locator('#patientization-film').waitFor({timeout:60000});
     await shot(`${id}-wrong-name-locked`);
     await page.reload({waitUntil:'load'});await page.waitForFunction(()=>window.__storyQA?.identityManager.runSave.runEnded,{},{timeout:120000});
     assert.equal(await page.evaluate(()=>window.__storyQA.identityManager.committedM9Result.type),'WRONG_MEMORY_BAD_END');
     assert.equal(await page.locator('#identity-loop-panel.m9-open').count(),0);assert.deepEqual(await current(),saved);
    assert.equal((await page.evaluate(id=>window.__storyQA.identityLoopPanel.commit(id,id),id)).reason,'ALREADY_COMMITTED');
    // The night is not lost: the same shift, before the terminal, with everything that was found.
    await page.evaluate(()=>{const p=window.__storyQA.identityLoopPanel,m=window.__storyQA.identityManager;p.showEnding(m.committedM9Result);document.getElementById('patientization-film')?.remove();});
    await Promise.all([page.waitForEvent('load',{timeout:120000}),page.locator('.identity-ending-replay').evaluate(button=>button.click())]);
    await page.waitForFunction(()=>window.__storyQA?.identityManager.currentRouteStep==='M9'&&!window.__storyQA.identityManager.runSave.runEnded,{},{timeout:120000});
    const back=await current();assert.deepEqual(back.runSave.notes,saved.runSave.notes);assert.equal(back.metaSave.lastWrongName[id],name);return saved.runSave;
   });
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.resources,[]);report.verdict='PASS';
}catch(error){report.verdict='FAIL';report.failure=String(error.stack);console.error(error);if(page)try{await shot('failure');}catch{}process.exitCode=1;}
finally{await save();await browser.close();if(server)await new Promise(resolve=>server.httpServer.close(resolve));}
