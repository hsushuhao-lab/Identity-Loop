import {people} from './NightInterviews.js';
import {files} from './WardTape.js';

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
export function conversation(zone,run){
 const [id,name,job,,opening]=people[zone],e=run.evidence;
 const [file,detail,trust,closed]=accounts[id];
 const ally=e['ally:'+id],refused=e['silence:'+id],item=files[file][0];
 const hasFile=e['4b:'+file],done=run.wardTape?.stage==='done';
 const options=[['談今晚的名冊與證物','case']];
 if(!ally&&!refused)options.push(['聽他說完舊 404 的事','ask']);
 if(!ally&&hasFile)options.push(['出示「'+item+'」的原件，請他核對','ally']);
 if(!ally&&!refused&&done&&!hasFile)options.push(['播放小滿留下的交班錄音','ask']);
 options.push(['先讓對方休息','leave']);
 const state=ally?'願意作證':refused?'有所保留':'初次問話';
 return {id,name,job,opening:ally?(done?'「那一晚的事，我會親口說給調查員聽。」':trust):refused?closed:opening,options,state,detail,trust,closed,item};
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
