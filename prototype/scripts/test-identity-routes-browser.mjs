import {dutyState} from '../src/story/DutyRules.js';
import {checkCandidates,confirmSignOut,fillSignOut} from './sign-out-steps.mjs';
import {spawnSync} from 'node:child_process';
import {chromium} from 'playwright';
import {preview} from 'vite';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {IDENTITY_ROUTES,ROUTE_STEPS} from '../src/story/IdentityRoutes.js';
import {IDENTITY_PROFILES,IDENTITY_STORAGE_KEY,IdentityManager,QA_STORAGE_PREFIX} from '../src/core/IdentityManager.js';
import {storyStep} from '../src/story/StoryScript.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {DRAFTS} from '../src/story/CaseNotes.js';
import {standBefore,walkTo} from './story/walk-to.mjs';

const out=process.argv[2]||'qa-results/identity-contextual';
// IDENTITY_QA_ROUTE plays one route only (IDENTITY_QA_ANSWERS=careful|careless), without the
// clinical closure and the public entry, which belong to the full run. REST is the full run without the four routes:
// the closure, one shift with every answer wrong, and the public entry. So the whole can be divided among machines.
const rest=process.env.IDENTITY_QA_ROUTE==='REST',onlyIdentity=rest?undefined:process.env.IDENTITY_QA_ROUTE;
const stopAfter=process.env.IDENTITY_QA_STOP_AFTER;
// IDENTITY_QA_HELPED=1: all the errands of the night are done (story/AwakeHouse.js) and the one too many is named.
const helped=process.env.IDENTITY_QA_HELPED==='1',HELPED=['gauze-told','wake-done','strip-done','tray-done','milk-done','extra'].map(id=>'awake:'+id);
// The same doctor's shift changes once others have signed out: round 4 has the other three behind it.
// One after another in the same browser, the routes get there by themselves.
const startRound=Number(process.env.IDENTITY_QA_ROUND||0);
let round=1;
const closure=onlyIdentity?{status:0}:spawnSync(process.execPath,['scripts/test-clinical-interactions-browser.mjs',out+'/clinical-closure',...(process.argv[3]?[process.argv[3]]:[])],{stdio:'inherit',timeout:600000});
if(closure.status!==0)process.exit(closure.status||1);
const supplied=process.argv[3];
const server=supplied?null:await preview({root:fileURLToPath(new URL('..',import.meta.url)),preview:{host:'127.0.0.1',port:4175,strictPort:true}});
const base=supplied||'http://127.0.0.1:4175/';
const report={url:base,sha:process.env.GITHUB_SHA||'local',method:'Production browser route progression from opening to ending. QA hooks trigger bound interactions and simulate arrivals by the public lifts and the bridge; the sixth floor, B2 and B1 are left on foot; dialogue, albums and M9 submission use real DOM/keyboard handlers. This is an assisted integration test, not an unassisted first-person walkthrough.',routes:[],errors:[],screenshots:[],startedAt:new Date().toISOString()};
const sampledRendering=process.env.CI==='true';
report.rendering={mode:sampledRendering?'CI on-demand real renders at screenshots':'continuous',rasterScale:process.env.CI?0.5:1,gameUpdateLoop:'unchanged'};
if(sampledRendering)report.method+=' CI disables only background QualitySettings draws; controller, world and story updates retain the original animation loop. Screenshots require a confirmed real render.';
await mkdir(out,{recursive:true});

