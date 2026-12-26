// 504B's password, walked the way a player finds it: her bed after the route is done
// with it, the second phone in the monitor room, the bridge, 王世榮's desk, and the
// message in the morning. Usage: node scripts/test-night-promises-browser.mjs [dist|url] [out]
import {signOut} from './sign-out-steps.mjs';
import {bridgeReply,nightLetter} from '../src/story/NightPromises.js';
import {storyStep} from '../src/story/StoryScript.js';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';

const [source='dist',out='qa-results/night-promises']=process.argv.slice(2);
const server=/^https?:/.test(source)?null:await preview({configFile:false,base:'./',build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const url=server?'http://127.0.0.1:'+server.httpServer.address().port+'/':source;
const browser=await chromium.launch({channel:process.env.RELEASE_BROWSER||'chromium'});
await mkdir(out,{recursive:true});
const errors=[];

// phrase: what is agreed at the bed. line: which of the two calls is put through.
const NIGHTS=[
  {id:'LI',phrase:1,line:0,last:0,evidence:['promise:boat','line:echo','promise:upstairs']},
  {id:'ZHOU',phrase:0,line:0,last:1,evidence:['promise:sun','line:patient','promise:lobby']}
];

async function night({id,phrase,line,last,evidence}){
  const page=await browser.newPage({viewport:{width:1280,height:760}});
  page.on('pageerror',error=>errors.push(id+' '+error));
  page.setDefaultTimeout(20000);
  const visit=async(query,over=false)=>{
    await page.goto(url+'?qa=story&v='+(process.env.GITHUB_SHA||'local')+query,{waitUntil:'domcontentloaded',timeout:100000});
    // A finished night has no chapter to wait for.
    await page.waitForFunction(over=>{const d=window.__storyQA?.identityRouteDirector;return (over||d?.step)&&d&&!d.busy&&!document.querySelector('#asset-loading-mask');},over,{timeout:90000});
  };
  const shot=async name=>{await page.waitForTimeout(350);await page.screenshot({path:out+'/'+id+'-'+name+'.png'});};
  /** The shift has got as far as `step`, and the player stands on `zone`. */
  const reach=(step,zone=null,spawn=null,beat=0)=>page.evaluate(async({step,zone,spawn,beat})=>{
    const q=window.__storyQA,m=q.identityManager,d=q.identityRouteDirector,u=q.uiManager,run=m.runSave;
    clearTimeout(d.autoTimer);
    u.closeAllTransientOverlays();u.dialogueSequence=null;u.closeStoryChoice(false);
    run.currentRouteStep=m.route.indexOf(step);run.completedStoryModules=m.route.slice(0,run.currentRouteStep);run.currentMilestone=step;
    // The chapters in between were not played here, so their notes are filled in at the end.
    delete run.notesRevision;m.save();
    d.busy=false;
    if(zone){await d.prepareZone(zone);q.load(zone,spawn);}
    await d.loadCurrentStep({forceLoad:!zone});
    if(beat){d.beatIndex=beat;await d.placeBeat({forceLoad:true});}
    q.controller.enabled=true;
  },{step,zone,spawn,beat});
  /** Finds a place on the floor from which the thing can be aimed at, and looks at it. */
  const aim=target=>page.evaluate(target=>{
    const q=window.__storyQA,c=q.controller;
    const o=q.worldRouter.activeZoneInstance.interactables.find(item=>(item.userData||item).id===target);
    if(!o)throw Error('nothing called '+target);
    o.updateWorldMatrix(true,true);
    const at=o.getWorldPosition(c.position.clone()).toArray();
    for(const height of [at[1],1.05,.75,1.35])for(const dist of [1.55,2.1,1.1,2.6,.85])for(let i=0;i<32;i++){
      const a=i*Math.PI/16,x=at[0]+Math.sin(a)*dist,z=at[2]+Math.cos(a)*dist;
      if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;
      c.teleport(x,1.7,z);
      if(q.lookAt([at[0],height,at[2]]).current===target)return c.currentInteractable.label;
    }
    throw Error('no place to stand for '+target);
  },target);
  // The panel holds the one step that is next; what else is waiting stands in the notebook.
  const tasks=async()=>{
    await page.keyboard.press('Tab');const book=page.locator('#journal-modal.active');await book.waitFor();
    const text=await book.innerText();await page.keyboard.press('Escape');await book.waitFor({state:'detached'}).catch(()=>{});
    await page.waitForFunction(()=>window.__storyQA.controller.enabled);return text;
  };
  const read=async()=>{
    for(let n=0;n<40&&await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence);n++){await page.keyboard.press('KeyE');await page.waitForTimeout(60);}
  };
  const card=page.locator('#story-choice-modal.active');
  const answer=async side=>{
    await card.locator(side?'#btn-story-secondary':'#btn-story-primary').click();
    await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);
    await read();
    await page.waitForFunction(()=>!window.__storyQA.identityRouteDirector.busy&&window.__storyQA.controller.enabled);
  };
  const has=key=>page.evaluate(key=>!!window.__storyQA.identityManager.runSave.evidence[key],key);

  await visit('&identity='+id);
  // Her bed, once the chapter there is over.
  await reach('M5','second_campus_5f','second_5f_lift');
  assert.equal(await aim('SECOND_CHEST_PATIENT'),'和 504B 病人說話');
  assert.match(await tasks(),/504B 還醒著/);
  await page.keyboard.press('KeyE');await card.waitFor();
  assert.match(await card.innerText(),/外面下雨嗎/);
  await shot('1-bedside');await answer(phrase);
  assert(await has(evidence[0]),evidence[0]);
  // Agreed once: afterwards she only reminds the player.
  assert.notEqual(await aim('SECOND_CHEST_PATIENT').catch(()=>''),'和 504B 病人說話');

  // The monitor room: two lamps, two voices. A reload in between forgets nothing.
  await visit('');
  assert(await has(evidence[0]),'the phrase survives a reload');
  await reach('M5','second_campus_2f','second_2f_lift');
  assert.equal(await aim('IDENTITY_SECOND_2F_CCTV_PHONE'),'接起亮著兩盞燈的分機');
  assert.match(await tasks(),/兩盞燈同時亮著/);
  await page.keyboard.press('KeyE');await card.waitFor();
  await shot('2-two-calls');await answer(line);
  assert(await has(evidence[1]),evidence[1]);

  // The bridge answers while the player walks, without taking the controls.
  await reach('M5','skybridge','bridge_from_second');
  const bridge=bridgeReply({[evidence[1]]:true});
  await page.evaluate(()=>{const q=window.__storyQA;clearTimeout(q.identityRouteDirector.autoTimer);q.controller.teleport(54,1.7,0);q.controller.enabled=true;});
  await page.waitForFunction(text=>document.querySelector('#subtitle-text,.subtitle-text,#subtitle')?.textContent.includes(text),bridge.text.slice(1,9));
  assert.equal(await page.evaluate(()=>window.__storyQA.controller.enabled),true,'the reply does not hold the player');
  await shot('3-bridge');

  // 王世榮 between two pages of his own chapter: what he heard, then his last line.
  const beats=storyStep(id,'M7').beats;
  let beat=beats.findLastIndex(({bind})=>[...(bind.ids||[]),...(bind.merged||[])].includes('OLD_GUARD_POST'))+1;
  // Pages that follow by themselves are read before he can be spoken to again.
  while(beats[beat]?.bind.auto)beat++;
  assert(beat>0&&beat<beats.length,'he has pages of his own in this chapter');
  await reach('M7',null,null,beat);
  assert.equal(await aim('OLD_GUARD_POST'),'和王世榮說話');
  await page.keyboard.press('KeyE');
  await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);await shot('4-guard');await read();
  await card.waitFor();assert.match(await card.innerText(),/最後一格電/);
  await answer(last);assert(await has(evidence[2]),evidence[2]);

  // In the morning.
  await reach('M9');
  await page.evaluate(()=>window.__storyQA.identityRouteDirector.qaInteractCurrentBeat());
  // The room is described first; then the sheet opens.
  await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence||!!document.querySelector('.sign-out'));
  await read();
  await signOut(page,id);
  const morning=nightLetter(Object.fromEntries(evidence.map(key=>[key,{id:key}])));
  const letter=page.locator('.night-letter',{hasText:'清晨留言'});
  assert(morning&&(await letter.first().textContent({timeout:60000})).includes(morning),'the message in the morning: '+morning);
  await visit('',true);
  assert((await letter.first().textContent({timeout:60000})).includes(morning),'still there after a reload');
  await shot('5-letter');
  console.log('PASS',id,evidence.join(' '));
  await page.close();
}

const only=process.argv[4]?.split(',');
try{
  for(const plan of NIGHTS)if(!only||only.includes(plan.id))await night(plan).catch(async error=>{
    const page=browser.contexts().flatMap(context=>context.pages()).at(-1);
    await page?.screenshot({path:out+'/'+plan.id+'-failed.png'});
    console.log(await page?.evaluate(()=>{const q=window.__storyQA,d=q.identityRouteDirector;return JSON.stringify({step:d.step,beat:d.beatIndex,zone:q.worldRouter.activeZoneId,awaiting:d.awaitingZone,busy:d.busy,hunting:d.hunting,at:q.controller.position.toArray(),enabled:q.controller.enabled,saying:q.uiManager.dialogueSequence?.lines?.[0],evidence:Object.keys(q.identityManager.runSave.evidence),heard:q.identityManager.runSave.heard});}));
    throw error;
  });
  assert.deepEqual(errors,[]);
}finally{await browser.close();await server?.close();}
