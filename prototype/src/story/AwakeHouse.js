// AwakeHouse.js - the house is awake.
//
// On that night three people knew who lay behind the door, and nobody came. Tonight every room has somebody in it, and each of
// them has something that no form admits: an operation the board calls finished, a patient who was left in the middle, half a
// name in the laundry, a tray for a bed that does not exist, a bottle of milk nobody came for. Five errands, each two or three
// steps long and none of them needed to hand over. Whoever was helped is there when it matters: at 02:17 he holds a fire door
// (doorPages), and at the end he stands in the corridor (arrivalPages). The cards of the seventh floor (UpperFloors.js) count
// as well.
//
// Kept in runSave.evidence as awake:*, so the notebook has it and a reload keeps it. The wording is docs/narrative-v3/shared.md
// 6.15. Who stands where: art/HospitalCrew.js; the one who is too many: OneTooMany.js.
import {CREW_VOICES} from './CrewVoices.js';

const freeze=o=>{Object.values(o).forEach(v=>v&&typeof v==='object'&&freeze(v));return Object.freeze(o);};
const has=(run,id)=>!!run?.evidence?.['awake:'+id];
const inner=text=>({who:'內心',text});

/** What the notebook keeps of each step. */
export const LEARNED=freeze({
  'gauze-asked':'第二手術室還在開刀，板子上卻寫完成了。紗布少一塊，數不對就不能關。可能黏在誰的鞋底，帶出去了。',
  'gauze-found':'潔淨走道的地上有一塊踩扁的紗布，邊上一條藍線。',
  'gauze-done':'十塊紗布都在，第二手術室可以關刀了。她先生在電梯廳等了三個鐘頭，還沒有人跟他說。',
  'gauze-told':'曾先生知道他太太在哪裡了。他說他就坐在五樓，有事叫他。',
  'wake-asked':'第三手術室的檯子上有人，開到一半，醫護都走了。他們說去請高醫師。高醫師在二院二樓 203 休息。',
  'wake-done':'高醫師醒了，回一院五樓去了。沒有人叫過他，紙上寫的是「已通知」。',
  'strip-asked':'洗衣房洗出半張名條，剪得很直，寫著「阿福」。布是二院五樓的。',
  'strip-done':'半張名條接回 504A 的床尾牌了。兩半對得起來：許阿福。',
  'tray-asked':'中央廚房的第三十三份飯，沒有人知道送到哪裡。阿鳳姨請我順路帶上四樓。',
  'tray-done':'第三十三份飯交給四樓拖地的阿滿。她說放在 409 門口就好。',
  'milk-asked':'福利社替一個小女孩留了一瓶草莓牛奶。她一、三、五晚上在五樓。',
  'milk-done':'草莓牛奶放在洗腎室第五床旁邊了。'
});

/** What somebody says in the middle of an errand, by voice. The first entry that holds is spoken; then: what is kept
    afterwards. Without one he says what he always says (CrewVoices.js, WardVoices.js). */
