// The M9 sign-out at the 316 terminal: two questions, one press each, and a signature.
// 「02:17，你在哪裡？」 has four places; the one that is the player's answers with the player's
// name, which nobody has to spell or to pick from a list. Then the one thing tonight that does
// not add up, with three reasons to choose from. Beside both lie three notes of tonight, put
// there by themselves. A wrong answer is crossed out and told what speaks against it; nothing
// else is lost and nothing has to be done twice. Whoever insists on somebody else's place can
// sign that name: that is the wrong ending, and it can be taken back (IdentityManager.reopenSignOut).
// The rules and every line of text are in story/CaseNotes.js and story/OddPoints.js; the save
// is in core/IdentityManager.js. IdentityLoopPanel opens this inside its own root, so
// everything that checks for that panel still sees the sign-out as open.
import {CANDIDATES,DRAFTS,PLACES,SIGN_OUT_TEXT as TEXT,candidate,clockAt,greetingFor,judgePlace,proofNotes,settledIdentities,shiftRound,stalkerScratches,wrongNamePages} from '../story/CaseNotes.js';
import {ODD_POINTS,asTerminal,judgeWhy} from '../story/OddPoints.js';
import { heardBy } from '../story/Xiaoman.js';
import { EXTRA_TEXT, crossedPlace } from '../story/OneTooMany.js';
import { signOutLines } from '../story/YellowTags.js';
import { ORDER_TEXT,orderAnswers,standing } from '../story/BedOrders.js';
import { verdictOf } from '../story/CoreDilemma.js';
import { soundManager } from '../audio/SoundManager.js';

