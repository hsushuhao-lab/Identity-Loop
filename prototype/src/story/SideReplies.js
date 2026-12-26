// What the side stories still owe the player.
//
// The route scripts own their scenes and never mention any of this. The replies
// wait beside them: 504B at her bed, the second phone in the monitor room, 王世榮
// at his desk between his own pages, and the review desk in B2 once the route is
// done with it. Nothing here opens a door, moves a chapter or names the player.
import { nightGuardOnDuty } from './NightGuardPresence.js';
import { callWitness, guardRecording } from './LastCall.js';
import { testimony } from './NightInterviews.js';
import { reviewDossier } from './WardTape.js';
import { backupVoice } from './WardWitnesses.js';
import { storyStep } from './StoryScript.js';
import { ORDER_TEXT, answerOrder, closeLate, dueOrder } from './BedOrders.js';
import { bridgeReply, callsAnswered, lastLine, lineReport, offerLastLine, offerRainPhrase, offerSwitchboard, rainPhrase } from './NightPromises.js';

export const SIDE_IDS=Object.freeze({
  bedside:'SECOND_CHEST_PATIENT',phone:'IDENTITY_SECOND_2F_CCTV_PHONE',guard:'OLD_GUARD_POST',desk:'B2_FINAL_TERMINAL'
});

// One entry per thing 王世榮 has heard about. Each is said once.
const REMARKS=[
  ['witness',e=>e['interview:signed']?'「剛才那位證人打來了。我把錄音轉到地下室，讓他們想刪也得當著你的面刪。」'
    :e['interview:sealed']?(e['copy:original']
      ?'「我把複寫聯傳下去了。樓下說對得上，不必拆信封。你先聽聽，裡面怎麼還有人在呼吸？」'
      :'「你的匿名件被退回來了。你聽，信封裡有個人一直在喘氣。」'):''],
  ['child',e=>guardRecording(e)||'','王世榮・值勤錄音'],
  ['line',e=>lineReport(e)]
];
export function guardRemarks(run){
  const heard=run.heard||[];
  return REMARKS.map(([id,say,speaker='王世榮'])=>({id,speaker,text:say(run.evidence||{})}))
    .filter(item=>item.text&&!heard.includes(item.id));
}

// Every floor with a computer has one the order can wait on; the first that the route does not need.
export const COMPUTERS=Object.freeze({
  first_campus_2f:['ER_NURSE_COMPUTERS','ER_DOCTOR_CHARTING'],first_campus_3f:['316_LEGACY_TERMINAL','E_HANDOFF'],
  first_campus_4f:['IDENTITY_4F_NURSE_STATION','4F_DUTY_COMPUTER'],second_campus_2f:['SECOND_2F_CCTV_DESK'],second_campus_5f:['IDENTITY_SECOND_5F_NURSE_STATION']
});

/** Who is on the intercom when the player sits down at the review desk. */
export function basementVoices(run){
  const e=run.evidence||{};
  return [testimony(run.currentIdentity,e),callWitness(e),backupVoice(run.wardTape)].filter(Boolean);
}
/** The desk takes a case only from someone who has found part of one. */
export const sideCaseReady=run=>!run.runEnded&&!run.evidence?.['archive:verdict']&&
  (reviewDossier(run).corroborated||basementVoices(run).length>0);

/**
 * What can be done beside the route right now.
 * where: {run, step, zone, past(id), current(id)}. past: the route has finished with
 * that thing at least once tonight. current: it still needs it in this chapter.
 */
