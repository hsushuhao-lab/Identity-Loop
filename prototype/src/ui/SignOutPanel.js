// The M9 sign-out at the 316 terminal: tonight's notes on the left, the four
// people who signed in on the right, the B2 drafts in the drawer underneath.
// The rules and every line of text are in story/CaseNotes.js; the save is in
// core/IdentityManager.js. IdentityLoopPanel opens this inside its own root, so
// everything that checks for that panel still sees the sign-out as open.
import {
  CANDIDATES,CATEGORIES,DRAFTS,PLACES,SIGN_OUT_TEXT as TEXT,addScar,candidate,exhaustedPages,greetingFor,judgePins,judgePlaces,
  lastWrongName,notesFor,pinProblem,scratchedText,settledIdentities,shiftRound,stalkerScratches,wrongNamePages
} from '../story/CaseNotes.js';
import { soundManager } from '../audio/SoundManager.js';

const DRAG_START=8;      // px before a press becomes a drag
const DRAWER_PULL=24;    // px that open or close the drawer
const EMPTY_SLOT='＿＿';
const FOCUSABLE='button:not([disabled]),input:not([disabled]),[tabindex="0"]';

function el(tag,props={},...children){
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(props)){
    if(value==null||value===false)continue;
    if(key==='class')node.className=value;
    else if(key==='text')node.textContent=value;
    else if(key.startsWith('on'))node.addEventListener(key.slice(2),value);
    else node.setAttribute(key,value===true?'':value);
  }
  node.append(...children.filter(Boolean));
  return node;
}
function shuffled(items,random){
  const list=[...items];
  for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
  return list;
}

export class SignOutPanel{
  // onPass(identity): name and evidence hold; the caller commits and plays the ending.
  // onRefused(result): the wrong ending is already saved and its pages were read.
  constructor({manager,host,random=Math.random,onPass=()=>{},onRefused=()=>{},onDefer=()=>{}}){
    Object.assign(this,{manager,host,random,onPass,onRefused,onDefer});
    this.name=null;
    this.pins={hand:null,record:null,person:null};
    this.tab='hand';
    this.sheet=null;
    this.placed={};
    this.held=null;
    this.briefed=false;
    this.saidSame=false;
  }

  get round(){return shiftRound(this.manager);}
  get session(){return this.manager.runSave.signOut||={failedPins:0,placed:false};}
  get placing(){return this.round===4&&!this.session.placed;}

  open(){
    this.notes=notesFor(this.manager);
    this.root=el('section',{class:'sign-out',role:'dialog','aria-modal':'true','aria-labelledby':'so-title',tabindex:'-1'});
    this.root.addEventListener('keydown',event=>this.key(event));
    this.greeting=el('p',{class:'so-greeting'});
    this.status=el('p',{class:'so-status',role:'status','aria-live':'polite'});
    this.root.append(
      el('header',{class:'so-head'},
        el('div',{},el('h2',{id:'so-title',class:'il-title',text:TEXT.title}),el('p',{class:'so-sub',text:TEXT.sub})),
        this.greeting,
        this.briefButton=el('button',{type:'button',class:'il-btn so-brief-open',text:'說明',onclick:()=>this.openBrief()})),
      this.buildNotes(),this.buildPeople(),this.buildDesk(),this.buildPlaces(),...this.buildDrawer());
    this.host.replaceChildren(this.root);
    this.renderGreeting();
    this.renderNotes();
    this.renderPins();
    this.showStep();
  }

  // Round 4 puts the four people back first. The board follows.
  showStep(){
    this.root.dataset.step=this.placing?'places':'board';
    this.desk.append(this.status);
    if(this.placing){
      this.placeView.append(this.status);
      this.renderPlaces();
      this.focusFirst(this.placeView);
    }else if(!this.briefed)this.openBrief();
    else this.focusFirst(this.notesView);
  }

  // -------------------------------------------------------------------------
  // Left: tonight's notes

