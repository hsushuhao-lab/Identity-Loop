import {porterAccount} from './NightPorter.js';
import {galleryCarbon,ruleTestimony} from './HospitalRules.js';
import {submittedFinds} from './NightFinds.js';
import {files,backupVoice} from './WardWitnesses.js';

// Keep the original storage key so a witness entrusted to the player survives an update.
export const rules=[
 '依病床巡房表走。聽見點滴架空轉，先認清身旁的病人，別追著聲音走。',
 '看清楚呼叫燈。綠色是今天的床號，紅色「404」是早已拆掉的舊線。別回話，留下呼吸聲再切斷。',
 '408C 要水時，敲杯沿二短一長。404 也認得這個暗號。牆裡回敲第四聲，立刻把杯子倒扣。',
 '停用貨梯只看倒影。綠衣遞溫水，藍衣扣上門閂、熄屏、低下頭。',
 '碎花衫的媽媽問起兒子，院方要我們說「昨天已出院」。小滿把這行劃掉，旁邊寫著「先聽她說」。',
 '配藥室的冰箱一停，關門。別去碰沒有標籤的袋子。棉片在外側退藥盤。',
 '林主任「休長假」。他遞來的出院單，先看底聯，別在空格上簽名。',
 '住院欄多出紅字，先留底。用酒精棉片擦，板擦只會把名字抹得更深。'
];
const comparison={
 ZHANG:['比對腕帶上的墨印','出院聯說床已清空。腕帶內側的指印還是濕的。','四下，停，再九下。我找了一晚的敲牆人。409-A 的約束紀錄寫著：帶子留了長度，左手搆得到牆。'],
 LI:['比對覆核章的時間','完成章比簽名邀請早了一分鐘。我竟認得那枚倒著蓋的章。','行政室的班表和文史館的底聯都在這裡。同一格寫過兩個名字，正本上留下的那個，墨色比較新。'],
 ZHOU:['用底片對照門玻璃','底片上兩件白袍，門上的倒影只有一件。按快門的人站在我的位置。','那卷底片的最後一張照片，拍的是公告欄。班表上有一格改過。玻璃反光裡的手腕，戴著我今晚這支錶。'],
 CHEN:['把車次聯和心跳紙帶疊在一起','那張寫著「空車」的返程聯，背面壓著一段心跳。','B1 送來車次 094 的原簿。23:55 到一院，車上一人，回程欄是空的。灰邊證件後來在天橋刷了四次。最後一次，沒有下橋的紀錄。']
};

const stops=[
 ['ring','護理站的呼叫燈',['IDENTITY_4F_NURSE_STATION','WARD_CALL_QL32','night-station:ward']],
 ['mother','408C 病人或床牌',['408C_BED_PLAQUE','408C_PATIENT']],
 ['order','409 門上的封條',['BED33_409_SEALED']],
 ['board','護理站的床位板或工作車',['BED33_BOARD','IDENTITY_4F_CLINICAL_CART']]
];
export function wardLead(run){
 const e=run.evidence;
 if(run.runEnded||run.b2Entered||e['archive:verdict']||run.wardTape?.stage==='done'||e['4b:tape'])return;
 const step=stops.find(([id])=>!e['4b:'+id]);
 if(!step)return;
 return {stop:step[0],text:step[1]+'・'+({
   ring:'舊線錄音',mother:'床邊的敲擊聲',order:'林主任的底聯',board:'多出來的名字'
 })[step[0]],targets:step[2]};
}
export function wardStop(run,item){
 const lead=wardLead(run);
 if(lead&&(lead.targets.includes(item?.id)||(lead.stop==='order'&&item?.doorId==='room_409')))return lead.stop;
}
export function breaksWardRule(change){
 return !!(change.answered||change.signed||change.smear||change.wrong||change.bag||change.mother==='denied');
}

