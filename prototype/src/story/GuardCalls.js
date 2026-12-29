// The guard rings. Nobody has to pick up.
//
// The first calls are 王世榮 at the desk, once an hour, so that somebody knows the player is still walking:
// he says who he is before anything else, he wants nothing, and for a minute after it nothing comes near.
// Later a voice like his rings as well. It does not say its name, and it asks where the player is. Whoever
// asks it for its name hears four knocks and the line goes dead; whoever tells it is no longer alone on that
// floor. It is the rule of the whole night: ask who it is first.
//
// Kept in runSave.calls: {c1:'asked'|'told'|'plain'|'missed', …}. The wording is docs/narrative-v3/shared.md 6.10.
import {IDENTITY_ROUTES} from './IdentityRoutes.js';

const call=(id,at,real,said,asked,told)=>Object.freeze({id,at,real,said:Object.freeze(said),asked:Object.freeze(asked),told:Object.freeze(told)});
export const CALL_TEXT=Object.freeze({
  ring:'電話響了。來電：警衛台。',pick:'接電話',ask:'先問他是誰',tell:'告訴他我在哪一樓',title:'電話　／　守則一',
  missed:'電話響到停了。',cut:'（掛斷了。）',who:'電話'
});
export const CALLS=Object.freeze([
  call('c1',.08,true,['「我是一樓王世榮。我每個鐘頭打一次，你接，我就知道你還在走。」'],
    ['「王世榮。問得好。今晚誰打給你，你都先問這一句。」'],['「不用跟我講你在哪。我看得到你那一層的燈。」']),
  call('c2',.30,true,['「我是一樓王世榮。你那一層剛剛有人走過去，不是你。你先站著，等他走。」'],
    ['「還是我，王世榮。你記得先問，很好。」'],['「不用講。你站著就好，我幫你看。」']),
  call('c3',.50,false,['「警衛台。你在哪一樓？」'],
    ['（沒有回答。話筒那一頭敲了四下。）'],['「好。你不要動。我上去找你。」']),
  call('c4',.66,true,['「我是一樓王世榮。有人打來不先講名字，那不是我。我每一次都先講。」'],
    ['「王世榮。你有問就好。」'],['「誰叫你先講的？快走，換一層。」']),
  call('c5',.84,false,['「警衛台。都在找你。你在哪一樓，我帶你回去。」'],
    ['（很久沒有聲音。然後是我自己的聲音：「你是誰？」）'],['「回床上等我。」'])
]);
export const callById=id=>CALLS.find(item=>item.id===id)||null;

const kept=run=>run?.calls&&typeof run.calls==='object'&&!Array.isArray(run.calls)?run.calls:{};
/** The call that is due, or null. A call whose hour has passed is not made up for. */
export function dueCall(manager){
  const run=manager?.runSave,route=IDENTITY_ROUTES[manager?.currentIdentity];
  if(!route||!run||run.runEnded||['M6','B2','M9'].includes(manager.currentRouteStep))return null;
  const far=route.indexOf(manager.currentRouteStep)/route.length,last=CALLS.filter(item=>far>=item.at).at(-1);
  return last&&!kept(run)[last.id]?last:null;
}
export function answerCall(manager,id,how){
  const item=callById(id),run=manager?.runSave;
  if(!item||!run||run.runEnded||kept(run)[id]||!['asked','told','missed'].includes(how))return null;
  run.calls={...kept(run),[id]:how};manager.save?.();
  return item[how]?.map(text=>({speaker:CALL_TEXT.who,text}))||[];
}
export const callAnswers=run=>kept(run);
/** What a call leaves behind: quiet after his, company after the other's when it was told where. */
export const callEffect=(id,how)=>{const item=callById(id);return how==='missed'||!item?'':item.real?'quiet':how==='told'?'found':'';};
export const heardFalseCall=run=>CALLS.some(item=>!item.real&&['asked','told'].includes(kept(run)[item.id]));
