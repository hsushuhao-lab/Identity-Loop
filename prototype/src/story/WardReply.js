// One bedside call and one decision at the desk. Re-reading a panel never changes either.
export function wardImprint(e){
  const bed=e['ward:bed']?.label||'';
  const decision=e['ward:desk']?.label;
  if(!bed&&!decision)return '';
  return '呼叫複寫　'+(bed||'408C')+' → 409-A　'+(decision||'無人接線');
}

/** What 408C has picked up through the wall since the player answered his bell. */
export function patientNews(e){
  const lines=[];
  if(e['4b:cup'])lines.push('「你敲杯子的時候，隔壁也在敲。他媽媽聽見的是他要水，你聽見的是有人要出來。」');
  if(e['rule:annie'])lines.push(e['rule:annie'].category==='witness'
    ?'「醫師，借我看一下你拓的手印。」他把紙貼在牆上。紙底下，一根手指跟著他的指尖移動。'
    :'「別敲了。你剛才跟那個人偶說的姓，隔壁已經拿去掛號了。」');
  return lines.map(text=>({speaker:'408C 病人',text}));
}
export function wardReply(bed,manager,ui,station,controller,audio){
  const e=manager.runSave.evidence;
  const id=bed?'ward:bed':'ward:desk';
  const from=bed||e['ward:bed']?.label||'408C';
  const num=(Number(from.slice(0,3))-401)*4+'ABCD'.indexOf(from[3])+1;
  const known=e[id];
  if(known){
    station.readCall('409',e['ward:bed']?.label||'408C');
    const news=bed==='408C'?patientNews(e):[];
    if(news.length){ui.showDialogue(news);return;}
    ui.showSubtitle(bed?from+' 床頭分機':'呼叫盤',bed&&from!==known.label
      ?'這裡也在播 '+known.label+' 的通話。那一聲咳嗽，連停頓都一樣。':known.visibleText,4200);
    return;
  }
  controller.enabled=false;
  const finish=(label,text)=>{
    if(e[id])return;
    manager.recordEvidence({id,category:'route',milestone:manager.currentRouteStep,label,visibleText:text});
    station.readCall('409',from);
    audio.playGlassTaps(.18);
    ui.onTerminalClose();
    ui.showSubtitle(bed?from+' 床頭分機':'呼叫盤',text,5200);
  };
  audio.playIntercomBurst();
  const count='現行 32 床　／　第 '+num+' 床　'+from;
  ui.openStoryChoice(bed?{
    title:from+'　／　床頭分機',conversation:true,
    body:count+'。'+(e['ward:desk']?.label==='留線'?'護理站留著的線，傳來我剛才推門的聲音。':e['ward:desk']?'「你剛才問我在哪裡。你現在就在我旁邊。」':'有人用指甲輕輕刮著收音孔。')+'「你可以先別掛嗎？我想聽外面有人走路。」',
    primaryText:'「好，我在聽。」',secondaryText:'把聽筒擱在枕邊，留給他聽。',
    onPrimary:()=>finish(from,from+' 的燈熄了。409-A 接起來，用我的聲音回了一句：「好，我在聽。」'),
    onSecondary:()=>finish(from,from+' 的聽筒還躺在枕邊。409-A 的指示燈卻先亮了。')
  }:{
    title:'四樓　／　床頭呼叫盤',conversation:true,
    body:count+'。回放最後一次呼叫。'+(e['ward:bed']?'我在床邊留下的聲音，從另一條線傳了回來。':'408C 的病人問：「隔壁怎麼也能按鈴？」')+'\n亮著的那格在第 32 床後面，沒有床號。',
    primaryText:'接通那一格，問他在哪裡。',secondaryText:'不要出聲，留著線路聽。',
    onPrimary:()=>finish('通話','409-A。有人答：「你剛才才來過。怎麼又問一次？」'),
    onSecondary:()=>finish('留線','409-A。布料擦過話筒，接著是我身後這台印表機的聲音。')
  });
}
