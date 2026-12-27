import {XIAOMAN} from './Xiaoman.js';

// Independent of route gates. A player who went straight to the lobby can solve it there.
const tapes={
  first_campus_4f:['四樓家屬留言','「爸，我考了九十二分。剩下八分你回來再罵我。」她吸了一下鼻子。「我在樓下寫功課，紅書包放在旁邊。你下班別走後門喔。」',
    '空白帶尾多錄了七秒。男人吹了一聲長的、一聲短的。她笑了。「聽到了啦！整間醫院只有你用這樣叫人。」'],
  first_campus_2f:['急診留存帶','「工務的先生送進來前，一直比著一跟七。去大廳看一下，十七號的家屬是不是還在等？」',
    '紙張被撕開。「家屬已接回？誰簽的？」那一頭停了很久。「值班醫師。」沒有名字。「別再叫號了。」'],
  second_campus_5f:['跨院試音帶','「青嶺工務，試音。」一長一短。遠處有個女孩大叫：「你又偷用廣播！」男人笑得連第二次都吹不完。',
    '「如果我沒下去，就讓她聽這一段。她一聽到我的哨音，就知道要去找穿制服的王叔叔。」']
};
// Signed tonight, by the other doctor on duty, in the hand the player also writes.
const memory={
  ZHANG:'簽名欄只有「值班醫師」，字很小，擠在格子左邊。是我的字。我今晚沒有簽過這一張。',
  LI:'簽名欄只有「值班醫師」，筆畫很直，最後一個字寫到格子外面。是我的字。我今晚沒有簽過這一張。',
  ZHOU:'簽名欄只有「值班醫師」。複核章是紅的，印泥還沒乾。我今晚沒有蓋過這一張。',
  CHEN:'簽名欄只有「值班醫師」，字往右上斜。是我的字。我今晚沒有簽過這一張。'
};
export function callState(e){
  return e['x17:named']?'named':e['call:answer']?'answer':e['call:echo']?'echo':'';
}

export function callLead(zone,e){
  if(callState(e))return '';
  if(tapes[zone]&&!e['call:'+zone]&&!e['call:'+zone+':tail'])return '電梯廳裡，垃圾桶邊的長椅上有紅色錄音機';
  if(zone==='first_campus_1f')return e['call:bag']?'到批價 02 窗口，試試爸爸的暗號':'從志工台往候診椅走，找中排的紅書包';
  return '';
}

export function guardRecording(e){
  if(e['call:answer'])return '「我把她的作業放在鑰匙底下了。她說，剩下八分要等爸爸回來教。」';
  if(e['call:echo'])return '「我在窗口聽見你說要接她。可監視器裡，拿麥克風的是我。」';
  if(e['call:first_campus_2f:tail'])return '「你也聽過急診那捲帶子？那晚我就站在這裡。沒有一個人來接她。」';
}

export function callWitness(e){
  if(e['call:answer'])return {speaker:'王世榮・對講機',text:'「她背著書包來找我了。她說那晚廣播沒有叫她爸爸的名字，只叫『不詳男』。」他停了很久。「她坐在那裡寫功課，寫了一個晚上。她以為叫的是別人。」'};
  if(e['call:echo'])return {speaker:'門外的廣播',text:'「請 409 號家屬到地下二樓接人。」是我在一樓按的那兩個音。鐵門底下塞進半張作業紙，鉛筆寫著：「這次你要把我帶到哪裡？」'};
  if(e['call:bag'])return {speaker:'封存錄音',text:'警衛問：「十七號有人接了嗎？」「接走了。值班醫師簽的。」錄音底下，候診椅上有人在翻書包。'};
}

/** callName(done): the microphone when somebody has asked for a name (story/Xiaoman.js), else nothing. */
export function inspectCall(id,manager,ui,sound,refresh,callName=null){
  const e=manager.runSave.evidence;
  const store=(key,visibleText)=>{
    if(!e[key])manager.recordEvidence({id:key,category:'route',milestone:manager.currentRouteStep,visibleText});
    refresh();
  };
  const done=()=>ui.onTerminalClose();
  const say=(speaker,text)=>ui.showDialogue([{speaker,text}],done);
  const tape=tapes[id.slice(5)];
  if(tape){
    const [title,front,tail]=tape;
    const play=back=>{
      if((back&&id==='call:first_campus_4f')||(!back&&id==='call:second_campus_5f'))sound.playCallSignal('long','short');
      else sound.playIntercomBurst();
      const line=back?tail:front;
      store(id+(back?':tail':''),title+(back?'・帶尾｜':'・正面｜')+line);
      say(title,line);
    };
    sound.playComputerBeep();
    ui.openStoryChoice({title:title+'　／　017',body:'標籤上寫著「一樓批價，家屬未到」。透明的小窗裡，磁帶在倒著走。',conversation:true,
      primaryText:'從頭播放',secondaryText:'快轉，聽被剪掉的帶尾',onPrimary:()=>play(false),onSecondary:()=>play(true)});
    return;
  }
  if(id==='call:bag'){
    sound.playPaperSign();
    const note='「下班的暗號」底下畫了一根長長的鉛筆和一小截筆頭。旁邊寫著：「先長，再短。聽見就去找王叔叔。」';
    const receipt='家屬號碼 017，已接回。'+memory[manager.currentIdentity];
    store(id,'紅書包｜'+note+'\n接回單｜'+receipt);
    ui.showDialogue([{speaker:'算術作業簿',text:note},{speaker:'背面的接回單',text:receipt},
      {speaker:'內心',text:e['call:echo']?'拉鍊裡傳來我的廣播聲。我按的不是她爸的暗號。':'從這裡能看見批價台。02 窗口的麥克風還亮著。'}],done);
    return;
  }
  const heard=e['call:answer']||e['call:echo'];
  if(e['x17:named']){say('過號廣播',e['x17:named'].visibleText);return;}
  if(callName){
    ui.openStoryChoice({title:XIAOMAN.mic.title,body:XIAOMAN.mic.body,conversation:true,primaryText:XIAOMAN.mic.name,secondaryText:heard?XIAOMAN.mic.back:XIAOMAN.mic.tone,
      onPrimary:()=>callName(done),onSecondary:()=>heard?done():key()});
    return;
  }
  if(heard){say('過號廣播',heard.visibleText);return;}
  const known=e['call:bag']||e['call:first_campus_4f:tail']||e['call:second_campus_5f'];
  function key(first){
    const press=tone=>{
      if(!first){sound.playCallSignal(tone);key(tone);return;}
      const answer=first==='long'&&tone==='short';
      const text=answer?'叫號板跳成「已回應」。椅子空了。警衛台那頭，女孩低聲說：「王叔叔，今天換我等爸爸下班。」'
        :'叫號板跳成 409。麥克風裡，我聽見自己說：「十七號家屬，已由本人接回。」候診椅上的書包還在。';
      sound.playCallSignal(first,tone);
      store(answer?'call:answer':'call:echo',text);
      say('大廳廣播',text);
    };
    ui.openStoryChoice({title:'過號廣播　／　017',conversation:true,
      body:first?'第一聲是'+(first==='long'?'長音':'短音')+'。再按一次，整座醫院都會聽見。':'「爸爸，你吹一次，我就知道是你了。」\n麥克風接通了。只有兩個鍵，要怎麼回她？',
      hint:known?'她認得的暗號是一長、一短。':'候診區中排靠走道的紅書包裡有提示。按 Esc 可以先離開。',
      primaryText:'長音　━━',secondaryText:'短音　━',onPrimary:()=>press('long'),onSecondary:()=>press('short')});
  }
  key();
}
