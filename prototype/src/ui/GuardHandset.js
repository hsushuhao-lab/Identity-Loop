import {GuardCall} from '../story/GuardCall.js';

export function guardHandset(sound,ui,available){
  const phone=document.createElement('aside');
  phone.id='guard-handset';phone.hidden=true;
  phone.innerHTML='<div><strong>警衛室來電</strong><p role="status"></p></div><footer><button type="button" aria-keyshortcuts="Y"><kbd>Y</kbd> 接聽</button><button type="button" aria-keyshortcuts="N"><kbd>N</kbd> <span>拒接</span></button></footer>';
  document.body.append(phone);
  const [pick,decline]=phone.querySelectorAll('button');
  const call=new GuardCall(sound,c=>{
    phone.hidden=!c;
    if(!c)return;
    phone.classList.toggle('answered',!!c.answered);
    phone.querySelector('strong').textContent=c.answered?'警衛室 · 通話中':'警衛室來電';
    phone.querySelector('p').textContent=c.answered?c.text:'值班醫師，要接嗎？';
    pick.hidden=!!c.answered;
    decline.querySelector('span').textContent=c.answered?'掛斷':'拒接';
    if(c.answered)ui.recordDialogueHistory('警衛室',c.text);
  });
  function respond(yes){
    if(!available())call.cancel();
    else call.respond(yes,performance.now());
  }
  pick.onclick=()=>respond(true);
  decline.onclick=()=>respond(false);
  document.addEventListener('keydown',e=>{
    if(!call.current||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||!['KeyY','KeyN'].includes(e.code))return;
    if(e.code==='KeyY'&&call.current.answered)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)respond(e.code==='KeyY');
  },true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)call.cancel();});
  window.addEventListener('pagehide',()=>call.cancel());
  return call;
}
