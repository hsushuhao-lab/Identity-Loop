// What the player wrote down tonight, and the rules of the M9 sign-out.
//
// The wording is docs/narrative-v3/shared.md section 1 and 2, character for
// character. scripts/check-case-notes.mjs compares the two: edit the document
// first, then this table, then run it. Data and plain functions only; the
// screen is ui/SignOutPanel.js.
//
// People: Z 張守恆, L 李承禮, W 周啟文, C 陳柏勳. fits lists the people a note is
// true of on the night of the fire. It is never shown.
import { IDENTITY_PROFILES } from '../core/IdentityManager.js';
import { IDENTITY_ROUTES } from './IdentityRoutes.js';
import { addScar, stalkerScratches } from './BadgeScars.js';
import { GAPS, ODD_POINTS, judgeWhy } from './OddPoints.js';

export { addScar, stalkerScratches };

const person=(key,identity)=>Object.freeze({key,identity,name:IDENTITY_PROFILES[identity].name,id:IDENTITY_PROFILES[identity].employeeId});
export const CANDIDATES=Object.freeze([person('Z','ZHANG'),person('L','LI'),person('W','ZHOU'),person('C','CHEN')]);
/** Accepts 'Z', 'ZHANG' or the name in full. */
export const candidate=who=>CANDIDATES.find(c=>c.key===who||c.identity===who||c.name===who)||null;

/** The type on the desk: one tray for each character of a name. Ten people were in the building
    tonight; four of them signed in as doctors. Nobody is offered a list of four to pick from. */
export const STAFF=Object.freeze([...CANDIDATES.map(c=>c.name),'林婉真','王世榮','趙志成','劉志遠','徐明哲','謝玉琴']);
export const NAME_TYPE=Object.freeze([0,1,2].map(at=>Object.freeze([...new Set(STAFF.map(name=>name[at]))])));

export const CATEGORIES=Object.freeze([
  Object.freeze({id:'hand',label:'手'}),Object.freeze({id:'record',label:'紀錄'}),Object.freeze({id:'person',label:'人'})
]);

// How a conditional note is earned, as the document words it.
export const NOTE_FLAGS=Object.freeze({
  TURNED_BACK:'回頭才有',SAW_HIM:'看到才有',TAG_COPIED:'抄了吊牌才有',COAT_WORN:'穿了白袍才有',PHOTO_TAKEN:'拍了才有'
});

// Whose badge the other doctor shows by default, and the piece of each name left on it.
const RADICALS=Object.freeze({Z:'弓',L:'木',W:'冂',C:'阝'});
const DEFAULT_BADGE=Object.freeze({ZHANG:'C',CHEN:'Z',LI:'W',ZHOU:'L'});

const hand='hand',record='record',people='person';
// id, chapter that writes it, tab, source, text, fits, 落點 as the document words it,
// condition, and the wording of later shifts where a witness says it differently:
// {2:'…',3:'…'}. A round without its own wording uses text.
const row=([id,step,cat,source,text,fits,at,needsFlag=null,textByRound=null])=>
  Object.freeze({id,step,cat,source,text,fits:Object.freeze([...fits]),at,needsFlag,textByRound:textByRound&&Object.freeze({...textByRound})});
const table=rows=>Object.freeze(rows.map(row));

