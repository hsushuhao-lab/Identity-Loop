// 504B's password. A side thread, never part of a route: she and the player agree
// on an answer at her bedside, two voices give it on the monitor room's phone, and
// 王世榮 has one line left to keep open. Skipping any of it changes nothing else.
// Which choice was made is in the shift's evidence, so a reload keeps it.

// Keep old saves intact, but don't present retired errands as active evidence.
export function nightEntries(evidence){
  return Object.values(evidence).filter(item=>/^(4b:|rule:|asked:|ally:|silence:|found:|intake:|stairs:|linked:|clinic:|CLINIC_|archive:)/.test(item.id)||!(/^(seat:|promise:(ears|taps|voice|ticket)$)/.test(item.id)||/小滿|車票|回到 408C 聽完證詞|回訪 408C/.test(item.visibleText)));
}

const patient={
  title:'504B　／　只有我們知道',
  body:'「剛才有個人也穿著你的白袍，說要推我去 409。」她把床欄扣緊。「以前我下夜班回家，我媽都隔著門問一句『外面下雨嗎』。我答得越奇怪，她越知道是我。今晚換你問我，好不好？」',
  choices:[
    ['sun','把被子拿出去曬。','504B 病人','「把被子拿出去曬。」她笑了。「我以前也是這麼答的。」床頭分機亮了一下。'],
    ['boat','來接我的船到了。','504B 病人','「來接我的船到了。」她把一張衛教單摺成船。「等你來問，我才會說。」']
  ]
};
const relay={
  title:'警衛台　／　最後一格電',
  body:'王世榮把耳機塞給我。「備援只能接一路。四樓的呼叫鈴通到封死的 409。另一條是 504B，剛有人拿著你的單子去接她。哪一條留給我？」',
  choices:[
    ['upstairs','接四樓。聽聽封條後面是誰。','王世榮','「接到了。有人在數。四下，停一下……」後面九下，是從我手裡的鑰匙上敲出來的。'],
    ['lobby','接 504B。讓警衛台攔下轉送。','王世榮','「我把轉送單扣住了。」他忽然放低聲音。「醫師，那台推床旁邊，怎麼也站著一個你？」']
  ]
};
// On this route the knocking stopped before the player came up.
const QUIET=Object.freeze({ZHOU:'「接到了。」他把音量轉到底，拿給我聽。沒有人敲。有人在那一頭，把話筒貼得很近。'});

const answer=(item,evidence)=>item.choices.find(([key])=>evidence['promise:'+key])?.[0];

export const rainPhrase=evidence=>answer(patient,evidence);
export const callsAnswered=evidence=>!!(evidence['line:patient']||evidence['line:echo']);
export const lastLine=evidence=>answer(relay,evidence);

function promise(item,manager,ui,done,wording={}){
  const [a,b]=item.choices;
  const choose=([key,ask,speaker,text])=>()=>{
    if(answer(item,manager.runSave.evidence)){done();return;}
    const said=wording[key]||text;
    manager.recordEvidence({id:'promise:'+key,category:'route',milestone:manager.currentRouteStep,
      visibleText:item.title+'｜'+ask+' '+said});
    ui.showDialogue([{speaker,text:said}],done);
  };
  ui.openStoryChoice({title:item.title,body:item.body,conversation:true,required:true,
    primaryText:a[1],secondaryText:b[1],onPrimary:choose(a),onSecondary:choose(b)});
}

/** At her bedside. One answer a shift; false once it has been agreed. */
export function offerRainPhrase(manager,ui,done){
  if(rainPhrase(manager.runSave.evidence))return false;
  promise(patient,manager,ui,done);
  return true;
}

/** The monitor room's phone: two lines, two identical voices, one of them hers. */
export function offerSwitchboard(manager,ui,done){
  const e=manager.runSave.evidence,code=rainPhrase(e);
  if(!code||callsAnswered(e))return false;
  const connect=([id,phrase])=>()=>{
    if(callsAnswered(e)){done();return;}
    const real=id===code;
    const text=real?'「是我。剛才那個人又來了，我沒讓他進來。」她鬆了口氣。「他現在往天橋去了。」'
      :'「謝謝你替我開門。」螢幕裡，病人還在搖頭。那個聲音，已經從聽筒移到我的耳後。';
    manager.recordEvidence({id:real?'line:patient':'line:echo',category:'route',milestone:manager.currentRouteStep,visibleText:'監控室｜'+phrase+text});
    ui.showDialogue([{speaker:real?'504B':'身後',text}],done);
  };
  const [a,b]=patient.choices;
  ui.openStoryChoice({title:'監控室　／　兩通來自 504B 的電話',conversation:true,required:true,
    body:'畫面裡，她伸手去接床頭分機。兩盞燈同時亮了。\n我問：「外面下雨嗎？」\n兩個一模一樣的聲音都答了。只能把一通轉給警衛。',
    hint:'想一想，在床邊約好的是哪一句？接錯仍可繼續。',
    primaryText:'一線　'+a[1],secondaryText:'二線　'+b[1],onPrimary:connect(a),onSecondary:connect(b)});
  return true;
}

/** Said once, while the player is still on the lit end of the bridge. */
export function bridgeReply(e){
  if(e['line:patient'])return {speaker:'504B・分機',text:'「警衛跟我說，橋上有兩個你。你往前走就好，後面那個我們看著。」'};
  if(e['line:echo'])return {speaker:'耳後',text:'「外面下雨嗎？」這次它用我的聲音問。我的嘴還沒動，玻璃裡的我已經轉過頭了。'};
  return null;
}

/** What the call came to, as 王世榮 heard it downstairs. */
export function lineReport(e){
  if(e['line:patient'])return '「二院 504B 那條線一直沒掛。她說要等你走出天橋，她才肯睡。」';
  if(e['line:echo'])return '「你轉來的那通電話，剛才用你的聲音批准轉送。我照你教的，問他外面下雨嗎。他說，沒有。」';
  return '';
}

/** 王世榮's headset has one bar left. Who gets it is heard about in the morning. */
export function offerLastLine(manager,ui,done){
  if(lastLine(manager.runSave.evidence))return false;
  const quiet=QUIET[manager.currentIdentity];
  promise(relay,manager,ui,done,quiet?{upstairs:quiet}:{});
  return true;
}

export function nightLetter(e){
  const rescue=lastLine(e),code=patient.choices.find(([id])=>e['promise:'+id])?.[1];
  if(!rescue){
    if(e['line:patient'])return '「我是 504B。你記得的那一句，他沒答出來。我沒讓他進門。」';
    if(e['line:echo'])return '「我是 504B。」她停了一下。「昨天晚上，是你叫他來推我的嗎？」';
    return '';
  }
  if(rescue==='lobby'){
    if(e['line:echo'])return '「後來你叫警衛把床攔下來，我才認出推床的那個人。跟你長得一模一樣，可他連暗號都答錯。」';
    if(e['line:patient'])return '「我媽來接我了。她還是站在門外，先問我外面下雨嗎。」她笑了。兩個人一起說：「'+code+'」';
    return '「我是 504B。天亮了，警衛把那張轉送單撕了。我還在自己床上。」';
  }
  return '「四樓的呼叫燈熄了。那條線第一次安靜到能聽見窗外的鳥。」'+(e['line:echo']?' 另一通留言已被取代。錄音裡，我聽見自己批准了轉送。':e['line:patient']?' 504B 也留了話。「那一句他沒答出來。我沒讓他進門。」':'');
}
