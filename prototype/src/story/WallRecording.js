// The night technician, his recorder and the wall. Spoken in the ordinary dialogue
// box: no instrument panel, nothing to configure. Ends with a tape in the pocket.

const TECH='夜間技師',taps=(n,gap=.31)=>Array.from({length:n},(_,i)=>[i*gap,.8]);
export const WALL_LINES=Object.freeze({
  lend:['「你也聽到了？晚上這面牆會自己響。上面叫我寫『管線熱脹冷縮』。」','「我錄過一次。隔天帶子就被洗掉了。」','「這台借你。走廊裡有三塊綠燈的面板，貼上去就聽得到。先錄再說，不要急著講給誰聽。」'],
  waiting:['「還沒錄完？找亮著綠燈的面板，按下去，等它自己響完。」'],
  done:['「……四下，停，九下。我修了二十年的管線，管線不會數數。」','「帶子你收好。誰再跟你說那間沒有人，就放給他聽。」'],
  deaf:'牆裡有聲音，太小了，聽不清楚。前面那位技師桌上有一台錄音機。',
  paper:'我把麥克風貼在牆上。叩、叩、叩、叩。四下，每一下都一樣重。',
  relay:'這裡比較近。我跟著數，一直數到九，它才停。',
  air:'風口裡有人的呼吸聲，很慢。他在等。等外面有人照樣敲回去。',
  again:'帶子上已經有這一段了。我又聽了一次，沒有少一下。',
  full:'三個地方，同一個節奏：四下，停，九下。不是管線，是有人在報自己的號碼。'
});
/** Plays the sound of a place. A wall that knocks is louder than any words about it. */
export function wallSound(id,sound){
  if(id==='paper')sound.playGlassTaps?.(0,taps(4));
  else if(id==='relay')sound.playGlassTaps?.(0,taps(9,.28));
  else sound.playBed33KnockPattern?.(.1);
}
export class WallRecording{
  constructor({quest,ui,sound,onTape=()=>{}}){Object.assign(this,{quest,ui,sound,onTape});this.active=false;}
  close(){}
  say(speaker,lines){this.ui.showDialogue([].concat(lines).map(text=>({speaker,text})));return true;}
  open(target){
    if(this.ui.dialogueSequence)return false;
    const {quest}=this;
    if(target==='technician'){
      if(quest.borrow()){this.sound.playKeyPickup?.();return this.say(TECH,WALL_LINES.lend);}
      return this.say(TECH,quest.done?WALL_LINES.done:WALL_LINES.waiting);
    }
    if(!quest.state.recorder)return this.say('內心',WALL_LINES.deaf);
    wallSound(target,this.sound);
    const fresh=quest.record(target);
    if(fresh&&quest.done)this.onTape();
    return this.say('內心',fresh?[WALL_LINES[target],...(quest.done?[WALL_LINES.full]:[])]:WALL_LINES.again);
  }
}