export const CASE_NOTES=Object.freeze({
ZHANG:table([
  ['ZHANG_M1_HANDWRITING','M1',hand,'316','交班簿 16:50 那一行是我的字。很小，擠在格子左邊。','Z','M1'],
  ['ZHANG_M2_KNOCK','M2',hand,'409 門外','門裡敲了四下、九下。我的指節在門板上照樣敲了一遍。','ZLWC','M2'],
  ['ZHANG_M5_WHEEL','M5',hand,'天橋中段','左前輪卡進地縫。我整個人往前頓了一下。','ZC','M5'],
  ['ZHANG_M6_RAIL','M6',hand,'六樓','天橋的欄杆在我眼睛的高度。白袍不在我身上。','Z','M6'],
  ['ZHANG_M6_CEILING','M6',hand,'六樓','02:17。我看見的是天花板。煙霧偵測器的紅點一閃一閃。','Z','M6'],
  ['ZHANG_M7_RIGHT_HAND','M7',hand,'一樓配電盤前','我的右手自己往 1 移過去。','ZLWC','M7'],
  ['ZHANG_M2_ISSUE_SLIP','M2',record,'0217 轉送單・開立聯','409-A，不詳男。開立：第一線［章］。收件：完成。','ZL','M2'],
  ['ZHANG_2F_DOOR_LOG','ZHANG_2F_PRESENCE_CHECK',record,'409 門禁','01:25 進入，MED-87••••。沒有離開的紀錄。','ZC','PRESENCE_CHECK'],
  ['ZHANG_M7_BAG_LOG','M7',record,'警衛值勤簿 02:14','「0217 代管袋領回。袋內：白袍、識別證 MED-87••••。」領回人的簽名是斜的。','ZC','M7'],
  ['ZHANG_M7_READER','M7',record,'一樓讀卡 02:16:54','後走廊口，MED-87••••。','ZC','M7'],
  ['ZHANG_B2_NURSING_RECORD','B2',record,'四樓護理紀錄原件','劃掉的一行：「409 內有人。聲音我認得。」下一行：「409 封閉房，無病人。」','ZL','B2'],
  ['ZHANG_B2_WHEELCHAIR_SLIP','B2',record,'輪椅借用單','乘坐者自述：「我自己上去的，跟他沒有關係。」字很小，擠在格子左邊。','ZC','B2'],
  ['ZHANG_M4_DELIVERY_SLIP','M4',record,'0217 轉送單・送達聯','送達人蓋了章，旁邊的簽名是斜的。','C','M4'],
  ['ZHANG_M1_ROSTER','M1',record,'班表第十四頁正本','今晚第一線：李承禮。紅筆，壓在一道劃掉的字上。','ZL','M1'],
  ['ZHANG_OPEN_LIN','ZHANG_OPEN_4F',people,'林婉真','黑咖啡放在 409 門口。「你每次都要缺角那只。」','ZLWC','OPEN_4F'],
  ['ZHANG_M2_408C','M2',people,'408C 的病人','「那天也是。裡面敲，外面有人照樣敲回去。然後鞋就走了。」','ZC','M2'],
  ['ZHANG_M4_504B_COAT','M4',people,'504B 的病人','「白袍他自己摺的，交給推的那個。」','ZC','M4'],
  ['ZHANG_M4_504B_CHECK','M4',people,'504B 的病人','「推的那個對了三次。手圈，單子，手圈。」','C','M4'],
  ['ZHANG_M1_PHONE','M1',people,'二院護理站（電話）','「總醫師說照單。」那一頭沒有人問他叫什麼。','ZL','M1'],
  ['ZHANG_SECURITY_ZHAO','ZHANG_SECOND_CAMPUS_SECURITY',people,'趙志成','「那天橋上過去一台輪椅。推的沒抬頭，坐的一直回頭。」','ZC','SECOND_CAMPUS_SECURITY'],
  ['ZHANG_M3_LIU','M3',people,'劉志遠','「那天有個第一線替我講話。」','ZL','M3','TAG_COPIED'],
  ['ZHANG_4F_LIN_PHONE','ZHANG_4F_WITNESS_RETURN',people,'林婉真（電話）','「那一行是你叫我寫的嗎？還是你是門裡那個？」','ZL','WITNESS_RETURN'],
  ['ZHANG_BADGE','M5',people,'穿白袍的人','名牌刮得只剩一個「{偏旁}」。','','M5','TURNED_BACK']
]),
CHEN:table([
  ['CHEN_OPEN_WHEEL','CHEN_OPEN_SKYBRIDGE',hand,'天橋中段','左前輪卡進地縫。我整個人往前頓了一下。','ZC','OPEN'],
  ['CHEN_M1_HANDWRITING','M1',hand,'316','我的字是斜的。簿子墊在資料夾上，站著寫的。','C','M1'],
  ['CHEN_M2_KNOCK','M2',hand,'409 門外','門裡敲了四下、九下。我的指節在門板上照樣敲了一遍。','ZLWC','M2'],
  ['CHEN_M2_POCKET','M2',hand,'409 門外','手伸進口袋找鑰匙。口袋是空的。','WC','M2'],
  ['CHEN_M6_TWO_BACKS','M6',hand,'六樓','02:17。我看得見兩個人的背。腋下夾著病歷，和一件不是我的白袍。','C','M6'],
  ['CHEN_B2_STAIRS','B2',hand,'B2','我的腿記得一口氣往上的樓梯。','WC','B2'],
  ['CHEN_M2_DELIVERY_SLIP','M2',record,'0217 轉送單・送達聯','送達人蓋了章。收件人：空白。完成章的時間比送達早。','ZC','M2'],
  ['CHEN_1F_KEY_RETURN','CHEN_1F_TRANSIT_LOG',record,'警衛值勤簿 01:30','「409 門鑰匙繳回。狀態：用畢。」','WC','TRANSIT_LOG'],
  ['CHEN_2F_ER_RECORD','CHEN_2F_HANDOFF_RECEIPT',record,'急診紀錄','01:45–02:08，一位醫師協助 03 床。簽名是斜的。','C','HANDOFF_RECEIPT'],
  ['CHEN_M7_BAG_LOG','M7',record,'警衛值勤簿 02:14','「0217 代管袋領回。袋內：白袍、識別證 MED-87••••。」領回人的簽名是斜的。','ZC','M7'],
  ['CHEN_M7_READER','M7',record,'一樓讀卡 02:16:54','後走廊口，MED-87••••。','ZC','M7'],
  ['CHEN_B2_WHEELCHAIR_SLIP','B2',record,'輪椅借用單','乘坐者自述：「我自己上去的，跟他沒有關係。」落款 01:02。','ZC','B2'],
  ['CHEN_READER_TONIGHT','M4',record,'一樓讀卡（今晚）','我走到哪裡，讀卡機都嗶一聲：MED-87••••。','ZC','M4 之後','COAT_WORN'],
  ['CHEN_M2_LIN_COFFEE','M2',people,'林婉真','黑咖啡。「你每次都要缺角那只。」我邊走邊喝完了。','ZLWC','M2'],
  ['CHEN_M5_ZHAO','M5',people,'趙志成','「那天橋上過去一台輪椅。推的沒抬頭，坐的一直回頭。」','ZC','M5'],
  ['CHEN_M2_408C','M2',people,'408C 的病人','「輪子三聲，後面一雙鞋。出來的時候只有鞋。」','ZC','M2'],
  ['CHEN_M2_LIN_LEFT','M2',people,'林婉真','「你把人放下就走了。背對我，說十分鐘。」','C','M2'],
  ['CHEN_M3_LIU','M3',people,'劉志遠','我的手已經打了「不詳」兩個字。「……又是這兩個字。」','LC','M3'],
  ['CHEN_2F_ER_NURSE','CHEN_2F_HANDOFF_RECEIPT',people,'急診護理師','「那天是我把你攔下來的。03 床活了。」','C','HANDOFF_RECEIPT'],
  ['CHEN_4F_INSIDE','CHEN_4F_DESTINATION_CHECK',people,'門裡','「十分鐘到了嗎？」「講完沒關係。再十分鐘。我這邊沒事。」','ZC','DESTINATION_CHECK'],
  ['CHEN_3F_PHONE','CHEN_3F_ROUTE_RECONCILE',people,'316（電話）','「三樣都對。那你送的就是不詳男。」','LC','ROUTE_RECONCILE'],
  ['CHEN_1F_WANG','CHEN_1F_TRANSIT_LOG',people,'王世榮','「01:43 來要鑰匙的那位，手一直拍我的桌子。」','W','TRANSIT_LOG'],
  ['CHEN_BADGE','M5',people,'穿白袍的人','名牌刮得只剩一個「{偏旁}」。','','M5','TURNED_BACK']
]),
LI:table([
  ['LI_M1_RED_FINGERS','M1',hand,'316','拇指和食指上有紅色，洗不掉。','LW','M1'],
  ['LI_ER_READ_STAMP','LI_ER_2005',hand,'急診','「已閱」。往下壓的那個力道，我的手腕記得。','LW','ER_2005'],
  ['LI_2117_TRACING','LI_2117_PATROL',hand,'三樓查哨板','我照著描那個簽名。我的手一直想從另一頭起筆。','ZLC','2117_PATROL'],
  ['LI_M6_COLD_METAL','M6',hand,'六樓','02:17。面前一面冰的金屬。我伸出手。背後有人在喊。','LW','M6'],
  ['LI_M7_COUNTER','M7',hand,'一樓櫃台','櫃台的高度，我的手肘認得。','LWC','M7'],
  ['LI_M7_SHOES','M7',hand,'一樓配電盤前','地上有兩塊磨亮的地方。我的鞋尖踩上去，剛好。','L','M7'],
  ['LI_2117_BOARD','LI_2117_PATROL',record,'三樓查哨板 21:17','總醫師那一格簽好了。旁邊一個小小的「代」。','LW','2117_PATROL'],
  ['LI_0033_ISSUE_SLIP','LI_ER_0033',record,'0217 轉送單・開立聯','「尋獲後送 409-A（不列床）。」開立：第一線［章］。','ZL','ER_0033'],
  ['LI_M7_GUARD_LOG','M7',record,'警衛值勤簿','01:40、01:50、02:10，三通請示轉 316。答覆：張醫師今晚沒有班。同上。同上。','ZLWC','M7'],
  ['LI_M7_PANEL_READER','M7',record,'B-Panel 蓋板讀卡機','最後一筆：02:16:58 開蓋。','L','M7'],
  ['LI_B2_ROSTER','B2',record,'班表第十四頁','紅線一筆劃過去。複核格一顆章，也是紅的。','ZLW','B2'],
  ['LI_B2_MEMO','B2',record,'316 信格','沒拆的備忘：「今晚你不用值。那張我簽。回去睡。」我照著試寫，疊起來是同一行字。','L','B2'],
  ['LI_B2_WRITE_OFF','B2',record,'04:09 核銷單','簽章欄貼著便條，很小的字：「這張我不簽。」','Z','B2'],
  ['LI_M2_LIN_COFFEE','M2',people,'林婉真','黑咖啡。我的手在找糖。「那我記錯人了。」','ZLWC','M2'],
  ['LI_M2_LIN_ROSTER','M2',people,'林婉真','她抬頭看班表。「今晚第一線……是你？」','ZL','M2'],
  ['LI_ER_LIU','LI_ER_2005',people,'劉志遠','「你們蓋了『已閱』還給我。」','LW','ER_2005'],
  ['LI_316_NURSE','LI_316_ARCHIVE',people,'二院護理師','「您剛才說執行。輪椅已經借好了。」','L','316_ARCHIVE'],
  ['LI_8F_XIE','LI_OUTBOUND_8F',people,'謝玉琴','「那一頁要重印嗎？」我的嘴先回答了：「不用，評鑑完改回來。」她把那一頁闔上，沒有再問。','L','OUTBOUND_8F'],
  ['LI_M7_WANG','M7',people,'王世榮','「01:43 拍我桌子要鑰匙的是你。01:50 上樓，下來一句話都沒講。」','W','M7'],
  ['LI_M4_504B','M4',people,'504B 的病人','「他蹲在阿伯床邊問他叫什麼。問了三次，阿伯才聽到。」','Z','M4'],
  ['LI_M4_NURSE','M4',people,'二院護理師','「送達人那一格已經蓋了。推的那位沒有等你。」','LC','M4'],
  ['LI_BADGE','LI_2117_PATROL',people,'穿白袍的人','名牌刮得只剩一個「{偏旁}」。','','2117_PATROL／M5','SAW_HIM']
]),
ZHOU:table([
  ['ZHOU_M4_PEN_GROOVE','M4',hand,'二院五樓','便條本上一張的筆溝，走向跟我剛寫的一樣。','W','M4'],
  ['ZHOU_M1_RED_THUMB','M1',hand,'316','拇指上有一塊紅色，洗不掉。','LW','M1'],
  ['ZHOU_2117_SIGNATURE','ZHOU_2117_RETURN',hand,'三樓查哨板','總醫師那一格是我的筆跡。旁邊那個「代」也是。','W','2117_RETURN'],
  ['ZHOU_M6_COLD_METAL','M6',hand,'六樓','02:17。面前一面冰的金屬。我伸出手。背後有人在喊。','LW','M6'],
  ['ZHOU_M7_KEY_MARKS','M7',hand,'一樓櫃台前','我攤開右手。掌心有一排鑰匙齒的印子。','WC','M7'],
  ['ZHOU_B2_STAIRS','B2',hand,'B2','我的小腿在數樓梯。','WC','B2'],
  ['ZHOU_M4_MEMO','M4',record,'門邊的便條','「……等一下。那張單子不要簽，也不要替誰去。你今晚不在名冊上。」上面一個鞋印。','ZWC','M4'],
  ['ZHOU_M1_ROSTER','M1',record,'班表第十四頁','第一線是紅筆字。複核格一顆章，印泥也是紅的。','LW','M1'],
  ['ZHOU_2117_BOARD','ZHOU_2117_RETURN',record,'三樓查哨板 21:17','總醫師那一格簽好了。旁邊一個小小的「代」。','LW','2117_RETURN'],
  ['ZHOU_M7_KEY_REQUEST','M7',record,'警衛值勤簿 01:43','「要 409 鑰匙。無書面，拒。」','WC','M7'],
  ['ZHOU_M7_ENGINEER','M7',record,'警衛值勤簿 01:39','「工務要地下排煙道鑰匙。無書面，拒。」','','M7'],
  ['ZHOU_M7_KEY_CARD','M7',record,'鑰匙領用卡','「02:17　409 門鑰匙交付。無批示，本人負責。王」領用人那一格沒有簽名，只有一枚紅色的拇指印。','LW','M7'],
  ['ZHOU_LAST_FRAME',null,record,'相機裡最後一格','計數器 36。最後一格是{拍攝內容}。還沒洗。','W','依拍攝處','PHOTO_TAKEN'],
  ['ZHOU_M2_LIN_COFFEE','M2',people,'林婉真','「你總算上來了。」黑咖啡我放到涼。','ZLWC','M2'],
  ['ZHOU_M2_408C','M2',people,'408C 的病人','「他敲很久。你一出電梯，他就不敲了。」','ZLWC','M2'],
  ['ZHOU_M4_WHEELCHAIR','M4',people,'坐輪椅的人','「跟二線講，我先過去。不用等我。」','ZW','M4 或 B2'],
  ['ZHOU_M3_LIU','M3',people,'劉志遠','「我配電盤你拍過。照片呢？拿給誰看了？」','W','M3'],
  ['ZHOU_2117_XIE_REPRINT','ZHOU_2117_RETURN',people,'謝玉琴','「總醫師，那一頁要重印嗎？」她看的是板子上我簽的那一格。','LW','2117_RETURN'],
  ['ZHOU_1F_WANG','ZHOU_1F_PHOTO',people,'王世榮','「又是你。」他看了一眼我攤開的手，沒有再講規定，把簿子轉過來。','WC','1F_PHOTO'],
  ['ZHOU_M7_WANG','M7',people,'王世榮','「你拿了就跑。電梯不動，你進梯間。後面我沒看到。」','WC','M7'],
  ['ZHOU_2117_XIE_STAMP','ZHOU_2117_RETURN',people,'謝玉琴','「下午蓋章的那位，看了一下錶就蓋了。」','LW','2117_RETURN'],
  ['ZHOU_M5_NURSE','M5',people,'二院護理師','「推的那個邊走邊看單子，從你那張紙上踩過去。」','WC','M5'],
  ['ZHOU_BADGE','M5',people,'穿白袍的人','名牌刮得只剩一個「{偏旁}」。','','M5','TURNED_BACK']
])
});

