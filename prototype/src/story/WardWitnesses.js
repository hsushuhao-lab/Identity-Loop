import {people} from './NightInterviews.js';
import {lostProperty} from '../art/LostProperty.js';

export const clinicStaff={
 pharmacist:{name:'何素芬',job:'門診藥師',color:0xe1e5d9,z:-4,
   opening:'「這包藥我退回去三次了。每次拉開抽屜，它又回到最上面。」',
   ask:'「那孩子踮著腳，把下巴擱在這裡。她問我能不能裝一點熱水。後來她把瓶子忘在大廳。你看過電梯旁的失物匣嗎？」',
   found:'「這道凹痕是我摔的。八點十分，我給她裝水時，已經過了末診。你看，退藥單背面有她用瓶蓋畫的圈。」\n何素芬在圈旁寫下 20:10，蓋上私章。'},
 outpatient:{name:'羅明遠',job:'門診醫師',color:0xb2c8cb,z:4,
   opening:'「孩子坐在門外數燈。數到第十七盞，她問我，哪盞是媽媽的？」',
   ask:'「我把『隨母離院』蓋在病歷上，沒親眼看她們出去。門外一直有人對著杯口吹氣。大廳失物匣裡，有一只保溫瓶嗎？」',
   found:'「七點五十，我蓋了離院章。後來她拿杯蓋來，讓我幫她刻 017。她說爸媽都用一樣的暗號，一長一短。」\n羅明遠劃掉「19:50 隨母離院」，改寫「末診後仍在候診」。'}
};
const responses={
 clerk:'「那孩子一直攥著瓶蓋。你去問門診醫師和藥師，把他們寫的時間帶來，我才能改領回單。」',
 er:'「這兩個針孔是我用別針戳的。我把撕下來的手圈釘在急診原件上。只要還在，誰都不能說沒收過他。」',
 cleaner:'「那點綠色是查哨箱的漆。那天我去還備鑰，有人從裡面接過去。那個箱子只有我兩個巴掌大。」',
 lin:'「三圈膠布。是我纏的。拔掉它以後，我聽見他在耳機裡問，現在能不能把手放下來了。」',
 history:'「這格是我剪的。原本想藏起拍照的人，後來看清楚了，拿相機的那雙手是從我們中間伸出來的。」',
 watch:'「她明明拿走傘了。我追出去才發現，雨裡站著她女兒，手裡也撐著同一把傘。」',
 patient:'「船底還有一層。你撥開看，是我女兒的字。她每來一次就摺一艘，我怕哪天數錯了，說她沒來過。」'
};
const both=e=>e['clinic:pharmacist']&&e['clinic:outpatient'];
export function clinicConversation(id,e){
 const staff=clinicStaff[id];
 const options=e['clinic:'+id]?[]:[['問最後一次看見孩子的時間','ask']];
 if(e['found:first_campus_1f']&&!e['clinic:'+id])options.push(['出示幼童保溫瓶，核對時間','found']);
 options.push(['結束交談','leave']);
 const next=both(e)?'兩份時間都已核對。去批價櫃台 02 窗口找方秀蘭更正領回單。':
   id==='pharmacist'?'另一側的門診診間還有一本病歷。':'另一側的門診藥局還有退藥單。';
 return {...staff,options,opening:e['clinic:'+id]?staff.found+'\n'+next:staff.opening};
}
export function showBottle(id,manager){
 const key='clinic:'+id,e=manager.runSave.evidence;
 if(!e['found:first_campus_1f']||e[key])return;
 const {name,found}=clinicStaff[id];
 manager.recordEvidence({id:key,category:'route',milestone:manager.currentRouteStep,visibleText:name+'　'+found});
}


