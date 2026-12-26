// Six people said something about that night that does not hold. Each has one
// sentence, and one or two papers it cannot stand next to. While they are being
// spoken to, the player may put something down in front of them.
//
// Data and rules only; ui/ConfrontationPanel.js draws it. What they really did is
// docs/narrative-v3/bible.md 2.1–2.3, and a sentence is only questioned once the
// route has told the player enough to see through it (from: the index of the night's
// question in NightQuestions.js), so nothing here is ahead of the story.
//
// Never needed to go on: a wrong paper costs that person's patience until the next
// chapter, a right one puts one more witness beside the player at the end.
import {notesFor} from './CaseNotes.js';
import {carriedItems,itemPages} from './CarriedItems.js';
import {nightOf} from './NightQuestions.js';
import {wrongAnswer} from './Xiaoman.js';

/** Papers in the rooms that can be copied down by reading them. */
export const COPIED_PAPERS=Object.freeze({
  '1F_RECORDS_INDEX':['不詳者索引卡','一樓病歷室','1998-ER-0217。姓名：不詳。後面只蓋了「已安置」，具名的格子是空的。'],
  'WING_2F_WRISTBAND':['沒用過的手圈','二樓急診重症區','姓名：不詳男。編號：0217。盒蓋印著「先問名字，再上手圈」。「再問一次」那一格沒有人打勾。'],
  'WING_3F_BOARD':['晨會黑板','三樓晨會教室','姓名那一格被抹掉了。底下一行字很重：「誰問過本人？」沒有人回答。'],
  'HOSPITAL_CALL_LOG':['409 呼叫紀錄','四樓護理站','十月十二日，409 從 01:38 按到 02:16。簽收的格子一整排都是空的。'],
  'WING_4F_TRAYS':['第三十三個夾子','四樓配膳間','三十二張名條。第三十三個夾子是空的，沒有積灰，有人一直在擦它。'],
  'WING_8F_PLATES':['第八塊名牌','八樓院史展示廳','前七塊的字被刮掉。第八塊從來沒有刻過字：「職員七名。另一名，身分不明。」'],
  'WING_S5_CHAIR':['阿福伯的紙條','二院五樓日光室','「他不是不應，是聽不到。問他叫什麼，要蹲下來問。」'],
  'BRIDGE2F_LOG':['夜間通行簿','二院二樓連通道櫃台','01:15 往一院，輪椅一台，推一坐一，單號 0217。坐的那位，姓名那一格空著。輪椅沒有還。'],
  'BRIDGE2F_RULE':['放行須知','二院二樓公告柱','底下那行印的是「清醒者請本人說出姓名」。後來被一張新的蓋住：「單子齊全即可放行」。'],
  'BRIDGE2F_PAD':['電話留言簿','二院二樓櫃台','01:02、01:04，五樓分機各響一聲就掛。旁邊寫：「五樓是不是有話要講？」'],
  'BRIDGE2F_BEDTAG':['剪掉的床尾牌','二院二樓轉床區','504A，往一院。姓名剪到只剩「許」。底下一行原子筆：「阿伯沒有下來。輪椅已經走了。」'],
  'WING_B1_CHECKLIST':['上車核對板','地下一樓車庫','手圈、單號、目的地，三個勾。沒有一格問：他叫什麼名字。']
});

