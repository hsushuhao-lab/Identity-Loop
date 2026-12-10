// The carbon slip kept in 302 reads as an ordinary return until the other
// copies turn up. Any discovery order works, including across saved loops.
const records = {
  FLASK_302: {
    title:'302・寄存物領回存根',
    text:'寄存第七號　青色熱水瓶一只。\n瓶口有缺，家屬以白線纏住提把。\n\n「已領回」三個朱字端端正正壓在騎縫上。領取人那一格沒有名字，只黏著半片紅章。下聯送到了四樓護理站。',
    views:{ZHANG:'要是家屬真的來過，總得有人把瓶子交到他手上。這裡只寫了交表的人。',LI:'你把紙轉過來。章蓋在兩張紙的接縫上，單留這半片，不能證明任何人領過。',ZHOU:'斜光一照，簽收欄平得沒有一點筆痕。朱印是桌上唯一凸起的地方。',CHEN:'搬一只瓶子不用出車單。紙邊那個勾，倒像你每次送完公文袋會打的勾。'},
    note:'302 留有第七號寄存物的上聯。「已領回」有章，沒有人簽收。'
  },
  FLASK_316: {
    title:'316・壓在印台下的電話紙',
    text:'給接晚班的人\n\n「她會打回 316 找七號寄物。電話黃燈連亮兩下就是她。別照著章念，先問她提把上纏什麼線。」\n\n最後一句擠在摺縫裡：「她每次回來，都怕認錯別人的瓶子。」',
    views:{ZHANG:'你試著把那句問話小聲念一遍。「是不是還纏著白線？」比念出床號更像在叫一個人。',LI:'那個「別」字穿透了紙。寫這句的人剛按完印台，指尖還是紅的。',ZHOU:'紙疊起來時只有「七號」在外面。攤平，才看得見裡頭那個「她」。',CHEN:'你下意識把紙折回原樣，好讓下一個接電話的人一手就能打開。'},
    note:'316 的接線人留了一個問題。對方若來認領七號，要問瓶把上的白線。'
  },
  FLASK_STATION: {
    title:'四樓護理站・寄物移交下聯',
    text:'七號／送四樓值班室。\n\n「收件人：」後面原先寫了 401，後來劃掉，只留一行鉛筆字：「手不方便，今晚我替她旋開。」\n\n底下半枚紅章的「回」字少了左邊一豎。再往下還有個小小的茶色圓圈。',
    views:{ZHANG:'手沒力氣的人，要一手扶杯，一手端瓶。她當時身旁一定還站著一個人。',LI:'複寫紙上的鉛筆字是後來補的。當時辦理移交的人還在，事情並沒有結束。',ZHOU:'你把燈影讓開。圓圈裡有三道缺口，比印章還像一枚指紋。',CHEN:'你認得這種下聯。送到值班室的是東西，送回三樓的是紙；兩趟不能省成一趟。'},
    note:'第七號下聯記著從護理站移交四樓值班室，原先的收件處是 401。'
  },
  FLASK_401: {
    title:'401・沒有郵票的河岸明信片',
    text:'媽，\n\n牆上那幅山水讓我想到家。妳老說我把橋畫歪了，這次再幫我看看。明早我帶麥茶上來。壺蓋上有三個小凹，是咱們家的。\n\n字寫到這裡便停住。明信片沒有地址，只在畫的右下角留了三個鉛筆圈。',
    views:{ZHANG:'她把河岸畫在卡片下面。人躺著的時候，這樣放在床邊，看過去正好是水面。',LI:'口袋裡的筆差點碰上空白地址。這張卡本來就是要親手交的。',ZHOU:'橋畫在左邊，影子卻落在右邊。畫畫的人把窗戶倒映在河上的樣子也留下來了。',CHEN:'那道河彎你會開。到了橋下要慢一點，瓶蓋才不會在後座響。'},
    note:'401 的家屬畫了河給母親看。三個小凹和白線，是她們認得自家熱水瓶的方式。'
  },
  FLASK_DUTY: {
    title:'四樓值班室・還溫著的瓶蓋',
    text:'舊夜班的合照掛得有點低。坐下來，才能看清楚照片裡每個人的臉。\n\n桌上的青色熱水瓶纏著白線，蓋沿有三個小凹。底下壓著一張方格紙：「她今晚只喝了半蓋，剩下的留著等女兒。」\n\n你攤開手。指腹捏過的金屬還溫著。旁邊那條洗乾淨的毛巾，已經硬得能豎起來。',
    views:{ZHANG:'你用手背試了試瓶蓋。像有人不久前才給它吹過氣。',LI:'你摸到提把上兩種粗細的線。這東西壞過兩次，也有人修過兩次。',ZHOU:'外側蒙了灰，內側卻有個乾淨的半月。你把自己的拇指移開，才發現那個印子比你的手小。',CHEN:'拿起來比預想重。送來的人一路用掌心托著瓶底，連最後半蓋都沒灑。'},
    note:'四樓值班室還留著第七號熱水瓶。裡面的半蓋麥茶是留給女兒的。'
  }
};

