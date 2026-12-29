// Turns the shared text (script/endings.js) into what is played: the pages of a
// wrong signature, of the four endings and of M10, and what the other duty doctor
// says. Conditions, buttons and staging are here; every sentence comes from
// docs/narrative-v3/shared.md. No DOM and no Three.js, so it runs in Node.
//
// A page is {who, text} plus what the stage should do with it:
//   shot    camera position, kept until a later page names another
//   mark    something in the set changes when the page appears
//   sound   one sound with the page
//   act     what the player does before the page is over: {id, kind:'hold'|'tap', label, count}
//   black   the picture is gone; hold: milliseconds before it goes on by itself
//   corner  the "next entry" clock at the top right of the screen
import {SHARED} from './script/endings.js';
import {statementPage,witnessesNow} from './Confrontation.js';
import {allies,arrivalPages} from './AwakeHouse.js';
import {CANDIDATES,badgeRadical,candidate,lastWrongName,shiftRound,stalkerScratches} from './CaseNotes.js';
import {storyFlag} from './StoryState.js';

export {wrongNamePages} from './CaseNotes.js';

/** Sentences that stand inside the document's prose, checked by check-shared-text.mjs. */
export const QUOTED=Object.freeze({
  lastFrameBoard:'二院公告欄上那張改過的班表',
  lastFrameLog:'值勤簿 01:43 那一行',
  lastFrameDoor:'我自己那張便條',
  noneLeft:'值班簿上四個名字都看得清楚了。底下還有一行。',
  pressHarder:'「你簽得太輕。」',
  samePin:'「一樣的別針。」',
  firstBridge:'「別跑。刮歪了要重來。」',
  afterPanel:'「04:09 以前。」',
  answer:'答到',
  tookBack:'「你剛才不是說不簽？」',
  beenHere:'「你不是剛來過？我都跟另一位講了。」',
  struck:'我的筆記有一行被劃掉了。刀尖劃的，很細。',
  titleShift:'值班醫師：——',
  titleEmpty:'班表上今晚是空的。',
  titleWipe:'重新排班（清除全部紀錄）',
  titleBack:'回標題'
});

// ---------------------------------------------------------------------------
// Reading the document's notation

const SEGMENT=/　(?=（[^（）]+）|[^　：「」（）]{1,10}：「)|(?<=」)(?=（(?:內心|終端)）)/;
/** （內心）文字 or 名字：「台詞」. */
function spoken(text){
  const bracket=text.match(/^（([^（）]+)）([\s\S]+)$/);
  if(bracket)return {who:bracket[1],text:bracket[2]};
  const named=text.match(/^([^：「」]{1,24})：(「[\s\S]+)$/);
  return named?{who:named[1].replace(/^(.+)（(分機|樓下|當場)）$/,(whole,name,where)=>where==='分機'?name+'・分機':name),text:named[2]}:null;
}
export function parseLine(raw){
  if(raw.startsWith('＃'))return {type:'heading',text:raw.slice(1)};
  const act=raw.match(/^〔動作：(.+)〕$/);
  if(act)return {type:'act',text:act[1]};
  const after=raw.match(/^若 ?(.+?)，在「(.+?)」之後加一頁：$/);
  if(after)return {type:'insert',when:after[1],anchor:after[2]};
  const tagged=raw.match(/^［(.+?)］(.+)$/)||raw.match(/^- ([^：（]+)：(.+)$/);
  const body=(tagged?tagged[2]:raw).split(SEGMENT).map(spoken);
  if(body.every(Boolean))return {type:'line',when:tagged?tagged[1]:null,pages:body};
  if(/^（.+）$/.test(raw))return {type:'direction',text:raw.slice(1,-1)};
  return {type:'other',text:raw};
}
const parsed=new Map();
export function readSection(id){
  if(!parsed.has(id))parsed.set(id,Object.freeze((SHARED[id]?.lines||[]).map(parseLine)));
  return parsed.get(id);
}

/** The parts of the text one shift can change. */
export function endingContext(manager,identity=manager?.currentIdentity){
  const done=new Set([...(manager?.metaSave?.completedGoodEnds||[]),...(identity?[identity]:[])]);
  return {identity,round:shiftRound(manager),scars:stalkerScratches(manager?.runSave),left:4-done.size,witnesses:witnessesNow(manager?.runSave),arrived:arrivalPages(manager?.runSave),allies:allies(manager?.runSave).map(one=>one.id),flag:id=>storyFlag(manager,id)};
}

