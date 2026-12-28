// The people of the open observation ward who say something when spoken to. One short exchange
// each, never in two parts: whoever is asked again says the same. What they saw belongs to the
// night of 0217, and nobody in here knows a name for the man in the white coat and the mask.
import {standing} from './BedOrders.js';
import {CREW_VOICES} from './CrewVoices.js';
import {awakeTalk,keepAwake,meet} from './AwakeHouse.js';
export const WARD_VOICES=Object.freeze({
  bed02:{speaker:'留觀 02 床',label:'問 02 床的病人',lines:[
    '「隔壁 01 床那個做工務的，手一直比：一，跟七。」',
    '「護理師問他叫什麼，他有講。電腦說查無此人，她就打了『不詳男』。」']},
  bed05:{speaker:'留觀 05 床',label:'和 05 床的老太太說話',lines:[
    '「他們先給我套手圈，才問我叫什麼。寫錯了，我不敢拔。」',
    '「盒子裡有一條寫好的，沒有人戴。0217。我睡一下起來，它換了位置。」']},
  bed08:{speaker:'留觀 08 床',label:'問 08 床為什麼不睡',lines:[
    '「有人一床一床掀簾子。白袍，戴口罩，手上拿一支長柄的東西。」',
    '「他不看臉，只看名牌。沒有名字的那張空床，他站最久。」']},
  bed10:{speaker:'留觀 10 床',label:'和 10 床的學生說話',lines:[
    '「那張空床的呼叫燈一直亮。護理師來關了三次。」',
    '「她說姓名那一欄是空的，機器不讓她關。」']},
  bed17:{speaker:'留觀 17 床',label:'問走廊上的 17 床在等什麼',lines:[
    '「我排第十七。說有床就推我進去。」',
    '「剛才明明空一張。電腦說有人，編號 0217。我看床上，沒有人。」']},
  bed22:{speaker:'重症 22 床',label:'聽 22 床的病人說話',lines:[
    '（聲音悶在氧氣罩裡）「21 床沒有人。他們每個鐘頭都來量一次血壓，照樣寫上去。」',
    '「我看過那塊板子。0217。名字那一格，從昨天空到現在。」']},
  mate:{speaker:'工務・阿坤',label:'和包著手的工務說話',lines:[
    '「志遠那張單報了四次。每一次都蓋『已閱』，沒有人上去看。」',
    '「他說 409 後面那條排煙道，風門關著，風還在走。」']},
  porter:{speaker:'推床員・老蔡',label:'問推床員要送去哪裡',lines:[
    '「單子叫我送一張空床上四樓，第三十三床。四樓只有三十二床。」',
    '「我推到 409 門口，敲了門。裡面敲回來：四下，停，九下。」',
    '「我把床留在那裡，自己下來了。」']}
});
/** 寶珠姨 of the 理髮部 on the ground floor of the second campus. */
export const SALON_VOICES=Object.freeze({
  salon:{speaker:'美髮師・寶珠姨',label:'和理髮部的寶珠姨說話',lines:[
    '「坐啦，醫師。那天下午也有一個來剪，說晚上要值班，評鑑的會來拍照。」',
    '「我問他簿子要寫誰。他笑笑，說寫『醫師』就好，大家都這樣叫。」',
    '「晚上我上二樓收毛巾，一台輪椅要過天橋。坐的那個，後腦勺是我剪的。」',
    '「手圈寫不詳男。我說我認得。推的人說：阿姨，頭髮不算證件。」']}
});
/** Whoever is up on the other floors (art/NightFolk.js). Each knows one thing of that night from where he sits, and where on
    his floor it can be seen. later: what the first one says once the hospital has begun to call the player something else
    (BedOrders.js standing). Nothing here is needed to hand over. */
