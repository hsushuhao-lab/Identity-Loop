// What each shift is really about.
//
// The four doctors walk the same hospital on the same night, but each of them is asked one question of their
// own: Zhang about the person behind the form, Li about the order that is in order, Zhou about the warning
// that was written and never spoken, Chen about the thing that is done and not over. The choices their
// routes already hold are counted under that question, in words that name nobody. When the right name has
// been signed the shift answers for itself, and the ledger keeps what that doctor believed at 02:17:
// one minute, told four times.
//
// The wording is docs/narrative-v3/shared.md 7.8.
import {storyFlag} from './StoryState.js';

const of=(ask,first,second,sides,verdict,minute)=>Object.freeze({ask,poles:Object.freeze([first,second]),sides:Object.freeze(sides),verdict:Object.freeze(verdict),minute});
// sides: which answer of a choice stands for the first pole and which for the second. Choices that are about
// something else are left out.
export const DILEMMAS=Object.freeze({
  ZHANG:of('單子是齊的，人卻不對。先顧哪一個？','先看人','先看單子',{
    ZHANG_M2_RECEIPT_SIGNED:{B:0,A:1},ZHANG_M4_ORDER:{A:0,B:1},ZHANG_M3_REGISTRATION:{A:0,B:0},ZHANG_PRESENCE_FIRST:{A:0,B:1},ZHANG_OBS_TRANSFER:{RETRACTED:0,LEFT:1},ZHANG_B2_READ_ALOUD:{STRUCK:0,KEPT:1}},
    ['今晚我先看人，看了{次數}次。那一晚也是這樣，所以我替他躺了下去。','今晚我先看單子，看了{次數}次。那一晚要是有人先看人，我不用躺下去。'],
    '四樓，409-A。我替一個說不出名字的老人躺在這裡。我賭會有人先看人，再看單子。'),
  LI:of('每一張單都合規定。哪一張該停下來？','停下來','照規定',{
    LI_M1_WRITEOFF_PRESIGNED:{B:0,A:1},LI_M2_FOLLOW_ORDER:{B:0,A:1},LI_ER2005_FILE_UNKNOWN:{B:0,A:1},LI_ER2005_TAGOUT_SIGNED:{A:0,B:1},LI_ER0033_ORDER_ISSUED:{B:0,A:1},LI_M4_EXECUTED_COUNTERSIGNED:{B:0,A:1}},
    ['今晚我停下來{次數}次。那一晚，我一次也沒有停。','今晚我照規定{次數}次。那一晚也是，每一張都對，人就不見了。'],
    '一樓，配電盤前。手冊寫先 1，再 3，再 4。我照著拉。每一步都有規定，沒有一步像是我決定的。'),
  ZHOU:of('早就知道的事，要怎麼讓人聽見？','說出來','留在紙上',{
    ZHOU_LAST_FRAME:{NONE:0,DOOR:0,BOARD:1,LOG:1},ZHOU_M1_COSIGN:{LEFT:0,STAMPED:1},ZHOU_M2_DOOR:{STAY:0,DOWN:0},ZHOU_ORDER_DRAFT:{TORN:0,KEPT:1},ZHOU_READBACK:{CONFESSED:0,PASSED:1}},
    ['今晚我說出來{次數}次。那一晚我寫了一張便條，就走開了。','今晚我又把話留在紙上{次數}次。紙都還在，聽見的人沒有。'],
    '一樓，櫃台前。鑰匙剛交到我手上，話還在那張便條上。我比誰都早知道，比誰都晚開口。'),
  CHEN:of('每一件都做完了。哪一件該回頭看？','回頭','做下一件',{
    CHEN_1F_KEY_STATUS:{AMENDED:0,KEPT:1},CHEN_M3_REGISTRATION:{TAG_COPIED:0,CREATED:1},CHEN_2F_RECEIPT:{TRUE:0,CLEAN:1},CHEN_3F_CHAIN_CONCLUSION:{WRONG_PERSON:0,CLEAN:1},M5_BRIDGE_LOOK:{LOOKED:0,AHEAD:1}},
    ['今晚我回頭{次數}次。那一晚我說十分鐘，一次也沒有回頭。','今晚我又做完了{次數}件事。門裡的人還在等那十分鐘。'],
    '一樓，後走廊口。單號、手圈、目的地，三樣我都對過。我說十分鐘，那十分鐘到現在還沒有過完。')
});
const NUMBERS=['零','一','兩','三','四','五','六'];

/** How the choices made tonight fall under the question: [first pole, second pole]. */
export function tally(manager){
  const own=DILEMMAS[manager?.currentIdentity],count=[0,0];
  if(own)for(const [flag,sides] of Object.entries(own.sides)){const side=sides[storyFlag(manager,flag)];if(side===0||side===1)count[side]++;}
  return count;
}
/** One line for the notebook and for the moment after a choice: 先看人 2　先看單子 1 */
export function tallyLine(manager){
  const own=DILEMMAS[manager?.currentIdentity],[a,b]=tally(manager);
  return own&&a+b?`${own.poles[0]} ${a}　${own.poles[1]} ${b}`:'';
}
export const askOf=manager=>DILEMMAS[manager?.currentIdentity]?.ask||'';
export const countsHere=(manager,flag)=>!!DILEMMAS[manager?.currentIdentity]?.sides[flag];
/** What the shift comes to, once the name has been signed. */
export function verdictOf(manager){
  const own=DILEMMAS[manager?.currentIdentity],count=tally(manager);
  if(!own||!(count[0]+count[1]))return '';
  const side=count[0]>count[1]?0:1;
  return own.verdict[side].replace('{次數}',NUMBERS[count[side]]||String(count[side]));
}
/** 02:17 as each doctor whose shift is closed believed it. */
export const minutesOf=manager=>Object.fromEntries((manager?.metaSave?.completedGoodEnds||[]).filter(id=>DILEMMAS[id]).map(id=>[id,DILEMMAS[id].minute]));
