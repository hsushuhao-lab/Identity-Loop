// An octave to play on (story/FourHands.js): the keys, with the numbers of the song on them, and whatever
// halves of the page have been found above. A to K, a finger or the mouse.
import {soundManager} from '../audio/SoundManager.js';
import {PIANO_TEXT,heardTune,sheetFor} from '../story/FourHands.js';

const WHITE=['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK'],BLACK=[[1,'KeyW'],[2,'KeyE'],[4,'KeyT'],[5,'KeyY'],[6,'KeyU']];
const el=(tag,props={},...children)=>{
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(props))if(key==='text')node.textContent=value;else if(key==='class')node.className=value;else if(key.startsWith('on'))node.addEventListener(key.slice(2),value);else node.setAttribute(key,value);
  node.append(...children);return node;
};
/** Resolves with 'first' or 'duet' when that has been played, or null when the player gets up. */
export function playPiano(which,manager){
  return new Promise(resolve=>{
    const text=PIANO_TEXT[which],played=[],nodes={};let over=false;
    const strike=(note,node)=>{
      if(over)return;
      soundManager.playPianoNote?.(note);node.classList.add('down');setTimeout(()=>node.classList.remove('down'),170);
      if(Number.isInteger(note)){played.push(note);const heard=heardTune(manager,played);if(heard){over=true;setTimeout(()=>close(heard),1100);}}
    };
    const key=(note,code,kind,label)=>{const node=nodes[code]=el('button',{type:'button',class:'piano-key '+kind,'aria-label':label,'data-note':String(note)},el('b',{text:kind==='white'?label:''}),el('small',{text:code.slice(3)}));
      node.addEventListener('pointerdown',event=>{event.preventDefault();strike(note,node);});node.addEventListener('click',event=>{if(!event.detail)strike(note,node);});return node;};
    const board=el('div',{class:'piano-board'},...WHITE.map((code,i)=>key(i+1,code,'white',i===7?'i':String(i+1))),...BLACK.map(([after,code])=>{const node=key(after+.5,code,'black',after+' 和 '+(after+1)+' 之間的黑鍵');node.style.setProperty('--after',after);return node;}));
    const root=el('div',{class:'modal-overlay active',id:'piano-keys',role:'dialog','aria-modal':'true','aria-label':text.title},el('section',{},
      el('h2',{class:'il-title',text:text.title}),el('p',{text:text.plate}),el('div',{class:'piano-sheet'},...sheetFor(manager?.runSave,which).map(line=>el('p',{text:line}))),board,
      el('footer',{},el('small',{text:PIANO_TEXT.hint}),el('button',{type:'button',class:'il-btn piano-close',text:PIANO_TEXT.close,onclick:()=>close(null)}))));
    const down=event=>{
      event.stopPropagation();
      if(event.code==='Escape'){event.preventDefault();close(null);return;}
      if(nodes[event.code]&&!event.ctrlKey&&!event.metaKey&&!event.altKey){event.preventDefault();if(!event.repeat)nodes[event.code].dispatchEvent(new PointerEvent('pointerdown',{cancelable:true}));}
    };
    function close(value){if(!root.isConnected)return;over=true;root.remove();document.removeEventListener('keydown',down,true);resolve(value);}
    document.addEventListener('keydown',down,true);document.exitPointerLock?.();document.body.append(root);root.querySelector('.piano-close').focus({preventScroll:true});
  });
}
