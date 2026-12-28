// The fifth and the seventh floor of the first campus: nothing there is needed to hand over, and both tell
// the same night from the side of somebody who was not asked.
//
// 5F, three departments. In the theatre everything was ready for a patient without a name. In the hall with the
// eight chairs one machine was never switched off; whose it is, and why somebody wrote the same repair slip four
// times, lies in three places. Seen all three, the player can put it together. In intensive care a bed is still
// kept for the man who never came up from the theatre, and somebody signs for it every hour.
// 7F, where old people live. Four beds in the two rooms at the back, four empty name slots, a box with four cards.
// A sheet in the passage says who has which habit, the beds show it. With the cards back in place the paper at the
// bottom of the box says why they were taken off. Through a torn corner of the light well one can look down on a
// floor the lift does not list.
//
// Kept in runSave.evidence as upper:*. Wording: shared.md 6.13.
import {standing} from './BedOrders.js';

const freeze=o=>{Object.values(o).forEach(v=>v&&typeof v==='object'&&freeze(v));return Object.freeze(o);};
/** Four residents, by the bed that is theirs: 701 at the door, 701 further in, 704 at the door, 704 further in. */
export const BEDS=freeze(['JIAN','LIAN','LU','TU']);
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
  find('vigil',FIVE,'加護六床','看看六號床','刀房取消以後，沒有人通知加護病房。六號床還替「不詳男」留著。',
    '床鋪好了，沒有人躺過。\n心電圖的貼片一片一片貼在床單上，線都接好了。',
    '床尾的牌子：\n「六床　不詳男　術後預留」\n到房時間那一格寫著：「等刀房電話。」'),
  find('rounds',FIVE,'加護看視紀錄','翻開看視紀錄','那張床沒有人躺過。每個小時，還是有人來簽一格。',
    '六床，每小時看一次。\n21:00　人未到　已簽\n22:00　人未到　已簽\n23:00　人未到　已簽',
    '底下印著規定：\n「床開了就要看，看了就要簽。沒有簽的那一格，算沒有看。」\n04:00 那一格是空的。筆夾在那一頁。'),
  find('visit',FIVE,'探病須知','看看窗邊的探病須知','要先說得出病人的名字，才能探病。六床的家屬欄是空的。',
    '探病：早上十一點，晚上七點。一次兩位。\n請先說病人的姓名。說不出來，不能進去。',
    '窗台上的登記簿，今晚只寫了一行：\n「六床。病人姓名不詳，家屬無法登記。」\n後面蓋了章：「無家屬」。'),
  find('rules',SEVEN,'夜間照顧提醒','看看走廊上的提醒單','提醒單寫了四位住民的習慣。照著看，就知道哪張床是誰的。',
    '夜間照顧提醒\n一、簡爺爺以前打電報。半夜敲床欄不是躁動，先聽他敲什麼。\n二、連奶奶以前開電梯。叫她起床，要先報樓層。',
    '三、盧老師每晚點名。念到你，請答「有」。\n四、涂奶奶做裁縫。借針線要寫簿子，她會數。\n\n底下四位都按了指印。'),
  find('night',SEVEN,'七樓夜班紀錄','翻開夜班紀錄','簡爺爺聽見水管裡有人在敲。紀錄上寫的是：住民躁動。',
    '01:40　簡爺爺不睡，說水管裡有人在打電報。\n他要我抄下來：四下，停，九下。一直重複。',
    '處理：住民夜間躁動，已安撫。\n交班：無特殊事項。\n\n紙邊有四個點，空一格，九個點。描了很多次。'),
  find('gallery',SEVEN,'安全梯的小窗','從撕開的角往下看','從七樓安全梯的小窗，看得到一層電梯上沒有的樓。',
    '安全梯的門鎖著，門上的小窗貼了霧面紙。旁邊的告示寫著：\n「請勿往下看。底下那一層沒有人。」\n有一個角被撕開，高度剛好到眼睛。',
    '底下是六樓。燈亮著。\n四個穿白袍的人圍著一張床。躺在上面的那個也穿白袍，他在笑。',
    '我眨了一下眼睛。燈滅了。\n床還在，燒得只剩下架子。'),
  find('stand',SEVEN,'人偶架','看看空的人偶架','照護練習的人偶不在架子上。借出單寫著四樓，沒有寫誰借的。',
    '架子上的牌子：「安妮　照護練習用」。\n借出：四樓。\n借用人是空的。歸還日期也是空的。',
    '架子前面的地板積了灰。\n灰上有兩個鞋印，腳尖朝著門。')
]);
export const FIND_BY_ID=Object.freeze(Object.fromEntries(FINDS.map(item=>[item.id,item])));

