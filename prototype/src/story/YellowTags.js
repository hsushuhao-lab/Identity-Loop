// YellowTags.js - nine small things her father mended, one to a floor, and the light switch he did not get to finish.
//
// He left the tear-off part of his repair slip on each: his thumb in black, the red stamp of whoever only looked, and a
// patch of purple crayon for whoever really tries it. A tag that has been tried goes into the pocket and is hung under her
// crayon picture in the play room on the ground floor, where it lights the window of its floor. With five windows lit the
// low switch can be connected. The player steps back, and it goes down by itself.
//
// Texts, places in the order and the state, nothing that needs a screen. What is kept over all shifts is
// metaSave.tags {read,half,solved,done,hung,wired,lit,nine}; the shift itself keeps evidence['tag:<id>'] with the sentence
// for the notebook, and playBook once the signed book has been seen. The free walk keeps all of it in memory only.
// ui/HandPanels.js has the panels, art/YellowTag.js the things in the rooms, InteractionRouter.js brings them together.
// The wording is docs/narrative-v3/shared.md 6.14. The name stands here because he writes to her.
import {fatherNamed} from './Xiaoman.js';

export const TAG_TYPE='yellow_tag',ME='內心';
const F=Object.freeze,lines=(...list)=>F(list.map(([who,text])=>F({who,text})));

/** What every tag has in common, and the end of it all. */
export const YELLOW=F({
  label:'看看黃色的牌子',title:'黃色的牌子',thumb:'按下拇指',leave:'先放著',
  back:'背面是小孩的蠟筆字：\n「看過的不算喔。要真的試過，才可以按拇指。按好了，幫我掛回一樓的遊戲室。」',
  first:'「看過」蓋了紅章：已閱。「試過」塗滿紫色蠟筆，還是空的。',
  thumbFirst:'我寫不出名字。拇指倒是有。',thumbThird:'今晚的單子都寫編號。只有這幾張，寫了要給誰。',
  more:'別的樓層也掛著黃色的牌子，試過就帶回一樓',enough:'黃牌子夠了，掛到一樓遊戲室的畫上',tie:'工務修好的東西，看過的章都蓋了，沒有人去試過。',
  item:F({id:'yellow-tags',name:'黃牌子',icon:'slip',from:'他修好的東西上拿下來的。'}),
  printed:F({tag:'報修單　吊聯　／　修的人　／　看過　／　已閱　／　試過',picture:'整棟樓都會亮',pencil:'紫的先接，那是備援。再來紅、黑、綠。',wrapped:'集滿五張',
    library:'手寫資料不收。請送總務組印製。',machine:'說不出來的，先不要替他說。等十秒。',board:'我的',plug:'評鑑要拍照，線先拔掉。',
    cassette:'一院大廳　10/12　夜　評鑑後洗掉',collar:'無名，不洗。',red:'故障'}),
  garage:'地下車庫',
  picture:F({label:'看看牆上的蠟筆畫',hang:'把黃牌子掛上去',windows:'看看亮著的窗戶',title:'亮著的窗戶',on:'亮了：{亮}。',off:'還暗著：{暗}。',safe:'亮著燈的樓層，那個穿白袍的人不會再自己找上來。',
    pages:F(['蠟筆畫的兩棟樓，中間一座橋。一層一扇窗，窗底下有鉤子。六樓她也畫了，沒有鉤子。',
      '只有地下車庫那一扇亮著，鉤子上掛著黃色的牌子。\n旁邊寫：「試過的掛回來，那一層就會亮。爸爸做的。」'])}),
  high:F({label:'按一下舊的開關',say:F(['開關裝得很高，跟我的額頭一樣高。按下去，沒有亮。','又按了一次。底下新裝的那個盒子，線頭露在外面。'])}),
  book:F({label:'翻看遊戲室的簽到簿',title:'兒童遊戲室　／　簽到簿',
    first:'一行一個孩子：幾點進來、在等誰、誰來接走。\n\n十月十二日最後一行沒有寫名字，只寫號碼：017。20:12，等爸爸。',
    empty:'「誰來接走」那一格是空的。\n\n旁邊有大人的字：「裡面沒有開燈。她說外面比較亮，去大廳坐著等。」',
    signed:'「誰來接走」那一格，有了一個黑色的拇指印。\n\n旁邊是蠟筆字：「爸爸來了。等大哥哥簽完名字，我們再走。」'}),
  back1:'退開一步',
  ending:lines([ME,'喀的一聲。開關自己下去了。'],['小滿','「我自己開的喔。」'],[ME,'面板旁邊多了一個紫色的拇指印，很小。']),
  nine:lines([ME,'畫上的窗戶全部亮了。六樓那一扇，也閃了一下。'],['小滿','「爸爸修燈的時候，整棟樓都會亮。」']),
  guard:'「遊戲室的燈亮了？那晚她說裡面暗，我就叫她坐外面。我沒有問為什麼。原來是開關太高。」',
  signOut:lines([ME,'樓下有人吹哨子，一長，一短。光腳的聲音跑了過去。'],[ME,'大門開了一次，又關上。']),
  // Things beside the tasks, and two sentences that change in rooms which have them already.
  red:F({label:'看看紅色的牌子',title:'紅色的牌子',pages:F(['輪椅　左前輪會卡\n零件用完了，明天帶來換。先不要借出去。','「看過」那一格蓋了紅章：已閱。\n\n底下釘著借用存根：「01:02，借出。」'])}),
  alarm:F({label:'按掉床頭的鬧鐘',say:F(['鬧鐘停了。六張床都鋪好，名條上寫的都是「輪值」。','又響了。沒有人起床，走廊上的腳步聲換了一個人。'])}),
  stars:F({label:'看看貼星星的那格',say:F(['一排小試管，每支貼一顆星星。卡片上寫：「她一次都沒有哭。」','下一格已經寫好了：星期三。星星也先貼上去了。'])}),
  horse:F(['木馬自己又搖了幾下才停。座墊是冷的。','又搖了幾下。牆上的影子也跟著搖。']),
  jacket:'一個袋子自己滑出半截。袋上寫 0217，裡面多了一張。'
});

