// A courtesy call on the same extension as the duty phone. It never sets a
// mission flag, consumes E, pauses the world or calls a beat completion.
const reminders={
  bed:'404 的燈亮了？單子說他走了。你去看床上有沒有人。',
  annie:'先看看安妮的左手。窗上那個印子跟誰的手比較像？',
  shadow:'剛才有人點名嗎？先想想手電筒會讓誰看見你，再聽清楚。',
  trail:'有人走過，鞋尖卻朝反方向。別只看腳印，聽聽聲音從哪邊來。',
  child:'小孩在找人。手電筒照著她的時候，你聽得見她說話嗎？'
};
export function guardTopic(run,item,action){
  const e=run.evidence, id=item?.id;
  if(run.runEnded||run.b2Entered||e['archive:verdict'])return;
  let kind=action?.stop==='mark'?action.kind:action?.stop;
  if(id==='404A_PATIENT'&&!e['4b:bed404'])kind='bed';
  if(!reminders[kind])return;
  return {key:kind,text:reminders[kind]};
}

export class GuardCall{
  constructor(sound,display){
    this.sound=sound;
    this.display=display;
    this.offered=new Set();
    this.after=0;
  }
  cancel(){
    if(this.current){
      this.sound.stopPhoneRing('guard');
      this.current=null;
      this.display(null);
    }
    this.approach=null;
  }
  update(now,zone,topic,available){
    const c=this.current;
    if(!available||!zone||this.sound.phoneRingActive&&this.sound.phoneRingOwner!=='guard'){
      this.cancel();return;
    }
    if(c){
      if(zone!==c.zone||now>=c.until||(!c.answered&&topic?.key!==c.key&&now-c.lastNear>1800))this.cancel();
      else if(topic?.key===c.key)c.lastNear=now;
      return;
    }
    if(!topic||now<this.after||this.offered.has(topic.key)){this.approach=null;return;}
    if(this.approach?.zone!==zone||this.approach.key!==topic.key){
      this.approach={zone,key:topic.key,since:now};return;
    }
    if(now-this.approach.since<650)return;
    this.current={...topic,zone,lastNear:now,until:now+9000};
    this.offered.add(topic.key);
    this.after=now+45000;
    this.sound.startPhoneRing('guard');
    this.display(this.current);
  }
  respond(answer,now){
    const c=this.current;
    if(!c)return;
    if(!answer||c.answered||now>=c.until||this.sound.phoneRingOwner!=='guard'){this.cancel();return;}
    this.sound.stopPhoneRing('guard');
    this.sound.playClick();
    c.answered=true;c.until=now+10000;
    this.display(c);
  }
}
