const event = (label, lines, review, extra = {}) => ({ label, lines, review, ...extra });

export function getIdentityRouteScene(step, identity, runSeed=null) {
  const reaction = choices => choices[identity];
  const scenes = {
    ZHANG_OPEN_4F: [
      event('提早到四樓護理站', [
        {speaker:'晚班護理師',text:'「值班醫師您好。你今天又提早來了，現在才 16:50 耶。」'},
        {speaker:'值班醫師',text:'「交班還沒開始？」'},
        {speaker:'晚班護理師',text:'「還沒啊。你每次都先跑來病房。」'},
        {speaker:'晚班護理師',text:'「既然來了，先拿 4F 這組備用鑰匙跟臨時感應卡。408C 一直說隔壁有規律敲牆。」'},
        {speaker:'值班醫師',text:'「好，我先去看 408C。」'}
      ], '使用護理站電腦聯絡晚班護理師', { flag:'ZHANG_4F_SPARE_KEY_BORROWED' })
    ],
    ZHOU_OPEN_8F: [
      event('檢視 1998 團隊合照', ['院史長廊最底非常安靜。大型照片裡是 1998 年青嶺醫療中心的核心夜班團隊。攝影者不在畫面中，角落只有相機包的影子。', '我：「光圈開太大了。後排有點糊。」', '往前一步。「拍的人站得太靠牆。」', '再一步。「如果退半步，右邊就不會切到門牌。」', '我停住：「……我為什麼一直在挑照片？」'], '記下構圖與缺席的攝影者', { art: 'photo', photoId: 'history_group_1998' }),
      event('接起緊急電話', ['第二院區護理師：「醫師，504B 突然胸痛。麻煩立刻過來！」', '我：「現在？」', '護理師：「現在。」', '我直接離開八樓。還沒交班。'], '立即前往 504B')
    ],
    CHEN_OPEN_SKYBRIDGE: [
      event('觀察黃昏天橋', ['天橋中央，窗外是黃昏。我停在玻璃前，看向第一院區，再看向第二院區，像是在判斷哪一邊比較近。'], '查看兩院區的方向'),
      event('接起胸痛會診電話', ['第二院區：「醫師！504B 胸痛！」', '我：「我現在過去。」', '我沒有問為什麼找我，也沒有問是不是還沒交班。直接轉身往第二院區。'], '循熟悉的路前往 504B')
    ],
    M1: [
      event('進入 316', [
        {speaker:'內心',text:reaction({
          ZHANG:'我站在門口，耳朵還朝著病房。以前學長總得敲一下桌面，我才肯回頭看值班本。',
          LI:'我拉開椅子，手已經伸向簽名欄。紙上空著一格，我的手也停在那裡。',
          ZHOU:'桌面映著窗框。我挪了一步，避開自己的倒影，才看清紙上的字。',
          CHEN:'我用手肘抵著門，讓身後的人先過。走廊空了好一會兒，我才把門放開。'
        })},
        {speaker:'內心',text:'值班本、系統登入卡、HIS、值班物品櫃都在這裡。順序不用死守，但離開前要把正式交班全部完成。'}
      ], '先查看並簽署值班本'),
      event('簽署值班簿', [
        {speaker:'內心',text:'值班本最後一頁停在今晚。簽名欄仍空著。'}
      ], '打開桌上的值班本並完成簽到'),
      event('取得 HIS 登入卡', [
        {speaker:'內心',text:'值班手冊寫著：系統登入卡收在書桌下方活動櫃。'}
      ], '打開書桌下方活動櫃，取得 HIS 登入卡'),
      event('完成 HIS 電子交班', [
        {speaker:'內心',text:'使用今晚的登入憑證進入 HIS，確認 4F 交班摘要並送出電子交班。'}
      ], '使用 316 HIS 工作站完成電子交班'),
      event('解鎖 316 值班物品櫃', [
        {speaker:'內心',text:'四個數字。值班簿的交班附註裡好像提過這把鎖。'}
      ], '依值班簿的附註解開電子櫃'),
      event('領取正式值班物品', [
        {speaker:'內心',text:'櫃內放著今晚正式的值班室鑰匙與 Staff Access Card。'},
        {speaker:'值班醫師',text:'「這樣才算真正完成交班。」'}
      ], '從電子櫃內拿取正式值班鑰匙與感應卡'),
      ...(identity==='ZHANG' ? [event('316 電話', [
        {speaker:'電話',text:'鈴——鈴——鈴——'},
        {speaker:'內心',text:'「奇怪……大家不是都走了？怎麼這時候還有人打 316？」'},
        {speaker:'第二院區護理站',text:'「值班醫師您好。醫師請你走八樓天橋過來第二院區，門禁已打開。」'},
        {speaker:'值班醫師',text:'「八樓天橋？……好，我現在過去。」'}
      ], '接聽 316 電話，搭電梯前往 8F 天橋')] : []),
      ...(identity==='LI' ? [event('316 電話｜未知來電', [
        {speaker:'電話',text:'鈴——鈴——鈴——'},
        {speaker:'未知聲音',text:'「嘻嘻，你又回來了。」'},
        {speaker:'值班醫師',text:'「……誰？」'},
        {speaker:'電話',text:'喀。'},
        {speaker:'內心',text:'打錯了嗎？「又回來」是什麼意思……先不管，先去四樓。'}
      ], '接聽 316 電話後前往 4F')] : [])
    ],
    ZHANG_OUTBOUND_8F: [
      event('前往八樓', [
        {speaker:'內心',text:'八樓到了。先往天橋，會診還在等我。'}
      ], '搭電梯前往 8F 天橋', { glimpse6f:true }),
      event('八樓天橋門禁', [
        {speaker:'內心',text:'八樓連通道門禁綠燈亮著。剛才電話裡說門禁已經打開。'},
        {speaker:'內心',text:'先穿過天橋到第二院區，再搭電梯到 5F。'}
      ], '由 8F 天橋前往第二院區')
    ],
    M2: [
      ...(identity==='ZHANG' ? [] : [
        event('四樓護理站', reaction({
          LI:[
            {speaker:'晚班護理師',text:'「值班醫師您好。408C 又在說隔壁有人敲牆。」'},
            {speaker:'值班醫師',text:'「我去確認。」'}
          ],
          ZHOU:[
            {speaker:'晚班護理師',text:'「值班醫師……你總算上來了。408C 從傍晚就在按鈴，我們已經打了好幾次電話。」'},
            {speaker:'晚班護理師',text:'「他一直說隔壁有人敲牆，剛才突然敲得更急。」'},
            {speaker:'值班醫師',text:'「先看 408C。」'}
          ],
          CHEN:[
            {speaker:'晚班護理師',text:'「值班醫師您好。408C 又在敲鈴，說隔壁有規律敲牆。」'},
            {speaker:'值班醫師',text:'「我去看。」'},
            {speaker:'內心',text:'504B 那張預先填好目的地的醫囑單還留在腦中。'}
          ]
        }), '使用護理站電腦聯絡晚班護理師，確認 408C 狀況')
      ]),
      event('408C 確認', [
        ...(identity==='ZHOU' ? [
          {speaker:'408C 老先生',text:'「醫師……你怎麼現在才來？」'},
          {speaker:'408C 老先生',text:'「他一直敲、一直敲……剛剛突然停了，我還以為裡面的人出事了。」'}
        ] : [
          {speaker:'408C 老先生',text:'「醫師，又來了。」'},
          {speaker:'值班醫師',text:'「哪裡？」'}
        ]),
        ...(identity==='LI' ? [
          {speaker:'408C 老先生',text:'「隔壁……剛才突然捶起來，像有人在砸牆！」'},
          {speaker:'聲音',text:'砰！砰砰——咚、砰！牆面猛地一震，接著又是一陣急促的亂響。'},
          {speaker:'值班醫師',text:'「先待在床邊。我去 409 門外看看。」'}
        ] : [
          {speaker:'408C 老先生',text:'「隔壁。四下，停一下，再九下。」'},
          {speaker:'聲音',text:'咚。咚。咚。咚。'},
          {speaker:'聲音',text:'……'},
          {speaker:'聲音',text:'咚。咚。咚。咚。咚。咚。咚。咚。咚。'},
          {speaker:'值班醫師',text:'「是 409 那個方向。」'}
        ])
      ], identity==='LI'?'查看 408C，確認隔壁突發的敲響':'到 408C 確認 4—停—9 的敲牆聲', { furiousKnock:identity==='LI' }),
      ...(identity==='LI' ? [
        event('409 封閉房', [
          {speaker:'內心',text:'408C 的評估結束後，隔壁的聲音仍沒有停。409 明明封閉，門後卻傳來更急的亂敲。'}
        ], '408C 結束後，前往 409 確認聲音來源', { knock409:true }),
        event('回護理站核對醫囑單', [
          {speaker:'晚班護理師',text:'「409 不能收治，先把這張醫囑單的來源核對清楚。」'},
          {speaker:'內心',text:'目的地被先寫好了。欄位排得整齊，卻沒有任何一次評估能替它背書。'}
        ], '回護理站核對醫囑單')
      ] : [
        event('409 封閉房', [
          {speaker:'內心',text:'409 仍是封閉房。敲擊卻清楚地從門後傳出來。'},
          {speaker:'內心',text:reaction({
            ZHANG:'沒有確認裡面是誰以前，不能把這種聲音當成不存在。',
            ZHOU:'我見過有人站在這個角度記錄這扇門。',
            CHEN:'這個位置和第二院區那張醫囑單對上了。'
          })}
        ], '確認 409 封閉房與敲擊來源', { knock409:true }),
      event('核對臨時床位單', [
          {speaker:'晚班護理師',text:'「值班醫師您好。剛才系統又印出一張臨時床位單，麻煩你確認一下。」'},
          {speaker:'內心',text:'單張寫著「Bed 33／既定病區」，但 409 明明仍封閉整修。'},
          {speaker:'內心',text:'如果直接覆核，等於把一間不存在的病房重新寫回正式流程。'},
          ...(identity==='CHEN'?[{speaker:'內心',text:'把 504B 醫囑影本和這張床位單帶到一樓警衛台，先確認今晚有沒有真正的跨院交接。'}]:[]),
          ...(identity==='ZHOU'?[{speaker:'內心',text:'便條上那句「那張醫囑單先不要——」還沒寫完。先把眼前的查房工作做完，再到一樓透口氣。'}]:[])
        ], '回護理站確認醫囑單')
      ])
    ],
    LI_DUTY_CALL_2000: [
      event('回到四樓值班室', [
        {speaker:'內心',text:'408C 的敲擊先記下來。今晚才剛開始，先坐一下，把值班紀錄整理好。'}
      ], '回值班室休息片刻', { restDelayMs:3600 }),
      event('值班室電話', [
        {speaker:'電話',text:'鈴——鈴——鈴——'},
        {speaker:'急診護理師',text:'「值班醫師您好，二樓急診有一位新病人，需要您協助評估。」'},
        {speaker:'值班醫師',text:'「好，我現在下去。」'}
      ], '接聽值班室電話')
    ],
    LI_ER_2005: [
      event('20:05 評估新病人', [
        {speaker:'急診護理師',text:'「就是這位。HIS 還沒有今晚完整的就診資料。」'},
        {speaker:'劉志遠',text:'「02:17……不要拉三個……紫色……警衛台……」'},
        {speaker:'值班醫師',text:'「先核對吊牌、今晚工單和現場身分。我先看人，不急著建資料。」'},
        {speaker:'內心',text:'吊牌與眼前的人對得上。下一步是到醫師電腦把評估紀錄寫完整。'}
      ], '到急診留觀區 01 床評估新病人'),
      event('急診醫師電腦｜書寫紀錄', [
        {speaker:'內心',text:'評估已完成。醫師電腦跳出一個熟悉的行政問題：要不要直接建立新的病歷？'},
        {speaker:'內心',text:'系統空白不代表病人不存在；剛才核對過的吊牌與既有工務資料應該先被沿用。'}
      ], '到急診電腦書寫紀錄', { erRegistrationChoice:true })
    ],
    LI_RETURN_DUTY_2117: [
      event('回到四樓值班室', [
        {speaker:'內心',text:'把今晚的時間與異常先寫在同一頁：17:00、突然爆發的敲響、20:05。紀錄還沒有答案，但能提醒我哪些事尚未核實。'}
      ], '回值班室整理今晚的異常'),
      event('21:15 值班電話', [
        {speaker:'電話',text:'鈴——鈴——鈴——'},
        {speaker:'院內警衛',text:'「值班醫師，三樓 21:17 的夜間查哨欄位有異常，麻煩你上來確認一下。」'},
        {speaker:'值班醫師',text:'「我現在去。」'}
      ], '接聽值班室電話，前往 3F 查哨')
    ],
    LI_2117_PATROL: [
      event('21:17 三樓查哨', [
        {speaker:'內心',text:'三樓查哨板的 21:17 欄位像是早一步被寫好。'},
        {speaker:'內心',text:'左手拇指不自覺把白袍袖口壓平，又碰了一下腕錶錶殼。秒針走得很準，只有這張表格的時間不對。'},
        {speaker:'值班醫師',text:'「先核對現場，不把已填好的欄位當成事實。」'},
        {speaker:'內心',text:'確認完畢。回四樓值班室。'}
      ], '查看 21:17 查哨板後回值班室')
    ],
    LI_RETURN_DUTY_0033: [
      event('再次回到值班室', [
        {speaker:'內心',text:'21:17、沒有來源的預設模板。今晚反覆出現的不是同一個名字，而是「先填完再說」的程序。'}
      ], '回到四樓值班室'),
      event('00:30 急診來電', [
        {speaker:'電話',text:'鈴——鈴——鈴——'},
        {speaker:'急診護理師',text:'「值班醫師，00:33 系統自己出現一筆 1998-ER-0217。掛號紀錄完整，可是檢傷區、候診區、留觀床都沒有人。」'},
        {speaker:'值班醫師',text:'「不要再動那筆資料。我下去看。」'}
      ], '接聽電話，前往 2F 急診查看有紀錄但沒有人的掛號')
    ],
    LI_ER_0033: [
      event('00:33 有紀錄、沒有人', [
        {speaker:'急診護理師',text:'「1998-ER-0217 還在。現場仍然沒有任何病人。」'},
        {speaker:'內心',text:'這次連「身分待確認的人」都不存在。唯一存在的是一筆完整得過頭的紀錄。'},
        {speaker:'值班醫師',text:'「如果再建一筆無名病歷，就等於讓紀錄自己製造出一個病人。」'},
        {speaker:'內心',text:'先把這筆紀錄帶回 316 處理。那裡的舊終端也許能查到來源。'}
      ], '決定只查既有紀錄，或建立新的無名病歷', { ghostRegistrationChoice:true })
    ],
    LI_316_ARCHIVE: [
      event('316 舊終端查詢', [
        {speaker:'316 舊資料終端',text:'「ARCHIVE CLIENT READY｜1998-ER-0217」'},
        {speaker:'內心',text:'把 00:33 的掛號聯帶回 316。一般 HIS 沒有答案，只能查封存索引。'}
      ], '在 316 舊終端查 1998-ER-0217'),
      event('316 電話｜第二院區', [
        {speaker:'電話',text:'鈴——鈴——鈴——'},
        {speaker:'第二院區護理站',text:'「值班醫師您好。5F 504B 有胸痛會診，請走 8F 天橋過來。」'},
        {speaker:'值班醫師',text:'「收到，我現在過去。」'}
      ], '接聽 316 電話，搭電梯前往 8F 天橋')
    ],
    LI_OUTBOUND_8F: [
      event('六樓開門後', [
        {speaker:'內心',text:'剛才電梯真的在 6F 開過門。褪色的臨床技能中心、CPR 人偶和那個沒有名牌的白袍輪廓都不是樓層顯示錯誤能解釋的。'},
        {speaker:'內心',text:'門已經關上。八樓到了，電話裡的會診還在等我。'}
      ], '八樓到了，前往天橋'),
      event('八樓天橋門禁', [
        {speaker:'內心',text:'門禁已開。先穿過天橋到第二院區，再去 5F。'}
      ], '由 8F 天橋前往第二院區')
    ],
    LI_3F_EVIDENCE: [
      event('三樓交叉核對', [
        {speaker:'內心',text:'B2 只證明四種職務都和事故有關，沒有替我決定我是誰。'},
        {speaker:'內心',text:'回到三樓。行政辦公室與文史室各還留著一個來源，兩個房間都要確認。'},
        {speaker:'內心',text:'兩個房間都確認過，就回 316。'}
      ], '打開行政辦公室與文史室後回 316', { evidenceSweep:true })
    ],
    M3: [
      event('急診無名掛號', [
        {speaker:'急診護理師',text:'「值班醫師您好。這個人沒有可用的掛號資料，先看一下。」'},
        {speaker:'劉志遠',text:'「02:17……不要拉三個……紫色……警衛台……」'},
        {speaker:'值班醫師',text:reaction({
          ZHANG:'「先不要建立無名病歷。先確認他是誰。」',
          LI:'「先把他的吊牌、今晚工單和掛號時間對起來。」',
          ZHOU:'「你說的 B-Panel……是不是一樓警衛台附近那一套設備？」',
          CHEN:'「這個流水號我在另一個院區看過。先不要再開第二筆。」'
        })},
        {speaker:'內心',text:reaction({
          ZHANG:'流水號不能代替眼前這個人。',
          LI:'哪一個步驟先錯了，後面的資料才會全部跟著錯。',
          ZHOU:'剛才照片裡的設備背景，和他說的位置接起來了。',
          CHEN:'同一個人被兩個院區的流程反覆建立，才會變成幽靈紀錄。'
        })},
        ...(identity==='CHEN' ? [
          {speaker:'傳真機',text:'喀噠、喀噠……【醫囑單：無名男性留觀個案 → 既定病區】'},
          {speaker:'急診護理師',text:'「對面連交接單據都開過來了。急診今晚很塞，要不要直接照單把他送進既定病區？手續剛好對平。」'}
        ] : [])
      ], '前往急診留觀區 01 床，核對病人與吊牌', { erRegistrationChoice: identity==='ZHANG', chenTransportChoice: identity==='CHEN' }),
      event(['ZHANG','ZHOU'].includes(identity)?'接過急診舊掛號聯':'00:33 時間異常', [
        {speaker:'急診護理師',text:'「00:33 這筆掛號有編號，可是檢傷區、候診區、留觀床都找不到對應的人。」'},
        {speaker:'值班醫師',text:'「先不要再建新病歷。把 1998-ER-0217 這張掛號聯印給我。」'},
        {speaker:'急診護理師',text:'「系統註記寫著：ARCHIVE LOOKUP／316 LEGACY CLIENT。」'},
        identity==='ZHANG'
          ? {speaker:'內心',text:'「那我帶回 316辦公室用終端機查查看吧。」'}
          : identity==='ZHOU'
            ? {speaker:'內心',text:'「照片裡的設備和他說的位置對上了。我把這張 1998-ER-0217 掛號聯帶回 316，用綠字終端查查看。」'}
            : {speaker:'值班醫師',text:'「316 有舊資料終端。我把這張帶回三樓查。」'}
      ], ['ZHANG','ZHOU'].includes(identity)?'接過護理師列印的 1998-ER-0217 掛號聯':'帶著 1998-ER-0217 掛號聯回 316', { flag:'ER0033_SLIP_COLLECTED' }),
      event('316 舊紀錄索引', [
        {speaker:'316 舊資料終端',text:'「ARCHIVE CLIENT READY｜1998-ER-0217」'},
        {speaker:'內心',text:'急診留下的掛號聯和舊終端終於對上。這不是要我來三樓查一般 HIS，而是查封存索引。'},
        ...(identity==='ZHANG'?[{speaker:'內心',text:'索引不能取代現場。把影本帶回二樓，先核對我見過的病人與 00:33 那張找不到人的掛號聯。'}]:[])
      ], ['ZHANG','ZHOU'].includes(identity)?'回 316 辦公室，用綠字螢幕的舊資料終端查詢 1998-ER-0217':'回 316，用舊終端查 1998-ER-0217')
    ],
    M4: [
      event('第二院區 5F 護理站報到', reaction({
        ZHANG:[
          {speaker:'第二院區護理師',text:'「值班醫師您好。504B 胸悶、心悸，剛才呼吸很快。」'},
          {speaker:'值班醫師',text:'「我有正式值班鑰匙，先進去看病人。」'}
        ],
        LI:[
          {speaker:'第二院區護理師',text:'「值班醫師您好。504B 胸痛會診。」'},
          {speaker:'值班醫師',text:'「我有值班鑰匙。生命徵象、心電圖、目前用藥先給我。」'},
          {speaker:'第二院區護理師',text:'「都在床邊。」'}
        ],
        ZHOU:[
          {speaker:'第二院區護理師',text:'「值班醫師您好。等等，你是不是還沒正式交班？」'},
          {speaker:'值班醫師',text:'「病人先處理。」'},
          {speaker:'第二院區護理師',text:'「你身上沒有正式值班鑰匙吧？先拿這串會診備用鑰匙，只開 504。看完病人記得還我。」'},
          {speaker:'值班醫師',text:'「好。」'}
        ],
        CHEN:[
          {speaker:'第二院區護理師',text:'「值班醫師您好。504B 又喘起來了。你還沒正式交班，先拿護理站這串會診備用鑰匙。」'},
          {speaker:'值班醫師',text:'「504？」'},
          {speaker:'第二院區護理師',text:'「對，只開 504。處理完就還回來。」'},
          {speaker:'內心',text:'她說得像這不是第一次借給我。'}
        ]
      }), (identity==='ZHOU'||identity==='CHEN')?'向 5F 護理站借會診備用鑰匙':'完成 5F 護理站報到', {
        flag:(identity==='ZHOU'||identity==='CHEN')?'SECOND_5F_CONSULT_KEY_BORROWED':null
      }),
      event('504B 胸痛評估', reaction({
        ZHANG:[
          {speaker:'504B 病人',text:'「醫師，我是不是心臟有問題？」'},
          {speaker:'值班醫師',text:'「先慢慢呼吸，我們先把危險原因排除。」'}
        ],
        LI:[
          {speaker:'值班醫師',text:'「先量生命徵象，心電圖我看一下。」'},
          {speaker:'504B 病人',text:'「我胸口一直悶。」'}
        ],
        ZHOU:[
          {speaker:'504B 病人',text:'「醫師，我是不是很嚴重？」'},
          {speaker:'值班醫師',text:'「我先確認你的狀況。其他事情等一下再說。」'}
        ],
        CHEN:[
          {speaker:'第二院區護理師',text:'「床邊資料都在原位。」'},
          {speaker:'值班醫師',text:'「好，我先看她。」'},
          {speaker:'內心',text:'房間配置、床位、器材位置熟得不合理。'}
        ]
      }), '完成 504B 床邊評估'),
      event('核對醫囑單', [
        {speaker:'第二院區護理師',text:'「病人穩定一些了。這張醫囑單已經先印出來。」'},
        {speaker:'內心',text:'病人尚未完成身分核對，醫囑單卻已先填好目的地。目的地早於評估出現。'},
        ...(identity==='LI'?[{speaker:'內心',text:'手指先把醫囑單邊緣和桌面對齊，又把翹起的頁角壓平。未結案的文件讓人煩躁；也正因如此，更不能為了讓它看起來完整就簽下去。'}]:[]),
        {speaker:'值班醫師',text:reaction({
          ZHANG:'「先確認病人身分與目的地。這張如果簽下去，就會真的把人送進預填的病區。」',
          LI:'「表格完整不代表流程正確。這份先暫停。」',
          ZHOU:'「這張單的時間，我要和剛才看到的影像對一下。」',
          CHEN:'「……這個目的地為什麼這麼熟？」'
        })}
      ], '決定是否簽署醫囑單', { transferSignChoice:true }),
      event('回 5F 護理站交代', reaction({
        ZHANG:[
          {speaker:'值班醫師',text:'「504B 已評估，醫囑單先不要執行。」'},
          {speaker:'第二院區護理師',text:'「收到。」'}
        ],
        LI:[
          {speaker:'值班醫師',text:'「病人先留觀，醫囑單暫停。」'},
          {speaker:'第二院區護理師',text:'「好。」'}
        ],
        ZHOU:[
          {speaker:'第二院區護理師',text:'「備用鑰匙先還我。」'},
          {speaker:'值班醫師',text:'「504B 已評估，那張醫囑單先不要送。」'},
          {speaker:'第二院區護理師',text:'「好。你還是先回去把正式交班補完吧。」'}
        ],
        CHEN:[
          {speaker:'第二院區護理師',text:'「會診鑰匙。」'},
          {speaker:'值班醫師',text:'「給妳。504B 先留在這裡，不照那張醫囑單送出。」'},
          {speaker:'第二院區護理師',text:'「知道了。」'},
          {speaker:'內心',text:'把鑰匙交回去時，手竟然知道它平常放在護理站哪一格。'}
        ]
      }), (identity==='ZHOU'||identity==='CHEN')?'歸還 5F 會診備用鑰匙':'向護理站交代 504B 處置', {
        clearFlag:(identity==='ZHOU'||identity==='CHEN')?'SECOND_5F_CONSULT_KEY_BORROWED':null
      }),
      ...(identity==='ZHOU' ? [
        event('黃色便條紙', [
          {speaker:'內心',text:'護理站桌角壓著一本黃色便條紙。右手食指與拇指先於思考抽出了一張。'},
          {speaker:'筆尖',text:'「等一下。」'},
          {speaker:'筆尖',text:'「那張醫囑單先不要——」'},
          {speaker:'內心',text:'筆尖停住。「……我要叫誰等一下？」'},
          {speaker:'內心',text:'我把沒有寫完的便條對折，塞進白袍口袋。'},
          {speaker:'系統',text:'取得：未送達便條碎片'}
        ], '把未寫完的便條折起來收進白袍口袋', { flag:'UNDELIVERED_MEMO_FRAGMENT' })
      ] : []),
      ...(identity==='CHEN' ? [
        event('5F 值班室私人金屬保險箱', [
          {speaker:'內心',text:'值班室桌下有一個灰綠色手提保險箱。這不是護理站公物。'},
          {speaker:'內心',text:'「四位數密碼……腦袋一片空白，手指卻像已經知道要撥 5－0－4－2。」'}
        ], '在 5F 值班室親手輸入 5042', { chenLockbox:true }),
        event('灰滾邊跨院支援識別證', [
          {speaker:'內心',text:'箱裡只有一張厚灰色防撞滾邊的識別證。姓名與照片被救護出入戳印蓋掉，只剩 MED-89•••• 與「跨院支援住院醫師」。'},
          {speaker:'內心',text:'背面貼著手寫標籤：第二院區急診室 專用通行憑證。'}
        ], '旋轉檢查保險箱內的灰滾邊識別證', { chenBadgeInspect:true }),
        event('5F 值班室電話', [
          {speaker:'電話',text:'鈴——鈴——鈴——'},
          {speaker:'警衛',text:'「醫師？你不是剛推著輪椅走上天橋嗎？我看監視器你人明明在天橋中央，怎麼二院區 5F 的分機顯示通話中？！」'},
          {speaker:'值班醫師',text:'「……我現在就在 5F。」'},
          {speaker:'警衛',text:'「那監視器裡推輪椅的到底是誰？」'}
        ], '接聽 5F 值班室電話，確認監控裡的另一個人'),
        event('走廊裡的舊輪椅', [
          {speaker:'內心',text:'值班室外的通道正中央停著一輛老舊金屬輪椅，擋住往電梯的路。'},
          {speaker:'內心',text:'「左前輪的偏軸阻力……我推過這種輪椅很多次。握把高度甚至剛好卡在髖骨。」'},
          {speaker:'內心',text:'輪子壓過地面接縫時，固定發出三聲：喀啦、喀啦、喀啦。'}
        ], '親手把輪椅往前推開兩公尺', { chenWheelchairPush:true })
      ] : []),
      event(identity==='ZHANG'?'離開 5F 護理站':identity==='ZHOU'?'想再看一眼照片':'監視器室的閃爍', reaction({
        ZHANG:[
          {speaker:'內心',text:'走出 504B，太陽穴忽然一陣一陣抽痛，視野邊緣微微發黑。'},
          {speaker:'內心',text:'「胃裡空得發慌，掌心也有點涼……我需要黑咖啡。濃到發苦的那種。」'},
          {speaker:'內心',text:'「奇怪，我怎麼會記得二院區一樓警衛台永遠有一壺煮過頭的咖啡？」'},
          {speaker:'內心',text:'先下去找警衛。'}
        ],
        LI:[
          {speaker:'內心',text:'離開護理站前，走廊燈忽然連閃兩下，又恢復正常。'},
          {speaker:'內心',text:'「是不是壞掉了？先去二樓警衛休息室找有空的警衛來處理好了。」'}
        ],
        ZHOU:[
          {speaker:'內心',text:'會診已交代完，口袋裡的便條卻還沒寫完。八樓那張合照的構圖又浮上來。'},
          {speaker:'內心',text:'「第二院區二樓警衛休息室也有舊照片……我想再看一下。看完就回 316 補交班。」'}
        ],
        CHEN:[
          {speaker:'內心',text:'剛才電話說監視器拍到另一個「我」正在天橋上推輪椅。'},
          {speaker:'內心',text:'「先去二樓監控室把那段畫面看清楚。」'}
        ]
      }), identity==='ZHANG'
        ? '前往第二院區 1F 警衛台找咖啡'
        : identity==='LI'
          ? '前往第二院區 2F 警衛休息室找警衛'
          : identity==='ZHOU'?'前往第二院區 2F 警衛休息室看照片':'前往第二院區 2F 監視器室查看異常', { lightFlicker: identity==='LI' })
    ],
    ZHANG_SECOND_CAMPUS_SECURITY: [
      event('警衛台舊相簿', [
        {speaker:'內心',text:'警衛桌角壓著一本舊相簿。裡面都是值夜班時隨手留下的院區照片。'},
        {speaker:'內心',text:'其中幾張反覆出現一個捲袖白袍、拿黑咖啡的人，但臉總被反光或裁切遮掉。'}
      ], '翻閱第二院區警衛台舊相簿'),
      event('警衛台的黑咖啡', [
        {speaker:'值班醫師',text:'「警衛大哥，還有咖啡嗎？」'},
        {speaker:'警衛',text:'「有啊。你們值班醫師都一樣，晚上都來找這壺。」'},
        {speaker:'值班醫師',text:'「我怎麼會記得你這裡一直都有……」'},
        {speaker:'警衛',text:'「對了，剛才監視器有點怪。」'},
        {speaker:'值班醫師',text:'「怎麼怪？」'},
        {speaker:'警衛',text:'「畫面裡好像多了一個人。不是病人，也不像我們的人。我重播幾次都還在。」'},
        {speaker:'值班醫師',text:'「我也去看看。」'}
      ], '喝完咖啡後，前往第二院區 2F CCTV 監控室', { art:'coffee', flag:'ZHANG_CCTV_HINT_RECEIVED' })
    ],
    M5: [
      ...(identity==='ZHOU' ? [event('警衛休息室的值勤照片', [
        {speaker:'內心',text:'警衛休息室牆上留著幾張舊照片。我先看構圖，再找玻璃反射裡沒有拍清楚的角落。'},
        {speaker:'內心',text:'「再看清楚一點就好……」'}
      ], '到第二院區 2F 警衛休息室翻看值勤照片', {photoAlbum:'M5_GUARD_REST_LOG',flag:'ZHOU_GUARD_REST_PHOTOS_REVIEWED'})] : []),
      ...(identity==='LI' ? [event('警衛休息室的錄影帶', [
        {speaker:'內心',text:'警衛不在。桌上只留著一卷舊監視錄影帶。'},
        {speaker:'錄影帶標籤',text:'「走廊燈閃／CAM 02／天橋；異常時到隔壁 202 回放。」'},
        {speaker:'內心',text:'所以不是只有我看到燈閃。隔壁就是監控室，先去把這卷紀錄對起來。'}
      ], '到警衛休息室查看桌上的監視錄影帶', { flag:'LI_GUARD_LOUNGE_CCTV_CLUE_FOUND' })] : []),
      event('監視器室回放', [
        {speaker:'內心',text:'第二院區 2F 監控畫面一格一格閃爍。'},
        {speaker:'內心',text:reaction({
          ZHANG:'畫面裡確實有另一個白袍身影，而且有幾格像是同時拍到兩個值班醫師。',
          LI:'錄影帶標籤寫的 CAM 02 就是這段。同一段天橋路線，在兩段回放裡需要的時間完全不同。',
          ZHOU:'畫面總在關鍵一格跳掉。手指竟然下意識想按快門。',
          CHEN:'同一條跨院路線，畫面裡的方向和我記得的走法對不上。'
        })}
      ], identity==='ZHOU'?'到隔壁監控室查看即時回放':'到隔壁監控室查看錄影帶與即時回放', { cctvCg: identity==='ZHANG', chenCctvCg: identity==='CHEN' }),
      ...(identity==='ZHANG' ? [event('監控室電話', [
        {speaker:'電話',text:'鈴——鈴——鈴——'},
        {speaker:'內心',text:'「監控室的電話？誰會知道我在這裡？」'},
        {speaker:'第一院區急診護理師',text:'「值班醫師您好。第一院區 2F 急診有一名身分待確認的男性，需要精神科評估。」'},
        {speaker:'值班醫師',text:'「我現在回去。」'},
        {speaker:'內心',text:'從這裡回第一院區，得先走過天橋。'}
      ], '接聽監控室電話，經天橋返回第一院區 2F 急診')] : []),
      event('天橋上的白袍人影', [
        {speaker:'內心',text:'玻璃裡的腳步比我慢了半拍。那道白袍輪廓，剛才並不在那裡。'},
        {speaker:'內心',text:'白袍人影突然從後方跑進倒影裡。'},
        {speaker:'內心',text:'「不能回頭……可是我真的很想確認後面是不是有人。」'}
      ], '沿天橋返回第一院區', { bridgeChoice:true, forcedBridgeReveal:true })
    ],
    ZHANG_6F_FORESHADOW: [event('電梯樓層顯示器', ['5 → 6 → 5 → 4。', '我：「……六？」', '電梯沒有開門。這一次只有樓層顯示異常。'], '等候急診來電')],
    ZHOU_1F_PHOTO: [
      event('找警衛聊聊', [
        {speaker:'值班醫師',text:'「病房剛忙完。警衛大哥，我來坐一下，跟你聊聊。」'},
        {speaker:'警衛',text:'「好啊。你剛才一直看著牆，是在找什麼？」'},
        {speaker:'值班醫師',text:'「在八樓和另一棟看了幾張舊照片，有些地方很眼熟。」'},
        {speaker:'警衛',text:'「那你看後面牆上這張。以前有個年輕醫師很愛拍，連設備壞了、門被封了都拍。」'},
        {speaker:'內心',text:'他抬手指向警衛台旁的照片。先看他說的是哪一張。'}
      ], '到第一院區一樓找警衛聊天'),
      event('警衛指的玻璃反射照', [
        {speaker:'內心',text:'警衛指的是這張。B-Panel、工程人員、警衛都在畫面裡。'},
        {speaker:'內心',text:'玻璃反射裡有相機、Casio，還有拍攝者的手。看不到臉。'},
        {speaker:'值班醫師',text:'「拍照的人沒有站進照片裡……」'}
      ], '查看警衛指的牆面舊照片', {art:'photo',photoId:'guard_reflection_1998',inspectPhoto:'reflection'})
    ],
    ZHOU_SECURITY_TALK: [
      event('照片前的電話鈴聲', [
        {speaker:'內心',text:'我還在看玻璃裡的相機，警衛桌上的電話突然響了。'},
        {speaker:'警衛',text:'「醫師，急診找你。電話在這裡。」'}
      ], '回警衛桌接聽急診來電'),
      event('接聽警衛台電話', [
        {speaker:'電話',text:'鈴——鈴——鈴——'},
        {speaker:'急診護理師',text:'「值班醫師？2F 急診有一名身分待確認的男性，身上有燒焦和煙灰，麻煩現在下來評估。」'},
        {speaker:'值班醫師',text:'「好，我現在過去。」'}
      ], '接完電話後，前往第一院區 2F 急診')
    ],
    ZHOU_1F_WARNING_CALL: [
      event('把折起的便條攤開', [
        {speaker:'內心',text:'我回到一樓，把第二院區帶回的便條攤在警衛桌上。「等一下。」「那張醫囑單先不要——」句子還停在半途。'},
        {speaker:'警衛',text:'「照片我看到了。可是，你到底要我提醒誰、提醒什麼？」'},
        {speaker:'內心',text:'我的手又抬到胸前，想記錄紙上的折痕。我把手放下：現在缺的不是另一張更清楚的照片。'}
      ], '在一樓警衛台整理要送出的警告'),
      event('主動撥出警衛台電話', [
        {speaker:'現場',text:'我拿起警衛台電話，撥到二樓急診。這次不是等鈴聲找上我。'},
        {speaker:'急診護理師',text:'「急診護理站。請說。」'},
        {speaker:'內心',text:'409 仍封閉，系統卻列出 409-A。門後是誰尚未確認，但這項矛盾現在就能提醒對方。'}
      ], '用警衛台電話把警告送到二樓急診', { outgoingWarningCall:true, zhouWarningReview:{
        title:'送出警告｜不等下一張照片',
        body:'已知：409 仍封閉，預填資料卻列出 409-A。\n未確認：門後的人與異常的原因。\n對方已接起電話。\n\n現在應怎麼說？',
        primary:'先說明封閉與待核事項，請勿只憑預填床位處理',secondary:'先掛電話，等拍清楚門後的人再通報',
        retry:'缺少一張照片，不妨礙先說明已知的矛盾。不能把推測說成事實，也不能用「還沒拍清楚」讓提醒繼續留在自己手上。',
        note:'急診已接到口頭提醒，請我帶便條到二樓確認內容。我說完了，不代表對方已經聽懂；先去護理站請他回讀。'
      }, flag:'ZHOU_WARNING_SENT' })
    ],
    ZHOU_2F_WARNING_READBACK: [
      event('請接收者回讀警告', [
        {speaker:'急診護理師',text:'「我回讀一次：409 仍封閉，409-A 的預填資料不能單獨當成可使用的依據；現場與後續處理仍待核實。對嗎？」'},
        {speaker:'值班醫師',text:'「對。我沒有確認門後是誰，也沒有說危險已經解除。請把這兩點也留下。」'},
        {speaker:'內心',text:'這次我等的不是快門，而是另一個人把話說完。便條上的句子，終於不只存在我手裡。'}
      ], '在二樓護理站電腦旁，核對對方回讀的內容'),
      event('留下回讀而不假裝事情已結束', [
        {speaker:'內心',text:'醫師電腦的通報欄還空著。我可以寫下剛才真正完成的事，也可以用一個「已處理」把未完成的部分蓋掉。'},
        {speaker:'急診護理師',text:'「三樓查哨板的時間也有異常。帶著這份回讀紀錄去核對，別替前面空著的時間補簽。」'}
      ], '到急診醫師電腦記下回讀內容，再回三樓查哨', { zhouWarningReview:{
        title:'回讀紀錄｜有人收到，不等於風險解除',
        body:'接收者已回讀：409 封閉、預填資料不足以證明可用。\n仍待核實：現場狀態與後續處理。\n\n這份紀錄應如何收尾？',
        primary:'記錄已通報且已回讀，保留待核事項',secondary:'勾選已處理，視為異常已解除',
        retry:'回讀只證明對方聽懂了提醒，不會讓封閉的門打開，也不會讓異常自行消失。不要用一個完成欄，替尚未發生的處置作證。',
        note:'已留下接收單位與回讀內容，未確認的部分仍待處理。我把便條收好，回三樓核對查哨欄，而不是再找一張照片。'
      }, flag:'ZHOU_WARNING_READBACK_CONFIRMED' })
    ],
    ZHOU_2117_RETURN: [event('21:17 三樓查哨', ['我回到三樓核對查哨通知。紙上寫著完成，不代表這一夜已經安全。', '21:17。巡查欄位像被提前寫好。我一直以為再確認一個證據就會回去，真正的值班卻一路遲到。', '完成查哨後，我搭電梯準備回病房。'], '核對巡查欄後搭電梯')],
    M6: identity==='ZHANG' ? [
      event('電梯劫持到六樓', [
        {speaker:'內心',text:'我離開 316，原本只是想回四樓值班室。'},
        {speaker:'內心',text:'電梯卻越過 4F、5F，再一次停在 6。這次門真的打開了。'}
      ], '觀看六樓事故與片段記憶回放', { accidentCg:true }),
      event('離開六樓', [
        {speaker:'內心',text:'畫面結束後，技能中心只剩焦黑器材與訓練人偶。'},
        {speaker:'內心',text:'先離開。去一樓警衛台查當年的門禁與 B-Panel。'}
      ], '回到電梯前，離開 6F 前往第一院區 1F 警衛台')
    ] : [
      event('錯停六樓', ['電梯原本要回病房。3 → 4 → 5 → 6。門開了。', '這次真的抵達六樓。天橋上被強制扯回視線、卻始終看不清的白袍輪廓，現在站在臨床技能訓練人偶旁。', '沒有名牌，臉仍然看不清。它退進技能中心深處，只留下訓練人偶面向我。'], '確認六樓再次出現的匿名白袍輪廓'),
      event('記憶錨點', [reaction({ ZHANG: '黑咖啡、藍印泥、門另一側的病人。我記得自己拒絕的是未核實的身分，不是眼前的人。', LI: '程序順序自動浮現，手比思考更快。相信程序的身體，也可能記住錯誤的程序。', ZHOU: '相機、Casio、快門。合照沒有攝影者，警告也像一直沒能送出。', CHEN: '灰滾邊證件和我剛從 5042 保險箱拿出的那張一樣；地上的金屬輪椅左前輪也發出同樣的三聲喀啦。這不是第一次看見它們——身體已經在今晚親手驗證過。' }), '人偶没有回答。這些是身體記憶，仍不能代替身分核對。'], '核對記憶後離開六樓', { chenM6Cg: identity==='CHEN', identityM6Cg: identity==='LI'||identity==='ZHOU' })
    ],
    M7: identity==='ZHANG' ? [
      event('警衛台後方照片', [
        {speaker:'內心',text:'警衛台後方牆上那張舊照片現在看得特別清楚。'},
        {speaker:'內心',text:'照片裡的設備、門禁與今晚看到的 409、6F 線索彼此對得上。'}
      ], '查看警衛台後方牆上的舊照片'),
      event('02:17 警衛鑰匙', [
        {speaker:'內心',text:'警衛設備櫃裡還留著 B-Panel 十字鑰匙。'}
      ], '檢查警衛台並取得 B-Panel 十字鑰匙', { flag:'B_PANEL_KEY' }),
      event('閱讀 B-Panel 工務紀錄', [
        {speaker:'內心',text:'舊手冊要求依序拉下 1 → 3 → 4，但監控紀錄顯示這會鎖死防火門並停止備援排煙。'},
        {speaker:'內心',text:'旁邊的紫色備援旋鈕需要十字鑰匙。'}
      ], '對照手冊與監控後操作 B-Panel'),
      event('操作 B-Panel', [
        {speaker:'內心',text:'02:17。不能再重演 1 → 3 → 4。'}
      ], '插入十字鑰匙，啟動紫色備援排煙', {
        puzzle:'b-panel',
        wrong:'依舊手冊拉下 1 → 3 → 4',
        wrongLines:['防火門鎖死，排煙停止。你重演了 1998 年的錯誤程序。','走廊警鈴瞬間失真，視野開始下墜。'],
        flag:'M7_B2_OPEN'
      })
    ] : [
      event('02:17 警衛鑰匙', ['警衛設備櫃留著 B-Panel 十字鑰匙。它屬於門禁設備，不能用一張表格代替。'], '拿取十字鑰匙', { flag: 'B_PANEL_KEY' }),
      event('閱讀 B-Panel 工務紀錄', ['舊工務手冊要求依序拉下 1 → 3 → 4。監控卻顯示這個動作讓防火門鎖死、備援排煙停止。', '旁邊是必須插入十字鑰匙才能轉動的紫色備援排煙旋鈕。', ...(identity==='LI'?[{speaker:'內心',text:'右手已經先移向標著 1 的開關，像是做過上百次。手比判斷快了一步。我把手收回來。'}]:[]), reaction({ ZHANG: '這段記憶來自門的另一側。門關上後，裡面仍有人。', LI: '我的身體記住的正是 1 → 3 → 4。最熟悉的程序，竟是當年的錯誤。', ZHOU: '照片裡的設備終於在眼前。右手下意識抬起，像要去找不存在的快門。我把手放下。以前，我只留下證據；這一次不能再等下一張照片。', CHEN: '不能再只因為知道下一步去哪裡，就把人推向同一個目的地。' })], '對照手冊與監控後操作面板', { cameraMemoryCue: identity==='ZHOU' }),
      event('操作 B-Panel', ['02:17。選擇實際操作；錯誤程序不能打開服務門。'], '插入十字鑰匙，啟動紫色備援排煙', { puzzle: 'b-panel', wrong: '依舊手冊拉下 1 → 3 → 4', wrongLines: ['防火門鎖死，排煙停止。你重演了 1998 年的錯誤程序。', '走廊警鈴瞬間失真，視野開始下墜。'], flag: 'M7_B2_OPEN' })
    ],
    B2: [
      event('單向封存檔案', ['服務門在身後關閉。這是一次性的封存檔案接觸，不能回到面板重選。', 'CURRENT SELF = CORRUPTED。四名候選職務：第一線住院醫師、夜間總醫師、第二線住院醫師、第二院區支援醫師。', '客觀檔案已恢復，當前身分仍未判定。沒有姓名可以替你直接作答。'], '閱讀四名匿名候選職務'),
      event('1998 火災回放', [
        '工程人員提出 B-Panel 危險警告。警衛鑰匙與醫囑單流程交錯。',
        '煙升起。防火門關閉。錯誤程序讓備援排煙失常，紀錄隨後遭到覆寫。',
        ...(identity==='ZHOU' ? ['封存影像裡，一張被鞋印踩過的便條翻到正面。第一行終於能看清：「守恆，等一下。」起筆和今晚我自己寫下的那張一模一樣。'] : []),
        identity==='ZHANG'
          ? '終端最後指向 3F 文史館：先核對院史影像與 1998 人員檔案，再回 316。'
          : identity==='LI'
            ? 'B2 只證明四種職務都和事故有關，沒有替我決定我是誰。回三樓確認行政辦公室與文史室，再回 316。'
            : identity==='CHEN'
              ? 'B2 位置圖只留下：MED-89••••／第二院區支援醫師／最後位置：空中天橋。常規逃生門封死，地下後勤線仍有一條路通往 B1 救護調度室。'
              : 'OVERWRITE IN PROGRESS。CURRENT SHIFT NEXT。STOP THE OVERWRITE。RETURN TO 316。'
      ], identity==='ZHANG'?'離開 B2，前往 3F 文史館':identity==='LI'?'離開 B2，回 3F 打開行政辦公室與文史室':identity==='CHEN'?'離開 B2，進入 B1 地下救護調度室':'讀完回放，帶著證據返回 316')
    ],
    ZHANG_2F_PRESENCE_CHECK: [
      event('回急診核對兩次現場', [
        {speaker:'內心',text:'316 找到的是舊索引，並不是眼前的人。我把影本帶回急診，請護理師把先前評估與 00:33 的現場分開說清楚。'},
        {speaker:'急診護理師',text:'「你先前確實在床邊看過一名男性。但 00:33 系統自動出現那筆紀錄時，我們找遍留觀區，沒有找到對應的人。」'},
        {speaker:'值班醫師',text:'「現在找不到，不等於先前沒見過；也不能把先前那個人直接填進後來的空床。」'}
      ], '到二樓護理站電腦，核對先前評估與 00:33 查床紀錄'),
      event('保留床邊觀察而不補造身分', [
        {speaker:'內心',text:'醫師電腦同時列出床邊評估與空白的現場對應欄。我想先抓住的不是漂亮的編號，而是哪些事真的發生過。'}
      ], '到急診醫師電腦，分別註記兩次現場', { zhangCareReview:{
        title:'現場複核｜兩次觀察不能互相取代',
        body:'先前：曾在床邊評估一名男性。\n00:33：沒有找到該筆自動掛號對應的人。\n舊索引：有相同流水號，尚未證明是同一個現場。\n\n如何保留這兩次觀察？',
        primary:'分列兩次現場，保留身分待核',secondary:'以相同流水號認定兩次都是同一個人',
        retry:'同一個編號不能替兩次現場作證。先前看過的人與後來查不到人的紀錄，都要保留，不能把其中一筆蓋到另一筆上。',
        note:'急診已分列先前床邊評估與 00:33 無對應病人的現場；身分關聯待核。先回四樓，聽 408C 把他親歷的部分說完。'
      }, flag:'ZHANG_ER_OBSERVATIONS_SEPARATED' })
    ],
    ZHANG_4F_WITNESS_RETURN: [
      event('回到 408C 聽完證詞', [
        {speaker:'408C 老先生',text:'「你又回來了。我怕你也把這件事當成沒有。」'},
        {speaker:'值班醫師',text:'「我會把你說的留下。你聽到的是聲音，還是親眼看到隔壁的人？」'},
        {speaker:'408C 老先生',text:'「我只聽到敲牆，四下，停一下，再九下。門後是誰，我沒看到。」'},
        {speaker:'內心',text:'我先蹲到他的視線高度，再把紀錄翻回空白處。願意再聽一次，不代表要替他把沒看見的部分說成事實。'}
      ], '回到 408C 床邊，區分親耳聽見與未曾看見'),
      event('護理站保留未確認的聲音', [
        {speaker:'晚班護理師',text:'「409 仍封閉；408C 的陳述我們有留下，但目前不能確認門後有人，更不能確認是誰。」'},
        {speaker:'值班醫師',text:'「先保留原話與查核狀態。不要把未知寫成沒事，也別把猜測寫成名字。」'}
      ], '回護理站電腦，留下證詞與現場查核的區別', { zhangCareReview:{
        title:'床邊證詞｜被聽見，不等於已被辨認',
        body:'408C：聽到規律敲擊，未看見門後的人。\n現場：409 仍封閉。\n護理站：聲音來源與身分尚未確認。\n\n交班應留下哪一種描述？',
        primary:'保留原話，註明聲源與身分待核',secondary:'把敲擊直接記成門後病人的求救',
        retry:'他沒有看見門後的人。直接替聲音安上病人身分，會讓我的推測蓋過他的原話；把未知留著，才還有核對的可能。',
        note:'408C 的原話與封閉 409 的現場分列保存，聲源及身分仍待核；回三樓把這些未確認事項正式交班。'
      }, flag:'ZHANG_WITNESS_ACCOUNT_PRESERVED' })
    ],
    ZHANG_3F_OBSERVATION_RECORD: [
      event('316 值班簿的空白欄', [
        {speaker:'內心',text:'值班簿攤回今晚那頁。我把急診的兩次現場、408C 的原話與護理站查核排開，不把它們硬湊成同一個人。'},
        {speaker:'內心',text:'拇指擦過紙邊，留下淡淡的藍色印泥。手習慣替每一件事留一個可以回來核對的位置，而不是替每一格補上答案。'},
        {speaker:'值班醫師',text:'「身分沒確認，不代表可以忽略已經看到的人；也不能為了填名字，替空房寫出一個人。」'}
      ], '打開 316 值班簿，整理床邊原話與現場紀錄'),
      event('舊終端旁的未確認事項交班', [
        {speaker:'內心',text:'舊索引只是一項來源。名字、床位、聲音與現場必須逐一對上，不能因為我急著找人，就把矛盾擦掉。'}
      ], '在 316 舊終端旁完成未確認事項交班', { zhangCareReview:{
        title:'最後一份床邊紀錄｜先照顧，不冒認',
        body:'急診先前的病人：確曾評估，身分關聯待核。\n00:33 自動掛號：現場無對應人。\n408C 證詞：敲擊來源未明。\n409 現場：仍封閉。\n\n交班要如何保留這些差異？',
        primary:'分列已見、轉述與待核，不用名字補空白',secondary:'將未確認項目改成無異常，先把交班結清',
        retry:'「待核」不是「無異常」。結清表格會讓下一個人看不到今晚真正留下的問題；這份交班必須保留差異。',
        note:'316 已分列親見、轉述與待核，不以空白姓名否定床邊觀察，也不替空房補造身分。先回四樓值班室休息。'
      }, flag:'ZHANG_OBSERVATION_HANDOFF_SAVED' })
    ],
    CHEN_1F_TRANSIT_LOG: [
      event('警衛台的跨院出入簿', [
        {speaker:'內心',text:'我把 504B 的醫囑影本與剛才四樓的床位單並排放在警衛台。兩張都已填好目的地，卻都沒有現場收件紀錄。'},
        {speaker:'警衛',text:'「出入簿只記推車通過，床號是後來補的。通過這裡，不代表病房真的收到了人。」'},
        {speaker:'內心',text:'拇指自然壓住複寫紙的下聯，先找交接欄，而不是姓名欄。這個動作太熟了。'}
      ], '到一樓警衛台，比對出入簿與醫囑單', { chenCrosscheck:{
        title:'跨院出入簿｜通過不等於收件',
        body:'出入簿：推車通過。\n醫囑單：目的地已預填。\n現場收件欄：空白。\n\n哪一項能從現有資料確認？',
        primary:'只能確認通過，收件仍待核實',secondary:'目的地已填好，可以視為收件完成',
        retry:'推車通過的時間不是病房簽收。把兩者當成同一件事，就會替空白的交接補出一個人。',
        note:'一樓出入簿只證明推車通過；409-A 收件欄仍空白，不能推定已完成病人交接。'
      }, flag:'CHEN_TRANSIT_LOG_REVIEWED' }),
      event('警衛台轉來的急診電話', [
        {speaker:'電話',text:'鈴——鈴——鈴——'},
        {speaker:'急診護理師',text:'「值班醫師，二樓有位身分待確認的男性。系統把他的流水號標成跨院轉送，可是我們沒有收到完整交接。」'},
        {speaker:'值班醫師',text:'「先別照目的地推走。我帶著出入簿影本上去，把人和紀錄分開核對。」'}
      ], '接聽警衛台電話，前往二樓急診')
    ],
    CHEN_2F_HANDOFF_RECEIPT: [
      event('回急診核對原始存根', [
        {speaker:'內心',text:'316 舊索引證明 1998-ER-0217 曾經存在，並沒有證明今晚真的完成交接。我得把查到的結果帶回急診。'},
        {speaker:'急診護理師',text:'「我們保留了原始存根。這裡顯示待交接，另一張預填的醫囑單卻已經寫成完成。」'},
        {speaker:'內心',text:'手指先摸到存根邊緣的撕口，再把兩張紙轉成相同方向。比對紙張的動作，比回憶它的來處容易。'}
      ], '到二樓急診檢傷櫃台，比對原始存根與交接狀態'),
      event('急診電腦補寫交接狀態', [
        {speaker:'內心',text:'醫師電腦保留著原始流水號。現在需要寫清楚的是哪一段尚未發生，而不是讓資料看起來已經對平。'}
      ], '到急診醫師電腦補寫回執', { chenCrosscheck:{
        title:'急診回執｜保留尚未發生的空白',
        body:'原始存根：1998-ER-0217／待交接。\n外來醫囑單：目的地已預填／已完成。\n現場：沒有病房接收人的確認。\n\n這份回執應如何記錄？',
        primary:'沿用原始流水號，註明收件待核',secondary:'另建新流水號，讓兩張單各自結案',
        retry:'再建一筆只會把同一件未確認的轉送拆成兩份完整紀錄。先保留原始來源，不能用新編號消除矛盾。',
        note:'急診回執沿用 1998-ER-0217，標示收件待核；下一步到四樓核實目的地是否存在。'
      }, flag:'CHEN_RECEIPT_PENDING_RECORDED' })
    ],
    CHEN_4F_DESTINATION_CHECK: [
      event('409 門外的目的地複核', [
        {speaker:'內心',text:'回執說去 409-A，走廊卻只通向封閉整修的 409。我這次不是來追聲音，而是來確認轉送到底能不能抵達。'},
        {speaker:'內心',text:'我先看門檻與通道寬度，身體已經在估算輪椅轉彎的角度。但門封著，知道怎麼推也沒有用。'},
        {speaker:'值班醫師',text:'「不能把一條走得熟的路，當成一個存在的床位。」'}
      ], '到四樓 409 門外，實際確認目的地'),
      event('向護理站確認尚未接收', [
        {speaker:'晚班護理師',text:'「409 仍封閉，今晚也沒有人簽收 409-A。不要把系統列出的床位當成我們已經收到病人。」'}
      ], '回護理站電腦確認接收狀態', { chenCrosscheck:{
        title:'病房複核｜目的地與現場',
        body:'現場：409 封閉。\n護理站：沒有接收紀錄。\n醫囑單：目的地已預填。\n\n應帶回三樓歸檔的是哪個結論？',
        primary:'目的地未成立，保留暫停轉送',secondary:'先換一張床位單，再照原路送達',
        retry:'換紙沒有打開封閉的門，也沒有產生接收人。必須把現場的矛盾留下，而不是替流程找另一張表格。',
        note:'四樓現場與護理站共同確認：409 仍封閉，沒有 409-A 接收紀錄；轉送繼續暫停。'
      }, flag:'CHEN_DESTINATION_HELD' })
    ],
    CHEN_3F_ROUTE_RECONCILE: [
      event('三樓查哨板的預填收件時間', [
        {speaker:'內心',text:'三樓查哨板旁夾著一張轉送收件聯。簽收欄已蓋章，時間卻比送出欄早。'},
        {speaker:'內心',text:'一樓只記通過；二樓還在等待交接；四樓沒有目的地。這張提前完成的收件聯，是第四個不相符的來源。'},
        {speaker:'值班醫師',text:'「不能為了把路徑接起來，就替缺少的那一段補上時間。」'}
      ], '到三樓查哨板，核對收件與送出時間'),
      event('316 封存索引的轉送鏈對照', [
        {speaker:'內心',text:'把四份來源放回 316 舊終端旁。手習慣先把目的地往下傳，這一次我把它停在空白的接收欄前。'}
      ], '在 316 舊終端留下轉送鏈對照', { chenCrosscheck:{
        title:'轉送鏈對照｜不替空白補造事實',
        body:'一樓：通過，未證明收件。\n二樓：原始回執待核。\n四樓：409 封閉、無接收人。\n三樓：簽收早於送出。\n\n如何保留這組矛盾？',
        primary:'保留四份原始紀錄，標記轉送鏈不成立',secondary:'把時間改成先送後收，再完成歸檔',
        retry:'改寫時間會讓紀錄看起來合理，卻抹掉今晚唯一能追查的矛盾。先留住來源，不替它寫出結論。',
        note:'316 已保留跨樓層四份來源，轉送鏈暫不成立；先回四樓值班室，不能直接放行 409-A。'
      }, flag:'CHEN_ROUTE_RECONCILED' })
    ],
    CHEN_M8_DISPATCH: [
      event('救護調度白板', [
        {speaker:'內心',text:'B1 調度室的白板還停在 1998。最後一趟跨院車次沒有完整姓名。'},
        {speaker:'內心',text:'「車次 094｜23:40 第二院區 → 第一院區｜隨車支援醫師：[姓名欄磨損]｜MED-89••••。」'},
        {speaker:'內心',text:'白板還留著車次和職務。用車次 094 去找司機的交接簽名。'}
      ], '核對 1998 跨院救護調度白板'),
      event('灰滾邊證件刷卡', [
        {speaker:'內心',text:'調度鎖櫃的讀卡器仍有電。手上的灰滾邊證件磁條正好能刷。'}
      ], '用灰滾邊跨院支援證件刷開調度鎖櫃', { chenDispatchBadgeSwipe:true }),
      event('救護車司機交接簽名冊', [
        {speaker:'內心',text:'櫃內的司機交接簽名冊記著車次 094。隨車醫師簽名的收筆，和 M4 那張醫囑單上的筆跡完全一致。'},
        {speaker:'內心',text:'「天橋、5042、灰滾邊證件、輪椅偏軸、跨院車次……全院只有一名 MED-89•••• 支援醫師一直在兩棟樓之間奔跑。」'},
        {speaker:'內心',text:'「記住跨院調度和灰滾邊證件。回 316，用這兩個線索選出自己的姓名。」'}
      ], '翻閱車次 094 救護車司機交接簽名冊', { flag:'CHEN_DISPATCH_LOG_VERIFIED' }),
      event('後勤工務電梯', [
        {speaker:'現場',text:'調度室後方的工務電梯綠燈亮起：3F／316 ACCESS。'},
        {speaker:'內心',text:'「最後交班在 316。」'}
      ], '搭乘後勤工務電梯返回 3F 316', { chenDispatchServiceLift:true })
    ],
    ZHANG_3F_ARCHIVE: [
      event('文史館院史影像牆', [
        {speaker:'院內廣播',text:'「04:09 系統資料總核銷即將封存。」'},
        {speaker:'現場',text:'整層照明轉成暗紅色。玻璃窗與門框細微震動，走廊深處傳來推車輪和沉重皮鞋聲。'},
        {speaker:'內心',text:'「不是來逛展覽的。系統正在把東西刪掉，我得在它封存前把最後的歷史拼起來。」'},
        {speaker:'內心',text:'B2 終端指向這裡。照片牆把 1998 的院區、人員與事故前配置重新放回同一個時間線。'}
      ], '在系統核銷前查看 3F 文史館院史影像牆'),
      event('1998 夜班核心人員名錄', [
        {speaker:'現場',text:'遠處又傳來一次金屬推車碰撞聲。倒數仍在繼續。'},
        {speaker:'內心',text:'四名醫師的職務、物件與今晚的自傳體記憶終於能互相比對。'},
        {speaker:'內心',text:'回 316 選出自己的姓名。還記得自己為什麼提早去了四樓嗎？'}
      ], '翻閱 1998 夜班核心人員名錄後立刻返回 316')
    ],
    M8: [
      event('拒絕被指派的病人身分', ['IDENTITY REJECTION。系統試圖把值班醫師寫成 409 的病人。', '我握著自己的夜班記憶。床號、表格與流程都不能代替我是誰。'], '拒絕覆寫，保留已核對的證據', { flag: 'M8_IDENTITY_REJECTED' }),
      event('覆核這一夜的路徑', [reaction({ ZHANG: '先查病人，再接班；拒絕預填目的地；在意姓名；知道警衛咖啡；黑咖啡與藍印泥；門另一側的記憶。', LI: '交班、查房、急診、會診，全依順序。最大的矛盾是身體記住了錯誤的 1 → 3 → 4。', ZHOU: '八樓構圖、一樓反射、警衛口中的攝影習慣、相機與 Casio。我一直不在自己拍的照片裡，也一直太晚回到工作。', CHEN: '天橋開場、5042、灰滾邊證件、醫囑單、輪椅偏軸與跨院車次。我總知道目的地，卻沒有先確認方向。' })], '帶著路徑證據進入最後交班')
    ],
    M9: [event('316 最後身分核對', ['回想今晚最先抵達的地方，以及你反覆遇到的物件。', '終端可翻閱四人的夜班記憶。選出這一輪的姓名，正式提交只有一次。'], '在 316 最後交班終端選擇姓名')]
  };
  if (!scenes[step]) throw new Error(`Unknown route scene: ${step}`);
  if(step==='M2'){
    const cartLines={
      ZHANG:[{speaker:'晚班護理師',text:'「床位單先留著。離開前，幫我確認工作車上的藥品與器材。」'}, {speaker:'內心',text:'先查看藥盒標籤與包裝，再逐項看過托盤、血壓計及血氧機。只記下眼前確實核對的部分。'}],
      LI:[{speaker:'晚班護理師',text:'「醫囑單的處理已記下。再協助確認工作車上的藥品與器材。」'}, {speaker:'內心',text:'我按項目核對藥盒與器材，但不替看不清的標示勾選完成。完成核對後，才能回值班室。'}],
      ZHOU:[{speaker:'晚班護理師',text:'「先別忙著找下一份紀錄，幫我看看工作車上的藥品與器材。」'}, {speaker:'內心',text:'這次不需要照片。我走到車旁，把能看清的標示、包裝與器材逐項告訴護理師。'}, {speaker:'內心',text:'「這邊先交代好了。我去找警衛聊天好了。」'}],
      CHEN:[{speaker:'晚班護理師',text:'「離開前，幫忙確認工作車上的藥品與器材。」'}, {speaker:'內心',text:'手已經知道托盤放在哪裡。我仍停下來，核對眼前的藥盒和器材，不只憑熟悉的排列。'}]
    };
    scenes[step].push(event('工作車核對',cartLines[identity],'協助確認工作車上的藥品與器材',{
      cartCheck:true,flag:'M2_CART_CHECKED'
    }));
  }
  // A seeded glimpse is an observation within the existing interaction, not a
  // new mandatory task at the chapter's fallback spawn. Keep its original flag.
  if(shouldShowAnnie(identity,step,runSeed)){
    const beat=scenes[step].at(-1),cameo=annieEvent(identity);
    beat.lines.splice(1,0,...cameo.lines);
    beat.annieFlag=cameo.flag;
  }
  const locations = {
    ZHANG_OUTBOUND_8F: [
      { zoneId:'first_campus_8f', spawn:'first_8f_lift' },
      { zoneId:'skybridge', spawn:'bridge_from_first' }
    ],
    M2: identity==='ZHANG'
      ? [
          { room:'408', bed:'408C' },
          { zoneId:'first_campus_4f', spawn:'m2_4f_409' },
          { zoneId:'first_campus_4f', spawn:'m3_4f_nursing_station' }
        ]
      : [
          { zoneId:'first_campus_4f', spawn:'m3_4f_nursing_station' },
          { room:'408', bed:'408C' },
          { zoneId:'first_campus_4f', spawn:'m2_4f_409' },
          { zoneId:'first_campus_4f', spawn:'m3_4f_nursing_station' }
        ],
    ZHANG_3F_ARCHIVE: [
      { zoneId:'first_campus_3f', spawn:'m0_3f_corridor' },
      { zoneId:'first_campus_3f', spawn:'m0_3f_corridor' }
    ],
    M3: [{ spawn: 'm4_2f_er_triage' }, { spawn: 'm4_2f_er_bays' }, { zoneId: 'first_campus_3f', spawn: 'm0_316_office' }],
    M4: [
      { zoneId:'second_campus_5f', spawn:'second_5f_lift' },
      { room:'504', bed:'504B' },
      { zoneId:'second_campus_5f', spawn:'second_5f_lift' },
      { zoneId:'second_campus_5f', spawn:'second_5f_lift' },
      { zoneId:'second_campus_5f', spawn:'second_5f_lift' }
    ],
    M5: identity==='ZHANG'
      ? [
          { zoneId:'second_campus_2f', spawn:'m9_second_campus_2f', room:'202', yaw:0 },
          { zoneId:'second_campus_2f', spawn:'m9_second_campus_2f', room:'202', yaw:0 },
          { zoneId:'skybridge', spawn:'bridge_from_second' }
        ]
      : identity==='LI'||identity==='ZHOU'
        ? [
            { zoneId:'second_campus_2f', spawn:'m9_second_campus_2f', room:'201', yaw:0 },
            { zoneId:'second_campus_2f', spawn:'m9_second_campus_2f', room:'202', yaw:0 },
            { zoneId:'skybridge', spawn:'bridge_from_second' }
          ]
      : [
          { zoneId:'second_campus_2f', spawn:'m9_second_campus_2f', room:'202', yaw:0 },
          { zoneId:'skybridge', spawn:'bridge_from_second' }
        ]
  };
  scenes[step].forEach((beat, index) => Object.assign(beat, locations[step]?.[index]));
  return scenes[step];
}