const stop=(id,floor,zone,wing,kind,text)=>F({id,floor,zone,wing,kind,object:'TAG_'+id.toUpperCase(),...text,tag:F(text.tag),panel:F(text.panel)});
const note=(place,thing,what,her)=>({place,thing,what,her});
/** In the order of the floors. lead: on arriving. open: once the tag has been read. learn: what stays in the notebook. */
export const STOPS=F([
  stop('1f','一院 1F','first_campus_1f','1f_play','wire',{
    lead:'遊戲室裡沒有開燈，牆上有一張很大的蠟筆畫',open:'口袋裡的黃牌子，可以掛到遊戲室的畫上',
    missing:'遊戲室的畫，再亮{幾}扇窗就能開大燈',ready:'遊戲室新的那個開關，線可以接上去了',signed:'遊戲室的簽到簿，有人來簽過了',
    learn:'一樓遊戲室｜新的開關接好了，她搆得到。那晚她坐在外面等，是因為裡面的燈她開不到。',
    tag:note('遊戲室','開關','舊的裝太高，小孩摸不到。新的在一百公分，線穿好了，還沒接。','集滿五張，我下班來接。先不要開，讓妳開。'),
    act:'接上開關的線',after:'看看低的那個開關',wrapped:'線頭用紙包著，紙上寫：「集滿五張。」',
    say:F(['開關旁邊有兩個拇指印。一個黑的，一個紫的。','我的手停在上面，沒有按。這個留給她。']),
    wrong:'接不住。照牆上的順序，一條一條來。',first:'火花跳了一下。牆上寫的第一個字，是紫。',right:lines([ME,'四條都接好了。我把面板鎖回去，跟我的腰一樣高。']),
    panel:{title:'新的開關',note:'牆上的鉛筆字：「紫的先接，那是備援。再來紅、黑、綠。」',ask:'點一條線，它就接到下一個孔。',
      things:F([['green','綠線'],['red','紅線'],['purple','紫線'],['black','黑線']]),order:F(['purple','red','black','green'])}}),
  stop('2f','一院 2F','first_campus_2f','2f_film','match',{
    lead:'放射科最裡面的片庫，燈桌上掛著黃色的牌子',open:'片庫燈桌上的片子，看清楚再收進封套',learn:'二樓片庫｜0217 的片子上有一支哨子。姓名那一格寫：待補。',
    tag:note('片庫','燈桌','燈管換過，不閃了。桌上三張片子，看清楚再收進封套。','妳的手也在裡面。最小的那一張。'),
    act:'把片子放上燈桌',after:'看看燈桌上的小手',say:F(['小手的片子留在燈桌上。我把手伸過去比，只到我的指節。','封套都收好了。0217 那一袋，我放在最外面。']),
    wrong:'跟封套上寫的對不上。再放回燈桌看一次。',right:lines([ME,'牌子上寫三張，桌上有四張。多的這張是晚上拍的，沒有名字，有一支哨子。']),
    extra:F({evidence:'x17:photo',who:ME,text:'急診牆上那張照片，她爸爸的口袋裡也插著一支。'}),
    panel:{title:'片庫的燈桌',ask:'點一張片子看清楚，再點它的封套。',
      things:F([['knee','膝蓋。裡面有兩顆螺絲。'],['hand','大人的手。骨頭裡有一根釘子。'],['chest','胸部，從側面照。口袋裡有一支小哨子。'],['small','很小的手。五根手指張得很開。']]),
      places:F([['small','左手　小朋友　看長高'],['chest','胸部側面　0217　姓名待補'],['hand','右手　鋼釘一根'],['knee','右膝　螺絲兩顆']])}}),
  stop('3f','一院 3F','first_campus_3f','3f_library','swap',{
    lead:'圖書館那本攤開的手冊旁，掛著黃色的牌子',open:'圖書館那四張紙，背面的線還沒接起來',learn:'三樓圖書館｜他寫的第二步是打電話上樓，問上面還有沒有人。印的手冊沒有。',
    tag:note('圖書館','手冊抽換頁','新的步驟寫了四張，排好再夾。櫃台說手寫的不收。','背面是妳畫的。線接得起來，就沒排錯。'),
    act:'把四張紙排好',after:'看看夾進去的四張',say:F(['四張都夾好了。最後一張的背面，露出一盞燈。','粗框那一頁還在後面，上面只有三個數字。']),
    wrong:'線還斷著。看看兩邊高低對不對。',right:lines([ME,'線接上了。紙上那盞燈亮了一下。'],['正面的鉛筆字','一　先開紫色。二　打電話上樓，問上面還有沒有人。三　等每一層都回話。四　再動別的。'],[ME,'我把它夾在粗框那一頁前面。印好的那一頁，沒有打電話這一步。']),
    panel:{title:'四張紙的背面',ask:'點兩張會對調。把紫色的線接起來。',start:F(['C','A','D','B']),answer:F(['A','B','C','D']),hintAfter:6,hint:'拿梯子的放最左邊，拿燈的放最右邊。'}}),
  stop('4f','一院 4F','first_campus_4f','4f_speech','listen',{
    lead:'語言治療室的說話機，掛著黃色的牌子',open:'說話機旁邊的圖卡，還有幾張沒刷過',learn:'四樓語言治療室｜等了十秒，機器才念出來。0217 那天講不出名字，沒有人等他。',
    tag:note('語言治療室','說話機','磁頭清過了。圖卡一張一張刷，念錯的挑出來，我重錄。','最後一張是妳錄的，我沒有洗掉。'),
    act:'刷一張圖卡',after:'再刷最後那一張',say:F(['說話機沙沙響了很久。我沒有催，它才念：「爸爸。」','又刷一次。這一次它先笑了，才念。']),
    wrong:'再刷一次，聽清楚。',right:lines(['說話機','「爸爸。」'],[ME,'是小孩錄的，念完還在笑。'],[ME,'0217 那天嗓子啞了，一時講不出來。沒有人等他十秒，單子就打好了。']),
    panel:{title:'會念圖卡的機器',note:'機器上貼著：「說不出來的，先不要替他說。等十秒。」',ask:'聽它念，跟圖一樣嗎？',buttons:F(['念對了','念錯了']),
      cards:F([['杯子','「杯子。」',true],['鑰匙','「湯匙。」',false],['鞋子','「椅子。」',false]]),
      last:F({says:'（只有沙沙的聲音。）',buttons:F(['替他說','等他']),speakFor:'我說：「男人。」機器把圖卡退出來，又從頭沙沙響。',wait:8,lamps:10})}}),
  stop('5f','一院 5F','first_campus_5f','5f_lounge','hang',{
    lead:'洗腎室隔壁的休息室，工具板掛著黃色的牌子',open:'休息室的工具還在袋子裡，沒有掛回去',learn:'五樓家屬休息室｜他只說去看燈，馬上回來。工具一樣都沒有帶。',
    tag:note('家屬休息室','工具板','板子釘好了。工具照形狀掛回去，看掛不掛得住。','最小那一格不掛東西，留給妳的手。'),
    act:'把工具掛回去',after:'看看那塊工具板',say:F(['五樣工具都在。小手那一格，只有我的手一半大。','小手那一格的旁邊，多了一點紫色的蠟筆。']),
    wrong:'掛不住，形狀不一樣。',right:lines([ME,'五樣都在，一樣都沒有帶走。登記簿上寫的是：去看燈，馬上回來。']),
    panel:{title:'工具板',ask:'點一樣工具，再點它的形狀。',things:F([['hammer','鐵鎚'],['driver','螺絲起子'],['torch','手電筒'],['tape','捲尺'],['pliers','鉗子']]),
      places:F(['pliers','hammer','tape','torch','driver','child']),child:'這一格是一隻小手。旁邊寫著：「我的。」'}}),
  stop('7f','一院 7F','first_campus_7f','7f_pantry','turn',{
    lead:'七樓餐廳的大圓桌，椅背掛著黃色的牌子',open:'圓桌的轉盤沒停對，飯在別人面前',learn:'七樓餐廳｜第七碗飯留給修轉盤的人。大家都記得他，沒有人問過他姓什麼。',
    tag:note('七樓餐廳','圓桌轉盤','會卡住，上過油了。轉轉看，每個人前面要是自己的飯。','奶奶留我吃飯。我說下次帶妳來。'),
    act:'轉到對的位子',after:'轉一下圓桌的轉盤',say:F(['轉盤很順，停下來也沒有聲音。第七個位子，湯匙擺好了。','又轉了一次。沒有名條的那張椅子，拉開了一點。']),
    wrong:'一碗都沒有對。再轉一格。',right:lines([ME,'六碗都對了。剩一碗沒有湯匙，停在沒有名條的椅子前面。'],['白卡','「修轉盤的先生。忘了問他貴姓，下次要問。盧」'],[ME,'盧老師每晚點名。這一位，她點不到。']),
    panel:{title:'圓桌的轉盤',ask:'轉到每個人面前，都是自己的飯。',buttons:F(['往左轉','往右轉']),seats:F([['江','軟飯'],['余','碎食'],['簡','軟飯'],['連','一般'],['涂','一般'],['盧','稀飯'],['＿','']]),
      bowls:F(['軟飯','碎食','軟飯','一般','一般','稀飯','一般']),spoonless:'一般，沒有湯匙',start:3,right:F(['','對了一碗。','對了兩碗。'])}}),
  stop('8f','一院 8F','first_campus_8f','8f_passage','find',{
    lead:'往天橋的玻璃走道在響，扶手掛著黃色的牌子',open:'玻璃走道有一扇窗沒關緊，上面的紙條在飄',learn:'八樓走道｜會響的那扇窗關好了。後來又有一長一短，從樓下傳上來。',
    tag:note('八樓走道','窗戶','風大會響，一長一短。每扇都綁了紙條，會飄的那扇沒關緊。','會響的是窗戶，不是我。不要再跑過來了。'),
    act:'看看這扇窗',latch:'把窗扣轉緊',after:'看看關好的窗',say:F(['紙條不動了。我站著又聽了一下，走道裡只有我。','我又拉了一下窗扣。扣得很緊，這次不會再叫錯人了。']),
    wrong:'紙條垂著不動。這一扇是關好的。',right:lines([ME,'窗關緊了，紙條垂下來。走道裡沒有聲音了。'],[ME,'又響了一次，一長，一短。這次是從樓下傳上來的。']),
    panel:{windows:8,loose:F([2,3,6]),still:7,every:6}}),
  stop('s1','二院 1F','second_campus_1f','s1_laundry','hold',{
    lead:'洗衣房的吊衣軌停在一半，掛著黃色的牌子',open:'洗衣房的吊衣軌上，有一件沒有編號',learn:'二院洗衣房｜他那天簽過一張同意書，名字寫得很清楚。在外套口袋裡，沒有人翻過。',
    tag:note('洗衣房','吊衣軌','按住會走，放手會停。試的時候，停一件到燈底下。','衣服會自己排隊。要洗以前，先翻口袋。'),
    act:'按住綠色的按鈕',pocket:'翻翻看外套的口袋',after:'看看那件藍外套',say:F(['藍外套停在燈底下。領口別的紙，現在有名字了。','別的衣服都走到後面去了。只有這一件，燈一直照著。']),
    wrong:'領口縫著編號 {編號}。要找的是沒有編號的。',empty:'燈底下是空的。再按一下。',
    found:F({who:ME,text:'藍色的工作外套，兩隻袖子都焦了。領口別著紙條：「無名，不洗。」'}),
    form:F({title:'外套口袋裡的紙',page:'校外教學　家長同意書\n十月十五日　動物園\n學生：劉小滿\n家長簽名：劉志遠\n\n角落有小孩的字：「明天要交。」'}),
    right:lines([ME,'刀房那張同意書沒有名字。這一張有，一直在口袋裡，沒有人翻過。'],[ME,'我把「無名」拿下來，別上這一張。']),
    panel:{ask:'找沒有編號的那一件，停在燈底下。',button:'按住，讓它走',speed:.35,near:.30,
      garments:F([['白袍','1108'],['病人服','2046'],['手術衣','0733'],['床單','1520'],['圍裙','3012'],['小病人服','2207','編號 2207。小小一件，上面有星星、月亮和兔子。'],['白袍','0951'],['毛巾','1864'],['藍外套','']])}}),
  stop('s2','二院 2F','second_campus_2f','s2_tapes','wind',{
    lead:'監控室後面的錄影帶庫，倒帶機掛著黃色的牌子',open:'倒帶機裡是大廳那一晚的帶子，還沒看完',learn:'二院錄影帶庫｜01:10 她離開椅子。01:38 他來過，手放在書包上。差了二十八分鐘。',
    tag:note('錄影帶庫','倒帶機','不會咬帶了。放一卷，轉轉看順不順。','這台會把時間倒回去。要慢慢轉，太快會斷。'),
    act:'放那卷大廳的帶子',after:'再看一次那一格',say:F(['01:38。他的手還放在書包上，沒有拿走。','我又往後放一格。椅子是空的，書包還在。']),
    wrong:'她還坐在這裡。再往後放一點。',late:'早就空了。倒回去一點。',
    right:lines(['畫面','01:38。一個滿身煙灰的人停在椅子前面，把手放在紅書包上。'],[ME,'他拿出哨子吹了兩下，停下來聽。帶子沒有聲音。沒有人來。'],[ME,'他看了書包一眼，轉身往警衛台跑。'],[ME,'我把貼紙撕下來，帶子放回架上。']),
    panel:{title:'一院大廳　十月十二日　夜',ask:'她是幾點離開椅子的？轉到那一格，停下來。',buttons:F(['倒回去','往後放','停在這裡']),tear:'撕掉「評鑑後洗掉」',
      frames:F([['20:20','廣播燈亮了。她抬頭看了一下，又低頭寫功課。'],['21:00','廣播燈又亮。她在削鉛筆，沒有站起來。'],['22:30','第三次。她枕著紅書包，睡著了。'],['00:40','她醒了。兩隻腳晃來晃去，碰不到地。'],['01:10','椅子空了。紅書包還放在上面。'],['01:30','椅子還是空的。']]),
      start:'20:20',answer:'01:10',end:'01:38'}}),
  stop('s5','二院 5F','second_campus_5f',null,'press',{
    lead:'504 門邊的叫人鈴，插頭被拔掉了',open:'504 門邊的叫人鈴，插上插頭就能試',ready:'504 門邊的鈴插好了，可以按按看',learn:'二院 504｜燈一閃，他就把名字講出來了。評鑑要拍照，有人先把插頭拔掉。',
    tag:note('504','叫人鈴','阿伯聽不到鈴，我加了一顆燈。插頭插好，按一下試試。','燈一閃，他就會跟妳講他叫什麼。'),
    act:'把插頭插回去',press:'按一下叫人鈴',after:'再按一次叫人鈴',say:F(['燈閃了三下。裡面的人大聲說：「許阿福！有在聽啦！」']),
    plugged:'插頭旁邊貼著一張紙：「評鑑要拍照，線先拔掉。」',right:lines(['許阿福','「有啦，燈亮了！我姓許，許阿福。找我做什麼？」'],[ME,'那天半夜有人來問他的名字，他沒有聽見。這顆燈，插頭是拔掉的。']),panel:{}})
]);
export const stopById=id=>STOPS.find(item=>item.id===id)||null;
export const stopInZone=zone=>STOPS.find(item=>item.zone===zone)||null;
/** The nine that can be tried; the one on the ground floor is the switch itself. */
export const NINE=F(STOPS.filter(item=>item.id!=='1f').map(item=>item.id));
export const ENOUGH=5;

