// ExplorationFinds.js - optional environmental storytelling.
// Collectibles, cross-floor side puzzles and their save data. No rendering and
// no DOM here: the props (art/ExplorationProps.js) and the journal tab
// (ui/ExplorationPanel.js) both read this module, and so do the Node tests.
// Nothing in this file changes main-route dialogue or route completion.

export const FIND_KINDS=Object.freeze({
  log:'值班日誌殘頁',
  work:'工務單據',
  scrawl:'手寫的字',
  tape:'錄音帶逐字稿',
  photo:'舊照片註記',
  note:'便條與遺留物',
  proof:'旁證'
});

export const ZONE_SHORT=Object.freeze({
  first_campus_3f:'一院 3F',first_campus_4f:'一院 4F',first_campus_2f:'一院 2F',first_campus_1f:'一院 1F',
  first_campus_5f:'一院 5F',first_campus_7f:'一院 7F',first_campus_8f:'一院 8F',skybridge:'天橋',second_campus_2f:'二院 2F',second_campus_5f:'二院 5F',
  second_campus_1f:'二院 1F',phantom_6f:'6F',b2_archive:'B2',b1_dispatch_hub:'B1',ward_service_annex:'4F 檢修廊'
});

const f=(kind,zone,title,...pages)=>Object.freeze({kind,zone,title,pages:Object.freeze(pages)});

