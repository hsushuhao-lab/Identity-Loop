// A shift without a building: the real director, script, save and rules, with a
// floor that is only a name and a screen that answers at once. Import it first.
import {dutyOf,dutyTag} from '../../src/story/DutyRules.js';
import assert from 'node:assert/strict';
const noop=()=>{};
export const soft=base=>new Proxy(base,{get:(t,k)=>k in t?t[k]:(k==='then'||typeof k==='symbol'?undefined:noop)});
globalThis.document??=soft({exitPointerLock:noop,getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],body:soft({classList:soft({})})});

const {IdentityRouteDirector}=await import('../../src/story/IdentityRouteDirector.js');
const {IdentityManager,IDENTITY_STORAGE_KEY}=await import('../../src/core/IdentityManager.js');
const {IDENTITY_ROUTES}=await import('../../src/story/IdentityRoutes.js');
const {GameState}=await import('../../src/core/GameState.js');
const {soundManager}=await import('../../src/audio/SoundManager.js');
const {storyStep}=await import('../../src/story/StoryScript.js');
const {getIdentityRouteScene}=await import('../../src/story/IdentityRouteScenes.js');
const {stalkerScratches}=await import('../../src/story/CaseNotes.js');
soundManager.ensureRunning=async()=>false;
export {IDENTITY_ROUTES,IdentityManager,IDENTITY_STORAGE_KEY,GameState};

export const memoryStorage=(from=[])=>{const m=new Map(from);return {entries:()=>m.entries(),getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v));},removeItem:k=>{m.delete(k);}};};
const tick=()=>new Promise(done=>setImmediate(done));

/** One sitting. pick(choice) → 0 or 1. puzzle(): 'right' or 'wrong'.
    world: {router,controller,gameState} of a building that is really there. */
export function sit({storage=memoryStorage(),identity=null,ends=0,pick=()=>0,puzzle=()=>'right',rng=()=>.42,world=null}={}){
  const manager=new IdentityManager(storage,rng);
  if(identity){
    manager.metaSave.completedGoodEnds=Object.keys(IDENTITY_ROUTES).filter(i=>i!==identity).slice(0,ends);
    manager.startNewRun({forceIdentity:identity});
  }
  const gameState=world?.gameState||new GameState(),pages=[],choices=[],failures=[];
  const router=world?.router||{activeZoneId:null,scene:{add:noop},camera:{getWorldDirection:v=>v},activeZoneInstance:{interactables:[]},loadZone(zone){this.activeZoneId=zone;}};
  const controller=world?.controller||soft({enabled:true,interactables:[],yaw:0,position:{x:0,y:1.6,z:0,copy:noop}});
  const say=(speaker,text)=>pages.push({speaker,text,at:director?director.beats[director.beatIndex]?.key:null});
  const ui=soft({dialogueSequence:null,journalModal:null,lockerModal:null,
    showDialogue(lines,done){for(const line of lines){say(line.speaker,line.text);line.onShow?.();}done?.();},
    openStoryChoice(card){const side=pick({title:card.title,body:card.body,options:[card.primaryText,card.secondaryText]});choices.push({title:card.title,body:card.body,picked:[card.primaryText,card.secondaryText][side]});(side?card.onSecondary:card.onPrimary)();},
    openArchiveDocument(doc){for(const text of doc.pages)say('▣'+doc.title,text);doc.onClose?.();}
  });
  let director=null;
  director=new IdentityRouteDirector({manager,gameState,controller,worldRouter:router,uiManager:ui,panel:soft({root:null}),prepareZone:async()=>{},onEnding:result=>failures.push(result)});
  // Hands and pauses take no time here; the screen has its own browser test.
  director.playAct=async()=>{};
  director.cue=async()=>null;
  const hooks=director.storyHooks.bind(director);
  director.storyHooks=revision=>({...hooks(revision),puzzle:async()=>puzzle(),blank:noop,flash:noop,pause:async()=>{}});
  director.leaveArchive=noop;
  return {manager,gameState,director,pages,choices,failures,router,storage,ui,controller};
}

/** Plays until stop(run) or M9. Throws when nothing moves any more. */
export async function play(run,stop=()=>false){
  const {director,manager,failures}=run,warn=console.warn;
  console.warn=noop;
  try{
    if(!director.step)await director.start();
    for(let n=0,same=0,last='';n<20000;n++){
      if(failures.length||manager.currentRouteStep==='M9'||stop(run))return run;
      const at=[director.step,director.beatIndex,director.cursor?.from,run.pages.length].join();
      same=at===last?same+1:0;last=at;
      if(same>400)throw new Error(manager.currentIdentity+' is stuck at '+director.beats[director.beatIndex]?.key);
      if(director.busy){await tick();continue;}
      if(director.awaitingZone){await director.qaArriveAtAwaitingZone();continue;}
      clearTimeout(director.autoTimer);
      director.qaInteractCurrentBeat();
      await tick();
    }
    throw new Error('too many turns');
  }finally{console.warn=warn;}
}