const receiptPair=['FLASK_302','FLASK_STATION'];
const familyPair=['FLASK_401','FLASK_DUTY'];
const receiptReading='你把兩聯的缺邊想像著拼在一起。「已領回」蓋在交回三樓的表格上，瓶子卻往四樓值班室去了。';
const familyReading='卡片上的三個圓，正合瓶蓋的三個凹。留在值班室的那半蓋茶，是母親反過來留給女兒的。';
const findings='五件物證都在了。女兒等的是認領消息。回三樓 316 看電話的黃燈，接起七號寄物的回電。';
const teaVisit='你又走到 401 的床頭。明信片翻了面，原先那三個鉛筆圈旁邊，多了一圈將乾的茶漬。背後只有五個字：「媽，茶我喝了。」';
const messageVisit='你又走到 401 的床頭。明信片翻了面，母親的字擠在女兒畫的橋下：「沒畫歪。媽有看到。」墨水已經滲過紙背。';
const has=(memory,id)=>memory.data.journalNotes.some(note=>note.id===id);

function nextEvidence(seen,at){
  if(receiptPair.every(seen)&&!seen('FLASK_PAIR_MATCH'))return '重讀 302 的存根或四樓護理站的下聯，在末頁按「比對兩聯」，看紅章究竟落在哪一欄。';
  if(at==='FLASK_STATION'&&!seen('FLASK_401')&&!seen('FLASK_316'))return '下聯上被劃掉的「401」還看得清楚。查房時可以去那裡看看，床頭有一張河岸明信片。醫師值班室的鑰匙，要到三樓 316 交班時才能領。';
  if(!seen('FLASK_316'))return '三樓 316 的電話旁有一張摺過的接線紙。去看看誰還在等消息。';
  if(!seen('FLASK_STATION'))return '到四樓護理站，查看電腦旁夾著半枚紅章的寄物下聯。';
  if(!seen('FLASK_302'))return '到三樓 302 行政主管辦公室，在桌面找寄物上聯。門旁的黃紙留有電子鎖線索。';
  if(!seen('FLASK_401'))return '到四樓 401，兩張病床中間的床頭櫃上有一張河岸明信片。';
  if(!seen('FLASK_DUTY'))return '到四樓醫師值班室，舊夜班合照下面放著青色熱水瓶。';
  return findings;
}

