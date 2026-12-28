// The errands of the night and the one who is too many, played in the built game by its own keys: every step is spoken or
// picked up where it stands, what is carried shows in the pocket, whoever was fetched is where he was needed, the list hangs
// there, saying so makes him vanish and strikes out one answer, and at 02:17 the monitors show who holds which door. No page error.
// node scripts/test-awake-house-browser.mjs [<url>|-] [<out>] [identity]     (-: the build in dist/, served here)
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium} from 'playwright';
import {preview} from 'vite';
let [url='-',out='qa-results/awake-house',who='ZHANG']=process.argv.slice(2),server=null;
if(url==='-'){server=await preview({preview:{host:'127.0.0.1',port:0}});url=server.resolvedUrls.local[0];}mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),page=await (await browser.newContext({viewport:{width:900,height:560}})).newPage(),errors=[];
page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));
await page.goto(url+'?qa=story&identity='+who);await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.querySelector('#asset-loading-mask'));
await page.evaluate(()=>{const q=window.__storyQA;clearTimeout(q.identityRouteDirector.autoTimer);q.uiManager.dialogueSequence=null;q.identityRouteDirector.busy=false;q.controller.enabled=true;q.nightScareDirector.cooldown=9e5;q.stalkerEncounters.cooldown=9e5;q.nightThreatDirector.isEnabled=()=>false;q.qualitySettings.render=()=>false;});
const enter=(zone,step)=>page.evaluate(async([z,s])=>{const q=window.__storyQA,m=q.identityRouteDirector.manager;await q.prefetch?.({zoneId:z}).catch(()=>{});if(s)m.runSave.currentRouteStep=m.route.indexOf(s);q.worldRouter.loadZone(z);q.controller.enabled=true;q.identityRouteDirector.busy=false;clearTimeout(q.identityRouteDirector.autoTimer);
  for(let i=0;i<60&&!q.worldRouter.activeZoneInstance.crew;i++)await new Promise(r=>setTimeout(r,100));q.worldRouter.activeZoneInstance.crew.story.tick(9,{manager:m});return m.currentRouteStep;},[zone,step]);