// 27 readable pieces, every one about 0217, 409 or the smoke panel. Doctors are only ever described by role and habit, so the
// identity-route anonymiser has nothing to hide and nothing here names the player.
export const FINDS=Object.freeze({
  // ── 工務單據：排煙面板的四次報修 ─────────────────────────────
  work_annex_round:f('work','ward_service_annex','工務巡檢單　第 4 次報修',
    '四樓檢修廊　B 排煙面板　第三迴路。\n風門卡在半開，手動搖桿轉到底會彈回來。\n\n處理情形：已報修三次。這是第四次。\n回覆欄每一次都是同一顆紅章：「已閱」。',
    '最底下有一行原子筆字，寫得很用力，紙背都凸起來了。\n\n「該先做哪一步，這次我也寫上去了。拜託看完再蓋章。」'),
  work_annex_trip:f('work','ward_service_annex','面板跳脫紀錄',
    '手寫的對照表，上個星期的，一格一格補上去。\n\n01:12　跳脫　復歸\n02:30　跳脫　復歸\n03:47　跳脫　復歸不了\n\n最後一行旁邊畫了一個箭頭：「鐵盒別再用生日。改成它最後一次跳脫的時間，四碼。這樣我每次開盒子都會記得。」'),
  work_1f_reply:f('work','first_campus_1f','報修回條',
    '總務組回覆　案號 87-0331\n\n「所報排煙面板異常一案，經書面審查不影響營運，緩辦。另，請工務同仁勿於公共區域張貼手寫警告，以免病家恐慌。」\n\n回條被人對折再對折，折痕的地方已經起毛。有人把它帶在身上很久。'),
  work_3f_memo:f('work','first_campus_3f','行政簽呈影本',
    '主旨：本年度排煙系統測試改採書面審查。\n說明：實地測試需清空四樓病房半日，影響占床率。\n\n附表列著各樓層核定床數。四樓那一格被紅筆圈了起來：\n「四樓核定 32 床。」',
    '簽呈背面有鉛筆字。\n\n「封存盒的密碼，前兩碼我用四樓的核定床數。後兩碼等我想到一個他們永遠不會承認的數字。」'),
  work_4f_notice:f('work','first_campus_4f','409 施工告示的背面',
    '告示正面印著「409 整修封閉」。背面有人用鉛筆寫了三行。\n\n「沒有人在整修。鐵床還在裡面，排煙測試也沒有過。」\n\n「明天評鑑，這一間要寫『封閉』。」'),

  // ── 值班日誌殘頁：護理站沒交出去的那幾頁 ─────────────────────
  log_4f_plate:f('log','first_campus_4f','交班紙　409-A 的床牌',
    '「409-A 的床牌是誰掛上去的？白班說沒動過，小夜說接班時就在了。」\n\n「名冊只到 32 床。這一張不列床位，問了也沒有人知道裡面是誰。」'),
  log_4f_sweater:f('note','first_campus_4f','家屬留下的毛衣',
    '摺好的毛衣，領口用別針別著一張便條。\n\n「爸，櫃台說你們五樓今晚有一張轉一院 409 的單。我趕過來，這裡的人說 409 封著，沒有病人。」\n\n「後來二院回電話，說你還躺在自己床上，在等我的橘子。毛衣先放這裡。」\n\n「那 409 那張單，轉過來的是誰？」'),
  log_2f_nameless:f('log','first_campus_2f','急診檢傷便條',
    '「20:05　男，滿身煙灰，嗓子啞了，講不出名字。吊牌燒掉一半。」\n\n「電腦先建『不詳男』，號碼 0217。名字等等再補。」\n\n「椅子空了。人自己走了，號碼還在。沒有人補。」'),
  log_3f_roster:f('log','first_campus_3f','排班表殘頁',
    '一張排班表的影本，只剩下右半張。\n\n第一線那一格，原來的名字被劃掉了，旁邊寫上另一個。影本上看不出顏色，只有那幾筆特別深。寫得很大，筆畫很直，一格裝不下。\n\n複核格蓋著一顆圓章：「二線」。日期是十月十二日，下午。',
    '影本背面有鉛筆字，很小聲的那種寫法。\n\n「正本評鑑完要改回來。底聯先收在我這裡。」'),

  // ── 牆上與人偶上的字 ─────────────────────────────────────────
  scrawl_6f_dummy:f('scrawl','phantom_6f','訓練假人胸口的字',
    '急救假人的胸口，按壓位置的正中央，有人用原子筆寫了字，快被磨掉了。\n\n「四樓三十二床。多出來的那一床是 33。」\n\n下面還有一行更淡的：「33 沒有名字。」'),

  // ── 錄音帶逐字稿 ─────────────────────────────────────────────
  tape_s2_cctv:f('tape','second_campus_2f','二樓警衛的錄音',
    '「三號鏡頭，天橋。你看畫面底下那行字，寫第一線。」\n「人不像啊。」\n「監視器上的名字是讀卡機打的，誰帶著卡就是誰。它又不認臉。」\n「那這個到底是誰？」\n「我只抄得到卡號。」\n\n（椅子被推開的聲音。錄音到這裡結束。）'),
  tape_b1_dispatch:f('tape','b1_dispatch_hub','調度無線電錄音',
    '「094 到一院了。二十三點五十五分，車上一人。」\n「收到。送病人？」\n「沒有。我來領一把鑰匙，還有一個封套。」\n「哪裡的鑰匙？」\n「四樓，409。批示已經簽好了。」\n\n（錄音停了一下。）「409 不是封起來了嗎？」'),
  tape_1f_operator:f('tape','first_campus_1f','總機留言帶',
    '「您好，這裡是青嶺醫療中心總機，現在是夜間服務時間。」\n\n（嗶。一點四十。）「四樓護理站，請轉 316。」「……那位醫師今晚沒有班。」\n\n（嗶。一點五十。）「一樓警衛台。人已經上去了，請 316 接一下。」「那位醫師今晚沒有班。」\n\n（嗶。兩點十分。）「二院支援，請轉 316。」「那位醫師今晚沒有班。」\n\n（三個人問的都不一樣。回答的那一句，連停頓的地方都一樣。）'),
  tape_3f_meeting:f('tape','first_campus_3f','院務會議錄音',
    '「……排煙測試一案，緩議。下一案。」\n「主席，工務那邊說面板昨晚跳了三次。」\n「有人受傷嗎？」\n「沒有。」\n「那就是沒有發生。紀錄上寫『設備正常』。下一案。」\n\n（有人把筆放在桌上。很輕的一聲，可是整卷帶子裡，就這一聲最清楚。）'),
  tape_8f_oral:f('tape','first_campus_8f','院史口述訪談',
    '「您問六樓？有啊，本來就有。八十六年還在上面辦過急救演練，白板、人偶，都是我去點收的。」\n\n「可是現在的樓層圖，五樓上去就是七樓。」\n\n「火災以後重畫的。電梯那顆鈕，他們只把字磨掉，沒有拆。」\n\n（訪談者笑了。受訪者沒有。）'),
  tape_4f_chart:f('tape','first_campus_4f','值班室口述病歷',
    '「主訴：病人說，他是今晚的值班醫師。」\n「補充：他說得出四樓每一床的診斷，也說得出值班室電話放在哪裡。」\n\n「護理師問，要不要拿班表來對一下名字。」\n\n「評估：……」（停了很久。）「單子上寫不詳男。照單子寫。」'),

  // ── 舊照片註記 ───────────────────────────────────────────────
  photo_8f_club:f('photo','first_campus_8f','攝影社聯展說明卡',
    '〈夜班〉　銀鹽相紙　未署名\n\n「拍攝者說，值班的時候他都把相機掛在胸前。不是為了拍病人，是怕有一天認不出同事，至少還有底片可以對。」\n\n「本作原有三十六格。展出三十五格。」'),
  photo_bridge_open:f('photo','skybridge','天橋落成紀念照',
    '壓克力板後面是一張褪色的剪綵照。四個人拿著同一條紅綵帶。\n\n第四個人的臉被拇指按糊了。不是照片壞掉，是有人隔著玻璃，一次一次去按同一個位置。\n\n照片下緣印著日期：落成　九月二十六日。',
    '說明牌背面貼著攝影社的標籤。\n\n「底片櫃在八樓展區。密碼用天橋落成那一天，月日四碼。會忘記的人，走一趟天橋就想起來了。」'),
  photo_6f_opening:f('photo','phantom_6f','臨床技能中心開幕照',
    '「臨床技能中心　開幕留念」\n\n一排人站在訓練床後面。床上本來該放假人，躺著的卻是一個真的人，手握著床欄，在笑。\n\n照片背面寫：「人偶送修。缺一個『不詳男』，有人說他來。」'),

  // ── 便條與遺留物 ─────────────────────────────────────────────
  note_1f_lost:f('note','first_campus_1f','失物招領登記簿',
    '「幼童保溫瓶一只，蓋子刻 017——未領」\n「置物櫃鑰匙一把，號碼牌 17——未領」\n「0217 代管袋一只——02:14 領回。領回人：支援」\n\n0217 那一行，「本人簽名」的格子是空的。十七號鑰匙還躺在盒子裡，號碼牌朝上。'),
  note_2f_keys:f('note','first_campus_2f','檢傷櫃台的鑰匙串',
    '抽屜最裡面有一串鑰匙，其中一把繫著綠色的塑膠牌。\n\n「二院 5F 護理站　小抽屜」\n\n同一串上還掛著一張管制卡，每一格都蓋了章：「約束帶鑰匙隨收件聯回原單位保管。」\n\n卡片背面是另一個人的字：「二院來支援的醫師落在這裡，說他等等回來拿。」'),
  note_6f_checklist:f('note','phantom_6f','急救演練評分表',
    '「情境：不詳男，叫不出名字。」\n\n「按壓深度足夠。速率正確。唯一的錯誤：四個人都沒有先問他是誰。」\n\n「本項不及格者，次日重考。」'),

  // ── 旁證：打開鎖以後拿到的東西（內文依本輪身分補上一段） ───────────
  proof_shutdown:f('proof','b1_dispatch_hub','未送出的面板停用通知',
    '鐵盒裡只有一張紙，摺成四摺。\n\n「B 排煙面板即日起停用，四樓病房不得收治新病人，直到修復為止。——工務組」\n\n日期是火災的前一天。右上角的收文章是空的。這張通知寫好了，卻沒有人把它送上樓。\n\n「簽收：夜間值班醫師＿＿＿＿」'),
  proof_habits:f('proof','first_campus_4f','寫給新人的認人筆記',
    '十七號置物櫃裡只掛著一件護理師制服。口袋裡有一張護貝過的小卡。\n\n「學妹：夜班認醫師，別認臉，認習慣。臉會記錯，習慣不會。」\n\n「總醫師簽字用紅筆，簽完一定看錶。」\n「第一線的只喝黑咖啡，杯子缺了角也不肯換。」\n「第二線的口袋裡有底片盒，開口前會先停一下。」\n「二院來支援的那位，資料夾夾在腋下，邊走邊看。」'),
  proof_frame:f('proof','first_campus_8f','最後一格的印樣',
    '底片櫃裡有一張印樣，三十六格排得整整齊齊。前三十五格是夜班的走廊。\n\n最後一格是一樓的配電盤。蓋板開著，手寫的單子貼在三根拉桿底下。用放大鏡才讀得到第二行：「先開紫色。」\n\n印樣背面有鉛筆字：「給總醫師看。」劃掉了，改成：「湊齊了再給。」'),
  proof_page:f('proof','second_campus_5f','被抽走的那一頁',
    '小抽屜裡是一頁從交班簿上整齊裁下來的紙。\n\n「0217 尋獲。該員自行戴上手圈，自述到了四樓有人認得他。504A 許先生未移動。」\n\n「該員交代：跟二線講，我先過去，不用等我。」\n\n最後面有一個括號，字比較小：「未轉達」。'),
  proof_signin:f('proof','b2_archive','覆寫前的簽到表',
    '保險盒裡是一張複寫紙。上面那張正本不在了，底聯卻把四個簽名都留了下來。\n\n四個名字的筆跡壓得很深，深到可以用指腹讀。讀到其中一個的時候，指尖自己停住了。\n\n表尾有一行小字：「正本可以覆寫。底聯記得的是手。」'),
});

