// Keep old saves intact, but don't present retired errands as active evidence.
export function nightEntries(evidence){
  return Object.values(evidence).filter(item=>/^(4b:|rule:|asked:|ally:|silence:|found:|intake:|stairs:|linked:|clinic:|CLINIC_|archive:)/.test(item.id)||!(/^(seat:|promise:(ears|taps|voice|ticket)$)/.test(item.id)||/小滿|車票|回到 408C 聽完證詞|回訪 408C/.test(item.visibleText)));
}
// Derive this page from earned shift evidence so it also works for earlier saves.
const firstMemory={
 LI:['M1','316 那張複寫紙，底聯比正本早一步有了我的簽名。','我的右手記得排煙面板的操作順序。當年下令的人也信過那本手冊。'],
 ZHANG:['ZHANG_OPEN_4F','我提早到四樓。有人已經用我的口氣要了黑咖啡，還指定那只缺角的杯子。','我在門外聽了整晚的敲擊。名冊卻把我的位置寫在門內。'],
 ZHOU:['ZHOU_OPEN_8F','八樓合照缺了一個人。第一次看見它，我就知道相機該往後挪半步。','拍照的人沒有入鏡。那隻戴著 Casio 的手，和我按快門的手勢一樣。'],
 CHEN:['CHEN_OPEN_SKYBRIDGE','天橋上，我抬起空空的手。左前輪還沒卡住，我就知道要扶哪裡。','我記得灰滾邊識別證。車次 094 明明寫著空車，我卻記得推床上那個人的重量。']
};
export function identityNotes(run){
 const line=firstMemory[run.currentIdentity];
 if(!line)return [];
 const [opening,first,late]=line,e=run.evidence;
 const notes=[];
 if(e['route:'+opening+':0']||run.completedStoryModules?.includes(opening))notes.push(first);
 if(run.completedStoryModules?.includes('M7'))notes.push(late);
 return notes;
}
const ward={
  title:'408C　／　牆的另一邊',
  body:'病人把呼叫鈴遞給我。「你去隔壁的時候，我怎麼知道牆那邊是你？」',
  choices:[
    ['watch','請護理師留在床邊，替我看著門縫的光。','晚班護理師','「我陪他。你把手電筒往封條照，我們會看到。」'],
    ['secret','我只敲兩下。多一下都別應。','408C 病人','他在我的掌心輕輕點了兩下。「好。這次我記得了。」']
  ]
};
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

// What the guard heard on the emergency line is different on every route.
const messages={
  carbon:'警衛把收件聯壓在鑰匙底下。「你摸到的那幾道凹痕，我用鉛筆拓出來了。最後一筆還在加深。」',
  brake:'「你叫四樓攔下的那張空床，剛剛自己下了電梯。」對講機裡有一邊輪子刮著地面。',
  listen:'「我把你在急診聽的錄音放大了。你聽，有人把椅子拉過來了。」對講機裡傳來椅腳拖動的聲音。',
  paper:'「你傳來的那張複寫紙，我拿去對過燈。背面也有字，寫著你現在站的地方。」',
  negative:'「照片背面的時間我查了。你來電的時候，我還沒拍下它。」',
  hold:'「那條沒掛斷的線，現在轉到我這裡了。你還有一句話沒說完。」',
  extension:'「316 那支分機又打來了。桌子底下那個人，說他要換個地方等。」',
  cut:'「剛才急診拔掉那條線，我沿著它找。另一端在你站的櫃台底下。」'
};

export function offerPromise(beat,manager,ui,done){
  const item=beat.label==='408C 確認'?ward:beat.label==='504B 胸痛評估'?patient:beat.flag==='B_PANEL_KEY'?relay:null;
  if(!item||answer(item,manager.runSave.evidence))return false;
  const [a,b]=item.choices;
  const choose=([key,ask,speaker,text])=>{
    if(answer(item,manager.runSave.evidence))return;
    manager.recordEvidence({id:'promise:'+key,category:'route',milestone:manager.currentRouteStep,
      visibleText:item.title+'｜'+ask+' '+text});
    ui.showDialogue([{speaker,text}],done);
  };
  ui.openStoryChoice({title:item.title,body:item.body,conversation:true,primaryText:a[1],secondaryText:b[1],
    onPrimary:()=>choose(a),onSecondary:()=>choose(b)});
  return true;
}

