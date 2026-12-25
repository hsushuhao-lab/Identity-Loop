// Seed checkpoints as in the route suite. Limit software rendering, keep key and UI handlers live.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {readFile,readdir,mkdir} from 'node:fs/promises';

const out=process.argv[2]||'qa-results/night-art';
await mkdir(out,{recursive:true});
const files=await readdir('dist/assets');
const js=await readFile('dist/assets/'+files.find(f=>/^index-.*\.js$/.test(f)),'utf8');
const loop=js.match(/function ([$\w]+)\(\)\{(?:if\()?requestAnimationFrame\(\1\)/)[1];
const server=await preview({preview:{host:'127.0.0.1',port:4301,strictPort:true}});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({hasTouch:true,viewport:{width:1200,height:780}});
const errors=[];page.on('console',msg=>{if(msg.type()==='error'){errors.push(msg.text().slice(-650));console.error(errors.at(-1))}});
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
async function capture(name){
 await page.evaluate(()=>{
   const q=window.__storyQA;
   q.qualitySettings.renderer.info.reset();q.qualitySettings.composer.render();
 });
 await page.waitForTimeout(550);
 await page.screenshot({path:out+'/'+name+'.png'});
}
try{
 await page.addInitScript(name=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>{if(fn.name===name){window.frame=fn;return 0}return raf(fn)};
 },loop);
 const url='http://127.0.0.1:4301/?qa=story&identity=LI';
 // Hold the initial module for an opening screen shot without racing local loads.
 let start;
 const loading=new Promise(resolve=>{start=resolve;});
 await page.route('**/assets/index-*.js',async route=>{await loading;await route.continue();});
 await page.goto(url,{waitUntil:'commit',timeout:90000});
 await page.waitForResponse(r=>r.url().endsWith('night-corridor.webp'),{timeout:8000}).catch(()=>{});
 await page.locator('#game-opening-title').waitFor();
 await page.screenshot({path:out+'/opening.png'});
 start();
 await page.waitForFunction(()=>window.frame&&window.__storyQA?.identityRouteDirector&&!window.__storyQA.identityRouteDirector.busy,null,{timeout:90000});
 await page.evaluate(()=>window.__storyQA.touchControls.setActive(false));
 const view=async(name,position,target,zone)=>{
   const hit=await page.evaluate(async({position,target,zone})=>{
     const q=window.__storyQA;
     if(zone)q.load(zone);
     q.controller.enabled=true;
     q.controller.teleport(...position);
     const z=q.worldRouter.activeZoneInstance;
     z.zoneGroup.updateMatrixWorld(true);
     const a=q.lookAt(target);
     q.qualitySettings.renderer.info.reset();q.qualitySettings.composer.render();
     return a.current;
   },{position,target,zone});
   await page.waitForTimeout(800);
   await capture(name);
   const stats=await page.evaluate(()=>window.__storyQA.qualitySettings.snapshot());
   console.log(name,hit,stats.drawCalls,stats.triangles);
   if(name==='gallery')assert.notEqual(hit,'NIGHT_NOTE_first_campus_4f');
   if(name==='volunteer')assert.equal(hit,'staff:volunteer');
   if(name==='gallery'||name==='volunteer'||name==='bridge'||name==='window'){
     const detail={gallery:'GalleryOil_first_campus_4f',volunteer:'WitnessFace_volunteer',
       bridge:'PastelWindowLight',window:'PastelWindowLight'}[name];
     assert(await page.evaluate(detail=>{
       const z=window.__storyQA.worldRouter.activeZoneInstance;
       const object=z.zoneGroup.getObjectByName(detail);
       return object?.visible&&(!detail.startsWith('Witness')||object.material.map?.image?.width>0);
     },detail),detail+' was not loaded');
   }
 };
 await view('light',[2.52,1.7,1.58],[4.92,1.42,-1.9]);
 await view('window',[4.08,1.7,-.67],[4.58,1.9,-2.235]);
 await view('bridge',[13.15,1.7,.85],[16.97,1.36,-1.32],'skybridge');
 await view('gallery',[5.62,1.7,7.1],[7.78,1.57,7.19],'first_campus_4f');
 await page.evaluate(()=>{
   const slider=document.getElementById('paint-strength');
   slider.value=0;slider.dispatchEvent(new Event('input'));
 });
 await capture('unpainted');
 assert(!(await readFile(out+'/gallery.png')).equals(await readFile(out+'/unpainted.png')));
 await page.evaluate(()=>{
   const slider=document.getElementById('paint-strength');
   slider.value=1;slider.dispatchEvent(new Event('input'));
 });
 await view('volunteer',[1.24,1.7,-.39],[1.24,1.43,.92],'first_campus_1f');
 await view('lobby',[.65,1.7,-3.4],[1.4,1.49,.94]);
 assert.deepEqual(errors,[]);
}finally{await browser.close();await server.close()}