// Identity-specific corroboration appended to each puzzle reward. It describes a
// habit of the hands, never a name, so it supports the M9 choice without making it.
const PROOF_ECHO=Object.freeze({
  proof_shutdown:{
    LI:'簽收欄是空的。我的手卻先去摸胸前的口袋，找一支紅筆。這種單子，好像本來就該由我來批。',
    ZHANG:'我下意識把通知翻到背面，想找病人的姓名。沒有病人。我還是想先確認，這張紙到底是寫給誰的。',
    ZHOU:'我讀到一半停住，像在等誰先開口。這張通知，那一晚好像就揣在我的口袋裡，要拿給一個人看。',
    CHEN:'我看完就把它對摺，夾在腋下，像夾著一份轉送文件。腳已經想往下一站走了。'
  },
  proof_habits:{
    LI:'讀到「簽完一定看錶」，我的左手腕自己轉了過來。那裡沒有錶，只有一圈比較白的皮膚。',
    ZHANG:'讀到「杯子缺了角」，我的嘴唇先記起那個缺口的位置。喝的時候，要把它轉到另一邊。',
    ZHOU:'讀到「開口前會先停一下」，我發現自己正停著。手在口袋裡，摸到一個圓圓的、空的形狀。',
    CHEN:'讀到「邊走邊看」，我才發現自己是站著讀完的，而且已經往電梯的方向走了兩步。'
  },
  proof_frame:{
    LI:'單子右上角有一顆紅章。我的手腕記得往下壓的那個力道。',
    ZHANG:'我先找的是有沒有人站在面板前面。沒有。只有那張單子，寫給誰都可以。',
    ZHOU:'我舉起手，食指自己彎成了按快門的角度。退半步，字才不會糊。',
    CHEN:'我看完就把印樣夾進腋下，走了兩步，才想起來要放回去。'
  },
  proof_page:{
    LI:'讀到「尋獲」，我的右手在褲縫上敲了一下，像在等一顆章。',
    ZHANG:'讀到「自行戴上手圈」，我的左手腕自己轉了過來。那裡有一圈比較緊的感覺。',
    ZHOU:'「未轉達」那三個字我讀了三次。我的腳跟在地上轉了半圈，像要回頭去找誰。',
    CHEN:'讀到「我先過去」，我的掌心先感覺到重量。左前輪會卡。我知道要扶哪裡。'
  },
  proof_signin:{
    LI:'第二個簽名寫得很大，筆畫很直，一格裝不下。我在空中跟著寫了一次，手完全不必想。',
    ZHANG:'第一個簽名寫得很小，擠在格子的左邊，像是替還沒確認的事留位置。我的手也會這樣留。',
    ZHOU:'第三個簽名，我用指尖照著描了一次。跟我寫的一樣。',
    CHEN:'第四個簽名是斜的，像是墊在資料夾上、邊走邊簽。我試著寫，筆畫自己就斜了過去。'
  }
});

