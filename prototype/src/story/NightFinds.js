// Each account can be corroborated locally, in either order. No return trip is required.
const pairs={
 first_campus_1f:['誰在學媽媽叫號？','保溫瓶的蓋子壓住志工簿上的水痕，剛好合成一個圓。孩子記得的是一長一短。有人學會了她媽媽的叫法。','請方秀蘭替孩子守住窗口','窗口的麥克風關了。有人在沒插電的喇叭裡叫了第三次。','志工簿證明，領回單上的孩子還沒離開。'],
 first_campus_2f:['誰改過檢傷時間？','手圈的底紙墊在送檢袋上。兩個往回鉤的七，一個有壓痕，另一個沒有。描字的人用的是我的筆。','把描過的時間交給檢傷台','護理師把印表機停下。最後吐出的那張，登記時間是明天。','急診保留了更改前的手寫時間。'],
 first_campus_3f:['同一把鑰匙還了兩次','把磨損的名牌放回借用簿。第二筆還匙簽名下方沒壓痕，簽名的人沒寫過這一頁。','把兩次簽名都交給王世榮','對講機裡，警衛問：「那站在我面前要我銷掉第一筆的，是誰？」','備鑰簿證明，有人代替當班者簽名。'],
 first_campus_4f:['這條線早就剪斷了','巡房夾頁裡的線頭正好接上失物匣的呼叫線。喇叭沒有響，牆內卻敲了兩下。','請林婉真留下剪線的原始紀錄','她把紙夾進交班簿。「好。現在誰也不能說，是空床在叫我。」','剪線後仍有病人在隔牆求救。'],
 first_campus_8f:['第三十六格','底片的缺口嵌回交接袋。照片裡那隻扶病人起來的手，下一格卻在替他蓋離院章。','請謝玉琴把最後一格也洗出來','她把底片掛起來等水乾。我轉過身，晾衣繩上又多了一格。','最後一格底片留下了代蓋印章的手。'],
 second_campus_1f:['傘下的人','名條的水印沿著門房紀錄暈開。簽收人寫的是床號。另一頭明明進了五樓，這裡卻蓋著已離院。','請守衛封存門房原簿','他將簿子鎖好。一柄濕透的傘慢慢從桌底撐開。','門房保留了病人被錯記離院的原簿。'],
 second_campus_2f:['留住右聲道','斷帶上的時間正好接上交接磁帶。左邊宣讀轉出，右邊病人還在按鈴。','保留兩邊的原音','播音停止。右耳還聽得到一個人，正小心翼翼地把耳機摘下來。','同時錄下的鈴聲推翻了轉出紀錄。'],
 second_campus_5f:['紙船能載幾個人？','兩半紙船拼在一起，船底是一份轉送聯。第二個簽名一直藏在折痕裡。','請許阿福替我保管這艘船','「我記得這條摺痕。」他把船放到枕邊。「是我女兒教你摺的。」','轉送聯的另一半證明，簽名時病人尚未離床。'],
 second_campus_4f_story:['兩個人的床號','借床簽收聯壓在空白床卡上，燈下透出兩行名字。','留下兩個人的姓名','床邊的呼吸聲分成兩道。','第二張床卡保留了被覆寫的名字。'],
 second_campus_std:['陪病證的缺角','證件的缺角正好嵌進那張留言。門從來沒有開過。','把缺角留給陪病的人','門縫下的紙被輕輕抽走了。','陪病人證明離院時門還鎖著。'],
 clinic:['藍杯上的缺口','04:26 的會診附頁，04:32 的退藥單。同一個缺口、同一隻左手。病人「昨天」就出院了，今天清晨還有誰敲著杯沿？','把兩張單據的副本留給他的母親','她說：「我就知道。他只有想喝水才敲兩下。」這一次，她把杯子放回桌上，騰出雙手接過紙。','會診與退藥兩份原件證明，404 在離院日期之後仍在院內。']
};
export function leadForRoom(zone,e){
 if(zone==='phantom_6f'&&!e['found:phantom_6f'])return '看看電梯邊失物匣，安妮的示範手環上有誰的名字？';
 if(zone==='b1_dispatch_hub'&&!e['found:b1_dispatch_hub'])return '翻開失物匣裡的車次聯，找最後一班車的乘客';
 if(zone==='b2_archive'){
   if(!e['found:b2_archive'])return e['found:phantom_6f']?'入口失物匣，查誰領了安妮的手環':'查看入口失物匣裡的代領存根';
   if(!e['archive:copy']||!e['archive:stamp'])return e['archive:copy']?'覆核室裡，看看哪一枚章缺了角':e['archive:stamp']?'覆核室裡，把複寫紙翻起來':'覆核室兩側的底聯和印章，可以證明什麼？';
 }
 if(zone==='first_campus_1f'&&!e['linked:clinic']){
   if(e.CLINIC_RX&&e.CLINIC_CHART)return '回藥局或診間黃牌下，比對兩份單據';
   if(e.CLINIC_RX)return '去門診診間黃牌下，找藍杯的會診附頁';
   if(e.CLINIC_CHART)return '去藥局黃牌下，找藍杯的退藥單';
   if(!e['found:'+zone]&&!e['stairs:'+zone])return '藥局和診間的黃牌下，誰留下了同一只藍杯？';
 }
 if(!pairs[zone]||e['linked:'+zone])return '';
 if(e['stairs:'+zone]&&e['found:'+zone])return '在梯廳或失物匣比對兩份留件';
 if(e['stairs:'+zone])return '拿夜巡留件去對照電梯廳的失物匣';
 if(e['found:'+zone])return '看看安全梯裡紅標的夜巡留件，找出失物的來歷';
 return '安全梯裡的夜巡留件，和失物匣有什麼關係？';
}
export function roomCase(id,zone,e){
 const clinic=id==='CLINIC_RX'||id==='CLINIC_CHART';
 const key=clinic?'clinic':zone;
 if(!pairs[key]||e['linked:'+key]||e['archive:verdict'])return;
 const ready=clinic?e.CLINIC_RX&&e.CLINIC_CHART:e['stairs:'+zone]&&e['found:'+zone];
 if(!ready)return;
 const [title,body,action,reply,fact]=pairs[key];
 return {key,title,body,action,reply,fact};
}
export function settleCase(manager,caseFile,share){
 const {key,title,action,reply,fact}=caseFile;
 const text=share?reply:'我把兩張紙封在一起，沒有留下知情人的名字。封口處，慢慢浮出我的指印。';
 manager.recordEvidence({id:'linked:'+key,category:share?'witness':'private',milestone:manager.currentRouteStep,
   visibleText:title+'　'+(share?action:'不公開，封存原件')+'。'+text+'　'+fact});
 return text;
}
export function submittedFinds(e){
 return Object.keys(pairs).filter(key=>e['linked:'+key]?.category==='witness').map(key=>pairs[key][4]);
}
