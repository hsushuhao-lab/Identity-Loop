// Whoever reads anything in this building learns something about that one night — 0217,
// 409-A, who signed, who shut the door, nobody asked his name, 04:09 — or finds the way.
// Every floor is built here without a screen and every readable thing on it is looked up
// in the lists below. Something new to read needs a line here, with its reason.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as THREE from 'three';

const canvas=()=>{const words=[],store={},context=new Proxy(store,{get:(o,k)=>k==='fillText'?t=>{words.push(String(t));}:k==='measureText'?t=>({width:String(t).length*20}):o[k]??(()=>({addColorStop(){}}))});return {words,getContext:()=>context,style:{}};};
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:canvas};
const quiet=fn=>{const {info,log,warn,error}=console;console.info=console.log=console.warn=console.error=()=>{};try{return fn();}finally{Object.assign(console,{info,log,warn,error});}};
const {WorldRouter}=await quiet(()=>import('../src/world/WorldRouter.js'));
const {FPSController}=await import('../src/player/FPSController.js');

// way: finding one's way. evidence: carried into a talk. story: the route reads it.
// lock: a clue, a key or a lock. thread: part of a side conversation that is still running.
// light: a lamp, nothing to read. paper: everything else, and at most six of those a floor.
const MOST_PAPERS=6;
const PAPERS={
  first_campus_1f:{'1F_INFO_MAP':'way',X17_ticket:'thread','1F_RECORDS_INDEX':'evidence',X1_LOST:'lock',FOUND_ITEM_first_campus_1f:'thread',OPD_NIGHT_DISPENSER:'thread',X1_RADIO:'thread','call:desk':'thread','call:bag':'thread',
    '1F_DOCTOR_ROSTER':'paper','1F_SHOP_TAB':'paper','1F_BLANK_LAMP':'paper','1F_PRAYER_BOOK':'paper',X1_OPERATOR:'paper',X1_REPLY:'paper'},
  first_campus_2f:{WING_2F_WRISTBAND:'evidence',X17_photo:'thread',X2_KEYS:'lock',X2_LAMP:'light','call:first_campus_2f':'thread',
    WING_2F_FILM:'paper',WING_2F_FILMLOG:'paper',WING_2F_QUEUE:'paper',ERA_POSTER_poster_08_er_jane_doe_triage:'paper',X2_NAMELESS:'paper'},
  first_campus_3f:{WING_3F_BOARD:'evidence',X17_paging:'thread',ARCHIVE_PERSONNEL_1998:'story',ARCHIVE_HISTORY_PHOTO_WALL:'story',ARCHIVE_UNINDEXED_HANDOFF:'way',X3_MEMO:'lock',X3_LAMP:'light',
    '302_CLAIM_SLIP':'paper',ARCHIVE_BUILDING_NOTE:'paper',WING_3F_MANUAL:'paper',ERA_POSTER_poster_06_night_shift_attendance:'paper',X3_ROSTER:'paper',X3_TAPE:'paper'},
  first_campus_4f:{WING_4F_TRAYS:'evidence',X17_game:'thread',X4_LOCKER17:'lock','call:first_campus_4f':'thread',
    WING_4F_WHEELCHAIR:'paper',ERA_POSTER_poster_01_restraint_sop:'paper',X4_CHART:'paper',X4_NOTICE:'paper',X4_PLATE:'paper',X4_SWEATER:'paper'},
  first_campus_8f:{WING_8F_PLATES:'evidence',X17_plate:'thread',X8_FILM:'lock',X8_LAMP:'light',HERITAGE_CAMERA_8F:'paper',WING_8F_SEATS:'paper',WING_8F_CROSSING:'paper',X8_CLUB:'paper',X8_ORAL:'paper'},
  skybridge:{XB_OPEN:'lock',X17_bridge:'thread',WING_BRIDGE_SCOPE:'paper',XB_RADIO:'paper'},
  second_campus_1f:{IDENTITY_SECOND_GUARD_LOGBOOK:'story',X17_height:'thread',SECOND_GUARD_PHOTO_ALBUM:'story',XS1_LAMP:'light',WING_S1_COATS:'paper',WING_S1_TIMETABLE:'paper',WING_S1_RETURNED:'paper'},
  second_campus_2f:{SECOND_2F_CCTV_ARCHIVE_WALL:'way',XS2_LAMP:'light',
    BRIDGE2F_BEDTAG:'paper',BRIDGE2F_LOG:'paper',BRIDGE2F_PAD:'paper',BRIDGE2F_RULE:'paper',WING_S2_SAMPLE:'paper',XS2_CCTV:'paper'},
  second_campus_5f:{WING_S5_CHAIR:'evidence',XS5_DRAWER:'lock','call:second_campus_5f':'thread',SECOND_5F_STORAGE_ANNIE:'paper',WING_S5_MEALS:'paper',XS5_RADIO:'paper',WING_S5_ROUNDS:'paper',WING_S5_BOOKS:'paper'},
  phantom_6f:{X6_DUMMY:'lock',X6_LAMP:'light',WING_6F_CARD:'paper',X6_CHECKLIST:'paper',X6_OPENING:'paper'},
  b1_dispatch_hub:{WING_B1_CHECKLIST:'evidence',XB1_TOOLBOX:'lock',FOUND_ITEM_b1_dispatch_hub:'paper',WING_B1_DRAWERS:'paper',XB1_DISPATCH:'paper',XB1_RADIO:'paper'},
  b2_archive:{B2_CARBON_COPY:'story',B2_FINAL_TERMINAL:'story',B2_NAME_STAMP:'story',XB2_SAFE:'lock',XB2_LAMP:'light',WING_B2_SLIPS:'paper'},
  ward_service_annex:{XA_TRIP:'lock',XA_LAMP:'light',WING_ANNEX_LOG:'paper',XA_ROUND:'paper'}
};
const READABLE=new Set(['archive_document','x17_trace','era_poster','explore_prop','last_call','chalk_page','keepsake','ward4b_file','flask_record','rain_boots']);
// What every paper has to touch: one of the facts of that night.
const LINE=/0217|017|409|33|三十三|不詳|姓名|名字|全名|誰問|簽|0?94|已閱|排煙|報修|班表|名牌|第八|八個|手圈|三十二|32 ?床|值班醫師|沒有打勾|輪椅|六樓|四樓|人數|身分|第三十六|三十五格|夜班合照|約束|過橋|十月十二日|四點零九|兩聲|掛了/;