export const files={
 cooler:['配藥室交還窗','停電處理單　2018.10.13','02:30 斷電，備援遲了近四十分鐘。三袋無標籤液體由林主任寄放。03:00 少一袋。\n\n夾在門縫的便條　「小滿，別進去。關好門，從外側把退藥盤拉出來。我留了片酒精棉。」'],
 lift:['封存貨梯・檢修龕','MH-2018-09　封存影格','02:15　B2 → 四樓病房。值班三十六小時的綠衣醫師扶著牆。兩個藍衣人走過他，玻璃裡只有一個。藍制服在 2015 年就停用了。\n\n通話鍵下面，有個能保留原音的凹槽。'],
 news:['夜間家屬留言處','地方晚報　2018.10.14　09:42 撤稿前存檔','赤腳的母親闖進急診。她說兒子昏迷，連水都不能喝，怎麼會自己出院？院方出示林主任簽字的單據。四小時後，整篇報導被撤下。\n\n剪報背面有家屬留言分機。']
};
// The same details can be learned from people or from the room itself.
const accounts={
 clerk:['news','「那位媽媽繳了兩次住院費。一次用現金，一次把戒指放在我桌上。她說，這樣你們總不能說他回家了吧。」','收據背面有家屬留言分機。妳讓她自己講，別替她填那句出院。','我會把兩筆帳留在窗裡。你別再說是我收的錢。'],
 er:['news','「病人還插著管。我問他聽不聽得見，他左手扣了我兩下。病歷上那時他已經回家兩小時了。」','家屬電話我還記得。把錄音交來，我認得他敲的節奏。','我可以給你床號。那雙手的事，我沒說過。'],
 cleaner:['cooler','「那天病床上都是泥。我把床單換了。第二次掀開，底下乾乾淨淨，泥卻全到我鞋子裡了。」','別推門。退藥盤往外拉，裡面有小滿要的東西。','好，我只簽我拖過地。那扇門後面我什麼都沒看見。'],
 lin:['cooler','「她把耳機借給我的時候，還特別替我擦了耳塞。我到現在都沒還她。」','是我留下的酒精棉。門外退藥盤，拉到底。我陪你聽完錄音。','你要找誰負責，我就只能給你看交班表了。'],
 history:['lift','「兩個人走出貨梯。看玻璃。只有一個人照得出來。你猜我為什麼不敢洗第二張？」','把通話鍵下的凹槽按住。它會另存原音，院史室拿得到。','這張底片你可以拿。你從來沒在這裡見過我。'],
 watch:['lift','「我在樓下數鞋子。上去兩雙，回來三雙。一雙套在手上，從門下面摸出來。」','通話鍵底下有個凹槽。留下原音，我替你聽另一端。','監視器那晚壞了。要我報告，我只會寫這一行。'],
 patient:['news','「我睡在隔壁。他媽媽只要把杯把轉向左邊，他就知道是她來了。不用睜眼。」','家屬留言分機還通。你幫她把這句話錄下來，好不好？','不要寫我的床號。他們會把我也移出去。']
};
const backup={
 clerk:['批價存根','我把兩筆收據都攤在窗口。帳號只差一格，收費時間卻在出院之後。'],
 er:['急診紀錄','我找到那張護送紀錄。左手有反應，旁邊還有我畫的兩個點。'],
 cleaner:['污衣交收簿','那條床單沒燒掉。我翻到交收簿，退回原因寫的是「病床還有人」。'],
 lin:['交班錄音','我還了她的耳機。左邊壞的那一耳，剛才清楚叫了我一聲婉真。'],
 history:['貨梯底片','我把兩格底片疊起來了。藍衣下面，是一張早就作廢的員工證。'],
 watch:['貨梯原音','我把貨梯的原音接上來了。第三雙鞋子停下來以後，有人喊了聲媽。'],
 patient:['隔床口供','我記得他敲了幾下。你聽。兩下。隔了這麼多年，他還是聽得懂。']
};
export function backupVoice(t){
 if(!t?.partner)return null;
 const [,name]=Object.values(people).find(([id])=>id===t.partner);
 const [item,text]=backup[t.partner];
 return {speaker:name+'・'+item,text:'「'+text+'」'};
}
export function conversation(zone,run){
 const [id,name,job,,opening]=people[zone],e=run.evidence;
 const [file,detail,trust,closed]=accounts[id];
 const annie=e['rule:annie'],trail=e['rule:trail'];
 const sighting=id==='cleaner'&&trail?(trail.category==='witness'?'「剛才背對著走的那雙鞋？我把鞋底擦乾了，裡面還在下雨。」':'「我擦了三次，你那張臉還印在地上。別再順著腳印走了。」')
   :id==='lin'&&annie?(annie.category==='witness'?'「把掌印收好。別讓人替你送到樓下。我接過兩次，每次打開都只剩白紙。」':'「安妮學會了你的姓。剛才我叫你，儲藏室裡先答了一聲。」')
   :id==='history'&&e['rule:glass']&&!annie?'「別用手擦。當年我們把三樓那具教學人偶的手攤開，玻璃上的印子才消失。」':'';

 const ally=e['ally:'+id],refused=e['silence:'+id],item=files[file][0];
 const hasFile=e['4b:'+file],done=run.wardTape?.stage==='done';
 const options=[['談今晚的名冊與證物','case']];
 const checked=id==='clerk'&&both(e);
 const found=checked?'「19:50 離院，20:10 卻還在裝水。這二十分鐘裡，誰替她簽了已領回？」\n方秀蘭抽出領回單，把簽名推到我眼前。「這次我來更正。你別再替她簽。」':responses[id];
 if(e['found:'+zone])options.push([checked?'攤開末診病歷和退藥單，請她更正':'出示失物匣裡的'+lostProperty[zone][0],'found']);
 if(!ally&&!refused)options.push([done?'拿出小滿的守則，問起舊 404':'聽完舊 404 的事','ask']);
 if(!ally&&hasFile)options.push(['出示「'+item+'」的原件，當面核對','ally']);
 const canCall=done&&!run.wardTape.partner&&!run.b2Entered;
 const call=['委託'+name+'把「'+backup[id][0]+'」送到 B2（限一人）','call'];
 if(ally&&canCall)options.push(call);
 options.push(['先讓對方休息','leave']);
 const state=run.wardTape?.partner===id?'B2 接應人':ally?'願意作證':refused?'有所保留':'夜班訪談';
 return {id,name,job,opening:sighting||(ally?(done?'「那一晚的事，我會親口說給調查員聽。」':trust):refused?closed:opening),options,state,detail,trust,closed,item,canCall,call,found,canVouch:!ally&&(id!=='clerk'||checked)};
}
export function settleWitness(person,answer,manager){
 const ally=answer==='ally';
 const line=ally?person.trust:person.closed;
 manager.recordEvidence({id:(ally?'ally:':'silence:')+person.id,category:'route',milestone:manager.currentRouteStep,visibleText:person.name+'　'+line});
 return line;
}
export function arrivalMode(seed,index,scares){
 const n=(seed>>>(index*3))&7;
 return n<3?'fixed':n<6||!scares?'late':'startle';
}
