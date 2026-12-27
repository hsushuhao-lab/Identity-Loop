// Every thing one can press, on every floor, is pressed once in the built game: something has to answer, whatever opens has
// to close again by the keys of the game, and afterwards the player can walk. No page error. The story is left alone: it runs
// in test-identity-routes-browser.mjs. node scripts/test-press-everything-browser.mjs <url> <out> [zone,zone] [identity]
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright';
const [url,out='qa-results/press-everything',only='',who='ZHOU']=process.argv.slice(2);assert(url,'the address of a build');mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),context=await browser.newContext({viewport:{width:900,height:560}}),page=await context.newPage(),errors=[];
page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));
const start=async()=>{
  await page.goto(url+'?qa=story&identity='+who);await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.querySelector('#asset-loading-mask'));
  await page.evaluate(()=>{const q=window.__storyQA;clearTimeout(q.identityRouteDirector.autoTimer);q.uiManager.dialogueSequence=null;q.identityRouteDirector.busy=false;q.controller.enabled=true;q.nightScareDirector.cooldown=9e5;q.stalkerEncounters.cooldown=9e5;q.nightThreatDirector.isEnabled=()=>false;q.qualitySettings.render=()=>false;
    q.identityRouteDirector.handleInteraction&&(window.__route=q.identityRouteDirector.boundTarget?.object?.userData?.id);
    window.__answers=0;new MutationObserver(list=>{for(const m of list){const e=m.target.nodeType===1?m.target:m.target.parentElement;if(e&&!e.closest?.('#identity-objective,#interaction-prompt,#crosshair,canvas'))window.__answers++;}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden']});
    for(let o=q.soundManager;o&&o!==Object.prototype;o=Object.getPrototypeOf(o))for(const k of Object.getOwnPropertyNames(o)){let f;try{f=q.soundManager[k];}catch{continue;}if(typeof f!=='function'||k==='constructor'||!/^play|Sound|tone|noise/i.test(k))continue;q.soundManager[k]=function(...a){window.__answers++;return f.apply(this,a);};}
  });
};
await start();
const zones=(await page.evaluate(()=>Object.keys(window.__storyQA.worldRouter.zones))).filter(z=>!only||only.split(',').includes(z));assert(zones.length);
const enter=zone=>page.evaluate(async z=>{const q=window.__storyQA;await q.prefetch?.({zoneId:z}).catch(()=>{});q.worldRouter.loadZone(z);await new Promise(r=>setTimeout(r,250));q.controller.enabled=true;const zoneNow=q.worldRouter.activeZoneInstance;for(const d of Object.values(zoneNow.accessDoors||{}))if(!d.portal)d.setClosed?.(false);
  return zoneNow.interactables.map(o=>o.userData||o).filter(d=>d&&d.interactable!==false&&d.id&&d.type).map(d=>({id:d.id,type:d.type,label:d.label||''}));},zone);
const free=()=>page.evaluate(()=>{const q=window.__storyQA,u=q.uiManager;return q.controller.enabled&&!u.dialogueSequence&&!document.querySelector('.modal.active,[class*=modal].active,#archive-modal.active,#hand-panel,#hand-bar');});
const bad=[],report=[];
for(const zone of zones){
  let list=await enter(zone);const seen=new Set();list=list.filter(d=>!seen.has(d.id)&&seen.add(d.id));let pressed=0;
  for(const thing of list){
    const ready=await page.evaluate(({id})=>{const q=window.__storyQA,o=q.worldRouter.activeZoneInstance.interactables.map(o=>o.userData||o).find(d=>d.id===id);if(!o||o.interactable===false)return false;q.controller.enabled=true;window.__answers=0;window.__pressed=Promise.resolve(q.controller.onInteract(o)).catch(e=>{window.__broken=String(e?.stack||e);});return true;},thing);
    if(!ready)continue;pressed++;await page.waitForTimeout(260);const from=Date.now();let back=false,answered=0;
    while(Date.now()-from<26000){
      answered=Math.max(answered,await page.evaluate(()=>window.__answers));
      if(await free()&&(answered||Date.now()-from>2500)){back=true;break;}
      // What a player would do: go on with E, choose the first answer, put the thing down with Escape.
      const choice=page.locator('.dialogue-choice:visible,.choice-button:visible,[data-choice]:visible').first();
      if(await choice.count())await choice.click({timeout:1500}).catch(()=>{});else await page.keyboard.press((Date.now()-from)%900<450?'KeyE':'Escape');
      await page.waitForTimeout(170);
    }
    const broken=await page.evaluate(()=>{const b=window.__broken;window.__broken=null;return b;}),here=await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneId);
    const row={zone,...thing,answered:answered>0,back,seconds:+((Date.now()-from)/1000).toFixed(1),...(broken&&{broken:broken.slice(0,300)}),...(here!==zone&&{went:here})};report.push(row);
    if(!row.answered||!back||broken){bad.push(row);await page.screenshot({path:`${out}/bad-${zone}-${thing.id.replace(/[^\w-]/g,'_')}.png`}).catch(()=>{});console.log('BAD',JSON.stringify(row));}
    if(!back||here!==zone){if(!back)await start();await enter(zone);}
  }
  console.log(`${zone}: ${pressed} of ${list.length} pressed`);
}
writeFileSync(`${out}/report-${zones[0]}.json`,JSON.stringify({report,errors},null,1));await browser.close();
if(errors.length)console.log('PAGE ERRORS',[...new Set(errors)].slice(0,8).join('\n'));
console.log(`${report.length} things pressed on ${zones.length} floors, ${bad.length} bad, ${errors.length} page errors`);process.exit(bad.length||errors.length?1:0);
