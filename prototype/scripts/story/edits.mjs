// How the rounds tables, cues and carried consequences of the four route scripts
// are applied. No sentence of the story is written here: every operation names a
// few characters of the line it works on, or of the table cell it takes its words
// from. When an edit to the script moves one of them, build-story.mjs stops and
// says which.

const op=(kind,extra)=>({kind,...extra});
/** Replace a line by a sentence of this round's table cell. */
export const swap=(at,from,extra={})=>op('swap',{at,from,...extra});
export const drop=(...at)=>op('drop',{at});
/** Only these lines are played. Notes, cards and effects stay. */
export const keep=(...at)=>op('keep',{at});
/** where: {after:'…'} {before:'…'} 'first' 'last' */
export const add=(where,who,from,extra={})=>op('add',{where,who,from,...extra});
export const again=at=>op('again',{at});
export const noNote=text=>op('noNote',{text});
export const alwaysNote=text=>op('alwaysNote',{text});
export const noChoice=()=>op('noChoice');
export const noRollcall=()=>op('noRollcall');
export const card=(at,from)=>op('card',{at,from});
export const cardFree=()=>op('cardFree');
export const set=flags=>op('set',{flags});
export const bind=to=>op('bind',{to});
export const skip=()=>op('skip');
/** The cell only describes the staging, or the script already spells it out. */
export const ok=()=>op('ok');

// Where a sentence comes from, besides the cell of the round itself.
export const cell=(round,has)=>({cell:round,has});       // another round's cell of the same row
export const tail=has=>({tail:has});                     // written out below the table
export const office=(round,has)=>({office:round,has});   // shared.md 7.2
export const staging=(from,to)=>({staging:[from,to]});   // a plain sentence of the cell
export const voice=kind=>({voice:kind});                 // shared.md 6.1, in his route's tone

const flag=(id,...values)=>['f',id,values];
const not=(id,...values)=>['n',id,values];
const round=(...r)=>['r',r];

// Sentences all four routes share, and what happens on them. Every route has to
// contain each one: build-story.mjs stops when an edit makes one disappear.
export const TURNS=[
  {name:'筆記被劃掉（第 1 輪）',has:'筆記有一行被劃掉了',after:[{strike:'answered'}]},
  {name:'替玩家答到',who:'聲音・玩家的嗓子',has:'「到。」',before:[{cue:'answer_for_you',wait:5}]},
  {name:'替玩家簽（第 2 輪）',has:'我沒有簽。簽名是我的。',before:[{cue:'sign_for_you',wait:4}]},
  {name:'描深簽到（第 2 輪）',has:'你簽得太輕',before:[{cue:'press_harder',wait:4}],scar:true,except:['ZHOU']},
  {name:'刮掉一條（第 3 輪）',has:'我上次就靠它',before:[{cue:'scrape_line',wait:6}],after:[{strike:'scraped'}]}
];

