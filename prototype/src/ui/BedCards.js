// Four name cards and four beds (story/UpperFloors.js). Tap a card, tap a bed; what has been seen at a bed
// stands beside it, what has not is said to be missing. Nobody loses anything by being wrong.
import {soundManager} from '../audio/SoundManager.js';
import {BEDS,BED_SIGNS,FIND_BY_ID,SURNAMES,UPPER_TEXT,judgeBeds,upperState} from '../story/UpperFloors.js';

const TEXT=UPPER_TEXT.box;
const el=(tag,props={},...children)=>{
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(props))if(key==='text')node.textContent=value;else if(key==='class')node.className=value;else if(key.startsWith('on'))node.addEventListener(key.slice(2),value);else node.setAttribute(key,value);
  node.append(...children);return node;
};
/** Resolves true when all four are right, false when the lid is closed again. */
export function placeCards(manager){
  return new Promise(resolve=>{
    const state=upperState(manager?.runSave),seen=new Set(manager?state.beds:BEDS),cards={...(manager?.upperCards||{})};let held=null;
    const status=el('p',{class:'bc-status',role:'status','aria-live':'polite'});
    const tray=el('div',{class:'bc-tray'},...['LU','JIAN','TU','LIAN'].map(id=>el('button',{type:'button',class:'bc-card','data-card':id,'aria-pressed':'false',text:SURNAMES[id],onclick:()=>{soundManager.playClick?.();held=held===id?null:id;draw();}})));
    const rows=BEDS.map(id=>{
      const spot=el('b',{class:'bc-slot'}),row=el('button',{type:'button',class:'bc-bed','data-bed':id,onclick:()=>{
        if(!held){if(cards[id]){soundManager.playPaperSign?.();held=cards[id];delete cards[id];draw();}return;}
        for(const bed of BEDS)if(cards[bed]===held)delete cards[bed];cards[id]=held;held=null;soundManager.playPaperSign?.();status.textContent='';draw();
      }},spot,el('span',{text:seen.has(id)?BED_SIGNS[id].see:TEXT.unseen}));
      row.dataset.seen=String(seen.has(id));return {id,row,spot};
    });
    const rules=state.finds.includes('rules')||!manager?el('div',{class:'bc-rules'},...FIND_BY_ID.rules.pages.join('\n').split('\n').filter(line=>/^[一二三四]、/.test(line)).map(line=>el('p',{text:line}))):el('p',{class:'bc-rules',text:UPPER_TEXT.leads.rules+'。'+TEXT.where});
    const root=el('div',{class:'modal-overlay active',id:'bed-cards',role:'dialog','aria-modal':'true','aria-label':TEXT.title},el('section',{},
      el('h2',{class:'il-title',text:TEXT.title}),el('p',{text:TEXT.lead}),rules,el('p',{class:'bc-ask',text:TEXT.ask}),tray,el('div',{class:'bc-beds'},...rows.map(r=>r.row)),status,
      el('footer',{},el('button',{type:'button',class:'il-btn bc-leave',text:TEXT.leave,onclick:()=>close(false)}),el('button',{type:'button',class:'il-btn bc-done',text:TEXT.done,onclick:()=>{
        const said=judgeBeds(cards);if(said.ok){close(true);return;}soundManager.playDoorLockClack?.();status.textContent=said.line;}}))));
    function draw(){
      for(const card of tray.children){const id=card.dataset.card;card.setAttribute('aria-pressed',String(held===id));card.dataset.placed=String(Object.values(cards).includes(id));}
      for(const {id,row,spot} of rows){spot.textContent=cards[id]?SURNAMES[cards[id]]:'　';row.dataset.card=cards[id]||'';row.setAttribute('aria-label',(cards[id]?SURNAMES[cards[id]]:TEXT.none)+'，'+row.lastChild.textContent);}
    }
    const down=event=>{event.stopPropagation();if(event.code==='Escape'){event.preventDefault();close(false);}};
    function close(value){if(!root.isConnected)return;if(manager)manager.upperCards={...cards};root.remove();document.removeEventListener('keydown',down,true);resolve(value);}
    document.addEventListener('keydown',down,true);document.exitPointerLock?.();document.body.append(root);draw();tray.firstChild.focus({preventScroll:true});
  });
}