const failures=[];
const fail=text=>failures.push(text);
const seen={},printed=new Map(),objects={};
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
const router=new WorldRouter(scene,camera,new FPSController(camera,{addEventListener(){}},[],[],[]));
for(const zoneId of Object.keys(PAPERS)){
  const zone=quiet(()=>router.loadZone(zoneId)),list=PAPERS[zoneId];
  seen[zoneId]={};objects[zoneId]=new Set();
  for(const item of zone.interactables){
    const data=item.userData||item;if(!data?.id)continue;
    objects[zoneId].add(data.id);
    if(!READABLE.has(data.type)&&!data.pages)continue;
    if(data.type==='credential_drawer_316'||/^(3F_ADMIN_|BED33_|302_CODE|SECOND_CHEST_|ER_|316_)/.test(data.id))continue;// the route's own papers, checked by the story tests
    const id=data.type==='era_poster'?data.id.replace(/_\d+$/,''):data.id;
    const reason=list[id];
    if(!reason){fail(`${zoneId}: ${id}（${data.label}）is readable and on no list`);continue;}
    seen[zoneId][id]=reason;
    if(!/^(看|查看|查閱|翻看|翻閱|翻開|讀|閱讀|播放|按下|拉開|抽出|檢查|從望遠鏡|打開|關掉|操作|十七號|護理站上鎖|工務鐵盒|攝影社底片櫃|封存層保險盒)/.test(data.label||''))fail(`${zoneId}: ${id} prompt does not say what it is: ${data.label}`);
    if(reason!=='paper')continue;
    const {FINDS}=await import('../src/story/ExplorationFinds.js'),entry=data.entry;
    const text=[data.documentTitle,...(data.pages||[]),entry?.lines,...(entry?.find?[FINDS[entry.find].title,...FINDS[entry.find].pages]:[]),data.posterData?.commentary,data.posterData?.title].filter(Boolean).join('\n');
    if(!LINE.test(text))fail(`${zoneId}: ${id} says nothing about the night: ${text.slice(0,60)}`);
  }
  for(const id of Object.keys(list))if(!seen[zoneId][id])fail(`${zoneId}: ${id} is on the list and not on the floor`);
  const papers=Object.values(seen[zoneId]).filter(reason=>reason==='paper').length;
  if(papers>MOST_PAPERS)fail(`${zoneId}: ${papers} papers, at most ${MOST_PAPERS}`);
  zone.zoneGroup.traverse(mesh=>{
    for(const material of [mesh.material].flat()){
      const words=material?.map?.image?.words;
      if(words?.length)printed.set(words.join('').replace(/\s+/g,''),zoneId);
    }
  });
}