// The cup is optional. It only changes testimony, never a task or an access flag.
export function answerCup(manager,tones){
 if(tones.join(',')!=='short,short,long')return false;
 const run=manager.runSave;
 if(!run.evidence['4b:cup']){
   manager.recordEvidence({id:'4b:cup',category:'witness',milestone:manager.currentRouteStep,
     visibleText:'我敲了二短一長。第四聲從牆裡傳來。我倒扣杯子，杯底刻著「404」。'});
 }
 return true;
}
export function wardScene(stop,run){
 const t=run.wardTape||{},e=run.evidence,role=run.currentIdentity;
 const choice=(label,change)=>[label,change];
 const scene=(place,title,body,options,sound='playPaperSign')=>({place,title,body,options,sound});
 const blue=!!(run.runSeed&128);
 switch(stop){
 case 'ring':return scene('護理站','一盞拆掉的呼叫燈','林婉真從抽屜拿出一張泛黃的守則。「小滿也坐過這個位子。她把這張紙留給下一班，自己卻沒等到交班。」\n綠燈是 408C。旁邊一個沒有按鍵的孔也亮了，紅字顯示 404。裡面有人吸了一口氣。',[
   choice('按住錄音鍵，切斷舊線',{audio:true}),choice('「哪一床需要我？」',{answered:true})],'playIntercomBurst');
 case 'mother':return scene('408C 床邊','「他今天能喝水了嗎？」',(t.answered?'我剛才那句問話從床底下傳了出來。':t.audio?'錄音裡多了兩聲敲擊。':'')+'玻璃上映出家屬室的長椅。一個赤腳的婦人從倒影裡遞出搪瓷杯，碎花衫的袖口都是泥。\n408C 搖頭。「她找以前住 404 的孩子。他要水的時候，左手會敲兩下短音，再拖一聲長的。醫師，你再聽，隔壁敲牆的是另一個人。」',[
   choice('把杯把轉向左邊，請她留下想說的話',{mother:'voice'}),
   choice('照院方的說法，告訴她昨天已出院',{mother:'denied'}),
   ...(e['4b:news']||e['linked:clinic']?.category==='witness'||e['ally:clerk']||e['ally:er']||e['ally:patient']?[choice('拿出家屬分機，讓她聽兩聲敲擊',{mother:'call',family:true})]:[])],'playGlassTaps');
 case 'order':return scene('409 封條外','「就差你的名字。」',(t.mother==='denied'?'婦人說：「昨天你也這樣講。」':t.mother==='call'?'婦人按住聽筒。杯沿清脆地響了兩下。牆後的人還在使勁敲。':'她摸著杯把說：「媽在門口等，不急。」')+'\n輪子沿牆滾過。白袍從身後伸出一張空白出院單，胸牌上是休假的林主任。封條上方有一張舊底聯。',[
   choice(comparison[role][0],{trace:true}),
   choice('退三步。只說筆沒水，拒絕副署',{refused:true}),
   choice('替他在空白出院單上副署',{signed:true})],'playTrolleyWheelPass');
 case 'board':{
   const swab=t.swab||t.water||e['ally:lin']||e['ally:cleaner'];
   return scene('工作車旁','住院欄　／　葉小滿',(t.trace?comparison[role][1]:t.signed?'我才放下筆，那張空白單就填滿了「自動出院」。':'白袍沒動。那支筆在空中寫完了我的姓。')+'\n林婉真按住我的手。「2018 年，小滿拒簽 404 的假出院單。天亮前，她就被寫成住院病人。今晚，系統又拿出同一張空白單。這次填的是 409-A。」\n白板浮出小滿的名字。'+(swab?'手裡還有一片酒精棉。':'車上只剩板擦。前廳配藥室的退藥盤還能找到棉片。'),[
    ...(swab?[choice('留底，用酒精棉片擦掉名字',{print:true,erased:true})]:[]),
    choice('拓下紅字，保留原跡',{print:true}),
    choice('用板擦抹掉名字',{smear:true})]);
 }
 case 'lift':return scene('封存貨梯',blue?'玻璃映出一截藍袖':'有人穿著綠色手術服',files.lift[2]+'\n小滿寫在鏡框上：「綠衣遞溫水，藍衣扣閂、熄屏、低頭。」現在，門明明封著。倒影裡的人卻一步步朝我走來。',[
   choice('扣上門閂、熄屏、蹲低',{wrong:!blue,audio:blue||!!t.audio}),
   choice('把溫水放在門邊',{wrong:blue,water:!blue})],'playElevatorChime');
 case 'cooler':return scene('配藥室','冰箱忽然安靜了',files.cooler[2]+'\n玻璃裡多出了一袋沒有標籤的鹽水。',[
   choice('關門，從外側拉出退藥盤',{swab:true}),
   choice('移開鹽水袋，拿走棉片',{swab:true,bag:true})]);
 case 'news':return scene('家屬留言處','撤稿前的剪報',files.news[2],[
   choice('抄下分機，保留剪報',{news:true}),choice('把剪報翻面，留下回電方式',{news:true,family:true})]);
 }
}
export function recordStop(manager,stop,choice){
 const run=manager.runSave,t=run.wardTape??={};
 const [label,change]=choice;
 Object.assign(t,change);
 if(stop==='board')t.stage='done';
 if(stop==='cooler'&&t.print&&!t.smear)t.erased=true;
 const text=({ring:t.answered?'我說過的話，又被說了一遍。':'呼吸聲裡夾著兩下敲擊。',
   mother:t.mother==='denied'?'她沒走，仍在等孩子。':'她要我記得杯把朝左。',
   order:t.trace?comparison[manager.currentIdentity][1]:t.signed?'紙上浮出「自動出院」。':'筆尖折了。',
   board:t.erased?'墨水淡了，紙上還留著字。':t.smear?'紅字滲到背面。':'拓印留在我的口袋。',
   lift:t.wrong?'門裡有了我自己的倒影，背對著我。':t.water?'杯子空了。杯底壓著一片酒精棉，封口寫著「白板」。':'腳步聲停了，門仍然封著。',
   cooler:t.bag?'玻璃裡多了一隻手。':t.erased?'林婉真拿著棉片把名字擦掉了。':'退藥盤裡果然有棉片。',news:'聯絡分機已抄在剪報背面。'})[stop];
 manager.recordEvidence({id:'4b:'+stop,category:'route',milestone:manager.currentRouteStep,
   visibleText:(files[stop]?files[stop][0]+'　'+files[stop][2]+'\n':'')+label+'。'+text});
 return text;
}
export function reviewDossier(run){
 const t=run.wardTape||{},e=run.evidence;
 const carbon=e['archive:copy'],stamp=e['archive:stamp'];
 const testimony=backupVoice(t);
 const discoveries=submittedFinds(e);
 const ward=t.stage==='done';
 const facts=[
   ward?'1998 年的火災名冊，和 2018 年四樓 404 的出院單，相隔二十年。兩次都是先蓋「離院」，再抹掉還在裡面的人。':'1998 年火災當晚，離院名冊上有一排相同的時間。簽收的那一欄，從頭到尾沒有人簽。',
   ward&&'火災罹難名冊上有林婉真。二十年後，小滿在交班簿寫：「每天早上，林學姊都從同一段錄音裡來接班。今晚她問我累不累。錄音裡沒有這句。」',
   comparison[run.currentIdentity][2],
   (ward||t.signed||t.trace||t.refused)&&'人事密件　林主任上月已死。所謂「休長假」只是一句交代給新人的話。',
   e['found:b2_archive']&&(e['found:phantom_6f']?'我把六樓手環扣在領回存根的空格上。安妮是示範人偶，代領人卻是我。領回時間，正是今晚我進這裡的那一刻。':'代領欄全是我的筆跡。最後一張的「本人」空格，等的是我的名字。'),
   e['4b:home404']?.visibleText,
   e['4b:cup']&&'杯底的床號是 404。母親在離院時間旁畫了三筆，兩短一長。「那時他還在跟我要水。」',
   porterAccount(e),
   galleryCarbon(e),
   ruleTestimony(e),
   ...discoveries.map(line=>'院內送達　'+line),
   carbon&&'底聯證明，火災那晚被劃掉的人還在院內。',
   stamp&&'移交簿上的出院章，和離院名冊右下角缺了同一小塊。',
   t.signed&&'副署是我的筆跡。今晚我也替空白單背過書。',
   testimony&&testimony.speaker+'已送達。',
   t.family&&'家屬還守在分機另一端。'
 ];
 const corroborated=Boolean(e['rule:annie']?.category==='witness'||discoveries.length||(carbon&&stamp)||testimony||t.family||(t.audio&&t.trace&&!t.signed));
 return {body:facts.filter(Boolean).join('\n'),corroborated};
}
export function fileReview(manager,send){
 const t=manager.runSave.wardTape??={};
 t.send=send;
 t.reopened=send&&reviewDossier(manager.runSave).corroborated;
 const family=manager.runSave.evidence['linked:clinic']?.category==='witness'?'母親在藥局和診間兩張副本上圈出同一個缺口。「這是我兒子的杯子。」':'';
 const linked=t.stage==='done'||family;
 const message=t.reopened?family+(linked?'兩案併查。':'名冊已送交複查。')+'家屬收到蓋有收件時間的副本。':send?'家屬收到單據。旁證不足，院方仍以自動出院結案。':(t.stage==='done'?'小滿的真名已遮去。':'證人的姓名已封存。')+'底聯由你保管，院方尚未重啟調查。';
 manager.recordEvidence({id:'archive:verdict',category:'route',milestone:'B2',visibleText:message});
 return message;
}
function wristband(run){
 return run.evidence['found:phantom_6f']&&run.evidence['found:b2_archive']?'早班的人在安妮手腕上發現了一只新手環。上面寫著我剛選的名字。':'';
}
export function archiveEnding(run){
 return wardOutcome(run)?.ending||wristband(run)+(run.evidence['archive:verdict']?.visibleText||'');
}
export function wardOutcome(run){
 const t=run.wardTape;
 if(t?.stage!=='done')return null;
 const backup=backupVoice(t);
 const danger=t.wrong||t.bag||t.answered||t.mother==='search';
 const reply=t.mother==='denied'?'你也說他昨天出院。那麼這兩下敲擊，是從哪裡來的？':t.mother==='call'||t.mother==='voice'?'謝謝你把杯把轉了回來。他還肯回答我。':'我把能找到的底聯都帶來了。請你把兩個年份放在一起看。';
 const verdict=run.evidence['archive:verdict']?.visibleText||(t.send?'家屬收到了原件。':'原件留在 409-A 的封袋裡。');
 return {
   speaker:t.mother?'家屬留言・404':'林婉真',reply,backup,
   guard:danger?'樓下多了一個人，用你的聲音報床號。別回話。':'四樓的家屬來過。她說這一次，別讓電梯空著回去。',
   ending:wristband(run)+(backup?backup.speaker+'已歸檔。':'')+verdict+(t.erased?(danger?'住院欄空了。打卡鐘卻印了兩張小滿的卡。':'林婉真擦乾白板，終於聽見小滿打下班卡的聲音。'):t.smear?'紅字擦不乾淨。換班的人說，空床上有人呼吸。':'天亮了，葉小滿仍是住院欄裡唯一沒有床號的人。')
 };
}
