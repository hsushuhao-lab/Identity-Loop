// What stands on the shelf of the 4F station, and what it is good for: a call log
// that can be copied as evidence, an extension that draws him to another floor, and
// a wheelchair in the way that can be pushed. No menus.
import {copyPaper} from './Confrontation.js';

export const CALL_LOG=Object.freeze({id:'HOSPITAL_CALL_LOG',title:'護理站　／　夜間呼叫紀錄',pages:Object.freeze([
  '機器把每一次按鈴都印下來。今晚這一頁還是空的。\n\n前一頁沒有撕掉，日期是十月十二日。',
  '408C　01:35　隔壁有人敲牆。　簽收：林\n409　01:38、01:44、01:51、01:59、02:08、02:16\n\n409 那一列，簽收的格子一整排都是空的。'
])});
export const LURE_TEXT=Object.freeze({
  body:'話機旁貼著一張手寫的號碼：三樓走廊，409。',ring:'撥三樓走廊的分機，讓它一直響',call:'撥 409',
  away:'三樓的電話響了。一聲，兩聲，沒有人接。樓梯間有腳步聲，往那邊去了。他一時不會回到這裡。',
  live:'三樓的電話響了。他停下來，轉過頭，拖著刀往樓梯走。',
  used:'那支還在響。再撥一次，他就知道是誰打的了。',
  line:Object.freeze(['嘟一聲就通了。沒有人說話。','叩、叩、叩、叩。停了一下，又是九下。','我用指節在話筒上照樣敲回去。那頭安靜了，像是終於有人聽見。'])
});
export class NightEquipment{
  constructor({ui,manager,controller,worldRouter,simulation,stalker=()=>null,sound}){
    Object.assign(this,{ui,manager,controller,worldRouter,simulation,stalker,sound});
  }
  think(text,ms=4600){this.ui.showSubtitle('內心',text,ms);}
  open(id){
    if(id==='HOSPITAL_TERMINAL')return this.log();
    if(id==='HOSPITAL_PHONE')return this.phone();
    if(id==='HOSPITAL_WHEELCHAIR')return this.push();
  }
  log(){
    this.controller.enabled=false;
    this.ui.openArchiveDocument({title:CALL_LOG.title,pages:[...CALL_LOG.pages]});
    if(this.manager)copyPaper(this.manager,CALL_LOG.id);
  }
  /** With him on the floor there is no time for a choice: the call goes out at once. */
  phone(){
    const him=this.stalker();
    if(him?.state==='live')return this.lure(him);
    this.controller.enabled=false;
    const back=()=>this.ui.onTerminalClose?.();
    this.ui.openStoryChoice({title:'護理站的分機',body:LURE_TEXT.body,conversation:true,primaryText:LURE_TEXT.ring,secondaryText:LURE_TEXT.call,
      onPrimary:()=>{back();this.lure(him);},
      onSecondary:()=>{back();this.sound.playBed33KnockPattern?.(.11);this.ui.showDialogue(LURE_TEXT.line.map(text=>({speaker:'內心',text})));}});
  }
  lure(him){
    const result=him?.lure?.(this.manager?.currentRouteStep)||'away';
    this.sound.playPhoneRingPattern?.({singlePair:true});
    this.think(LURE_TEXT[result],result==='used'?3600:5600);
    return result;
  }
  push(){
    const systems=this.worldRouter.activeZoneInstance?.hospitalSystems;
    if(!systems)return;
    const p=this.controller.position,chair=systems.wheelchair.position;
    if(Math.hypot(p.x-chair.x,p.z-chair.z)>3)return this.think('要再走近一點才推得到。',2400);
    if(systems.wheelchairPathOccupied(p,this.controller.playerRadius))return this.think('我站在輪椅要走的路上。先讓到旁邊。',2800);
    this.simulation.moveWheelchair();systems.synchronize();this.sound.playWheelchairRattle?.(.13,1);
    this.ui.showSubtitle('現場','輪椅滑出去，左前輪卡了一下，停在牆邊。',2300);
  }
}
