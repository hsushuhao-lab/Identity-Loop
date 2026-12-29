// DutyRules.js - the sheet on the wall of 316, and why it hangs there.
//
// Five rules, and each of them is about one thing that really happens in the night and that the house had anyway: the voice that
// does not say its name on the telephone (GuardCalls.js), the order for the empty bed (BedOrders.js), the one who is not on the
// list (OneTooMany.js), whoever asks for a name (the roll call of three routes and of the corridors, Annie), and the middle of the
// bridge (the choice in M5). Nothing is added to walk to. When such a thing has happened the sheet says whether the rule was kept, and one line why
// there is such a rule. All five lines are about the same night and the same man.
//
// A rule that was kept takes one scratch off the badge, now or when there is one. Kept in runSave.duty: {told, owed, spent}.
// The words are shared.md 6.16.
import {CALLS,callAnswers} from './GuardCalls.js';
import {orderAnswers} from './BedOrders.js';
import {extraFound} from './OneTooMany.js';
import {stalkerScratches} from './BadgeScars.js';

const rule=(id,title,text,why,kept,broken='')=>Object.freeze({id,title,text,why,kept,broken});
export const DUTY=Object.freeze([
  rule('call','電話','夜裡電話響，先問他是誰，叫什麼名字。不肯說的，別告訴他你在哪裡。',
    '01:05 也有人打電話來請示。這一頭只回了「執行」，沒有問他叫什麼名字。','那頭敲了四下，掛斷了。','它知道我在哪一層了。'),
  rule('order','空床','床上沒有本人，單子就不要簽。電腦會一直催，讓它催。',
    '22:30，人還沒找到，單子就先簽好了。簽的人沒有去看床。','單子還在催。讓它催。','空床上多了一個簽名，是我的。'),
  rule('count','人數','進房間先看牆上的名單，數人頭。多一個，就當面告訴他：你不在名單上。',
    '那一晚四樓寫三十二床，門裡還有一個。數過的人，都以為別人會去問。','名單上的人數，對回來了。'),
  rule('name','叫名字','有人在走廊點名，關燈，別答。窗上有血手印，去找安妮，別說你叫什麼。',
    '那一晚，他把名字交給別人拿著。後來叫到他，答的是別人。','不是我答的。我的名字還在我身上。','我把名字交出去了。'),
  rule('bridge','天橋','走到天橋中間，後面有聲音。不要回頭。',
    '01:15，坐輪椅的人下橋前回過一次頭。後面沒有人跟上來。','橋那頭的門，還替我開著。','他等的就是我回頭。')
]);
export const DUTY_TEXT=Object.freeze({
  head:'夜間值班守則',lead:'今晚會遇到五件怪事。遇到了，照做。',
  foot:'天亮前說要來接班的，先看鐘。交班簽自己的全名，不簽職稱。',
  kept:'守住了',broken:'沒有守',open:'還沒遇到',
  whole:'五條寫的是同一個晚上、同一個人。那晚只要有人守住一條，他就走得出來。',
  relief:'守則{條}替我擋掉一道。名牌上的刮痕淺了。',
  end:'五條，遇到{遇}條，守住{守}條。',all:'五條都守住了。下一班的人，也許用不到這張紙。'
});
export const NUMERAL=Object.freeze(['','一','二','三','四','五']);
/** 「守則二」, for the head of the page on which it is put to the test. */
export const dutyTag=id=>'守則'+NUMERAL[DUTY.findIndex(one=>one.id===id)+1];

/** Which answer on the bridge was a look back, route by route. */
const LOOKED=Object.freeze({ZHANG_M5_LOOKED_BACK:'A',M5_LOOKED_BACK:'A',ZHOU_BRIDGE_LOOKBACK_SEEN:'true',M5_BRIDGE_LOOK:'LOOKED'});
/** Which answer to a roll call was 「到」. */
const ANSWERED=Object.freeze({LI_2117_ROLLCALL_ANSWERED:'A',ZHANG_OBS_ROLLCALL_ANSWERED:'true',CHEN_2F_ROLLCALL_ANSWERED:'true'});
/** The rule that an answer in the story puts to the test, or ''. */
export const dutyOf=flag=>flag in LOOKED?'bridge':flag in ANSWERED?'name':'';
const FALSE_CALLS=CALLS.filter(one=>!one.real).map(one=>one.id);
/** {call:'kept'|'broken'|'', …}: read off what the night has kept of itself, never a second book. */
export function dutyState(run){
  const calls=callAnswers(run),heard=FALSE_CALLS.map(id=>calls[id]),orders=Object.values(orderAnswers(run)),e=run?.evidence||{},flags=run?.story?.flags||{};
  const given=table=>Object.keys(table).filter(flag=>flags[flag]!==undefined).map(flag=>String(flags[flag])===table[flag]),looks=given(LOOKED);
  // Whoever gave his name away once has given it away.
  const names=[...given(ANSWERED),...['rule:annie','rule:shadow'].filter(id=>e[id]).map(id=>e[id].category!=='witness')],judged=list=>list.length?list.includes(true)?'broken':'kept':'';
  return {
    call:heard.includes('told')?'broken':heard.includes('asked')?'kept':'',
    order:orders.includes('signed')?'broken':orders.length?'kept':'',
    count:extraFound(run)?'kept':'',
    name:judged(names),
    bridge:judged(looks)
  };
}
const book=run=>{const at=run.duty&&typeof run.duty==='object'&&!Array.isArray(run.duty)?run.duty:(run.duty={});at.told??={};at.owed??=[];at.spent??=[];return at;};
export const dutyTally=run=>{const all=Object.values(dutyState(run));return {met:all.filter(Boolean).length,kept:all.filter(one=>one==='kept').length};};
/** The first thing that has happened to a rule since one last looked, once: {n, rule, state, whole}. Saves that it was told. */
export function dutyNews(manager){
  const run=manager?.runSave;if(!run||run.runEnded)return null;
  const now=dutyState(run);
  for(const [i,one] of DUTY.entries()){
    const state=now[one.id],told=run.duty?.told?.[one.id]||'';if(state===told)continue;
    const at=book(run);
    // A chapter that is begun again takes its answers back with it.
    if(!state){delete at.told[one.id];manager.save?.();continue;}
    at.told[one.id]=state;
    if(state==='kept'&&!at.owed.includes(one.id)&&!at.spent.includes(one.id))at.owed.push(one.id);
    if(state==='broken')at.owed=at.owed.filter(id=>id!==one.id);
    const whole=!at.whole&&DUTY.every(({id})=>at.told[id]);if(whole)at.whole=true;
    manager.save?.();return {n:i+1,rule:one,state,whole};
  }
  return null;
}
/** A kept rule for a scratch. Returns the number of the rule that was spent, or 0. */
export function dutyRelief(manager){
  const run=manager?.runSave;if(!run||run.runEnded||!run.duty?.owed?.length||!stalkerScratches(run))return 0;
  const id=run.duty.owed.shift();run.duty.spent.push(id);run.stalker.scratches=stalkerScratches(run)-1;manager.save?.();return DUTY.findIndex(one=>one.id===id)+1;
}
/** What the ledger says after a good shift. '' for a night in which nothing of it was met. */
export function dutyEnding(run){
  const {met,kept}=dutyTally(run);if(!met)return '';
  return kept===DUTY.length?DUTY_TEXT.all:DUTY_TEXT.end.replace('{遇}',NUMERAL[met]).replace('{守}',kept?NUMERAL[kept]:'零');
}
