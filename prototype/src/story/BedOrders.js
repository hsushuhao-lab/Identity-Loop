// The order for the empty bed.
//
// Four times tonight a computer waits for a signature: an order for 409-A, which the same screen says is
// empty. Whoever signs keeps being the doctor on duty, and somebody behind a door pays for it. Whoever
// refuses, or lets it wait too long, is entered step by step as the patient: in the header, at the card
// readers, over the loudspeaker, in what people call them, on a band round the wrist. Nothing is locked and
// nothing hurts. Only a name signed at 04:09 ends it.
//
// The fourth order describes the person in front of the screen, whatever they signed before.
// Kept in runSave.orders: {o1:'signed'|'refused'|'late', …}. The computers are the ones that stand on the
// floors anyway (story/SideReplies.js offers them). The wording is docs/narrative-v3/shared.md 6.9.
import {IDENTITY_ROUTES} from './IdentityRoutes.js';

const order=(id,at,time,body,signed,refused)=>Object.freeze({id,at,time,body,signed:Object.freeze(signed),refused:Object.freeze(refused)});
export const ORDER_TEXT=Object.freeze({
  title:'醫囑系統　／　待簽章',lead:'電腦上有一張單，等值班醫師簽章',label:'看電腦上等簽章的單子',beep:'電腦響了一聲。畫面上有一張單在等簽章。',
  sign:'簽章',refuse:'不簽，床上沒有人',refuseLast:'把筆放下',late:'上一張單等太久了。系統自己填：醫師未到。',cleared:'409-A 的單子全部撤銷。值班欄：{姓名}。',patient:'病人，請回到床上。簽名欄限值班醫師使用。'
});
export const ORDERS=Object.freeze([
  order('o1',.17,'21:40','床號　409-A　　　狀態　空床\n醫囑　每小時探視，記錄呼吸\n醫師簽章　＿＿＿＿',
    [['終端','謝謝您的配合。印表機吐出一張紀錄：呼吸，每分鐘十六次。'],['內心','那張床是空的。這十六次是誰的？']],
    [['終端','已註記：醫師未到。'],['內心','右上角寫著「值班醫師」。後面多了三個字：待核對。']]),
  order('o2',.40,'23:10','床號　409-A　　　狀態　空床\n醫囑　保護性約束，續用八小時\n問過本人　＿＿＿＿',
    [['終端','已續用。'],['內心','樓上傳來敲牆的聲音。四下，停一下。後面的九下，沒有敲完。']],
    [['終端','查無此醫師。請至櫃台補辦手圈。'],['內心','我摸了一下手腕。不知道什麼時候，上面多了一條塑膠帶。']]),
  order('o3',.62,'01:50','床號　409-A　　　狀態　空床\n病人主訴　「我是醫師。」\n醫囑　鎮靜劑一劑，安靜後再評估',
    [['終端','已給藥。病人不再主訴。'],['內心','整棟樓安靜下來。安靜得像有人把話筒蓋住了。']],
    [['終端','病人拒絕治療。主訴：「我不簽。」'],['內心','那是我剛剛講的話。它記在病人那一欄。']]),
  order('o4',.80,'03:20','床號　409-A　　　姓名　不詳男\n特徵　白袍，名牌空白，右手拿筆，站在電腦前\n醫囑　約束，待日間確認身分',
    [['終端','簽章：值班醫師。執行對象：值班醫師。'],['內心','我把自己簽進去了。']],
    [['終端','病人離床。已通知四樓。'],['內心','螢幕黑掉一秒。裡面的人穿白袍，沒有名字，手上沒有筆了。']])
]);
export const orderById=id=>ORDERS.find(item=>item.id===id)||null;