  buildNotes(){
    this.tabs=Object.fromEntries(CATEGORIES.map(({id,label})=>[id,el('button',{
      type:'button',role:'tab',class:'so-tab',id:'so-tab-'+id,'data-tab':id,'aria-controls':'so-notes-list',text:label,
      onclick:()=>{soundManager.playClick();this.showTab(id);}
    })]));
    const bar=el('div',{class:'so-tabs',role:'tablist','aria-label':TEXT.notesTitle},...Object.values(this.tabs));
    bar.addEventListener('keydown',event=>{
      const ids=CATEGORIES.map(c=>c.id),at=ids.indexOf(this.tab);
      const next=event.code==='ArrowRight'?at+1:event.code==='ArrowLeft'?at-1:event.code==='Home'?0:event.code==='End'?ids.length-1:null;
      if(next===null)return;
      event.preventDefault();
      this.showTab(ids[(next+ids.length)%ids.length]);
      this.tabs[this.tab].focus();
    });
    this.list=el('ul',{class:'so-list',id:'so-notes-list',role:'tabpanel'});
    return this.notesView=el('section',{class:'so-notes','aria-labelledby':'so-notes-title'},
      el('h3',{id:'so-notes-title',class:'il-title',text:TEXT.notesTitle}),bar,this.list);
  }

  showTab(id){
    this.tab=id;
    this.renderNotes();
    this.list.scrollTop=0;
  }

  renderNotes(){
    for(const [id,tab] of Object.entries(this.tabs)){
      tab.setAttribute('aria-selected',String(id===this.tab));
      tab.setAttribute('tabindex',id===this.tab?'0':'-1');
    }
    this.list.setAttribute('aria-labelledby','so-tab-'+this.tab);
    const notes=this.notes.filter(note=>note.cat===this.tab);
    this.list.replaceChildren(...notes.map(note=>{
      return el('li',{},el('button',{
        type:'button',class:'so-note','data-note':note.id,'data-scratched':note.scratched,
        'aria-disabled':note.scratched?'true':null,'aria-pressed':note.scratched?null:String(this.pins[note.cat]===note),
        onclick:()=>this.pin(note)
      },el('small',{text:note.source}),
        note.scratched?el('span',{},el('s',{text:scratchedText(note.text)}),el('span',{text:TEXT.scratched})):el('span',{text:note.text})));
    }));
    if(!notes.length)this.list.append(el('li',{class:'so-none',text:'這一頁沒有字。'}));
  }

  pin(note){
    if(note.scratched)return;
    soundManager.playClick();
    if(this.pins[note.cat]===note)this.pins[note.cat]=null;
    else if(pinProblem(note)==='COMMON'){
      this.pins[note.cat]=null;
      this.say('終端',TEXT.common);
      this.flash([note.cat]);
    }else{
      this.pins[note.cat]=note;
      this.say();
    }
    this.renderPins();
    for(const button of this.list.querySelectorAll('.so-note'))
      if(button.getAttribute('aria-pressed')!==null)button.setAttribute('aria-pressed',String(this.pins[note.cat]?.id===button.dataset.note));
    this.noticeSameName();
  }

  // -------------------------------------------------------------------------
  // Right: the four people, the three slots, the signature

  buildPeople(){
    // A new order every time the terminal is opened. Closed names look like the rest.
    const cards=shuffled(CANDIDATES,this.random).map(person=>el('label',{class:'so-card','data-person':person.identity},
      el('input',{type:'radio',name:'m9-name',value:person.identity,onchange:()=>this.choose(person.identity)}),
      el('b',{text:person.name}),el('span',{text:person.id})));
    return this.peopleView=el('section',{class:'so-people'},
      el('h3',{id:'so-people-title',class:'il-title',text:TEXT.peopleTitle}),
      el('div',{class:'so-cards',role:'radiogroup','aria-labelledby':'so-people-title'},...cards));
  }