// ---- what is kept ------------------------------------------------------------------------------------------------
const LISTS=['read','half','solved','done','hung'],FLAGS=['wired','lit','nine'];
const blank=()=>({read:[],half:[],solved:[],done:[],hung:[],wired:false,lit:false,nine:false});
/** Whatever is in the save, made readable: no doubles, nothing unknown, nothing hung that was not done. */
export function cleanTags(raw){
  const from=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},out=blank();
  for(const key of LISTS)out[key]=[...new Set(Array.isArray(from[key])?from[key]:[])].filter(id=>NINE.includes(id)||key==='read'&&['1f','picture'].includes(id));
  out.hung=out.hung.filter(id=>out.done.includes(id));
  for(const key of FLAGS)out[key]=from[key]===true;
  if(out.lit)out.wired=true;
  return out;
}
// The free walk: everything can be done and nothing of it is kept.
let loose=blank(),looseBook=false;
export const forgetLoose=()=>{loose=blank();looseBook=false;};
const holds=manager=>!!manager?.metaSave;
/** What has been done so far. pocket: tags carried now. windows: how many are lit, without the play room's own. */
export function tagState(manager){
  const s=cleanTags(holds(manager)?manager.metaSave.tags:loose);
  return {...s,pocket:s.done.filter(id=>!s.hung.includes(id)),windows:1+s.hung.length};
}
function change(manager,edit){
  const {pocket,windows,...s}=tagState(manager);edit(s);void pocket;void windows;
  if(holds(manager)){manager.metaSave.tags=s;manager.save?.();}else loose=s;
}
const add=(manager,key,id)=>{if(tagState(manager)[key].includes(id))return false;change(manager,s=>s[key].push(id));return true;};
const noted=id=>stopById(id)?.learn||null;
/** The sentence for the notebook, once in a shift. */
function learn(manager,id){
  const run=manager?.runSave;if(!run||run.runEnded||run.evidence?.['tag:'+id]||!noted(id))return false;
  manager.recordEvidence({id:'tag:'+id,category:'witness',milestone:manager.currentRouteStep,visibleText:noted(id)});return true;
}
/** A note that was kept with other words gets today's; one of a tag that no longer exists goes. */
export function renewTags(evidence){
  for(const key of Object.keys(evidence||{})){
    if(!key.startsWith('tag:'))continue;
    const text=noted(key.slice(4));if(text===null)delete evidence[key];else if(evidence[key]&&typeof evidence[key]==='object')evidence[key].visibleText=text;
  }
}

