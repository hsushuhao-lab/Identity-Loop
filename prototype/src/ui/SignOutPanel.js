// The M9 sign-out at the 316 terminal. On the left the slip with three parts: the player's
// name, put together from movable type; one note of each kind that together can only be the
// player; and the one thing tonight that does not add up, explained in a sentence with three
// gaps. On the right, whatever fits the field in hand. Nothing here says who is ruled out:
// the terminal answers a wrong slip with what does not fit, and the clock walks a minute.
// The rules and every line of text are in story/CaseNotes.js and story/OddPoints.js; the save
// is in core/IdentityManager.js. IdentityLoopPanel opens this inside its own root, so
// everything that checks for that panel still sees the sign-out as open.
import {
  CANDIDATES,CATEGORIES,DRAFTS,MAX_FAILED_PINS,NAME_TYPE,PLACES,SIGN_OUT_TEXT as TEXT,addScar,candidate,clockAt,exhaustedPages,greetingFor,
  judgePins,judgePlaces,offeredNotes,settledIdentities,shiftRound,stalkerScratches,wrongNamePages
} from '../story/CaseNotes.js';
import { GAPS,ODD_POINTS,asTerminal } from '../story/OddPoints.js';
import { heardBy } from '../story/Xiaoman.js';
import { ORDER_TEXT,orderAnswers,standing } from '../story/BedOrders.js';
import { verdictOf } from '../story/CoreDilemma.js';
import { soundManager } from '../audio/SoundManager.js';