const S=Object.freeze;
export const CLAIMS=S([
  {actor:'lin',name:'林婉真',where:'一院四樓',
    claim:'409 是封閉房，沒有病人。我的護理紀錄就是這樣寫的。',
    from:{ZHANG:5,LI:6,ZHOU:5,CHEN:5},
    keys:{ZHANG:['ZHANG_2F_DOOR_LOG'],LI:['LI_0033_ISSUE_SLIP'],ZHOU:['ZHOU_M2_408C'],CHEN:['CHEN_4F_INSIDE','CHEN_M2_DELIVERY_SLIP'],all:['item:wall-tape','HOSPITAL_CALL_LOG','WING_4F_TRAYS','1F_RECORDS_INDEX']},
    truth:['……那一行是我的字。話不是我的。',
      '我隔著門聽出是誰，打上三樓說裡面有人。那一頭說他今晚沒有班，叫我照這樣記。',
      '我寫完，門裡還在敲。我就坐在這裡，聽到他不敲為止。'],
    note:'409 裡有人，她聽得出聲音。「無病人」是三樓叫她寫的。',
    wrong:{record:'這張我看過。上面有寫 409 沒有人嗎？沒有，那你拿給我做什麼。',person:'別人怎麼講我不管。我只記我寫下去的。',item:'你拿這個給我看，是要我收，還是要我簽？'},
    close:'醫師，我還有三十二床要巡。這件事先到這裡。'},
  {actor:'triage',name:'沈宜庭',where:'一院二樓',
    claim:'0217 送來的時候就是不詳男。沒有人知道他叫什麼。',
    from:{ZHANG:4,LI:1,ZHOU:4,CHEN:4},
    keys:{ZHANG:['ZHANG_M3_LIU'],LI:['LI_ER_LIU'],ZHOU:['ZHOU_M3_LIU'],CHEN:['CHEN_M3_LIU'],all:['WING_2F_WRISTBAND']},
    truth:['……他自己講過。劉志遠，工務。吊牌燒掉了，人是清醒的。',
      '第一線也替他寫在手寫單上，我看到了。可是系統不收手寫，不先建檔，我連氧氣筒都領不出來。',
      '我說先按不詳，等等再補。後面那些事，都是從那個「等等」開始的。'],
    note:'0217 一開始就有名字：劉志遠。大家都說等等補，沒有人補。',
    wrong:{record:'我這裡只認系統。你這張，系統裡查不到。',person:'急診一個晚上多少人講話，我記不住。',item:'私人的東西先收好，檢傷台上不要放。'},
    close:'後面還有人在等。你要查，去調病歷。'},
  {actor:'ward5',name:'陳淑華',where:'二院五樓',
    claim:'他自己要坐上去的。走的時候，什麼都沒有交代。',
    from:{ZHANG:3,LI:5,CHEN:2},
    keys:{ZHANG:['ZHANG_SECURITY_ZHAO'],LI:['LI_M4_504B'],CHEN:['CHEN_M5_ZHAO'],all:['BRIDGE2F_PAD','WING_3F_BOARD']},
    truth:['……他有。他說：「跟二線講，我先過去，不用等我。」',
      '那時候 504B 在叫，藥還沒有對完。我想，等一下再打。',
      '等我想起來，名冊上已經查不到他了。我不知道該跟誰講，就沒有講。'],
    note:'他走以前託她帶一句話給二線：「我先過去，不用等我。」沒有帶到。',
    wrong:{record:'這張不是我經手的。',person:'他那樣講，你去問他。我那時候在忙。',item:'這個跟五樓沒有關係吧。'},
    close:'醫師，我藥還沒有發完。先這樣。'},
  {actor:'watch',name:'趙志成',where:'二院一樓',
    claim:'單子寫躁動，要約束。單子是齊的，我就放行，沒什麼好看的。',
    from:{ZHANG:3,ZHOU:1,CHEN:7},
    keys:{ZHANG:['ZHANG_M4_504B_CHECK','ZHANG_M4_504B_COAT'],ZHOU:['ZHOU_M4_WHEELCHAIR'],CHEN:['CHEN_B2_WHEELCHAIR_SLIP'],all:['BRIDGE2F_RULE','WING_B1_CHECKLIST']},
    truth:['……他不躁動。他坐得很直，經過的時候還先跟我說辛苦了。',
      '躁動的人不會講這個。我看了一眼單子，又看了一眼他。',
      '單子是齊的。我就把門開了。'],
    note:'坐輪椅的那位很清醒，還跟他打過招呼。單子寫躁動，他照單子放行。',
    wrong:{record:'單子我看過了，齊的。你還要我看什麼？',person:'別人看到什麼，是別人的事。',item:'這個不用給我看，門也不認它。'},
    close:'我要巡樓了。簿子放著，你自己翻。'},
  {actor:'history',name:'謝玉琴',where:'一院八樓',
    claim:'班表寫誰就是誰。四樓那晚打來問，我也是照正本唸的。',
    from:{ZHANG:5,ZHOU:5},
    keys:{ZHANG:['ZHANG_M1_ROSTER'],ZHOU:['ZHOU_M1_ROSTER'],all:['WING_8F_PLATES']},
    truth:['……正本改過。底聯還在我抽屜裡，藍色的，上面是另一個名字。',
      '四樓在電話裡等我。我停了一下，還是唸了正本。',
      '唸正本，出了事不會有人怪我。我應該拿著底聯上樓的。'],
    note:'班表改過，底聯上是另一個名字。四樓打來問，她知道，還是照正本唸。',
    wrong:{record:'這張不歸我管。我管的是存檔的那一份。',person:'口頭講的，我不能收。',item:'這個沒有編號，我登記不了。'},
    close:'我要鎖櫃子了。你想清楚要問什麼，再來。'},
  {actor:'patient',name:'許阿福',where:'二院五樓 504',
    claim:'輪椅？我沒有看到什麼輪椅。我在等我女兒，哪裡都沒去。',
    from:{ZHANG:3,LI:6,ZHOU:1,CHEN:2},
    keys:{ZHANG:['ZHANG_M4_DELIVERY_SLIP'],LI:['LI_M4_NURSE','LI_M4_504B'],ZHOU:['ZHOU_M4_MEMO'],CHEN:['CHEN_M2_DELIVERY_SLIP'],all:['BRIDGE2F_BEDTAG','BRIDGE2F_LOG','WING_S5_CHAIR']},
    truth:['……那台本來是來推我的。',
      '那個少年仔蹲下來問我叫什麼，問了三次，我才聽到。他把我的被子蓋好，說這趟他去。',
      '我聽不清楚，可是我看得懂。我沒有叫住他。'],
    note:'那台輪椅本來是來推他的。有人蹲下來問了三次他的名字，然後替他去了。',
    wrong:{record:'字這麼小，我看不到啦。',person:'誰講的？你講大聲一點。……那不是我講的。',item:'這什麼？這不是我的。'},
    close:'我要睡了。你出去的時候把燈關掉。'}
].map(c=>S({...c,truth:S(c.truth),from:S(c.from),keys:S(c.keys),wrong:S(c.wrong)})));

