import {copyReply} from './CabinetCopies.js';

export const people={
 first_campus_1f:['clerk','方秀蘭','批價員',0x906055,'「我把收據塞進抽屜時，裡面有隻手接了過去。」'],
 first_campus_2f:['er','徐明哲','急診醫師',0xd9dfcc,'「那晚我們救回來一個人。隔天，病歷上的人數反而少了一個。」'],
 first_campus_3f:['cleaner','吳月娥','清潔員',0xb48754,'「每天拖到這裡，地上就多一雙濕腳印。只有左腳穿鞋。」'],
 first_campus_4f:['lin','林婉真','夜班護理師',0x92bab3,'「他還在按鈴。你聽，兩短一長，是他以前叫我換水的暗號。」'],
 first_campus_8f:['history','謝玉琴','文史管理員',0x884b42,'「火災後送來的底片，我沒敢沖第二次。」'],
 second_campus_1f:['watch','趙志成','守衛',0x344762,'「夜裡這班電梯只准出，不准進。你剛剛有看見誰跟著你嗎？」'],
 second_campus_5f:['patient','許阿福','住院病人',0x96a9b6,'「他們替我綁了兩條手環。睡醒，剪走了有我名字的那條。」']
};
export const witnessesByName=new Map(Object.values(people).map(p=>[p[1],p]));
// Each pair of shift positions stays within the same named landmark.
export const posts={
 clerk:['正門對面靠牆的批價櫃台 02 窗口', [3,6.86,0]],
 er:['208 急診醫師診療研究室內', [11.45,-7.65,-2.7],[11.1,-6.4,-2.4]],
 cleaner:['316 外東廊，查哨箱旁', [17.45,1.03,.94],[16.55,1.03,.94]],
 lin:['護理站內，推車旁', [2.35,-4.15,1.6],[2.35,-2.15,1.6]],
 history:['院史長廊大合照旁', [-10.85,-1.42,-2.05],[-10.85,1.42,-1.1]],
 watch:['警衛台內，訪客簿後方', [75.28,-5.35,Math.PI]],
 patient:['504 病房內，A 床旁', [66.4,-20.75,2.85],[66.4,-19.85,2.85]]
};
const cases={
 ZHANG:['滲藍的腕帶','first_campus_4f','我把腕帶舉到燈下。藍印泥底下浮出半個「許」字。我的指腹也藍了。','「你叫我遮掉他的姓，好讓他先住進來。可到早上，你根本沒來換回去。」','許阿福的女兒帶著兩條腕帶來認人。她喊爸，床上的人應了一聲。','許先生還是借床住院。女兒打電話來，總機說查無此人。'],
 LI:['先響的電話','first_campus_3f','我按下錄音筆。有人用我的聲音下令清空病房。錄音時間是 02:16，比我簽字早一分鐘。','「你講完才問我，電話另一頭有沒有人。我說有，你就叫我別掛，讓他聽完。」','調查員重播那一分鐘。第一次，有人聽見命令底下那聲「我還在」。','錄音被退成匿名投訴。明晚兩點十六分，電話又會自己撥出去。'],
 ZHOU:['少掉的一格','first_campus_8f','底片上連著兩張空床。中間的齒孔被剪開了，切口和我相機背帶裡那截剛好吻合。','「我替你按的快門。照片裡你正扶他下床。你怕院方認出我，親手剪掉了那格。」','院史館補回那格底片。照片下方多了一行小字，寫著按快門的人。','照片仍然少一格。每次經過展櫃，玻璃裡都有人舉起相機，等我點頭。'],
 CHEN:['只有去程的車','first_campus_2f','094 的回程存根壓著兩道輪痕。背面是我的字：「空車，請勿開門。」','「我在車裡。你聽見我敲窗，就把擔架推回來了。那個病人還在呼吸。」','094 的回程補登了兩名乘客。這次司機等到最後一個人下車才熄火。','094 仍以空車結案。司機每晚停在急診門口，數到兩聲敲窗才開門。']
};
function target(role,e){
 const dest=cases[role][1];
 return e['interview:'+dest]?'second_campus_5f':dest;
}
function source(e){return Object.keys(people).find(z=>e['interview:'+z]);}
function result(e){return e['interview:signed']||e['interview:sealed'];}
export function interviewTopic(zone,role,e){
 if(!cases[role])return null;
 if(!source(e))return '核對'+cases[role][0];
 if(!result(e)&&target(role,e)===zone)return '請對方確認'+cases[role][0];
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
 return (dest.startsWith('second')?'二院':'一院')+dest.slice(-2).toUpperCase()+' '+posts[people[dest][0]][0]+'，找'+people[dest][2]+'核對「'+cases[role][0]+'」';
}
export function interviewEnding(role,e){
 if(!source(e))return '';
 const c=cases[role];
 if(!result(e))return c[0]+'留在我的口袋裡。天亮了，我還沒找到第二個能作證的人。';
 const copy=copyReply(role,e);
 if(copy&&e['interview:sealed'])return '匿名件沒有拆封。調查員只收下了'+copy.name+'。'+copy.epilogue;
 return people[target(role,e)][1]+(e['interview:signed']?'簽了名。'+c[4]:'的名字留在密封袋裡。'+c[5]);
}
export function testimony(role,e){
 if(!source(e))return null;
 const signed=e['interview:signed'];
 const copy=copyReply(role,e);
 if(result(e)&&copy)return {speaker:people[target(role,e)][1],text:(signed?'「我跟著調查員去核對了。':'「你真的沒說出我的名字。他們只查了'+copy.name+'。')+copy.reply+'」'};
 return {speaker:result(e)?people[target(role,e)][1]:'對講機',text:signed?'「我也收到傳喚了。你先別說話，這次換我把那晚的事說完。」':result(e)?'「你答應過不說我的名字。門外的人拿著空白的名冊，一間一間在問。」':'「'+cases[role][0]+'，只有你一個人看過嗎？」對面傳來碎紙機的聲音。'};
}
export function interview(zone,manager,ui,sound,refresh){
 const role=manager.currentIdentity,e=manager.runSave.evidence,c=cases[role];
 const [,name,job,,line]=people[zone];
 const account=zone==='second_campus_5f'?{
   ZHANG:'「我就是許阿福。那天你說先借一晚別人的名字。後來我女兒拿我的名字問了七家醫院。」',
   LI:'「電話那頭是我。你問還有沒有人，我一直說有。你把聽筒擱在桌上，我聽見你拔開筆蓋。」',
   ZHOU:'「是我按的快門。你把相機塞給我，騰出兩隻手抱他。底片上有一角黑的，是我的拇指。」',
   CHEN:'「我在回程的車上敲窗。你問我能不能走。我說能，你就把我的擔架讓給了他。」'
 }[role]:c[3];
 const done=()=>ui.onTerminalClose();
 const say=(...lines)=>ui.showDialogue(lines.map(text=>({speaker:name,text})),done);
 function remember(key,text){
   manager.recordEvidence({id:'interview:'+key,category:'route',milestone:manager.currentRouteStep,visibleText:name+'｜'+c[0]+'｜'+text});
   refresh();
 }
 if(!source(e)){
   sound.playPaperSign();remember(zone,line+c[2]);
   say(c[2]+'\n「還有一個人當時也在。」　'+interviewLead(zone,role,e));return;
 }
 if(zone!==target(role,e)){say(result(e)?'「有人來收走了名冊。你還留著副本吧？」':interviewLead(zone,role,e));return;}
 if(result(e)){
   say(e['interview:signed']?'「別讓他們把我的名字塗掉。我好不容易才敢寫。」':e['copy:original']?'「副本在你手上。把信封留給我吧，我想親手把名字收回來。」':'「我聽見他們拿著空白名冊在問。有副本就不用拆開我的信了。」');
   return;
 }
 function file(publicName){
   const answer=publicName?'「好，把筆給我。萬一明天輪到我消失，你要記得，今晚我站在你面前。」':copyReply(role,e)?'「那就把複寫聯交出去。我在這裡等你回來。」':'「沒有副本，匿名件會被退回。值班室衣櫃或急診備品櫃裡，找找看還有沒有複寫聯。」';
   sound.playPaperSign();remember(publicName?'signed':'sealed',account+answer);say(answer);
 }
 ui.openStoryChoice({title:name+'・'+job+'　／　'+c[0],body:account+'\n「只要我簽字，他們就知道是誰說的。」',conversation:true,primaryText:'請對方具名，連同原件送查',secondaryText:copyReply(role,e)?'用複寫聯核對，保護證人':'保護證人，匿名送件',onPrimary:()=>file(true),onSecondary:()=>file(false)});
}