const DRAG_START=8;      // px before a press becomes a drag
const EMPTY_SLOT='＿＿';
const FOCUSABLE='button:not([disabled]),input:not([disabled]),[tabindex="0"]';
const NAME_BOXES=['n0','n1','n2'];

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
  // onPass(identity): the slip holds; the caller commits and plays the ending.
  // onRefused(result): the wrong ending is already saved and its pages were read.
  constructor({manager,host,random=Math.random,onPass=()=>{},onRefused=()=>{},onDefer=()=>{}}){
    Object.assign(this,{manager,host,random,onPass,onRefused,onDefer});
    // What was filled in before stepping back from the terminal is still there tonight.
    const run=manager.runSave,kept=manager.signOutDraft?.run===run?manager.signOutDraft:null;
    this.draft=manager.signOutDraft=kept||{run,type:{},pins:{hand:null,record:null,person:null},why:{},held:false,briefed:false};
    this.sheet=null;
    this.placed={};
    this.held=null;
    this.field=null;
  }

  get round(){return shiftRound(this.manager);}
  get session(){return this.manager.runSave.signOut||={failedPins:0,placed:false};}
  get placing(){return this.round===4&&!this.session.placed;}
  get odd(){return ODD_POINTS[this.manager.currentIdentity];}
  get pins(){return this.draft.pins;}
  get name(){return NAME_BOXES.every(box=>this.draft.type[box])?NAME_BOXES.map(box=>this.draft.type[box]).join(''):'';}

  open(){
    this.notes=offeredNotes(this.manager);
    for(const cat of CATEGORIES)this.pins[cat.id]=this.notes.find(note=>note.id===this.pins[cat.id]?.id)||null;
    // A new order every time the terminal is opened.
    this.trays=Object.fromEntries([...NAME_BOXES.map((box,i)=>[box,shuffled(NAME_TYPE[i],this.random)]),...GAPS.map(gap=>[gap,shuffled(this.odd.gaps[gap].items,this.random)])]);
    this.root=el('section',{class:'sign-out',role:'dialog','aria-modal':'true','aria-labelledby':'so-title',tabindex:'-1'});
    this.root.addEventListener('keydown',event=>this.key(event));
    this.greeting=el('p',{class:'so-greeting'});
    this.clock=el('b',{class:'so-clock'});
    this.status=el('p',{class:'so-status',role:'status','aria-live':'polite'});
    this.root.append(
      el('header',{class:'so-head'},
        el('div',{},el('h2',{id:'so-title',class:'il-title',text:TEXT.title}),el('p',{class:'so-sub',text:TEXT.sub})),
        this.greeting,this.clock,
        this.briefButton=el('button',{type:'button',class:'il-btn so-brief-open',text:'說明',onclick:()=>this.openBrief()}),
        this.paperButton=el('button',{type:'button',class:'il-btn so-papers-open',text:TEXT.papers,onclick:()=>this.openPapers()})),
      this.buildSlip(),this.buildPick(),this.buildPlaces());
    this.host.replaceChildren(this.root);
    this.renderGreeting();
    this.renderSlip();
    this.select(this.nextEmpty()||'n0',{focus:false});
    this.showStep();
  }

  // Round 4 puts the four people back first. The slip follows.
  showStep(){
    this.root.dataset.step=this.placing?'places':'board';
    if(this.placing){
      this.placeView.append(this.status);
      this.renderPlaces();
      this.focusFirst(this.placeView);
      return;
    }
    this.sayHere.append(this.status);
    if(!this.draft.briefed)this.openBrief();
    else this.focusField();
  }

  // -------------------------------------------------------------------------
  // The slip

  buildSlip(){
    const box=(id,label)=>el('button',{type:'button',class:'so-box','data-box':id,'aria-label':label,onclick:()=>this.pressField(id)});
    this.boxes={};
    NAME_BOXES.forEach((id,i)=>{this.boxes[id]=box(id,TEXT.nameBoxes[i]);});
    for(const gap of GAPS)this.boxes[gap]=box(gap,this.odd.gaps[gap].label);
    this.slots=Object.fromEntries(CATEGORIES.map(({id,label})=>[id,el('button',{type:'button',class:'so-slot','data-slot':id,onclick:()=>this.pressField(id)},
      el('b',{text:label}),el('span'))]));
    const part=(id,...children)=>el('section',{class:'so-part','data-part':id},el('h3',{class:'il-title',text:TEXT.parts[id]}),...children);
    const [because,take,stop]=TEXT.because;
    this.parts={
      name:part('name',el('div',{class:'so-type'},...NAME_BOXES.map(id=>this.boxes[id]))),
      proof:part('proof',el('div',{class:'so-slots'},...Object.values(this.slots))),
      why:part('why',...this.odd.facts.map(fact=>el('p',{class:'so-fact',text:asTerminal(fact.text)})),el('p',{class:'so-ask',text:this.odd.ask}),
        el('p',{class:'so-because'},el('span',{text:because}),this.boxes.who,el('span',{text:take}),this.boxes.what,this.boxes.did,el('span',{text:stop})))
    };
    return this.slip=el('div',{class:'so-slip'},el('div',{class:'so-parts'},...Object.values(this.parts)),
      el('div',{class:'so-foot'},this.sayHere=el('div',{class:'so-say'}),el('div',{class:'so-actions'},
        el('button',{type:'button',class:'il-btn so-defer',text:TEXT.defer,onclick:()=>this.defer()}),
        this.signButton=el('button',{type:'button',class:'il-btn il-btn-danger so-sign',text:TEXT.sign,onclick:()=>this.trySign()}))));
  }

  get fields(){return [...NAME_BOXES,...CATEGORIES.map(cat=>cat.id),...GAPS];}
  valueOf(field){
    return NAME_BOXES.includes(field)?this.draft.type[field]:GAPS.includes(field)?this.draft.why[field]:this.pins[field]?.text;
  }
  /** The next field with nothing in it, looking on from here first. */
  nextEmpty(from=null){
    const list=this.fields,at=from?list.indexOf(from)+1:0;
    return [...list.slice(at),...list.slice(0,at)].find(field=>!this.valueOf(field)&&!(this.draft.held&&!GAPS.includes(field)))||null;
  }
  nodeOf(field){return this.boxes[field]||this.slots[field];}

  pressField(field){
    soundManager.playClick();
    if(this.draft.held&&!GAPS.includes(field))return;
    this.select(field,{focus:true,reveal:true});
  }

  renderSlip(){
    for(const [id,box] of Object.entries(this.boxes)){
      const value=this.valueOf(id);
      box.textContent=value||(NAME_BOXES.includes(id)?'':EMPTY_SLOT);
      box.dataset.filled=String(!!value);
      const label=NAME_BOXES.includes(id)?TEXT.nameBoxes[NAME_BOXES.indexOf(id)]:this.odd.gaps[id].label;
      box.setAttribute('aria-label',`${label}：${value||'還空著'}`);
    }
    for(const {id,label} of CATEGORIES){
      const note=this.pins[id],slot=this.slots[id];
      slot.querySelector('span').textContent=note?note.text:EMPTY_SLOT;
      slot.dataset.filled=String(!!note);
      slot.setAttribute('aria-label',note?`${label}：${note.text}`:`${label}，還空著`);
    }
    // Name and notes that were found right are stamped and stay as they are.
    for(const id of ['name','proof'])this.parts[id].dataset.held=String(this.draft.held);
    for(const field of [...NAME_BOXES,...CATEGORIES.map(cat=>cat.id)])this.nodeOf(field).setAttribute('aria-disabled',String(this.draft.held));
    this.clock.textContent=clockAt(this.session.failedPins);
  }

  // -------------------------------------------------------------------------
  // What fits the field in hand

  buildPick(){
    this.options=el('div',{class:'so-options'});
    this.pickTitle=el('h3',{id:'so-pick-title',class:'il-title'});
    return this.pick=el('section',{class:'so-pick','aria-labelledby':'so-pick-title'},this.pickTitle,this.options);
  }

  select(field,{focus=true,reveal=false}={}){
    this.field=field;
    for(const id of this.fields)this.nodeOf(id).setAttribute('aria-pressed',String(id===field));
    const cat=CATEGORIES.find(item=>item.id===field),value=this.valueOf(field);
    this.pick.dataset.kind=cat?'note':NAME_BOXES.includes(field)?'type':'words';
    if(cat){
      this.pickTitle.textContent=`${TEXT.notesTitle}・${cat.label}`;
      this.options.replaceChildren(...this.notes.filter(note=>note.cat===field).map(note=>el('button',{
        type:'button',class:'so-note','data-note':note.id,'aria-pressed':String(this.pins[field]===note),onclick:()=>this.put(note)
      },el('small',{text:note.source}),el('span',{text:note.text}))));
    }else{
      const name=NAME_BOXES.indexOf(field);
      this.pickTitle.textContent=name>=0?TEXT.nameBoxes[name]:this.odd.gaps[field].label;
      this.options.replaceChildren(...this.trays[field].map(text=>el('button',{
        type:'button',class:'so-tile','data-tile':text,'aria-pressed':String(value===text),text,onclick:()=>this.put(text)
      })));
    }
    this.options.scrollTop=0;
    if(reveal)this.nodeOf(field).scrollIntoView({block:'nearest'});
    if(focus)this.options.querySelector('[aria-pressed="true"],button')?.focus();
  }
  focusField(){(this.options.querySelector('[aria-pressed="true"],button')||this.root).focus();}

  put(value){
    const field=this.field;
    soundManager.playClick();
    if(NAME_BOXES.includes(field))this.draft.type[field]=value;
    else if(GAPS.includes(field))this.draft.why[field]=value;
    else this.pins[field]=value;
    this.say();
    this.renderSlip();
    // On to the next gap of the slip; when none is left, the pen.
    const next=this.nextEmpty(field);
    this.select(next||field,{reveal:!!next});
    if(!next)this.signButton.focus();
  }

  renderGreeting(){const run=this.manager.runSave;this.greeting.textContent=standing(run)>=3?ORDER_TEXT.patient:greetingFor(stalkerScratches(run));}

  say(who=null,text='',scarred=false){
    this.status.dataset.who=who||'';
    this.status.replaceChildren(...(who?[el('b',{text:who}),el('span',{text})]:[]),...(scarred?[el('em',{text:'名牌多了一道刮痕'})]:[]));
  }

  flash(fields){
    for(const id of fields){
      const node=this.nodeOf(id)||this.parts[id]?.querySelector('.so-type,.so-because');
      if(!node)continue;
      node.classList.remove('so-flash');
      void node.offsetWidth;
      node.classList.add('so-flash');
    }
  }

  judge(){
    return judgePins({trueId:this.manager.currentIdentity,name:this.name,pins:this.pins,why:this.draft.why,round:this.round,
      settled:settledIdentities(this.manager),failedPins:this.session.failedPins});
  }

  trySign(){
    if(this.done)return;
    soundManager.playClick();
    const answer=this.judge();
    if(answer.code==='OK'){this.say('終端',TEXT.proved);this.openConfirm();return;}
    if(answer.code==='EMPTY'){
      this.say('終端',answer.line);
      this.flash(this.fields.filter(field=>!this.valueOf(field)));
      this.select(this.nextEmpty(),{focus:false,reveal:true});
      return;
    }
    const counted=answer.failedPins>this.session.failedPins;
    this.session.failedPins=answer.failedPins;
    if(answer.held&&!this.draft.held)this.draft.held=true;
    if(answer.scar)addScar(this.manager,'m9:'+answer.code);else this.manager.save();
    this.renderGreeting();
    this.renderSlip();
    if(answer.exhausted){
      const wrong=answer.signed!==this.manager.currentIdentity;
      this.finish(wrong?this.manager.commitM9(answer.signed):this.manager.failM9Evidence(),
        wrong?wrongNamePages(answer.signed):exhaustedPages(answer.line));
      return;
    }
    const last=counted&&answer.failedPins===MAX_FAILED_PINS-1;
    this.say('終端',[answer.held?TEXT.held:'',answer.line,answer.hint,last?TEXT.lastChance:''].filter(Boolean).join(''),answer.scar);
    const fields=answer.gaps||answer.slots;
    this.flash(answer.slots);
    this.select(this.fields.find(field=>fields.includes(field)||(fields.includes('name')&&field==='n0')),{focus:false,reveal:true});
    this.status.scrollTop=0;
  }

  sign(){
    if(this.done)return;
    soundManager.playPaperSign?.();
    this.closeSheet();
    if(this.judge().code!=='OK')return;
    this.done=true;
    const pass=()=>this.onPass(this.manager.currentIdentity),run=this.manager.runSave;
    const verdict=verdictOf(this.manager),heard=[...(verdict?[{who:'內心',text:verdict}]:[]),...(Object.keys(orderAnswers(run)).length?[{who:'終端',text:ORDER_TEXT.cleared.replace('{姓名}',this.name)}]:[]),...heardBy(run,this.name)];
    // The shift answers its own question, the orders for the empty bed fall, and somebody promised to listen when it is said aloud.
    if(heard.length)this.readOut(heard,pass);else pass();
  }

  // The shift is over and saved. The terminal answers one line per press.
  finish(result,pages){
    this.done=true;
    if(!result.ok)return;
    this.readOut(pages,()=>this.onRefused(result));
  }
  readOut(pages,then){
    const lines=el('div',{class:'so-reply-lines',role:'log','aria-live':'polite'});
    let at=0;
    const next=()=>{
      if(at>=pages.length){then();return;}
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
    // What is right stays where it is.
    this.placed=Object.fromEntries(PLACES.filter(place=>candidate(this.placed[place.id])?.key===place.who).map(place=>[place.id,place.who]));this.held=null;
    this.renderPlaces();
    this.say('他',TEXT.placeWrong+TEXT.placeKept);
    this.focusFirst(this.placeView.querySelector('.so-tray'));
  }

  // -------------------------------------------------------------------------
  // Sheets and keyboard

  openBrief(){
    this.draft.briefed=true;
    const close=el('button',{type:'button',class:'il-btn so-brief-close',text:'收起說明',onclick:()=>this.dismissSheet()});
    this.openSheet('brief',el('div',{class:'so-sheet-card',role:'dialog','aria-modal':'true','aria-label':'說明'},
      ...TEXT.brief.map(text=>el('p',{text})),el('div',{class:'so-actions'},close)),close,()=>this.focusField());
  }

  // Who signed in tonight, and the four drafts from B2: card numbers on one side, names on the other.
  openPapers(){
    const close=el('button',{type:'button',class:'il-btn so-papers-close',text:'放回去',onclick:()=>this.dismissSheet()});
    this.openSheet('papers',el('div',{class:'so-sheet-card so-papers',role:'dialog','aria-modal':'true','aria-label':TEXT.papers},
      el('h3',{class:'il-title',text:TEXT.peopleTitle}),el('ul',{class:'so-roll'},...CANDIDATES.map(person=>el('li',{},el('b',{text:person.name}),el('span',{text:person.id})))),
      el('h3',{class:'il-title',text:TEXT.draftsTitle}),...DRAFTS.map(draft=>el('section',{class:'so-draft'},el('h4',{text:`${draft.key}　${draft.title}`}),
        el('ul',{},...draft.rows.map(text=>el('li',{text}))),draft.foot&&el('p',{text:draft.foot}))),
      el('div',{class:'so-actions'},close)),close,()=>this.focusField());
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
      if(['brief','papers','confirm'].includes(this.sheet.kind))this.dismissSheet();
      return true;
    }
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

  focusFirst(view){(view?.querySelector('.so-tag:not([hidden])')||this.root).focus();}
}