/** The one note each route can lose (shared.md 6.2). answered: struck out in round 1
    when the player does not answer the roll call. scraped: scraped off in front of
    the player in round 3. Pass the id to scratchNote(). */
export const STRUCK_NOTES=Object.freeze({
  answered:Object.freeze({ZHANG:'ZHANG_M4_504B_COAT',LI:'LI_316_NURSE',ZHOU:'ZHOU_M3_LIU',CHEN:'CHEN_2F_ER_NURSE'}),
  scraped:Object.freeze({ZHANG:'ZHANG_M7_BAG_LOG',LI:'LI_M7_PANEL_READER',ZHOU:'ZHOU_M7_KEY_CARD',CHEN:'CHEN_M7_BAG_LOG'})
});

// ---------------------------------------------------------------------------
// The four drafts. Columns are split on the document's own separators.

export const DRAFTS=Object.freeze([
  {key:'甲',title:'班表第十四頁（第一線週表）',rows:[
    '正本　今晚第一線：李承禮（紅筆，壓在一道劃掉的字上）　複核：［章］',
    '底聯　今晚第一線：張守恆（複寫藍字）'],foot:'班表一職級一頁。封存者僅此頁。'},
  {key:'乙',title:'讀卡流水（01:00 起，摘錄。讀卡機只認卡，不認拿卡的人）',rows:[
    '01:15:32　八樓天橋門（二院側）　MED-89••••',
    '01:25:10　四樓 409 門　進入　MED-87••••　（無離開紀錄）',
    '01:36:05　八樓天橋門（一院側）　MED-89••••',
    '01:41:20　八樓天橋門（二院側）　MED-89••••',
    '01:45:02　二樓急診　MED-89••••',
    '02:16:41　一樓警衛台側閘　MED-82••••',
    '02:16:54　一樓後走廊口　MED-87••••',
    '02:16:55　一樓警衛台側閘　MED-88••••',
    '02:16:58　一樓 B-Panel 蓋板　MED-82••••',
    '02:17:26　一樓梯間門　MED-88••••',
    '02:18:47　八樓天橋門（一院側）　MED-89••••',
    '02:19:00　八樓天橋兩端防火門　鎖閉'],foot:'灰邊的卡，只有天橋和急診讀得到。'},
  {key:'丙',title:'事後清點（最後位置。不記姓名，只記身上找到什麼）',rows:[
    '四樓 409-A｜仰臥，約束帶四條｜無識別物',
    '一樓 B-Panel 前｜識別證 MED-82••••｜手錶一只，停在 02:17',
    '一到三樓梯間，二樓半｜識別證 MED-88••••｜右手握鑰匙一把｜手錶一只，停在 02:17',
    '八樓天橋中段｜灰邊通行證（登記 MED-89••••）｜腋下白袍一件，口袋內識別證 MED-87••••'],
    foot:'結案：職員七名、身分不明之約束病人一名，罹難。張守恆醫師當晚未排班，不列入。'},
  {key:'丁',title:'夜班人員名錄，頁首一行',rows:['夜間點名，報員編末四碼。門裡敲完，門外照樣敲回去，裡面才知道有人聽到。'],foot:''}
].map(d=>Object.freeze({...d,rows:Object.freeze(d.rows)})));