const CHOICES={
  'M2 補簽過收件':c=>c.flag('ZHANG_M2_RECEIPT_SIGNED')==='A',
  '今晚開立過處置':c=>c.flag('LI_ER0033_ORDER_ISSUED')==='A',
  '預簽過核銷單':c=>c.flag('LI_M1_WRITEOFF_PRESIGNED')==='A',
  '補簽過「已執行」':c=>c.flag('LI_M4_EXECUTED_COUNTERSIGNED')==='A',
  '簽過面板停用單':c=>c.flag('LI_ER2005_TAGOUT_SIGNED')==='A',
  '留過批示':c=>c.flag('ZHOU_ORDER_DRAFT')==='KEPT',
  '撕掉了':c=>c.flag('ZHOU_ORDER_DRAFT')==='TORN',
  '改過「未用畢」':c=>c.flag('CHEN_1F_KEY_STATUS')==='AMENDED',
  '沒改':c=>c.flag('CHEN_1F_KEY_STATUS')!=='AMENDED',
  '寫過「人送錯」':c=>c.flag('CHEN_3F_CHAIN_CONCLUSION')==='WRONG_PERSON',
  '沒寫':c=>c.flag('CHEN_3F_CHAIN_CONCLUSION')!=='WRONG_PERSON',
  '回執照實寫過':c=>c.flag('CHEN_2F_RECEIPT')==='TRUE'
};
const range=(n,text)=>{
  if(/^\d+$/.test(text))return n===Number(text);
  const from=text.match(/^(\d+) ?(?:\+|起)$/);if(from)return n>=Number(from[1]);
  const span=text.match(/^(\d+)[–-](\d+)$/);if(span)return n>=Number(span[1])&&n<=Number(span[2]);
  const list=text.match(/^\d+(?:、\d+)+$/);if(list)return text.split('、').map(Number).includes(n);
  return null;
};
/** true or false, or null when nothing here knows the condition. */
export function holds(when,context){
  if(!when)return true;
  const scars=when.match(/^刮痕 ?(.+)$/);if(scars)return range(context.scars||0,scars[1]);
  const round=when.match(/^第 ?(.+?) ?輪( ?起)?$/);if(round)return range(context.round||1,round[1]+(round[2]?'起':''));
  return CHOICES[when]?!!CHOICES[when]({flag:()=>undefined,...context}):null;
}

// A marked line normally stands in for the line above it (shared.md, 排版約定).
// These are said as well as it, or are one of several with no unmarked line.
const ALSO=new Set(['4.3｜刮痕 3+','4.3｜留過批示','4.3｜撕掉了','4.4｜改過「未用畢」','4.4｜沒改','4.4｜寫過「人送錯」','4.4｜沒寫']);
const adds=(id,when)=>ALSO.has(id+'｜'+when)||/^第 ?\d+ ?輪( ?起)?$/.test(when);
// LI 4.2: the extra terminal lines go between the three fixed ones, each under the order it cancels.
const BETWEEN=Object.freeze({'今晚開立過處置':'22:30 約束醫囑','補簽過「已執行」':'22:30 約束醫囑','預簽過核銷單':'04:09 核銷單','簽過面板停用單':'04:09 核銷單'});

