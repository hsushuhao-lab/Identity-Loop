// Putting a paper down in front of somebody. A window over the conversation: the
// person and the sentence on one side, everything in hand on the other. The rules
// and every word are in story/Confrontation.js.
import {openClaim,present,tableFor,PATIENCE} from '../story/Confrontation.js';
import {picture} from './ItemBar.js';
import {soundManager} from '../audio/SoundManager.js';
import {gameState} from '../core/GameState.js';
import {anonymousNarrative} from '../story/IdentityPrivacy.js';
import './confrontation.css';

let live=null;
// Registered when the module loads, ahead of every window that also listens to the
// keyboard: while a paper is on the table, no key reaches the conversation behind it.
globalThis.window?.addEventListener?.('keydown',event=>{if(live)live.key(event);},true);

const cue=(name,...args)=>{try{soundManager[name]?.(...args);}catch{/* no audio: the words still change */}};
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const quote=text=>'「'+text.replace(/「/g,'『').replace(/」/g,'』')+'」';

/** The strip inside a conversation. Empty when there is nothing to take apart. */
export function mountConfrontation(host,manager,actor,{game=gameState,onDone}={}){
  host?.querySelector('.confront-strip')?.remove();
  if(!host||!manager||!actor)return false;
  const claim=openClaim(manager,actor,game);
  if(!claim)return false;
  const strip=el('div','confront-strip');
  strip.append(el('p','',quote(claim.claim)));
  const open=el('button');open.type='button';open.setAttribute('aria-keyshortcuts','C');open.dataset.confront=actor;
  open.append(el('kbd','','C'),'這句話對不上，拿出證物');
  open.onclick=event=>{
    event.stopPropagation();
    void confront({manager,actor,game}).then(result=>{
      mountConfrontation(host,manager,actor,{game,onDone});
      onDone?.(result);
    });
  };
  strip.onclick=event=>event.stopPropagation();
  strip.append(open);host.prepend(strip);
  return true;
}

