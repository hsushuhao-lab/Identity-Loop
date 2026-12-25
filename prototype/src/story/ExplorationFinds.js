// ExplorationFinds.js - optional environmental storytelling.
// Collectibles, cross-floor side puzzles and their save data. No rendering and
// no DOM here: the props (art/ExplorationProps.js) and the journal tab
// (ui/ExplorationPanel.js) both read this module, and so do the Node tests.
// Nothing in this file changes main-route dialogue or route completion.

export const FIND_KINDS=Object.freeze({
  log:'值班日誌殘頁',
  work:'工務單據',
  scrawl:'病人塗鴉',
  tape:'錄音帶逐字稿',
  photo:'舊照片註記',
  note:'便條與遺留物',
  proof:'旁證'
});

export const ZONE_SHORT=Object.freeze({
  first_campus_3f:'一院 3F',first_campus_4f:'一院 4F',first_campus_2f:'一院 2F',first_campus_1f:'一院 1F',
  first_campus_8f:'一院 8F',skybridge:'天橋',second_campus_2f:'二院 2F',second_campus_5f:'二院 5F',
  second_campus_1f:'二院 1F',phantom_6f:'6F',b2_archive:'B2',b1_dispatch_hub:'B1',ward_service_annex:'4F 檢修廊'
});

const f=(kind,zone,title,...pages)=>Object.freeze({kind,zone,title,pages:Object.freeze(pages)});