const browser=await chromium.launch({headless:true,...(sampledRendering?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:(process.platform==='win32'?{channel:'chromium',args:['--use-angle=d3d11']}:{}))});
// CI uses software graphics. Keep CSS layout and real scene rendering, with
// smaller raster frames so the bounded route check fits its runner budget.
const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:process.env.CI ? 0.5 : 1});
// Everyone on the night shift has a name. The player finds out alone which one is theirs: until
// the sign-out no line may give it, or the number that goes with it. A list that names another of
// the four as well gives nothing away. The drafts in B2 are the same four for everybody.
const DRAFT_LINES=new Set(DRAFTS.flatMap(draft=>[...draft.rows,'頁尾：'+draft.foot]));
function leakOf(identity,text,allowed=new Set()){
  const {name,employeeId}=IDENTITY_PROFILES[identity],others=Object.values(IDENTITY_PROFILES).filter(person=>person.name!==name);
  const own=new RegExp(`${name}|${name.slice(1)}|${name[0]}(?:住院|主治|總)?醫師|${employeeId}|\\b(?:ZHANG|ZHOU|CHEN)\\b`);
  return String(text).split('\n').find(line=>own.test(line)&&!allowed.has(line.trim())&&!others.some(person=>line.includes(person.name)))||null;
}

await context.addInitScript(()=>{
  window.__drawnText=[];
  const draw=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(text,...args){
    window.__drawnText.push(String(text));
    return draw.call(this,text,...args);
  };
});

if(sampledRendering)await context.addInitScript(()=>{
  // Keep the real game update loop, input, timers, dialogue and route director.
  // Only the expensive WebGL draw cadence is reduced on software CI runners.
  const timer=setInterval(()=>{
    const quality=window.__storyQA?.qualitySettings;
    if(!quality)return;
    const render=quality.render.bind(quality);
    quality.render=()=>false;
    window.__identityQAForceRender=()=>{
      const now=performance.now();
      quality.lastRender=now-1000/quality.preset.targetFPS-1;
      return render(now);
    };
    clearInterval(timer);
  },16);
});

