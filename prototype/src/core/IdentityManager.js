import { IDENTITY_ROUTES } from '../story/IdentityRoutes.js';
import { renewNotes } from '../story/UpperFloors.js';
import { cleanTags, renewTags } from '../story/YellowTags.js';
import { validateM1Checkpoint } from './M1HandoffCheckpoint.js';
import { browserStorage } from './SafeStorage.js';

export const IdentityEnum=Object.freeze({
  ZHANG:'ZHANG',LI:'LI',ZHOU:'ZHOU',CHEN:'CHEN'
});

export const IDENTITY_PROFILES=Object.freeze({
  ZHANG:Object.freeze({name:'張守恆',employeeId:'MED-870409',role:'第一線住院醫師'}),
  LI:Object.freeze({name:'李承禮',employeeId:'MED-820316',role:'夜間總醫師'}),
  ZHOU:Object.freeze({name:'周啟文',employeeId:'MED-880217',role:'第二線住院醫師'}),
  CHEN:Object.freeze({name:'陳柏勳',employeeId:'MED-890605',role:'第二院區支援醫師'})
});

export const IDENTITY_STORAGE_KEY='IdentyLoop_IdentityState_v1';
// A save that could not be read is set aside here before a clean one replaces it.
export const IDENTITY_DAMAGED_BACKUP_KEY=IDENTITY_STORAGE_KEY+'_damaged';
// ?qa=story fixtures keep their own slot so a shared link cannot replace a player's shift.
export const QA_STORAGE_PREFIX='QA_';
const IDENTITIES=Object.freeze(Object.values(IdentityEnum));
const CHEN_PRE15_ROUTE=Object.freeze(['CHEN_OPEN_SKYBRIDGE','M4','M5','M1','M2','M3','M6','M7','B2','CHEN_M8_DISPATCH','M9']);
const ZHANG_PRE16_ROUTE=Object.freeze(['ZHANG_OPEN_4F','M2','M1','ZHANG_OUTBOUND_8F','M4','ZHANG_SECOND_CAMPUS_SECURITY','M5','M3','M6','M7','B2','ZHANG_3F_ARCHIVE','M9']);
const ZHOU_PRE_GUARD_ROUTE=Object.freeze(['ZHOU_OPEN_8F','M4','M5','M1','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK','M3','M2','ZHOU_1F_WARNING_CALL','ZHOU_2F_WARNING_READBACK','ZHOU_2117_RETURN','M6','M7','B2','M8','M9']);
const ZHOU_PRE16_ROUTE=Object.freeze(['ZHOU_OPEN_8F','M4','M5','M1','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK','M3','M2','ZHOU_2117_RETURN','M6','M7','B2','M8','M9']);
const clone=value=>JSON.parse(JSON.stringify(value));
// lastWrongName (the name each doctor last signed by mistake) is kept with the
// endings: a wrong signature ends the shift, and the next one has to remember it.
const freshMeta=()=>({completedGoodEnds:[],identityBag:[],m10Unlocked:false,lastWrongName:{}});
// Tonight's notes and the state of the sign-out belong to the shift and start
// empty with it. Leaving the terminal or reloading does not reset the refusals.
// The round is not stored: it follows from completedGoodEnds (CaseNotes.shiftRound).
const freshSignOut=()=>({failedPins:0,placed:false});
const freshRun=()=>({currentIdentity:null,currentRouteStep:0,completedStoryModules:[],currentMilestone:null,evidence:{},m1HandoffCheckpoint:null,m9CommittedChoice:null,m9ChoiceRevision:2,runEnded:false,b2Entered:false,runSeed:null,notes:[],struckNotes:[],signOut:freshSignOut()});

function defaultStorage(){return browserStorage();}
const isRecord=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
const freshState=()=>({version:2,rev:0,metaSave:freshMeta(),runSave:freshRun()});