  choose(identity){
    this.name=identity;
    soundManager.playClick();
    this.say();
    this.noticeSameName();
  }

  // Second shift: he has something to say about the name signed last time.
  noticeSameName(){
    if(this.saidSame||this.round!==2||!this.name||this.name!==lastWrongName(this.manager)||!CATEGORIES.every(c=>this.pins[c.id]))return;
    this.saidSame=true;
    this.say('他',TEXT.sameAsLast);
  }

  buildDesk(){
    this.slots=Object.fromEntries(CATEGORIES.map(({id,label})=>[id,el('button',{type:'button',class:'so-slot','data-slot':id,onclick:()=>this.pressSlot(id)},
      el('b',{text:label+'：'}),el('span'))]));
    return this.desk=el('section',{class:'so-desk'},
      el('div',{class:'so-slots'},...Object.values(this.slots)),
      el('div',{class:'so-actions'},
        el('button',{type:'button',class:'il-btn so-defer',text:TEXT.defer,onclick:()=>this.defer()}),
        this.signButton=el('button',{type:'button',class:'il-btn il-btn-danger so-sign',text:TEXT.sign,onclick:()=>this.trySign()})));
  }

  pressSlot(id){
    soundManager.playClick();
    if(this.pins[id]){this.pins[id]=null;this.say();this.renderPins();if(this.tab===id)this.renderNotes();return;}
    this.showTab(id);
    this.tabs[id].focus();
  }

  renderPins(){
    for(const {id,label} of CATEGORIES){
      const note=this.pins[id],slot=this.slots[id];
      slot.querySelector('span').textContent=note?note.text:EMPTY_SLOT;
      slot.dataset.filled=String(!!note);
      slot.setAttribute('aria-label',note?`${label}，已釘：${note.text}　按一下取下`:`${label}，還沒釘`);
      this.tabs[id].dataset.pinned=String(!!note);
    }
  }

  renderGreeting(){this.greeting.textContent=greetingFor(stalkerScratches(this.manager.runSave));}

  say(who=null,text='',scarred=false){
    this.status.dataset.who=who||'';
    this.status.replaceChildren(...(who?[el('b',{text:who}),el('span',{text})]:[]),...(scarred?[el('em',{text:'名牌多了一道刮痕'})]:[]));
  }

  flash(slots){
    for(const id of slots){
      const slot=this.slots[id];
      slot.classList.remove('so-flash');
      void slot.offsetWidth;
      slot.classList.add('so-flash');
    }
  }

  judge(){
    return judgePins({trueId:this.manager.currentIdentity,name:this.name,pins:this.pins,round:this.round,
      settled:settledIdentities(this.manager),failedPins:this.session.failedPins});
  }

  trySign(){
    soundManager.playClick();
    const answer=this.judge();
    if(['EMPTY','NO_NAME','COMMON'].includes(answer.code)){
      this.say('終端',answer.line);
      this.flash(answer.slots);
      return;
    }
    this.openConfirm();
  }

  sign(){
    if(this.done)return;
    const answer=this.judge();
    soundManager.playPaperSign?.();
    this.closeSheet();
    if(answer.code==='OK'){this.done=true;this.onPass(this.manager.currentIdentity);return;}
    if(answer.code==='WRONG_NAME'){this.finish(this.manager.commitM9(answer.signed),wrongNamePages(answer.signed,answer.settled));return;}
    this.session.failedPins=answer.failedPins;
    if(answer.scar)addScar(this.manager,'m9:'+answer.code);else this.manager.save();
    this.renderGreeting();
    if(answer.exhausted){this.finish(this.manager.failM9Evidence(),exhaustedPages(answer.line));return;}
    this.say('終端',answer.line,answer.scar);
    this.flash(answer.slots);
    this.slots[answer.slots[0]].focus();
  }

