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
    text:'給接晚班的人\n\n「四樓要是再問起七號，別照著章念。問問她，提把上是不是還纏著白線。」\n\n電話紙疊得極小。最後一句擠在摺縫裡：「她每次回來，都怕認錯別人的瓶子。」',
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
const ending='你想起 316 電話紙上的那個問題。下次電話響，終於有人能回答她：「白線還在。妳媽媽還給妳留了半蓋。」';

export function flaskDocument(id,identity,memory){
  const record=records[id];
  const seen=key=>key===id || memory.data.journalNotes.some(note=>note.id===key);
  const pages=[record.text,record.views[identity]??record.views.ZHANG];
  if(receiptPair.includes(id)&&receiptPair.every(seen))pages.push(receiptReading);
  if(familyPair.includes(id)&&familyPair.every(seen))pages.push(familyReading);
  const complete=Object.keys(records).every(seen);
  if(complete)pages.push(ending);
  return {title:record.title,pages,onComplete(){
    memory.addJournalNote(id,record.note);
    if(complete)memory.addJournalNote('FLASK_RETURN',ending);
  }};
}