// 55 readable pieces. Doctors are only ever described by role and habit, so the
// identity-route anonymiser has nothing to hide and nothing here names the player.
export const FINDS=Object.freeze({
  // ── 工務單據：排煙面板的四次報修 ─────────────────────────────
  work_annex_round:f('work','ward_service_annex','工務巡檢單　第 4 次報修',
    '四樓檢修廊　B 排煙面板　第三迴路。\n風門卡在半開，手動搖桿轉到底會彈回來。\n\n處理情形：已報修三次。這是第四次。\n回覆欄每一次都是同一顆紅章：「已閱」。',
    '最底下有一行原子筆字，寫得很用力，紙背都凸起來了。\n\n「風門不是壞掉。是有人從另一邊把它推回來。」'),
  work_annex_lunch:f('note','ward_service_annex','便當盒上的字條',
    '鐵便當盒壓著一張撕下來的日曆紙。\n\n「老高：面板不要再用膠帶黏了。膠帶上有你的指紋，出事他們只會找到你。」\n\n便當沒有吃完。筷子整整齊齊擺在盒蓋上，像是打算回來再吃。'),
  work_annex_trip:f('work','ward_service_annex','面板跳脫紀錄',
    '手寫的對照表，上個星期的，一格一格補上去。\n\n01:12　跳脫　復歸\n02:30　跳脫　復歸\n03:47　跳脫　復歸不了\n\n最後一行旁邊畫了一個箭頭：「鐵盒別再用生日。改成它最後一次跳脫的時間，四碼。這樣我每次開盒子都會記得。」'),
  work_b1_radio:f('work','b1_dispatch_hub','工務日誌殘頁',
    '「地下一樓排風機運轉中有敲擊聲。停機檢查，風管內無異物。開機後敲擊聲回來，而且是兩下、兩下地敲。」\n\n「我敲了兩下回去。它停了。」\n\n「以後不要回它。」這一句是另一種筆跡。'),
  work_1f_reply:f('work','first_campus_1f','報修回條',
    '總務組回覆　案號 87-0331\n\n「所報排煙面板異常一案，經書面審查不影響營運，緩辦。另，請工務同仁勿於公共區域張貼手寫警告，以免病家恐慌。」\n\n回條被人對折再對折，折痕的地方已經起毛。有人把它帶在身上很久。'),
  work_3f_memo:f('work','first_campus_3f','行政簽呈影本',
    '主旨：本年度排煙系統測試改採書面審查。\n說明：實地測試需清空四樓病房半日，影響占床率。\n\n附表列著各樓層核定床數。四樓那一格被紅筆圈了起來：\n「四樓核定 32 床。」',
    '簽呈背面有鉛筆字。\n\n「封存盒的密碼，前兩碼我用四樓的核定床數。後兩碼等我想到一個他們永遠不會承認的數字。」'),
  work_4f_notice:f('work','first_campus_4f','施工告示的背面',
    '409 整修封閉的告示，背面朝外被人重新貼過。\n\n「天花板拆開以後看得到排煙風管。風管裡塞著舊床單，一整捲，塞得很深，不是掉進去的。」\n\n「我把它拉出來。隔天又塞回去了。床單上的床號是 33。這層樓沒有 33 床。」'),
  work_2f_tank:f('work','first_campus_2f','氧氣鋼瓶檢點卡',
    '掛在鋼瓶推車上的檢點卡，最後一格沒有簽名。\n\n「走廊堆放氧氣鋼瓶 6 支，緊鄰防火門，請移走。——工務」\n\n下面有人用藍筆回：「沒地方放。」\n再下面，紅筆：「那就不要讓門關上。」'),

  // ── 值班日誌殘頁：護理站沒交出去的那幾頁 ─────────────────────
  log_4f_plate:f('log','first_campus_4f','交班殘頁　床牌',
    '「409-A 的床牌是誰換的？白班說沒動過，小夜說接班時就是這樣。」\n\n「名冊只到 32 床。白板卻寫到 33。我擦掉，巡完一圈回來又在。字跡是我的。」'),
  log_4f_tape:f('log','first_campus_4f','點滴架上的膠帶',
    '點滴架的橫桿纏著一圈布膠帶，上面的字被來回描過很多次。\n\n「速率不要調。他不是睡著，他是在等人叫對他的名字。」'),
  log_4f_sweater:f('note','first_campus_4f','家屬留下的毛衣',
    '摺好的毛衣，領口用別針別著一張便條。\n\n「爸，櫃台說你們五樓今晚有一張轉一院 409 的單。我趕過來，這裡的人說 409 封著，沒有病人。」\n\n「後來二院回電話，說你還躺在自己床上，在等我的橘子。毛衣先放這裡。」\n\n「那 409 那張單，轉過來的是誰？」'),
  log_5f_bed:f('log','second_campus_5f','交班殘頁　空床',
    '「504B 說夜裡有人推空床經過門口三次。我調監視器，只經過一次。」\n\n「另外兩次，是她先聽見輪子，再看見床。順序反了。」\n\n「不要寫進護理紀錄。寫進去的人，隔天排班表上就沒有名字。」'),
  log_5f_bell:f('log','second_campus_5f','抽屜裡的便利貼',
    '黃色便利貼，黏在抽屜內側，一打開就會看到。\n\n「一院 409 的呼叫鈴轉接到我們這裡。線我拔掉了。它還是響。」\n\n「響的時候不要接。它不是要人過去，它是要知道今晚誰在。」'),
  log_5f_pudding:f('note','second_campus_5f','夜班零食櫃的告示',
    '「誰又吃了我的布丁？！我明明寫了名字！」\n\n下面有另一個人用鉛筆小小地回了一句。\n\n「寫了也沒用。這裡的名字放隔夜就會不見。妳上禮拜的排班也是這樣沒的。」'),
  log_2f_nameless:f('log','first_campus_2f','檢傷便條',
    '「沒有掛號。男，約三十歲，穿白袍，自行走入。問姓名，答：『我今晚值班。』」\n\n「口袋裡有識別證。照片那一格是空白的，不是褪色，是從來沒有貼過。」\n\n「請他坐著等。回頭椅子是空的，椅面還是溫的。沒有建檔。」'),
  log_3f_roster:f('log','first_campus_3f','排班表殘頁',
    '一張排班表的影本，只剩下右半張。\n\n第一線那一格，原來的名字被劃掉了，旁邊寫上另一個。影本上看不出顏色，只有那幾筆特別深。寫得很大，筆畫很直，一格裝不下。\n\n複核格蓋著一顆圓章：「二線」。日期是十月十二日，下午。',
    '影本背面有鉛筆字，很小聲的那種寫法。\n\n「正本評鑑完要改回來。底聯先收在我這裡。」'),

  // ── 病人塗鴉 ─────────────────────────────────────────────────
  scrawl_4f_door:f('scrawl','first_campus_4f','牆腳的蠟筆畫',
    '蹲下去才看得到。床頭櫃背後的牆腳，有人用蠟筆畫了一扇門，門上寫著 33。\n\n門把畫在很低的地方，是小孩子搆得到的高度。\n\n門縫底下畫了兩條短短的線，像是有人站在門的另一邊。'),
  scrawl_4f_boat:f('scrawl','first_campus_4f','摺到一半的紙船',
    '用衛教單摺的紙船，只摺了一半，攤開還看得到字。\n\n「等爸爸的醫生來，我要問他三件事。一，爸爸在哪一間。二，為什麼每個醫生都說自己是今天才來的。三，今天是哪一天。」'),
  scrawl_5f_diary:f('scrawl','second_campus_5f','病人的小記事本',
    '「那個醫生每晚都來問我同一句話：『妳記得我嗎？』」\n\n「我說記得。他看起來鬆了一口氣，在病歷上寫了一個名字。」\n\n「第二天晚上來的人長得不一樣，問的是同一句話。我也說記得。我不敢說不記得。」'),
  scrawl_5f_cup:f('scrawl','second_campus_5f','藥杯底的字',
    '小藥杯倒扣在床頭櫃上，杯底用簽字筆寫了一圈字，要轉著讀。\n\n「今天的醫生不是昨天那個，可是他說他是。我把藥藏在舌頭下面。等對的人來，我再吞。」'),
  scrawl_2f_seat:f('scrawl','first_campus_2f','候診椅上的刻字',
    '塑膠椅的椅背被人用鑰匙刻了字，一筆一筆很耐心。\n\n「等了一夜　沒有人叫我的號」\n\n下面是另一把鑰匙的刻痕，比較新。\n\n「有。叫了。你那時候已經站在櫃台裡面了。」'),
  scrawl_1f_mom:f('scrawl','first_campus_1f','公佈欄上的兒童畫',
    '釘在「院慶繪畫比賽」角落的一張圖。題目是〈我的媽媽〉。\n\n畫裡的媽媽戴著護士帽，站在一棟很高的樓裡。小孩在樓下，中間畫了一條紅線連著兩個人。\n\n旁邊的字歪歪的：「我的媽媽在四樓上班。她說下班就來。我數到好多了。」'),
  scrawl_6f_dummy:f('scrawl','phantom_6f','訓練假人胸口的字',
    '半身安妮的胸口，按壓位置的正中央，有人用原子筆寫了字。字被一次又一次的按壓磨淡了。\n\n「不要按了　我醒著」\n\n下面還有一行更淡的。\n\n「多出來的那一床是我。把 33 記下來，你會用到。」'),
  scrawl_s2_loop:f('scrawl','second_campus_2f','掛號單背面',
    '「我掛的明明是二院。天橋走了三次，每次推開門都回到同一張椅子前面。」\n\n「第四次我不走了。我坐在這裡等一個知道路的人。」\n\n「如果你看到這張，路是對的，是門記錯了你。」'),

  // ── 錄音帶逐字稿 ─────────────────────────────────────────────
  tape_s1_patrol:f('tape','second_campus_1f','警衛巡邏錄音　A 面',
    '（按下播放鍵，磁帶空轉了幾秒。）\n\n「二十一點十七分，二院一樓巡邏完畢，門窗正常。」\n「二十一點十七分，二院一樓巡邏完畢，門窗正常。」\n「二十一點十七分……」\n\n（同一句話錄了十一次。聲音一次比一次遠。第十二次只剩下腳步聲。）'),
  tape_s2_cctv:f('tape','second_campus_2f','二樓警衛的錄音',
    '「三號鏡頭，天橋。你看畫面底下那行字，寫第一線。」\n「人不像啊。」\n「監視器上的名字是讀卡機打的，誰帶著卡就是誰。它又不認臉。」\n「那這個到底是誰？」\n「我只抄得到卡號。」\n\n（椅子被推開的聲音。錄音到這裡結束。）'),
  tape_b1_dispatch:f('tape','b1_dispatch_hub','調度無線電錄音',
    '「094 回報，車上一人，往一院。」\n「收到，094，車上一人。」\n「更正。車上兩人。」\n「094，你的出勤單只有一個名字。」\n「我知道。我現在看著後照鏡。兩個。」\n\n（雜訊。接著是很輕的、兩下敲擊聲，像是有人從車廂裡面敲隔板。）'),
  tape_2f_triage:f('tape','first_campus_2f','急診口述錄音',
    '「病人自述胸悶，約兩小時。既往史不詳。病人堅持要看『昨天那位醫師』。」\n\n「經查，昨日本診無人值班。」\n\n「病人說：『有。他站的位置就是你現在站的位置。他也是這樣跟我說的。』」\n\n（口述的人停了很久，然後按下停止鍵。）'),
  tape_1f_operator:f('tape','first_campus_1f','總機留言帶',
    '「您好，這裡是青嶺醫療中心總機，現在是夜間服務時間。」\n\n（嗶。一點四十。）「四樓護理站，請轉 316。」「……那位醫師今晚沒有班。」\n\n（嗶。一點五十。）「一樓警衛台。人已經上去了，請 316 接一下。」「那位醫師今晚沒有班。」\n\n（嗶。兩點十分。）「二院支援，請轉 316。」「那位醫師今晚沒有班。」\n\n（三個人問的都不一樣。回答的那一句，連停頓的地方都一樣。）'),
  tape_3f_meeting:f('tape','first_campus_3f','院務會議錄音',
    '「……排煙測試一案，緩議。下一案。」\n「主席，工務那邊說面板昨晚跳了三次。」\n「有人受傷嗎？」\n「沒有。」\n「那就是沒有發生。紀錄上寫『設備正常』。下一案。」\n\n（有人把筆放在桌上。很輕的一聲，可是整卷帶子裡，就這一聲最清楚。）'),
  tape_8f_oral:f('tape','first_campus_8f','院史口述訪談',
    '「您問六樓？有啊，本來就有。八十六年還在上面辦過急救演練，白板、人偶，都是我去點收的。」\n\n「可是現在的樓層圖，五樓上去就是七樓。」\n\n「火災以後重畫的。電梯那顆鈕，他們只把字磨掉，沒有拆。」\n\n（訪談者笑了。受訪者沒有。）'),
  tape_4f_chart:f('tape','first_campus_4f','值班室口述病歷',
    '「主訴：病人自述『我是今晚的值班醫師』。」\n「定向感：人——錯誤。時——錯誤。地——正確。」\n「補充：病人能正確說出本院排煙面板的操作順序、四樓每一床的診斷，以及我左邊口袋裡放了什麼。」\n\n「評估：……暫不評估。」\n\n（錄音機被拿起來。很近的呼吸聲。）「如果你聽到這卷，你就是下一個。先去確認你是誰。」'),

  // ── 舊照片註記 ───────────────────────────────────────────────
  photo_8f_gala:f('photo','first_campus_8f','院慶合照的背面',
    '相框背板鬆了，照片後面夾著一張沖印店的小卡。\n\n「加洗四張，四位醫師各一。取件時只來了三位。第四張留在本店，逾期未領。」\n\n「備註：第四位先生有打電話來，報不出自己的名字，所以沒辦法交給他。」'),
  photo_8f_club:f('photo','first_campus_8f','攝影社聯展說明卡',
    '〈夜班〉　銀鹽相紙　未署名\n\n「拍攝者說，值班的時候他都把相機掛在胸前。不是為了拍病人，是怕有一天認不出同事，至少還有底片可以對。」\n\n「本作原有三十六格。展出三十五格。」'),
  photo_bridge_open:f('photo','skybridge','天橋落成紀念照',
    '壓克力板後面是一張褪色的剪綵照。四個人拿著同一條紅綵帶。\n\n第四個人的臉被拇指按糊了。不是照片壞掉，是有人隔著玻璃，一次一次去按同一個位置。\n\n照片下緣印著日期：落成　九月二十六日。',
    '說明牌背面貼著攝影社的標籤。\n\n「底片櫃在八樓展區。密碼用天橋落成那一天，月日四碼。會忘記的人，走一趟天橋就想起來了。」'),
  photo_s1_polaroid:f('photo','second_campus_1f','警衛的拍立得',
    '一疊拍立得，用橡皮筋綑著，每張底下都寫了日期。拍的是同一扇門——二院通往山坡的側門。\n\n第一張，門後什麼都沒有。\n第五張，玻璃上有一塊霧。\n第九張，霧有了肩膀。\n\n最後一張沒有寫日期。門是開著的。'),
  photo_1f_lobby:f('photo','first_campus_1f','大廳啟用舊照',
    '「民國八十五年　新大廳啟用」\n\n照片裡的服務台跟現在一模一樣，連桌上那盆黃金葛都在同一個位置。\n\n只有牆上的鐘不一樣。照片裡的鐘停在四點零九分。現在牆上那個也是。'),
  photo_6f_opening:f('photo','phantom_6f','技能中心開幕照',
    '「臨床技能中心　開幕留念」\n\n一排穿白袍的人站在訓練床後面。床上躺著假人。\n\n數一數，站著的有七個。照片底下的名單卻有八個名字。\n\n再看一次假人。它的手不是擺在身體兩側。它握著床欄。'),

  // ── 便條與遺留物 ─────────────────────────────────────────────
  note_bridge_umbrella:f('note','skybridge','長椅下的雨傘',
    '摺疊傘，傘套上縫著名條，名字的地方被拆線拆掉了，只留下一排針孔。\n\n傘是乾的。天橋是封閉的，這裡淋不到雨。\n\n傘骨裡捲著一張紙：「過橋時不要數窗戶。數到一半你會發現，自己是從另一頭走過來的。」'),
  note_1f_lost:f('note','first_campus_1f','失物招領登記簿',
    '「雨鞋一雙（紅，兒童）——未領」\n「置物櫃鑰匙一把，號碼牌 17——未領」\n「0217 代管袋一只——02:14 領回。領回人：支援」\n\n十七號鑰匙那一行的「未領」後來被劃掉，改成：「領回。簽名處：＿＿＿＿」\n\n簽名處沒有簽。可是鑰匙還躺在盒子裡，號碼牌朝上。'),
  note_s2_vending:f('note','second_campus_2f','販賣機旁的抱怨單',
    '「吃錢不掉飲料！！第三次了！！」\n\n「回覆：本機僅收舊版十元硬幣。——總務」\n\n「回覆的回覆：現在誰身上還有舊版十元？」\n\n「有。一院大廳公用電話的退幣口，永遠卡著一枚。沒有人拿得走。你試試。」'),
  note_3f_go:f('note','first_campus_3f','抽屜裡的棋譜',
    '手抄的圍棋棋譜，只記到第 33 手。\n\n旁邊的眉批用紅筆寫，字很大，筆畫很直，一格裝不下：\n\n「此處白棋應先照定石走。對手不照，是對手的事。」\n\n再往下，同一支紅筆，字卻亂了：「可是那一晚，照程序走的是我，出事的也是我這一邊。」'),
  note_s1_bike:f('note','second_campus_1f','車棚的寄物牌',
    '塑膠寄物牌，綁著一把自行車鎖的鑰匙，還有一張摺得很小的手繪地圖。\n\n地圖畫的是兩個院區之間的路。有人用紅筆標出最短的一條，旁邊寫：「推床走天橋 4 分鐘。救護車繞山路 9 分鐘。病人先處理，資料等等補。」\n\n「等等」兩個字被圈了起來，圈了很多圈。'),
  note_b2_tag:f('note','b2_archive','封存箱的吊牌',
    '牛皮紙吊牌，綁在一只沒有上架的封存箱上。\n\n「內容物：簽名四枚，同一格。」\n「狀態：疊在一起，分不開。」\n\n「經手人」那一欄是今天的日期，筆跡還沒有乾。'),
  note_8f_guest:f('note','first_campus_8f','參觀留言簿',
    '院史展的留言簿，翻到最後有字的那一頁。\n\n「展得很用心。只是合照裡少一個人，說明牌也沒有解釋。」\n\n「回覆：沒有少。請您再數一次。——展務」\n\n「我數了。這一次多一個。」'),
  note_1f_coin:f('note','first_campus_1f','退幣口裡的硬幣',
    '公用電話的退幣口卡著一枚舊版十元。摳了幾下，它掉進手心，是溫的。\n\n硬幣邊緣被人用銼刀磨出一個小缺口，像是記號。\n\n話筒垂在半空，裡面有人在說話，很小聲：「……投了就要講完。上一個人沒有講完。」'),
  note_2f_keys:f('note','first_campus_2f','檢傷櫃台的鑰匙串',
    '抽屜最裡面有一串鑰匙，其中一把繫著綠色的塑膠牌。\n\n「二院 5F 護理站　小抽屜」\n\n同一串上還掛著一張管制卡，每一格都蓋了章：「約束帶鑰匙隨收件聯回原單位保管。」\n\n卡片背面是另一個人的字：「二院來支援的醫師落在這裡，說他等等回來拿。」'),
  note_b1_thermos:f('note','b1_dispatch_hub','司機休息椅上的保溫瓶',
    '保溫瓶底下壓著一張加油站的發票，背面有字。\n\n「跑 094 的規矩：一，出車前數人頭。二，到站後再數一次。三，兩次不一樣的時候，不要回頭看是哪一個多出來。」\n\n「四，如果多出來的是你——把車開回來，換下一個人。」'),
  note_6f_checklist:f('note','phantom_6f','急救演練評分表',
    '「受測者：＿＿＿＿　　評分者：＿＿＿＿」\n\n兩欄都是空的。評語欄卻寫滿了。\n\n「按壓深度足夠。速率正確。唯一的錯誤：受測者始終沒有先確認病人身分。」\n\n「本項不及格者，須於次日重考。」\n\n「次日」兩個字底下，畫了一長排的正字記號。'),

  // ── 旁證：支線謎題的獎勵（內文依本輪身分補上一段） ───────────
  proof_shutdown:f('proof','b1_dispatch_hub','未送出的面板停用通知',
    '鐵盒裡只有一張紙，摺成四摺。\n\n「B 排煙面板即日起停用，四樓病房不得收治新病人，直到修復為止。——工務組」\n\n日期是火災的前一天。右上角的收文章是空的。這張通知寫好了，卻沒有人把它送上樓。\n\n「簽收：夜間值班醫師＿＿＿＿」'),
  proof_habits:f('proof','first_campus_4f','寫給新人的認人筆記',
    '十七號置物櫃裡只掛著一件護士服。口袋裡有一張護貝過的小卡。\n\n「學妹：夜班認醫師，別認臉，認習慣。臉會記錯，習慣不會。」\n\n「總醫師簽字用紅筆，簽完一定看錶。」\n「第一線的只喝黑咖啡，杯子缺了角也不肯換。」\n「第二線的口袋裡有底片盒，開口前會先停一下。」\n「二院來支援的那位，資料夾夾在腋下，邊走邊看。」'),
  proof_frame:f('proof','first_campus_8f','最後一格的印樣',
    '底片櫃裡有一張印樣，三十六格排得整整齊齊。前三十五格是夜班的走廊。\n\n最後一格是一樓的配電盤。蓋板開著，手寫的單子貼在三根拉桿底下。用放大鏡才讀得到第二行：「先開紫色。」\n\n印樣背面有鉛筆字：「給總醫師看。」劃掉了，改成：「湊齊了再給。」'),
  proof_page:f('proof','second_campus_5f','被抽走的那一頁',
    '小抽屜裡是一頁從交班簿上整齊裁下來的紙。\n\n「0217 尋獲。該員自行戴上手圈，自述到了四樓有人認得他。504A 許先生未移動。」\n\n「該員交代：跟二線講，我先過去，不用等我。」\n\n最後面有一個括號，字比較小：「未轉達」。'),
  proof_signin:f('proof','b2_archive','覆寫前的簽到表',
    '保險盒裡是一張複寫紙。上面那張正本不在了，底聯卻把四個簽名都留了下來。\n\n四個名字的筆跡壓得很深，深到可以用指腹讀。讀到其中一個的時候，指尖自己停住了。\n\n表尾有一行小字：「正本可以覆寫。底聯記得的是手。」'),
  proof_can:f('proof','second_campus_2f','罐底的字條',
    '販賣機吞下那枚有缺口的硬幣，沉默了很久，才掉出一罐沒有標籤的飲料。罐子是空的，很輕。\n\n罐底用膠帶黏著一張紙。\n\n「你也拿到那枚硬幣了。那我們走的是同一條路。前面的我都替你試過了：不要數窗戶，不要回敲，先確認名字。——上一個值班的人」')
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

// Six small cross-floor errands. `needs` are finds that carry the clue or the key.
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
    lockedLine:'灰色的小保險盒，四位數轉輪。盒蓋內側透出複寫紙的藍色。',hint:'前兩碼寫在 3F 的簽呈上，後兩碼是六樓假人胸口那個數字。'}),
  vending:Object.freeze({title:'只收舊硬幣的販賣機',lock:'key',lockZone:'second_campus_2f',needs:Object.freeze(['note_1f_coin']),reward:'proof_can',
    lockedLine:'投幣孔上貼著膠帶：「僅收舊版十元」。按了幾個按鈕，機器只是嗡嗡地響。',hint:'一院大廳公用電話的退幣口卡著一枚舊版十元。'})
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
