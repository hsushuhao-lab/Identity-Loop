import { IDENTITY_ROUTES } from '../story/IdentityRoutes.js';
import { validateM1Checkpoint } from './M1HandoffCheckpoint.js';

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
const IDENTITIES=Object.freeze(Object.values(IdentityEnum));
const CHEN_PRE15_ROUTE=Object.freeze(['CHEN_OPEN_SKYBRIDGE','M4','M5','M1','M2','M3','M6','M7','B2','CHEN_M8_DISPATCH','M9']);
const ZHANG_PRE16_ROUTE=Object.freeze(['ZHANG_OPEN_4F','M2','M1','ZHANG_OUTBOUND_8F','M4','ZHANG_SECOND_CAMPUS_SECURITY','M5','M3','M6','M7','B2','ZHANG_3F_ARCHIVE','M9']);
const ZHOU_PRE_GUARD_ROUTE=Object.freeze(['ZHOU_OPEN_8F','M4','M5','M1','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK','M3','M2','ZHOU_1F_WARNING_CALL','ZHOU_2F_WARNING_READBACK','ZHOU_2117_RETURN','M6','M7','B2','M8','M9']);
const ZHOU_PRE16_ROUTE=Object.freeze(['ZHOU_OPEN_8F','M4','M5','M1','ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK','M3','M2','ZHOU_2117_RETURN','M6','M7','B2','M8','M9']);
const clone=value=>JSON.parse(JSON.stringify(value));
const freshMeta=()=>({completedGoodEnds:[],identityBag:[],m10Unlocked:false});
const freshRun=()=>({currentIdentity:null,currentRouteStep:0,completedStoryModules:[],currentMilestone:null,evidence:{},m1HandoffCheckpoint:null,m9CommittedChoice:null,m9ChoiceRevision:2,runEnded:false,b2Entered:false,runSeed:null});

function defaultStorage(){
  if(typeof window!=='undefined'&&window.localStorage)return window.localStorage;
  let value=null;
  return {getItem:()=>value,setItem:(_,next)=>{value=next;},removeItem:()=>{value=null;}};
}

function validIdentity(identity){return IDENTITIES.includes(identity);}

export class IdentityManager{
  constructor(storage=defaultStorage(),rng=Math.random){this.storage=storage;this.rng=rng;this.state=this.load();}

  static createForTest(identity,storage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}}){
    const manager=new IdentityManager(storage,()=>.25);
    manager.startNewRun({forceIdentity:identity});
    return manager;
  }

  load(){
    const raw=this.storage.getItem(IDENTITY_STORAGE_KEY);
    if(!raw)return {version:2,metaSave:freshMeta(),runSave:freshRun()};
    const parsed=JSON.parse(raw);
    const metaSave={...freshMeta(),...parsed.metaSave,completedGoodEnds:[...new Set(parsed.metaSave?.completedGoodEnds||[])].filter(validIdentity),identityBag:[...(parsed.metaSave?.identityBag||[])].filter(validIdentity)};
    metaSave.m10Unlocked=IDENTITIES.every(identity=>metaSave.completedGoodEnds.includes(identity));
    let runSave={...freshRun(),...parsed.runSave,evidence:{...(parsed.runSave?.evidence||{})}};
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
    const state={version:2,metaSave,runSave};
    if(parsed.version!==2||parsed.runSave?.runSeed==null||migrateChen||migrateZhang||migrateZhou||migrateM9)this.storage.setItem(IDENTITY_STORAGE_KEY,JSON.stringify(state));
    return state;
  }

  save(){this.storage.setItem(IDENTITY_STORAGE_KEY,JSON.stringify(this.state));return this.snapshot();}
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
    // The title screen can replay a full shift even after all four endings.
    // The usual post-ending new run still leads to the closing record.
    if(restart&&this.metaSave.m10Unlocked&&!forceIdentity){
      forceIdentity=IDENTITIES[Math.floor(this.rng()*IDENTITIES.length)];
    }
    if(this.metaSave.m10Unlocked&&!forceIdentity){
      this.state.runSave={...freshRun(),currentMilestone:'M10'};
      return this.save();
    }
    const currentIdentity=forceIdentity||this.drawIdentity();
    if(!validIdentity(currentIdentity))throw new Error('Unknown identity seed');
    const runSeed=Math.floor(this.rng()*0x1_0000_0000)>>>0;
    this.state.runSave={...freshRun(),archiveLoanRequired:true,currentIdentity,currentMilestone:IDENTITY_ROUTES[currentIdentity][0],runSeed,...(currentIdentity==='CHEN'?{chenRouteRevision:1}:{}),...(currentIdentity==='ZHANG'?{zhangRouteRevision:1}:{}),...(currentIdentity==='ZHOU'?{zhouRouteRevision:2}:{})};
    return this.save();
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
    // The review room holds each role's last comparison. Older saves retain their follow-up chapter.
    if(step==='B2'&&this.runSave.evidence['archive:verdict'])this.runSave.currentRouteStep=this.route.indexOf('M9');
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
    this.save();
    return this.committedM9Result;
  }
}
