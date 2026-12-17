import {posts} from './NightInterviews.js';
import {redThread} from './NameTrail.js';

export const invitation='小滿把名字遮起來，要人憑習慣認出對方。她說，答對一件，就教我認回自己。';
// A child waited for her mother after the last bus. Each person remembers a
// different part of that evening. A player can find the object or ask first.
export const keepsakes={
 clerk:{
   floor:'first_campus_1f',person:'方秀蘭',place:'大廳志工服務台',item:'紅色玩具電話',
   topic:'問起小滿的玩具電話',
   question:'「最後一個病人走了，那孩子還抱著玩具電話。鈴一響，她就叫我猜，這次是不是媽媽。」\n方秀蘭把手指搭在聽筒上。「聽見什麼，才可以把電話給她？」',
   clue:'撥盤底下有把小小的發條。鬆手，聽筒先嗚了很長一聲，再短短地啾一下。貼紙上寫著「媽媽到」。',
   answers:['先短後長的口哨','一聲長，接一聲短','有人叫她的全名'],right:1,
   memory:'「十七號等爸爸，小滿等媽媽。兩個孩子借用同一段哨音。後來電話也會吹了，她們才改猜握車把的手勢。」'
 },
 er:{
   floor:'first_campus_2f',person:'徐明哲',place:'急診走廊的備用毯上',item:'玩具救護車',
   topic:'問他口袋裡那顆小車輪',
   question:'「我在急診陪她玩過救護車。她說有一扇門不能停，因為裡面那個人，連自己的呼吸都要借。」\n「你還記得她用哪一邊的車輪擋住那扇門嗎？」',
   clue:'小車車頭朝前。右前、右後、左前的膠輪都還在轉。車底的蠟筆字寫著「少一個輪子，就開不走了」。',
   answers:['左前輪','右後輪','左後輪'],right:2,
   memory:'「我還以為她怕坐車。她只是想把車留下，讓媽媽下班不用走那麼遠。」'
 },
 cleaner:{
   floor:'first_campus_3f',person:'吳月娥',place:'電梯旁的木長椅',item:'小紅雨鞋',
   topic:'問走廊上那一排小腳印',
   question:'「她把鞋留在我拖過的地上。隔天我一看，鞋裡乾乾的，外面卻全是水。」\n「我想替她收好。照她的習慣，鞋尖該朝哪兒？」',
   clue:'提起雨鞋，一點水都沒有。鞋底壓著一截地板蠟，隱約印出兩扇門和一排往上的數字。兩個小鞋尖都抵著門縫。',
   answers:['對著電梯門','對著窗戶','朝向樓梯間'],right:0,
   memory:'「那天我把鞋尖轉到窗邊。電梯一開，裡面站著一雙濕透的腳。我趕緊把鞋轉回去。」'
 },
 admin:{
   floor:'first_campus_3f',person:'林佩文',place:'行政辦公室的檯燈旁',item:'木柄日期章',
   topic:'為什麼有一張卡永遠沒蓋下班章？',
   question:'「小滿常跟我借這顆章。那晚她拿了兩張卡來，一張是她媽媽的，一張只有一個小手印。」\n「她讓我把最後那一格蓋在哪一張？」',
   clue:'橡皮章上刻的是「下班」。印泥盒裡壓著兩張紙角，兩張的下班格都是空白。旁邊有一小枚帶紅墨的指印，畫了勾勾手。',
   answers:['只蓋媽媽的卡','只蓋小滿的卡','兩張都先不蓋'],right:2,
   memory:'「她說，等兩個人一起走到門口才能蓋。那晚有人送來一張已經蓋好的卡，我沒敢放進去。」'
 },
 lin:{
   floor:'first_campus_4f',person:'林婉真',place:'病房外的陪病茶水櫃',item:'藍邊搪瓷杯',
   topic:'問小滿怎麼把人從夢裡叫醒',
   question:'「那晚杯子響了兩短一長。我剛把水倒好，牆裡又敲了一下。」\n林婉真握住我的手腕。「小滿教過我，這時候要把杯子怎麼放？」',
   clue:'杯底寫著「多一下，就讓花開」。杯身的紅花整朵朝下，只有把杯口扣在桌上，花才會朝上。',
   answers:['杯口朝上，放在床邊','倒扣杯子','側放，杯口朝牆'],right:1,
   memory:'「我照做了。杯子底下有個聲音一直喊媽媽。等它睡著，我才敢把手拿開。」'
 },
 history:{
   floor:'first_campus_8f',person:'謝玉琴',place:'電梯旁的木長椅',item:'舊相機',
   topic:'問那張沒洗出來的合照',
   question:'「小滿站在腳架旁，要我幫她們母女拍一張。我看了三次，鏡頭裡總是多一個人。」\n「她教我先遮住哪裡，再按快門？」',
   clue:'遮光罩和鏡頭擦得很乾淨，長方形的取景窗卻貼著兩層黑布。布上用粉筆寫著「不准從這裡偷看」。',
   answers:['眼睛貼著的取景窗','相機正面的鏡頭','頭頂的閃光燈'],right:0,
   memory:'「沖出來時只有兩個人。小滿沒看鏡頭，她在看媽媽。她知道離下班還有多久。」'
 },
 watch:{
   floor:'second_campus_1f',person:'趙志成',place:'一樓警衛台的相簿旁',item:'銅製服務鈴',
   topic:'問小滿留下的暗號',
   question:'「她說要是兩個媽媽同時來接她，真的那個會按鈴。假的只會照著學。」\n「現在兩個人都按了兩下。接下來，要我怎麼分？」',
   clue:'用力按下兩次，鈴舌卡住了。彈簧上纏著細紅線，非得等回音完全散去，才按得下第三次。',
   answers:['聽誰按得比較大聲','選立刻按第三下的人','等鈴聲停了才按第三下的那個'],right:2,
   memory:'「我聽到第三聲才開門。另一個還在玻璃上按。你現在看，那塊玻璃還在往裡凹。」'
 },
 log:{
   floor:'second_campus_2f',person:'陳國安',place:'休息室放錄影帶的茶几',item:'雙鈴鬧鐘',
   topic:'問他為什麼把鬧鐘調慢',
   question:'「小滿叫我每天少睡一分鐘。她說，推床經過的那一分鐘，別讓媽媽搭電梯。」\n「監視器跳到兩點十七分，這裡的鐘該指著幾分？」',
   clue:'正面比錄影帶盒上的 02:17 早一格。拆開背蓋，分針在十六分的位置被一根紅線拴住了。',
   answers:['十七分','十六分','十八分'],right:1,
   memory:'「我聽著鐘等了一分鐘，去把電梯門擋住。裡面只有清潔車。車把上，還掛著她媽媽的外套。」'
 },
 patient:{
   floor:'second_campus_5f',person:'許阿福',place:'電梯旁的木長椅',item:'紙風車',
   topic:'問病床旁為什麼沒有風',
   question:'「小滿把風車放在我床尾，說只要它轉了，就有人開門來接她。」\n「有一次窗戶全關著，四片葉子還是動了。你猜第一片是什麼顏色？」',
   clue:'四片葉子只有一片沒積灰。紅紙的尖端沾著一點白蠟，底下刻著一個歪歪的「一」。',
   answers:['紅色','白色','藍色'],right:0,
   memory:'「風一吹，她就跑出去了。我聽到兩個人笑著走了好遠。那是我最後一次聽到她的聲音。」'
 }
};
const cautions=['小滿不是這樣說的','這樣小滿會不開心','小滿要來了'];
const ending='四段證詞抄在同一頁，紅線從紙縫裡慢慢滲出來，繡成一行小字。\n「媽媽每次都說，等我下班。今天換我來接她。」';
export const clueKey=id=>'rule:keepsake:'+id;
export const memoryKey=id=>'rule:voice:'+id;