export const TALK=freeze({
  or2_scrub:[
    {when:['gauze-done'],lines:['「關好了。板子上那一行，還是寫七點十分。」']},
    {when:['gauze-found'],lines:['「藍線的。……十塊。可以關了。」','「板子不用改。你去跟她先生講一聲，他在電梯廳坐了三個鐘頭。」'],then:'gauze-done'},
    {when:[],lines:['「板子寫七點十分就開完了。開完的是表格，人還在檯上。」','「紗布帶進來十塊，桶子裡九塊。數不對，不能關。我走不開。」','「可能黏在誰的鞋底，帶出去了。你幫我看看走道，好不好？」'],then:'gauze-asked'}],
  or2_lead:[{when:['gauze-done'],lines:['「縫好了。你去外面講一聲，我們都走不開。」']}],
  waiting:[
    {when:['gauze-told'],lines:['「她剛剛動了一下手指。我在門縫看到的。」','「我就在這一層。有什麼事，你叫我。」']},
    {when:['gauze-done'],lines:['「第二手術室？她在裡面？他們跟我說，今晚沒有開刀。」','「我問了三個人。你是第一個走進去看的。」','「我就坐在這裡。等一下要是有什麼事，你叫我。」'],then:'gauze-told'}],
  or3:[
    {when:['wake-done'],lines:['「他來了。他沒有先看單子，他先問我叫什麼。」']},
    {when:[],lines:['「……他們說去拿一張同意書，十分鐘。鐘在我頭上，我自己數，四十分了。」','「我不痛。我只是不敢睡。睡著了，誰跟他們說我是誰？」','「你去請高醫師，好不好？他們說他過橋休息了，二樓，203。」'],then:'wake-asked'}],
  sleeper:[
    {when:['wake-done'],lines:['「我在穿鞋。你先走，我跑得比你快。」']},
    {when:['wake-asked'],lines:['「第三刀？……沒有人叫我。他們在紙上寫『已通知』，是不是？」','「幾點了？……我走。下次不要看紙條，直接搖我。」','「你叫什麼名字？……沒關係，等一下想到再告訴我。」'],then:'wake-done'}],
  launder:[
    {when:['strip-done'],lines:['「還他了？那就好。床單我還是照三十三條洗。」']},
    {when:[],lines:['「一院四樓今天送來三十三條床單。三十二床，三十三條。我就洗三十三條。」','「還洗到半張名條，剪得很直。布是五樓的，上面寫『阿福』。」','「床單不會有名字。這是從人身上剪下來的。你拿去還他，好不好？」'],then:'strip-asked'}],
  cook:[
    {when:['tray-done'],lines:['「盤子回來了，空的。米粒排在邊上，四顆，隔一下，九顆。」','「二十幾年了，第一次有人把那一份吃完。」']},
    {when:['tray-asked'],lines:['「趁熱。四樓，放在門口就好，不要敲門。」']},
    {when:[],lines:['「四樓三十二床，餐單叫我做三十三份。我打上去問，他們說照做。」','「第三十三份每天原封不動回來。今天這一份，蓋子打開過。」','「你要上四樓？順路幫我帶上去。拖地的阿滿會跟你說放哪裡。」'],then:'tray-asked'}],
  janitor:[
    {when:['tray-done'],lines:['「盤子我收走了，洗過了。他今天沒有敲，敲的是筷子。」']},
    {when:['tray-asked'],lines:['「第三十三份？給我。放門口就好，我拖完地，門縫自己會開一點。」','「他們都說裡面沒有人。沒有人，那我每天跟誰說晚安？」'],then:'tray-done'}],
  shop:[
    {when:['milk-done'],lines:['「她喝到了嗎？……你看到她了？沒關係，放著就好。」']},
    {when:['milk-asked'],lines:['「五樓，左手邊，椅子比較矮的那一張。她會自己插吸管。」']},
    {when:[],lines:['「夜裡只有我一個。賒帳可以，姓名要寫。寫『醫師』的，我這裡有十一個。」','「有個小妹妹，一三五都來買草莓牛奶。今天差兩塊，我先幫她留著。」','「她說八點下機，爸爸會來接。你要上五樓？幫我帶去給她。」'],then:'milk-asked'}],
  dial_nurse:[{when:['milk-done'],lines:['「牛奶是你放的？吸管我幫她插好了。」','「紫色插座我守著。機器不能停，停了她就回不來。」']}]
});
/** What he says now, and what is to be kept once he has said it; null when he has no errand to speak of. */
export function awakeTalk(voice,run){
  if(!run||run.runEnded)return null;
  const now=TALK[voice]?.find(({when,then})=>when.every(id=>has(run,id))&&!(then&&has(run,then)));
  return now?{lines:now.lines,keep:now.then||null}:null;
}

/** Things that take or give something. read by art/CrewPieces.js. */
export const THINGS=freeze({
  gauze:{zone:'first_campus_5f',label:'看看地上那塊東西',lines:['一塊紗布，踩扁了，上面有半個鞋印。','邊上縫著一條藍線，是手術室用的。我把它撿起來。'],then:'gauze-found'},
  tag504:{zone:'second_campus_5f',label:'看看 504A 的床尾牌',lines:['504A。姓名那一條被剪掉一半，只剩一個「許」字。剪口很直。'],
    needs:'strip-asked',then:'strip-done',with:'把半張名條接上去',gives:['兩個剪口對得起來。許，阿福。','老人家看了很久，用指頭把名條壓平。「對。這是我。」']},
  milk:{zone:'first_campus_5f',needs:'milk-asked',then:'milk-done',with:'把草莓牛奶放在小桌上',gives:['我把草莓牛奶放在那張矮椅子旁邊。瓶子上結了一層水珠。','機器的聲音慢了一點。像有人回頭看了一下。']}
});
export function awakeThing(id,run){
  const thing=THINGS[id];if(!thing)return null;
  const done=has(run,thing.then);
  if(thing.needs){
    if(run&&!done&&has(run,thing.needs))return {lines:thing.gives.map(inner),keep:thing.then};
    return thing.lines&&!done?{lines:thing.lines.map(inner),keep:null}:done&&thing.gives?{lines:[inner(thing.gives[0])],keep:null}:null;
  }
  return {lines:thing.lines.map(inner),keep:done?null:thing.then};
}
export const thingLabel=(id,run)=>{const t=THINGS[id];return t.needs&&has(run,t.needs)&&!has(run,t.then)?t.with:t.label;};

export function keepAwake(manager,id){
  if(!id||!LEARNED[id]||!manager?.runSave||manager.runSave.runEnded||has(manager.runSave,id))return false;
  manager.recordEvidence({id:'awake:'+id,category:'witness',milestone:manager.currentRouteStep,visibleText:LEARNED[id]});return true;
}