/** The tag has been read. first: it was the first of all of them. */
export function readTag(manager,id){
  const before=tagState(manager).read.filter(other=>other!=='picture').length;
  return {fresh:add(manager,'read',id),first:before===0};
}
export const seePicture=manager=>add(manager,'read','picture');
/** The first of two parts: the jacket hangs under the lamp, the plug is in. */
export const halfDone=(manager,id)=>add(manager,'half',id);
export const solveTag=(manager,id)=>add(manager,'solved',id);
/** The thumb is in the wax: the tag comes along. Returns what one thinks at the first and at the third, or ''. */
export function pressThumb(manager,id){
  if(!NINE.includes(id)||!tagState(manager).solved.includes(id)||!add(manager,'done',id))return null;
  learn(manager,id);const n=tagState(manager).done.length;return n===1?YELLOW.thumbFirst:n===3?YELLOW.thumbThird:'';
}
/** Everything in the pocket goes on its hook. Returns which, in the order of the floors. */
export function hangTags(manager){
  const {pocket}=tagState(manager),now=NINE.filter(id=>pocket.includes(id));
  if(now.length)change(manager,s=>{s.hung.push(...now);});return now;
}
/** Whose window is lit has its lamps mended: the man in the white coat does not come up there on his own any more. Where the story itself calls for him he comes. */
export function litFloor(manager,zoneId){
  const item=STOPS.find(stop=>stop.zone===zoneId),s=tagState(manager);return !!item&&(item.id==='1f'?s.lit:s.hung.includes(item.id));
}
export function connectWires(manager){const s=tagState(manager);if(s.wired||s.windows<ENOUGH)return false;change(manager,t=>{t.wired=true;});return true;}
/** The switch has gone down. */
export function lightRoom(manager){if(!tagState(manager).wired||tagState(manager).lit)return false;change(manager,s=>{s.lit=true;});learn(manager,'1f');return true;}
export const nineDue=manager=>{const s=tagState(manager);return s.lit&&!s.nine&&NINE.every(id=>s.hung.includes(id));};
export function sayNine(manager){if(!nineDue(manager))return false;change(manager,s=>{s.nine=true;});return true;}

