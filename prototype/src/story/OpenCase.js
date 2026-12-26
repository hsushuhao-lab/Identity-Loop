// What happened that night, told by people, papers and places in any order. Every line
// here agrees with docs/narrative-v3/bible.md 2.1–2.3 and none of them names a doctor.
// One independently corroborated account per column. No required order or return trip.
export const kinds=['證詞','紀錄','現場'];
const lead=(id,floor,kind,label,speaker,body,one,two,proof)=>({id,floor,kind,label,speaker,body,answers:[one,two],proof});
export const leads=[
 lead('training','16',2,'技能中心・訓練人偶','六樓　／　燒焦的器材','訓練人偶的手腕上套著演練用的手圈：「不詳男」。床邊的評分表寫著，人偶送修，由人代替。',
 ['翻過手圈來看','背面是空的。沒有人寫上名字。'],['看評分表最後一行','「四個人都沒有先問他是誰。」'],'急救演練時，手圈上也沒有名字。'),
 lead('dispatch','1B1',1,'調度室・行車紀錄','B1　／　跨院調度紀錄','車次　094　　　到一院　23:55\n車上　一人\n領取　409 門鑰匙、轉送封套\n回程　＿＿＿＿',
 ['看領取那一欄','批示已經簽好了。那時候還沒有人被送進去。'],['看回程那一欄','是空的。車沒有開回二院。'],'409 的鑰匙先領走，人是後來才送的。'),
 lead('archive','1B2',2,'封存層・舊終端','B2　／　結案錄音','「職員七名，身分不明之約束病人一名。」念名冊的人停了一下。「那一名，有誰認得？」沒有人回答。',
 ['聽完最後一段','「那就寫不詳。」紙被翻過去了。'],['倒轉再聽一次','底下還有一個聲音，很小：「他那晚明明在值班。」'],'結案的名冊上，第八個人沒有名字。'),
 lead('lin','14',0,'護理站・林婉真','林婉真','「四樓只有三十二床。409 不列床位，放一個人進去，數字也不會變。」她把護理紀錄翻過來蓋住。',
 ['問她蓋住了什麼','「上面寫，409 封閉房，無病人。字是我的。」'],
 ['請她說完那一晚','「我隔著門認得他的聲音。我打了電話。電話那頭說，那位醫師今晚沒有班。」'],'林婉真隔著門，認得 409 裡的人。'),
 lead('bed','14',0,'408 C 床・病人','408C 病人','他把收音機關小。「牆那邊敲四下，停一下，再敲九下。不是水管。水管不會數數。」',
 ['把收音機關掉，陪他聽','四下。停。九下。他用手指在被子上跟著數。'],
 ['問他有沒有按鈴','「按了。護理師來了，在 409 門口站了很久。」'],'408C 聽見 409 有人敲牆，四下、九下。'),
 lead('guard','11',0,'大廳・王世榮','王世榮','「鑰匙要有書面才能借。那天晚上有一張，批示簽得好好的，我就給了。」',
 ['翻他的鑰匙簿','「01:30，409 門鑰匙，還。備註寫，用畢。」'],
 ['問後來還有誰來要','「有兩個人。都沒有書面。我兩次都說不行。」'],'409 的鑰匙 01:30 還回警衛台。後來兩個人來要，沒有要到。'),
 lead('office','13',1,'316 辦公室・班表','316　／　夜班班表','1998 年 10 月 12 日　夜班　正本\n第一線　（原來的名字用紅筆劃掉）\n複核　「二線」章',
 ['把底聯疊上去','底聯還是原來的名字。'],
 ['讀邊上的鉛筆字','「評鑑完要改回來。」沒有人改回來。'],'班表第一線的名字，下午改過。底聯沒有改。'),
 lead('order','14',1,'護理站・處置單','醫囑單　／　處置聯','單號　0217　　　病人　不詳男\n尋獲後送 409-A（不列床位）\n保護性約束，待日間確認身分\n問過本人　＿＿＿＿',
 ['看簽章','「第一線」的章，22:30。'],
 ['看「問過本人」那一格','空的。別的格子都打了勾，只有這一格沒有。'],'0217 的單子是齊的，只有「問過本人」沒有人填。'),
 lead('er','12',1,'急診・檢傷底聯','急診　／　原始聯','1998-ER-0217　　　建檔　20:05\n不詳男　／　躁動　／　自稱院內人員\n姓名　＿＿＿＿',
 ['比對紙本','紙本上有人用手寫補了名字和單位。電腦沒有收。'],
 ['看結案欄','空的。人早就走了，號碼還開著。'],'0217 是 20:05 開的號碼，一直沒有人關掉。'),
 lead('history','18',1,'院史長廊・合照','院史室　／　謝玉琴','「牌子上七個名字，第八行是空的。來參觀的人都以為還沒刻完。」',
 ['問第八個是誰','「名冊說，他那晚沒有排班。所以不列入。」'],
 ['問她有沒有別的紙','「底聯在我抽屜。我應該拿著它上樓。」'],'八樓銅牌的第八行，是空的。'),
 lead('seal','14',2,'409・整修封條','409 門外','封條上寫「整修封閉」。從小窗看進去，裡面有一張鐵床，床欄磨得發亮。',
 ['照亮封條','沒有施工單位，也沒有工期。'],
 ['貼著門聽','很輕。四下，停一下，九下。'],'409 寫著封閉，裡面有床。'),
 lead('bridge','B',2,'跨院天橋・對景窗','天橋窗邊','地上有兩道輪椅的輪痕，往一院。只有去的，沒有回的。',
 ['順著輪痕看','左前輪那一道比較深。過了中段，痕跡歪了一下。'],
 ['對準對岸看','一院四樓最邊邊那一間，沒有窗簾，也沒有燈。'],'有一台輪椅過橋往一院，沒有回來。'),
 lead('monitor','22',2,'監控室・202','監控室　／　席位 01','畫面右下角是 01:15。推輪椅的人低頭看單子，一次都沒有抬頭。坐著的人一直往後偏著頭跟他說話。',
 ['看坐著的人','經過鏡頭底下，他抬起一隻手。'],
 ['看畫面底下那行字','門禁印的是卡號。它不認臉。'],'01:15，一台輪椅過橋。坐著的人醒著，會講話。'),
 lead('second','25',1,'504 B 床・轉送單','醫囑單　／　轉送聯','單號　0217\n由　504A　　　往　第一院區 409-A\n姓名　不詳男',
 ['詢問床上的病人','「504A 是許伯伯。他還在睡。他們推走的是別人。」'],
 ['看隔壁床尾的名條','剪得很直，只剩一個「許」字。'],'單子寫 504A，坐上輪椅的卻是別人。'),
 lead('log','21',0,'警衛台・值勤簿','二院警衛・趙志成','「一點十五分，往一院。推的一位，坐的一位。單子齊全，就放行了。」',
 ['問有沒有人問名字','「單子上寫不詳男。沒有人問。」'],['問推的人是誰','「他只寫了兩個字，醫師。」'],'過橋的登記上，兩個人都沒有名字。')
];
export function register(log,id,answer){
 if(!Object.hasOwn(log,id))log[id]=answer;
}
export function verdict(log){
 const found=kinds.map((_,k)=>leads.filter(l=>l.kind===k&&Object.hasOwn(log,l.id)));
 return {found,ready:found.every(group=>group.length)};
}
export function chapter(log,role){
 const first={LI:'office',ZHANG:'lin',ZHOU:'history',CHEN:'bridge'}[role];
 const chapters=[
   [first,'第一章　改過的班表'],
   [role==='ZHANG'?'order':'bed','第二章　四樓的證人'],
   [role==='CHEN'?'order':'seal','第三章　封起來的那一間']
 ];
 const next=chapters.find(([id])=>!Object.hasOwn(log,id));
 return next?{id:next[0],title:next[1]}:{title:'終章　夜班點名'};
}
export const zones={'11':'first_campus_1f','12':'first_campus_2f','13':'first_campus_3f','14':'first_campus_4f','15':'first_campus_5f','17':'first_campus_7f','18':'first_campus_8f','B':'skybridge','21':'second_campus_1f','22':'second_campus_2f','25':'second_campus_5f'};
export const floors={'11':'一院 1F','12':'一院 2F','13':'一院 3F','14':'一院 4F','15':'一院 5F','17':'一院 7F','18':'一院 8F','B':'天橋','21':'二院 1F','22':'二院 2F','25':'二院 5F'};
export const signals={
 training:['FLOOR6_STETHOSCOPE_SEARCH','FLOOR6_STETHOSCOPE_INSPECT'],
 dispatch:['CHEN_DISPATCH_BOARD','CHEN_DRIVER_LOG'],
 archive:['B2_ARCHIVE_TERMINAL'],
 lin:['staff:lin','WARD_CALL_QL32','IDENTITY_4F_NURSE_STATION','night-station:ward'],
 bed:['staff:bed','408C_BED_PLAQUE'],guard:['OLD_GUARD_POST','staff:guard'],
 office:['DUTY_LOG','316_PHONE','3F_ADMIN_ROSTER_TASK','316_SPARE_KEY','staff:office'],
 order:['BED33_ASSIGNMENT','BED33_HIS_409','4F_DUTY_COMPUTER','IDENTITY_4F_CLINICAL_CART'],
 er:['night-station:er','ER_ARRIVAL_PHOTO','staff:er'],
 history:['IDENTITY_HISTORY_GROUP_PHOTO','HERITAGE_CAMERA_8F','staff:history'],
 seal:['BED33_409_SEALED','room_409'],bridge:['night-station:bridge','EAST_BANK_SIGHT'],
 monitor:['SECOND_2F_CCTV_DESK','SECOND_2F_CCTV_ARCHIVE_WALL','IDENTITY_SECOND_2F_CCTV_PHONE','staff:monitor'],
 second:['SECOND_CHEST_PATIENT','SECOND_CHEST_TRANSFER','staff:second','IDENTITY_SECOND_5F_NURSE_STATION'],
 log:['IDENTITY_SECOND_GUARD_LOGBOOK','SECOND_GUARD_PHOTO_ALBUM','staff:watch']
};
export const serviceFloors=[
 ['16',6,'phantom_6f','phantom_6f_lift','6F 臨床技能中心','FLOOR6_SAFE_RETURN'],
 ['1B1',-1,'b1_dispatch_hub','chen_b1_dispatch','B1 救護調度室','CHEN_DISPATCH_SERVICE_LIFT'],
 ['1B2',-2,'b2_archive','b2_archive_entry','B2 封存層','B2_ONE_WAY_EXIT']
].map(([key,floorNum,zoneId,spawn,label,exit])=>({key,floorNum,zoneId,spawn,label,exit}));
for(const f of serviceFloors){zones[f.key]=f.zoneId;floors[f.key]='一院 '+f.label.split(' ')[0]}