// ---------------------------------------------------------------------------
// Fixed wording. {…} is filled by the functions below.

export const SIGN_OUT_TEXT=Object.freeze({
  title:'夜間值班簽退單　1998-10-12 夜班',
  sub:'04:09 送出核銷。值班欄只留一人。',
  greetings:Object.freeze(['值班醫師，請簽退。','值班醫師，請簽退。名牌有損，以簽名為準。','來賓，請出示佐證。']),
  brief:Object.freeze(['要交三樣，少一樣都不結案。','一、你的名字。用桌上的活字拼。','二、手、紀錄、人，各挑一條。三條放在一起，只能是你。',
    '三、有一件事說不通。把原因寫出來。','寫錯了，螢幕會說哪裡不對。04:09 以前寫對就行。']),
  parts:Object.freeze({name:'一　姓名',proof:'二　佐證',why:'三　說不通的事'}),
  nameBoxes:Object.freeze(['姓','名（上）','名（下）']),
  notesTitle:'今晚我記下的',peopleTitle:'當晚簽到的四個人',draftsTitle:'B2 底稿',papers:'翻簽到簿和底稿',
  because:Object.freeze(['因為','把','。']),
  empty:'還有空格。',
  noSuch:'名錄上沒有「{姓名}」這個人。',
  offDuty:'{姓名}。今晚有來，不過不是值班醫師。',
  common:'這一條，四個人都做得到。換一條只有你做得到的。',
  notHis:'你簽的是{姓名}。「{來源}」這一條，說的不是他。',
  notAlone:'這三條放在一起，{那個人 02:17 的位置句}也說得通。',
  reread:'再讀一次「{來源}」。',
  held:'姓名和佐證核過了。還差那件說不通的事。',
  whyWrong:Object.freeze(['','有一格不對。','有兩格不對。','三格都不對。']),
  lastChance:'再一次不成立，就照 22:30 的單子結案。',
  exhausted:'04:09。佐證不成立，依 22:30 醫囑處理。',
  confirm:Object.freeze(['我是{姓名}。','手、紀錄、人，各有一項替我作證。','簽下去，這一格不能再改。']),
  sign:'簽名',again:'再看一次',defer:'還不簽',
  deferred:'我把筆放下。螢幕上那一行沒有動：下一筆 04:09。它在等。',
  sameAsLast:'「你簽的那個我也簽過。」',
  placeAsk:'簽退前，請把當晚簽到的四個人放回 02:17。',
  placeRight:'四個位置我都站過。',
  placeWrong:'「你當過他。你不記得他站哪裡？」',
  placeKept:'放對的留著。剩下的再放一次。',
  received:'簽名已收。',
  settled:'{姓名}。這一格已經結清。簿子上今晚沒有他。',
  mismatch:'簽名與位置不符。依 22:30 醫囑處理。',
  proved:'三樣都對得上。',
  notASlip:'印表機吐出來的不是簽退聯。',
  same:'「我當初也覺得是這個。」',
  scratched:'（被刮掉了）'
});