export function sideOffers({run,step,zone,past,current,order=null,present=()=>true}){
  if(!run||run.runEnded)return [];
  const e=run.evidence||{},offers=[];
  const add=(id,kind,label,lead)=>{if(!current(id))offers.push({id,kind,label,lead});};
  if(zone==='second_campus_5f'&&past(SIDE_IDS.bedside)&&!rainPhrase(e)&&!run.b2Entered)
    add(SIDE_IDS.bedside,'rain','和 504B 病人說話','504B 還醒著，想跟你約一句話');
  if(zone==='second_campus_2f'&&rainPhrase(e)&&!callsAnswered(e)&&!run.b2Entered)
    add(SIDE_IDS.phone,'switchboard','接起亮著兩盞燈的分機','202 監控室的分機，兩盞燈同時亮著');
  if(zone==='first_campus_1f'&&nightGuardOnDuty(step)&&past(SIDE_IDS.guard)&&
     (guardRemarks(run).length||step==='M7'&&!lastLine(e)))
    add(SIDE_IDS.guard,'guard','和王世榮說話','王世榮還有話要說');
  const screen=order&&(COMPUTERS[zone]||[]).find(id=>!current(id)&&present(id));
  if(screen)add(screen,'order',ORDER_TEXT.label,ORDER_TEXT.lead);
  if(zone==='b2_archive'&&past(SIDE_IDS.desk)&&sideCaseReady(run))
    add(SIDE_IDS.desk,'desk','把今晚找到的原件送出去','覆核台還收件：把今晚找到的原件送出去');
  return offers;
}

const said=(ui,lines)=>new Promise(done=>ui.showDialogue(lines,done));
const asked=offer=>new Promise(done=>{if(!offer(done))done();});

/** The order for the empty bed: read, signed or left. */
export async function playOrder(manager,ui,sound){
  const item=dueOrder(manager);if(!item)return;
  sound?.playComputerBeep?.();
  const signed=await new Promise(done=>{
    const pick=value=>()=>{ui.closeStoryChoice?.(false);done(value);};
    ui.openStoryChoice({title:ORDER_TEXT.title,paper:item.time,body:item.body,required:true,primaryText:ORDER_TEXT.sign,secondaryText:item.id==='o4'?ORDER_TEXT.refuseLast:ORDER_TEXT.refuse,
      onPrimary:pick(true),onSecondary:pick(false)});
  });
  if(signed)sound?.playPaperSign?.();else sound?.playDoorLockClack?.();
  await said(ui,answerOrder(manager,item.id,signed)||[]);
}

/** Plays one offer to its end. review is WardDialogue.reviewArchive. */
export async function playSide(kind,{manager,ui,sound,review}){
  const run=manager.runSave;
  if(kind==='order')return playOrder(manager,ui,sound);
  if(kind==='rain')return asked(done=>offerRainPhrase(manager,ui,done));
  if(kind==='switchboard')return asked(done=>offerSwitchboard(manager,ui,done));
  if(kind==='guard'){
    const remarks=guardRemarks(run);
    if(remarks.length){
      run.heard=[...(run.heard||[]),...remarks.map(item=>item.id)];
      manager.save?.();
      await said(ui,remarks.map(({speaker,text})=>({speaker,text})));
    }
    if(manager.currentRouteStep==='M7')await asked(done=>offerLastLine(manager,ui,done));
    return;
  }
  if(kind==='desk'){
    const voices=basementVoices(run);
    if(voices.length){
      sound?.playIntercomBurst?.();
      await said(ui,voices);
    }
    await review?.(manager,sound);
  }
}

/** One line on the bridge after the two calls, before the route's own middle. */
export function bridgeLine(run){
  if(run.runEnded||run.b2Entered||(run.heard||[]).includes('bridge'))return null;
  return bridgeReply(run.evidence||{});
}

// What is said when the thing is pressed again and there is nothing left to offer.
function smallTalk(id,{run,step,zone,past}){
  const e=run.evidence||{};
  if(id===SIDE_IDS.bedside&&zone==='second_campus_5f'&&past(id)&&rainPhrase(e))
    return ['504B 病人','「記得喔。你先問，我才會說。」'];
  if(id===SIDE_IDS.guard&&nightGuardOnDuty(step)&&past(id))return ['王世榮','「有書面再來找我。」'];
  if(id===SIDE_IDS.desk&&e['archive:verdict'])return ['覆核台',e['archive:verdict'].visibleText];
  if(id===SIDE_IDS.phone)return ['電話','話筒裡只有撥號音。'];
  return null;
}

const uses=(beat,id)=>!!(beat.bind.ids?.includes(id)||beat.bind.merged?.includes(id));

/** The side threads as the route director carries them around. */
export class SideThreads {
  constructor(director){this.director=director;this.renamed=new Map();}

