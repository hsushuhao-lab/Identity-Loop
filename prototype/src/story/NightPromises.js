// Keep old saves intact, but don't present retired errands as active evidence.
export function nightEntries(evidence){
  return Object.values(evidence).filter(item=>/^(4b:|rule:|asked:|ally:|silence:|found:|intake:|stairs:|linked:|clinic:|CLINIC_|archive:)/.test(item.id)||!(/^(seat:|promise:(ears|taps|voice|ticket)$)/.test(item.id)||/小滿|車票|回到 408C 聽完證詞|回訪 408C/.test(item.visibleText)));
}
// The three promises of the first release. Nothing offers them any more; a shift that
// already made them still hears back in the morning.
const patient={
  title:'504B　／　只有我們知道',
  body:'「剛才有個人也穿著你的白袍，說要推我去 409。」她把床欄扣緊。「我女兒小時候怕生。我下夜班回家，她都隔著門問一句『外面下雨嗎』。答得越奇怪，她越知道是我。今晚，換你問我好不好？」',
  choices:[
    ['sun','把被子拿出去曬。','504B 病人','「把被子拿出去曬。」她笑了。「我以前也是這麼答的。」床頭分機亮了一下。'],
    ['boat','來接我的船到了。','504B 病人','「來接我的船到了。」她把醫囑單一角摺成船尖。「等你來問，我才會說。」']
  ]
};
const relay={
  title:'警衛台　／　最後一格電',
  body:'警衛把耳機塞給我。「備援只能接一路。四樓的呼叫鈴通到封死的 409。另一條是 504B，剛有人拿著你的醫囑去接她。哪一條留給我？」',
  choices:[
    ['upstairs','接四樓。聽聽封條後面是誰。','警衛','「接到了。有人在數，四下，停一下……」餘下九聲，全從我手裡的鑰匙上敲出來。'],
    ['lobby','接 504B。讓警衛台攔下轉送。','警衛','「我把轉送單扣住了。」他忽然放低聲音。「醫師，你怎麼也在那台推床旁邊？」']
  ]
};

const answer=(item,evidence)=>item.choices.find(([key])=>evidence['promise:'+key])?.[0];

export function nightLetter(e){
  const rescue=answer(relay,e);
  if(!rescue)return '';
  if(rescue==='lobby'){
    if(e['line:echo'])return '「後來你叫警衛把床攔下來，我才認出推床的那個人。跟你長得一模一樣，可他連暗號都答錯。」';
    if(e['line:patient'])return '「我女兒來接我了。這次換我隔著門問她，外面下雨嗎？」她笑了。兩個人一起說：「'+patient.choices.find(([id])=>e['promise:'+id])[1]+'」';
    return '「我是 504B。天亮了，警衛把那張轉送單撕了。我還在自己床上。」';
  }
  const note=e['signal:409']?'「我在門縫底下看見你的手電筒光了。」護理師停了一下。「可你走以後，裡面又照出來一束。」'
    :e['promise:watch']?'「我一直握著他的手。天亮鬆開時，他還攥著另一截白袍袖口。」'
    :e['promise:secret']?'「我們的暗號是兩下。今早隔壁只敲了一下，我沒應。」錄音最後，第二下從我的桌底傳來。'
    :'「四樓的呼叫燈熄了。那條線第一次安靜到能聽見窗外的鳥。」';
  return note+(e['line:echo']?' 另一通留言已被取代。錄音裡，我聽見自己批准了轉送。':e['line:patient']?' 504B 也留了話。「我記得你教的那一句，沒讓他進門。」':'');
}