  // The shift is over and saved. The terminal answers one line per press.
  finish(result,pages){
    this.done=true;
    if(!result.ok)return;
    const lines=el('div',{class:'so-reply-lines',role:'log','aria-live':'polite'});
    let at=0;
    const next=()=>{
      if(at>=pages.length){this.onRefused(result);return;}
      const {who,text}=pages[at++];
      lines.append(el('p',{'data-who':who},el('b',{text:who}),el('span',{text})));
      lines.scrollTop=lines.scrollHeight;
      if(who==='終端')soundManager.playTerminalKey?.();
    };
    const go=el('button',{type:'button',class:'il-btn so-next',text:'繼續',onclick:next});
    this.openSheet('reply',el('div',{class:'so-reply',role:'alertdialog','aria-label':'終端'},lines,go),go);
    next();
  }

  defer(){
    soundManager.playClick();
    this.onDefer();
  }

  // -------------------------------------------------------------------------
  // Round 4: the four people at 02:17

  buildPlaces(){
    this.tags=Object.fromEntries(shuffled(CANDIDATES,this.random).map(person=>[person.key,el('button',{
      type:'button',class:'so-tag','data-tag':person.key,'aria-pressed':'false',text:person.name,onclick:()=>this.pressTag(person.key)
    })]));
    this.spots=Object.fromEntries(PLACES.map(place=>[place.id,el('button',{
      type:'button',class:'so-spot','data-place':place.id,onclick:()=>this.pressSpot(place.id)
    },el('span',{text:place.label}),el('b'))]));
    for(const [key,tag] of Object.entries(this.tags))this.dragFrom(tag,()=>key);
    for(const [id,spot] of Object.entries(this.spots))this.dragFrom(spot,()=>this.placed[id]);
    this.placeView=el('section',{class:'so-places','aria-labelledby':'so-place-title'},
      el('p',{id:'so-place-title',class:'so-ask',text:TEXT.placeAsk}),
      el('div',{class:'so-spots'},...Object.values(this.spots)),
      el('div',{class:'so-tray','data-tray':true,role:'group','aria-label':TEXT.peopleTitle},...Object.values(this.tags)),
      el('div',{class:'so-actions'},
        el('button',{type:'button',class:'il-btn so-defer',text:TEXT.defer,onclick:()=>this.defer()}),
        this.placeButton=el('button',{type:'button',class:'il-btn il-btn-primary so-place-done',text:'放好了',onclick:()=>this.checkPlaces()})));
    return this.placeView;
  }

  renderPlaces(){
    const used=Object.values(this.placed);
    for(const [key,tag] of Object.entries(this.tags)){
      tag.hidden=used.includes(key);
      tag.setAttribute('aria-pressed',String(this.held===key));
    }
    for(const {id,label} of PLACES){
      const who=candidate(this.placed[id]),spot=this.spots[id];
      spot.querySelector('b').textContent=who?.name||'';
      spot.dataset.filled=String(!!who);
      spot.setAttribute('aria-label',who?`${label}：${who.name}`:`${label}，還空著`);
    }
    this.placeView.dataset.holding=String(!!this.held);
    this.placeButton.disabled=!judgePlaces(this.placed).complete;
  }

  pressTag(key){
    if(this.skipClick)return;
    soundManager.playClick();
    this.held=this.held===key?null:key;
    this.renderPlaces();
  }

  pressSpot(id){
    if(this.skipClick)return;
    soundManager.playClick();
    if(this.held){this.place(this.held,id);return;}
    if(!this.placed[id])return;
    // Take the tag back in hand, ready for another place.
    this.held=this.placed[id];
    delete this.placed[id];
    this.renderPlaces();
    this.tags[this.held].focus();
  }

  place(key,id){
    for(const other of Object.keys(this.placed))if(this.placed[other]===key)delete this.placed[other];
    if(id)this.placed[id]=key;
    this.held=null;
    this.say();
    this.renderPlaces();
    (Object.values(this.tags).find(tag=>!tag.hidden)||this.placeButton).focus();
  }