// Five small cross-floor errands. `needs` are finds that carry the clue or the key.
export const PUZZLES=Object.freeze({
  toolbox:Object.freeze({title:'工務鐵盒',lock:'code',code:'0347',lockZone:'b1_dispatch_hub',needs:Object.freeze(['work_annex_trip']),reward:'proof_shutdown',
    lockedLine:'鐵盒上是四位數的號碼鎖。盒蓋貼著工務組的標籤：「改過密碼了，別問我生日。」',hint:'密碼是面板最後一次跳脫的時間。紀錄在 4F 檢修廊。'}),
  locker17:Object.freeze({title:'十七號置物櫃',lock:'key',lockZone:'first_campus_4f',needs:Object.freeze(['note_1f_lost']),reward:'proof_habits',
    lockedLine:'十七號。鎖孔很新，櫃門卻是整排最舊的一扇。沒有鑰匙打不開。',hint:'鑰匙在一院 1F 的失物招領盒裡。'}),
  filmcase:Object.freeze({title:'攝影社底片櫃',lock:'code',code:'0926',lockZone:'first_campus_8f',needs:Object.freeze(['photo_bridge_open']),reward:'proof_frame',
    lockedLine:'底片櫃的抽屜上有一排四位數轉輪。標籤寫著：「攝影社公物。忘記密碼的人，請走一趟天橋。」',hint:'密碼是天橋落成那一天。照片在天橋上。'}),
  nursedrawer:Object.freeze({title:'護理站小抽屜',lock:'key',lockZone:'second_campus_5f',needs:Object.freeze(['note_2f_keys']),reward:'proof_page',
    lockedLine:'上鎖的小抽屜。鑰匙孔旁貼著褪色的膠帶：「鑰匙被支援醫師借走，未還。」',hint:'繫著綠牌的鑰匙落在一院 2F 檢傷櫃台。'}),
  archivebox:Object.freeze({title:'封存層保險盒',lock:'code',code:'3233',lockZone:'b2_archive',needs:Object.freeze(['work_3f_memo','scrawl_6f_dummy']),reward:'proof_signin',
    lockedLine:'灰色的小保險盒，四位數轉輪。盒蓋內側透出複寫紙的藍色。',hint:'前兩碼寫在 3F 的簽呈上，後兩碼是六樓假人胸口那個數字。'})
});

