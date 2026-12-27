import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const [source='dist',out='qa-results/shift-hauntings']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const server=source.startsWith('http')?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const url=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({channel:process.env.RELEASE_BROWSER||'chromium'});
const page=await browser.newPage({viewport:{width:960,height:600}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
await page.goto(url+'?qa=story&identity=LI&v='+process.env.GITHUB_SHA,{waitUntil:'domcontentloaded',timeout:90000});
await page.waitForFunction(()=>window.__storyQA?.identityRouteDirector&&!document.querySelector('#asset-loading-mask'),null,{timeout:90000});
if(process.env.GITHUB_SHA)assert.equal(await page.locator('meta[name=identity-loop-build]').getAttribute('content'),process.env.GITHUB_SHA);
const shot=async name=>{
  await page.evaluate(()=>{const q=window.__storyQA.qualitySettings;q.lastRender=0;q.render(performance.now());});
  await page.screenshot({path:out+'/'+name+'.png'});
};
const views=[
  ['first_campus_4f','408',9.69,-8.25,11.9,-9],
  ['first_campus_4f','station',1.6,-3,4.55,-3.63],
  ['first_campus_4f','first-duty',-9.83,6.49,-11.73,8.02],
  ['first_campus_4f','cranes',-2,-10,-3.85,-11.57],
  ['second_campus_5f','504',66.52,-18.96,65,-21.8],
  ['second_campus_5f','5-station',73.6,-3,76.55,-3.63],
  ['second_campus_5f','second-duty',82.89,7.97,81.86,9.30],
  ['second_campus_5f','ferry',70,-10,68.15,-11.57],
  ['first_campus_2f','er',3.5,5,3.5,0],
  ['first_campus_3f','316',5.6,5,5.6,2],
  ['first_campus_1f','lobby',0,-6,0,-2],
  ['first_campus_8f','gallery',-5.2,0,-5.2,-6],
  ['skybridge','bridge',30,0,36,0],
  ['second_campus_2f','lift',72,9.8,72,4],
  ['second_campus_1f','hill',72,-4,72,-1],
  ['ward_service_annex','annex',0,5.8,0,0],
  ['phantom_6f','six',0,1,0,-3],
  ['b1_dispatch_hub','b1',0,1.2,0,-3],
  ['b2_archive','b2',0,1,0,-3]
];
for(const [id,name,x,z,tx,tz] of views){
  const result=await page.evaluate(async({id,x,z,tx,tz})=>{
    const q=window.__storyQA,u=q.uiManager,r=q.worldRouter,c=q.controller;
    u.closeAllTransientOverlays();u.dialogueSequence=null;u.subtitleEl.classList.remove('visible');
    if(r.activeZoneId!==id){await q.prefetch({zoneId:id});q.load(id);}
    c.enabled=true;q.identityRouteDirector.busy=false;
    if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)throw Error('Invalid standing point '+id+' '+x+' '+z);
    c.teleport(x,c.eyeHeight,z);q.lookAt([tx,1.25,tz]);
    const zone=r.activeZoneInstance,root=zone.zoneGroup;
    root.updateMatrixWorld(true);
    const find=()=>root.children.find(o=>o.name.startsWith('ShiftHaunt_'));
    const tick=()=>r.hauntings(zone,id,r.camera,.1,'00:33');
    const existing=find();
    for(let n=0;n<65&&existing&&find()===existing;n++)tick();
    for(let n=0;n<600&&!find();n++)tick();
    const mark=find();if(!mark)throw Error('No event '+id+' '+x+' '+z);
    for(let n=0;n<24;n++)tick();
    if(mark.children.some(m=>!m.material.opacity||m.userData.interactable))throw Error('hidden or blocks interaction');
    c.enabled=false;
    return [mark.name,mark.children.length,mark.children[0].rotation.x===0?'wall':'ground'];
  },{id,x,z,tx,tz});
  console.log('PASS',name,...result);
  await shot(name);
  if(name==='station'||name==='5-station')await page.waitForFunction(()=>{
    const root=window.__storyQA.worldRouter.activeZoneInstance.zoneGroup;
    return ['MedicineCart','TreatmentCart'].every(part=>root.getObjectByName(part)?.parent.name.startsWith('ClinicalProp_'));
  },null,{timeout:30000});
}
assert.deepEqual(errors,[]);
}finally{await browser.close();await server?.close();}