// Floors with one door, and nothing the public lift can do about it.
const ONLY_DOOR={phantom_6f:'FLOOR6_SAFE_RETURN',b2_archive:'B2_ONE_WAY_EXIT',b1_dispatch_hub:'CHEN_DISPATCH_SERVICE_LIFT'};
let page;
async function shot(name){
  if(sampledRendering){
    await page.bringToFront();
    const frame=await page.evaluate(()=>{
    const q=window.__storyQA;
    // Endings own their renderer while active; do not overwrite their view.
    // Behind an open question or paper the game itself holds the last frame.
    const held=[...q?.qualitySettings?.staticModals||[]].some(modal=>modal.classList.contains('active'))||!!document.querySelector('#identity-loop-panel.m9-open,#name-call,#piano-keys');
    if(q?.qualitySettings&&!held&&!q.identityManager.runSave.runEnded){
      return {requested:true,rendered:window.__identityQAForceRender?.()===true};
    }
    return {requested:false};
  });
    if(frame.requested)assert.equal(frame.rendered,true,'CI screenshot must follow an actual WebGL render');
  }
  await page.screenshot({path:`${out}/${name}.png`,timeout:60000});
  report.screenshots.push(`${name}.png`);
}
/** What the game waits for: a page to turn, an answer, the player's hands, a floor, a beat. */
const look=()=>page.evaluate(()=>{
  const q=window.__storyQA,d=q?.identityRouteDirector,ui=q?.uiManager,at=id=>document.getElementById(id);
  if(!d?.step&&!q?.identityManager.runSave.runEnded||!q.worldRouter.activeZoneInstance)return {waiting:'nothing yet'};
  const act=at('story-act'),line=ui.dialogueSequence;
  const paper=[...document.querySelectorAll('.modal-overlay.active')].filter(modal=>modal.id!=='story-choice-modal').map(modal=>modal.id);
  const waiting=document.querySelector('.sign-out')?'sign-out'
    :at('story-choice-modal')?.classList.contains('active')?'card'
    :paper.length?'paper'
    :act?(act.classList.contains('b-panel')?'panel':'act')
    :at('roll-call')?'roll-call'
    :line?'line'
    :d.busy||d.hunting||at('asset-loading-mask')?'nothing yet'
    :d.awaitingZone?'travel':'beat';
  return {
    waiting,step:q.identityManager.currentRouteStep,beat:d.beats?.[d.beatIndex]?.key,zone:q.worldRouter.activeZoneId,awaitingZone:d.awaitingZone,
    interaction:d.qaInteractionState(),run:q.identityManager.snapshot(),goal:d.currentObjective,paper,
    line:line&&{speaker:at('subtitle-speaker')?.textContent||'',text:at('subtitle-text')?.textContent||''},
    card:waiting==='card'?{title:at('story-choice-title').textContent,options:[at('btn-story-primary').textContent.trim(),at('btn-story-secondary').textContent.trim()]}:null,
    act:act&&{label:act.innerText,kind:act.querySelector('[data-story-act]')?.dataset.storyAct},
    panelVisible:getComputedStyle(at('identity-loop-panel')).opacity==='1',
    text:document.body.innerText,canvasText:window.__drawnText.splice(0).join('\n'),body:document.body.scrollWidth,width:innerWidth
  };
});
async function ready(){
  const from=Date.now();
  for(let state=await look();;state=await look()){
    if(state.waiting!=='nothing yet')return state;
    assert(Date.now()-from<150000,'nothing happens any more: '+JSON.stringify({step:state.step,beat:state.beat,zone:state.zone,interaction:state.interaction}));
    await page.waitForTimeout(80);
  }
}
/** The card of the script that is on screen, and which side this player takes. */
function answerTo({title,options},{identity,step,beat,careful}){
  // The roll call has its own prompt. Where the man who calls cannot stand anywhere, it is a card.
  const call=storyStep(identity,step).beats.find(({id})=>step+':'+id===beat)?.play.find(item=>item.rollcall);
  if(title==='點名'&&call)return {card:{flag:call.rollcall,options:[{value:call.yes},{value:call.no}]},side:careful?1:0};
  const cards=[],search=items=>{for(const {choice} of items)if(choice){cards.push(choice);for(const option of choice.options)search(option.then||[]);}};
  for(const beat of storyStep(identity,step).beats)search(beat.play);
  const card=cards.find(item=>item.options.every((option,side)=>option.text===options[side]));
  assert(card,`${identity}/${step}: a question that is not in the script: ${title} ${options}`);
  const safe=[0,1].filter(side=>!card.options[side].fail);
  // Whoever is careful keeps the name badge whole; the other signs whatever is held out.
  const side=safe.length===1?safe[0]:careful?safe.find(at=>!card.options[at].scar)??0:safe.find(at=>card.options[at].scar)??1;
  return {card,side};
}
async function useHands(kind){
  // The key that turned the last page may still be on its way up.
  await page.waitForTimeout(300);
  if(kind==='hold'){await page.keyboard.down('KeyE');await page.waitForTimeout(1100);await page.keyboard.up('KeyE');return;}
  for(let n=0;n<(kind==='knock'?13:1);n++){await page.keyboard.press('KeyE');await page.waitForTimeout(40);}
}
async function fresh(identity,width=1440){
  if(page)await page.close();
  page=await context.newPage();
  await page.setViewportSize({width,height:width===390?844:900});
  page.on('pageerror',e=>report.errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)report.errors.push(`${r.status()} ${r.url()}`);});
  if(startRound>1){
    const manager=IdentityManager.createForTest(identity);
    manager.metaSave.completedGoodEnds=Object.keys(IDENTITY_ROUTES).filter(other=>other!==identity).slice(0,startRound-1);
    await page.addInitScript(([key,state])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));},[QA_STORAGE_PREFIX+IDENTITY_STORAGE_KEY,manager.save()]);
  }
  await page.goto(base+`?qa=story&identity=${identity}`,{waitUntil:'load',timeout:120000});
  await ready();
  await page.evaluate(()=>history.replaceState(null,'','?qa=story'));
  round=await page.evaluate(()=>window.__storyQA.identityRouteDirector.round);
  if(startRound)assert.equal(round,startRound);
}