// ---- what a thing does when it is pressed ------------------------------------------------------------------------
/** 504 waits until the player has been inside: who he is, is what that scene is about. */
export const bellOpen=manager=>!manager?.runSave||!!manager.runSave.evidence?.['route:M4:1']||!!manager.runSave.completedStoryModules?.includes('M4');
export const fatherCame=manager=>tagState(manager).lit&&fatherNamed(manager?.runSave);
/** Which of the eight windows is loose tonight. */
export function looseWindow(seed){
  let h=2166136261;for(const c of 'window/'+(seed??'')){h=Math.imul(h^c.codePointAt(0),16777619);}
  const list=stopById('8f').panel.loose;return list[(h>>>7)%list.length];
}
export const windowOf=id=>Number(/^WINDOW_8F_([1-8])$/.exec(id)?.[1])||0;
/** The next step of a thing: a word for the router, or null while it cannot be pressed. */
export function stepOf(manager,id){
  const s=tagState(manager);
  if(id==='PLAY_PICTURE')return s.pocket.length?'hang':s.hung.length?'windows':'picture';
  if(id==='PLAY_HIGH_SWITCH')return s.lit?null:'high';
  if(id==='1F_PLAY_BOOK')return 'book';
  if(id==='RED_TAG_S5')return 'red';
  const pane=windowOf(id);
  if(pane){
    if(!s.read.includes('8f')||pane===stopById('8f').panel.still)return null;
    if(!s.solved.includes('8f'))return 'window';
    return s.done.includes('8f')||pane!==looseWindow(manager?.runSave?.runSeed)?'after':'thumb';
  }
  const item=STOPS.find(other=>other.object===id);if(!item)return null;
  const has=key=>s[key].includes(item.id);
  if(item.id==='s5'&&!bellOpen(manager))return null;
  if(!has('read'))return 'read';
  if(item.id==='1f')return s.lit?'after':s.wired?'back':s.windows>=ENOUGH?'wires':'wrapped';
  // The one on the handrail can be read again until it comes along; everything else happens at the windows.
  if(item.id==='8f')return has('done')?null:'read';
  if(has('done'))return 'after';if(has('solved'))return 'thumb';
  if(item.id==='s1')return has('half')?'pocket':'rail';
  if(item.id==='s5')return has('half')?'bell':'plug';
  return 'panel';
}
/** The words of the prompt for that step, or null when there is nothing to press. */
export function labelOf(manager,id){
  const step=stepOf(manager,id);if(!step)return null;
  const P=YELLOW.picture;
  if(['hang','windows'].includes(step))return P[step];
  if(step==='picture')return P.label;
  if(['high','book','red'].includes(step))return YELLOW[step].label;
  const item=windowOf(id)?stopById('8f'):STOPS.find(other=>other.object===id);
  return {read:YELLOW.label,wrapped:YELLOW.label,thumb:YELLOW.thumb,back:YELLOW.back1,pocket:item.pocket,bell:item.press,after:item.after}[step]||item.act;
}

