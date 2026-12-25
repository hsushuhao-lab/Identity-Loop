// What the doctor answers in the emergency department follows them for the rest of
// the shift. Each route asks one question there. Both answers are kept with the
// shift, survive a closed tab, cost what the script says, and come back later.
import assert from 'node:assert/strict';
import {sit,play,memoryStorage,cardOf,listeners,conditions,IDENTITY_ROUTES} from './story/play.mjs';
import {storyStep} from '../src/story/StoryScript.js';
import {IDENTITY_STORAGE_KEY} from '../src/core/IdentityManager.js';
import {stalkerScratches} from '../src/story/CaseNotes.js';
import {readFileSync} from 'node:fs';
console.info=()=>{};const log=console.log;console.log=()=>{};

const CARDS=[
  ['CHEN','CHEN_2F_HANDOFF_RECEIPT','CHEN_2F_RECEIPT'],
  ['ZHANG','ZHANG_2F_PRESENCE_CHECK','ZHANG_PRESENCE_FIRST'],
  ['ZHOU','ZHOU_2F_WARNING_READBACK','ZHOU_READBACK'],
  ['LI','LI_ER_0033','LI_ER0033_ORDER_ISSUED']
];
const endings=readFileSync(new URL('../src/story/script/endings.js',import.meta.url),'utf8');
// A record for a patient nobody has named is the one answer that ends the chapter.
const safe=({options})=>/^先建「不詳男」|^按建檔/.test(options[0])?1:0;
// The pages that count the scratches on the badge: asked for by number, or said by
// the one who makes them, who has less to say each time.
const everyItem=items=>items.flatMap(item=>[item,...(item.choice?.options||[]).flatMap(option=>[option,...everyItem(option.then||[])])]);
const scarBeats=identity=>new Set(IDENTITY_ROUTES[identity].flatMap(step=>(storyStep(identity,step)?.beats||[])
  .filter(beat=>everyItem(beat.play).some(item=>item.scar||item.scarLine||conditions(item).some(([kind])=>kind==='s'))).map(beat=>step+':'+beat.id)));
const words=pages=>pages.map(page=>page.at+'｜'+page.speaker+'｜'+page.text);

for(const [identity,step,flag] of CARDS){
  const card=cardOf(identity,step,flag),answers=[];
  for(const side of [0,1]){
    const pick=choice=>choice.title===card.title?side:safe(choice);
    const live=sit({identity,pick});
    await play(live,run=>run.director.step===step);
    const before=stalkerScratches(live.manager.runSave),read=live.pages.length;
    const at=live.manager.route.indexOf(step),next=live.manager.route[at+1];
    await play(live,run=>run.manager.currentRouteStep!==step);
    const value=card.options[side].value;
    assert.equal(live.manager.runSave.story.flags[flag],value,`${identity}: ${card.options[side].text}`);
    assert.equal(live.manager.currentRouteStep,next);
    assert.deepEqual(live.failures,[],'neither answer ends the shift');

    // The tab is closed here. Another one goes on from the next chapter.
    const back=sit({storage:memoryStorage(live.storage.entries()),pick});
    assert.equal(back.manager.currentRouteStep,next,identity+' goes on after the question');
    assert.equal(back.manager.runSave.story.flags[flag],value,'the answer was on disk');
    await play(back);
    assert.equal(back.manager.currentRouteStep,'M9');
    assert.equal(back.manager.runSave.story.flags[flag],value,'nobody asks a second time');
    assert(!back.choices.some(choice=>choice.title===card.title));
    answers.push({value,here:words(live.pages.slice(read)),later:words(back.pages),
      cost:stalkerScratches(live.manager.runSave)-before-(card.options[side].scar?1:0)});
  }
  const [a,b]=answers;
  assert.notDeepEqual(a.here,b.here,identity+': the two answers get different replies');
  assert.equal(a.cost,b.cost,identity+': an answer costs a scratch only where the script says so');

  // Somebody mentions it later: in a page that asks for the answer, or in the ending.
  const heard=listeners(identity,flag).filter(({item})=>item.who);
  const only=(one,other)=>one.later.filter(line=>!other.later.includes(line));
  if(heard.length){
    const said=[...only(a,b),...only(b,a)];
    assert(said.length>0,`${identity}: ${flag} changes what is said later`);
    const keys=new Set(heard.map(({key})=>key));
    // Nothing else changes, except the few pages that count the scratches on the badge.
    const counts=!!card.options[0].scar!==!!card.options[1].scar;
    for(const line of said)assert(keys.has(line.split('｜')[0])||(counts&&scarBeats(identity).has(line.split('｜')[0])),`${identity}: an unrelated page changed: ${line}`);
  }
  assert(heard.length||endings.includes(flag),`${identity}: ${flag} is remembered by nobody`);

  // A shift from before these questions existed: it goes on, and nobody pretends to have heard an answer.
  const old=sit({identity,pick:safe});
  await play(old,run=>run.manager.currentRouteStep!==step&&run.manager.runSave.completedStoryModules.includes(step));
  const disk=memoryStorage(old.storage.entries()),saved=JSON.parse(disk.getItem(IDENTITY_STORAGE_KEY));
  delete saved.runSave.story;delete saved.runSave.stepState;delete saved.runSave.notes;
  disk.setItem(IDENTITY_STORAGE_KEY,JSON.stringify(saved));
  const resumed=sit({storage:disk,pick:safe});
  assert.equal(resumed.manager.runSave.story?.flags?.[flag],undefined);
  await play(resumed);
  assert.equal(resumed.manager.currentRouteStep,'M9',identity+': an older shift can still be finished');
  const spoken=new Set(resumed.pages.map(page=>page.text));
  for(const {item} of heard){
    const needs=conditions(item).find(([kind,id])=>kind==='f'&&id===flag);
    if(needs&&!needs[2].includes('false')&&!item.if.some(cond=>cond[0]==='x'))assert(!spoken.has(item.text),`${identity}: an answer nobody gave: ${item.text}`);
  }
  log('PASS',identity,`${card.title}: both answers persist, reply differently and are heard again; older shifts go on`);
}
assert.equal(new Set(CARDS.map(([identity])=>identity)).size,4);
process.exit(0);
