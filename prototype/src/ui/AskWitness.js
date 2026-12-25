import {portraitFor} from './DialoguePortrait.js';
import {mountConfrontation} from './ConfrontationPanel.js';
import {closedUp} from '../story/Confrontation.js';
import {askWitness,questionsFor} from '../story/WitnessQuestions.js';

export function speakerRole(label){
  if(!label||/錄音|回放|倒影|名冊|^現場$|^內心$|^值班醫師$/.test(label))return;
  if(/安妮/.test(label))return 'annie';
  if(/過號廣播|分機那頭|未知聲音|電話那頭|^409・分機/.test(label))return 'caller';
  if(/床頭呼叫盤/.test(label))return 'lin';
  if(/床頭分機/.test(label)&&!/(404|408|504)/.test(label))return 'patient';
  const key=portraitFor(label);
  if(key==='security/night-desk')return 'security';
  if(key===5)return 'technician';
  return typeof key==='string'?key.replace('witnesses/',''):undefined;
}

// Questions live inside their conversation. They never advance the page,
// sign a form, close a prompt or invoke an NPC's mission callback.
export function mountQuestions(host,manager,actor){
  if(!host||!manager)return;
  host.querySelector('.ask-witness')?.remove();
  mountConfrontation(host,manager,actor,{onDone:()=>{if(closedUp(manager,actor))host.querySelector('.ask-witness')?.remove();}});
  // Somebody who has had enough answers nothing more until the next chapter.
  if(closedUp(manager,actor))return;
  if(!questionsFor(manager.runSave,actor).length)return;
  const block=document.createElement('div');
  block.className='ask-witness';
  const answer=document.createElement('div');
  answer.setAttribute('role','status');
  const buttons=document.createElement('div');
  block.append(buttons,answer);
  block.onclick=event=>event.stopPropagation();
  function draw(){
    const options=questionsFor(manager.runSave,actor);
    buttons.replaceChildren();
    for(const [i,q] of options.entries()){
      const b=document.createElement('button'),key=document.createElement('kbd');
      key.textContent=i?'T':'Q';
      b.type='button';b.dataset.askKey=key.textContent;
      b.setAttribute('aria-keyshortcuts',key.textContent);
      b.append(key,(manager.runSave.evidence[q.id]?'重聽 · ':'')+q.label);
      b.onclick=event=>{
        event.stopPropagation();
        const reply=askWitness(manager,actor,q);
        if(!reply)return;
        const asked=document.createElement('small');
        asked.textContent=q.label;
        answer.replaceChildren(asked,reply);
        draw();
        buttons.children[i]?.focus({preventScroll:true});
        answer.scrollIntoView({block:'nearest'});
      };
      buttons.append(b);
    }
  }
  draw();
  host.append(block);
}

export function enableQuestionKeys(){
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||!['KeyQ','KeyT'].includes(e.code)||
        e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
    const active=document.querySelector('dialog[open]')||document.querySelector('.modal-overlay.active')||
      document.querySelector('#subtitle-box.visible.dialogue-clickable');
    const b=active?.querySelector('[data-ask-key="'+e.code.slice(3)+'"]');
    if(!b?.getClientRects().length)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)b.click();
  },true);
}
