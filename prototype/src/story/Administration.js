import {identityNotes} from './NightPromises.js';

// One useful reply for the current situation. No new errand or route gate.
export function secretaryReply(manager,state,objective,compare=false){
  const run=manager.runSave,e=run.evidence;
  const memory=identityNotes(run).at(-1);
  const replies=[
    [!compare&&e['rule:rollcall'],'game','「小滿以前陪病童玩跳房子，最後一格要喊自己的名字。後來她說，點名時千萬別替人答到。你看，那一格換成你的職稱了。」'],
    [state.getFlag('ADMIN_PRINTER_DOC_CHECKED'),'time','「你手上那張補登單是 21:17 印的。看右下角，簽章比你來上班還早。有人已經替你值過這一班了。」'],
    [memory,'carbon','「我把值勤表側過來照，底下那聯還留著你寫的那一句。」\n'+memory],
    [true,'name','「值班表上只有你的姓名被擦掉了。空格先留著，照原班表走。交班時，只有你能填回去。」']
  ];
  const [,,fallback]=replies.at(-1);
  const reply=replies.find(([ready,key])=>ready&&(compare||!e['office:secretary:'+key]));
  if(reply){
    const [,key,line]=reply,id='office:secretary:'+key;
    if(!e[id])manager.recordEvidence({id,category:'route',milestone:manager.currentRouteStep,visibleText:'林佩文｜'+line});
    return line;
  }
  return objective?'「我幫你查了下一站。」　'+objective:fallback;
}
