import {files,backupVoice} from './WardWitnesses.js';

export const rules=[
 '只在 01:00、04:00 巡房。三點聽見點滴架的輪子，戴上耳機，別離開護理站。',
 '舊 404 自 2018 年封作庫房。按掉呼叫，別回話。聽見呼吸就拔掉主機電源，天亮再插。',
 '02:15 貨梯開門，只看玻璃倒影。綠衣，給溫水。藍衣，落鎖、熄掉所有螢幕、躲到桌下，等腳步走遠。',
 '九點後不探病。碎花衫的媽媽問起兒子，就說「已經在昨天辦理出院了」。別問姓名，別查系統。',
 '配藥室的冰箱一停，放下手上東西，退出去關門。多出來的鹽水，別碰。',
 '林主任休長假。見到他低頭、點頭，隔三步。要你副署，就說筆沒水。',
 '05:30 看白板住院欄。自己的名字只能用酒精棉片擦，不能用板擦。趕在日出前。'
];
const findings={
 ZHANG:'我摸到腕帶內側的墨。病人還在床上，就有人先把床號騰空了。',
 LI:'我認得這種覆寫指令。電腦先印出「自動出院」，才等人補簽。',
 ZHOU:'我把底片對著燈。貨梯裡兩個人，玻璃上卻只有一個倒影。',
 CHEN:'交接聯寫「空車」。下面壓著斷斷續續的心跳紙帶。'
};
const countercheck={
 ZHANG:'用腕帶內側的墨印，核對出院單',
 LI:'對照覆寫時間與簽名時間',
 ZHOU:'拿底片在玻璃上重疊，比對倒影',
 CHEN:'把空車單壓在心跳紙帶上透光看'
};
export function startTape(run){
 return {stage:'handoff',blue:!!(run.runSeed&128)};
}
// Each decision writes its result and next cut together. Reopening a cut never re-rolls the lift.
export function tapeScene(t,role,e){
 const action=(label,next,change={})=>({label,next,change});
 const scene=(time,title,body,choices,sound)=>({time,title,body,choices,sound});
 const help=e['4b:cooler']||e['ally:lin']||e['ally:cleaner'];
 const wire=e['4b:lift']||e['ally:watch']||e['ally:history'];
 const family=e['4b:news']||e['ally:clerk']||e['ally:patient']||e['ally:er'];
 switch(t.stage){
 case 'handoff':return scene('00:00','抽屜最底層','409-A 的複寫聯黏著一張發黃的護貝紙。紙背有一段新人的交班錄音。\n「我叫葉小滿，來這裡才一個月。學姊的手一直在抖。她說，想活著看到早上七點就照做。她連卡都沒打就走了。」',[
   action('翻看七條值班守則，接下她的班','round')],'playPaperSign');
 case 'round':return scene('01:00','第一次巡房','我借了小滿的手，在巡房表上打勾。舊 4B 的門牌和現在不同。404 是間鎖死的庫房，門上印著「2018 年封存」。門縫下，露出剪報的一角。',[
   action('蹲下撿起剪報','news',{news:true}),action('記下封條日期，回櫃檯','mother')]);
 case 'news':return scene('01:06',files.news[1],files.news[2],[action('把家屬分機抄在手腕上','mother')],'playPaperSign');
 case 'mother':return scene('02:10','「他今天能喝水了嗎？」','碎花衫的老婦人端著一只搪瓷杯。她把杯把轉向我的右手，指尖在杯緣敲了兩下。\n「我兒子左撇子。小姊，麻煩妳再幫我轉回去。」\n赤腳上全是黑泥。她走過的地磚，乾乾淨淨。',[
   action('「已經在昨天辦理出院了。」','lift',{mother:'denied'}),
   action('問兒子的名字，替她查床號','lift',{mother:'search'}),
   ...(family||t.news?[action('不問姓名，撥通家屬分機，讓她留話','lift',{mother:'voice'})]:[])],'playGlassTaps');
 case 'lift':return scene('02:15','貨梯抵達　B2 → 4B',({voice:'她錄下：「媽在這裡。杯把在左邊。」',denied:'她輕聲說：「妳們昨天也這樣講。」',search:'我才按下查詢，住院欄就開始輸入我的名字。'})[t.mother]+'\n玻璃映出一截'+(t.blue?'藍袖，正往櫃檯靠近。門把慢慢下沉。':'綠袖。那個人扶著牆，嘴唇乾得裂開了。'),[
   action('反鎖安全門','dark',{wrong:!t.blue}),action('遞上溫水','cold',{wrong:t.blue,water:!t.blue})
 ],'playElevatorChime');
 case 'dark':return scene('02:15','門閂扣住了','最後一盞螢幕上，住院欄最下面是紅色的「葉小滿」。螢幕裡的我還站著。',[
   action('逐台熄掉螢幕，蹲到桌下','under'),action('亮著螢幕錄影','cold',{wrong:true})],'playDoorLockClack');
 case 'under':return scene('02:16','桌下','門外的腳停在我面前。隔了整整一口氣，輪子才往另一頭滾去。',[
   action('等最後一聲消失，再站起來','cold'),action('探頭看門縫','cold',{wrong:true})],'playFootstep');
 case 'cold':return scene('02:30','冰箱停了',(t.wrong?'門把彈回來。我的識別證上，多出一個「床」字。':t.water?'他捧著杯子說：「謝謝。退藥盤在外面。」':'我站起來，螢幕全黑了。玻璃裡還有張臉蹲著。')+'\n配藥室裡，棉片盒壓在多出的一袋鹽水下面。嗡嗡聲忽然斷了。',[
   ...(help||t.water?[action('放下東西、關門，拉出外側退藥盤','ring',{swab:true})]:[]),
   action('空手退出去，關門','ring'),action('抬起鹽水袋，抽走棉片','ring',{swab:true,bag:true})]);
 case 'ring':return scene('03:00','404　呼叫中','點滴架在走廊來回。主機自己接通了。一口，又一口。是插管的人努力想要說話。',[
   action('戴上耳機，按掉呼叫，拔電源','order'),
   ...(wire?[action('先按下凹槽留原音，再斷電、戴耳機','order',{audio:true})]:[]),
   action('「你還在嗎？」沿著滾輪聲出去','order',{answered:true})],'playTrolleyWheelPass');
 case 'order':return scene('04:10','第二次巡房',(t.answered?'我回到護理站時，耳機裡是我自己的喘息。':'四點，輪子停了。我巡到庫房門前。')+'\n白袍從背後遞來一份空白醫囑。「小滿，補簽一下。簽了就讓妳下班。」胸牌寫著林主任。\n'+findings[role],[
   action('退三步，低頭點頭。「筆沒水了。」',t.swab?'board':'tray'),
   action('替他副署，留下複寫聯',t.swab?'board':'tray',{signed:true}),
   action(countercheck[role],'trace',{trace:true})],'playPaperSign');
 case 'trace':return scene('04:11','第三份底稿',({
   ZHANG:'腕帶上的指印還沒乾。醫囑卻說這床昨天就空了。我把兩張紙夾在一起。',
   LI:'印表機先蓋了完成章，才送出簽名邀請。兩份時間戳剛好隔了一分鐘。',
   ZHOU:'疊在玻璃上，那個沒有倒影的人正站在我背後。我揭下底片，白袍也沒了。',
   CHEN:'紙帶上的心跳穿過「空車」兩字。最後兩下，和那位母親敲杯子的節奏一樣。'
 })[role]+'\n走廊裡有人把筆折成兩半。',[action('不簽名，夾好底稿',t.swab?'board':'tray')],'playPaperSign');
 case 'tray':return scene('05:26','只剩四分鐘','棉片還在那間安靜的配藥室。學姊用鉛筆在護貝紙邊上畫了一個向外的箭頭。',[
   action('不開門，沿箭頭拉出退藥盤','board',{swab:true}),action('趕回白板前，來不及了','board')]);
 case 'board':return scene('05:30','住院病人　／　葉小滿',(t.signed?'醫囑的空格自己填好了：「自動出院」。':'白袍不見了。筆還在空中寫。')+'\n紅字已經滲進白板。名字下面，墊著一張薄薄的複寫紙。',[
   ...(t.swab?[action('用酒精棉片擦掉名字','file',{erased:true}),action('先拓下紅字存證，再用棉片擦掉','file',{erased:true,print:true})]:[]),
   action('拿板擦用力擦掉','file')],'playIntercomBurst');
 case 'file':return scene('05:31','MH-2018-4B-09　永久封存',(t.erased?'紅字淡了。小滿在錄音裡喘了一口氣。':'板擦一抬起，紅字從背面滲了回來。錄音裡少了一個人的呼吸。')+'\n2018.10.13　02:15 兩件早已汰換的藍衣走出貨梯。02:30 斷電。03:00 無標籤的液體送進 404。隔壁聽了二十分鐘的喘息。04:10 林主任要求補簽出院。拒簽的護理師於 05:30 失蹤。床上只剩一層黑泥。',[
   action('拆開夾在裡面的人事室備忘錄','memo')],'playPaperSign');
 case 'memo':return scene('06:00','人事室　／　統一口徑','「林主任上月二十八日 02:15 已在貨梯口身亡，手裡握著一疊空白醫囑。對外說休長假。上週離職的撐了半年。希望這一個能久一點。」\n\n林婉真：「聽清楚，1998 年跟 2018 年是兩件事。它們用的是同一個辦法，先把人從紙上送走。現在，誰來保管小滿這張紙？」',[
   action('請林婉真把原件轉交家屬','done',{send:true}),action('把原件封在 409-A 裡，隱去小滿的名字','done',{send:false})]);
 }
}
export function wardOutcome(run){
 const t=run.wardTape;
 if(t?.stage!=='done')return null;
 const backup=backupVoice(t);
 const proof=t.trace||t.print||t.audio||t.mother==='voice'||backup;
 const danger=t.wrong||t.bag||t.answered||t.mother==='search';
 const expose=t.send&&proof&&(!t.signed||t.audio||backup);
 const reply=expose?'我收到兩份記錄。一份說他出院，一份證明他還在病房。我把兩份一起帶來了。':t.send?'他們只肯認那張出院單。還有人能替我說一句嗎？':'封條還在。我沒說出妳的名字。';
 return {
   speaker:expose?'家屬留言・404':'林婉真',reply,backup,
   guard:expose?'四樓的家屬來過。她把另一份交給我，說這一次，別讓電梯空著回去。':danger?'樓下多了一個人，用你的聲音報床號。別回話。':'我守著貨梯。你下去，我替你擋下一班。',
   ending:(backup?backup.speaker+(t.send?'列入調查附件。':'另存為匿名證物。'):'')+(expose?'家屬帶走了兩份互相矛盾的紀錄。舊 404 的出院案重新立案。':t.send?'家屬收到原件。院方用一紙出院單結了案。':'409-A 沒有拆封。碎花衫的母親又把杯子轉了一圈。')+
     (t.erased?(danger?'小滿打卡下班。打卡鐘隔了一秒，又印出一張她的卡。':'七點整，小滿第一次打了下班卡。'):'七點整，葉小滿成了住院欄裡唯一沒有床號的人。')
 };
}