/** The lines of a section that are true tonight, in order: {who,text}, {act} or {direction}. */
export function sectionPages(id,context,lines=readSection(id)){
  const out=[];let insert=null;
  for(const line of lines){
    if(line.type==='insert'){insert=line;continue;}
    if(line.type==='act'){out.push({act:line.text});continue;}
    if(line.type==='direction'){out.push({direction:line.text});continue;}
    if(line.type!=='line')continue;
    const pages=line.pages.map(page=>({...page}));
    const anchor=insert?insert.anchor:BETWEEN[line.when];
    if(anchor){
      if(holds(insert?insert.when:line.when,context)){
        let at=out.findIndex(page=>page.text?.includes(anchor));
        while(out[at+1]?.under===anchor)at++;
        out.splice(at+1,0,...pages.map(page=>({...page,under:anchor})));
      }
      insert=null;continue;
    }
    if(!holds(line.when,context))continue;
    if(line.when&&!adds(id,line.when))out.pop();
    out.push(...pages);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Staging. Each entry hangs on a few words of the page it belongs to.

const step=(id,kind,label,extra={})=>({id,kind,label,...extra});
const halves=text=>text.replace(/^按住，/,'').split('，');
const NUMBERS=['','一','兩','三','四'];

const ENDING_STAGING=Object.freeze({
  ZHANG:{section:'4.1',title:'離院',start:'terminal',
    acts:text=>{const [scrape,write]=halves(text);return [step('scrape','hold',scrape,{ms:2600}),step('write','hold',write,{ms:2200})];},
    cues:[
      ['終端印出來的是一張離院聯',{shot:'terminal',sound:'printer'}],
      ['409 的封條自己翹起一個角',{shot:'door',mark:'seal'}],
      ['我把袖口往上推',{shot:'wrist',sound:'cloth'}],
      ['班表上沒有你',{shot:'lin'}],
      ['你寫上去，他們三個的名字',{shot:'lin'}],
      ['把刀倒過來，握把朝我',{shot:'knife',mark:'offer'}],
      ['塑膠屑掉在地上',{shot:'wrist'}],
      ['護理站的印表機響了四次',{shot:'station',sound:'printer4'}],
      ['我把刀還給他',{shot:'leave',mark:'nod'}],
      ['班表上，第一線還是紅筆',{shot:'roster'}],
      ['我是當病人推進來的',{shot:'open',mark:'open',sound:'lock'}],
      ['她把底聯留給自己',{shot:'lin'}],
      ['我拿起那只缺角的杯子',{shot:'cup',mark:'cup'}],
      ['牆裡沒有人敲了',{shot:'wall'}]
    ],act:'wrist'},
  LI:{section:'4.2',title:'留守',start:'terminal',
    acts:text=>{const [strike,write]=halves(text);return [step('strike','hold',strike.replace(/^用紅筆/,''),{ms:1800}),step('write','hold',write,{ms:2400})];},
    cues:[
      ['螢幕換成那張核銷單',{shot:'terminal',sound:'beep'}],
      ['值班欄，第一線',{shot:'field'}],
      ['紅筆在我胸前的口袋裡',{shot:'pen',mark:'pen'}],
      ['電話響了。這次我先開口',{shot:'phone',mark:'lift',sound:'ring'}],
      ['我記下來了',{shot:'roster'}],
      ['更正處要簽章',{shot:'roster',mark:'sign',sound:'paper'}],
      ['22:30 約束醫囑',{shot:'terminal',mark:'void',sound:'beep'}],
      ['門口那個人把刀掛回鏈子上',{shot:'hook',mark:'hang',sound:'chain'}],
      ['「堅守崗位」的牌子',{shot:'plaque'}],
      ['我把紅筆放進抽屜',{shot:'drawer',mark:'drawer',sound:'lock'}],
      ['電話又響了',{shot:'phone',mark:'lift',sound:'ring'}]
    ],act:'roster'},
  ZHOU:{section:'4.3',title:'押證件',start:'badge',
    acts:text=>{const [write,sign]=halves(text);return [step('order','hold',write,{ms:3600}),step('sign','hold',sign,{ms:1500})];},
    cues:[
      ['名牌套裡的字回來了',{shot:'badge'}],
      ['沒有書面批示，我不能交鑰匙',{shot:'counter'}],
      ['409 內為本院張守恆醫師',{shot:'slip'}],
      ['你寫這個，以後查起來',{shot:'counter'}],
      ['我把名牌解下來',{shot:'deposit',before:step('badge','hold','解下名牌，放在櫃台上',{ms:1200}),sound:'click'}],
      ['相機也先放我這',{shot:'deposit',mark:'camera',sound:'click'}],
      ['他在簿上寫',{shot:'ledger',mark:'ledger',sound:'paper'}],
      ['鑰匙齒壓進掌心',{shot:'key',mark:'key',sound:'keys'}],
      ['一樓半。二樓。二樓半',{shot:'stairs',mark:'climb',sound:'steps'}],
      ['我敲了門，沒有等裡面回',{shot:'door',sound:'knock'}],
      ['門裡的人轉過頭來',{shot:'inside',mark:'turn'}],
      ['天亮來領',{shot:'stairwell'}]
    ],act:'slip'},
  CHEN:{section:'4.4',title:'退單',start:'badge',
    acts:text=>[step('buckle','tap',text,{count:4})],
    cues:[
      ['名牌上的字回來了',{shot:'badge'}],
      ['小銅鑰匙在左手',{shot:'bridge'}],
      ['409 的門開了',{shot:'doorway',mark:'open',sound:'lock'}],
      ['床上的人看著我',{shot:'bed'}],
      ['左邊眉毛裡有一道舊疤',{shot:'face'}],
      ['四個扣環。開一個，響一聲',{shot:'straps'}],
      ['送達聯夾在床尾',{shot:'slip',mark:'slip'}],
      ['那張借用單放回他手上',{shot:'hand',mark:'loan'}],
      ['護理站的印表機開始響',{shot:'printer',mark:'print',sound:'printer4'}],
      ['灰卡嗶了一聲',{shot:'card',sound:'beep'}],
      ['天橋的門不會再替我開了',{shot:'doorway'}],
      ['我拉了一張椅子',{shot:'chair',mark:'chair',sound:'chair'}]
    ],act:'straps'}
});
export const endingTitle=identity=>ENDING_STAGING[identity]?.title||'';
export const endingStaging=identity=>ENDING_STAGING[identity]||null;

function staged(pages,{cues,start}){
  let shot=start;
  return pages.map(page=>{
    const found=cues.filter(([words])=>page.text?.includes(words)).map(([,cue])=>cue);
    const cue=Object.assign({},...found);
    shot=cue.shot||shot;
    const {before,...rest}=cue;
    return {...page,...rest,shot,...(before?{act:before}:{})};
  });
}

const FRAMES=Object.freeze({BOARD:QUOTED.lastFrameBoard,LOG:QUOTED.lastFrameLog,DOOR:QUOTED.lastFrameDoor});

/** Everything one good ending plays, from the last word at the door to the shared last page. */
export function goodEndingPages(identity,context){
  const staging=ENDING_STAGING[identity];
  if(!staging)return [];
  const c={flag:()=>undefined,scars:0,left:3,...context,identity};
  const vars={'拍攝內容':FRAMES[c.flag('ZHOU_LAST_FRAME')]||FRAMES.DOOR};
  const pages=[];
  for(const page of sectionPages(staging.section,c)){
    if(page.act)pages.push(...staging.acts(page.act).map(act=>({act,shot:staging.act})));
    else if(page.text)pages.push({who:page.who,text:page.text.replace(/\{([^}]+)\}/g,(whole,key)=>vars[key]??whole)});
  }
  const [common]=readSection('4').filter(line=>line.type==='line');
  const last=common.pages[0];
  const text=c.left>0?last.text.replace('{剩餘數}',NUMBERS[c.left]):last.text.replace(/值班簿上還有\{剩餘數\}.*$/,QUOTED.noneLeft);
  return [{who:'他',text:stalkerShared('簽對'),shot:staging.start},...staged(pages,staging).map(page=>page.act&&!page.text?{...page,shot:staging.act}:page),
    // Whoever told the truth when a paper was put in front of them (story/Confrontation.js).
    ...(statementPage(c.witnesses)?[{who:'內心',text:statementPage(c.witnesses),shot:'end'}]:[]),
    // Whoever was helped tonight has come (story/AwakeHouse.js).
    ...(c.arrived||[]).map(page=>({...page,shot:c.allies?.length?'came':'end'})),
    {who:last.who,text,shot:'end',corner:''}];
}

const PATIENT_CUES={start:'printer',cues:[
  // The only place that says who he is (shared.md 3.0).
  ['門口站著那個穿白袍的人',{shot:'waits',sound:'chain'}],
  ['勾住耳邊的帶子',{shot:'unmask',mark:'unmask',sound:'cloth'}],
  ['口罩底下是我的臉',{shot:'bare'}],
  ['一條手圈。上面印著',{shot:'band',mark:'band'}],
  ['輪椅的煞車踩開',{shot:'behind',sound:'brake'}],
  ['先生，你說你是醫師',{shot:'nurse'}],
  ['左前輪卡了一下',{shot:'bridge',mark:'jolt',sound:'wheel'}],
  ['409 的門開了，又關上',{shot:'door',mark:'door',sound:'door'}],
  ['帶子有多寬',{shot:'strap',sound:'cloth'}],
  ['十分鐘',{shot:'shut'}],
  ['腳步聲走遠了',{shot:'shut',sound:'stepsAway'}],
  ['我用指節敲牆',{shot:'wall',sound:'knock'}],
  ['紅點一閃一閃',{shot:'detector'}],
  ['02:17。',{shot:'detector',sound:'cut'}],
  ['16:50。走廊的燈',{shot:'hall',mark:'lights',sound:'lift'}],
  ['右手握著一把長柄的刀',{shot:'knife',sound:'chain'}],
  ['名牌是空的',{shot:'badge'}],
  ['穿的是我這件白袍',{shot:'newcomer',mark:'newcomer'}]
]};
const OPENINGS=Object.freeze({record:'替不存在的人建無名病歷',panel:'拉下 1→3→4',badge:'名牌被刮穿'});
export const PATIENT_KINDS=Object.freeze(['signed',...Object.keys(OPENINGS)]);

/** The last four digits of a staff number as knocks: 0409 is four, then nine. */
export const knocksFor=who=>[...(candidate(who)?.id.slice(-4)||'')].map(Number).filter(Boolean);

/** The player becomes the patient. kind: signed (M9), record (ER), panel (B-Panel) or badge.
    context.signed is the name on the slip, for the knocking. */
export function patientPages(kind='signed',context={}){
  const all=sectionPages('3.1',context),nurse=all.findIndex(page=>page.who==='護理師'),dark=all.findIndex(page=>page.direction);
  const body=all.map(page=>page.direction?{black:true,hold:2000}:page);
  let opening=[];
  if(kind!=='signed'){
    const lines=readSection('3.2'),from=lines.findIndex(line=>line.type==='heading'&&line.text.startsWith(OPENINGS[kind]||OPENINGS.record));
    const rest=lines.slice(from+1),to=rest.findIndex(line=>line.type==='heading');
    opening=sectionPages('3.2',context,to<0?rest:rest.slice(0,to)).map(page=>({...page,shot:kind}));
  }
  const reveal=sectionPages('3.0',context);
  const pages=kind==='signed'?[...reveal,...body]:[...opening,...reveal,...body.slice(kind==='panel'?dark:nurse)];
  const knocks=knocksFor(context.signed);
  return staged(pages,PATIENT_CUES).map((page,i)=>({...page,
    ...(i<opening.length?{shot:kind}:{}),
    // Nobody in this corridor has a face yet.
    ...(page.who==='護理師'?{faceless:true}:{}),...(page.who==='門外'?{place:true}:{}),
    ...(page.sound==='knock'&&knocks.length?{sound:undefined,knock:knocks}:{})}));
}
export const patientStaging=PATIENT_CUES;

const CLOSING_CUES={start:'desk',cues:[
  ['316。03:58',{shot:'desk'}],
  ['值班簿上四個名字都看得清楚了',{shot:'names'}],
  ['底下還有一行',{shot:'line'}],
  ['他站在門口。名牌上一筆都不剩',{shot:'him'}],
  ['我看著那一行',{shot:'line'}],
  ['他把刀放在桌上',{shot:'chair',mark:'sit',sound:'chain'}],
  ['椅子上沒有人了',{shot:'empty',mark:'gone'}],
  ['林婉真洗了一只缺角的杯子',{shot:'cup'}],
  ['王世榮鎖好鑰匙櫃',{shot:'keys',sound:'lock'}],
  ['謝玉琴把底聯和正本',{shot:'archive',sound:'paper'}],
  ['排煙機在轉',{shot:'fan',sound:'fan'}],
  ['電話響了一聲，轉進總機',{shot:'phone',sound:'ring'}]
]};
/** M10. One action: each stroke takes one character away and says one line. */
export function closingPages(){
  const out=[];let scraping=null,taken=0;
  for(const page of sectionPages('5',{})){
    if(page.act){scraping=page.act;continue;}
    if(page.direction){out.push({mark:'chain',sound:'chain',shot:'chain',hold:3000});continue;}
    if(page.who==='螢幕右上角'){out.push({corner:page.text,shot:'clock',hold:out.at(-1)?.corner?3200:2200,sound:out.at(-1)?.corner?'tick':undefined});continue;}
    if(scraping&&taken<4){
      out.push({act:step('scrape','hold',scraping,{ms:1300,index:taken}),shot:'line'});
      taken++;
    }
    // While he scrapes the line the camera stays on it; the last character is the one that empties the chair.
    out.push({...page,...(scraping&&taken<4?{shot:'line'}:{}),...(/^(?:316|.{1,2}樓|地下.樓)$/.test(page.who)?{place:true}:{})});
    if(taken===4)scraping=null;
  }
  return staged(out,CLOSING_CUES).map((page,i)=>out[i].shot?{...page,shot:out[i].shot}:page);
}
export const closingStaging=CLOSING_CUES;

// ---------------------------------------------------------------------------
// The other duty doctor

const speech=cell=>(cell?.match(/「[^」]*(?:『[^』]*』[^」]*)*」/g)||[]);
const voices=()=>Object.fromEntries((SHARED['6.1'].tables[0]||[]).slice(1).map(([who,,notice,chase,call,leave])=>{
  const person=CANDIDATES.find(c=>c.name[0]===who[0]);
  return [person.key,Object.freeze({as:person.key,notice:speech(notice)[0],chase:Object.freeze(speech(chase)),call:speech(call)[0],leave:speech(leave)[0]})];
}));
let voiceTable=null;
/** How he talks tonight: like the name he last signed by mistake. */
export function stalkerVoice(manager){
  voiceTable??=voices();
  return voiceTable[badgeRadical(manager)?.who]||voiceTable.C;
}
/** One of the lines all four routes share, by the words in the 時機 column. '' when it has none. */
export function stalkerShared(moment,index=0){
  const row=(SHARED['6.1'].tables[1]||[]).find(([when])=>when.includes(moment));
  return speech(row?.[1])[index]||'';
}
/** What he says when he has caught the player, by how many scratches that makes. */
export function caughtLine(count){
  return stalkerShared(count<=1?'第一道':count===2?'第二道':count===3?'第三道':'第四道');
}
/** What he says when the player has looked at his badge. From the third round he only covers it with his hand. */
export const badgeSeenLine=round=>round<=2?stalkerShared('玩家看見他的名牌',round-1):'';
/** What happens at the B2 door tonight: the whole of it the first time, one more thing each round after. */
export function b2Lines(round){
  return readSection('6.3').filter(line=>line.type==='line'&&(line.when?holds(line.when,{round}):round===1)).flatMap(line=>line.pages.map(page=>({...page})));
}
/** The witness who hears whom he sounds like, or null when he has changed his voice since. */
export function soundsLike(manager){
  if(lastWrongName(manager))return null;
  const row=(SHARED['6.6'].tables[0]||[]).find(([route])=>route===manager?.currentIdentity);
  return row?{who:row[2].split('，')[0],text:row[3]}:null;
}
/** Lines he may add while he runs, from the round they are first heard in. */
export function chaseLines(manager,{late=false}={}){
  const round=shiftRound(manager),voice=stalkerVoice(manager);
  return [...voice.chase,...(round>=2?[stalkerShared('第二輪起')]:[]),...(round>=3?[stalkerShared('第三輪起',0),stalkerShared('第三輪起',1)]:[]),...(round>=4?[stalkerShared('第四輪起')]:[]),...(late?[QUOTED.afterPanel]:[])].filter(Boolean);
}

const PLACES=[['office',/^316/],['locker',/衣櫃/],['bridge',/天橋/],['er',/急診/],['b2',/B2/]];
/** The slips of paper lying at one place tonight, oldest first. Earlier rounds' slips stay; the fourth leaves one. */
export function stalkerSlips(manager,place){
  const round=shiftRound(manager),name=candidate(lastWrongName(manager))?.name;
  const rows=(SHARED['6.4'].tables[0]||[]).slice(1).filter(([,where])=>PLACES.find(([id])=>id===place)?.[1].test(where))
    .map(([n,where,text])=>({round:Number(n),only:/只有這一張/.test(where),text}));
  const alone=rows.find(row=>row.only&&row.round===round);
  return (alone?[alone]:round===4&&rows.some(row=>row.only)?[]:rows.filter(row=>row.round<=round)).map(({text})=>{
    const said=speech(text);
    return (said.length>1&&!name?said[1]:said[0]).replace(/\{[^}]+\}/,name||'');
  });
}

/** The card shown when a shift begins. */
export function openingCard(round){
  const row=(SHARED['7.1'].tables[0]||[]).find(([n])=>Number(n)===round)||SHARED['7.1'].tables[0][1];
  return {title:row[1],body:row[2]};
}
export const scarLines=()=>SHARED['6.5'].tables[0].slice(1).map(([scars,who,text])=>({scars,who,text}));