export const FIND_IDS=Object.freeze(Object.keys(FINDS));
export const TOTAL_FINDS=FIND_IDS.length;
export const EXPLORE_NAV_KEY='IdentityLoop_NavGuide_v1';

// Runs before this feature existed have no exploration record. Create it lazily
// and never invent progress for them.
export function exploreState(manager){
  const run=manager?.runSave;
  if(!run)return {found:{},opened:{},toggles:{}};
  if(!run.exploration||typeof run.exploration!=='object')run.exploration={found:{},opened:{},toggles:{}};
  const s=run.exploration;
  s.found=s.found&&typeof s.found==='object'?s.found:{};
  s.opened=s.opened&&typeof s.opened==='object'?s.opened:{};
  s.toggles=s.toggles&&typeof s.toggles==='object'?s.toggles:{};
  return s;
}
export const hasFind=(manager,id)=>Boolean(exploreState(manager).found[id]);
export const puzzleSolved=(manager,id)=>Boolean(exploreState(manager).opened[id]);
export function puzzleReady(manager,id){
  const puzzle=PUZZLES[id];
  return Boolean(puzzle)&&puzzle.needs.every(need=>hasFind(manager,need));
}

// The hand remembers late. Until the shift has reached the sealed floor the
// reward ends on the same line for everyone; re-reading it afterwards adds the
// habit this body recognises. Neither version names a doctor.
const ECHO_PENDING='讀完，我的手好像想做一個動作。現在還想不起來是哪一個。晚一點再回來讀一次。';
export const PROOF_ECHOES=PROOF_ECHO;
export function echoReady(manager){
  const run=manager?.runSave;
  if(!run)return false;
  if(run.runEnded||run.b2Entered)return true;
  const route=manager.route||[],sealed=route.indexOf('B2');
  return sealed>=0&&Number(run.currentRouteStep)>=sealed;
}
export function findPages(id,identity,late=true){
  const find=FINDS[id];
  if(!find)return [];
  const echo=PROOF_ECHO[id]?.[identity];
  return echo?[...find.pages,late?echo:ECHO_PENDING]:[...find.pages];
}