/** Whoever was helped: what he does at 02:17, and who he is at the end. */
export const ALLIES=freeze([
  {id:'tray',when:'awake:tray-done',door:'四樓。一支拖把卡在門縫，門停在半空。',name:'阿滿'},
  {id:'gauze',when:'awake:gauze-told',door:'五樓。一張推床橫在門檻上，曾先生坐在上面，不肯下來。',name:'曾先生'},
  {id:'milk',when:'awake:milk-done',door:'五樓另一頭。洗腎室的護理師背靠著門，一隻手按住紫色插座。',name:'洗腎室的護理師'},
  {id:'home',when:'upper:home',door:'七樓。四張椅子排在門中間，四位老人家坐著，像在等點名。',name:'七樓的四位老人家'},
  {id:'wake',when:'awake:wake-done',door:'八樓，往天橋的門。高醫師脫下一隻鞋子，把它抵住了。',name:'高醫師'},
  {id:'strip',when:'awake:strip-done',door:'二院五樓。一台輪椅停在門檻上，扶手上綁著半張名條。',name:'許阿福'}
]);
export const allies=run=>ALLIES.filter(one=>!!run?.evidence?.[one.when]);
const COUNT=['','一','兩','三','四','五','六'];
export const HOUSE=freeze({
  doors:['警衛台的監視器一格一格亮起來。每一層的防火門都在往下放。','{數}道門沒有關到底。有人擋著。我還來得及先看紫色那一顆。'],
  arrive:['走廊上站著人。{人}。','那一晚，每個人都說再等十分鐘。今晚來了的人，沒有一個在看錶。'],
  first:'今晚每一層都有人醒著。問過一個，我就在紙上記一個。',ally:'他記得我了。等一下要是真的有事，有人可以叫。',
  roll:{name:'今晚醒著的人',from:'我自己記的。問過一個，寫一個。',none:'還沒有人。',open:'還沒做完：',met:'今晚問過{數}個人。'}
});
/** 02:17, before the hand goes to the panel. Nothing when nobody was helped. */
export function doorPages(run){
  const here=allies(run);if(!here.length)return [];
  const pages=[inner(HOUSE.doors[0])];for(let i=0;i<here.length;i+=2)pages.push({who:'監視器',text:here.slice(i,i+2).map(one=>one.door).join('\n')});
  return [...pages,inner(HOUSE.doors[1].replace('{數}',COUNT[here.length]))];
}
/** Who has come, at the very end of a good shift. */
export function arrivalPages(run){
  const here=allies(run);if(!here.length)return [];
  return [HOUSE.arrive[0].replace('{人}',here.map(one=>one.name).join('、')),HOUSE.arrive[1]].map(inner);
}

/** Whom one has spoken to tonight. */
export function meet(manager,voice){
  const run=manager?.runSave;if(!run||run.runEnded||!CREW_VOICES[voice]&&!TALK[voice])return;
  const met=run.awakeMet??=[];if(!met.includes(voice)){met.push(voice);manager.save?.();}
}
/** What one thinks once: after the first of them, and after the first who was helped. */
export function remark(manager){
  const run=manager?.runSave;if(!run||run.runEnded)return '';const said=run.awakeSaid??=[];
  const now=!said.includes('ally')&&ALLIES.some(one=>one.id!=='home'&&run.evidence?.[one.when])?'ally':!said.length&&run.awakeMet?.length?'first':'';
  if(!now)return '';said.push(now);manager.save?.();return HOUSE[now];
}
export const OPEN=freeze([['gauze-asked','gauze-found','第二手術室少一塊紗布。去潔淨走道的地上找。'],['gauze-found','gauze-done','紗布撿到了。拿回第二手術室，給刷手護理師。'],['gauze-done','gauze-told','跟五樓電梯廳的曾先生說，他太太在第二手術室。'],
  ['wake-asked','wake-done','第三手術室有人躺在檯上。去二院二樓 203 叫醒高醫師。'],['strip-asked','strip-done','把半張名條還給二院五樓 504A。'],['tray-asked','tray-done','第三十三份飯，帶給四樓 409 門口拖地的阿滿。'],['milk-asked','milk-done','草莓牛奶，放到一院五樓洗腎室的第五床。']]);
export const openErrands=run=>OPEN.filter(([from,to])=>has(run,from)&&!has(run,to)).map(([,,text])=>text);
/** The sheet in the pocket. */
export function rollPages(run){
  const open=openErrands(run),met=run?.awakeMet?.length||0;
  return [[HOUSE.roll.met.replace('{數}',String(met)),...allies(run).map(one=>'✓　'+one.name)].join('\n'),...(open.length?[[HOUSE.roll.open,...open.map(text=>'・'+text)].join('\n')]:[])];
}
const WHERE=freeze({first_campus_5f:['gauze-asked','gauze-found','gauze-done','milk-asked'],second_campus_2f:['wake-asked'],second_campus_5f:['strip-asked'],first_campus_4f:['tray-asked']});
/** One line for the notebook on the floor where an errand can go on. */
export function awakeLead(zone,run){
  const now=OPEN.find(([from,to])=>WHERE[zone]?.includes(from)&&has(run,from)&&!has(run,to));return now?now[2]:'';
}