export function offerSwitchboard(beat,manager,ui,done){
  if(beat.label!=='監視器室回放')return false;
  const e=manager.runSave.evidence,code=answer(patient,e);
  if(!code||e['line:patient']||e['line:echo'])return false;
  const connect=([id,phrase])=>{
    if(e['line:patient']||e['line:echo'])return;
    const real=id===code;
    const text=real?'「是我。剛才那個人又來了，我沒讓他進來。」她鬆了口氣。「他現在往天橋去了。」'
      :'「謝謝你替我開門。」螢幕裡，病人還在搖頭。那個聲音，已經從聽筒移到我的耳後。';
    manager.recordEvidence({id:real?'line:patient':'line:echo',category:'route',milestone:'M5',visibleText:'監控室｜'+phrase+text});
    ui.showDialogue([{speaker:real?'504B':'身後',text}],done);
  };
  const [a,b]=patient.choices;
  ui.openStoryChoice({title:'監控室　／　兩通來自 504B 的電話',conversation:true,
    body:'畫面裡，她伸手去接床頭分機。兩盞燈同時亮了。\n我問：「外面下雨嗎？」\n兩個一模一樣的聲音都答了。只能把一通轉給警衛。',
    hint:'想一想，在床邊約好的是哪一句？接錯仍可繼續。',
    primaryText:'一線　'+a[1],secondaryText:'二線　'+b[1],onPrimary:()=>connect(a),onSecondary:()=>connect(b)});
  return true;
}

// The call is answered during M5. Read its result when the player reaches the bridge.
export function bridgeReply(e){
  if(e['line:patient'])return {speaker:'504B・分機',text:'「看前面的玻璃。我在螢幕裡看得見你們兩個。你往前走，我幫你看著後面。」'};
  if(e['line:echo'])return {speaker:'耳後',text:'「外面下雨嗎？」這次它用我的聲音問。我的嘴還沒動，玻璃裡的我已經轉過頭了。'};
}

export function preparePromises(step,beats,evidence){
  const bedside=answer(ward,evidence),rescue=answer(relay,evidence);
  const before=(beat,speaker,text)=>beat.lines.unshift({speaker,text});
  if(step==='M6'&&bedside){
    before(beats[0],'電梯內',evidence['signal:409']
      ?'門縫下亮起一道細光，跟我照過 409 的角度一模一樣。光從我的腳下越過去，停在空無一人的角落。'
      :bedside==='watch'?'對講機裡是護理師的聲音。「我一直牽著他的手。你那邊要是聽見敲聲，別當成他。」':'我在電梯門上敲了約好的兩下。第三下從我腳底響起。');
  }
  if(step==='M7'){
    const key=beats.find(b=>b.flag==='B_PANEL_KEY');
    if(evidence['line:patient'])before(key,'警衛','「你接進來的那位一直沒掛。她叫我看著你，直到你走出天橋。」');
    if(evidence['line:echo'])before(key,'警衛','「你轉來的那通電話，剛才用你的聲音批准了轉送。你還有機會攔下來。」');
    const call=evidence['ward:desk'];
    if(call||evidence['ward:bed']){
      const bed=evidence['ward:bed']?.label||'408C';
      before(beats[0],'警衛',call?.label==='留線'
        ?'「你留著的那條線還接著。剛才 '+bed+' 那位先生，跟我一起聽到你走進大廳。」'
        :'「'+bed+' 請我轉告你，他聽到腳步聲了。可你一走，409 那頭還有一雙鞋在走。」');
    }
    const source=Object.keys(messages).find(key=>evidence['er:'+key]);
    if(source)before(beats[0],'警衛的聲音',messages[source]);
  }
  if(step==='B2'&&rescue)before(beats[0],'對講機',rescue==='upstairs'
    ?'「我守著四樓這條線。409 沒裝過電話，可是我聽見你在裡面翻檔案。」我把手從紙上拿開。耳機裡又翻了一頁。'
    :'「我攔住推床了。你聽，讓她親口跟你說。」一陣雜音後，有人輕聲問：「外面下雨嗎？」');
  if(step==='M9'&&rescue)before(beats[0],'316 留言',rescue==='upstairs'
    ?'「四樓的線接回來了。門後那個人說，等你在 316 簽了名，他就能出來。」'
    :'「504B 還在原床。我想問你，剛才那張轉送單上，為什麼簽的是明早的時間？」');
}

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
