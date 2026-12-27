// What people remember of tonight, said once each and before anything else they have to say.
//
// Whom the player believed, which order was signed or left, whether the guard's calls were picked up, what
// the hospital has begun to call the player. It never names a doctor and never says what to do.
// Kept in runSave.remembered: [id, …]. The wording is docs/narrative-v3/shared.md 6.11.
import {orderAnswers,standing} from './BedOrders.js';
import {callAnswers,heardFalseCall} from './GuardCalls.js';
import {fatherNamed} from './Xiaoman.js';
import {YELLOW} from './YellowTags.js';

const m=(id,when,text)=>Object.freeze({id,when,text});
const o=(id,...values)=>s=>values.includes(s.orders[id]);
const no=id=>s=>['refused','late'].includes(s.orders[id]);
const level=n=>s=>s.level>=n;
const calls=how=>s=>['c1','c2','c4'].filter(id=>how.includes(s.calls[id])).length>0;

/** By role (ui/AskWitness.js speakerRole). The first line that holds and has not been said is said. */
export const MEMORIES=Object.freeze({
  lin:[
    m('lin-bed',level(3),'「你怎麼下床了？……對不起。系統上這樣寫，我就這樣喊了。」'),
    m('lin-strap-signed',o('o2','signed'),'「約束是你簽的。單子一到，我就去綁緊了一格。」'),
    m('lin-strap-refused',no('o2'),'「那張約束你沒有簽。系統一直催我，我說醫師不肯。」'),
    m('lin-breath',o('o1','signed'),'「那十六次呼吸，我照你簽的抄進去了。我沒有進去看。」'),
    m('lin-truth',s=>s.truth('lin'),'「你上次拿得出東西，我才敢改口。這次你問，我就講。」')],
  security:[
    m('wang-light',s=>!!s.run.evidence?.['tag:1f'],YELLOW.guard),
    m('wang-false',s=>heardFalseCall(s.run),'「有一通不是我打的。我打電話，第一句一定先講我是誰。」'),
    m('wang-picked',calls(['asked','told']),'「電話你有接。我在簿子上畫了一個圈：還在走。」'),
    m('wang-missed',calls(['missed']),'「我打過去沒有人接。我在樓梯口站了十分鐘，不敢上去。」'),
    m('wang-visitor',level(2),'「系統說你是來賓。我認得你，可是我這裡要登記。」')],
  watch:[
    m('zhao-card',level(2),'「你的卡過門，畫面底下打的是『來賓』。人還是同一個人。」'),
    m('zhao-call',s=>heardFalseCall(s.run),'「剛剛那通我在總機上看到了。是院內打的，四樓。」')],
  er:[
    m('er-unknown',level(3),'「等一下，你是值班的還是留觀的？……你手上有手圈。」'),
    m('er-sedate',o('o3','signed'),'「你簽的那支鎮靜劑，藥局送到四樓了。沒有人說是給誰的。」'),
    m('er-truth',s=>s.truth('er'),'「上次你把單子攤給我看，我才去改。你再問一次，我不會躲。」')],
  triage:[m('triage-same',level(2),'「又一個沒有名字的。……不好意思，我是說電腦上。」')],
  ward5:[
    m('ward5-order',no('o1'),'「聽說一院有位醫師，床是空的就不肯簽。我們這邊也該這樣。」'),
    m('ward5-signed',o('o2','signed'),'「四樓那張續用是你簽的？你有進去看過人嗎？」')],
  history:[
    m('xie-truth',s=>s.truth('history'),'「你拿底聯跟我對過以後，我把抽屜的鎖拿掉了。」'),
    m('xie-visitor',level(2),'「參觀請到櫃台……啊，是你。名冊上你那一行，剛剛變成空白了。」')],
  clerk:[m('clerk-visitor',level(2),'「訪客證在旁邊。……咦，你不是醫師嗎？螢幕上不是這樣寫。」')],
  cleaner:[
    m('cleaner-father',s=>fatherNamed(s.run),'「廣播我聽到了。玻璃今天很乾淨，她一個手印都沒有留。」'),
    m('cleaner-band',level(2),'「你手上那條，我也剪不斷。用肥皂水，明天會自己鬆。」')],
  volunteer:[
    m('volunteer-father',s=>fatherNamed(s.run),'「原來她爸爸叫劉志遠。我在這裡坐了一晚，沒有想到要問。」'),
    m('volunteer-lost',level(2),'「先生，病房在四樓，我帶你回去好不好？」')],
  bed:[
    m('bed-quiet',o('o3','signed'),'「牆那邊不敲了。你給他吃了什麼？」'),
    m('bed-refused',no('o3'),'「他剛剛敲得比較有力。是不是有人沒有簽什麼？」')],
  'bed-504b':[m('504b-band',level(2),'「你的手圈跟阿伯那條是同一卷。千萬不要坐上輪椅。」')],
  patient:[m('xu-band',level(2),'「少年仔，你也戴了喔？要跟他們講名字，講大聲一點。」')],
  monitor:[
    m('liu-father',s=>fatherNamed(s.run),'「我聽到了，整棟樓都聽到了。她有沒有站起來？」'),
    m('liu-same',level(2),'「他們也開始那樣叫你了？我那天就是從這兩個字開始的。」')],
  mother:[m('mother-refused',s=>['o1','o2','o3'].some(id=>no(id)(s)),'「你是那個不肯簽的醫師？我兒子那張，要是遇到你就好了。」')],
  admin:[m('admin-visitor',level(2),'「補發名牌要本人。系統上你現在不是員工，我不能受理。」')]
});

const heard=run=>Array.isArray(run?.remembered)?run.remembered:[];
const seen=run=>({run,orders:orderAnswers(run),calls:callAnswers(run),level:standing(run),truth:actor=>!!run?.evidence?.['truth:'+actor]});
/** The line this person has for the player now, or null. */
export function memoryOf(run,role){
  if(!run||run.runEnded||!Object.hasOwn(MEMORIES,role||''))return null;
  const state=seen(run),said=heard(run);
  return MEMORIES[role].find(line=>!said.includes(line.id)&&line.when(state))||null;
}
/** Says it: the text, once. */
export function recall(manager,role){
  const line=memoryOf(manager?.runSave,role);if(!line)return '';
  manager.runSave.remembered=[...heard(manager.runSave),line.id];manager.save?.();
  return line.text;
}