export function collectionProgress(manager){
  const state=exploreState(manager);
  const found=FIND_IDS.filter(id=>state.found[id]);
  const seen=new Set([...(manager?.metaSave?.exploreSeen||[]),...found].filter(id=>FINDS[id]));
  const puzzles=Object.keys(PUZZLES);
  return {
    found:found.length,total:TOTAL_FINDS,everSeen:seen.size,
    puzzlesSolved:puzzles.filter(id=>state.opened[id]).length,puzzlesTotal:puzzles.length
  };
}

function persist(manager,title){
  const run=manager?.runSave;
  if(!run)return;
  const progress=collectionProgress(manager);
  // One summary line in the shift notes; the full texts live in their own tab.
  const tally={id:'explore:tally',category:'explore',milestone:manager.currentRouteStep||run.currentMilestone||null,
    visibleText:`院內拾遺｜已收 ${progress.found}／${progress.total} 件，開過的鎖 ${progress.puzzlesSolved}／${progress.puzzlesTotal}。最近一件：${title}。`};
  if(run.evidence)run.evidence[tally.id]=tally;
  manager.save?.();
}

export function collectFind(manager,id){
  const find=FINDS[id];
  if(!find)return false;
  const state=exploreState(manager);
  if(state.found[id])return false;
  state.found[id]=1;
  const meta=manager?.metaSave;
  if(meta){
    const seen=new Set(Array.isArray(meta.exploreSeen)?meta.exploreSeen:[]);
    seen.add(id);meta.exploreSeen=[...seen].filter(key=>FINDS[key]);
  }
  persist(manager,find.title);
  return true;
}

const flavour=(speaker,text)=>({type:'flavor',speaker,text});