// Returns the parsed save with every field the game indexes into in a usable
// shape, plus whether anything had to be repaired. null means unreadable.
function readableSave(raw){
  let parsed;
  try{parsed=JSON.parse(raw);}catch{return null;}
  if(!isRecord(parsed))return null;
  let repaired=false;
  const fix=(owner,key,ok,fallback)=>{
    if(owner[key]===undefined||ok(owner[key]))return;
    owner[key]=fallback();repaired=true;
  };
  fix(parsed,'metaSave',isRecord,()=>({}));
  fix(parsed,'runSave',isRecord,()=>({}));
  const meta=parsed.metaSave||{},run=parsed.runSave||{};
  fix(meta,'completedGoodEnds',Array.isArray,()=>[]);
  fix(meta,'identityBag',Array.isArray,()=>[]);
  fix(run,'evidence',isRecord,()=>({}));
  fix(run,'completedStoryModules',Array.isArray,()=>[]);
  fix(meta,'lastWrongName',isRecord,()=>({}));
  fix(run,'notes',Array.isArray,()=>[]);
  fix(run,'struckNotes',Array.isArray,()=>[]);
  fix(run,'signOut',isRecord,freshSignOut);
  if(Array.isArray(run.completedStoryModules)&&run.completedStoryModules.some(step=>typeof step!=='string')){
    run.completedStoryModules=run.completedStoryModules.filter(step=>typeof step==='string');repaired=true;
  }
  if(run.currentIdentity!=null&&!validIdentity(run.currentIdentity)){
    // An unknown doctor has no route to resume. Endings already earned stay.
    parsed.runSave={};repaired=true;
  }else if(run.currentRouteStep!==undefined){
    const length=IDENTITY_ROUTES[run.currentIdentity]?.length||0;
    // Only a finished shift sits past the last chapter. An unfinished one that
    // points there has no chapter to resume and would never start.
    const last=run.runEnded===true?length:Math.max(0,length-1);
    const step=run.currentRouteStep;
    if(!Number.isInteger(step)||step<0||step>last){
      run.currentRouteStep=Number.isFinite(step)?Math.max(0,Math.min(last,Math.trunc(step))):0;repaired=true;
    }
  }
  return {parsed,repaired};
}

function validIdentity(identity){return IDENTITIES.includes(identity);}

export class IdentityManager{
  constructor(storage=defaultStorage(),rng=Math.random){
    this.storage=storage;this.rng=rng;
    // What the last read or write of the save went through. The title screen and
    // the in-game notice read this; onHealth hears about changes after start-up.
    // damaged: the stored shift could not be used as written. repaired: enough
    // of it was readable to carry on with; otherwise a clean shift replaced it.
    this.health={blocked:!!storage.blocked,damaged:false,repaired:false,backupSaved:false,writeFailed:false,superseded:false};
    this.onHealth=null;
    this.diskText=null;
    this.state=this.load();
  }

  report(kind,detail){
    try{this.onHealth?.(kind,this.health,detail);}catch(error){console.warn('[save] notice failed',error);}
  }

  readDisk(){
    try{return this.storage.getItem(IDENTITY_STORAGE_KEY)||null;}
    catch(error){
      if(!this.health.blocked){this.health.blocked=true;this.report('blocked',error);}
      return null;
    }
  }

  // Never throws. A failed write keeps the shift in memory and is retried by
  // the next save or by flush().
  write(){
    const text=JSON.stringify(this.state);
    try{
      this.storage.setItem(IDENTITY_STORAGE_KEY,text);
      this.diskText=text;
      if(this.health.writeFailed){this.health.writeFailed=false;this.report('write-recovered');}
      return true;
    }catch(error){
      const first=!this.health.writeFailed;
      this.health.writeFailed=true;
      if(first){console.warn('[save] could not write the shift',error);this.report('write-failed',error);}
      return false;
    }
  }

  flush(){return this.health.writeFailed&&!this.health.superseded?this.write():!this.health.writeFailed;}

  setAsideDamagedSave(raw){
    this.health.damaged=true;
    try{this.storage.setItem(IDENTITY_DAMAGED_BACKUP_KEY,raw);this.health.backupSaved=true;}
    catch{this.health.backupSaved=false;}
    console.warn('[save] the stored shift could not be read; a clean one replaces it'+(this.health.backupSaved?' (old copy kept)':''));
  }

  // What another tab left on disk since this one last read or wrote, or null.
  diskChange(){
    const raw=this.readDisk();
    if(!raw||raw===this.diskText)return null;
    return readableSave(raw)?.parsed||null;
  }

  // Endings earned in any tab are kept by every tab. They never go backwards.
  adoptEndings(disk){
    const ends=(disk?.metaSave?.completedGoodEnds||[]).filter(validIdentity);
    for(const identity of ends)if(!this.metaSave.completedGoodEnds.includes(identity))this.metaSave.completedGoodEnds.push(identity);
    this.metaSave.m10Unlocked=IDENTITIES.every(identity=>this.metaSave.completedGoodEnds.includes(identity));
  }