const settle=async()=>{for(let i=0;i<10;i++)await tick();};

/** Hands the screen to the test: pages, cards, papers and presses wait for it. */
function byHand({ui,director}){
  const screen={starts:0,shown:[],lines:null,card:null,paper:null,act:null,
    get text(){return (screen.lines||[]).map(line=>line.speaker+'｜'+line.text).join('\n');},
    /** Starts the beat the player stands in front of. */
    async begin(){clearTimeout(director.autoTimer);director.qaInteractCurrentBeat();await settle();return screen;},
    async read(){
      const open=ui.dialogueSequence;
      if(!open)throw new Error('nothing is being said');
      for(const line of open.lines){screen.shown.push(line);line.onShow?.();}
      ui.dialogueSequence=null;screen.lines=null;open.onComplete?.();await settle();return screen;
    },
    async answer(side){const card=screen.card;screen.card=null;(side?card.onSecondary:card.onPrimary)();await settle();return screen;},
    async close(){const paper=screen.paper;screen.paper=null;paper.onClose?.();await settle();return screen;},
    async press(){const act=screen.act;screen.act=null;act.done();await settle();return screen;},
    /** Reads, answers and presses until nothing waits any more. */
    async finish(pick=()=>0){
      for(let n=0;n<200;n++){
        if(ui.dialogueSequence)await screen.read();
        else if(screen.card)await screen.answer(pick(screen.card));
        else if(screen.paper)await screen.close();
        else if(screen.act)await screen.press();
        else if(director.busy)await settle();
        else return screen;
      }
      throw new Error('the beat does not end');
    }
  };
  ui.showDialogue=(lines,onComplete)=>{screen.starts++;screen.lines=lines;ui.dialogueSequence={lines,index:0,onComplete};};
  ui.openStoryChoice=card=>{screen.card=card;};
  ui.closeStoryChoice=()=>{screen.card=null;};
  ui.openArchiveDocument=paper=>{screen.paper=paper;};
  ui.renderTaskBoard=(title,items)=>{screen.objective=items[0]?.text;screen.hint=items[0]?.guide;screen.tasks=items;};
  director.playAct=item=>new Promise(done=>{screen.act={...item,done};});
  return screen;
}

/** Puts a floor around the player and hands them the screen. things: what stands on it. */
async function sitDown(run,{things=[],floor={},player=null,world=null}){
  const {director,router,controller}=run;
  if(!world)router.activeZoneInstance={interactables:things.map(({x=0,z=-2,...data})=>({userData:{interactable:true,...data},position:{x,y:1.4,z}})),...floor};
  if(player)Object.assign(controller.position,player);
  run.screen=byHand(run);
  await director.loadCurrentStep({forceLoad:true});
  clearTimeout(director.autoTimer);
  return run;
}
/** One shift opened at one beat of one chapter, the screen in the test's own hands.
    The chapters before it are on file as finished. */