const texts=()=>page.evaluate(()=>document.body.innerText);
async function press(id,{pick=null}={}){
  const there=await page.evaluate(id=>{const q=window.__storyQA,o=q.worldRouter.activeZoneInstance.interactables.map(o=>o.userData||o).find(d=>d.id===id);if(!o||o.interactable===false)return false;clearTimeout(q.identityRouteDirector.autoTimer);q.identityRouteDirector.busy=false;q.controller.enabled=true;window.__broken=null;Promise.resolve(q.controller.onInteract(o)).catch(e=>{window.__broken=String(e?.stack||e);});return true;},id);
  if(!there)return null;const from=Date.now();let heard='';
  while(Date.now()-from<30000){
    await page.waitForTimeout(150);heard+='\n'+await page.evaluate(()=>[document.querySelector('#subtitle-box')?.innerText,document.querySelector('#story-choice-modal.active')?.innerText].filter(Boolean).join('\n'));
    const at=await page.evaluate(()=>{const u=window.__storyQA.uiManager;return document.querySelector('#story-choice-modal.active')?'choice':u.dialogueSequence?'talk':'free';});
    if(at==='free')break;if(at==='choice'){assert(pick,'a question nobody expected');await page.waitForTimeout(450);await page.locator('#btn-story-'+pick).click({force:true});}else await page.keyboard.press('KeyE');
  }
  assert.equal(await page.evaluate(()=>window.__broken),null,id);assert(await page.evaluate(()=>window.__storyQA.controller.enabled),id+': one cannot go on');return heard;
}
const kept=id=>page.evaluate(id=>!!window.__storyQA.identityRouteDirector.manager.runSave.evidence['awake:'+id],id);
const STEPS=[
  ['second_campus_1f',[['CREW_LAUNDER','strip-asked','名條']]],['second_campus_5f',[['AWAKE_TAG504','strip-done','阿福']]],
  ['first_campus_1f',[['NIGHTFOLK:cook','tray-asked','第三十三份'],['CREW_SHOP','milk-asked','草莓牛奶']]],['first_campus_4f',[['CREW_JANITOR','tray-done','門縫']]],
  ['first_campus_5f',[['CREW_OR2_SCRUB','gauze-asked','九塊'],['AWAKE_GAUZE','gauze-found','藍線'],['CREW_OR2_SCRUB','gauze-done','十塊'],['NIGHTFOLK:waiting','gauze-told','第二手術室'],['CREW_OR3','wake-asked','203'],['AWAKE_MILK','milk-done','水珠']]],
  ['second_campus_2f',[['CREW_SLEEPER','wake-done','搖我']]]
];
let done=0;
for(const [zone,list] of STEPS){
  await enter(zone);
  for(const [id,gives,word] of list){
    const real=id.startsWith('NIGHTFOLK:')?await page.evaluate(v=>window.__storyQA.worldRouter.activeZoneInstance.interactables.map(o=>o.userData||o).find(d=>d.voice===v)?.id,id.slice(10)):id;
    assert(!await kept(gives),gives+' before it was done');const heard=await press(real);assert(heard,`${zone}: ${id} is not there`);assert(heard.includes(word),`${id}: ${heard.slice(0,200)}`);assert(await kept(gives),gives);done++;
  }
  console.log(zone,'ok');
}
// Whoever was fetched stands at the table now, and his bed is empty the next time.
await enter('first_campus_5f');assert.deepEqual(await page.evaluate(()=>window.__storyQA.worldRouter.activeZoneInstance.crew.folk.filter(o=>/^or3_/.test(o.id)).map(o=>!o.gone&&o.root.visible!==false||!o.gone)),[true,true]);
assert(await page.evaluate(()=>{const z=window.__storyQA.worldRouter.activeZoneInstance;return z.zoneGroup.getObjectByName('Awake_milk').visible&&!z.zoneGroup.getObjectByName('Awake_gauze').visible;}));
await enter('second_campus_2f');assert.equal(await press('CREW_SLEEPER'),null,'he sleeps on');
// One too many.
const HERE={ZHANG:['second_campus_1f','M4','一樓，後走廊口'],LI:['first_campus_3f','LI_ER_2005','一樓，警衛櫃台前'],ZHOU:['first_campus_1f','M2','一樓，配電盤前'],CHEN:['first_campus_2f','M2','四樓，409-A 床上']}[who];
await enter(HERE[0],HERE[1]);const list=await press('AWAKE_LIST');assert(list.includes('共'),'the list');await press('CREW_EXTRA',{pick:'secondary'});assert(!await kept('extra'));
const said=await press('CREW_EXTRA',{pick:'primary'});assert(said.includes(HERE[2]),said.slice(-300));assert(await kept('extra'));assert.equal(await press('CREW_EXTRA'),null,'he is still there');
// The doors, as the panel of the seventh step shows them.
const doors=await page.evaluate(async()=>{const q=window.__storyQA,d=q.identityRouteDirector,seen=[];const show=q.uiManager.showDialogue.bind(q.uiManager);q.uiManager.showDialogue=(lines,end)=>{seen.push(...lines.map(l=>l.speaker+'：'+l.text));end?.();};const p=d.storyHooks(0).puzzle({id:'b-panel',right:'紫色',wrong:'拉下 1→3→4',flag:'X'});await new Promise(r=>setTimeout(r,600));const open=!!document.querySelector('#story-act.b-panel');q.uiManager.showDialogue=show;document.getElementById('story-act')?.remove();void p?.catch?.(()=>{});return open?seen:['no panel'];});
{assert.equal(doors.length,5,JSON.stringify(doors));for(const word of ['拖把','推床','紫色插座','鞋子','輪椅'])assert(doors.some(l=>l.includes(word)),word);}
await browser.close();assert.deepEqual([...new Set(errors)],[]);console.log(`PASS ${done} steps of five errands, one too many named, ${doors.length} pages at the panel`);process.exit(0);
