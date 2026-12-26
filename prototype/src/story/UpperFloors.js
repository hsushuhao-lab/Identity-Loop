// The fifth and the seventh floor of the first campus: nothing there is needed to hand over, and both tell
// the same night from the side of somebody who was not asked.
//
// 5F, theatres and dialysis. In the theatre everything was ready for a patient without a name. In the room
// with the eight chairs one machine was never switched off; whose it is, and why somebody wrote the same
// repair slip four times, lies in three places. Seen all three, the player can put it together.
// 7F, where the residents slept. Four beds, four empty name slots, a box with four cards. The rules of the
// room say who does what, the beds show it. With the cards back in place the made bed says the rest. From
// the gallery next door one can look down on a floor the lift does not list.
//
// Kept in runSave.evidence as upper:*; no doctor is told which bed was his. Wording: shared.md 6.13.
import {standing} from './BedOrders.js';

const freeze=o=>{Object.values(o).forEach(v=>v&&typeof v==='object'&&freeze(v));return Object.freeze(o);};
export const BEDS=freeze(['ZHANG','LI','ZHOU','CHEN']);
const FIVE='first_campus_5f',SEVEN='first_campus_7f';
const find=(id,zone,title,label,learn,...pages)=>({id,zone,title,label,learn,pages});

export const FINDS=freeze([
  find('board',FIVE,'洗腎室　夜班床位','看看洗腎室的床位白板','第五床是小孩。她爸爸在院內上班，星期一、三、五陪她來。',
    '一、三、五　夜班　八床\n一到四床，六到八床，名字都寫著。\n第五床寫的是：「小朋友。陪同：爸爸，院內。」',
    '十月十二日，星期一。八床都打了勾。\n第五床後面多一行：\n「20:00 下機。爸爸沒有來接，請她先到一樓大廳等。」'),
  find('chair',FIVE,'第五床','看看那張比較矮的椅子','那台機器一直開著。她說，爸爸修燈的時候，機器都不會停。',
    '這一張比別的矮，腳下墊了兩本電話簿。\n扶手內側有鉛筆字，寫得歪歪的：\n「爸爸修燈的時候，機器都不會停。」',
    '椅子上沒有人。機器還在轉，管子是空的。\n旁邊的紀錄只寫到 20:00。沒有人來關它。'),
  find('tag',FIVE,'備援插座的吊牌','看看紫色插座上的吊牌','洗腎機跟排煙用同一路備援。有人報修了四次，每一次都寫：先接備援。',
    '紫色插座，吊牌是手寫的：\n「備援。五樓洗腎、四樓排煙，共用這一路。」\n「機器一停，血就留在管子裡。先接備援，再動別的。」',
    '牌子後面夾著四張報修單的副本。\n前三張都蓋了「已閱」。\n第四張最後一行寫得很重：「一、三、五晚上，上面有人在用。拜託。」'),
  find('schedule',FIVE,'手術排程','看看手術室的排程板','那天晚上手術室準備好了。同意書上沒有名字，刀就取消了。',
    '十月十二日　夜間\n第一手術室　20:30　灼傷清創\n病人：不詳男\n狀態：取消',
    '取消原因：同意書無姓名，不收。\n\n旁邊有人用原子筆補了一行：\n「人就在二樓。下去問一聲，就有名字了。」'),
  find('check',FIVE,'術前核對單','翻開術前核對單','刀房第一件事，是請病人說出自己的名字。這一張，沒有人說。',
    '進刀房以前，三個人一起念：\n一、請病人說出自己的姓名。\n二、核對手圈。\n三、說出今天要做什麼。',
    '{姓名欄}'),
  find('rules',SEVEN,'寢室公約','看看門後的寢室公約','寢室公約寫了四個人的習慣。照著看，就知道哪張床是誰的。',
    '703 寢室公約\n一、張的鬧鐘不要替他按掉，他真的會起來。\n二、李的字條寫小一點，隔壁寢室都看得到。',
    '三、周的照片只准掛在自己床上。\n四、陳說「十分鐘」，請自動乘以六。\n\n底下四個人都按了指印。沒有人簽名。'),
  find('gallery',SEVEN,'觀摩窗','從刮開的洞往下看','從七樓的觀摩窗，看得到一層電梯上沒有的樓。',
    '整面玻璃從裡面塗黑了。\n齊眼睛的高度，有人用指甲刮開一個洞。',
    '底下是六樓。燈亮著。\n四個穿白袍的人圍著一張床。躺在上面的那個也穿白袍，他在笑。',
    '我眨了一下眼睛。燈滅了。\n床還在，燒得只剩下架子。'),
  find('stand',SEVEN,'人偶架','看看空的人偶架','急救演練的人偶不在架子上。借出單寫著四樓，沒有寫誰借的。',
    '架子上的牌子：「安妮　急救演練用」。\n借出：四樓。\n借用人是空的。歸還日期也是空的。',
    '架子前面的地板積了灰。\n灰上有兩個鞋印，腳尖朝著門。')
]);
export const FIND_BY_ID=Object.freeze(Object.fromEntries(FINDS.map(item=>[item.id,item])));

