// ExplorationLayout.js - where the optional exploration props stand.
// Pure data (no three.js): art/ExplorationProps.js builds from it, and the Node
// tests check every entry against the real floors.
//
// A floor prop ("F") stands with its back against a wall: x/z is the centre of a
// footprint at most 1.0 m wide and 0.5 m deep, and yaw turns its front (+Z)
// into the room. A wall prop ("W") is a thin panel hung on the wall face.
// Each entry carries at most one of: find (a collectible in story/
// ExplorationFinds.js), puzzle (a lock), toggle (lamp or radio) or text (a line
// the doctor thinks). Entries with none of these are set dressing only.

const H=Math.PI/2,P=Math.PI;
const p=(id,model,x,z,yaw,extra={})=>Object.freeze({id,model,x,z,yaw,...extra});

export const EXPLORE_TYPE='explore_prop';

// Footprints used for collision and by the placement tests (width, depth, height).
export const MODEL_SIZE=Object.freeze({
  drawers:[.8,.46,.92],locker:[.92,.46,1.8],desk:[1,.5,.76],vending:[.9,.5,1.86],cart:[.8,.46,.95],
  boxes:[.9,.46,.98],bench:[1,.46,.82],shelf:[.9,.42,1.8],payphone:[.5,.36,1.55],workbench:[1,.5,.86],
  bedside:[.5,.42,.7],tankcart:[.7,.46,1.35],torso:[.9,.48,.98],safe:[.52,.42,1.12],flatfile:[.9,.48,1.05],
  plaque:[.6,.3,1.12],planter:[1,.36,.5],wetsign:[.7,.4,.62],cooler:[.42,.4,1.12],linen:[.66,.46,.9],ivstand:[.44,.44,1.78],
  // wall-hung: width, depth, height of the panel itself
  board:[1.1,.06,.8],frame:[.62,.05,.48],whiteboard:[1.1,.05,.76],notice:[.62,.03,.66],wallbox:[.42,.14,.52],
  hooks:[.9,.1,.5],shelfwall:[.8,.2,.34]
});
export const WALL_MODELS=Object.freeze(['board','frame','whiteboard','notice','wallbox','hooks','shelfwall']);

