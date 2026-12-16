import {people} from './NightInterviews.js';


export const files={
 cooler:['配藥室交還窗','停電處理單　2018.10.13','02:30 斷電，備援遲了近四十分鐘。三袋無標籤液體由林主任寄放。03:00 少一袋。\n\n夾在門縫的便條　「小滿，別進去。關好門，從外側把退藥盤拉出來。我留了片酒精棉。」'],
 lift:['封存貨梯・檢修龕','MH-2018-4B-09　封存影格','02:15　B2 → 舊四樓。值班三十六小時的綠衣醫師扶著牆。兩個藍衣人走過他，玻璃裡只有一個。藍制服在 2015 年就停用了。\n\n通話鍵下面，有個能保留原音的凹槽。'],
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
 const ally=e['ally:'+id],refused=e['silence:'+id],item=files[file][0];
 const hasFile=e['4b:'+file],done=run.wardTape?.stage==='done';
 const options=[['談今晚的名冊與證物','case']];
 if(!ally&&!refused)options.push([done?'播放小滿的錄音，問起舊 404':'聽完舊 404 的事','ask']);
 if(!ally&&hasFile)options.push(['出示「'+item+'」的原件，當面核對','ally']);
 const canCall=done&&!run.wardTape.partner&&!run.b2Entered;
 const call=['委託'+name+'把「'+backup[id][0]+'」送到 B2（限一人）','call'];
 if(ally&&canCall)options.push(call);
 options.push(['先讓對方休息','leave']);
 const state=run.wardTape?.partner===id?'B2 接應人':ally?'願意作證':refused?'有所保留':'夜班訪談';
 return {id,name,job,opening:ally?(done?'「那一晚的事，我會親口說給調查員聽。」':trust):refused?closed:opening,options,state,detail,trust,closed,item,canCall,call};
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