// What happens when the player uses a prop. Pure: the caller plays sounds,
// opens the reader or the keypad, and animates the prop.
export function inspectProp(prop,manager){
  if(!prop)return null;
  const identity=manager?.currentIdentity||null;
  if(prop.toggle)return {type:'toggle',toggle:prop.toggle,lines:prop.lines||null};
  if(prop.puzzle){
    const puzzle=PUZZLES[prop.puzzle];
    if(!puzzle)return null;
    if(puzzleSolved(manager,prop.puzzle))return {type:'read',find:puzzle.reward,title:FINDS[puzzle.reward].title,pages:findPages(puzzle.reward,identity,echoReady(manager)),fresh:false,open:true};
    if(puzzle.lock==='code')return {type:'code',puzzle:prop.puzzle,title:puzzle.title,line:puzzle.lockedLine,known:puzzleReady(manager,prop.puzzle)};
    if(!puzzleReady(manager,prop.puzzle))return {type:'locked',speaker:puzzle.title,text:puzzle.lockedLine};
    return solvePuzzle(manager,prop.puzzle);
  }
  if(prop.find&&FINDS[prop.find]){
    const fresh=collectFind(manager,prop.find);
    return {type:'read',find:prop.find,title:FINDS[prop.find].title,pages:findPages(prop.find,identity,echoReady(manager)),fresh,open:true};
  }
  if(prop.text)return flavour(prop.speaker||'現場',prop.text);
  return null;
}

export function solvePuzzle(manager,id){
  const puzzle=PUZZLES[id];
  if(!puzzle)return null;
  const state=exploreState(manager);
  state.opened[id]=1;
  const fresh=collectFind(manager,puzzle.reward);
  if(!fresh)manager?.save?.();
  return {type:'read',find:puzzle.reward,title:FINDS[puzzle.reward].title,pages:findPages(puzzle.reward,manager?.currentIdentity||null,echoReady(manager)),fresh,open:true,solved:id};
}

export function tryCode(manager,id,input){
  const puzzle=PUZZLES[id];
  if(!puzzle||puzzle.lock!=='code')return null;
  if(String(input).replace(/\D/g,'')!==puzzle.code)return null;
  return solvePuzzle(manager,id);
}

export function setToggle(manager,propId,on){
  const state=exploreState(manager);
  if(on)state.toggles[propId]=1;else delete state.toggles[propId];
  manager?.save?.();
}
export const toggleOn=(manager,propId)=>Boolean(exploreState(manager).toggles[propId]);

// Journal tab content: found pieces grouped by kind, plus open errands.
export function journalFinds(manager){
  const state=exploreState(manager);
  const identity=manager?.currentIdentity||null;
  const seen=new Set(manager?.metaSave?.exploreSeen||[]);
  const late=echoReady(manager);
  const groups=Object.keys(FIND_KINDS).map(kind=>{
    const ids=FIND_IDS.filter(id=>FINDS[id].kind===kind);
    return {
      kind,label:FIND_KINDS[kind],total:ids.length,
      items:ids.filter(id=>state.found[id]).map(id=>({id,title:FINDS[id].title,place:ZONE_SHORT[FINDS[id].zone]||'',pages:findPages(id,identity,late)})),
      remembered:ids.filter(id=>!state.found[id]&&seen.has(id)).length
    };
  });
  const errands=Object.entries(PUZZLES).map(([id,puzzle])=>({
    id,title:puzzle.title,place:ZONE_SHORT[puzzle.lockZone]||'',solved:Boolean(state.opened[id]),
    ready:puzzle.needs.every(need=>state.found[need]),
    // A hint appears only after the player has at least touched one end of the errand.
    hint:state.opened[id]?'已打開。':puzzle.needs.some(need=>state.found[need])||state.toggles['seen:'+id]?puzzle.hint:null
  }));
  return {progress:collectionProgress(manager),groups,errands};
}

export function notePuzzleSeen(manager,id){
  const state=exploreState(manager);
  if(state.toggles['seen:'+id])return;
  state.toggles['seen:'+id]=1;manager?.save?.();
}

// A ward pass key: once the nurses' note is read, the spare ring hanging in
// locker 17 opens the ordinary ward rooms. Sealed and story-held doors stay shut.
const PASS_DOORS=Object.freeze({
  first_campus_4f:/^(room_40[1-7]|storage_STORE_ENTRY)$/,
  second_campus_5f:/^(room_50[1-35-8]|storage_STORE_ENTRY)$/
});
export function explorePass(manager,zoneId,doorId){
  return puzzleSolved(manager,'locker17')&&Boolean(PASS_DOORS[zoneId]?.test(String(doorId||'')));
}