// ---- pages ---------------------------------------------------------------------------------------------------------
export const TO_HER='給小滿：';
export const tagPage=item=>`${item.tag.place}　${item.tag.thing}\n${item.tag.what}\n\n${TO_HER}\n${item.tag.her}`;
export const tagPages=(item,first)=>[tagPage(item),...(first?[YELLOW.back]:[])];
/** 一院 2F、3F、二院 1F: the campus is said once. */
export function floorList(ids,garage=false){
  const said={一院:[],二院:[]};for(const item of STOPS)if(ids.includes(item.id)){const [campus,level]=item.floor.split(' ');said[campus].push(level);}
  return [...(garage?[YELLOW.garage]:[]),...Object.entries(said).filter(([,list])=>list.length).map(([campus,list])=>campus+' '+list.join('、'))].join('、');
}
export function windowsLine(manager){
  const {hung}=tagState(manager),dark=NINE.filter(id=>!hung.includes(id));
  return YELLOW.picture.on.replace('{亮}',floorList(hung,true))+(dark.length?YELLOW.picture.off.replace('{暗}',floorList(dark)):'');
}
export function windowPages(manager){
  const {hung}=tagState(manager),rows=STOPS.filter(item=>hung.includes(item.id)).map(item=>`${item.floor}：${item.tag.her}`),pages=[];
  while(rows.length)pages.push(rows.splice(0,3).join('\n'));if(pages.length)pages.push(YELLOW.picture.safe);return pages;
}
export const bookPages=manager=>[YELLOW.book.first,fatherCame(manager)?YELLOW.book.signed:YELLOW.book.empty];
/** The book has been opened with his thumb in it: the row in the notebook has said what it had to. */
export function seeBook(manager){
  if(!fatherCame(manager))return;
  if(manager?.runSave){if(!manager.runSave.playBook){manager.runSave.playBook=true;manager.save?.();}}else looseBook=true;
}
/** What the item says: the three that came last. */
export const pocketText=manager=>tagState(manager).pocket.slice(-3).map(id=>{const item=stopById(id);return `${item.floor}｜${item.tag.her}`;});
export const rightLines=(item,run)=>[...item.right,...(item.extra&&run?.evidence?.[item.extra.evidence]?[{who:item.extra.who,text:item.extra.text}]:[])].map(({who,text})=>({speaker:who,text}));
export const signOutLines=manager=>fatherCame(manager)?YELLOW.signOut:[];

