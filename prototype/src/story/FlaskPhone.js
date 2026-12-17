import {flaskProgress} from './FlaskProgress.js';
import {withFlaskStory} from './LoadFlaskStory.js';

// This line uses the desk phone's own lamp and a single audible ring pattern.
// The main story owns PHONE_RING_ACTIVE, the looping ringer and its callbacks.
export class FlaskPhone{
  constructor({memory,world,controller,ui,sound,canExplore,reserved}){
    Object.assign(this,{memory,world,controller,ui,sound,canExplore,reserved});
    this.checkAt=0;this.announced='';this.nextRing=0;
  }
  update(now){
    if(now<this.checkAt)return;
    this.checkAt=now+240;
    this.updateDesk(now);
    this.updateExtension?.(now,!this.label);
  }
  updateDesk(now){
    const level=this.world.activeZoneInstance?.levelInstance;
    const phone=level?.phoneMesh?.userData;
    if(!phone){this.level=null;this.label=null;return;}
    if(level!==this.level){this.level=level;this.announced='';this.nextRing=0;}
    const reserved=this.reserved(phone);
    if(reserved&&this.respond&&this.ui.storyChoiceHandlers?.primary===this.respond){
      this.ui.closeStoryChoice();this.respond=null;
    }
    const call=reserved?null:flaskProgress(this.memory);
    const {x,z}=this.controller.position;
    const inside=x>1.16&&x<10.85&&z>2.65&&z<8.35;
    const ringing=inside&&call?.pending&&this.canExplore();
    const label=ringing?'接聽 316 黃燈・七號寄物回電':null;
    if(this.label!==label){
      this.label=label;
      if(this.controller.currentInteractable===phone)this.controller.onHoverChange?.(phone);
    }
    if(ringing)this.sound.stopPhoneRing?.('guard');
    if(ringing&&now>=this.nextRing){
      this.lastRing=now;this.nextRing=now+9600;
      this.sound.playPhoneRingPattern({singlePair:true});
      if(this.announced!==call.stage&&!this.ui.subtitleEl.classList.contains('visible')){
        this.ui.showSubtitle('316 辦公室電話','桌上的電話響了兩短聲，黃燈亮起。拿起話筒，接聽七號寄物回電。',5200);
        this.announced=call.stage;
      }
    }
    const age=now-this.lastRing;
    const pulse=age<260||(age>=480&&age<760);
    level.flaskLineLamp.material.emissiveIntensity=ringing?(pulse?3.2:.85):0;
    if(!ringing)this.nextRing=0;
  }
  pick(data){
    if(data.id!=='316_PHONE'||this.world.activeZoneId!=='first_campus_3f'||this.reserved(data)||!this.canExplore())return false;
    if(!flaskProgress(this.memory))return false;
    const zone=this.world.activeZoneInstance;
    const aimed=this.controller.currentInteractable===data;
    void withFlaskStory(({flaskCall})=>this.answerCall(flaskCall(this.memory,flaskProgress(this.memory))),
      ()=>this.world.activeZoneInstance===zone&&this.canExplore()&&!this.reserved(data)&&(!aimed||this.controller.currentInteractable===data),
      text=>this.ui.showSubtitle('316・七號寄物',text,2400));
    return true;
  }
  answerCall(call){
    if(!call)return;
    if(!call.pending){
      this.ui.showSubtitle('316・七號寄物',call.hint,6400);
      return;
    }
    this.controller.cancelAutoMove();this.controller.enabled=false;
    this.sound.playClick();
    const answer=side=>{
      this.respond=null;
      const {response,destination}=call.answer(side);
      this.ui.showDialogue([{speaker:'電話那頭',text:response},{speaker:'值班札記',text:destination}],()=>this.ui.onTerminalClose());
    };
    this.respond=()=>answer(0);
    this.ui.openStoryChoice({title:'316・七號寄物回電',
      body:call.stage==='FINAL'?'「這裡是 316 嗎？我媽住 401。那只熱水瓶……她有沒有留什麼話？」':'「請問七號那只青色熱水瓶，還在院裡嗎？」',
      primaryText:call.answers[0],secondaryText:call.answers[1],onPrimary:this.respond,onSecondary:()=>answer(1)});
  }
}