export const EXPLORE_LAYOUT=Object.freeze({
  first_campus_3f:[
    p('X3_TAPE','desk',-.38,4.75,-H,{top:'recorder',find:'tape_3f_meeting',label:'按下桌上錄音機的播放鍵'}),
    p('X3_MEMO','drawers',-20.75,3.88,0,{top:'papers',find:'work_3f_memo',label:'翻看抽屜櫃上的簽呈影本'}),
    p('X3_ROSTER','whiteboard',-12,11.32,P,{find:'log_3f_roster',label:'查看釘在白板上的排班表殘頁'}),
    p('X3_GO','drawers',-15.62,4.5,H,{top:'book',find:'note_3f_go',label:'拉開抽屜，翻看手抄棋譜'}),
    p('X3_LAMP','drawers',-5.75,3.03,P,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('X3_BENCH','bench',-3.5,11.12,P,{top:'papers',label:'查看長椅上的晚報',
      text:'昨天的晚報，攤在體育版。填字遊戲寫到一半，最後填上去的是「值班中」三個字。那一題的格子只有兩格。'}),
    p('X3_COOLER','cooler',-11.53,1,H,{label:'查看飲水機',
      text:'飲水機的紅燈亮著。紙杯架上只剩一個杯子，杯緣有一圈乾掉的咖啡漬，像是有人拿它喝過好幾個晚上。'}),
    p('X3_BOXES','boxes',22.25,-1.43,0,{label:'查看待銷毀的紙箱',
      text:'紙箱上寫著「待銷毀　八十七年度」。封箱膠帶割開又貼回去，至少貼了三層。最上面那一層還是黏的。'}),
    p('X3_AWARD','frame',11.27,3.75,H,{label:'查看牆上的獎狀',
      text:'「績優行政單位」獎狀。別的字都褪了，只有受獎人那一行還很黑，像是昨天才用打字機補上去的。'}),
    p('X3_LOCKER','locker',-15.62,10,H,{label:'查看行政人員置物櫃',
      text:'其中一扇門沒關好。門板內側貼著排班表，每一格都填了同一個字：「代」。'})
  ],
  first_campus_4f:[
    p('X4_LOCKER17','locker',-4,9.62,P,{puzzle:'locker17',mark:'17',label:'十七號置物櫃'}),
    p('X4_SWEATER','bench',6.25,9.62,P,{top:'sweater',find:'log_4f_sweater',label:'查看長椅上摺好的毛衣'}),
    p('X4_IV','ivstand',7.25,2.38,0,{find:'log_4f_tape',label:'查看點滴架橫桿上的膠帶'}),
    p('X4_NOTICE','notice',-7.82,4.25,H,{find:'work_4f_notice',label:'掀開背面朝外的施工告示'}),
    p('X4_PLATE','cart',4.95,-6.5,H,{top:'folder',find:'log_4f_plate',label:'翻看病歷車上的交班殘頁'}),
    p('X4_CHART','desk',-13.62,6,H,{top:'recorder',find:'tape_4f_chart',label:'按下值班室錄音機的播放鍵'}),
    p('X4_BOAT','bedside',-2.62,-19,H,{top:'boat',find:'scrawl_4f_boat',label:'攤開摺到一半的紙船'}),
    p('X4_CRAYON','bedside',-11.62,-13,H,{top:'crayons',find:'scrawl_4f_door',label:'蹲下看床頭櫃後面的牆腳'}),
    p('X4_RADIO','drawers',11.62,-21.25,-H,{top:'radio',toggle:'radio',label:'床邊收音機',
      lines:'沙沙聲裡有人在報床號，從一報到三十二。停了一下，又多報了一個。'}),
    p('X4_LINEN','linen',15.92,9.25,-H,{label:'查看汙衣車',
      text:'汙衣車裡只有一條床單，摺得方方正正。醫院的髒床單，沒有人會摺。'}),
    p('X4_BOARD','board',-2.75,-8.75,P,{label:'查看衛教公佈欄',
      text:'「住院須知：請勿讓病人獨自離開病房。」有人在「病人」兩個字底下畫了線，旁邊補了一個問號。'}),
    p('X4_FRAME','frame',11.82,-12.75,-H),
    p('X4_MEMO','notice',-11.25,-21.82,0)
  ],
  first_campus_2f:[
    p('X2_SEAT','bench',-15.62,7.75,H,{find:'scrawl_2f_seat',label:'查看候診椅椅背上的刻字'}),
    p('X2_TANK','tankcart',-.47,1.75,-H,{find:'work_2f_tank',label:'翻看鋼瓶推車上的檢點卡'}),
    p('X2_KEYS','drawers',11,-3.97,P,{top:'keys',find:'note_2f_keys',label:'拉開抽屜，拿起那串鑰匙'}),
    p('X2_TRIAGE','shelfwall',7.75,3.23,P,{top:'recorder',find:'tape_2f_triage',label:'按下口述錄音機的播放鍵'}),
    p('X2_NAMELESS','notice',.27,-7.75,H,{find:'log_2f_nameless',label:'查看貼在牆上的檢傷便條'}),
    p('X2_LAMP','desk',-12.47,-3,-H,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('X2_VENDING','vending',-22.62,1,H,{label:'查看販賣機',
      text:'販賣機的燈管在閃。最底下一排全是同一種運動飲料，價格標籤還是民國八十七年的價錢。'}),
    p('X2_MAGS','shelf',-21.75,-7.88,0,{label:'查看雜誌架',
      text:'架上的週刊全是同一期，封面日期是火災的前一週。每一本的填字遊戲都有人寫過，筆跡不一樣，答案一樣。'}),
    p('X2_LINEN','linen',21,-3.03,0,{label:'查看床單車',
      text:'留觀區的床單車。最上面那條印著「留觀 7」，摸起來還有一點溫度。留觀區只有六床。'}),
    p('X2_BEDS','whiteboard',19.73,5.75,-H,{label:'查看留觀床位板',
      text:'六格都寫著「空」，是擦了又寫、擦了又寫的那種灰。第七格沒有畫線，卻有人在那個位置寫了一個「等」字。'}),
    p('X2_CLINIC','board',-15.75,-8.08,0,{label:'查看門診公佈欄',
      text:'「本週門診異動」底下插著一排醫師名牌。有四個插槽是空的，槽裡的灰比別的地方薄。'}),
    p('X2_PLANTER','planter',-3.5,11.12,P)
  ],
  first_campus_1f:[
    p('X1_COIN','payphone',-3.5,-7.53,0,{find:'note_1f_coin',label:'摳一摳公用電話的退幣口'}),
    p('X1_LOST','desk',-6.25,6.63,P,{top:'book',find:'note_1f_lost',label:'翻開失物招領登記簿'}),
    p('X1_MOM','board',-.18,9.25,-H,{find:'scrawl_1f_mom',label:'查看公佈欄角落的兒童畫'}),
    p('X1_LOBBY','frame',10.75,-7.73,0,{find:'photo_1f_lobby',label:'查看大廳啟用的舊照片'}),
    p('X1_OPERATOR','desk',-13.53,-5.25,H,{top:'recorder',find:'tape_1f_operator',label:'播放總機留言帶'}),
    p('X1_REPLY','wallbox',-15,8.18,0,{find:'work_1f_reply',label:'抽出工務信箱裡的報修回條'}),
    p('X1_RADIO','drawers',19,7.51,P,{top:'radio',toggle:'radio',label:'櫃上的收音機',
      lines:'深夜點歌節目。主持人唸著聽眾來信：「……點給今晚在醫院值班的那一位。他說他不記得自己的名字，所以我也不唸了。」'}),
    p('X1_VENDING','vending',10.5,7.53,P,{label:'查看販賣機',
      text:'販賣機的玻璃內側起了霧，像是裡面比外面暖。最上排有一罐倒著放，標籤朝內。'}),
    p('X1_RAINCOAT','bench',15.25,-7.53,0,{top:'sweater',label:'查看候診椅上的雨衣',
      text:'一件摺好的雨衣，還在滴水。地上沒有水痕，從大門口到這張椅子，一滴也沒有。'}),
    p('X1_COOLER','cooler',-2.25,15.62,P,{label:'查看飲水機旁的便條',
      text:'紙杯架上貼著便條：「夜間請自備杯子。杯子上請不要寫名字。」'}),
    p('X1_PHARM','notice',23.5,-7.71,0,{label:'查看藥局的夜間公告',
      text:'「領藥請核對姓名。若藥袋上的姓名不是您的，請勿自行修改，交回櫃台。」最後一句被人用指甲刮過。'}),
    p('X1_PLANTER','planter',-12.25,15.62,P),
    p('X1_WET','wetsign',23.25,.4,0)
  ],
  first_campus_8f:[
    p('X8_FILM','flatfile',-15,11.12,P,{puzzle:'filmcase',label:'攝影社底片櫃'}),
    p('X8_GUEST','desk',-14,3.88,0,{top:'book',find:'note_8f_guest',label:'翻開參觀留言簿'}),
    p('X8_GALA','frame',-15.82,5.5,H,{find:'photo_8f_gala',label:'翻到院慶合照的背面'}),
    p('X8_CLUB','plaque',-5.25,-3.03,0,{top:'photo',find:'photo_8f_club',label:'查看攝影社聯展的說明卡'}),
    p('X8_ORAL','desk',-.38,10.75,-H,{top:'recorder',find:'tape_8f_oral',label:'播放院史口述訪談'}),
    p('X8_LAMP','drawers',-.38,6,-H,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('X8_TIMELINE','plaque',-11.53,-2.5,H,{label:'查看展示立牌',
      text:'「本院夜間值班制度沿革」。年表到民國八十七年就停了。後面的壓克力板是空的，鎖螺絲的孔卻已經打好。'}),
    p('X8_BENCH','bench',-3.5,11.12,P,{label:'查看休息椅',
      text:'椅面上有一個人坐過的凹痕，正在慢慢彈回來。這層樓今晚應該沒有別人。'})
  ],
  skybridge:[
    p('XB_OPEN','plaque',42.5,-1.63,0,{top:'photo',find:'photo_bridge_open',label:'查看天橋落成紀念照'}),
    p('XB_UMBRELLA','bench',17.5,1.58,P,{top:'umbrella',find:'note_bridge_umbrella',label:'查看長椅下的雨傘'}),
    p('XB_RADIO','bench',47.5,1.58,P,{top:'radio',toggle:'radio',label:'長椅上的收音機',
      lines:'收音機只收得到一台。整點報時：「現在時刻，凌晨四點零九分。」過了很久又報了一次，還是四點零九分。'}),
    p('XB_PLANTER','planter',27.5,1.63,P,{label:'查看花槽',
      text:'花槽裡的植物全乾了，只有靠二院那一頭的還綠著。土是濕的。沒有人知道是誰在澆水。'}),
    p('XB_WET','wetsign',37.5,1.6,P,{label:'查看黃色立牌',
      text:'「小心地滑」。地板是乾的。立牌底下壓著一張紙：「不是地板滑。是你走到這裡會想回頭。」'}),
    p('XB_SIGN','plaque',56.5,1.63,P,{label:'查看方向指示牌',
      text:'「← 第一院區　　第二院區 →」。兩個箭頭的漆不一樣新。有人重漆過其中一個，改了方向。'}),
    p('XB_PLANTER2','planter',12.5,-1.63,0)
  ],
  second_campus_2f:[
    p('XS2_VENDING','vending',67.53,7.75,-H,{puzzle:'vending',label:'只收舊硬幣的販賣機'}),
    p('XS2_COMPLAINT','notice',64.18,11,H,{find:'note_s2_vending',label:'查看販賣機旁的抱怨單'}),
    p('XS2_LOOP','bench',61,4.03,P,{top:'papers',find:'scrawl_s2_loop',label:'翻到掛號單的背面'}),
    p('XS2_CCTV','desk',69.53,-8.25,-H,{top:'recorder',find:'tape_s2_cctv',label:'播放監視室的值班錄音'}),
    p('XS2_LAMP','drawers',79.53,1.75,-H,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('XS2_COOLER','cooler',77.53,-7.75,-H,{label:'查看飲水機上的便條',
      text:'警衛室的便條：「巡邏回來先喝水，再簽到。順序不要反。反了會記不得剛才巡到哪裡。」'}),
    p('XS2_LOG','board',79.73,-3.25,-H,{label:'查看夜間通行登記表',
      text:'登記表的每一行都只有進入時間。離開時間那一欄，整張都是空的。'}),
    p('XS2_FRAME','frame',72.5,-4.23,0,{label:'查看二院啟用紀念照',
      text:'照片裡的走廊就是這一條。只是照片裡天橋的門是開著的，門後一片白，什麼也沒有拍到。'}),
    p('XS2_COAT','hooks',62.27,-8.75,H,{label:'查看掛鉤上的警衛外套',
      text:'口袋裡有半包薄荷糖和一張當票。外套是濕的，只濕了左邊的肩膀。'}),
    p('XS2_PLANTER','planter',61,-4.03,0),
    p('XS2_WET','wetsign',73.75,4.03,P)
  ],
  second_campus_5f:[
    p('XS5_DRAWER','drawers',67.05,-7.25,-H,{puzzle:'nursedrawer',mark:'lock',label:'護理站上鎖的小抽屜'}),
    p('XS5_PUDDING','shelf',65.73,6.5,H,{find:'log_5f_pudding',label:'查看夜班零食櫃的告示'}),
    p('XS5_BED','cart',79.25,2.38,0,{top:'folder',find:'log_5f_bed',label:'翻看工作車上的交班殘頁'}),
    p('XS5_BELL','drawers',66.25,-.38,P,{top:'papers',find:'log_5f_bell',label:'拉開抽屜，看內側的便利貼'}),
    p('XS5_DIARY','bedside',79.38,-17.25,H,{top:'book',find:'scrawl_5f_diary',label:'翻開病人的小記事本'}),
    p('XS5_CUP','bedside',63.62,-17.25,-H,{top:'cup',find:'scrawl_5f_cup',label:'拿起倒扣的小藥杯'}),
    p('XS5_RADIO','drawers',83.62,-12.75,-H,{top:'radio',toggle:'radio',label:'床邊收音機',
      lines:'電台在播路況：「……兩院區之間的山路目前順暢。提醒用路人，夜間請勿搭載不認識的乘客。」'}),
    p('XS5_BENCH','bench',85.62,4.75,-H,{label:'查看家屬等候椅',
      text:'扶手上綁著一條探病用的號碼牌，號碼是 33。這層樓的病房只編到 09。'}),
    p('XS5_RULES','board',73.25,-15.82,0,{label:'查看夜間探視須知',
      text:'「探視者請佩戴識別證。若識別證上的照片不像本人，請以識別證為準。」'}),
    p('XS5_FRAME','frame',83.82,-21,-H),
    p('XS5_MEMO','notice',60.75,-12.18,P)
  ],
  second_campus_1f:[
    p('XS1_PATROL','desk',74,-7.53,0,{top:'recorder',find:'tape_s1_patrol',label:'播放警衛的巡邏錄音'}),
    p('XS1_POLAROID','drawers',66.47,-5.25,H,{top:'photos',find:'photo_s1_polaroid',label:'翻看那疊拍立得'}),
    p('XS1_BIKE','hooks',66.27,-1.25,H,{mark:'tag',find:'note_s1_bike',label:'取下掛板上的寄物牌'}),
    p('XS1_LAMP','drawers',74.5,1.53,P,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('XS1_VENDING','vending',79.62,7,-H,{label:'查看販賣機',
      text:'這台販賣機沒有插電，罐子卻是冰的。投幣口用膠帶封死，膠帶上寫著：「警衛室公物，勿投。」'}),
    p('XS1_SHOES','bench',65,2.38,0,{label:'查看長椅底下',
      text:'長椅底下有一雙警衛的皮鞋，擦得很亮，鞋帶繫好了。襪子塞在裡面，像是有人赤著腳走了出去。'}),
    p('XS1_LOCKER','locker',77.53,-2.25,-H,{label:'查看警衛置物櫃',
      text:'三扇門。中間那扇貼著「巡邏中」的磁鐵。從櫃門上的鏽痕看，它貼在那裡很多年了。'}),
    p('XS1_ROUTE','board',76.5,9.82,P,{label:'查看夜間巡邏路線圖',
      text:'紅筆畫的路線從警衛台出發，繞了一圈，沒有回到警衛台。它停在山坡那一側的門。'}),
    p('XS1_LIFT','notice',68.25,9.82,P,{label:'查看電梯旁的告示',
      text:'「夜間電梯僅停靠 1、2、5 樓。若電梯在其他樓層開門，請勿步出。」'})
  ],
  phantom_6f:[
    p('X6_DUMMY','torso',3.58,-13,-H,{find:'scrawl_6f_dummy',label:'查看訓練假人胸口的字'}),
    p('X6_OPENING','frame',-.1,-13.78,0,{find:'photo_6f_opening',label:'查看技能中心開幕照'}),
    p('X6_CHECKLIST','desk',-2.25,-12.81,0,{top:'papers',find:'note_6f_checklist',label:'翻看急救演練評分表'}),
    p('X6_LAMP','drawers',-3.58,0,H,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('X6_CRASH','cart',-3.58,-9,H,{label:'查看急救車',
      text:'每一格抽屜都貼著封條，檢查日期是同一天，簽名欄全是空的。最下層的封條是斷的。'}),
    p('X6_HEADS','shelf',2.75,1.58,P,{label:'查看架上的插管假頭',
      text:'練習用的假頭排成一排，每一顆都張著嘴。其中一顆的嘴被膠帶貼了起來，膠帶上畫了一個叉。'}),
    p('X6_BOARDWORK','whiteboard',-3.78,-6.25,H,{label:'查看白板上的板書',
      text:'「急救第一步：確認＿＿」。後半句被抹掉了。抹的方向是由下往上，像是有人躺著擦的。'}),
    p('X6_TANK','tankcart',3.58,-9.25,-H)
  ],
  b2_archive:[
    p('XB2_SAFE','safe',4.58,-15,-H,{puzzle:'archivebox',label:'封存層保險盒'}),
    p('XB2_TAG','boxes',-4.58,-3.75,H,{mark:'tag',find:'note_b2_tag',label:'翻看封存箱的吊牌'}),
    p('XB2_LAMP','desk',2.75,1.58,P,{top:'lamp',toggle:'lamp',label:'檯燈'}),
    p('XB2_SHELF','shelf',-3.41,-13.5,H,{label:'查看封存架',
      text:'每個檔案盒的側標都被撕掉了，只剩膠痕。膠痕的長度都一樣，剛好是一個三個字的名字。'}),
    p('XB2_INDEX','drawers',4.58,-5.5,-H,{label:'拉開索引卡抽屜',
      text:'卡片按姓氏筆畫排。抽出任何一張，正面都是空白，背面都有同一枚指紋。'}),
    p('XB2_EXT','wallbox',-4.78,-.25,H,{label:'查看滅火器箱的檢查卡',
      text:'壓力錶的指針還在綠色範圍。檢查卡最後一次簽名是火災的前一天。同一個人，同一支筆，再也沒有下一格。'}),
    p('XB2_RULE','notice',-4.78,-7,H,{label:'查看封存層作業守則',
      text:'守則第四條：「離開時，請確認帶走的姓名與帶進來的相同。」'})
  ],
  b1_dispatch_hub:[
    p('XB1_TOOLBOX','workbench',5.75,2.58,P,{top:'toolbox',puzzle:'toolbox',label:'工務鐵盒'}),
    p('XB1_DISPATCH','desk',-4.25,2.58,P,{top:'recorder',find:'tape_b1_dispatch',label:'播放調度無線電錄音'}),
    p('XB1_LOG','board',-8.78,-.75,H,{find:'work_b1_radio',label:'翻看夾在板上的工務日誌'}),
    p('XB1_THERMOS','bench',1,2.58,P,{top:'thermos',find:'note_b1_thermos',label:'拿起長椅上的保溫瓶'}),
    p('XB1_RADIO','drawers',.09,-11.75,-H,{top:'radio',toggle:'radio',label:'櫃上的無線電',
      lines:'頻道的空檔有人在吹口哨。吹的是救護車的鳴笛，慢了半拍。'}),
    p('XB1_TANK','tankcart',4.5,-9.02,0,{label:'查看備用氧氣鋼瓶',
      text:'鋼瓶掛著 094 車的吊牌。壓力錶歸零，瓶身卻是冰的，像是剛剛才有人吸完最後一口。'}),
    p('XB1_BLANKET','shelf',5.5,-12.58,P,{label:'查看架上的毛毯',
      text:'最上面那條毛毯被摺成枕頭的形狀，中間凹下去一塊。是一顆頭的大小。'}),
    p('XB1_LOCKER','locker',-6.25,-16.58,0,{label:'查看司機置物櫃',
      text:'門縫夾著一張出勤單。車次那一欄寫著 094。人數那一欄，被原子筆戳破了。'}),
    p('XB1_INTERCOM','wallbox',8.78,-2,-H,{label:'湊近聽對講機',
      text:'話筒是拿起來的，擱在箱子上。另一頭有人在數：「……一個。兩個。……一個。」'}),
    p('XB1_BOXES','boxes',7.75,-16.58,0),
    p('XB1_MEMO','notice',2,-16.78,0)
  ],
  ward_service_annex:[
    p('XA_LUNCH','workbench',5.62,4.5,-H,{top:'lunchbox',find:'work_annex_lunch',label:'查看便當盒底下的字條'}),
    p('XA_ROUND','board',-5.82,-6.75,H,{find:'work_annex_round',label:'翻看夾在板上的巡檢單'}),
    p('XA_TRIP','notice',2.5,1.82,P,{find:'work_annex_trip',label:'查看手寫的面板跳脫紀錄'}),
    p('XA_LAMP','drawers',5.62,-5.5,-H,{top:'lamp',toggle:'lamp',label:'工作燈'}),
    p('XA_LOCKER','locker',-3,7.62,P,{label:'查看工務置物櫃',
      text:'裡面掛著一件連身工作服，名條的位置只剩四個針孔。胸前口袋插著一支驗電筆，燈是亮的。'}),
    p('XA_VANES','shelf',-2.25,2.38,0,{label:'查看架上的舊風門葉片',
      text:'拆下來的葉片，每一片都用粉筆編了號。編到七就沒有了。第八片的位置放著一捲床單。'}),
    p('XA_FUSES','boxes',-5.62,-2.25,H,{label:'查看紙箱裡的保險絲',
      text:'換下來的保險絲，全部燒斷在同一個位置。箱蓋內側有人寫：「不是過載。是有人一直在開。」'}),
    p('XA_BUCKET','wetsign',1.62,-2.5,-H,{label:'查看拖把桶',
      text:'桶裡的水是黑的，浮著一層灰。不是灰塵。是燒過的紙。'})
  ]
});

export const layoutFor=zoneId=>EXPLORE_LAYOUT[zoneId]||[];
export const isInteractive=entry=>Boolean(entry.find||entry.puzzle||entry.toggle||entry.text);

// Furniture the base floors draw without a collision box. The art stays where it
// is; these name the objects whose footprint should stop the player.
export const SOLID_FURNITURE=Object.freeze({
  b2_archive:[{name:/^B2_ArchiveDesk$/,pad:.02},{name:/^B2_ArchiveDesk_[AB]$/,pad:.04,min:[1.3,.62]}],
  first_campus_3f:[{name:/^AdminDesk/,skip:/Monitor|Terminal/,pad:.02,merge:true}],
  // Inset to the mattress: the night porter still needs a lane past this bed.
  phantom_6f:[{name:/^Annie_CPR_BurntBed$/,pad:-.12,top:.62}],
  first_campus_2f:[{name:/^ER_NurseDesk_[AB]$/,pad:.04,min:[1.3,.62]}]
});
