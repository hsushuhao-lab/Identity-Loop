// What 04:09 will ask, and how much of it the player knows. The task panel keeps the short form in
// sight, the card between two questions repeats it, and the notebook opens on the long one. The
// notes take care of themselves; it never says where the player was, and never whose name it is.
// The wording is docs/narrative-v3/shared.md 1.0.
import {CATEGORIES,candidate,notesFor,pinProblem} from './CaseNotes.js';
import {oddSoFar} from './OddPoints.js';
import {IDENTITY_ROUTES} from './IdentityRoutes.js';

export const STATUS_TEXT=Object.freeze({
  title:'04:09 要問我的兩件事',lacking:'04:09 以前要弄清楚',ready:'兩件都清楚了。到 316 簽退。',
  name:'02:17 我在哪裡',proof:'我記下的',odd:'說不通的事',
  nameEarly:'那一晚有四個醫師，四個地方。我是其中一個。',nameLate:'我站過那裡，看過那一分鐘。終端機會問。',
  proofSome:'記下的會自己帶去：{條數}。',proofAll:'都會自己帶去，不必挑。',
  oddNone:'還沒有。遇到兩件對不起來的事，先記著。',oddOne:'先記著，等另一半。',reasonOpen:'原因還沒找到。',reasonSeen:'原因我已經看過了，就在今晚的筆記裡。',
  lackOdd:'一件說不通的事',lackReason:'說不通的事的原因'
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