  // Another tab may have written since this one last did. A newer shift on disk
  // makes this tab stand down: it keeps playing in memory but no longer saves.
  reconcile(){
    if(this.health.superseded)return false;
    const disk=this.diskChange();
    if(!disk)return true;
    this.adoptEndings(disk);
    const other=disk.runSave||{},mine=this.runSave;
    const sameShift=other.runSeed===mine.runSeed&&(other.currentIdentity||null)===(mine.currentIdentity||null);
    const otherStep=Number(other.currentRouteStep)||0,myStep=Number(mine.currentRouteStep)||0;
    const otherAhead=!sameShift||otherStep>myStep||(otherStep===myStep&&(Number(disk.rev)||0)>(Number(this.state.rev)||0));
    if(!otherAhead)return true;
    this.health.superseded=true;
    this.report('superseded');
    return false;
  }

  // Called from the page's storage event.
  noticeExternalChange(){return this.reconcile();}

  static createForTest(identity,storage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}}){
    const manager=new IdentityManager(storage,()=>.25);
    manager.startNewRun({forceIdentity:identity});
    return manager;
  }

  load(){
    const raw=this.readDisk();
    this.diskText=raw;
    if(!raw)return freshState();
    const readable=readableSave(raw);
    if(!readable||readable.repaired)this.setAsideDamagedSave(raw);
    this.health.repaired=!!readable?.repaired;
    if(!readable){
      const state=freshState();
      this.state=state;this.write();
      return state;
    }
    const parsed=readable.parsed;
    const metaSave={...freshMeta(),...parsed.metaSave,completedGoodEnds:[...new Set(parsed.metaSave?.completedGoodEnds||[])].filter(validIdentity),identityBag:[...(parsed.metaSave?.identityBag||[])].filter(validIdentity)};
    metaSave.m10Unlocked=IDENTITIES.every(identity=>metaSave.completedGoodEnds.includes(identity));
    metaSave.lastWrongName=Object.fromEntries(Object.entries(metaSave.lastWrongName).filter(([identity,name])=>validIdentity(identity)&&validIdentity(name)&&name!==identity));
    let runSave={...freshRun(),...parsed.runSave,evidence:{...(parsed.runSave?.evidence||{})}};
    renewNotes(runSave.evidence);renewTags(runSave.evidence);if(metaSave.tags!==undefined)metaSave.tags=cleanTags(metaSave.tags);
    // Saves from the first release have none of these and get the empty ones above.
    runSave.notes=runSave.notes.filter(note=>isRecord(note)&&typeof note.id==='string');
    runSave.signOut={failedPins:Math.max(0,Math.min(4,Math.floor(Number(runSave.signOut.failedPins)||0))),placed:runSave.signOut.placed===true};
    // Legacy milestone order cannot prove completion in the new routes.
    if(parsed.version!==2){
      runSave=runSave.runEnded?{...runSave,currentRouteStep:IDENTITY_ROUTES[runSave.currentIdentity]?.length||0,completedStoryModules:[]}:{...freshRun(),currentIdentity:validIdentity(runSave.currentIdentity)?runSave.currentIdentity:null};
    }
    const migrateChen=parsed.version===2&&runSave.currentIdentity==='CHEN'&&runSave.chenRouteRevision!==1;
    if(migrateChen){
      const previousStep=CHEN_PRE15_ROUTE[runSave.currentRouteStep];
      runSave.currentRouteStep=runSave.runEnded?IDENTITY_ROUTES.CHEN.length:Math.max(0,IDENTITY_ROUTES.CHEN.indexOf(previousStep));
      // Preserve evidence/completed modules. Inserted past tasks are NOT fabricated as completed.
      runSave.chenRouteRevision=1;
    }
    if(runSave.currentIdentity==='CHEN')runSave.chenRouteRevision=1;
    const migrateZhang=parsed.version===2&&runSave.currentIdentity==='ZHANG'&&runSave.zhangRouteRevision!==1;
    if(migrateZhang){
      const previousStep=ZHANG_PRE16_ROUTE[runSave.currentRouteStep];
      runSave.currentRouteStep=runSave.runEnded?IDENTITY_ROUTES.ZHANG.length:Math.max(0,IDENTITY_ROUTES.ZHANG.indexOf(previousStep));
      // Keep historical evidence and completed modules; never invent past added tasks.
      runSave.zhangRouteRevision=1;
    }
    if(runSave.currentIdentity==='ZHANG')runSave.zhangRouteRevision=1;
    const migrateZhou=parsed.version===2&&runSave.currentIdentity==='ZHOU'&&runSave.zhouRouteRevision!==2;
    if(migrateZhou){
      const previousRoute=runSave.zhouRouteRevision===1?ZHOU_PRE_GUARD_ROUTE:ZHOU_PRE16_ROUTE;
      const previousStep=previousRoute[runSave.currentRouteStep];
      runSave.currentRouteStep=runSave.runEnded?IDENTITY_ROUTES.ZHOU.length:Math.max(0,IDENTITY_ROUTES.ZHOU.indexOf(previousStep));
      // Preserve the actual evidence and completion history, not imagined warning delivery.
      runSave.zhouRouteRevision=2;
    }
    if(runSave.currentIdentity==='ZHOU')runSave.zhouRouteRevision=2;
    if(runSave.currentIdentity&&runSave.runSeed==null){runSave.runSeed=Math.floor(this.rng()*0x1_0000_0000)>>>0;}
    if(!runSave.completedStoryModules?.includes('B2'))runSave.archiveLoanRequired=true;
    runSave.currentMilestone=IDENTITY_ROUTES[runSave.currentIdentity]?.[runSave.currentRouteStep]||(runSave.runEnded?'M9':metaSave.m10Unlocked?'M10':null);
    runSave.m1HandoffCheckpoint=runSave.currentMilestone==='M1'?validateM1Checkpoint(runSave.m1HandoffCheckpoint,runSave):null;
    // Old released builds accepted only a matched personnel record. Preserve those
    // already-finalized choices; never infer the missing half for a new selection.
    const migrateM9=runSave.runEnded&&validIdentity(runSave.m9CommittedChoice)&&parsed.runSave?.m9ChoiceRevision==null;
    if(migrateM9){runSave.m9CommittedEmployeeChoice=runSave.m9CommittedChoice;runSave.m9ChoiceRevision=1;}
    const state={version:2,rev:Number(parsed.rev)||0,metaSave,runSave};
    if(readable.repaired||parsed.version!==2||parsed.runSave?.runSeed==null||migrateChen||migrateZhang||migrateZhou||migrateM9){this.state=state;this.write();}
    return state;
  }

  // takeOver: startNewRun has just replaced the shift, after checking that no
  // other tab is ahead. The shift on disk is replaced; endings earned are kept.
  save({takeOver=false}={}){
    if(takeOver){
      if(this.health.superseded)return this.snapshot();
      this.adoptEndings(this.diskChange());
    }else if(!this.reconcile())return this.snapshot();
    this.state.rev=(Number(this.state.rev)||0)+1;
    this.write();
    return this.snapshot();
  }
  saveM1HandoffCheckpoint(checkpoint){
    if(this.currentRouteStep!=='M1'||this.runSave.runEnded)return false;
    const valid=validateM1Checkpoint(checkpoint,this.runSave);
    if(!valid||JSON.stringify(valid)===JSON.stringify(this.runSave.m1HandoffCheckpoint))return false;
    this.runSave.m1HandoffCheckpoint=valid;this.save();return true;
  }
  snapshot(){return clone(this.state);}
  get metaSave(){return this.state.metaSave;}
  get runSave(){return this.state.runSave;}
  get currentIdentity(){return this.state.runSave.currentIdentity;}
  get route(){return IDENTITY_ROUTES[this.currentIdentity]||[];}
  get currentRouteStep(){return this.route[this.runSave.currentRouteStep]||null;}

  startNewRun({forceIdentity=null,restart=false}={}){
    if(this.currentIdentity&&!this.runSave.runEnded&&!restart)return this.snapshot();
    // A tab that another tab has overtaken starts nothing. Its reload shows the
    // shift that is actually on disk instead of replacing it.
    if(!this.reconcile())return this.snapshot();
    // The title screen can replay a full shift even after all four endings.
    // The usual post-ending new run still leads to the closing record.
    if(restart&&this.metaSave.m10Unlocked&&!forceIdentity){
      forceIdentity=IDENTITIES[Math.floor(this.rng()*IDENTITIES.length)];
    }
    if(this.metaSave.m10Unlocked&&!forceIdentity){
      this.state.runSave={...freshRun(),currentMilestone:'M10'};
      return this.save({takeOver:true});
    }
    const currentIdentity=forceIdentity||this.drawIdentity();
    if(!validIdentity(currentIdentity))throw new Error('Unknown identity seed');
    const runSeed=Math.floor(this.rng()*0x1_0000_0000)>>>0;
    this.state.runSave={...freshRun(),archiveLoanRequired:true,currentIdentity,currentMilestone:IDENTITY_ROUTES[currentIdentity][0],runSeed,notesRevision:1,...(currentIdentity==='CHEN'?{chenRouteRevision:1}:{}),...(currentIdentity==='ZHANG'?{zhangRouteRevision:1}:{}),...(currentIdentity==='ZHOU'?{zhouRouteRevision:2}:{})};
    return this.save({takeOver:true});
  }

  // A failed choice sends the doctor back to the start of the chapter in
  // progress. Finished chapters, evidence and the drawn identity all stay.
  retryCurrentStep(reason=null){
    if(!this.currentIdentity||this.runSave.runEnded||!this.currentRouteStep)return false;
    this.runSave.stepRetries=(Number(this.runSave.stepRetries)||0)+1;
    this.runSave.lastSetback={step:this.currentRouteStep,reason:reason||null};
    delete this.runSave.archivePressureElapsed;
    // An overtaken tab does not write this; the reload that follows shows the newer shift.
    this.save();
    return true;
  }

  // Read once after the reload that follows a retry, so the player can be told.
  takeSetback(){
    const setback=this.runSave.lastSetback;
    if(!setback)return null;
    delete this.runSave.lastSetback;
    this.save();
    return setback.step===this.currentRouteStep&&!this.runSave.runEnded?setback:null;
  }

  // GameState lives in memory. The director stores what it held when the
  // current chapter began so a reload resumes with the same doors and items.
  get stepState(){
    const saved=this.runSave.stepState;
    return saved&&saved.index===this.runSave.currentRouteStep&&saved.step===this.currentRouteStep&&saved.seed===this.runSave.runSeed?saved:null;
  }
  saveStepState(state){
    if(!this.currentRouteStep||this.runSave.runEnded||!state)return false;
    const next={...state,index:this.runSave.currentRouteStep,step:this.currentRouteStep,seed:this.runSave.runSeed};
    if(JSON.stringify(next)===JSON.stringify(this.runSave.stepState))return false;
    this.runSave.stepState=next;this.save();return true;
  }

  restoreOrStartRun(){return this.currentIdentity||this.runSave.currentMilestone==='M10'?this.snapshot():this.startNewRun();}

  drawIdentity(){
    if(this.metaSave.m10Unlocked)return null;
    this.metaSave.identityBag=[...new Set(this.metaSave.identityBag)].filter(identity=>validIdentity(identity)&&!this.metaSave.completedGoodEnds.includes(identity));
    if(!this.metaSave.identityBag.length){
      const remaining=IDENTITIES.filter(identity=>!this.metaSave.completedGoodEnds.includes(identity));
      const pool=remaining.length?remaining:[...IDENTITIES];
      this.metaSave.identityBag=[...pool];
      for(let i=this.metaSave.identityBag.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[this.metaSave.identityBag[i],this.metaSave.identityBag[j]]=[this.metaSave.identityBag[j],this.metaSave.identityBag[i]];}
    }
    const identity=this.metaSave.identityBag.shift();
    this.save();
    return identity;
  }

  advanceMilestone(milestone){
    if(this.runSave.runEnded||this.route[this.runSave.currentRouteStep+1]!==milestone)return false;
    return this.completeRouteStep(this.currentRouteStep);
  }

  completeRouteStep(step){
    if(this.runSave.runEnded||!step||step!==this.currentRouteStep||step==='M9')return false;
    if(step==='B2')this.runSave.b2Entered=true;
    this.runSave.completedStoryModules.push(step);
    this.runSave.currentRouteStep+=1;
    // A migrated Zhou run may have already visited the guard/ER before M2.
    // Preserve those real completions instead of replaying them after the reorder.
    if(this.currentIdentity==='ZHOU'){
      while(this.currentRouteStep!=='M9'&&this.runSave.completedStoryModules.includes(this.currentRouteStep)){
        this.runSave.currentRouteStep+=1;
      }
    }
    this.runSave.currentMilestone=this.currentRouteStep;
    if(step==='M1')this.runSave.m1HandoffCheckpoint=null;
    this.save();return true;
  }

  recordEvidence(evidence){
    if(!evidence?.id)return false;
    this.runSave.evidence[evidence.id]={id:evidence.id,category:evidence.category,milestone:evidence.milestone,visibleText:evidence.visibleText};
    if(evidence.id==='ward:bed'||evidence.id==='ward:desk')this.runSave.evidence[evidence.id].label=evidence.label;
    this.save();return true;
  }

  enterB2(){
    if(!this.canEnterB2())return false;
    this.runSave.b2Entered=true;this.runSave.currentMilestone='B2';this.save();return true;
  }

  canEnterB2(){return this.currentRouteStep==='B2'&&!this.runSave.runEnded&&!this.runSave.b2Entered;}

  get committedM9Result(){
    const {runEnded,currentIdentity:identity,m9CommittedChoice:selectedIdentity,m9CommittedEmployeeChoice:selectedEmployeeIdentity,m9ChoiceRevision}=this.runSave;
    if(runEnded&&this.runSave.m9EvidenceFailed)return {ok:true,type:'WRONG_MEMORY_BAD_END',identity,selectedIdentity:null,reason:'EVIDENCE_FAILED',m10Unlocked:this.metaSave.m10Unlocked};
    if(!runEnded||!validIdentity(selectedIdentity))return null;
    const legacyPair=m9ChoiceRevision===1;
    if(legacyPair&&!validIdentity(selectedEmployeeIdentity))return null;
    const correct=selectedIdentity===identity&&(!legacyPair||selectedEmployeeIdentity===identity);
    return {ok:true,type:correct?'GOOD_END':'WRONG_MEMORY_BAD_END',identity,selectedIdentity,...(legacyPair?{selectedEmployeeIdentity}:{}),m10Unlocked:this.metaSave.m10Unlocked};
  }

  commitM9(selectedIdentity){
    if(this.runSave.m9CommittedChoice||this.runSave.runEnded)return {ok:false,reason:'ALREADY_COMMITTED'};
    if(this.currentRouteStep!=='M9'||this.runSave.currentRouteStep!==this.route.length-1)return {ok:false,reason:'M9_NOT_ACTIVE'};
    if(!validIdentity(selectedIdentity))return {ok:false,reason:'INCOMPLETE_SELECTION'};
    this.runSave.currentMilestone='M9';this.runSave.m9CommittedChoice=selectedIdentity;this.runSave.m9ChoiceRevision=2;this.runSave.runEnded=true;
    delete this.runSave.m9CommittedEmployeeChoice;
    this.runSave.completedStoryModules.push('M9');this.runSave.currentRouteStep+=1;
    const correct=selectedIdentity===this.currentIdentity;
    if(correct){
      if(!this.metaSave.completedGoodEnds.includes(this.currentIdentity))this.metaSave.completedGoodEnds.push(this.currentIdentity);
      this.metaSave.m10Unlocked=IDENTITIES.every(identity=>this.metaSave.completedGoodEnds.includes(identity));
      this.save();return this.committedM9Result;
    }
    this.metaSave.lastWrongName={...this.metaSave.lastWrongName,[this.currentIdentity]:selectedIdentity};
    this.save();
    return this.committedM9Result;
  }

  /** A wrong signature can be taken back: the same night, at the terminal, with everything that was found. */
  reopenSignOut(){
    const run=this.runSave;
    if(!run.runEnded||!this.currentIdentity||!run.m9EvidenceFailed&&(!validIdentity(run.m9CommittedChoice)||run.m9CommittedChoice===this.currentIdentity))return false;
    if(run.completedStoryModules.at(-1)==='M9')run.completedStoryModules.pop();
    Object.assign(run,{runEnded:false,m9CommittedChoice:null,m9ChoiceRevision:2,currentRouteStep:this.route.length-1,currentMilestone:'M9',signOut:freshSignOut()});
    delete run.m9EvidenceFailed;delete run.m9CommittedEmployeeChoice;
    this.save();
    return true;
  }

  // Kept for shifts that ended this way before the sign-out asked its questions one by one:
  // the evidence was refused although the name was right, so no name is stored.
  failM9Evidence(){
    if(this.runSave.m9CommittedChoice||this.runSave.runEnded)return {ok:false,reason:'ALREADY_COMMITTED'};
    if(this.currentRouteStep!=='M9')return {ok:false,reason:'M9_NOT_ACTIVE'};
    this.runSave.currentMilestone='M9';this.runSave.m9EvidenceFailed=true;this.runSave.runEnded=true;
    this.runSave.completedStoryModules.push('M9');this.runSave.currentRouteStep+=1;
    this.save();
    return this.committedM9Result;
  }
}