/** What is to be seen at each bed, and who it fits. */
export const BED_SIGNS=freeze({
  ZHANG:{label:'看看靠門的這張床',see:'枕頭邊有兩個鬧鐘，指針都停在五點半。保溫杯裡是黑咖啡，已經乾了。'},
  LI:{label:'看看靠窗的這張床',see:'牆上貼著一張字條：「值班表看過再睡。」筆畫很直，三個字就占滿一行。'},
  ZHOU:{label:'看看牆角的這張床',see:'床頭拉了一條線，夾著洗好的照片。線的一頭空著，少了一張。'},
  CHEN:{label:'看看最裡面的這張床',see:'鞋子朝外放，鞋帶是鬆的。桌上壓著便當單：「我去拿，十分鐘。」'}
});
export const SURNAMES=freeze({ZHANG:'張',LI:'李',ZHOU:'周',CHEN:'陳'});
export const UPPER_TEXT=freeze({
  standing:['姓名欄是空的。旁邊印著一行小字：\n「姓名空白者，不得進入刀房。」','姓名欄已經有人填好了，用打字機打的：\n「值班醫師」\n\n手圈號碼那一格，墨水還沒有乾。'],
  together:[
    {speaker:'內心',text:'四次報修，他只寫線路，沒有寫為什麼。為什麼，就坐在第五張椅子上。'},
    {speaker:'內心',text:'照舊手冊拉，備援先停。他不是在擔心排煙。那天是星期一，她在五樓。'},
    {speaker:'內心',text:'20:00 她下樓去等他。20:05 他被送進急診，電腦替他取了一個名字，叫「不詳男」。'}],
  togetherLearn:'報修四次的人，有個小孩一、三、五晚上在五樓洗腎。備援一停，她的機器也會停。',
  box:{label:'打開裝名牌的鐵盒',title:'四張名牌',lead:'盒子裡有四張名牌，只寫了姓。床頭的名牌套都是空的。',ask:'哪一張床是誰的？',unseen:'這張床還沒有去看。',none:'還沒有放',
    done:'放好了',leave:'先不放',missing:'還有床沒有名牌。',some:'放對了{張數}張。對不上的那幾張，照公約再看一次。',zero:'一張都沒有對上。門後有公約，床邊有東西。'},
  beds:[
    {speaker:'內心',text:'四張名牌都回到床頭。這時候才看得出來：四張床，只有一張鋪好了。'},
    {speaker:'內心',text:'張的那一張。被角折得很整齊，枕頭底下露出一張紙。字很大，筆畫很直。'},
    {speaker:'枕頭下的字條',text:'「今晚你不用值，睡到中午。評鑑完，我請你們三個吃便當。」'},
    {speaker:'內心',text:'日期是十月十二日。床單沒有皺。那天晚上，沒有人上來睡。'}],
  bedsLearn:'有人替他鋪好了床，要他睡到中午。那張床沒有人睡過。',
  mine:{
    ZHANG:'我伸手去摸枕頭底下。我的手知道那裡應該有東西，只是我沒有上來拿。',
    LI:'被角折了三折。我把旁邊那張也折好，折完才發現，我折的是一樣的。',
    ZHOU:'線上少的那張照片，是四個人一起拍的。拍的人不在裡面。我記得快門的聲音。',
    CHEN:'便當單上是四個人的份。我說十分鐘，回來的時候，他們都先吃我的。'},
  leads:{
    board:'洗腎室有一台機器沒有關，沒有人坐在那裡',chair:'第五床那台機器，不知道是誰的',tag:'第五床的機器接在紫色插座上，水處理室有吊牌',
    schedule:'手術室的燈亮著，排程板上有一行被劃掉',
    rules:'703 寢室有四張床，名牌都不見了',box:'703 門邊的鐵盒裡有四張名牌，可以放回床頭',gallery:'教學觀摩廊的玻璃塗黑了，有人刮開一個洞'}
});
export const CHAIN=freeze(['board','chair','tag']);

