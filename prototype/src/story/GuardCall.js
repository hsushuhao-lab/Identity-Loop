// A courtesy call on the same extension as the duty phone. It never sets a
// mission flag, consumes E, pauses the world or calls a beat completion.
const reminders={
  ring:'護理站亮的是哪一盞？先看燈色，再想想交班時說過哪條舊線。',
  mother:'杯沿和牆是兩個地方。分清楚哪幾聲是病人自己敲的。',
  order:'主任又拿著單子？我值勤時會把兩聯對著燈，看哪一欄是後來填的。',
  board:'床位板的字還在變。動手擦之前，想想早班的人要看什麼。',
  lift:'貨梯斷電了。還看得到人，就看看玻璃裡穿的是什麼顏色。',
  news:'家屬電話下面壓著一張剪報。聽筒的聲音跟報上的時間，對得起來嗎？',
  cooler:'配藥室的冰箱沒聲音了。先看看門外那張停電處理單。',
  bed:'404 的燈亮了？別跟電話裡的人說話。去看病人的手。',
  chalk:'那幾格跟你的班表很像吧？看看小滿哪一格一直沒填。別急著替她寫。',
  thread:'這件東西繫著紅線。留意它怎麼用，再問認得它的人。能喊出名字的人也可能認錯你。',
  gallery:'有人把字寫在畫框背面。留意題記裡那一句跟今晚守則有關的話。',
  annie:'先看看安妮的左手。窗上那個印子跟誰的手比較像？',
  shadow:'剛才有人點名嗎？先想想手電筒會讓誰看見你，再聽清楚。',
  trail:'有人走過，鞋尖卻朝反方向。別只看腳印，聽聽聲音從哪邊來。',
  child:'小孩在找人。手電筒照著她的時候，你聽得見她說話嗎？'
};
export function guardTopic(run,item,action){
  const e=run.evidence, id=item?.id;
  if(run.runEnded||run.b2Entered||e['archive:verdict'])return;
  let kind=action?.stop==='mark'?action.kind:action?.stop;
  if(item?.type==='keepsake'&&!e['rule:voice:'+item.keeper]&&!e['rule:keepsake:'+item.keeper])kind='thread';
  if(item?.type==='chalk_page'&&!e['rule:chalk:'+item.key])kind='chalk';
  if(item?.type==='ward4b_file'&&!e[id])kind=id.slice(3);
  if(id==='404A_PATIENT'&&!e['4b:bed404'])kind='bed';
  if(!reminders[kind])return;
  return {key:kind==='gallery'?id:kind, text:kind==='thread'&&run.xiaomanMistakes?
    '她上回說不對？別再靠猜的。先看紅線底下的字，再回去問同一個人。':reminders[kind]};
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
