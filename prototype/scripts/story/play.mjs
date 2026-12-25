// A shift without a building: the real director, script, save and rules, with a
// floor that is only a name and a screen that answers at once. Import it first.
const noop=()=>{};
export const soft=base=>new Proxy(base,{get:(t,k)=>k in t?t[k]:(k==='then'||typeof k==='symbol'?undefined:noop)});
globalThis.document??=soft({exitPointerLock:noop,getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],body:soft({classList:soft({})})});

const {IdentityRouteDirector}=await import('../../src/story/IdentityRouteDirector.js');
const {IdentityManager}=await import('../../src/core/IdentityManager.js');
const {IDENTITY_ROUTES}=await import('../../src/story/IdentityRoutes.js');
const {GameState}=await import('../../src/core/GameState.js');
const {soundManager}=await import('../../src/audio/SoundManager.js');
soundManager.ensureRunning=async()=>false;
export {IDENTITY_ROUTES,IdentityManager,GameState};

export const memoryStorage=(from=[])=>{const m=new Map(from);return {entries:()=>m.entries(),getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v));},removeItem:k=>{m.delete(k);}};};
const tick=()=>new Promise(done=>setImmediate(done));

/** One sitting. pick(choice) → 0 or 1. puzzle(): 'right' or 'wrong'. */
export function sit({storage=memoryStorage(),identity=null,ends=0,pick=()=>0,puzzle=()=>'right',rng=()=>.42}={}){
  const manager=new IdentityManager(storage,rng);
  if(identity){
    manager.metaSave.completedGoodEnds=Object.keys(IDENTITY_ROUTES).filter(i=>i!==identity).slice(0,ends);
    manager.startNewRun({forceIdentity:identity});
  }
  const gameState=new GameState(),pages=[],choices=[],failures=[];
  const router={activeZoneId:null,scene:{add:noop},camera:{getWorldDirection:v=>v},activeZoneInstance:{interactables:[]},loadZone(zone){this.activeZoneId=zone;}};
  const controller=soft({enabled:true,interactables:[],position:{x:0,y:1.6,z:0,copy:noop}});
  const say=(speaker,text)=>pages.push({speaker,text,at:director?director.beats[director.beatIndex]?.key:null});
  const ui=soft({dialogueSequence:null,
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
  director.storyHooks=revision=>({...hooks(revision),puzzle:async()=>puzzle(),blank:noop,pause:async()=>{}});
  director.leaveArchive=noop;
  return {manager,gameState,director,pages,choices,failures,router,storage};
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