export const POSITION_PHRASES=Object.freeze({
  Z:'躺在 409-A 的那個人',L:'站在配電盤前的那個人',W:'櫃台前要鑰匙的那個人',C:'後走廊口夾著白袍的那個人'
});
export const WRONG_NAME_LINES=Object.freeze({
  Z:Object.freeze(['張守恆。02:17，四樓 409-A，仰臥。','你那一分鐘是站著的。']),
  L:Object.freeze(['李承禮。02:17，一樓配電盤前。','那塊蓋板不是你開的。']),
  W:Object.freeze(['周啟文。02:17，一樓櫃台前。','鑰匙沒有交到你手上。']),
  C:Object.freeze(['陳柏勳。02:17，一樓後走廊口。','那一袋東西不在你腋下。'])
});
/** Round 4: the four places at 02:17 and who stood in each. */
export const PLACES=Object.freeze([
  Object.freeze({id:'409a',label:'409-A 床上',who:'Z'}),Object.freeze({id:'panel',label:'配電盤前',who:'L'}),
  Object.freeze({id:'counter',label:'櫃台前',who:'W'}),Object.freeze({id:'corridor',label:'後走廊口',who:'C'})
]);
/** The terminal opens at 04:05 and every refusal takes a minute. At 04:09 the slip goes out by itself. */
export const MAX_FAILED_PINS=4;
export const clockAt=failedPins=>`04:0${5+Math.min(MAX_FAILED_PINS,Math.max(0,failedPins))}`;