// ── printed on walls, doors, boards and things ───────────────────────
const SIGNS=[
  ['room names, numbers and directions',/^(\d{3}|[A-Z]{0,3}\d?[A-Z-]*\d*)?(病房|護理站|儲藏室|感應|天橋感應門|第[一二]院區感應門|急診留觀區|留觀區感應玻璃門|急診山側感應門|2F急診$)|[↑↓←→↖↗↘↙◀▶]|電梯|樓層|門診區|往第[一二]院區|第[一二]院區|院區平面圖|跨院天橋|8F院史展|查哨點|大廳西側|急診夜間出入口|醫師值班室|房間|撥0轉總機/],
  ['the name of a room',/^(重症區19–22床|健康檢查處.*|體檢報到.*|福利社・用餐區|祈禱室|病歷室|放射科.*|暗房|片庫|超音波室|急診留觀區|急診等候區|晨會教室|復健室・配藥室|配膳間.*|配膳區配膳間・餐具清洗|餐具清洗間餐盤請分類放|家屬等候區.*|院史館|舊禮堂|觀景平台|天橋走道(往第二院區)?|收發室|洗衣房|檢驗科|檢體冷藏室|警衛寢室|錄影帶庫|日光室|配膳角|觀察室|太平間前室|救護車庫房|舊鍋爐房|水塔機房|兒童遊戲室.*|病歷庫房|中央廚房|送餐貨梯往四樓配膳間|伊斯蘭祈禱室|請脫鞋入內鞋子放架上。|閱覽區|物理治療室|職能復健室|空中花園|運動場住院病友活動用|理髮部洗・剪・燙|機房|血庫|備藥室|急診值班室|護理站員工出入|吸菸室|病友畫廊|家屬室.*|配藥室.*|藥品冰箱停用|貨梯停用|停用請搭客用電梯|器材儲藏室.*|文史館.*|候診區.*|志工服務隊|志工服務台.*|\d{3}|[1-8]F?|409-A|\d)$/],
  ['the fourth floor: supper kept for whoever has not come back; cards with the names of things, the last of them without a name',/^(配膳室夜班用餐區|夜班用餐區留一份給沒回來的人。碗自己洗。|語言治療室|看著鏡子說啊、衣、鳥、欸、喔不急，嘴巴先記得。|杯子|鑰匙|鞋子|椅子|碗|＿＿＿)$/],
  ['the numbered consulting rooms: every plate, and the last number each lamp called',/^門診(診間)?\d{2,3}–\d{2,3}$|^02內科03外科04骨科05小兒科201家庭醫學科202眼科203耳鼻喉科205牙科[0-9]+$/],
  ['the numbers of the observation beds, on the plates and on the floor',/^((0[1-9]|1\d|2[0-4])(留觀床|重症床)(0[1-9]|1\d|2[0-4]))+$/],
  ['the badges of whoever is awake on the other floors (NightFolk.js)',/^青嶺醫療中心(阿鳳姨中央廚房|駱先生圖書館|宋以晴醫學生|洪伯園藝志工|游伯收發室|葉佩珊檢驗科|鄭秋霞洗腎室|邱建成手術室|秀蓉照服員|曾先生家屬|余爺爺住民|江奶奶住民)$/],
  ['the badges of the two who are up in the open ward',/^青嶺醫療中心(阿坤工務|老蔡推床員)$/],
  ['the hall of the second campus: the plate of the way out, the last bus, the shelf for what is left at the desk',/^(山側平台|跨院接駁今晚末班094已到院下一班停駛←收發室|代領物品請登記全名。沒有寫名字的，先放格子裡。)$/],
  ['the pigeonholes of the mail room, one for every floor',/^(一院1F|二院1F|院外|查無此人)$/],
  ['the salon: whose turn it was that afternoon, one of them only 「醫師」, and her badge',/^14:30洗＋剪507阿嬤15:10剪洗衣房16:05剪「醫師」16:40剃頭＿＿＿$|^青嶺醫療中心寶珠姨理髮部$/],
  ['what number seventeen left on the walls (Xiaoman.js)',/^(過號未領017|十分鐘|四歲五歲六歲七歲劉小滿)$/],
  ['the page for four hands and the plate on the grand (FourHands.js)',/^院慶四手聯彈[\di]+$|^院慶紀念夜班全體同仁合送$/],
  ['0217 written in the sand, a figure at a time, and the date on the microfilm',/^(00|22|11|77|十月十二日四樓)$/],
  ['what comes out of it',/^飲水機$/],
  ['the storeys beside the model of the hospital: one of the eight has nothing on it; the plate of the iron lung',/^8F7F5F4F3F2F1F$|^鐵肺民國四十八年小兒麻痺病房停用後移交院史館$/],
  ['the chief residents on the third floor, the last frame without one; the pictures of the eighth floor',/^總醫師民國八十([四五六]年|七年照片未送)$|^(山谷壁畫原稿一樓磁磚牆依此燒製|吊裝天橋開工那一天，到了六個人|舊禮堂坐滿的那一次|水庫黃昏攝於八樓花園|玉蘭病友作品，未署名)$/],
  ['the way to the bridge: a length of its girder with a hole left open, the washing lines on the roof',/^(天橋鋼樑一截八個孔，七顆鉚釘|屋頂曬衣場天亮以前，請把自己的收走)$/],
  ['the glass cases of the gallery: seven of something and then one that is missing',/^(護士帽三代最後一頂，沒有繡名字|跨院天橋模型兩院之間，六十公尺|候診號碼牌0217沒有歸還|巡夜燈・手鈴・懷錶錶停在四點零九分|第八件展品出借中借用人：)$|^0201(02(?!17)\d\d){22}$/],
  ['the lounge of the doctors with its bath, the notice on the glass of the smoking room beside it, and the hatch where medicine is given out',/^(203醫師交誼廳|撞球本月積分內科七外科五十二最後那一格，誰寫的？|衛浴|交誼廳公約一、球桿放回架上二、電視十二點關三、借躺寫全名四、有人叫，就去|請隨手關門煙會跑進202|配藥室領藥請按鈴報全名|三讀五對讀床號讀藥名讀姓名沒有姓名的，不發有人催，也不發)$/],
  ['the doors to the stairs, locked at night',/^安全梯$/],
  ['what writes itself on the board of the doctors’ lounge 203, and on a pager without a battery',/^(起來，輪到你了|你叫什麼？|我在路上)$/],
  ['behind 201 and 202: who sleeps, the months on the racks of tapes, the card where one is missing, what the camera at the bridge shows',/^(有人在睡鞋子放外面燈只開一盞|(八月・九月|九月・十月)兩院區每日一箱|七月以前待消磁|已借出CAM02十月十二日在202桌上|消磁機消了就沒有了。先看清楚日期。|CAM04二樓連通口01:1[46])$/],
  ['the meals kept for the night on the fifth floor, one of them for a post and not for a name',/^(夜間留餐504A許阿福軟・吃完了507空退值班醫師留一份|值班)$/],
  ['the two lines beside the stage of the old hall',/^(視病猶親|守夜如晝)$/],
  ['the two meeting rooms of the third floor: their names, and what writes itself under the minutes on the white board',/^(會議室[一二]|第八位已到|請先坐下)$/],
  ['the rack of sauces beside the stove of 203',/^醬油烏醋米酒麻油辣椒醬豆瓣醬沙茶豆腐乳鹽糖胡椒五香八角沙拉油太白粉味精麵線$/],
  ['the doctors’ lounge 203: which door is which, the game that counts down, the only thing saved in it, the roster on the computer and the question typed below it',/^(廁所|淋浴|CONTINUE\?[123]|FILE1NAME|DUTY10\/1219:0021:0023:0001:0002:1704:09|>我在哪一床？)$/],
  ['the third floor: its library, the charts of the meeting room, what 302, 316 and the storeroom keep of that night',/^圖書館$|^今晚總值一線值班醫師二線值班醫師總值值班醫師都是同一種筆跡$|^器材借用登記十月十日點滴架已還十一日監視器已還十二日輪椅未還$|^圖書館閱覽到晚上九點。夜裡還書，投進箱子。$|^新書架《急性處置手冊》第四版《病歷書寫》《夜班》（已借出）$|^(脊椎|心臟)$/],
  ['which desk does what',/掛號|批價|領藥|門診藥局|門診診間|請先取號|看診中|看診號|自動報到|夜間候位|過號重播|候診|正門|夜間門診|急診檢傷與護理站|急診醫學部|警衛|管制|監控室|總醫師辦公室|行政辦公室|夜間寄物室|寄物卡|家屬等候處|車輛封存區|兩院區地下|臨床技能中心|值勤聯絡|調度室|工務電梯|逃生門|封存|覆核|出院章移交簿|後勤|CHINGLING|急診初診／視檢|到院先報姓名|檢傷櫃台|急診醫師診療研究室|^0\d留觀床$|行政課|值勤名冊|夜班志工|工務專用/],
  ['who may pass, who signs, who was asked',/姓名|名牌|名條|全名|名字|簽名|本人|手圈|不詳|核對|身分|登記|留觀不過夜|去處|無病人|三十二床|備鑰|鑰匙/],
  ['that night, on paper',/^曇花四樓409認養人：$|0217|0409|409-A|409整修|環境消毒|1998|094|第三版|夜班合照|不詳男|評鑑|五樓一聲|說明會|座位|阿福伯|不列入|今日值班|值勤補登|2117|21:17|值班提醒|三樓醫療行政|每週一重設|每日往返|天橋落成|空白|輪椅|晨會|胸悶|陳怡君|出院單|風道驗收|風扇|聽診器|祝守恆|EMERGENCY/],
  ['machines and labels on things',/^(829614649114------979422|院內資訊系統.*|123456789.*|CH0\d.*|席位.*|錄影.*|HR84.*|L|安|017.*|青嶺(病房感應卡|文史|值班感應卡|504|316).*|B-PANEL.*|夜間交班確認|1998夜班名冊.*|一般垃圾.*|青嶺茶房.*|失物暫存.*|遠距視力表.*|輪班|訪客簿.*|(院內留影)+|曝光中.*|鍋爐停用.*|今日餐點.*|福利社熱食.*|博愛座.*|入院須知.*|夜間窗口.*|急救第一步.*|今日演練.*|四樓護理站床頭呼叫盤.*|夜間急診.*|巡查山側.*|推床注意.*|IDENTITYARCHIVE.*|6)$/],
  ['the album pages of the story',/FRAMES/],
  ['a word for the dead at a small altar',/^(無名之靈|一路好走|夜巡平安)$/],
  ['what he wrote on the yellow tags and what stands beside the things he mended: the slip itself, a card of the library desk, the strip on the machine that is to wait ten seconds, her outline on the tool board, her picture, his pencil beside the new switch, the paper round its wires, the camera of the hall at 01:38, the collar of his jacket, the red tag of the repair that was never done (YellowTags.js)',
    /^(報修單吊聯.*修的人看過試過已閱|手寫資料不收。請送總務組印製。|說不出來的，先不要替他說。等十秒。|我的|整棟樓都會亮|紫的先接，那是備援。再來紅、黑、綠。|集滿五張|CAM0101:38|無名，不洗。|故障已閱)$/],
  ['a cabinet or hook says what is in it',/^(值班茶水|陪病茶水|辦公室茶櫃|行政留件|科秘書舊卷|院史索引|器材保養|護理站清潔布巾|儲藏室清點|展廊寄存|西端伸縮縫|東端風雨尺|山側值勤雨具|訪客簿留存|訪客寄傘處|連通口備毯|夜班外套|回放機檢修掛板|值班室衣鉤|值班室交接冊|工務線盤|交車單留存|舊案索引|檢修前室工具板|工務擦拭布|急救演練講義|急診備用毯)$/]
];
// Lived-in corners of the duty rooms: supper, an exam, the shower, a drawing of a chest, a calendar.
// They read as what they are and give no prompt.
const LIVED_IN=/^(宵夜牛肉麵|便當在桌上|考試下禮拜！！|淋浴間水很燙先開冷的|胸腔（大概）|有人在睡過橋回來的人請輕聲)$|^10月1234567|臨床教學留影/;
for(const [text,zoneId] of printed){
  if(!text||LIVED_IN.test(text)||SIGNS.some(([,pattern])=>pattern.test(text)))continue;
  fail(`${zoneId}: printed and on no list: ${text.slice(0,90)}`);
}