/** Opens the table. Resolves to 'told', 'closed' or 'left'. */
export function confront({manager,actor,game=gameState}){
  const claim=openClaim(manager,actor,game);
  if(!claim||live)return Promise.resolve('left');
  document.exitPointerLock?.();
  const mask=text=>anonymousNarrative(text);
  const d=el('dialog','confront');d.setAttribute('aria-labelledby','confront-claim');
  const face=el('aside'),img=el('img');
  img.alt='';img.src=(import.meta.env?.BASE_URL||'./')+'assets/characters/witnesses/'+actor+'.webp';
  face.append(img,el('strong','',claim.name));
  const main=el('section'),said=el('blockquote');said.id='confront-claim';said.append(el('span','',quote(claim.claim)));
  const mood=el('div','confront-mood');mood.setAttribute('role','img');
  const line=el('p','confront-line');line.setAttribute('aria-live','polite');
  const table=el('div','confront-table');table.setAttribute('role','listbox');table.setAttribute('aria-label','手上的證物');
  const page=el('p','confront-page'),bar=el('footer');
  const act=el('button','confront-act'),leave=el('button','confront-leave');act.type=leave.type='button';
  bar.append(leave,act);main.append(said,mood,line,table,page,bar);d.append(face,main);
  let resolve,outcome='left',stage='pick',chosen=0,queue=[],left=PATIENCE-(manager.runSave.confront?.[actor]?.step===manager.currentRouteStep?manager.runSave.confront[actor].misses:0),note='';
  const proofs=tableFor(manager,actor,game);
  const label=(button,key,text)=>button.replaceChildren(el('kbd','',key),text);
  const patience=()=>{mood.setAttribute('aria-label','對方還願意聽');mood.replaceChildren(...Array.from({length:PATIENCE},(_,i)=>el('i',i<left?'on':'')));};
  const cards=proofs.map((proof,i)=>{
    const card=el('button');card.type='button';card.setAttribute('role','option');card.innerHTML=picture(proof.icon);
    card.append(el('span','',mask(proof.name)),el('small','',mask(proof.text).replace(/[「」\n]/g,'')));card.onclick=()=>{choose(i);};card.ondblclick=()=>{choose(i);show();};
    table.append(card);return card;
  });
  function choose(i){
    if(stage!=='pick')return;
    chosen=(i+cards.length)%cards.length;
    cards.forEach((card,k)=>{card.setAttribute('aria-selected',String(k===chosen));card.tabIndex=k===chosen?0:-1;});
    page.textContent=mask(proofs[chosen].text);
    cards[chosen].focus({preventScroll:true});cards[chosen].scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function pick(text){
    stage='pick';d.dataset.stage='pick';line.textContent=text;table.hidden=page.hidden=false;
    label(act,'E','把這張推過去');label(leave,'Esc','先不說');leave.hidden=false;
    patience();choose(chosen);
  }
  function show(){
    if(stage!=='pick')return;
    const result=present(manager,actor,proofs[chosen].id,game);
    if(!result)return close();
    table.hidden=page.hidden=true;leave.hidden=true;queue=result.lines.map(quote);
    d.dataset.stage=result.right?'right':'wrong';stage='talk';
    if(result.right){outcome='told';note=result.note;cue('playPaperSign');setTimeout(()=>cue('playDoorLockClack'),260);}
    else{left=result.left;patience();cue('playClick');if(!left)outcome='closed';}
    cards[chosen].disabled=!result.right;
    next();
  }
  function next(){
    if(queue.length){
      line.textContent=queue.shift();line.classList.remove('in');void line.offsetWidth;line.classList.add('in');
      label(act,'E',queue.length||outcome!=='left'&&stage!=='end'?'繼續':'再想想');act.focus({preventScroll:true});return;
    }
    if(stage==='end'||outcome==='closed')return close();
    if(outcome==='told'){
      stage='end';d.dataset.stage='note';line.textContent=note;label(act,'E','記下來');act.focus({preventScroll:true});return;
    }
    // Still listening. The one that did not work stays on the table, face down.
    if(cards.some(c=>!c.disabled))chosen=cards.findIndex((c,i)=>!c.disabled&&i>=chosen%cards.length)>=0?cards.findIndex((c,i)=>!c.disabled&&i>=chosen):cards.findIndex(c=>!c.disabled);
    pick('不是這張。要找的是跟這句話合不起來的那一張。');
  }
  function close(){if(d.open)d.close();}
  act.onclick=()=>stage==='pick'?show():next();
  leave.onclick=close;
  d.oncancel=event=>{event.preventDefault();if(stage==='pick')close();};
  const columns=()=>Math.max(1,Math.round(table.clientWidth/(cards[0]?.offsetWidth||table.clientWidth)));
  const key=event=>{
    if(event.ctrlKey||event.altKey||event.metaKey)return;
    event.stopImmediatePropagation();
    if(event.code==='Tab')return;
    event.preventDefault();
    if(event.repeat&&!event.code.startsWith('Arrow'))return;
    if(event.code==='Escape'||event.code==='KeyC'){if(stage==='pick')close();return;}
    if(['KeyE','Enter','NumpadEnter','Space'].includes(event.code)){
      if(event.code!=='KeyE'&&document.activeElement===leave)return close();
      act.click();return;
    }
    if(stage!=='pick')return;
    const step={ArrowRight:1,KeyD:1,ArrowLeft:-1,KeyA:-1,ArrowDown:columns(),KeyS:columns(),ArrowUp:-columns(),KeyW:-columns()}[event.code];
    if(step){
      let to=chosen;
      for(let n=0;n<cards.length;n++){to=(to+step+cards.length*9)%cards.length;if(!cards[to].disabled)break;}
      if(!cards[to].disabled)choose(to);
    }else if(/^[1-9]$/.test(event.key)&&cards[event.key-1]&&!cards[event.key-1].disabled)choose(event.key-1);
  };
  const done=new Promise(r=>{resolve=r;});
  d.onclose=()=>{live=null;d.remove();resolve(outcome);};
  document.body.append(d);d.showModal();live={key,d};
  pick('把一樣東西放到對方面前。');
  return done;
}

export function enableConfrontationKey(){
  globalThis.window?.addEventListener('keydown',event=>{
    if(live||event.code!=='KeyC'||event.repeat||event.ctrlKey||event.altKey||event.metaKey||event.target?.closest?.('input,textarea,select'))return;
    const button=[...document.querySelectorAll('[data-confront]')].find(b=>b.getClientRects().length);
    if(!button)return;
    event.preventDefault();event.stopImmediatePropagation();button.click();
  },true);
}
