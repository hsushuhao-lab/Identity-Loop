// What a page of the script sounds like when it is shown. Only pages that name a
// sound are heard; the sentence itself is the caption.
const KNOCKS=/咚/;
export function soundOf({speaker,text}){
  if(speaker==='聲音'||speaker==='聲音・玩家的嗓子'){
    if(/^空白/.test(text))return 'chair';
    if(/拍玻璃/.test(text))return 'glass';
    if(KNOCKS.test(text))return (text.match(/咚/g)||[]).length>4||/九下/.test(text)?'bed33':'taps';
    if(/警鈴/.test(text))return 'alarm';
    if(/^喀/.test(text))return 'shutter';
    if(/分機|電話/.test(text))return 'phone';
    if(/嗶/.test(text))return 'beep';
    if(/標籤機|印表機/.test(text))return 'paper';
    if(/防火門/.test(text))return 'firedoor';
    return null;
  }
  if(speaker==='紙條'||/單$|便條|報修單|借用單/.test(speaker))return 'paper';
  if(speaker==='終端')return 'beep';
  if(/廣播|對講機/.test(speaker))return 'intercom';
  if(speaker==='內心'){
    if(/捶|門板在震|牆震了/.test(text))return 'pound';
    if(/嗶了一聲|讀卡機自己嗶/.test(text))return 'beep';
    if(/喀。計數器|^喀。/.test(text))return 'shutter';
    if(/印表機|吐出/.test(text))return 'paper';
    if(/輪子在轉|左前輪卡進/.test(text))return 'wheel';
    if(/風扇轉起來|排煙機在|轉到底|風門一格/.test(text))return 'fan';
    if(/電話響了|分機響時/.test(text))return 'phone';
  }
  return null;
}
const PLAY={
  bed33:s=>s.playBed33KnockPattern(.16),pound:s=>s.playFuriousWallKnockPattern(.16),
  taps:s=>s.playGlassTaps(0,[[0,1],[.42,1],[.84,1],[1.26,1]]),
  alarm:s=>{s.playIntercomBurst();s.playComputerBeep();},shutter:s=>s.playCameraShutter(),phone:s=>s.playPhoneRingPattern({singlePair:true}),
  beep:s=>s.playComputerBeep(),paper:s=>s.playPaperSign(),firedoor:s=>s.playDoorLockClack(),intercom:s=>s.playIntercomBurst(),
  wheel:s=>s.playWheelchairRattle(.12),fan:s=>s.playTerminalFanHold(1.4)
};
export function playPageSound(page,sound,tape=null){
  // Lines of the drill tape are the voices themselves.
  if(page.tape){
    if(page.tape.length>1)tape?.together(page.text,[...page.tape]);else tape?.say(page.text,page.tape);
    return 'tape';
  }
  const kind=soundOf(page);
  if(!kind)return null;
  if(kind==='chair'||kind==='glass'){tape?.[kind==='chair'?'chair':'knockGlass']();return kind;}
  void Promise.resolve(sound.ensureRunning()).then(ready=>{if(ready)try{PLAY[kind](sound);}catch(error){console.warn('[story] sound failed',error);}});
  return kind;
}
