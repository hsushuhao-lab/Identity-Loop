// One independently corroborated account per column. No required order or return trip.
export const kinds=['證詞','紀錄','現場'];
const lead=(id,floor,kind,label,speaker,body,one,two,proof)=>({id,floor,kind,label,speaker,body,answers:[one,two],proof});
export const leads=[
 lead('training','16',2,'技能中心・安妮','六樓　／　燒焦的器材','塑膠皮膚上還留著膠帶。撕開一角，底下是兩層腕帶。外面印著 409-A，裡面是教具編號 033。',
 ['把腕帶翻回去','背面抄著夜班人員的名字。'],['聽聽胸腔','空心的塑膠裡，傳來了點名聲。'],'第 33 個腕帶套在訓練人偶上。'),
 lead('dispatch','1B1',1,'調度室・行車紀錄','B1　／　跨院調度紀錄','派車　0 趟　　　擔架　未出庫\n唯一登記移動的是訓練器材 033。\n附註　夜班演練後歸還六樓',
 ['檢視簽章','這是工務章，沒有司機的簽名。'],['看里程表','首末里程一樣。這班車根本沒有發動。'],'救護車未出勤，器材移動被抄作跨院接送。'),
 lead('archive','1B2',2,'封存層・舊終端','B2　／　火警錄音','「留守救人的，都填轉院。人送走了，家屬就不會來要失蹤名冊。」磁帶轉了半圈，錄音機裡只剩下咳嗽聲。',
 ['聽完最後一段','「把他們寫回去。家屬總得知道他們最後在哪裡。」'],['倒轉磁帶','同一句話又傳出來。這次多了你的聲音。'],'封存錄音記下了火警當晚沒能完成的點名。'),
 lead('lin','14',0,'護理站・林婉真','林婉真','「先別簽。四樓只有三十二床。這張單子每次印出來，都會把一個值班的人寫成病人。」她把複寫紙翻了過來。',
 ['問她的手怎麼了','「我拿剪刀剪斷了呼叫線。你看，還在響。」她掌心黏著一小截銅絲。'],
 ['請她說完上一班的事','「我最後一次念到第三十三床，有人從警衛台答了聲『到』。後來他的名字就從輪班表上掉了。」'],'林婉真親點了 32 床。第 33 個聲音來自值班線。'),
 lead('bed','14',0,'408 C 床・病人','408C 病人','他把收音機關小，讓出半邊枕頭。「耳朵貼著牆。你聽，先是有人在點名，然後才是推床。」',
 ['把收音機關掉，陪他聽','牆裡的聲音停了。他鬆開手指。「剛才有人叫你。你沒答，真好。」'],
 ['問他記得誰的名字','「王世榮。那個每天給我換電池的警衛。他有自己的椅子，哪來的病床？」'],'408C 聽見值班人員被當成病人點名。'),
 lead('guard','11',0,'大廳・王世榮','王世榮','「今晚沒放一張推床出去。有人要是說我送了病人，叫他拿底片來。」他把自己的板凳往你這邊挪了挪。',
 ['請他守著門','「你看後面牆上這張。那天我坐在這裡，照片裡推床的怎麼也是我？」'],
 ['翻他的簽到簿','「出入簿上，十點十七分。一次我在值班欄簽的，另一次在病人欄。你看，連墨水暈開的地方都一樣。」'],'王世榮沒有放行。交接欄複製了他的簽名。'),
 lead('office','13',1,'316 辦公室・交班簿','316　／　原始交班簿','1998 年 10 月 12 日　夜班　　QL-0409-33\n職別　值班人員　　　　接收人　＿＿＿＿\n「同一個人，不能既是交班的人，又是被交出去的人。」',
 ['把兩聯疊在一起','簽名重合。第二聯的「員工」改成了「病人」。'],
 ['讀鉛筆小字','「別擦掉名字。把它寫回值班欄。」底下有一枚藍色指印。'],'交班簿是原件。第二聯改了欄名，沒有接收人。'),
 lead('order','14',1,'護理站・床位分配聯','醫囑單　／　床位分配聯','聯號　QL-0409-33　　　　第一院區 4F\n預填　409-A　／　第 33 床\n接收人簽名　＿＿＿＿　　　來源　夜班名冊',
 ['沿著壓痕讀','病人姓名底下壓著「當值人員」四個字。'],
 ['找接收人','背面一片空白。章印得很深，簽收欄卻連筆尖都沒碰過。'],'第 33 床取自夜班名冊，兩聯均無簽收。'),
 lead('er','12',1,'急診・檢傷底聯','急診　／　原始聯','檢傷號　033　　　用途　教學\n入院　無　　轉送　無　　練習人偶　安妮\n頁邊有人寫著「那晚送走的，只有器材。」',
 ['比對日期','這是火警當晚留下的練習單。'],
 ['查看複寫聯','練習單壓在夜班表上，寫穿了三張紙。'],'急診 033 是器材演練，沒有病人入院。'),
 lead('history','18',1,'院史長廊・合照','院史室　／　謝玉琴','「照片裡的人，第二天都沒來上班。有人要我寫調職。我把底片藏在這裡。」',
 ['翻到底片背面','「夜班人員點名，禁作入院名冊。」署名是謝玉琴。'],
 ['看相紙缺角','缺角的形狀恰好吻合一張複寫聯。照片背面還沾著印泥。'],'1998 年的點名單被當成了入院名冊。'),
 lead('seal','14',2,'409・整修封條','409 門外','封條連門縫一起漆住，漆面沒有裂口。四下輕響。停了一會兒，又響了九下。',
 ['照亮封條','封存日期早於轉入日期。封條下壓著半截剪斷的電話線。'],
 ['貼著門聽','每一聲都來自門外。最後一下在你的胸牌上。'],'409 從未啟封。敲擊聲出現在封條外。'),
 lead('bridge','B',2,'跨院天橋・對景窗','天橋窗邊','窗裡有一列推床的倒影。地面剛拖過，卻沒有一條輪印。玻璃下方還夾著一截舊線。',
 ['對準對岸看','亮著的是護理站。409 的窗戶早已用磚封死。'],
 ['沿著線找標籤','「四樓點名廣播，分機 409。」末端沒有插頭。'],'天橋上沒有轉床痕跡。409 是舊廣播分機。'),
 lead('monitor','22',2,'監控室・202','監控室　／　席位 01','畫面裡推床過了天橋。你認得窗框上的裂痕。回放時間卻停在火警前一分鐘。',
 ['逐格播放','床上的安妮坐了起來。下一格是空床，走廊從頭到尾沒有病人。'],
 ['切到隔壁鏡頭','走廊是空的。只有喇叭裡有人點名。'],'影帶記錄的是演練。當晚沒有病人通過天橋。'),
 lead('second','25',1,'504 B 床・轉出聯','醫囑單　／　轉出聯','聯號　QL-0409-33　　　第二院區 504B\n預填　第一院區 409-A　／　第 33 床\n接收人簽名　＿＿＿＿　　　床旁註記　未轉出',
 ['詢問病人','「我一直在這張床上。你們把誰送走了？」'],
 ['比對複寫紙','名字那一欄，是從值班名冊描下來的。'],'504B 還在原床。醫囑上沒有任何接收人。'),
 lead('log','21',0,'警衛台・值勤簿','二院警衛台','「那天我值二院的班。天橋沒人經過，分機卻通知我接手第三十三床。」',
 ['請他回想來電者','「點名的人用的是我的聲音。」'],['追問時間','「火警後一分鐘。那時兩院的電話都已經斷了。」'],'二院警衛證實跨院轉送從未發生。')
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
   [first,'第一章　錯置的名冊'],
   [role==='ZHANG'?'order':'bed','第二章　四樓的證人'],
   [role==='CHEN'?'order':'seal','第三章　查驗轉床']
 ];
 const next=chapters.find(([id])=>!Object.hasOwn(log,id));
 return next?{id:next[0],title:next[1]}:{title:'終章　夜班點名'};
}
export const zones={'11':'first_campus_1f','12':'first_campus_2f','13':'first_campus_3f','14':'first_campus_4f','18':'first_campus_8f','B':'skybridge','21':'second_campus_1f','22':'second_campus_2f','25':'second_campus_5f'};
export const floors={'11':'一院 1F','12':'一院 2F','13':'一院 3F','14':'一院 4F','18':'一院 8F','B':'天橋','21':'二院 1F','22':'二院 2F','25':'二院 5F'};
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
 seal:['BED33_409_SEALED','room_409'],bridge:['night-station:bridge','EAST_BANK_SIGHT','staff:bridge'],
 monitor:['SECOND_2F_CCTV_DESK','SECOND_2F_CCTV_ARCHIVE_WALL','IDENTITY_SECOND_2F_CCTV_PHONE','staff:monitor'],
 second:['SECOND_CHEST_PATIENT','SECOND_CHEST_TRANSFER','staff:second','IDENTITY_SECOND_5F_NURSE_STATION'],
 log:['IDENTITY_SECOND_GUARD_LOGBOOK','SECOND_GUARD_PHOTO_ALBUM','staff:log']
};
export const serviceFloors=[
 ['16',6,'phantom_6f','phantom_6f_lift','6F 臨床技能中心','FLOOR6_SAFE_RETURN'],
 ['1B1',-1,'b1_dispatch_hub','chen_b1_dispatch','B1 救護調度室','CHEN_DISPATCH_SERVICE_LIFT'],
 ['1B2',-2,'b2_archive','b2_archive_entry','B2 封存層','B2_ONE_WAY_EXIT']
].map(([key,floorNum,zoneId,spawn,label,exit])=>({key,floorNum,zoneId,spawn,label,exit}));
for(const f of serviceFloors){zones[f.key]=f.zoneId;floors[f.key]='一院 '+f.label.split(' ')[0]}