// ---------------------------------------------------------------------------
// Reading the shift

/** 1–4: endings already earned by the other three, plus one. */
export function shiftRound(manager){
  const others=(manager?.metaSave?.completedGoodEnds||[]).filter(identity=>identity!==manager.currentIdentity);
  return Math.min(4,new Set(others).size+1);
}
/** Names whose line on the roster is already closed (identities). */
export function settledIdentities(manager){
  return (manager?.metaSave?.completedGoodEnds||[]).filter(identity=>identity!==manager.currentIdentity);
}
/** The wrong name this doctor signed last time ('LI' and so on), or null. */
export const lastWrongName=(manager,identity=manager?.currentIdentity)=>manager?.metaSave?.lastWrongName?.[identity]||null;

/** What is left of the other doctor's badge: the last wrong name, or the route's default. */
export function badgeRadical(manager){
  const who=candidate(lastWrongName(manager))?.key||DEFAULT_BADGE[manager?.currentIdentity];
  return who?{who,radical:RADICALS[who],fits:CANDIDATES.map(c=>c.key).filter(key=>key!==who)}:null;
}

export const noteById=id=>Object.values(CASE_NOTES).flat().find(note=>note.id===id)||null;
export const requiredNotes=identity=>(CASE_NOTES[identity]||[]).filter(note=>!note.needsFlag);

/** Writes a note into tonight's list, in the order it was found. Notes of another
    route and notes already written are ignored. vars fills {…}, for example
    recordNote(manager,'ZHOU_LAST_FRAME',{拍攝內容:'一張空的輪椅'}). */
export function recordNote(manager,id,vars=null){
  const run=manager?.runSave;
  const note=(CASE_NOTES[manager?.currentIdentity]||[]).find(item=>item.id===id);
  if(!run||run.runEnded||!note)return false;
  if(!Array.isArray(run.notes))run.notes=[];
  if(run.notes.some(entry=>entry.id===id))return false;
  const entry={id};
  let fill=vars;
  if(noteText(note,shiftRound(manager)).includes('{偏旁}')){
    // Settled now: a later wrong signature must not rewrite what was seen tonight.
    const badge=badgeRadical(manager);
    fill={偏旁:badge.radical,...vars};entry.fits=badge.fits;
  }
  if(fill)entry.vars={...fill};
  if(run.struckNotes?.includes(id))entry.scratched=true;
  run.notes.push(entry);
  manager.save?.();
  return true;
}

/** He takes a note away. It stays on the list and can no longer be used. A note that
    is not written yet (on the LI route the roll call comes first) is marked now
    and appears already struck out when recordNote() writes it. */