export async function openAt(identity,step,{beat=0,ends=0,flags={},puzzle=()=>'right',storage=memoryStorage(),rng,...room}={}){
  const run=sit({storage,identity,ends,puzzle,world:room.world,...(rng?{rng}:{})}),{manager,director}=run;
  const at=manager.route.indexOf(step);
  if(at<0)throw new Error(identity+' has no '+step);
  Object.assign(manager.runSave,{currentRouteStep:at,completedStoryModules:manager.route.slice(0,at),currentMilestone:step,b2Entered:at>=manager.route.indexOf('B2')});
  manager.runSave.story={...manager.runSave.story,flags:{...flags}};
  manager.save();
  await sitDown(run,room);
  while(director.beatIndex<beat)await director.completeBeat();
  clearTimeout(director.autoTimer);
  return run;
}
/** The tab is gone. What was on disk, opened in a new one. edit(save) changes it first. */
export async function reopen({storage},{puzzle=()=>'right',edit=null,...room}={}){
  const disk=memoryStorage(storage.entries());
  if(edit){const save=JSON.parse(disk.getItem(IDENTITY_STORAGE_KEY));edit(save);disk.setItem(IDENTITY_STORAGE_KEY,JSON.stringify(save));}
  return sitDown(sit({storage:disk,puzzle,world:room.world}),room);
}
/** The card of the script that sets a flag, with the beat it is asked in. */
export function cardOf(identity,step,flag){
  for(const beat of storyStep(identity,step).beats)for(const item of beat.play)if(item.choice?.flag===flag)return {...item.choice,beat:beat.id,key:step+':'+beat.id};
  throw new Error(`${identity}/${step} does not ask ${flag}`);
}
/** Every condition of a script item, taken apart. */
export const conditions=item=>(item.if||[]).flatMap(function flat(cond){return cond[0]==='x'?cond[1].flatMap(flat):[cond];});
/** The beats of a route that listen to an earlier answer: [{step,beat,item}]. */
export function listeners(identity,flag){
  const out=[];
  for(const step of IDENTITY_ROUTES[identity])for(const beat of storyStep(identity,step)?.beats||[]){
    const look=items=>{for(const item of items){
      if(conditions(item).some(([kind,id])=>(kind==='f'||kind==='n')&&id===flag))out.push({step,key:step+':'+beat.id,item});
      for(const option of item.choice?.options||[])look(option.then||[]);
    }};
    look(beat.play);
  }
  return out;
}
/** Everything a chapter can say or show, in whichever round and whatever is answered. */
export function wordsOf(identity,step){
  const out=[],shown=new Set(['text','title','body','bodyIn','label','goal','who','play','then','choice','options','beats']);
  const look=(value,all)=>{
    if(typeof value==='string')out.push(value);
    else if(Array.isArray(value))for(const item of value)look(item);
    else if(value&&typeof value==='object')for(const [key,item] of Object.entries(value))if(all||shown.has(key))look(item,key==='bodyIn');
  };
  look(storyStep(identity,step));
  return out.join('\n');
}
/** The beat of a chapter that asks a question, read up to its card. */
export async function askedIn(identity,step,flag,options={}){
  const card=cardOf(identity,step,flag),beat=getIdentityRouteScene(step,identity).findIndex(({key})=>key===card.key);
  const run=await openAt(identity,step,{beat,...options}),{screen}=run;
  await screen.begin();
  // Where the question puts one of the five rules to the test, its head says which (src/story/DutyRules.js).
  const head=card.title+(dutyOf(flag)?'　／　'+dutyTag(dutyOf(flag)):'');
  for(let n=0;screen.card?.title!==head;n++){
    if(n>99)throw new Error(card.key+' never asks '+flag);
    if(screen.card)await screen.answer(1);
    else if(screen.lines)await screen.read();
    else if(screen.paper)await screen.close();
    else if(screen.act)await screen.press();
    else await settle();
  }
  return {run,card,beat};
}
/** What every question of a route keeps to, whichever side is picked: nothing is decided or
    credited before the answer, it is written once, the beat ends once, and a tab closed before
    the chapter is over takes it back. An answer that fails ends nothing but the chapter. */
export async function checkQuestion(identity,step,flag){
  for(const side of [0,1]){
    const {run,card,beat}=await askedIn(identity,step,flag),{manager,director,screen,failures}=run;
    const where=`${identity}/${card.key} ${card.options[side].text}`,option=card.options[side],open=screen.card;
    const journal=()=>Object.keys(manager.runSave.evidence).filter(id=>id.startsWith(`route:${step}:`)).length;
    const story=()=>manager.runSave.story,scars=stalkerScratches(manager.runSave),flags={...story().flags};
    assert.equal(open.required,true,where+': the question has no way around it');
    assert.deepEqual([open.primaryText,open.secondaryText],card.options.map(({text})=>text),where);
    assert.equal(flags[flag],undefined,where+': nothing is decided before the answer');
    assert.equal(journal(),beat,where+': nor credited');
    await screen.answer(side);
    open.onPrimary();open.onSecondary();await settle();
    assert.equal(story().flags[flag],option.value,where+': the first press counts, once');
    assert.deepEqual(Object.keys(story().flags).filter(id=>id!==flag&&flags[id]===undefined),[],where+': it answers no other question');
    assert.equal(stalkerScratches(manager.runSave)-scars,option.scar&&!card.freeIn?.includes(1)?1:0,where+': its price');
    if(option.fail){
      await screen.finish();
      assert.equal(failures.length,1,where);assert.equal(director.step,step);assert.equal(journal(),beat,where+': a failed chapter credits nothing');
      manager.retryCurrentStep(failures[0].reason);
    }else assert(screen.lines||screen.act||director.step!==step||director.beatIndex>beat,where+': the answer is acted out at once');
    const back=await reopen(run);
    assert.equal(back.director.step,step);
    if(step!=='M1')assert.equal(back.director.beatIndex,0,where+': the chapter starts over');
    assert.equal(back.manager.runSave.story.flags[flag],undefined,where+': and has not heard the answer yet');
    assert.equal(stalkerScratches(back.manager.runSave),step==='M1'?scars:Number(back.manager.stepState?.scars)||scars-(Number(story().stepScars)-(option.scar&&!card.freeIn?.includes(1)?1:0)||0),where+': the scratch goes with it');
    if(option.fail)continue;
    await screen.finish(()=>1);
    assert.equal(journal(),beat+1,where+': the beat is over once');
    assert(director.step!==step||director.beatIndex===beat+1,where);
    assert.equal(story().flags[flag],option.value,where);assert.deepEqual(failures,[],where);
  }
}