export const PATIENCE=2;
export const claimOf=actor=>CLAIMS.find(c=>c.actor===actor)||null;
export const toldTruth=(run,actor)=>!!run?.evidence?.['truth:'+actor];
const paperId=id=>'paper:'+id;

/** Reading one of the listed papers copies it down. Returns its name the first time. */
export function copyPaper(manager,id){
  const paper=COPIED_PAPERS[id],run=manager?.runSave;
  if(!paper||!run||run.runEnded||run.evidence[paperId(id)])return null;
  manager.recordEvidence({id:paperId(id),category:'paper',milestone:manager.currentRouteStep,visibleText:paper[1]+'　'+paper[2]});
  return paper[0];
}

/** Everything that can be put on the table: tonight's written notes, copied papers and
    whatever in the pocket has something on it. A note he has struck out is not proof any more. */
export function proofsFor(manager,game){
  const run=manager?.runSave;
  if(!run)return [];
  const icons={record:'slip',person:'paper'};
  return [
    ...notesFor(manager).filter(n=>n.cat!=='hand'&&!n.scratched).map(n=>({id:n.id,kind:n.cat,icon:icons[n.cat],name:n.source,text:n.text})),
    ...Object.entries(COPIED_PAPERS).filter(([id])=>run.evidence[paperId(id)]).map(([id,[name,from,text]])=>({id,kind:'record',icon:'photo',name,text:from+'抄的。'+text})),
    ...carriedItems(manager,game).filter(i=>!i.optional&&!['key','camera','pen'].includes(i.icon)).map(i=>({id:'item:'+i.id,kind:'item',icon:i.icon,name:i.name,text:itemPages(i,manager,game)[0]||i.from}))
  ];
}
const keysOf=(claim,identity)=>[...(claim.keys[identity]||[]),...claim.keys.all];
/** How many things lie on the table. Late in the night the pockets hold fifteen and more. */
export const ON_TABLE=4;
/** The few things that could matter to this person: one that does, and beside it what is most like it,
    of the same sort first. In a fixed order for each person that says nothing about which one it is.
    The first one, under the cursor, is never the answer. */
