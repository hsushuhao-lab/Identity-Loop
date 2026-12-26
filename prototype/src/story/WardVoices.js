// The people of the open observation ward who say something when spoken to. One short exchange
// each, never in two parts: whoever is asked again says the same. What they saw belongs to the
// night of 0217, and nobody in here knows a name for the man in the white coat and the mask.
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
export function speakInWard(id,ui){
  const voice=WARD_VOICES[id]||SALON_VOICES[id];
  if(!voice||ui.dialogueSequence)return false;
  ui.showDialogue(voice.lines.map(text=>({speaker:voice.speaker,text,scripted:true})));
  return true;
}