// Each completed call belongs to its evidence state. Later evidence opens a
// new line without consuming the main story's call or resetting the first one.
export function flaskCall(memory,progress){
  const seen=id=>has(memory,id);
  if(!progress)return null;
  const {ending,stage,pending}=progress;
  if(ending)return {ending,pending:false,hint:seen('FLASK_401_REVISIT')?'聽筒安靜了。那封回信收在值班札記裡。':'她已掛電話。去四樓 401，再翻一次床頭的河岸明信片。'};
  const hint=nextEvidence(seen);
  // A family memory and a matched receipt can be found in either order.
  const recorded='FLASK_CALL_'+stage;
  const words={
    FINAL:['「妳媽媽留了半蓋茶給妳。」','「妳的河岸明信片到了。要留話嗎？」','她吸了吸鼻子。「那我去陪她喝。麻煩您了。」','「那請您幫我問她，那座橋我畫得歪不歪。」你把這句話記在值班札記上。'],
    FAMILY:['告訴她瓶蓋有三個凹、裡面還有茶','先問清楚她在等誰','「三個凹……對，是我家的。可是怎麼會寫已領回？」','「我是她女兒。那張領回單，究竟是誰簽的？」'],
    PAPER:['說明交回三樓的是表格','請她說說怎樣認出那只瓶子','她鬆了一口氣。「那還有人替她收著嗎？我媽的手打不開蓋子。」','「瓶蓋有磕過。我畫在一張卡上，那張卡就在 401。」'],
    CARD:['念出卡片上的三個凹痕','問她為什麼畫這條河','「嗯！那三個小凹，是我念小學時摔的。」電話裡像有金屬蓋輕輕挨了一下。','「躺著看不到窗戶，我答應過，每次都帶一點外面回來。」'],
    BOTTLE:['描述白線與剩下的半蓋茶','問她怎麼認領','「……還溫嗎？我大概知道她替誰留的。」','「我在 401 留過一張卡。上面有我家的瓶蓋。」'],
    WARD:['念出下聯上的值班室','請她描述提把','「就知道不會自己不見。麻煩您，也問問那晚值班的人。」','「白色的棉線。她老說不必換新，修一修就能用。」'],
    STAMP:['告訴她收件人欄仍是空的','照紅章念「已領回」','「那就還沒有人替我簽。四樓應該也留著一份。」','電話那頭靜了很久。「可我連門都沒進去過。」她只留下四樓護理站的分機。'],
    WIRE:['問她提把上纏了什麼','先聽她說完','「白線，是我用舊圍裙拆下來的。請先問四樓護理站。」','「我怕她口渴。她說過麥茶只喝一半，要我陪。」那頭的呼吸停了一拍。']
  }[stage];
  return {stage,pending,hint,answers:words.slice(0,2),answer(side){
    const final=stage==='FINAL';
    const response=words[2+side];
    const note=final?(side===0?'FLASK_CALL_TEA':'FLASK_CALL_MESSAGE'):recorded;
    const destination=final?'到四樓 401 重看河岸明信片。':hint;
    memory.addJournalNote(note,'316 七號回電。'+response+' '+destination);
    return {response,destination};
  }};
}

export function flaskDocument(id,identity,memory,progress){
  const record=records[id];
  const seen=key=>key===id || has(memory,key);
  const pages=[record.text,record.views[identity]??record.views.ZHANG];
  const compare=receiptPair.includes(id)&&receiptPair.every(seen);
  if(compare&&seen('FLASK_PAIR_MATCH'))pages.push(receiptReading);
  if(familyPair.includes(id)&&familyPair.every(seen))pages.push(familyReading);
  const complete=Object.keys(records).every(seen);
  const call=flaskCall(memory,progress);
  const revisit=id==='FLASK_401'&&call?.ending;
  pages.push(revisit?(call.ending==='tea'?teaVisit:messageVisit):call?.ending?call.hint:
    (id==='FLASK_316'?'桌旁的黃燈指向七號寄物回電。\n\n':'')+nextEvidence(seen,id));
  return {title:record.title,pages,stampComparison:compare?{
    confirmed:seen('FLASK_PAIR_MATCH'),onConfirm(){
      memory.addJournalNote('FLASK_PAIR_MATCH',receiptReading);
    }
  }:null,onComplete(){
    memory.addJournalNote(id,record.note);
    if(complete)memory.addJournalNote('FLASK_RETURN',findings);
    if(revisit)memory.addJournalNote('FLASK_401_REVISIT',pages.at(-1));
  }};
}