// ── gone, and gone for good ──────────────────────────────────────────
const REMOVED=['小滿','小滿的守則','小滿的畫','小滿留下','跳房子','紅雨鞋','小紅雨鞋','玩具電話','撤稿','退藥盤','綠衣遞溫水','舊 404','四樓病房夜班守則','替身妄想','現實感喪失','複雜性幻聽','電氣痙攣','院史大事紀','歷任院長','病友聯展',
  '讀作品題記','值夜手記','末班以後','茶水簿','器械沖洗表','家醫科・過號單','視力檢查紀錄','漏雨紀錄','活動點名冊','夜班借物簿','青色熱水瓶','退幣口','抱怨單','林主任','棋譜','拍立得','雨傘名條',
  'MAIN ENTRANCE','NIGHT GALLERY','HERITAGE &','不要把它們當成時間','只收舊硬幣'];
const root=new URL('../',import.meta.url);
const files=dir=>readdirSync(new URL(dir,root),{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(dir+entry.name+'/'):/\.(js|css|html)$/.test(entry.name)?[dir+entry.name]:[]);
for(const file of [...files('src/'),'index.html','style.css']){
  let text=readFileSync(new URL(file,root),'utf8');
  // The one place that may still know the word: the filter that keeps an old save's retired notes out of sight.
  if(file==='src/story/NightPromises.js')text=text.replace('/小滿|車票|','/車票|');
  // 小滿 is number seventeen, who waits in the hall and asks for names (Xiaoman.js). She may be named there, at
  // the glass, and by the two who say who number seventeen is; her drawings, keepsakes and rules stay away.
  // Her father writes to her on the tags he left, so she is named in YellowTags.js as well, and nowhere else in what belongs to them.
  if(/story\/(Xiaoman|YellowTags)\.js$|Glass(Visitor|Invitation)\.js$|ScareLibrary\.js$|DialoguePortrait\.js$|^style\.css$/.test(file))text=text.replaceAll('小滿','');
  if(file==='src/story/WitnessQuestions.js')text=text.replace('工務組的。小滿以前住過院','工務組的。').replace('家屬。小滿不知道','家屬。');
  for(const phrase of REMOVED){
    if(text.includes(phrase))fail(`${file}: 「${phrase}」 is back`);
  }
}

// ── every hint points at something that is there ─────────────────────
const {callLead}=await import('../src/story/LastCall.js'),{TRACES,traceLead}=await import('../src/story/Xiaoman.js');
const {interviewLead,people}=await import('../src/story/NightInterviews.js');
const {familyLead,familyDirection}=await import('../src/story/FamilyRound.js');
const {legendLead}=await import('../src/story/HospitalRules.js');
const {PUZZLES}=await import('../src/story/ExplorationFinds.js');
const {EXPLORE_LAYOUT}=await import('../src/art/ExplorationLayout.js');
const {SIDE_IDS}=await import('../src/story/SideReplies.js');
const GONE=/病友畫廊|題記|剪報|退藥|貨梯|題字|封條背面|茶水簿|小滿|紅線/;
for(const zoneId of Object.keys(PAPERS)){
  const run=evidence=>({evidence,completedStoryModules:[]});
  if(traceLead(zoneId,{evidence:{}})&&!TRACES.some(t=>t.zone===zoneId&&objects[zoneId].has('X17_'+t.id)))fail(zoneId+' sends the player to something of number seventeen that is not there');
  if(callLead(zoneId,{})&&!(objects[zoneId].has('call:'+zoneId)||objects[zoneId].has('call:bag')))fail(zoneId+' sends the player to a recorder that is not there');
  for(const role of ['LI','ZHANG','ZHOU','CHEN'])for(const evidence of [{},{'interview:first_campus_1f':{}},{'interview:sealed':{},'interview:first_campus_1f':{}}]){
    const lead=interviewLead(zoneId,role,evidence);
    if(GONE.test(lead))fail(zoneId+' '+lead);
    if(/有副本/.test(lead)&&![...objects[zoneId]].some(id=>id.startsWith('cabinet:')))fail(zoneId+' has no cabinet for: '+lead);
  }
  if(GONE.test(legendLead(run({'rule:glass':{}}),zoneId)||''))fail(zoneId+' '+legendLead(run({'rule:glass':{}}),zoneId));
}
for(const evidence of [{},{'4b:family':{}},{'4b:family':{},'4b:bed404':{}}]){
  const run={evidence};
  assert(familyLead(run)&&familyDirection(run));
  if(GONE.test(familyLead(run)+familyDirection(run)))fail('family: '+familyLead(run));
}
// Every row the notebook can show has its reason, and no reason is left without a row.
const {SIDE_TIES}=await import('../src/story/NightQuestions.js');
const director=readFileSync(new URL('src/story/IdentityRouteDirector.js',root),'utf8');
const rows=new Set([...director.matchAll(/id:'([\w-]+)',state:'optional'/g)].map(match=>match[1]).concat(['side-rain','side-switchboard','side-guard','side-desk','side-order']));
assert.deepEqual([...rows].sort(),Object.keys(SIDE_TIES).sort());
// The free walk tells the same night: every place it opens at has words on the line, and none of the four is named.
const {leads,signals}=await import('../src/story/OpenCase.js');
for(const lead of leads){
  const text=[lead.label,lead.body,...lead.answers.flat(),lead.proof].join('\n');
  if(!LINE.test(text))fail('OpenCase '+lead.id+' says nothing about the night');
  assert.doesNotMatch(text,/守恆|承禮|啟文|柏勳|轉院|教學編號|033/);
  assert(signals[lead.id].length);
}
for(const [id,puzzle] of Object.entries(PUZZLES)){
  const props=Object.values(EXPLORE_LAYOUT).flat();
  assert(props.some(entry=>entry.puzzle===id),id);
  for(const need of puzzle.needs)assert(props.some(entry=>entry.find===need),id+' needs '+need);
}
assert(objects.first_campus_1f.has(SIDE_IDS.guard)&&objects.b2_archive.has(SIDE_IDS.desk)&&objects.second_campus_2f.has(SIDE_IDS.phone)&&objects.second_campus_5f.has(SIDE_IDS.bedside));
assert.equal(Object.keys(people).length,7);

if(failures.length){console.error(failures.map(text=>'FAIL '+text).join('\n'));console.error('\n'+failures.length+' readable things are off the line');process.exit(1);}
console.log('PASS',Object.entries(seen).map(([zone,list])=>zone.replace('_campus','')+' '+Object.values(list).filter(reason=>reason==='paper').length).join(', '),'papers;',printed.size,'printed texts, no lead without its object');
process.exit(0);