export function scratchNote(manager,id){
  const run=manager?.runSave;
  if(!run||run.runEnded||!(CASE_NOTES[manager.currentIdentity]||[]).some(note=>note.id===id))return false;
  if(!Array.isArray(run.struckNotes))run.struckNotes=[];
  if(run.struckNotes.includes(id))return false;
  run.struckNotes.push(id);
  const entry=run.notes?.find?.(item=>item.id===id);
  if(entry)entry.scratched=true;
  manager.save?.();
  return true;
}

/** The wording of a note in a given round, {…} still in place. */
export const noteText=(note,round=1)=>note.textByRound?.[round]??note.text;

/** Every note written tonight, oldest first. */
export function notesFor(manager){
  const round=shiftRound(manager);
  const list=manager?.runSave?.notes,known=CASE_NOTES[manager?.currentIdentity]||[];
  if(!Array.isArray(list))return [];
  return list.flatMap(entry=>{
    const note=known.find(item=>item.id===entry?.id);
    if(!note)return [];
    const text=noteText(note,round).replace(/\{([^}]+)\}/g,(whole,key)=>entry.vars?.[key]??'');
    return [{id:note.id,cat:note.cat,source:note.source,text,fits:[...(entry.fits||note.fits)],scratched:entry.scratched===true}];
  });
}
/** What is left of a scraped note: four characters, followed on screen by SIGN_OUT_TEXT.scratched. */
export const scratchedText=text=>[...text].slice(0,4).join('');

/** Called when the shift reaches M9. The chapters write their own notes; a shift begun
    before notes existed has none from the chapters behind it, and gets the ones that
    need no condition here. Safe to call again. */
export function prepareSignOut(manager){
  const identity=manager?.currentIdentity;
  if(!CASE_NOTES[identity]||manager.runSave.runEnded||manager.runSave.notesRevision===1)return false;
  const order=step=>IDENTITY_ROUTES[identity].indexOf(step);
  if(shiftRound(manager)===3)scratchNote(manager,STRUCK_NOTES.scraped[identity]);
  return requiredNotes(identity).sort((a,b)=>order(a.step)-order(b.step)).filter(note=>recordNote(manager,note.id)).length>0;
}

/** The six notes, two of each kind, that together leave the player and nobody else whichever one
    of each kind is taken. They are always among what the terminal offers, so it can be solved. */
export function shortNotes(manager,notes=notesFor(manager)){
  const self=candidate(manager?.currentIdentity)?.key;
  const usable=CATEGORIES.map(({id})=>notes.filter(note=>note.cat===id&&!pinProblem(note)&&note.fits.includes(self)));
  const alone=set=>!CANDIDATES.some(c=>c.key!==self&&set.every(note=>note.fits.includes(c.key)));
  const pairs=list=>list.length<2?[list]:list.flatMap((a,i)=>list.slice(i+1).map(b=>[a,b]));
  let best=null,score=-Infinity;
  for(const hand of pairs(usable[0]))for(const record of pairs(usable[1]))for(const person of pairs(usable[2])){
    const picks=hand.flatMap(h=>record.flatMap(r=>person.map(p=>[h,r,p])));
    const holds=picks.filter(alone).length/Math.max(1,picks.length),open=[...hand,...record,...person].filter(note=>note.fits.length>1).length;
    const value=holds*100+open;
    if(value>score){score=value;best=[...hand,...record,...person];}
  }
  return notes.filter(note=>best?.includes(note));
}
/** What the terminal lists: at most four of a kind, in the order they were found. Beside the ones that
    hold there is what four people could have done, and what was said of somebody else. */
export const OFFERED=4;
export function offeredNotes(manager,notes=notesFor(manager)){
  const self=candidate(manager?.currentIdentity)?.key,good=shortNotes(manager,notes);
  const doubt=note=>note.scratched?9:!note.fits.length?5:!note.fits.includes(self)?0:pinProblem(note)==='COMMON'?1:2;
  return CATEGORIES.flatMap(({id})=>{
    const kind=notes.filter(note=>note.cat===id),kept=kind.filter(note=>good.includes(note));
    const rest=kind.filter(note=>!good.includes(note)&&doubt(note)<9).sort((a,b)=>doubt(a)-doubt(b));
    // One of each sort before a second of the same.
    const mixed=[...new Map(rest.map(note=>[doubt(note),note])).values(),...rest];
    const shown=new Set([...kept,...[...new Set(mixed)].slice(0,OFFERED-kept.length)]);
    return kind.filter(note=>shown.has(note));
  });
}
/** Who is still possible with these notes pinned: keys of CANDIDATES. */
export const stillPossible=(pins={})=>CANDIDATES.filter(c=>Object.values(pins).every(note=>!note||note.fits.includes(c.key))).map(c=>c.key);

// ---------------------------------------------------------------------------
// Rules

export function greetingFor(scars){
  return SIGN_OUT_TEXT.greetings[scars>=3?2:scars>=1?1:0];
}

/** Why a note cannot be pinned: 'SCRATCHED', 'COMMON' or null. */
export function pinProblem(note){
  if(!note||note.scratched)return 'SCRATCHED';
  return CANDIDATES.every(c=>note.fits.includes(c.key))?'COMMON':null;
}