export const EDITS={
ZHANG:{
  rounds:{
    'OPEN_4F 開場':{beat:'ZHANG_OPEN_4F:1',2:[drop('你怎麼又從外面進來？」')],3:[drop('你怎麼又從外面進來？」')],4:[drop('你怎麼又從外面進來？」')]},
    'OPEN_4F 咖啡那一頁':{beat:'ZHANG_OPEN_4F:1',2:[swap('咖啡我放 409','剛給過'),noNote('黑咖啡放在')],3:[drop('咖啡我放 409'),noNote('黑咖啡放在')],4:[swap('咖啡我放 409','另一杯你帶著'),noNote('黑咖啡放在')]},
    'OPEN_4F「封閉房門口」那一頁':{beat:'ZHANG_OPEN_4F:1',2:[drop('封閉房門口')],3:[drop('封閉房門口')],4:[drop('封閉房門口')]},
    'M2 拍 1':{beat:'M2:1',3:[swap('醫師，你聽','你聽'),drop('我數一下午了','隔壁是封閉房','封閉房不會敲')]},
    'M2 拍 3':{beat:'M2:3',2:[ok()]},
    'M1 拍 A':{beat:'M1:A',2:[ok()],3:[ok()],4:[add('last','他','老地方')]},
    'M1 拍 B':{beat:'M1:B',2:[ok()],4:[bind({auto:true})]},
    'M1 拍 C':{beat:'M1:C',2:[ok()],3:[ok()],4:[drop('櫃裡一串鑰匙'),bind({ids:['316_PHONE']})]},
    'OUTBOUND_8F':{beat:'ZHANG_OUTBOUND_8F:1',3:[keep('被刮掉了','玻璃上有我','再看玻璃')]},
    'M4 拍 2':{beat:'M4:2',2:[ok()]},
    'M5 拍 1':{beat:'M5:1',2:[ok()]},
    'M5 拍 2':{beat:'M5:2',2:[ok()],3:[ok()],4:[cardFree(),drop('刀背在我的名牌上')]},
    'M3 拍 1':{beat:'M3:1',2:[ok()],3:[ok()],4:[swap('你叫什麼名字','我抄下來')]},
    'WITNESS_RETURN':{beat:'ZHANG_4F_WITNESS_RETURN:1',2:[ok()]},
    'OBSERVATION_RECORD':{beat:'ZHANG_3F_OBSERVATION_RECORD:1',2:[ok()],3:[ok()],4:[noRollcall(),drop('值班醫師。單號')]},
    'M6 拍 1':{beat:'M6:1',2:[ok()]},
    'M7 拍 2':{beat:'M7:2',2:[ok()],3:[ok()],4:[ok()]},
    'M7 拍 4':{beat:'M7:4',2:[ok()],3:[ok()],4:[ok()]},
    'B2 拍 1':{beat:'B2:1',2:[ok()],3:[ok()],4:[ok()]},
    'B2 拍 2':{beat:'B2:2',2:[ok()],3:[ok()],4:[ok()]},
    '3F_ARCHIVE':{beat:'ZHANG_3F_ARCHIVE:1',2:[ok()],3:[ok()],4:[ok()]},
    'M9':{beat:null,2:[ok()],3:[ok()],4:[ok()]}
  },
  cues:{
    'M1:A':[['first','seated',{},[round(4)]]],
    'ZHANG_OUTBOUND_8F:1':[[{before:'玻璃上有我'},'reflection',{surface:'photo'}]],
    'M5:2':[['first','bridge'],[{before:'刀背在我的名牌上'},'mark',{wait:4}],[{after:'腳步聲跟到門口'},'chase']],
    'ZHANG_3F_OBSERVATION_RECORD:1':[[{before:'玻璃裡三件白袍'},'reflection',{surface:'window'}]],
    'M7:2':[],
    'M7:4':[[{after:'在等你簽名'},'panel'],['last','chase']],
    'B2:1':[['first','b2_glass'],['last','leave']]
  },
  // Hands and pauses: what the stage directions ask for. Labels are the button.
  acts:{'B2:3':[[{after:'那我再躺一下'},{pause:2}]]},
  holds:{'M7:2':[['0217 代管袋領回',1500]]},
  leave:{M2:[{if:[round(2),flag('ZHANG_M2_RECEIPT_SIGNED','B')],set:{ZHANG_M2_RECEIPT_SIGNED:'A',ZHANG_M2_SIGNED_BY_OTHER:'true'}}]}
},

LI:{
  rounds:{
    '開場提示卡':{beat:null,2:[ok()],3:[ok()],4:[ok()]},
    'M1 拍 1':{beat:'M1:1',2:[swap('椅子已經拉開了','椅墊還是溫的'),swap('底聯同一格','一行一樣的')],3:[swap('椅子已經拉開了','自己翻到今晚'),swap('底聯同一格','拖得很長')],4:[swap('椅子已經拉開了','他沒有站起來'),swap('底聯同一格','紙快磨穿')]},
    'M1 拍 2':{beat:'M1:2',2:[swap('登入卡的卡套','不是我插的')],3:[drop('登入卡的卡套')],4:[keep('便利貼')]},
    'M1 拍 3':{beat:'M1:3',3:[swap('電子櫃要四個數字','三道刮痕'),swap('鑰匙、感應卡','只剩一個別針'),drop('我把它別上')],4:[keep(),add('last','他','老地方'),bind({auto:true})]},
    'M1 拍 4（電話）':{beat:'M1:4',
      2:[swap('這次你會問我',tail('合格那一格')),
        swap('請說明你是',tail('我沒有簽。」'),{if:[flag('LI_M1_WRITEOFF_PRESIGNED','B')]}),swap('請說明你是',tail('「簽了。」'),{if:[flag('LI_M1_WRITEOFF_PRESIGNED','A')]}),
        swap('你上次沒問',tail('沒問我叫什麼'))],
      3:[swap('這次你會問我','我不問了'),drop('請說明你是','你上次沒問')],
      4:[keep(),add('first','內心','線是通的')]},
    'M2 拍 1':{beat:'M2:1',2:[swap('黑的，剛泡','剛給過')],3:[add('first','內心','已經在檯面上'),swap('黑的，剛泡','我今天沒泡')],4:[swap('黑的，剛泡','要下班的人')]},
    'M2 拍 3':{beat:'M2:3',2:[drop('缺角的杯子')],4:[drop('封條是完整的','缺角的杯子'),swap('手掌貼上門板','手掌貼上門板'),swap('整面牆都在震','沒有再震')]},
    'LI_DUTY_CALL_2000':{beat:'LI_DUTY_CALL_2000:1',2:[ok()],3:[swap('攤著一本相簿','有個人在看錶'),drop('照片邊緣伸進')],4:[swap('攤著一本相簿',cell(3,'有個人在看錶')),drop('照片邊緣伸進'),swap('我背後多了一件白袍',staging('玻璃裡只有','空的'))]},
    'LI_ER_2005 拍 1':{beat:'LI_ER_2005:1',2:[swap('又要先建檔','嗓子都還沒好')],3:[swap('又要先建檔','來第三個了')],4:[swap('又要先建檔','這次我先講')]},
    'LI_2117_PATROL 拍 2':{beat:'LI_2117_PATROL:2',2:[ok()],4:[keep(),noChoice(),add('first','內心','擺著一張椅子')]},
    'LI_RETURN_DUTY_0033':{beat:'LI_RETURN_DUTY_0033:1',2:[ok()],4:[ok()]},
    'LI_OUTBOUND_8F 拍 2':{beat:'LI_OUTBOUND_8F:2',2:[swap('那一頁要重印嗎','我還沒印')],3:[swap('那一頁要重印嗎','每次都是紅筆'),swap('不用，評鑑完','不用重印'),drop('哪一頁。','你說不用，我就不印')],4:[swap('那一頁要重印嗎','我都給'),swap('不用，評鑑完','都不用'),drop('哪一頁。','你說不用，我就不印')]},
    'M5 拍 1':{beat:'M5:1',2:[ok()],3:[keep('說你補簽了','單作廢了'),bind({auto:true})]},
    'M5 拍 2':{beat:'M5:2',2:[ok()],4:[swap('畫面跳到 LIVE','長椅上放著一把刀')]},
    'M5 拍 3':{beat:'M5:3',2:[ok()],3:[ok()],4:[keep(),noChoice(),add('first','內心','靠著橋尾的門')]},
    'M6 拍 1':{beat:'M6:1',2:[ok()]},
    'M7 拍 1':{beat:'M7:1',2:[swap('又是你。書面呢','第幾次了')],3:[swap('又是你。書面呢','後面那位剛走')],4:[swap('又是你。書面呢','泡了兩杯')]},
    'M7 拍 4':{beat:'M7:4',3:[ok()]},
    'M7 拍 5':{beat:'M7:5',2:[ok()],4:[again('你們誰要簽閱'),swap('他走到配電盤前',staging('他沿著櫃台走過去','讓我先過。')),drop('刀尖在檯面上拖出','就差你')]},
    'B2 拍 1':{beat:'B2:1',2:[ok()],3:[ok()],4:[ok()]},
    'B2 拍 2':{beat:'B2:2',2:[ok()],3:[ok()],4:[ok()]},
    'M9':{beat:null,2:[ok()],3:[ok()],4:[ok()]}
  },
  // Lines the script lists under 「他替你簽」 and 「他當面刮掉」.
  more:{
    'LI_ER_2005:2':[add('first','內心',tail('印表機吐出'),{if:[flag('LI_M1_SIGNED_BY_OTHER','true')]}),add({after:'印表機吐出'},'內心',tail('我沒有簽。簽名'),{if:[flag('LI_M1_SIGNED_BY_OTHER','true')]})],
    'LI_ER_2005:3':[add({before:'你都簽合格了'},'劉志遠',tail('你剛才不是說不簽？」'),{if:[flag('LI_M1_SIGNED_BY_OTHER','true')]})],
    'LI_DUTY_CALL_2000:1':[add({before:'那一側的牆很安靜'},null,tail('收件欄簽好了'),{if:[flag('LI_M2_SIGNED_BY_OTHER','true')]}),add({before:'那一側的牆很安靜'},'內心',tail('我沒有簽。簽名'),{if:[flag('LI_M2_SIGNED_BY_OTHER','true')]}),
      op('limit',{at:'那一側的牆很安靜',if:[not('LI_M2_SIGNED_BY_OTHER','true')]})],
    'M7:2':['櫃台另一頭多了','描深了一次','你簽得太輕'].map(has=>add('last',null,tail(has),{if:[round(2),flag('LI_M1_WRITEOFF_PRESIGNED','A'),flag('LI_M2_FOLLOW_ORDER','A'),not('LI_M1_SIGNED_BY_OTHER','true'),not('LI_M2_SIGNED_BY_OTHER','true')]})),
    'M7:4':['從我背後伸手','我上次就靠它','機器是公物'].map(has=>add({before:'手冊攤在面板上'},null,tail(has),{if:[round(3)]}))
  },
  cues:{
    'M1:1':[['first','seated',{},[round(4)]]],
    'LI_DUTY_CALL_2000:1':[[{before:'我背後多了一件白袍'},'reflection',{surface:'window'},[round(1,2,3)]]],
    'LI_2117_PATROL:2':[['first','roll_call',{prompt:false,calls:2,place:'3f'},[round(1,2,3)]],['first','seated',{place:'3f'},[round(4)]],[{after:'他不敲門了'},'chase',{wait:90}],[{after:'章你先不要收'},'leave',{},[round(2,3)]]],
    'M5:3':[['first','bridge',{},[round(1,2,3)]],['first','seated',{place:'bridge'},[round(4)]],[{before:'他沒有走。他把我的名牌套'},'mark',{wait:4}],[{after:'章你先不要收'},'chase']],
    'M7:5':[[{before:'大廳的自動門開了'},'panel'],['last','chase']],
    'B2:1':[['first','b2_glass'],['last','leave']]
  },
  leave:{
    M1:[{if:[round(2),flag('LI_M1_WRITEOFF_PRESIGNED','B')],set:{LI_M1_WRITEOFF_PRESIGNED:'A',LI_M1_SIGNED_BY_OTHER:'true'}}],
    M2:[{if:[round(2),flag('LI_M2_FOLLOW_ORDER','B'),not('LI_M1_SIGNED_BY_OTHER','true')],set:{LI_M2_FOLLOW_ORDER:'A',LI_M2_SIGNED_BY_OTHER:'true'}}]
  }
},

ZHOU:{
  rounds:{
    '開場提示卡':{beat:null,2:[ok()],3:[ok()],4:[ok()]},
    'ZHOU_OPEN_8F 拍 1':{beat:'ZHOU_OPEN_8F:1',2:[add({after:'胸前的相機'},'內心','上次也是 35')],3:[add({after:'胸前的相機'},'內心','名牌的高度')],4:[add({after:'胸前的相機'},'內心','兩個我'),drop('長廊底多一件白袍','拖著半截鏈子'),swap('我回頭。一張長椅','長椅是空的')]},
    'ZHOU_OPEN_8F 拍 2':{beat:'ZHOU_OPEN_8F:2',2:[swap('啊，不是','我還沒印'),drop('眼睛停在我胸口')],3:[swap('啊，不是','每次都是紅筆'),drop('眼睛停在我胸口')],4:[swap('啊，不是','我都給'),drop('眼睛停在我胸口')]},
    'M4 拍 1':{beat:'M4:1'},
    'M4 拍 2':{beat:'M4:2',3:[keep('按到手痠','我姓許啦','送達聯。0217')]},
    'M5 拍 1':{beat:'M5:1',2:[swap('這面牆都同一個','多了一張'),drop('一整面牆的夜班照片')],3:[swap('這面牆都同一個',cell(2,'多了一張')),drop('一整面牆的夜班照片')]},
    'M5 拍 2':{beat:'M5:2',2:[add({after:'01:15，天橋'},'內心','上次我只看見')],3:[drop('公告欄前一個白袍','從紙上踩過去。'),add({after:'01:15，天橋'},'內心',cell(2,'上次我只看見'))]},
    'M5 拍 3':{beat:'M5:3',2:[ok()],3:[ok()],4:[keep(),noChoice(),add('first','內心','坐著那件白袍'),add({after:'坐著那件白袍'},'內心','名牌朝著我'),alwaysNote('名牌刮得只剩')]},
    'M1 拍 A':{beat:'M1:A',2:[swap('底聯同一格',office(2,'一行一樣的'))],3:[swap('底聯同一格',office(3,'拖得很長'))],4:[swap('底聯同一格',office(4,'紙快磨穿')),add('last','他','老地方')]},
    'M1 拍 B':{beat:'M1:B',2:[swap('一張登入卡','不是我插的')],3:[swap('一張登入卡',cell(2,'不是我插的')),card('章倒扣在旁邊','已經翻正')],4:[drop('一張登入卡'),noChoice(),add('last','內心','複核格已經蓋了'),set({ZHOU_M1_COSIGN:'STAMPED'})]},
    'M1 拍 C':{beat:'M1:C',3:[swap('最上層一個名牌套','三道刮痕')],4:[skip()]},
    'M2 拍 1':{beat:'M2:1',2:[swap('你總算上來了','剛給過')],3:[swap('你總算上來了','我今天沒泡')],4:[swap('你總算上來了','要下班的人'),swap('一杯黑咖啡推過來','兩圈杯底')]},
    'M2 拍 2':{beat:'M2:2',2:[drop('我數到第三十一輪')],3:[swap('他敲很久','我今天不數了'),drop('我數到第三十一輪')],4:[swap('他敲很久','你走樓梯吧'),drop('我數到第三十一輪','我是來住院的')]},
    'ZHOU_1F_PHOTO 拍 1':{beat:'ZHOU_1F_PHOTO:1',2:[swap('又是你。','第幾次了'),add({after:'第幾次了'},'王世榮',cell(4,'沒有書面批示'))],3:[swap('又是你。','後面那位剛走'),add({after:'後面那位剛走'},'王世榮',cell(4,'沒有書面批示'))],4:[swap('又是你。','泡了兩杯'),add({after:'泡了兩杯'},'王世榮','沒有書面批示')]},
    'ZHOU_SECURITY_TALK 拍 1':{beat:'ZHOU_SECURITY_TALK:1',3:[drop('口頭借過一次')]},
    'M3 拍 1':{beat:'M3:1',2:[swap('又要先建檔','嗓子都還沒好')],3:[swap('又要先建檔','來第三個了')],4:[swap('又要先建檔','這次我先講')]},
    'ZHOU_1F_WARNING_CALL':{beat:'ZHOU_1F_WARNING_CALL:1',3:[swap('你話講一半','我撥好了')]},
    'ZHOU_2117_RETURN 拍 1':{beat:'ZHOU_2117_RETURN:1',2:[keep('那一格是我的筆跡','墨沒乾')]},
    'ZHOU_2117_RETURN 拍 2':{beat:'ZHOU_2117_RETURN:2',2:[swap('那一頁要重印嗎','要印就現在')],3:[swap('那一頁要重印嗎','比較淡')],4:[swap('那一頁要重印嗎','正本就在這裡')]},
    'ZHOU_2117_RETURN 拍 3':{beat:'ZHOU_2117_RETURN:3',
      2:[add('last','內心','用刀尖在那個',{if:[flag('ZHOU_ROLLCALL_ANSWERED','NO')]}),add('last','他','天亮再處理',{if:[flag('ZHOU_ROLLCALL_ANSWERED','NO')]})],
      4:[noRollcall(),drop('答到就好'),add('last','內心','自己點名'),add('last','他','「值班醫師。」'),add('last','聲音・玩家的嗓子','「到。」'),add('last','內心','他沒有抬頭')]},
    'M6 拍 1':{beat:'M6:1',2:[ok()]},
    'M7 拍 2':{beat:'M7:2',2:[drop('就差名字','我還是替你空著'),
      add({after:'兩個我都擋了'},'內心',tail('我那張還夾在'),{if:[flag('ZHOU_ORDER_DRAFT','KEPT')]}),
      add({after:'我那張還夾在'},'內心',tail('撕掉的那張攤平'),{if:[flag('ZHOU_ORDER_DRAFT','TORN')]}),
      add({after:'撕掉的那張攤平'},'內心',tail('批示人那一格有字：'),{if:[flag('ZHOU_ORDER_DRAFT','TORN')]}),
      add({after:'批示人那一格有字：'},'內心',tail('墨是濕的。我沒有簽')),
      add({after:'墨是濕的。我沒有簽'},'王世榮',tail('四個字我不能收')),
      op('setAfter',{at:'四個字我不能收',flags:{ZHOU_ORDER_DRAFT:'KEPT'}})]},
    'M7 拍 4':{beat:'M7:4',2:[ok()],3:[drop('他站在一樓半的轉角','最後三階','從櫃台後面站起來','我不能讓你過'),...['領用卡攤在','刮了三下','我上次就靠它','簿子是公物'].map(has=>add({before:'04:09 以前'},null,tail(has)))],
      4:[drop('他站在一樓半的轉角','最後三階','04:09 以前','我不能讓你過'),add('first','內心',staging('他站在梯間門口','不追。')),swap('從櫃台後面站起來','第二杯茶'),swap('後面那扇。你走','後面那扇')]},
    'B2 拍 1':{beat:'B2:1',2:[ok()],3:[ok()],4:[ok()]},
    'B2 拍 2':{beat:'B2:2',2:[ok()],3:[ok()],4:[ok()]},
    'M8 拍 1':{beat:'M8:1',2:[swap('一樓打上來','搬了椅子')],3:[swap('一樓打上來','電話還沒響')],4:[swap('一樓打上來','差不多要上來')]},
    'M8 拍 2、拍 3':{beat:'M8:2'}
  },
  cues:{
    'M1:A':[['first','seated',{},[round(4)]]],
    'ZHOU_OPEN_8F:1':[[{before:'長廊底多一件白袍'},'reflection',{surface:'photo'},[round(1,2,3)]]],
    'M5:3':[['first','bridge',{},[round(1,2,3)]],['first','seated',{place:'bridge'},[round(4)]],[{before:'刀尖在我名牌上'},'mark',{wait:4}],[{after:'在長椅旁邊停住了'},'chase']],
    'ZHOU_2117_RETURN:3':[[{after:'鏈子的聲音變快了'},'chase'],['last','leave',{},[round(2,3),flag('ZHOU_ROLLCALL_ANSWERED','NO')]],[{before:'自己點名'},'seated',{place:'3f'},[round(4)]]],
    'M7:4':[['first','panel'],['last','chase']],
    'B2:1':[['first','b2_glass'],['last','leave']]
  },
  acts:{
    'M4:3':[[{after:'塗過去'},{act:'hold',label:'塗過去'}]],
    'M8:2':[[{before:'喀。'},{act:'press',label:'按下快門'}],[{after:'喀。'},{flash:'door'}],[{after:'今晚不在名冊上。下午改的'},{pause:3}]],
    'M8:3':[[{before:'我敲了。四下'},{act:'knock',label:'敲四下，停，敲九下',idle:6}]]
  },
  leave:{}
},

CHEN:{
  rounds:{
    '開場提示卡':{beat:null,2:[ok()],3:[ok()],4:[ok()]},
    'OPEN 拍 1':{beat:'CHEN_OPEN_SKYBRIDGE:1',2:[ok()],3:[ok()],4:[ok()]},
    'M5 拍 1':{beat:'M5:1',2:[ok()]},
    'M5 拍 2':{beat:'M5:2',2:[ok()],3:[ok()],4:[drop('長椅底下露出','他站的那一格是空的','你叫什麼名字','一對握把的距離'),noChoice(),add('first','內心',staging('他坐在橋頭','不起身。'))]},
    'M1 拍 1':{beat:'M1:1',2:[add({after:'筆尖停在紙上'},'內心','一行一樣的')],3:[add({after:'筆尖停在紙上'},'內心','拖得很長')],4:[add({after:'筆尖停在紙上'},'內心','紙快磨穿'),add('last','他','老地方')]},
    'M1 拍 2':{beat:'M1:2',2:[swap('一張登入卡','不是我插的')],3:[skip()],4:[skip()]},
    'M1 拍 3':{beat:'M1:3',2:[swap('那一頁要重印嗎','我還沒印')],3:[swap('櫃子裡一串鑰匙','三道刮痕'),drop('最裡面還有一個名牌套'),swap('那一頁要重印嗎','每次都是紅筆')],4:[drop('櫃子裡一串鑰匙','最裡面還有一個名牌套'),swap('那一頁要重印嗎','我都給'),bind({auto:true})]},
    'M2 拍 1':{beat:'M2:1',2:[swap('缺角那只','剛給過')],3:[swap('一只紙杯從','沒有人推'),swap('缺角那只','我今天沒泡')],4:[drop('一只紙杯從','我邊走邊喝完了。','紙杯給我'),swap('缺角那只','要下班的人')]},
    'M2 拍 1 筆記':{beat:'M2:1',2:[noNote('黑咖啡。')],3:[noNote('黑咖啡。')],4:[noNote('黑咖啡。')]},
    'TRANSIT_LOG 拍 1':{beat:'CHEN_1F_TRANSIT_LOG:1',2:[swap('又是你。書面呢','第幾次了')],3:[swap('又是你。書面呢','後面那位剛走')],4:[swap('又是你。書面呢','泡了兩杯')]},
    'M3 拍 1':{beat:'M3:1',2:[swap('又要先建檔','嗓子都還沒好')],3:[swap('又要先建檔','來第三個了')],4:[swap('又要先建檔','這次我先講'),drop('「名字。」','我有名字啦')]},
    'HANDOFF_RECEIPT 拍 2':{beat:'CHEN_2F_HANDOFF_RECEIPT:2',2:[add({after:'我都跟另一位講了'},'他',voice('leave'),{if:[flag('CHEN_2F_ROLLCALL_ANSWERED','false')]})],4:[noRollcall(),drop('有人認得我嗎','聲音從候診區過來','護理師的筆沒有停')]},
    'DESTINATION_CHECK 拍 2':{beat:'CHEN_4F_DESTINATION_CHECK:2',2:[ok()]},
    'M6 拍 1':{beat:'M6:1',2:[ok()]},
    'M7 拍 1':{beat:'M7:1',2:[ok()],3:[ok()]},
    'M7 拍 3':{beat:'M7:3',2:[ok()],3:[ok()],4:[ok()]},
    'B2 拍 1':{beat:'B2:1',2:[ok()],3:[ok()],4:[ok()]},
    'B2 拍 2':{beat:'B2:2',2:[ok()],3:[ok()],4:[ok()]},
    'M9':{beat:null,2:[ok()],3:[ok()],4:[ok()]},
    '拍數':{beat:null,2:[ok()],3:[ok()],4:[ok()]}
  },
  rollcall:{'CHEN_2F_HANDOFF_RECEIPT:2':{flag:'CHEN_2F_ROLLCALL_ANSWERED',after:'護理師的筆沒有停'}},
  cues:{
    'M1:1':[['first','seated',{},[round(4)]]],
    'M4:5':[[{before:'電梯門是不鏽鋼的'},'reflection',{surface:'lift'}]],
    'M5:2':[['first','bridge',{},[round(1,2,3)]],['first','seated',{place:'bridge'},[round(4)]],[{before:'刀尖已經在我的名牌套上'},'mark',{wait:4}],[{before:'七，八，九'},'chase']],
    'CHEN_2F_HANDOFF_RECEIPT:2':[[{after:'我都跟另一位講了'},'leave',{},[round(2,3),flag('CHEN_2F_ROLLCALL_ANSWERED','false')]]],
    'M7:3':[[{before:'那兩道黑印上站著'},'panel'],['last','chase']],
    'B2:1':[['first','b2_glass'],['last','leave']]
  },
  acts:{'CHEN_M8_DISPATCH:1':[[{before:'他先替我寫好了'},{pause:1}]]},
  holds:{'CHEN_M8_DISPATCH:1':[['他先替我寫好了',1000]],'M7:1':[['0217 代管袋領回',1500]]},
  leave:{CHEN_1F_TRANSIT_LOG:[{if:[round(2),flag('CHEN_1F_KEY_STATUS','AMENDED')],set:{CHEN_1F_KEY_STATUS:'KEPT',CHEN_1F_KEY_SIGNED_BY_OTHER:'true'}}]}
}
};