  get where(){
    const d=this.director,run=d.manager.runSave,ahead=d.beats?.slice(d.beatIndex)||[];
    return {
      run,step:d.step,zone:d.worldRouter.activeZoneId,order:dueOrder(d.manager),present:id=>!!this.find(id),
      current:id=>ahead.some(beat=>uses(beat,id)),
      past:id=>(d.beats||[]).slice(0,d.beatIndex).some(beat=>uses(beat,id))||
        (run.completedStoryModules||[]).some(step=>storyStep(d.manager.currentIdentity,step)?.beats.some(beat=>uses(beat,id)))
    };
  }
  /** Never while the route is about to speak by itself, or while he is after the player. */
  get quiet(){
    const d=this.director;
    return !d.step||d.busy||d.hunting||d.manager.runSave.runEnded||(!d.awaitingZone&&!!d.bindingFor().auto);
  }
  offers(){return this.quiet?[]:sideOffers(this.where);}

  find(id){
    const list=this.director.worldRouter.activeZoneInstance?.interactables||[];
    const item=list.find(object=>(object?.userData||object)?.id===id);
    return item&&(item.userData||item);
  }
  /** Hands every borrowed label back before the route puts its own on. */
  clear(){
    for(const [data,was] of this.renamed)if(data.label===was.mine){data.label=was.label;data.interactable=was.interactable;}
    this.renamed.clear();
    const zone=this.director.worldRouter?.activeZoneInstance;
    if(zone?.lineWaiting)zone.lineWaiting=false;
  }
  /** Names what can be used again and returns the rows for the task list. */
  sync(){
    this.clear();
    const offers=this.offers();
    for(const {id,kind,label} of offers){
      const data=this.find(id);
      if(!data)continue;
      this.renamed.set(data,{label:data.label,interactable:data.interactable,mine:label});
      data.label=label;data.interactable=true;
      if(kind==='switchboard')this.director.worldRouter.activeZoneInstance.lineWaiting=true;
    }
    return offers.map(({kind,lead})=>({id:'side-'+kind,state:'optional',text:lead}));
  }

  /** Is this the computer the order waits on? */
  holdsOrder(data){return !!data?.id&&this.offers().some(item=>item.kind==='order'&&item.id===data.id);}

  /** True when a press belonged to a side thread. */
  answer(data){
    const d=this.director;
    if(!data?.id||!Object.values(SIDE_IDS).includes(data.id)&&!Object.values(COMPUTERS).flat().includes(data.id)||this.quiet||d.uiManager.dialogueSequence)return false;
    const where=this.where;
    if(where.current(data.id))return false;
    const offer=sideOffers(where).find(item=>item.id===data.id);
    if(offer){void this.play(offer);return true;}
    const line=smallTalk(data.id,where);
    if(!line)return false;
    d.uiManager.showSubtitle(line[0],line[1],3600);
    return true;
  }
  async play(offer){
    const d=this.director,revision=d.revision;
    d.busy=true;
    d.controller.enabled=false;
    d.controller.resetInput?.();
    try{await playSide(offer.kind,{manager:d.manager,ui:d.uiManager,sound:d.sound,review:d.reviewSideCase});}
    catch(error){console.warn('[side] could not finish',offer.kind,error);}
    finally{
      if(d.revision===revision){
        d.busy=false;
        d.controller.enabled=!d.manager.runSave.runEnded;
        d.renderObjective();
      }
    }
  }

  /** The reply on the bridge: heard while walking, never in the way of the middle. */
  tick(){
    const d=this.director;
    if(this.quiet===false&&closeLate(d.manager)){d.uiManager.showSubtitle('終端',ORDER_TEXT.late,5200);d.renderObjective();}
    if(d.worldRouter.activeZoneId!=='skybridge'||d.busy||d.hunting||!d.controller.enabled||d.uiManager.dialogueSequence)return;
    const {x}=d.controller.position;
    if(x>56.5||x<44)return;
    const run=d.manager.runSave,line=bridgeLine(run);
    if(!line)return;
    run.heard=[...(run.heard||[]),'bridge'];
    d.manager.save?.();
    d.uiManager.showSubtitle(line.speaker,line.text,5200);
  }
}