const has=(run,id)=>!!run?.evidence?.['upper:'+id];
export const upperState=run=>({finds:FINDS.filter(item=>has(run,item.id)).map(item=>item.id),beds:BEDS.filter(id=>has(run,'bed-'+id)),together:has(run,'together'),home:has(run,'home')});
function keep(manager,id,visibleText,category='witness'){
  if(!manager?.runSave||manager.runSave.runEnded||has(manager.runSave,id))return false;
  manager.recordEvidence({id:'upper:'+id,category,milestone:manager.currentRouteStep,visibleText});return true;
}
/** The pages of a find. The name on the checking sheet follows what the hospital calls the player by now. */
export const pagesOf=(id,manager)=>FIND_BY_ID[id].pages.map(page=>page.replace('{姓名欄}',UPPER_TEXT.standing[manager&&standing(manager.runSave)>=2?1:0]));
/** Files what was read. Says what it comes to: 'together' when the third of the three has been seen. */
export function keepFind(manager,id){
  const item=FIND_BY_ID[id];if(!item||!keep(manager,id,item.title+'｜'+item.learn))return null;
  return CHAIN.includes(id)&&CHAIN.every(other=>has(manager.runSave,other))?'together':'new';
}
export const keepTogether=manager=>keep(manager,'together','五樓｜'+UPPER_TEXT.togetherLearn);
export const seeBed=(manager,id)=>!!BED_SIGNS[id]&&keep(manager,'bed-'+id,'703 寢室｜'+BED_SIGNS[id].see);
/** cards: {bed:card}. How many are right, or what is missing. */
export function judgeBeds(cards){
  const placed=BEDS.filter(bed=>cards?.[bed]);if(placed.length<BEDS.length)return {ok:false,line:UPPER_TEXT.box.missing};
  const right=BEDS.filter(bed=>cards[bed]===bed).length;
  return right===BEDS.length?{ok:true}:{ok:false,right,line:right?UPPER_TEXT.box.some.replace('{張數}',['','一','兩'][right]):UPPER_TEXT.box.zero};
}
export const homePages=manager=>[...UPPER_TEXT.beds,{speaker:'內心',text:UPPER_TEXT.mine[manager?.currentIdentity]||UPPER_TEXT.mine.ZHOU}];
export const keepHome=manager=>keep(manager,'home','703 寢室｜'+UPPER_TEXT.bedsLearn);
/** One line for the notebook while the player is on the floor, the next thing that is still open. */
export function upperLead(zone,run){
  const L=UPPER_TEXT.leads;
  if(zone===FIVE){for(const id of CHAIN)if(!has(run,id))return L[id];return has(run,'schedule')?'':L.schedule;}
  if(zone===SEVEN){if(!has(run,'rules'))return L.rules;if(!has(run,'home'))return L.box;return has(run,'gallery')?'':L.gallery;}
  return '';
}