async function reloaded(identity,run){
  await page.reload({waitUntil:'load'});
  await ready();
  assert.equal(await page.evaluate(()=>window.__storyQA.identityManager.currentIdentity),identity);
  assert.equal(await page.evaluate(()=>window.__storyQA.identityManager.runSave.runSeed),run.seed);
}

async function walk(identity,{wrong=false,mobile=false,careful=!wrong}={}){
  await fresh(identity,mobile?390:1440);
  const run={identity,round,width:mobile?390:1440,answers:careful?'careful':'careless',steps:[],beats:0,actions:0,lines:0,wrong,asked:{},scars:0};
  const said=new Set();
  assert.match(await page.title(),/Identity Loop/);
  // Somebody who has helped everybody he met (played in test-awake-house-browser.mjs): the story has to go on just the same.
  if(helped)await page.evaluate(ids=>{const m=window.__storyQA.identityManager;for(const id of ids)m.recordEvidence({id,category:'witness',milestone:m.currentRouteStep,visibleText:'QA'});m.save();},HELPED);

  for(let action=0;action<3000;action++){
    const state=await ready();
    if(run.seed===undefined)run.seed=state.run.runSave.runSeed;
    assert.equal(state.run.runSave.runSeed,run.seed,'the same run seed must survive the entire route');
    if(action%60===0){
      report.inProgress={identity,seed:run.seed,step:state.step,actions:run.actions,updatedAt:new Date().toISOString()};
      await writeFile(`${out}/progress.json`,JSON.stringify({...report,currentRun:run},null,2));
      console.log(`ROUTE_PROGRESS ${identity} ${state.step} actions=${run.actions}`);
    }
    assert.equal(state.body,state.width,'no horizontal overflow');

    if(state.waiting!=='sign-out'){
      assert.equal(leakOf(identity,state.text,state.waiting==='paper'?DRAFT_LINES:undefined),null,`visible leak before M9 choice ${identity}/${state.beat}`);
      assert.equal(leakOf(identity,state.canvasText),null,`world canvas name leak before M9 ${identity}/${state.beat}`);
    }

    // The old QA-card interaction must never return.
    assert.equal(state.interaction.visibleSyntheticQuestCard,false,'visible synthetic quest card is forbidden');

    if(run.steps.at(-1)!==state.step){
      run.steps.push(state.step);
      assert.deepEqual(run.steps,IDENTITY_ROUTES[identity].slice(0,run.steps.length));
      if(run.steps.length===1)assert.equal(state.zone,ROUTE_STEPS[state.step].zoneId);
      // Outside B2/M9/ending the identity panel is no longer the dialogue surface.
      if(!['B2','M9'].includes(state.step))assert.equal(state.panelVisible,false,`panel must stay hidden during ${state.step}`);
      if(identity==='ZHOU'&&state.step==='ZHOU_OPEN_8F'){
        const photo=await page.evaluate(()=>{
          const qa=window.__storyQA;
          const zone=qa.worldRouter.activeZoneInstance;
          const object=zone.interactables.find(item=>item?.userData?.id==='IDENTITY_HISTORY_GROUP_PHOTO');
          if(!object)return null;
          const center=object.getWorldPosition(qa.controller.camera.position.clone()).toArray();
          const frame=zone.zoneGroup.getObjectByName('IdentityHistoryGroupPhoto_Frame');
          const view=qa.captureView({position:[-5.2,1.7,-13.9],target:center,anchorName:'IdentityHistoryGroupPhoto'});
          const ray=qa.lookAt(center);
          const image=object.material?.map?.image;
          return {center,frame:frame?.position.toArray(),loaded:!!image&&image.width>0,view,ray};
        });
        assert.ok(photo,'the opening group photo must be mounted in the 8F world');
        assert.ok(Math.abs(photo.frame[0]+5.2)<0.02&&Math.abs(photo.frame[2]+18.36)<0.02,'the group photo must be on the end wall of the long gallery');
        assert.equal(photo.loaded,true,'the archival photo texture must load');
        assert.equal(photo.ray.current,'IDENTITY_HISTORY_GROUP_PHOTO','the photo surface must be the E-key target');
        assert.ok(photo.view.rect.width>100&&photo.view.rect.height>80,'the group photo must be plainly visible down the gallery');
      }
      await shot(`${identity}${wrong?'-wrong':''}${mobile?'-mobile':''}-${state.step}`);
      console.log(`${identity}: ${state.step}`);
      if(onlyIdentity===identity&&stopAfter===state.step){
        run.verdict='TARGETED_PASS';
        report.routes.push(run);
        return;
      }
      if(identity==='ZHOU'&&state.step==='M5'){
        assert.equal(
          await page.evaluate(()=>window.__storyQA.gameState.getFlag('UNDELIVERED_MEMO_FRAGMENT')),
          true,
          'Zhou must carry the unfinished M4 memo into the bridge sequence'
        );
      }
      if(state.step==='B2'){
        assert.equal(state.run.runSave.b2Entered,false,'the B2 route begins at the 1F access checkpoint');
        if(identity==='ZHOU'){
          assert.equal(run.zhouLookedBack,true,'Zhou contextual QA must exercise the look back on the bridge');
          assert.equal(state.run.runSave.story.flags.ZHOU_BRIDGE_LOOKBACK_SEEN,'true','Zhou bridge look-back must persist through M7 into B2');
        }
      }
    }

    if(state.step==='B2'&&state.run.runSave.b2Entered&&!run.b2OneWay){
      assert.equal(state.zone,'b2_archive','the one-way state starts only after the physical archive entry');
      assert.equal(await page.evaluate(()=>window.__storyQA.identityManager.enterB2()),false,'B2 cannot be entered twice');
      run.b2OneWay=true;
    }
    if(state.step==='M8')assert.equal(run.b2OneWay,true,'the route must physically enter B2 before returning');

    if(state.waiting==='sign-out'){
      assert.equal(state.step,'M9');
      // Every question the script asks outright was asked on the way, and is on file as answered.
      const flags=state.run.runSave.story.flags;
      for(const step of IDENTITY_ROUTES[identity])for(const beat of storyStep(identity,step)?.beats||[])for(const item of beat.play)if(item.choice&&!item.if)
        assert(run.asked[item.choice.flag]!==undefined,`${step}:${beat.id} never asked ${item.choice.flag}`);
      // In the second round he signs one refused slip himself, and that is what stays on file.
      const signedOver=IDENTITY_ROUTES[identity].flatMap(step=>storyStep(identity,step)?.leave||[])
        .filter(({if:when=[]})=>when.some(([kind,rounds])=>kind==='r'&&rounds.includes(round)));
      const his=flag=>signedOver.some(({set})=>set[flag]!==undefined&&Object.entries(set).every(([key,value])=>flags[key]===value));
      run.signedOver=Object.keys(run.asked).filter(his);
      assert(run.signedOver.length<=1&&(round===2||!run.signedOver.length),'he signs once, and only in the second round');
      for(const [flag,value] of Object.entries(run.asked))if(!his(flag))assert.equal(flags[flag],value,'the answer on file: '+flag);
      assert(run.lines>150,'only '+run.lines+' pages were read');
      // A rule of the sheet that was kept has taken one scratch off again (src/story/DutyRules.js), each of them once and only one that was kept.
      const duty=state.run.runSave.duty||{},relieved=duty.spent||[],kept=dutyState(state.run.runSave);run.duty=kept;run.relieved=relieved;
      assert(relieved.length<=5&&new Set(relieved).size===relieved.length,'a kept rule counts once');
      assert.equal((state.run.runSave.stalker?.scratches||0)+relieved.length>=run.scars,true,'every price was paid');
      assert(kept.bridge,'the rule of the bridge was put to the test');console.log('RULES',identity,JSON.stringify(kept),'took off',relieved.length);
      await checkCandidates(page);
      const selected=wrong?Object.keys(IDENTITY_PROFILES).find(x=>x!==identity):identity;
      run.evidence=Object.values(await fillSignOut(page,selected)).map(note=>note.id);
      await shot(`${identity}${wrong?'-wrong':''}${mobile?'-mobile':''}-choice-name`);
      const answer=await confirmSignOut(page);
      assert.equal(answer.length>0,wrong,'only a wrong name is answered line by line');
      await page.waitForFunction(()=>window.__storyQA.identityManager.snapshot().runSave.runEnded===true,{},{timeout:30000});
      const ended=await page.evaluate(()=>window.__storyQA.identityManager.snapshot());
      assert.equal(ended.runSave.runEnded,true);
      assert.equal(ended.runSave.m9CommittedChoice,selected);
      assert.equal(ended.metaSave.completedGoodEnds.includes(identity),!wrong);
      assert.equal(ended.metaSave.lastWrongName[identity]??null,wrong?selected:null);
      assert.deepEqual(await page.evaluate(id=>window.__storyQA.identityLoopPanel.commit(id),identity),{ok:false,reason:'ALREADY_COMMITTED'});
      if(wrong){
        await page.waitForFunction(()=>window.__storyQA.gameState.getFlag('FINAL_PATIENTIZATION_ACTIVE'),{},{timeout:15000});
      }else{
        assert.equal(await page.evaluate(()=>window.__storyQA.gameState.getFlag('GAME_COMPLETE')),true);
      }
      await shot(`${identity}${wrong?'-wrong':''}${mobile?'-mobile':''}-ending`);
      run.verdict='PASS';
      run.ending=wrong?'WRONG_MEMORY_PATIENTIZATION':'GOOD_END';
      report.routes.push(run);
      await writeFile(`${out}/progress.json`,JSON.stringify(report,null,2));
      return;
    }

    run.actions++;
    if(state.waiting==='travel'){
      assert.notEqual(state.zone,state.awaitingZone,'director must wait for physical/manual travel instead of auto-loading the destination');
      const door=ONLY_DOOR[state.zone],before=IDENTITY_ROUTES[identity][IDENTITY_ROUTES[identity].indexOf(state.step)-1];
      if(door){
        // Rooms with a single way out are left the way a player leaves them. Where the last beat was
        // the door itself (the lift of the sixth floor, the stairs of B2) it is already moving.
        const last=getIdentityRouteScene(before,identity,{round}).at(-1).bind,carried=last.exit||last.ids?.includes(door);
        if(carried)assert.equal(await page.evaluate(zone=>{const q=window.__storyQA;return q.worldRouter.activeZoneId===zone&&q.controller.enabled;},state.zone),false,'nobody walks about while the door closes behind them');
        else{
          const walked=await walkTo(page,door);
          await shot(`${identity}-way-out-${state.zone}`);
          await page.keyboard.press('KeyE');
          (run.onFoot??=[]).push({zone:state.zone,door,to:state.awaitingZone,metres:Number(walked.metres.toFixed(1))});
        }
        await page.waitForFunction(zone=>{const q=window.__storyQA,d=q.identityRouteDirector;return q.worldRouter.activeZoneId===zone&&!d.awaitingZone;},state.awaitingZone,{timeout:60000});
        continue;
      }
      assert.equal(await page.evaluate(()=>window.__storyQA.identityRouteDirector.qaArriveAtAwaitingZone()),true,'QA must be able to simulate arriving at the awaited zone');
      continue;
    }
    if(state.waiting==='line'){
      const page_=state.line.speaker+'｜'+state.line.text;
      if(!said.has(page_)){said.add(page_);run.lines++;}
      await page.keyboard.press('KeyE');
      continue;
    }
    if(state.waiting==='card'){
      const {card,side:mine}=answerTo(state.card,{identity,step:state.step,beat:state.beat,careful});
      // Zhou always looks back here once: it must not roll the route back.
      const side=card.flag==='ZHOU_BRIDGE_LOOKBACK_SEEN'?0:mine,option=card.options[side];
      assert.equal(await page.locator('#btn-close-story-choice').isVisible().catch(()=>false),false,'a question of the script has no way around it');
      if(!run.asked[card.flag])await shot(`${identity}${wrong?'-wrong':''}-card-${card.flag}`);
      const button=page.locator(side?'#btn-story-secondary':'#btn-story-primary');
      await button.focus();
      await page.keyboard.press('Enter');
      if(await button.evaluate(element=>element.classList.contains('his-confirm-armed')))await page.keyboard.press('Enter');
      await page.waitForFunction(({flag,value})=>window.__storyQA.identityManager.runSave.story.flags[flag]===value,{flag:card.flag,value:option.value},{timeout:15000});
      run.asked[card.flag]=option.value;
      if(option.scar&&!card.freeIn?.includes(round))run.scars++;
      if(card.flag==='ZHOU_BRIDGE_LOOKBACK_SEEN'){
        const after=await page.evaluate(()=>({step:window.__storyQA.identityManager.currentRouteStep,zone:window.__storyQA.worldRouter.activeZoneId}));
        assert.deepEqual(after,{step:'M5',zone:'skybridge'},'looking back must not roll the route back');
        run.zhouLookedBack=true;
      }
      continue;
    }
    if(state.waiting==='paper'&&state.paper[0]==='dutylog-modal'){
      // The roster of 316: signed by hand, once a shift, and it says where the keys are.
      assert.equal(state.step,'M1');assert.equal(run.signed,undefined,'signed twice');run.signed=true;
      const book=page.locator('#dutylog-modal.active');
      assert.equal(await page.locator('#btn-close-log').isVisible(),false);
      await page.waitForTimeout(300);await page.locator('#btn-sign-log').click();
      await page.locator('#dutylog-modal[data-story=signed]').waitFor();
      assert.match(await book.innerText(),/值班醫師[\s\S]*已完成簽到[\s\S]*別忘了拿鑰匙[\s\S]*值班櫃/);
      await page.waitForTimeout(400);await shot(`${identity}-signed-in`);
      await page.locator('#btn-sign-log').click();await page.waitForFunction(()=>!document.querySelector('#dutylog-modal.active'));
      continue;
    }
    if(state.waiting==='paper'){
      assert.deepEqual(state.paper,['archive-modal'],'nothing but the drafts opens by itself');
      // Every sheet, turned by hand, word for word the same whoever is reading.
      const sheets=[await page.locator('#archive-document-page').innerText()];
      while(await page.locator('#btn-archive-next').isEnabled()){await page.locator('#btn-archive-next').click();sheets.push(await page.locator('#archive-document-page').innerText());}
      assert.equal(sheets.length,DRAFTS.length);
      DRAFTS.forEach((draft,at)=>{for(const row of draft.rows)assert(sheets[at].includes(row),'the draft reads: '+row);});
      await shot(`${identity}-drafts`);
      run.drafts=sheets.length;
      await page.locator('#btn-close-archive').click();
      continue;
    }
    if(state.waiting==='act'){await useHands(state.act.kind);continue;}
    if(state.waiting==='panel'){
      // Whoever was helped is seen on the monitors before the panel opens, and nobody otherwise.
      assert.equal([...said].filter(text=>/^監視器｜[^]*(?:拖把|紫色插座|輪椅停在門檻)/.test(text)).length,helped?3:0,'the doors of 02:17');
      // Correct route QA follows the purple backup ventilation path.
      await shot(`${identity}${wrong?'-wrong':''}-b-panel`);
      await page.locator('#story-act [data-lever=key]').click();
      continue;
    }
    if(state.waiting==='roll-call'){
      if(!run.rollCall)await shot(`${identity}${wrong?'-wrong':''}-roll-call`);
      run.rollCall=(run.rollCall||0)+1;
      if(careful)await page.waitForFunction(()=>!document.getElementById('roll-call'),{},{timeout:60000});
      else await page.keyboard.press('KeyE');
      continue;
    }

    assert.equal(state.waiting,'beat');
    assert(state.goal,'a task is on the board: '+state.beat);
    // In the rooms with one door the whole chapter is played on foot: to the thing, and back out.
    const place=ONLY_DOOR[state.zone]&&await page.evaluate(()=>{const d=window.__storyQA.identityRouteDirector,o=d.boundTarget?.object;return !d.busy&&!d.uiManager.dialogueSequence&&(o?.userData||o)?.id||null;});
    if(place){
      const walked=await walkTo(page,place);
      (run.onFoot??=[]).push({zone:state.zone,to:place,metres:Number(walked.metres.toFixed(1))});
      await page.keyboard.press('KeyE');
      await page.waitForFunction(beat=>{const d=window.__storyQA.identityRouteDirector;return d.busy||d.hunting||d.beats?.[d.beatIndex]?.key!==beat;},state.beat,{timeout:15000});
      run.beats++;
      continue;
    }
    // Elsewhere the player is put next to it, but it is the real E key on what is really in sight.
    const idle=await page.evaluate(()=>{const d=window.__storyQA.identityRouteDirector;return !d.busy&&!d.uiManager.dialogueSequence;});
    const near=idle&&state.step!=='M1'&&state.step!=='M9'&&await standBefore(page);
    if(near){
      await page.keyboard.press('KeyE');
      await page.waitForFunction(beat=>{const d=window.__storyQA.identityRouteDirector;return d.busy||d.hunting||d.beats?.[d.beatIndex]?.key!==beat;},state.beat,{timeout:15000});
      run.beats++;(run.pressed??=[]).push(near);
      if(run.beats===2)await reloaded(identity,run);
      continue;
    }
    // A timed line can appear while the chapter screenshot is being captured.
    const triggered=await page.evaluate(()=>{
      const q=window.__storyQA;
      return q.uiManager.dialogueSequence||q.identityRouteDirector.busy||q.identityRouteDirector.qaInteractCurrentBeat();
    });
    assert(triggered,`current beat must bind to a world object/context target: ${identity}/${state.beat}`);
    run.beats++;

    if(run.beats===2)await reloaded(identity,run);
  }
  throw Error(`Route exceeded action bound: ${identity}`);
}