/** The one row of a floor. It says where to go; what is done says nothing, or sends the player on. */
export function tagLead(zone,manager){
  const item=stopInZone(zone);if(!item)return '';
  const s=tagState(manager);
  if(item.id==='1f'){
    if(s.pocket.length)return item.open;
    if(s.lit)return fatherCame(manager)&&!(manager?.runSave?manager.runSave.playBook:looseBook)?item.signed:'';
    if(s.windows>=ENOUGH)return item.ready;
    return s.read.includes('picture')||s.hung.length?item.missing.replace('{幾}',['','一','兩','三','四'][ENOUGH-s.windows]):item.lead;
  }
  if(!s.done.includes(item.id)){
    if(item.id==='s5'&&!bellOpen(manager))return '';
    return !s.read.includes(item.id)?item.lead:item.id==='s5'&&s.half.includes('s5')?item.ready:item.open;
  }
  if(s.hung.length===NINE.length)return '';
  return s.pocket.length&&s.windows+s.pocket.length>=ENOUGH||!s.lit&&s.windows>=ENOUGH?YELLOW.enough:YELLOW.more;
}

// ---- right or wrong ------------------------------------------------------------------------------------------------
/** ①: does it belong there. The wires go to the next place by themselves: placed is what is on already. */
export const fits=(item,thing,place)=>item.kind==='match'||item.kind==='hang'?thing===place:false;
export const nextWire=(item,placed,thing)=>item.panel.order[placed.length]===thing;
export const wireLine=(item,placed)=>placed.length?item.wrong:item.first;
/** ②: how many of the four lie right, and whether the line runs through. */
export const inOrder=(item,row)=>row.every((id,i)=>id===item.panel.answer[i]);
/** How many of the six have their own bowl when the plate stands turn seats on from its right place. */
export function bowlsRight(item,turn){
  const {seats,bowls}=item.panel,n=seats.length;
  return seats.filter(([,eats],i)=>eats&&bowls[(i-turn%n+n*2)%n]===eats).length;
}
export const turnLine=(item,turn)=>item.panel.right[bowlsRight(item,turn)]||item.wrong;
/** ③: stopped at this picture. '' when it is the one. */
export function stopLine(item,at){const {frames,answer}=item.panel,right=frames.findIndex(([time])=>time===answer);return at===right?'':at>right?item.late:item.wrong;}
/** What hangs under the lamp: index of the garment, or -1. gone: metres the chain has run, pitch: metres between two.
    The one that is looked for counts a little sooner than the others. */
export function underLamp(item,gone,pitch){
  const {garments,near}=item.panel,n=garments.length,i=Math.round(gone/pitch),at=((i%n)+n)%n;return Math.abs(gone-i*pitch)<=(garments[at][1]?near*.7:near)+1e-9?at:-1;
}
export function garmentLine(item,index){
  if(index<0)return item.empty;const [,number,own]=item.panel.garments[index];
  return own||(number?item.wrong.replace('{編號}',number):'');
}

/** Every text a player can read, by where it stands (scripts/test-yellow-tags.mjs). */
export function allTexts(){
  const out=[],walk=(value,path)=>{if(typeof value==='string'){if(/[\u3400-\u9fff]/.test(value))out.push([path,value]);}else if(value&&typeof value==='object')for(const [key,inner] of Object.entries(value))walk(inner,path+'.'+key);};
  walk(YELLOW,'all');for(const item of STOPS)walk(item,item.id);return out;
}