/** What the hospital calls the player: how many orders were not signed, and whether the last one was. */
export const STANDING=Object.freeze(['夜班醫師　值勤中','夜班醫師　待核對','來賓　身分不詳','409-A　離床中','不詳男　待日間確認']);
/** Said once, over the loudspeaker or by a card reader, on the first floor entered after it changed. */
export const CALLED=Object.freeze([null,
  Object.freeze({who:'廣播',text:'「值班醫師，請到櫃台核對身分。」'}),
  Object.freeze({who:'讀卡機',text:'嗶。來賓，請登記。'}),
  Object.freeze({who:'廣播',text:'「四樓一位病人離床。穿白袍，右手拿筆。看到的同仁請協助帶回。」'}),
  Object.freeze({who:'廣播',text:'「409-A 不詳男，請回到床上。」'})]);
export const BAND=Object.freeze({name:'手圈',from:'不知道是誰幫我戴上的。',text:Object.freeze({1:'塑膠帶，剪不斷。姓名那一格還是空的。',2:'塑膠帶，剪不斷。姓名那一格寫著：來賓。',3:'姓名那一格改過了：不詳男。床號：409-A。',4:'不詳男　409-A。背面有一行小字：「自稱醫師，勿理會。」'})});

const kept=run=>run?.orders&&typeof run.orders==='object'&&!Array.isArray(run.orders)?run.orders:{};
const progress=manager=>{const route=IDENTITY_ROUTES[manager?.currentIdentity],at=route?.indexOf(manager.currentRouteStep)??-1;return at<0?-1:at/route.length;};
const open=manager=>!!manager?.runSave&&!manager.runSave.runEnded&&!['M6','B2','M9'].includes(manager.currentRouteStep);

/** The order that waits now, or null. A newer one means the older was left too long. */
export function dueOrder(manager){
  if(!open(manager))return null;
  const far=progress(manager),waiting=ORDERS.filter(item=>far>=item.at),last=waiting.at(-1);
  return last&&!kept(manager.runSave)[last.id]?last:null;
}
/** Writes down the ones that nobody came for. Returns true when there were any. */
export function closeLate(manager){
  if(!open(manager))return false;
  const run=manager.runSave,far=progress(manager),missed=ORDERS.filter((item,i)=>ORDERS[i+1]&&far>=ORDERS[i+1].at&&!kept(run)[item.id]);
  if(!missed.length)return false;
  run.orders={...kept(run),...Object.fromEntries(missed.map(item=>[item.id,'late']))};manager.save?.();return true;
}
export function answerOrder(manager,id,signed){
  const item=orderById(id),run=manager?.runSave;
  if(!item||!run||run.runEnded||kept(run)[id])return null;
  run.orders={...kept(run),[id]:signed?'signed':'refused'};
  manager.recordEvidence?.({id:'order:'+id,category:'route',milestone:manager.currentRouteStep,
    visibleText:`${item.time}　409-A 的單子，我${signed?'簽了':'沒有簽'}。那張床是空的。`});
  manager.save?.();
  return item[signed?'signed':'refused'].map(([speaker,text])=>({speaker,text}));
}
export const orderAnswers=run=>kept(run);
/** 0 to 4. Refusing is what the ward calls being ill; the last order takes everybody one step further. */
export function standing(run){
  const o=kept(run),unsigned=Object.values(o).filter(v=>v!=='signed').length;
  return Math.min(4,unsigned+(o.o4==='signed'?2:0));
}
export const standingText=run=>STANDING[standing(run)];
/** The corner of the screen: nothing to say as long as nobody has begun to doubt the player. */
export const headerText=run=>standing(run)?standingText(run):'';
/** What is said on the next floor, once for every step down. */
export function calledNow(manager){
  const run=manager?.runSave,level=standing(run);
  if(!run||run.runEnded||!level||(run.ordersCalled||0)>=level)return null;
  run.ordersCalled=level;manager.save?.();return CALLED[level];
}
/** The band round the wrist: from the second order on, for whoever did not sign it. */
export const bandText=run=>{const o2=kept(run).o2,level=standing(run);return !run?.runEnded&&level&&(level>=2||o2&&o2!=='signed')?BAND.text[level]:'';};
