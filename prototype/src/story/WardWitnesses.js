import {people} from './NightInterviews.js';

export const clinicStaff={
 pharmacist:{name:'何素芬',job:'門診藥師',color:0xe1e5d9,at:[23.4,-3.78,Math.PI/2],
   opening:'「今晚有幾張處方是手寫的。藥都領走了，開的人電腦裡查不到。」',
   ask:'「那孩子來裝過熱水。她說爸爸在院裡修東西，修好就來接她。後來瓶子忘在大廳了，在電梯旁的失物匣裡。」',
   found:'「這個瓶子我裝過水，晚上八點十分。那時候急診在廣播，找『不詳男』的家屬。她聽見了，沒有站起來。」\n何素芬在領回單旁邊寫下 20:10，蓋了章。'},
 outpatient:{name:'羅明遠',job:'門診醫師',color:0xdedfd2,at:[6.62,-16.42,-1.95], // in 05, by the desk, turned to the door
   opening:'「有個孩子坐在門外寫功課。我問她等誰，她說等爸爸下班。」',
   ask:'「單子上寫她已經被接走了。我沒有看見誰來接。大廳的失物匣裡有一只保溫瓶，你拿來，我認得。」',
   found:'「蓋子上的 017 是我幫她刻的，七點五十分。她說爸爸有暗號，一長一短，聽見了才可以跟人走。」\n羅明遠在領回單上寫：「末診以後，孩子還在候診。」'}
};
const both=e=>e['clinic:pharmacist']&&e['clinic:outpatient'];
export function clinicConversation(id,e){
 const staff=clinicStaff[id];
 // What they saw of the child is said at once, not behind a second question.
 const options=[];
 if(e['found:first_campus_1f']&&!e['clinic:'+id])options.push(['拿出保溫瓶，核對時間','found']);
 options.push(['結束交談','leave']);
 const next=both(e)?'兩個時間都對過了。去批價櫃台 02 窗口找方秀蘭改領回單。':
   id==='pharmacist'?'門診醫師羅明遠也看過她，在門診診間那一排，05 號。':'藥師何素芬也看過她，在候診區走到底的藥局。';
 return {...staff,options,opening:e['clinic:'+id]?staff.found+'\n'+next:staff.opening+'\n'+staff.ask};
}
export function showBottle(id,manager){
 const key='clinic:'+id,e=manager.runSave.evidence;
 if(!e['found:first_campus_1f']||e[key])return;
 const {name,found}=clinicStaff[id];
 manager.recordEvidence({id:key,category:'route',milestone:manager.currentRouteStep,visibleText:name+'　'+found});
}

// Whoever promised to speak for the player in an earlier version of the shift still does.
export function backupVoice(t){
 if(!t?.partner)return null;
 const person=Object.values(people).find(([id])=>id===t.partner);
 return person?{speaker:person[1],text:'「我照約定打來了。紙上寫他不在，我看見他在。」'}:null;
}
export function conversation(zone,run){
 const [id,name,job,,opening]=people[zone],e=run.evidence;
 const annie=e['rule:annie'],trail=e['rule:trail'];
 const sighting=id==='cleaner'&&trail?(trail.category==='witness'?'「剛才背對著走的那雙鞋？我把鞋底擦乾了，裡面還在滴水。」':'「我擦了三次，你那張臉還印在地上。別再順著腳印走了。」')
   :id==='lin'&&annie?(annie.category==='witness'?'「把掌印收好。別讓人替你送到樓下。我接過兩次，每次打開都只剩白紙。」':'「安妮學會了你的姓。剛才我叫你，儲藏室裡先答了一聲。」')
   :id==='history'&&e['rule:glass']&&!annie?'「別用手擦。當年我們把三樓那具教學人偶的手攤開，玻璃上的印子才消失。」':'';
 const ally=e['ally:'+id];
 const options=[['談今晚的名冊與證物','case']];
 const checked=id==='clerk'&&both(e);
 const found=checked?'「七點五十還在候診，八點十分還在裝水。那這張『已接回』，是誰簽的？」\n方秀蘭劃掉「已接回」，在旁邊寫上「仍在等」。'
   :'「單子寫她被接走了，簽的是『值班醫師』，沒有名字。你去問藥師和門診醫師，醫師在 05 診間。把他們看見她的時間帶來，我才能改。」';
 if(id==='clerk'&&e['found:'+zone])options.push([checked?'拿出兩個時間，請她改領回單':'拿出失物匣裡的保溫瓶','found']);
 options.push(['先讓對方休息','leave']);
 const state=run.wardTape?.partner===id?'B2 接應人':ally?'願意作證':'夜班訪談';
 return {id,name,job,opening:sighting||opening,options,state,found};
}
export function arrivalMode(seed,index,scares){
 const n=(seed>>>(index*3))&7;
 return n<3?'fixed':n<6||!scares?'late':'startle';
}