export function tableFor(manager,actor,game){
  const claim=claimOf(actor),keys=claim?keysOf(claim,manager.currentIdentity):[];
  const rank=id=>{let h=2166136261;for(const ch of actor+id)h=Math.imul(h^ch.codePointAt(0),16777619);return h>>>0;};
  const all=proofsFor(manager,game).sort((a,b)=>rank(a.id)-rank(b.id)),answer=all.find(p=>keys.includes(p.id));
  let list=all;
  if(answer&&all.length>ON_TABLE){
    const like=all.filter(p=>!keys.includes(p.id)).sort((a,b)=>(b.kind===answer.kind)-(a.kind===answer.kind)||rank(a.id)-rank(b.id));
    // Two of its own sort at most: the kind must not give it away either.
    const near=like.filter(p=>p.kind===answer.kind).slice(0,2),chosen=new Set([answer,...near,...like.filter(p=>!near.includes(p)&&p.kind!==answer.kind),...like].slice(0,ON_TABLE));
    list=all.filter(p=>chosen.has(p));
  }
  const at=list.findIndex(p=>!keys.includes(p.id));
  return at>0?[...list.slice(at),...list.slice(0,at)]:list;
}
const temper=(run,actor)=>run.confront?.[actor]||null;

/** Has this person stopped talking about it until the next chapter? */
export function closedUp(manager,actor){
  const t=temper(manager?.runSave||{},actor);
  return !!t&&t.misses>=PATIENCE&&t.step===manager.currentRouteStep;
}
/** The sentence the player can take apart now, or null. Only offered while something
    in hand really contradicts it, so there is always a right answer on the table. */
export function openClaim(manager,actor,game){
  const run=manager?.runSave,identity=manager?.currentIdentity,claim=claimOf(actor);
  if(!claim||!run||run.runEnded||!(identity in claim.from)||toldTruth(run,actor)||closedUp(manager,actor))return null;
  const night=nightOf(identity,manager.currentRouteStep);
  if(!night||night.index<claim.from[identity]||manager.currentRouteStep==='M9')return null;
  const keys=keysOf(claim,identity);
  return proofsFor(manager,game).some(p=>keys.includes(p.id))?claim:null;
}

/** Puts one thing down. {right, lines, note} or {right:false, lines, left}. */
export function present(manager,actor,proofId,game){
  const claim=openClaim(manager,actor,game),run=manager?.runSave;
  const proof=claim&&proofsFor(manager,game).find(p=>p.id===proofId);
  if(!proof)return null;
  if(keysOf(claim,manager.currentIdentity).includes(proof.id)){
    manager.recordEvidence({id:'truth:'+actor,category:'witness',milestone:manager.currentRouteStep,visibleText:claim.name+'改口　'+claim.note});
    if(run.confront)delete run.confront[actor];
    manager.save?.();
    return {right:true,lines:claim.truth,note:claim.name+'改口：'+claim.note};
  }
  const before=temper(run,actor),step=manager.currentRouteStep;
  const misses=(before?.step===step?before.misses:0)+1;
  run.confront={...(run.confront||{}),[actor]:{misses,step}};
  wrongAnswer(manager);
  manager.save?.();
  return {right:false,lines:[claim.wrong[proof.kind],...(misses>=PATIENCE?[claim.close]:[])],left:Math.max(0,PATIENCE-misses)};
}

/** For the notebook: whose words do not fit what is in hand. */
export function claimLeads(manager,game){
  return CLAIMS.filter(c=>openClaim(manager,c.actor,game)).map(c=>`${c.name}（${c.where}）說的話，跟我手上的東西對不上`);
}
/** Which question a changed story belongs under: {index:[text,…]}. */
export function truthsByNight(manager){
  const run=manager?.runSave,out={};
  for(const c of CLAIMS){
    const entry=run?.evidence?.['truth:'+c.actor];
    if(!entry)continue;
    const index=nightOf(manager.currentIdentity,entry.milestone)?.index??0;
    (out[index]??=[]).push(c.name+'改口：'+c.note);
  }
  return out;
}
/** Who has changed the story tonight, in the order of the table. */
export const witnessesNow=run=>CLAIMS.filter(c=>toldTruth(run,c.actor)).map(c=>c.name);
/** The page they add before the last line of a good ending. */
export function statementPage(names=[]){
  if(!names.length)return null;
  const count=['','一','兩','三','四','五','六'][names.length];
  return `簽退單底下夾著${count}張紙，不是印的。${names.join('、')}，${names.length>1?'各寫了一張，都':''}簽了自己的名字。第一行${names.length>1?'都':''}是：「那一晚，我說的不是實話。」`;
}
