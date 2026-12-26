// The phone in the player's pocket, and what the loudspeaker calls them.
//
// Rings only while the player walks about undisturbed; a call can be picked up, or left until it stops.
// What is said and what it leaves behind is in story/GuardCalls.js; the loudspeaker is story/BedOrders.js.
import {CALL_TEXT,answerCall,callEffect,dueCall} from '../story/GuardCalls.js';
import {ORDER_TEXT,calledNow,closeLate} from '../story/BedOrders.js';

export const PHONE=Object.freeze({calm:9,settle:4,ring:11,beat:2.6,quiet:75,found:12,search:60});
const BUSY='.modal-overlay.active,.cutscene-overlay.active,#asset-loading-mask,#identity-loop-panel.visible,#quality-settings[open],dialog[open],.identity-ending-playing,#roll-call';

export class NightPhone{
  constructor({manager,director,ui,controller,sound,worldRouter,stalker=()=>null,scares=()=>null,doc=globalThis.document}){
    Object.assign(this,{manager,director,ui,controller,sound,worldRouter,stalker,scares,doc});
    this.calm=this.zoneTime=this.left=this.beat=0;this.zone=null;this.ringing=null;this.talking=false;this.found=0;this.search=0;
  }
  get undisturbed(){
    const d=this.director,s=this.stalker(),q=this.scares();
    return this.controller.enabled&&!this.talking&&!d.busy&&!d.hunting&&!this.ui.dialogueSequence&&!s?.active&&!s?.cues?.active&&!q?.staged&&!q?.stalker?.active&&!this.doc?.querySelector?.(BUSY);
  }
  update(dt){
    const run=this.manager.runSave;
    if(!run||run.runEnded||!this.director.step){this.hang();return;}
    const zone=this.worldRouter.activeZoneId;
    if(zone!==this.zone){this.zone=zone;this.zoneTime=0;this.calm=0;}
    const free=this.undisturbed;
    this.zoneTime+=dt;this.calm=free?this.calm+dt:0;
    if(this.found>0&&free){
      this.found-=dt;
      if(this.found<=0){
        // Told where: he is on this floor. When there is no place he could come from he tries again.
        this.search-=2;
        if(!this.stalker()?.trigger?.('hunt',{}).ok&&this.search>0)this.found=2;
      }
    }
    if(this.ringing){this.ring(dt,free);return;}
    if(!free||this.zoneTime<PHONE.settle)return;
    if(this.calm>1.5){
      // An order nobody came for fills itself in.
      if(closeLate(this.manager)){this.calm=0;this.sound.playComputerBeep?.();this.ui.showSubtitle('終端',ORDER_TEXT.late,5200);this.director.renderObjective?.();return;}
      const called=calledNow(this.manager);
      if(called){this.calm=0;if(called.who==='讀卡機')this.sound.playDoorLockClack?.();else this.sound.playIntercomBurst?.();this.ui.updateTime?.();this.ui.showSubtitle(called.who,called.text,5600);return;}
    }
    if(this.calm>=PHONE.calm&&this.found<=0){const call=dueCall(this.manager);if(call)this.start(call);}
  }
  start(call){
    this.ringing=call;this.left=PHONE.ring;this.beat=0;
    const button=this.button=this.doc.createElement('button');button.id='guard-call';button.type='button';
    const key=this.doc.createElement('kbd'),who=this.doc.createElement('small'),what=this.doc.createElement('span');
    key.textContent='T';who.textContent=CALL_TEXT.ring;what.textContent=CALL_TEXT.pick;button.append(key,who,what);
    const pick=event=>{event?.preventDefault?.();event?.stopImmediatePropagation?.();if(this.undisturbed)void this.pick();};
    button.addEventListener('click',pick);
    const onKey=event=>{if(event.code==='KeyT'&&!event.repeat&&!event.ctrlKey&&!event.metaKey&&!event.altKey)pick(event);};
    globalThis.addEventListener?.('keydown',onKey,true);this.doc.body.append(button);
    this.off=()=>{button.remove();globalThis.removeEventListener?.('keydown',onKey,true);};
  }
  hang(){this.off?.();this.off=null;this.ringing=null;}
  ring(dt,free){
    this.button.hidden=!free;
    this.beat-=dt;if(this.beat<=0&&free){this.beat=PHONE.beat;this.sound.playPhoneRingPattern?.({singlePair:true});}
    this.left-=dt;if(this.left>0)return;
    const {id}=this.ringing;this.hang();this.calm=0;
    answerCall(this.manager,id,'missed');this.ui.showSubtitle('電話',CALL_TEXT.missed,3200);
  }
  async pick(){
    const call=this.ringing;if(!call)return;
    this.hang();this.talking=true;this.controller.enabled=false;this.controller.resetInput?.();this.controller.cancelAutoMove?.();
    const say=lines=>new Promise(done=>this.ui.showDialogue(lines,done));
    try{
      await say(call.said.map(text=>({speaker:CALL_TEXT.who,text})));
      this.controller.enabled=false;
      const asked=await new Promise(done=>{
        const pick=value=>()=>{this.ui.closeStoryChoice?.(false);done(value);};
        this.ui.openStoryChoice({title:CALL_TEXT.title,body:call.said.at(-1),conversation:true,required:true,primaryText:CALL_TEXT.ask,secondaryText:CALL_TEXT.tell,onPrimary:pick(true),onSecondary:pick(false)});
      });
      const how=asked?'asked':'told',lines=answerCall(this.manager,call.id,how)||[];
      await say([...lines,...(call.real?[]:[{speaker:'電話',text:CALL_TEXT.cut}])]);
      const effect=callEffect(call.id,how);
      if(effect==='quiet')for(const one of [this.stalker(),this.scares()])if(one)one.cooldown=Math.max(Number(one.cooldown)||0,PHONE.quiet);
      if(effect==='found'){this.found=PHONE.found;this.search=PHONE.search;}
    }catch(error){console.warn('[phone] call dropped',error);}
    finally{
      this.talking=false;this.calm=0;
      this.controller.enabled=!this.manager.runSave.runEnded&&!this.ui.dialogueSequence;
      this.director.renderObjective?.();
    }
  }
}
