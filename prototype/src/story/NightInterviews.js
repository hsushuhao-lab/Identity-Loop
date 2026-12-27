import {copyReply} from './CabinetCopies.js';

export const people={
 first_campus_1f:['clerk','方秀蘭','批價員',0x906055,'「紅書包還在椅子上。單子卻寫她已經被接走了。」'],
 first_campus_2f:['er','徐明哲','急診醫師',0xd9dfcc,'「那晚我們救回來一個人。隔天，病歷上的人數反而少了一個。」'],
 first_campus_3f:['cleaner','吳月娥','清潔員',0xb48754,'「今晚有一張班表改過，紅墨水沾到我的抹布上，洗不掉。」'],
 first_campus_4f:['lin','林婉真','夜班護理師',0x92bab3,'「408C 又按鈴了。他說隔壁有人在敲牆。」'],
 first_campus_8f:['history','謝玉琴','文史管理員',0x884b42,'「銅牌上刻了七個名字，第八行是空的。沒有人來問過那是誰。」'],
 second_campus_1f:['watch','趙志成','警衛',0x344762,'「二樓連通道的簿子，有一行寫了兩個人過橋，沒有寫名字。」'],
 second_campus_5f:['patient','許阿福','住院病人',0x96a9b6,'「我床頭的名條，睡一覺起來只剩半張。剪得很直，是用剪刀。」']
};
export const witnessesByName=new Map(Object.values(people).map(p=>[p[1],p]));
// Each pair of shift positions stays within the same named landmark.
export const posts={
 clerk:['正門對面靠牆的批價櫃台 02 窗口', [3,6.86,0]],
 er:['208 急診醫師診療研究室內', [11.45,-7.65,-2.7],[11.1,-6.4,-2.4]],
 cleaner:['316 外東廊，查哨箱旁', [17.45,1.03,.94],[16.55,1.03,.94]],
 lin:['護理站內，推車旁', [2.5,-4.15,1.6],[2.5,-3.36,1.6]],
 // In the corner beside the frame, never before the picture.
 history:['院史長廊底，大合照旁', [-3.90,-17.85,2.55],[-6.50,-17.85,-2.55]],
 watch:['警衛台內，訪客簿後方', [75.28,-5.35,Math.PI]],
 patient:['504 病房內，A 床旁', [66.4,-20.75,2.85],[66.4,-19.85,2.85]]
};
// Somebody leaves the same kind of thing with every witness: a scrap of that night
// the papers in B2 do not explain. The first witness hands it over, the second one
// was there. Each account: [what was seen, once it is signed, once it is anonymous]
const WARD='second_campus_5f';
const cases={
 ZHANG:{item:'手寫醫囑',floor:'first_campus_4f',
   found:'一疊手寫醫囑。最早 16:50，最晚 00:30。字很小，每一張都擠在格子左邊。',
   seen:['「每一張我都照做了，執行時間也是我寫的。藥局打上來問是誰開的。他們說，電腦裡一張也查不到。」',
     '調查員把醫囑和護理紀錄並排，時間一格一格都對上了。他認得這個簽名，罹難名冊上也有。',
     '醫囑被退回護理站，理由是查無開立人。她把它們夾回交班本。明天晚上，藥局還會打上來問。'],
   ward:['「那個醫師來看隔壁床，全部用手寫。他說電腦不認他。我說沒關係，我耳朵也不認人。」',
     '女兒把證詞念給他聽，他聽一句，點一次頭。念到「電腦不認他」，調查員停筆，問那位醫師姓什麼。',
     '證詞被退回來，理由是證人重聽。他還坐在床邊，替那位醫師留了一顆橘子。']},
 LI:{item:'染紅的紙團',floor:'first_campus_3f',
   found:'一團紙巾，紅的。攤開來是墨水，不是血。中間印著半枚拇指。',
   seen:['「那天下午我進去倒垃圾。班表攤在桌上還沒乾，他舉著大拇指問我有沒有紙。我說洗手台在外面。他說不用，等一下還要蓋章。」',
     '調查員把紙巾和班表放在同一張桌上，是同一種紅。他問，那一格原本寫的是誰。',
     '紙團被當成廢棄物收走了。隔天下午，垃圾桶裡又有一團，還是濕的。'],
   ward:['「護理師拿一張單子來對我，上面用紅筆圈了三個字。我叫她唸大聲一點。她唸，不詳男。我說我姓許啦！」',
     '女兒在證詞旁邊補上爸爸的名字，寫得很大。調查員說，單子上那三個字也要留著。',
     '護理站把單子收回去了。他每天早上自己把名字寫在床頭，到了晚上又只剩半張。']},
 ZHOU:{item:'試蓋的複核章',floor:'first_campus_8f',
   found:'一張便條紙，上面試蓋了一顆複核章。只有半邊有印泥。蓋的人停了一下，才壓到底。',
   seen:['「他被叫來蓋章，相機還掛在胸口。蓋完他看了一次錶，又看了一次門口。我以為他要去找人。他站了一下，就下樓了。」',
     '證詞寫在早就停印的公文紙上，墨水還是濕的。調查員把它夾進複核那一頁，沒有問是誰送來的。',
     '文史館回函，查無此件。隔天那張紙又在我桌上，章多蓋了一次。'],
   ward:['「章我看不懂啦。我只記得有個醫師在走廊拍公告欄，閃光燈閃到我床上來。他拍完站了很久。輪椅就是那時候推走的。」',
     '女兒把他推到走廊。他抬手一比，牆上還留著四個圖釘的洞。',
     '走廊重新粉刷過，公告欄換了位置。他講起那天晚上，還是對著原來那面牆。']},
 CHEN:{item:'沒寫完的派車單',floor:'first_campus_2f',
   found:'車次 094 的派車單。去程寫得很滿，車上一人。回程那一欄，到紙邊都是白的。',
   seen:['「他把 094 停在車道，跟調度說十分鐘。天亮我去移車，鑰匙還插著，座椅是冰的。」',
     '調查員把派車單補到最後一格。回程，未發車。備註欄有人多寫了一行，人還在院內。',
     '094 以「已歸還」結案。調度室每晚點車，它都在。點到開車的人，沒有人應。'],
   ward:['「推輪椅的那個後來自己回來過，輪椅沒有推回來。他在隔壁開箱子，關上，又走了。走得很快。」',
     '回程欄補上一行：一人，步行。女兒問他，那個醫師後來呢。他說，還在走。',
     '回程欄照舊空白。他睡前會把拖鞋收到床底下，說半夜走廊有人趕路。']}
};
/** The account belongs to whoever was there; the first witness never confirms itself. */
const accountOf=(role,e)=>cases[role][target(role,e)===WARD?'ward':'seen'];
function target(role,e){
 const {floor}=cases[role];
 return e['interview:'+floor]?WARD:floor;
}
function source(e){return Object.keys(people).find(z=>e['interview:'+z]);}
function result(e){return e['interview:signed']||e['interview:sealed'];}
export function interviewTopic(zone,role,e){
 if(!cases[role])return null;
 if(!source(e))return '問起有人留下的'+cases[role].item;
 if(!result(e)&&target(role,e)===zone)return '拿出'+cases[role].item+'，請對方看看';
 return null;
}
export function protectedWitness(zone,role,e){
 return !!e['interview:sealed']&&target(role,e)===zone;
}
export function interviewLead(zone,role,e){
 if(!cases[role])return '';
 if(!e['copy:original']&&e['interview:sealed']){
   return ({first_campus_2f:'急診醫師桌旁的備品櫃',first_campus_4f:'四樓值班室的衣櫃',second_campus_5f:'五樓值班室的衣櫃'})[zone]?.concat('有副本，可保護證人')||'';
 }
 if(result(e))return '';
 if(!source(e))return people[zone]?posts[people[zone][0]][0]+'，問問'+people[zone][2]:'';
 const dest=target(role,e);
 return (dest.startsWith('second')?'二院':'一院')+dest.slice(-2).toUpperCase()+' '+posts[people[dest][0]][0]+'，找'+people[dest][2]+'認一認「'+cases[role].item+'」';
}
export function interviewEnding(role,e){
 if(!source(e))return '';
 const {item}=cases[role],[,signed,sealed]=accountOf(role,e);
 if(!result(e))return item+'留在我的口袋裡。天亮了，我還沒找到第二個能作證的人。';
 const copy=copyReply(role,e);
 if(copy&&e['interview:sealed'])return '匿名件沒有拆封。調查員只收下了'+copy.name+'。'+copy.epilogue;
 return people[target(role,e)][1]+(e['interview:signed']?'簽了名。'+signed:'的名字留在密封袋裡。'+sealed);
}
export function testimony(role,e){
 if(!source(e))return null;
 const signed=e['interview:signed'];
 const copy=copyReply(role,e);
 if(result(e)&&copy)return {speaker:people[target(role,e)][1],text:(signed?'「我跟著調查員去核對了。':'「你真的沒說出我的名字。他們只查了'+copy.name+'。')+copy.reply+'」'};
 return {speaker:result(e)?people[target(role,e)][1]:'對講機',text:signed?'「我也收到傳喚了。你先別說話，這次換我把那晚的事說完。」':result(e)?'「你答應過不說我的名字。門外的人拿著空白的名冊，一間一間在問。」':'「'+cases[role].item+'，只有你一個人看過嗎？」對面傳來碎紙機的聲音。'};
}
export function interview(zone,manager,ui,sound,refresh){
 const role=manager.currentIdentity,e=manager.runSave.evidence,{item,found}=cases[role];
 const [,name,job,,line]=people[zone];
 const done=()=>ui.onTerminalClose();
 const say=(...lines)=>ui.showDialogue(lines.map(text=>({speaker:name,text})),done);
 function remember(key,text){
   manager.recordEvidence({id:'interview:'+key,category:'route',milestone:manager.currentRouteStep,visibleText:name+'｜'+item+'｜'+text});
   refresh();
 }
 if(!source(e)){
   sound.playPaperSign();remember(zone,line+found);
   ui.showDialogue([{speaker:name,text:'「有人把這個留在我這裡，說今晚的值班醫師會來拿。」'},{speaker:'內心',text:found},
     {speaker:name,text:'「還有一個人當時也在。」　'+interviewLead(zone,role,e)}],done);
   return;
 }
 if(zone!==target(role,e)){say(result(e)?'「有人來收走了名冊。你還留著副本吧？」':interviewLead(zone,role,e));return;}
 if(result(e)){
   say(e['interview:signed']?'「別讓他們把我的名字塗掉。我好不容易才敢寫。」':e['copy:original']?'「副本在你手上。把信封留給我吧，我想親手把名字收回來。」':'「我聽見他們拿著空白名冊在問。有副本就不用拆開我的信了。」');
   return;
 }
 const [account]=accountOf(role,e);
 function file(publicName){
   const answer=publicName?'「好，把筆給我。萬一明天輪到我消失，你要記得，今晚我站在你面前。」':copyReply(role,e)?'「那就把複寫聯交出去。我在這裡等你回來。」':'「沒有副本，匿名件會被退回。值班室衣櫃或急診備品櫃裡，找找看還有沒有複寫聯。」';
   sound.playPaperSign();remember(publicName?'signed':'sealed',account+answer);say(answer);
 }
 ui.openStoryChoice({title:name+'・'+job+'　／　'+item,body:account+'\n「只要我簽字，他們就知道是誰說的。」',conversation:true,primaryText:'請對方具名，連同原件送查',secondaryText:copyReply(role,e)?'用複寫聯核對，保護證人':'保護證人，匿名送件',onPrimary:()=>file(true),onSecondary:()=>file(false)});
}
