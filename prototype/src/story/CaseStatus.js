// What 04:09 will ask for, and how much of it the player has. The task panel keeps the short
// form in sight, the card between two questions repeats it, and the notebook opens on the long
// one. It says how many notes will do, never which ones, and never whose name it is.
// The wording is docs/narrative-v3/shared.md 1.0.
import {CATEGORIES,candidate,notesFor,pinProblem} from './CaseNotes.js';
import {oddSoFar} from './OddPoints.js';
import {IDENTITY_ROUTES} from './IdentityRoutes.js';

export const STATUS_TEXT=Object.freeze({
  title:'04:09 要交的三樣',lacking:'04:09 以前還缺',ready:'三樣都有了。到 316 簽退。',
  name:'我的名字',proof:'佐證',odd:'說不通的事',
  nameEarly:'今晚簽到的醫師有四個，我是其中一個。',nameLate:'底稿上有卡號，簽到簿上有員編。兩邊對一對，就知道我是誰。',
  proofSome:'能用的：{條數}。',proofAll:'三類都有了。三條放在一起，要只剩我一個。',
  oddNone:'還沒有。遇到兩件對不起來的事，先記著。',oddOne:'先記著，等另一半。',reasonOpen:'原因還沒找到。',reasonSeen:'原因我已經看過了，就在今晚的筆記裡。',
  lackNotes:'佐證（{類}）',lackOdd:'一件說不通的事',lackReason:'說不通的事的原因'
});

/** {rows:[{label,lines,done}], lacking:[…]} or null outside a shift. */
export function caseStatus(manager){
  const identity=manager?.currentIdentity,route=IDENTITY_ROUTES[identity],self=candidate(identity)?.key;
  if(!route||!manager.runSave||manager.runSave.runEnded||!manager.currentRouteStep)return null;
  const T=STATUS_TEXT,drafts=route.indexOf(manager.currentRouteStep)>route.indexOf('B2');
  const usable=notesFor(manager).filter(note=>!pinProblem(note)&&note.fits.includes(self));
  const count=CATEGORIES.map(({id,label})=>({label,n:usable.filter(note=>note.cat===id).length})),bare=count.filter(c=>!c.n);
  const odd=oddSoFar(manager),lacking=[];
  if(!drafts)lacking.push(T.name);
  if(bare.length)lacking.push(T.lackNotes.replace('{類}',bare.map(c=>c.label).join('、')));
  if(odd.facts.length<2)lacking.push(T.lackOdd);else if(!odd.reason)lacking.push(T.lackReason);
  return {lacking,rows:[
    {label:T.name,lines:[drafts?T.nameLate:T.nameEarly],done:drafts},
    {label:T.proof,lines:[bare.length?T.proofSome.replace('{條數}',count.map(c=>`${c.label} ${c.n} 條`).join('、')):T.proofAll],done:!bare.length},
    {label:T.odd,lines:odd.facts.length?[...odd.facts,odd.ask||T.oddOne,...(odd.ask?[odd.reason?T.reasonSeen:T.reasonOpen]:[])]:[T.oddNone],done:odd.reason}
  ]};
}
/** One line for the panel and the card. */
export function lackingLine(manager){
  const status=caseStatus(manager);
  return status?status.lacking.length?status.lacking.join('、'):STATUS_TEXT.ready:'';
}