export const FOLK_VOICES=Object.freeze({
  cook:{speaker:'中央廚房・阿鳳姨',label:'和廚房的阿鳳姨說話',lines:[
    '「四樓三十二床，餐單叫我做三十三份。我打上去問，他們說照做。」',
    '「第三十三份每天原封不動回來。今天這一份，蓋子打開過。」',
    '「少了一雙筷子。我沒有跟別人講。」'],
    later:'「餐單又加了一份，三十四。我問送到哪一床，他們叫我問你。」'},
  library:{speaker:'圖書館・駱先生',label:'和圖書館的駱先生說話',lines:[
    '「桌上那本手冊不要收。有人借去改過，改的那幾頁是手寫的。」',
    '「照規定，手寫的不能收。我就讓它攤在那裡。攤著，不算收。」',
    '「他說印的那本少了一步。少了哪一步，你自己翻。」'],
    later:'「借書證給我看一下。……姓名是空的。那不能借，只能坐在這裡看。」'},
  student:{speaker:'醫學生・宋以晴',label:'和讀書的醫學生說話',lines:[
    '「明天晨會輪到我報告。題目是 408C，他說牆裡有人在敲。」',
    '「學長叫我寫『幻聽』。可是我也聽見了。那要寫在哪一欄？」',
    '「黑板上有人問：誰問過本人。我問過。他反問我，隔壁那位吃飽了沒有。」'],
    later:'「請問你是幾床？……對不起，老師說問診以前，要先看手圈。」'},
  dialysis:{speaker:'洗腎室・鄭秋霞',label:'和洗腎室的護理師說話',lines:[
    '「今晚七台都在跑，只有第五床是空的。陪同那一欄，還是沒有人來簽。」',
    '「她爸爸說燈修好就上來。八點下機，她自己揹著書包，下樓去等。」',
    '「你要是進去，看一下紫色插座的吊牌。他報修四次，就為了那一路電。」'],
    later:'「量體重請站上來。你的床號呢？單子上怎麼寫，我就怎麼叫。」'},
  theatre:{speaker:'手術室・邱建成',label:'問手術室的護理師等誰',lines:[
    '「第一手術室八點半就準備好了。燈開著，器械點過，沒有人推上來。」',
    '「同意書的姓名是空的，麻醉不敢接。病人就在二樓，我打了三次電話。」',
    '「他們說要查。查到刀取消了，也沒有人走下去問他一聲。」'],
    later:'「要進去，先說自己的姓名。……說不出來，這道門我不能開。」'},
  waiting:{speaker:'家屬・曾先生',label:'和打瞌睡的家屬說話',lines:[
    '「我太太進去三個鐘頭了。他們說是小手術，叫我在這裡坐。」',
    '「八點多有一張床推到門口，又推回去。說沒有名字，不能進。」',
    '「我剛剛又去問。他們說，今天晚上沒有開刀。那我太太在哪裡？」'],
    later:'「你也在等人嗎？……你手上有手圈。那是誰在等你？」'},
  carer:{speaker:'照服員・秀蓉',label:'和值夜的照服員說話',lines:[
    '「明天評鑑，上面叫我把 701、704 的名牌先收起來。說那四位沒有立案。」',
    '「我收在走廊底的鐵盒。晚上要掛回去，可是我一個人走不開。」',
    '「哪張床是誰的，牆上那張提醒單都寫了。你幫我放回去，好不好？」'],
    later:'「怎麼自己走出來了？……啊，對不起。你穿這樣，我以為你住這裡。」'},
  grandpa:{speaker:'住民・余爺爺',label:'和睡不著的爺爺說話',lines:[
    '「白板上寫我『已睡』。寫了就算睡了，這裡都是這樣的。」',
    '「老簡說，水管裡有人在打電報。四下，停一下，又九下。我也聽見了。」',
    '「他們記的是『躁動』。你去翻翻那本紀錄，看有沒有人改過來。」'],
    later:'「新來的？大圓桌還有一張椅子。名字想不起來不要緊，先坐。」'},
  grandma:{speaker:'住民・江奶奶',label:'和佛堂裡的奶奶說話',lines:[
    '「我在念名字。一個人念一遍，才不會走錯路。」',
    '「七個都有。第八個，他們說沒有。沒有人，怎麼會有一個空格？」',
    '「家裡的照片，背面我都寫了名字。最後一行，我先空著。」'],
    later:'「來，坐我旁邊。想不起來不要緊，我先替你留一行。」'},
  gardener:{speaker:'園藝志工・洪伯',label:'和澆水的洪伯說話',lines:[
    '「曇花今晚會開。是四樓 409 的人認養的，牌子上名字那格空著。」',
    '「他託人帶過一張條子上來：麻煩澆水。字很整齊，沒有寫是誰。」',
    '「你站遠一點看。靠太近，它會收起來。」'],
    later:'「剛剛有個人站在這裡看花，穿病人服，跟你一樣高。我以為是你。」'},
  mail:{speaker:'收發室・游伯',label:'和收發室的游伯說話',lines:[
    '「有一封寄不出去。信封寫：給爸爸，修燈的那一個。沒有地址。」',
    '「照規定要蓋『查無此人』。可是修燈的我認得，上禮拜才幫我換燈管。」',
    '「我把它放在退件箱最底下。你要是遇到他，叫他自己來拿。」'],
    later:'「有你的信。收件人只寫『病人』兩個字，我不曉得該放哪一格。」'},
  lab:{speaker:'檢驗科・葉佩珊',label:'和檢驗科的醫檢師說話',lines:[
    '「0217 那一管我不敢丟。沒有姓名，也沒有人來補。」',
    '「後面冰箱寫著，四點零九分以前沒有人補，就當作沒有這個人。」',
    '「可是血是真的。我轉了三次，拿出來都還是溫的。」'],
    later:'「又送來一管，沒有姓名。抽血時間，是你剛剛進門的時候。」'}
});
const greeted=new WeakMap();
const voiceOf=id=>WARD_VOICES[id]||SALON_VOICES[id]||FOLK_VOICES[id]||CREW_VOICES[id];
/** What somebody says now. run: the shift that is saved; without one there is only what he always says. */
export function wardLines(id,run=null){
  const voice=voiceOf(id);if(!voice)return null;
  const errand=awakeTalk(id,run)?.lines,lines=errand||voice.lines;
  if(!voice.later||!run||standing(run)<2)return lines;
  let met=greeted.get(run);if(!met)greeted.set(run,met=new Set());
  if(met.has(id))return lines;met.add(id);return [voice.later,...(errand||voice.lines.slice(1))];
}
/** manager: whose shift it is; without one nothing is kept. onDone(what was kept) once he has finished. */
export function speakInWard(id,ui,run=null,{manager=null,onDone=null}={}){
  const voice=voiceOf(id);
  if(!voice||ui.dialogueSequence)return false;
  const keep=awakeTalk(id,run)?.keep||null;
  ui.showDialogue(wardLines(id,run).map(text=>({speaker:voice.speaker,text,scripted:true})),()=>{meet(manager,id);onDone?.(keepAwake(manager,keep)?keep:null);});
  return true;
}