try{
  const identities=onlyIdentity?[onlyIdentity]:rest?[]:Object.keys(IDENTITY_ROUTES);
  for(const identity of identities)await walk(identity,{careful:process.env.IDENTITY_QA_ANSWERS!=='careless'});
  if(!onlyIdentity){
    // A browser that has just been opened has nothing to forget.
    if(!rest){await context.clearCookies();await page.evaluate(()=>localStorage.clear());}
    await walk('LI',{wrong:true});

    await page.evaluate(()=>localStorage.clear());
    await page.goto(base,{waitUntil:'load'});
    await page.waitForSelector('#shift-menu',{timeout:120000});
    assert.equal(await page.evaluate(()=>typeof window.__storyQA),'undefined');
    assert.match(await page.title(),/Identity Loop/);
    // Nobody is on duty yet, so none of the four may be named here at all.
    assert.doesNotMatch(await page.locator('body').innerText(),/張守恆|李承禮|周啟文|陳柏勳|MED-\d{6}|\b(?:ZHANG|ZHOU|CHEN)\b/);
    // Ordinary public entry must not expose the old route-action button UI.
    assert.equal(await page.locator('[data-route-action]').count(),0);
    await shot('ordinary-public-entry-desktop');
  }
  report.ordinaryEntry='PASS';

  assert.equal(report.errors.length,0,JSON.stringify(report.errors));
  report.verdict='PASS';
}catch(e){
  report.verdict='FAIL';
  report.failure=e.stack;
  console.error(e.stack);
  if(page)await shot('failure').catch(()=>{});
  process.exitCode=1;
}finally{
  await browser.close();
  if(server)await new Promise(r=>server.httpServer.close(r));
  report.finishedAt=new Date().toISOString();
  delete report.inProgress;
  await writeFile(`${out}/result.json`,JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
}