/** What is to be seen at each bed, and who it fits. */
export const BED_SIGNS=freeze({
  JIAN:{label:'看看 701 靠門的床',see:'床欄的漆敲掉了一排。枕頭邊有一本小本子，寫滿了點跟線。'},
  LIAN:{label:'看看 701 靠裡的床',see:'床欄上掛著一雙白手套。床頭釘著一塊舊的樓層牌，六的地方磨得最亮。'},
  LU:{label:'看看 704 靠門的床',see:'點名簿翻在今晚。前面都打了勾。最後一行寫著「值班醫師」，沒有打勾。'},
  TU:{label:'看看 704 靠裡的床',see:'針線盒開著，一疊衣服的領口都縫了名條。最上面那件是白袍，名條是空的。'}
});
export const SURNAMES=freeze({JIAN:'簡',LIAN:'連',LU:'盧',TU:'涂'});
export const UPPER_TEXT=freeze({
  standing:['姓名欄是空的。旁邊印著一行小字：\n「姓名空白者，不得進入刀房。」','姓名欄已經有人填好了，用打字機打的：\n「值班醫師」\n\n手圈號碼那一格，墨水還沒有乾。'],
  together:[
    {speaker:'內心',text:'四次報修，他只寫線路，沒有寫為什麼。為什麼，就坐在第五張椅子上。'},
    {speaker:'內心',text:'照舊手冊拉，備援先停。他不是在擔心排煙。那天是星期一，她在五樓。'},
    {speaker:'內心',text:'20:00 她下樓去等他。20:05 他被送進急診，電腦替他取了一個名字，叫「不詳男」。'}],
  togetherLearn:'報修四次的人，有個小孩一、三、五晚上在五樓洗腎。備援一停，她的機器也會停。',
  box:{label:'打開裝名牌的鐵盒',title:'四張名牌',lead:'盒子裡有四張名牌，只寫了姓。701、704 床頭的名牌套都是空的。',ask:'哪一張床是誰的？',where:'走廊牆上貼著一張提醒單。',unseen:'這張床還沒有去看。',none:'還沒有放',
    done:'放好了',leave:'先不放',missing:'還有床沒有名牌。',some:'放對了{張數}張。對不上的那幾張，照提醒單再看一次。',zero:'一張都沒有對上。走廊牆上有提醒單，床邊有東西。'},
  beds:[
    {speaker:'內心',text:'四張名牌都回到床頭。盒底還壓著一張紙，是打字的。'},
    {speaker:'盒底的紙',text:'「明早評鑑。701、704 沒有立案，名牌先收起來。人請到交誼廳坐，問起來就說是來探病的。」'},
    {speaker:'內心',text:'四位都住在這裡，住了好幾年。只是紙上沒有。'},
    {speaker:'內心',text:'交誼廳有四張椅子，排成一排，對著電梯。茶倒好了。沒有人坐。'}],
  bedsLearn:'評鑑前一晚，有四位住民的名牌被收起來。人住在這裡，紙上沒有。',
  mine:{
    ZHANG:'點名簿最後一行，寫的是「值班醫師」。她念到那一行，我答過「有」。她說，聲音太小。',
    LI:'這張紙的格式，我認得。日期在右上角，章蓋左下角。我的手先找到那個角。',
    ZHOU:'四張椅子，四杯茶。我退後一步，想把它們都放進同一格。我手上沒有相機。',
    CHEN:'從那兩間到交誼廳，二十二步，輪椅要轉一個彎。我沒有量過，我推過。'},
  leads:{
    board:'洗腎室有一台機器沒有關，沒有人坐在那裡',chair:'第五床那台機器，不知道是誰的',tag:'第五床的機器接在紫色插座上，水處理室有吊牌',
    schedule:'手術室的燈亮著，排程板上有一行被劃掉',
    vigil:'加護病房的六號床沒有人，螢幕還在跳',rounds:'加護病房的看視紀錄，六床每個小時都有人簽',
    rules:'七樓 701、704 兩間房，床頭的名牌都不見了',box:'走廊底的鐵盒裡有四張名牌，可以放回床頭',night:'照護站的夜班紀錄，今晚只寫了一件事',gallery:'走廊底安全梯的小窗貼了霧面紙，有一個角被撕開'}
});
export const CHAIN=freeze(['board','chair','tag']);

