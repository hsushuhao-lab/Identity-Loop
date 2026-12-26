// The microphone at window 02: a name is put together from type, the way the sign-out does it,
// and called over the loudspeaker. Escape, or 先不叫, leaves it.
import {NAME_TYPE} from '../story/CaseNotes.js';
import {XIAOMAN} from '../story/Xiaoman.js';
import {soundManager} from '../audio/SoundManager.js';
import './sign-out.css';

const el=(tag,props={},...children)=>{
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(props))if(key==='text')node.textContent=value;else if(key==='class')node.className=value;else if(key.startsWith('on'))node.addEventListener(key.slice(2),value);else node.setAttribute(key,value);
  node.append(...children);return node;
};
/** Resolves with the three characters that were called, or null when nothing was. */
export function askName(text=XIAOMAN.mic){
  return new Promise(resolve=>{
    const name=[null,null,null];let at=0;
    const boxes=text.boxes.map((label,i)=>el('button',{type:'button',class:'so-box','data-box':'n'+i,'aria-label':label,onclick:()=>{soundManager.playClick();select(i);}}));
    const options=el('div',{class:'so-options'}),trays=NAME_TYPE.map(list=>[...list].sort(()=>Math.random()-.5));
    const go=el('button',{type:'button',class:'il-btn il-btn-primary name-call-go',text:text.call,onclick:()=>name.every(Boolean)&&close(name.join(''))});
    const root=el('div',{class:'modal-overlay active',id:'name-call',role:'dialog','aria-modal':'true','aria-label':text.title},
      el('section',{class:'name-call'},el('h2',{class:'il-title',text:text.title}),...text.body.split('\n').map(line=>el('p',{text:line})),
        el('div',{class:'so-type'},...boxes),options,
        el('div',{class:'so-actions'},el('button',{type:'button',class:'il-btn name-call-back',text:text.back,onclick:()=>close(null)}),go)));
    const select=i=>{
      at=i;boxes.forEach((box,n)=>{box.textContent=name[n]||'';box.dataset.filled=String(!!name[n]);box.setAttribute('aria-pressed',String(n===i));});
      options.replaceChildren(...trays[i].map(ch=>el('button',{type:'button',class:'so-tile','data-tile':ch,'aria-pressed':String(name[i]===ch),text:ch,onclick:()=>{
        soundManager.playClick();name[at]=ch;const next=name.findIndex(c=>!c);select(next<0?at:next);if(next<0)go.focus();
      }})));
      go.disabled=!name.every(Boolean);
      (options.querySelector('[aria-pressed="true"]')||options.firstElementChild)?.focus();
    };
    const key=event=>{
      event.stopPropagation();
      if(event.code==='Escape'){event.preventDefault();close(null);}
      if(event.code!=='Tab')return;
      const stops=[...root.querySelectorAll('button:not([disabled])')],first=stops[0],last=stops.at(-1);
      if(document.activeElement===(event.shiftKey?first:last)||!root.contains(document.activeElement)){event.preventDefault();(event.shiftKey?last:first).focus();}
    };
    function close(value){soundManager.playClick();root.remove();resolve(value);}
    root.addEventListener('keydown',key);
    document.exitPointerLock?.();document.body.append(root);select(0);
  });
}