const ANNIE_WINDOWS=Object.freeze({
  ZHANG:new Set(['M2','M5','M7']),
  LI:new Set(['LI_2117_PATROL','LI_ER_0033','M7']),
  ZHOU:new Set(['ZHOU_OPEN_8F','ZHOU_2117_RETURN','M5']),
  CHEN:new Set(['CHEN_OPEN_SKYBRIDGE','CHEN_M8_DISPATCH','M5'])
});

export function shouldShowAnnie(identity,step,runSeed=null){
  if(runSeed==null||!ANNIE_WINDOWS[identity]?.has(step))return false;
  let hash=(2166136261^(Number(runSeed)>>>0))>>>0;
  for(const char of `${identity}:${step}`)hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;
  return hash%3===0;
}

function annieEvent(identity){
  const lines={
    ZHANG:['技能人偶安靜地坐在走廊末端，袖口沾著藍色印泥。','我沒有靠近，只把注意力放回眼前尚未做完的事。'],
    LI:['視線邊緣多了一具訓練人偶，姿勢僵硬，沒有呼吸起伏。','我停了一秒，再看回眼前的紀錄。它沒有給出任何答案。'],
    ZHOU:['玻璃反射裡多出一具坐著的訓練人偶，沒有相機快門聲。','我記下位置，不再為了得到照片而延誤值班。'],
    CHEN:['天橋輪聲停止後，訓練人偶坐在通道轉角，前方沒有輪椅。','我停住腳步。熟悉的方向沒有變，轉角卻顯得陌生。']
  };
  return {lines:lines[identity],flag:`ANNIE_ROUTE_EVENT_${identity}`};
}