const has=(run,id)=>!!run?.evidence?.['upper:'+id];
export const upperState=run=>({finds:FINDS.filter(item=>has(run,item.id)).map(item=>item.id),beds:BEDS.filter(id=>has(run,'bed-'+id)),together:has(run,'together'),home:has(run,'home')});
/** What the notebook says about it, or null for something these floors do not have (any more). */
function noted(id){
  if(FIND_BY_ID[id])return FIND_BY_ID[id].title+'｜'+FIND_BY_ID[id].learn;
  if(id==='together')return '五樓｜'+UPPER_TEXT.togetherLearn;
  if(id==='home')return '七樓｜'+UPPER_TEXT.bedsLearn;
  const bed=BED_SIGNS[id.replace(/^bed-/,'')];return bed?'七樓｜'+bed.see:null;
}
function keep(manager,id,category='witness'){
  if(!manager?.runSave||manager.runSave.runEnded||has(manager.runSave,id))return false;
  manager.recordEvidence({id:'upper:'+id,category,milestone:manager.currentRouteStep,visibleText:noted(id)});return true;
}
/** A shift that was saved while the seventh floor was another place: what is still true is put in today's words,
    what no longer exists is taken out of the notebook, and nothing that was solved has to be solved again. */
export function renewNotes(evidence){
  for(const key of Object.keys(evidence||{})){
    if(!key.startsWith('upper:'))continue;
    const text=noted(key.slice(6));if(text===null)delete evidence[key];else if(evidence[key]&&typeof evidence[key]==='object')evidence[key].visibleText=text;
  }
}
/** The pages of a find. The name on the checking sheet follows what the hospital calls the player by now. */
export const pagesOf=(id,manager)=>FIND_BY_ID[id].pages.map(page=>page.replace('{姓名欄}',UPPER_TEXT.standing[manager&&standing(manager.runSave)>=2?1:0]));
/** Files what was read. Says what it comes to: 'together' when the third of the three has been seen. */
export function keepFind(manager,id){
  const item=FIND_BY_ID[id];if(!item||!keep(manager,id))return null;
  return CHAIN.includes(id)&&CHAIN.every(other=>has(manager.runSave,other))?'together':'new';
}
export const keepTogether=manager=>keep(manager,'together');
export const seeBed=(manager,id)=>!!BED_SIGNS[id]&&keep(manager,'bed-'+id);
/** cards: {bed:card}. How many are right, or what is missing. */
export function judgeBeds(cards){
  const placed=BEDS.filter(bed=>cards?.[bed]);if(placed.length<BEDS.length)return {ok:false,line:UPPER_TEXT.box.missing};
  const right=BEDS.filter(bed=>cards[bed]===bed).length;
  return right===BEDS.length?{ok:true}:{ok:false,right,line:right?UPPER_TEXT.box.some.replace('{張數}',['','一','兩'][right]):UPPER_TEXT.box.zero};
}
export const homePages=manager=>[...UPPER_TEXT.beds,{speaker:'內心',text:UPPER_TEXT.mine[manager?.currentIdentity]||UPPER_TEXT.mine.ZHOU}];
export const keepHome=manager=>keep(manager,'home');
/** One line for the notebook while the player is on the floor, the next thing that is still open. */
export function upperLead(zone,run){
  const L=UPPER_TEXT.leads;
  if(zone===FIVE){for(const id of [...CHAIN,'schedule','vigil','rounds'])if(!has(run,id))return L[id];return '';}
  if(zone===SEVEN){if(!has(run,'rules'))return L.rules;if(!has(run,'home'))return L.box;for(const id of ['night','gallery'])if(!has(run,id))return L[id];return '';}
  return '';
}