export function readKeepsake(manager,id){
 const k=keepsakes[id];
 const known=manager.runSave.evidence[memoryKey(id)];
 const where=posts[id]?.[0]||({log:'二院二樓的警衛休息室',admin:'行政辦公室的書桌旁'})[id];
 const text=k.clue+(known?'\n\n'+k.person+'已經認出來了。'+redThread(manager.runSave):'\n'+invitation+'\n\n紅線上繫著一張小紙條。「去'+where+'問'+k.person+'，還記不記得那天我說的話。」');
 if(!manager.runSave.evidence[clueKey(id)])manager.recordEvidence({id:clueKey(id),category:'route',milestone:manager.currentRouteStep,visibleText:k.item+'　'+text});
 return {title:k.item+'　／　'+k.place,pages:[text]};
}

export function answerKeepsake(manager,id,answer){
 const run=manager.runSave,k=keepsakes[id],e=run.evidence;
 if(!k||!Number.isInteger(answer)||!k.answers[answer]||e[memoryKey(id)]||run.runEnded)return;
 if(answer!==k.right){
   // Separate from ward-rule violations. Revisiting, finding an object or
   // giving a correct answer never erases previous mistakes.
   run.xiaomanMistakes=(run.xiaomanMistakes||0)+1;
   manager.save();
   const n=(run.xiaomanMistakes-1)%4;
   return {visit:n===3,reply:n===3?'「她剛才還在你身後。」':'「'+cautions[n]+'」'};
 }
 const record=(id,text)=>manager.recordEvidence({id,category:'witness',milestone:manager.currentRouteStep,visibleText:text});
 record(memoryKey(id),k.person+'　'+k.memory);
 const voices=Object.keys(keepsakes).filter(key=>e[memoryKey(key)]).length;
 if(voices===4&&!e['rule:homecoming']){
   record('rule:homecoming',ending);
   return {reply:k.memory+'\n\n'+ending+'\n'+redThread(run),correct:true};
 }
 return {reply:k.memory+'\n\n'+redThread(run),correct:true};
}