  dragFrom(node,keyOf){
    let start=null,ghost=null;
    const over=event=>document.elementFromPoint(event.clientX,event.clientY);
    const end=event=>{
      if(!start)return;
      const {key}=start;start=null;
      if(!ghost)return;
      ghost.remove();ghost=null;
      node.classList.remove('so-lifted');
      for(const spot of Object.values(this.spots))spot.classList.remove('so-over');
      // The click that follows a drag is not a press.
      this.skipClick=true;setTimeout(()=>{this.skipClick=false;});
      if(event.type==='pointercancel'){this.renderPlaces();return;}
      soundManager.playClick();
      this.place(key,over(event)?.closest('[data-place]')?.dataset.place);
    };
    node.addEventListener('pointerdown',event=>{
      const key=keyOf();
      if(!key||event.button||start)return;
      start={key,x:event.clientX,y:event.clientY};
      node.setPointerCapture?.(event.pointerId);
    });
    node.addEventListener('pointermove',event=>{
      if(!start)return;
      if(!ghost){
        if(Math.hypot(event.clientX-start.x,event.clientY-start.y)<DRAG_START)return;
        ghost=el('div',{class:'so-tag so-ghost','aria-hidden':'true',text:candidate(start.key).name});
        this.root.append(ghost);
        node.classList.add('so-lifted');
      }
      ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';
      const target=over(event)?.closest('[data-place]');
      for(const spot of Object.values(this.spots))spot.classList.toggle('so-over',spot===target);
    });
    node.addEventListener('pointerup',end);
    node.addEventListener('pointercancel',end);
  }

  checkPlaces(){
    const {complete,ok}=judgePlaces(this.placed);
    if(!complete)return;
    if(ok){
      this.session.placed=true;
      this.manager.save();
      const go=el('button',{type:'button',class:'il-btn so-next',text:'繼續',onclick:()=>{this.closeSheet();this.showStep();}});
      this.openSheet('placed',el('div',{class:'so-sheet-card',role:'alertdialog','aria-labelledby':'so-placed'},
        el('p',{id:'so-placed',class:'so-inner',text:TEXT.placeRight}),el('div',{class:'so-actions'},go)),go);
      return;
    }
    addScar(this.manager,'m9:PLACES');
    this.placed={};this.held=null;
    this.renderGreeting();
    this.renderPlaces();
    this.say('他',TEXT.placeWrong,true);
    this.focusFirst(this.placeView.querySelector('.so-tray'));
  }

  // -------------------------------------------------------------------------
  // Drawer: the four drafts

  buildDrawer(){
    const line=(draft,text)=>{
      const [first,...rest]=text.split(draft.key==='丙'?'｜':'　');
      if(!rest.length)return el('li',{},el('span',{text}));
      return el('li',{},el('b',{text:first}),el('span',{},...rest.map(part=>el('i',{text:part}))));
    };
    const sheets=DRAFTS.map(draft=>el('article',{class:'so-draft','data-draft':draft.key},
      el('h4',{},el('b',{text:draft.key}),el('span',{text:draft.title})),
      el('ul',{},...draft.rows.map(text=>line(draft,text))),
      draft.foot&&el('footer',{text:draft.foot})));
    this.drawer=el('div',{class:'so-drawer',id:'so-drafts',role:'region','aria-label':TEXT.draftsTitle,tabindex:'0',hidden:true},...sheets);
    this.handle=el('button',{type:'button',class:'so-handle','aria-expanded':'false','aria-controls':'so-drafts',onclick:()=>{
      if(!this.skipClick)this.toggleDrawer();
    }},el('span',{text:TEXT.draftsTitle}));
    let from=null;
    this.handle.addEventListener('pointerdown',event=>{from=event.clientY;this.handle.setPointerCapture?.(event.pointerId);});
    this.handle.addEventListener('pointerup',event=>{
      const pulled=from===null?0:event.clientY-from;from=null;
      if(Math.abs(pulled)<DRAWER_PULL)return;
      this.skipClick=true;setTimeout(()=>{this.skipClick=false;});
      this.toggleDrawer(pulled<0);
    });
    this.handle.addEventListener('pointercancel',()=>{from=null;});
    return [this.drawer,this.handle];
  }