const FOCUSABLE='button:not([disabled]),[tabindex="0"]';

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
    // What was answered before stepping back from the terminal is still answered tonight.
    const run=manager.runSave,kept=manager.signOutDraft?.run===run?manager.signOutDraft:null;
    this.draft=manager.signOutDraft=kept||{run,crossed:[],why:null,order:null};
    this.sheet=null;
  }

  get session(){return this.manager.runSave.signOut||={failedPins:0,placed:false};}
  get odd(){return ODD_POINTS[this.manager.currentIdentity];}
  get me(){return candidate(this.manager.currentIdentity);}
  get step(){return !this.session.placed?'where':!this.draft.why?'why':'sign';}

  open(){
    this.proof=proofNotes(this.manager);
    // The places stand as they stood that night; the reasons in another order every shift.
    this.draft.order||=shuffled(this.odd.answers.map(answer=>answer.text),this.random);
    this.root=el('section',{class:'sign-out',role:'dialog','aria-modal':'true','aria-labelledby':'so-title',tabindex:'-1'});
    this.root.addEventListener('keydown',event=>this.key(event));
    this.clock=el('b',{class:'so-clock'});
    this.status=el('p',{class:'so-status',role:'status','aria-live':'polite'});
    this.options=el('div',{class:'so-options'});
    this.ask=el('h3',{id:'so-ask',class:'so-ask'});
    this.facts=el('div',{class:'so-facts'});
    this.slip=el('dl',{class:'so-slip'});
    this.insist=el('button',{type:'button',class:'il-btn so-insist',text:TEXT.insist,hidden:true,onclick:()=>this.openWrong()});
    this.signButton=el('button',{type:'button',class:'il-btn il-btn-danger so-sign',text:TEXT.sign,onclick:()=>this.openConfirm()});
    this.root.append(
      el('header',{class:'so-head'},
        el('div',{},el('h2',{id:'so-title',class:'il-title',text:TEXT.title}),el('p',{class:'so-sub',text:TEXT.sub})),
        this.greeting=el('p',{class:'so-greeting'}),this.clock),
      el('section',{class:'so-question','aria-labelledby':'so-ask'},this.slip,this.facts,this.ask,this.options,this.status,
        el('div',{class:'so-actions'},this.insist,el('button',{type:'button',class:'il-btn so-defer',text:TEXT.defer,onclick:()=>this.defer()}),this.signButton)),
      el('aside',{class:'so-proof','aria-label':TEXT.proofTitle},el('h3',{class:'il-title',text:TEXT.proofTitle}),
        ...this.proof.map(note=>el('p',{class:'so-note','data-note':note.id},el('small',{text:note.source}),el('span',{text:note.text}))),
        el('button',{type:'button',class:'il-btn so-papers-open',text:TEXT.papers,onclick:()=>this.openPapers()})));
    this.host.replaceChildren(this.root);
    this.render();
  }

  // -------------------------------------------------------------------------

  render({focus=true}={}){
    const {step}=this,run=this.manager.runSave;
    this.root.dataset.step=step;
    this.greeting.textContent=standing(run)>=3?ORDER_TEXT.patient:greetingFor(stalkerScratches(run));
    this.clock.textContent=clockAt(this.session.failedPins);
    // What is settled stands on the slip.
    const lines=[];
    if(step!=='where'){lines.push([TEXT.slip.where,PLACES.find(place=>place.who===this.me.key).label],[TEXT.slip.name,this.me.name]);}
    if(step==='sign')lines.push([TEXT.slip.why,this.draft.why]);
    this.slip.replaceChildren(...lines.flatMap(([label,value])=>[el('dt',{text:label}),el('dd',{text:value,'data-field':label})]));
    this.slip.hidden=!lines.length;
    this.facts.replaceChildren(...(step==='why'?this.odd.facts.map(fact=>el('p',{class:'so-fact',text:asTerminal(fact.text)})):[]));
    this.ask.textContent=step==='where'?TEXT.where:step==='why'?this.odd.ask:'';
    this.ask.hidden=step==='sign';
    this.options.replaceChildren(...(step==='where'?PLACES.map(place=>this.placeButton(place)):step==='why'?this.draft.order.map(text=>this.whyButton(text)):[]));
    this.insist.hidden=true;this.signButton.hidden=step!=='sign';
    if(focus)this.focusStep();
  }
  focusStep(){(this.step==='sign'?this.signButton:this.options.querySelector('button:not([disabled])')||this.root).focus();}

  choice(kind,value,label,{crossed=false,note='',said='',onclick}){
    return el('button',{type:'button',class:'so-choice','data-kind':kind,'data-value':value,disabled:crossed,onclick},el('span',{text:label}),(note||said)&&el('small',{text:note||said}));
  }
  placeButton(place){
    const person=candidate(place.who),closed=person!==this.me&&settledIdentities(this.manager).includes(person.identity);
    // Somebody has written that before, and it came back (story/OneTooMany.js).
    const returned=crossedPlace(this.manager)===place.id;
    return this.choice('where',place.id,place.label,{crossed:closed||this.draft.crossed.includes(place.id)||returned,note:closed?`${person.name}　${TEXT.closed}`:'',said:returned?EXTRA_TEXT.crossed:'',onclick:()=>this.answerWhere(place.id)});
  }
  whyButton(text){return this.choice('why',text,text,{crossed:this.draft.crossed.includes(text),onclick:()=>this.answerWhy(text)});}

  say(who=null,text=''){
    this.status.dataset.who=who||'';
    this.status.replaceChildren(...(who?[el('b',{text:who}),el('span',{text})]:[]));
  }
  /** One wrong answer: it is crossed out, a minute goes by, and the terminal says what speaks against it. */
  refuse(value,line,note=null){
    this.draft.crossed.push(value);
    this.session.failedPins=Math.min(3,(this.session.failedPins||0)+1);
    this.manager.save();
    this.render({focus:false});
    this.say('終端',line);
    for(const card of this.root.querySelectorAll('.so-note')){
      card.classList.remove('so-flash');
      if(card.dataset.note!==note?.id)continue;
      void card.offsetWidth;card.classList.add('so-flash');card.scrollIntoView({block:'nearest'});
    }
    this.focusStep();
  }

  answerWhere(place){
    if(this.done||this.step!=='where')return;
    soundManager.playClick();
    const answer=judgePlace({trueId:this.manager.currentIdentity,place,proof:this.proof,settled:settledIdentities(this.manager)});
    if(!answer.ok){
      this.wrong=answer;
      this.refuse(place,answer.line,answer.against);
      this.insist.hidden=false;
      return;
    }
    this.wrong=null;
    this.session.placed=true;this.manager.save();
    soundManager.playTerminalKey?.();
    this.render({focus:false});
    this.say('終端',answer.line+(shiftRound(this.manager)===4?TEXT.allFour.replace('我','你'):''));
    this.focusStep();
  }
  answerWhy(text){
    if(this.done||this.step!=='why')return;
    soundManager.playClick();
    const answer=judgeWhy(this.manager.currentIdentity,text);
    if(!answer.ok){this.refuse(text,answer.line);return;}
    this.draft.why=text;
    this.render({focus:false});
    this.say('終端',TEXT.proved);
    this.openConfirm();
  }

  // -------------------------------------------------------------------------
  // The signature

  openConfirm(){
    this.oath(TEXT.confirm.map(text=>text.replace('{姓名}',this.me.name).replace('{原因}',this.draft.why)),()=>this.sign());
  }
  /** The player insists on a place that is somebody else's. */
  openWrong(){
    const {person,against}=this.wrong||{};if(!person)return;
    const [name,,last]=TEXT.confirm;
    this.oath([name.replace('{姓名}',person.name),...(against?[TEXT.against.replace('{來源}',against.source)]:[]),last],()=>this.signWrong(person));
  }
  oath(lines,sign){
    const go=el('button',{type:'button',class:'il-btn il-btn-danger so-confirm',text:TEXT.sign,onclick:sign});
    const again=el('button',{type:'button',class:'il-btn so-again',text:TEXT.again,onclick:()=>this.dismissSheet()});
    this.openSheet('confirm',el('div',{class:'so-sheet-card so-oath',role:'alertdialog','aria-modal':'true','aria-labelledby':'so-oath'},
      el('div',{id:'so-oath'},...lines.map(text=>el('p',{text}))),el('div',{class:'so-actions'},again,go)),
    // The signature cannot be taken back by accident: the safe answer has the focus.
    again,()=>this.focusStep());
  }

  sign(){
    if(this.done||this.step!=='sign')return;
    soundManager.playPaperSign?.();
    this.closeSheet();
    this.done=true;
    const pass=()=>this.onPass(this.manager.currentIdentity),run=this.manager.runSave;
    const verdict=verdictOf(this.manager),heard=[...(verdict?[{who:'內心',text:verdict}]:[]),...(Object.keys(orderAnswers(run)).length?[{who:'終端',text:ORDER_TEXT.cleared.replace('{姓名}',this.me.name)}]:[]),...heardBy(run,this.me.name),...signOutLines(this.manager)];
    // The shift answers its own question, the orders for the empty bed fall, and somebody promised to listen when it is said aloud.
    if(heard.length)this.readOut(heard,pass);else pass();
  }
  // Somebody else's name: the shift is over and saved. The terminal answers one line per press.
  signWrong(person){
    if(this.done)return;
    soundManager.playPaperSign?.();
    this.closeSheet();
    const result=this.manager.commitM9(person.identity);
    this.done=true;
    if(result.ok)this.readOut(wrongNamePages(person.identity),()=>this.onRefused(result));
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
  // Sheets and keyboard

  // Who signed in tonight, and the four drafts from B2. Nobody needs them to answer; they can be read again.
  openPapers(){
    const close=el('button',{type:'button',class:'il-btn so-papers-close',text:'放回去',onclick:()=>this.dismissSheet()});
    this.openSheet('papers',el('div',{class:'so-sheet-card so-papers',role:'dialog','aria-modal':'true','aria-label':TEXT.papers},
      el('h3',{class:'il-title',text:TEXT.peopleTitle}),el('ul',{class:'so-roll'},...CANDIDATES.map(person=>el('li',{},el('b',{text:person.name}),el('span',{text:person.id})))),
      el('h3',{class:'il-title',text:TEXT.draftsTitle}),...DRAFTS.map(draft=>el('section',{class:'so-draft'},el('h4',{text:`${draft.key}　${draft.title}`}),
        el('ul',{},...draft.rows.map(text=>el('li',{text}))),draft.foot&&el('p',{text:draft.foot}))),
      el('div',{class:'so-actions'},close)),close,()=>this.focusStep());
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

  // Escape goes back one layer. false: nothing was open on top of the questions.
  back(){
    if(!this.sheet)return false;
    if(['papers','confirm'].includes(this.sheet.kind))this.dismissSheet();
    return true;
  }

  key(event){
    // 1 to 4 answer, as they do in every other choice.
    if(!this.sheet&&/^[1-4]$/.test(event.key)&&!event.repeat&&!event.ctrlKey&&!event.altKey&&!event.metaKey){
      const choice=this.options.querySelectorAll('.so-choice')[Number(event.key)-1];
      if(choice&&!choice.disabled){event.preventDefault();event.stopPropagation();choice.click();}
      return;
    }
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
}