/** The terminal's answer to one press of 簽名.
    trueId: 'Z' or 'ZHANG'. name: what the player put together, in full. pins: {hand,record,person},
    each a note or null. why: {who,what,did}, the sentence. settled: identities closed in earlier
    rounds. failedPins: refusals so far tonight.
    code: EMPTY, NO_SUCH, OFF_DUTY, SETTLED, COMMON, NOT_HIS, NOT_ALONE, NOT_HIM, WHY or OK. Everything
    up to COMMON costs nothing. line and hint are what the terminal says: where it does not fit, never
    what would. slots are the fields it is about; held says that name and notes were right; scar is
    whether the badge is scratched; exhausted means it is 04:09, and signed is whose name stands there. */
export function judgePins({trueId,name,pins={},why={},round=1,settled=[],failedPins=0}){
  const self=candidate(trueId),signed=candidate(name);
  if(!self)throw new Error('Unknown identity at sign-out');
  const slots=CATEGORIES.map(cat=>cat.id),written=String(name||'');
  const empty=[...(written?[]:['name']),...slots.filter(slot=>!pins[slot]||pins[slot].scratched),...(GAPS.every(g=>why?.[g])?[]:['why'])];
  const answer=(code,extra={})=>({ok:code==='OK',code,line:null,hint:null,slots:[],held:false,signed:signed?.identity||null,scar:false,failedPins,exhausted:false,...extra});
  const fill=(text,values)=>text.replace(/\{([^}]+)\}/g,(_,key)=>values[key]??values.any??'');
  if(empty.length)return answer('EMPTY',{line:SIGN_OUT_TEXT.empty,slots:empty});
  if(!signed)return STAFF.includes(written)?answer('OFF_DUTY',{line:fill(SIGN_OUT_TEXT.offDuty,{姓名:written}),slots:['name']})
    :answer('NO_SUCH',{line:fill(SIGN_OUT_TEXT.noSuch,{姓名:written}),slots:['name']});
  if(signed!==self&&settled.some(who=>candidate(who)===signed))return answer('SETTLED',{line:fill(SIGN_OUT_TEXT.settled,{姓名:signed.name}),slots:['name']});
  const common=slots.filter(slot=>pinProblem(pins[slot])==='COMMON');
  if(common.length)return answer('COMMON',{line:SIGN_OUT_TEXT.common,slots:common});
  // The first refusal of the first shift costs nothing but still counts.
  const refuse=(code,extra)=>answer(code,{scar:!(round===1&&failedPins===0),failedPins:failedPins+1,exhausted:failedPins+1>=MAX_FAILED_PINS,...extra});
  const others=slots.filter(slot=>!pins[slot].fits.includes(signed.key));
  if(others.length)return refuse('NOT_HIS',{line:fill(SIGN_OUT_TEXT.notHis,{姓名:signed.name,來源:pins[others[0]].source}),slots:others});
  const rest=CANDIDATES.find(c=>c!==signed&&slots.every(slot=>pins[slot].fits.includes(c.key)));
  if(rest){
    // The second time it also says which of the three leaves the most people standing.
    const loose=slots.reduce((a,b)=>pins[b].fits.length>pins[a].fits.length?b:a);
    return refuse('NOT_ALONE',{line:fill(SIGN_OUT_TEXT.notAlone,{any:POSITION_PHRASES[rest.key]}),hint:failedPins?fill(SIGN_OUT_TEXT.reread,{來源:pins[loose].source}):null,slots:failedPins?[loose]:slots,other:rest.key});
  }
  if(signed!==self)return refuse('NOT_HIM',{line:WRONG_NAME_LINES[signed.key].join(''),slots:['name']});
  const wrong=judgeWhy(self.identity,why);
  if(wrong.length)return refuse('WHY',{line:SIGN_OUT_TEXT.whyWrong[wrong.length],hint:ODD_POINTS[self.identity].gaps[wrong[0]].clue,slots:['why'],gaps:wrong,held:true});
  return answer('OK',{held:true});
}

/** Round 4. placed: {'409a':'Z',…}. */
export function judgePlaces(placed={}){
  return {complete:PLACES.every(place=>placed[place.id]),ok:PLACES.every(place=>candidate(placed[place.id])?.key===place.who)};
}

const terminal=text=>({who:'終端',text}),inner=text=>({who:'內心',text}),he=text=>({who:'他',text});
const refused=[inner(SIGN_OUT_TEXT.notASlip),he(SIGN_OUT_TEXT.same)];

/** Pages when 04:09 comes and somebody else's name stands on the slip. Never says which was right. */
export function wrongNamePages(name,isSettled=false){
  const who=candidate(name);
  const answer=isSettled?[SIGN_OUT_TEXT.settled.replace('{姓名}',who.name)]:WRONG_NAME_LINES[who.key];
  return [terminal(SIGN_OUT_TEXT.received),...answer.map(terminal),terminal(SIGN_OUT_TEXT.mismatch),...refused];
}
/** Pages when 04:09 comes with the right name. The terminal does not say
    「簽名與位置不符」; its own line takes that place. */
export const exhaustedPages=line=>[...(line?[terminal(line)]:[]),terminal(SIGN_OUT_TEXT.exhausted),...refused];