  toggleDrawer(open=this.drawer.hidden){
    if(open===!this.drawer.hidden)return;
    soundManager.playClick();
    this.drawer.hidden=!open;
    this.root.dataset.drawer=open?'open':'';
    this.handle.setAttribute('aria-expanded',String(open));
    if(open)this.drawer.focus({preventScroll:true});else this.handle.focus();
  }

  // -------------------------------------------------------------------------
  // Sheets and keyboard

  openBrief(){
    this.briefed=true;
    const close=el('button',{type:'button',class:'il-btn so-brief-close',text:'收起說明',onclick:()=>this.dismissSheet()});
    this.openSheet('brief',el('div',{class:'so-sheet-card',role:'dialog','aria-modal':'true','aria-label':'說明'},
      ...TEXT.brief.map(text=>el('p',{text})),el('div',{class:'so-actions'},close)),close,()=>this.focusFirst(this.notesView));
  }

  openConfirm(){
    const {name}=candidate(this.name);
    const sign=el('button',{type:'button',class:'il-btn il-btn-danger so-confirm',text:TEXT.sign,onclick:()=>this.sign()});
    const again=el('button',{type:'button',class:'il-btn so-again',text:TEXT.again,onclick:()=>this.dismissSheet()});
    this.openSheet('confirm',el('div',{class:'so-sheet-card so-oath',role:'alertdialog','aria-modal':'true','aria-labelledby':'so-oath'},
      el('div',{id:'so-oath'},...TEXT.confirm.map(text=>el('p',{text:text.replace('{姓名}',name)}))),
      el('div',{class:'so-actions'},
        el('button',{type:'button',class:'il-btn so-confirm-defer',text:TEXT.defer,onclick:()=>this.defer()}),again,sign)),
    // The signature cannot be taken back: the safe answer has the focus.
    again,()=>this.signButton.focus());
  }

  openSheet(kind,card,focus,onDismiss=null){
    this.closeSheet();
    if(!this.drawer.hidden)this.toggleDrawer(false);
    this.sheet={kind,onDismiss,node:el('div',{class:'so-sheet','data-sheet':kind},card)};
    for(const child of this.root.children)child.inert=true;
    this.root.append(this.sheet.node);
    focus.focus();
  }

  closeSheet(){
    if(!this.sheet)return;
    this.sheet.node.remove();
    this.sheet=null;
    for(const child of this.root.children)child.inert=false;
  }

  dismissSheet(){
    const {onDismiss}=this.sheet||{};
    soundManager.playClick();
    this.closeSheet();
    onDismiss?.();
  }

  // Escape goes back one layer. false: nothing was open on top of the board.
  back(){
    if(this.sheet){
      if(['brief','confirm'].includes(this.sheet.kind))this.dismissSheet();
      return true;
    }
    if(this.drawer&&!this.drawer.hidden){this.toggleDrawer(false);return true;}
    if(this.held){this.held=null;this.renderPlaces();return true;}
    return false;
  }

  key(event){
    if(event.code!=='Tab')return;
    const layer=this.sheet?.node||this.root;
    const stops=[...layer.querySelectorAll(FOCUSABLE)].filter(node=>node.getClientRects().length&&node.getAttribute('tabindex')!=='-1');
    if(!stops.length)return;
    const first=stops[0],last=stops.at(-1),at=document.activeElement;
    const leaving=!layer.contains(at)||at===layer||at===(event.shiftKey?first:last);
    if(!leaving)return;
    event.preventDefault();
    (event.shiftKey?last:first).focus();
  }

  focusFirst(view){(view?.querySelector('[role="tab"][tabindex="0"],.so-tag:not([hidden])')||this.root).focus();}
}
