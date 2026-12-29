// RuleSlip.js - a slip of the sheet of 316 slides in when one of its rules has been put to the test: which one, whether it was
// kept, what came of it, and why there is such a rule. It takes no key and stops nothing. The words are in story/DutyRules.js.
import {DUTY_TEXT,NUMERAL,dutyNews,dutyRelief} from '../story/DutyRules.js';

const LONG=9,SHORT=5,GAP=1.2;
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;};
function slip(kind,...parts){
  document.getElementById('rule-slip')?.remove();
  const root=el('aside',kind);root.id='rule-slip';root.setAttribute('role','status');root.append(...parts);document.body.append(root);return root;
}
/** manager: the shift. Returns tick(dt, calm): calm while nobody is speaking, ringing or running after him. */
export function ruleWatch(manager,{sound=null}={}){
  let left=0,wait=1.5,shown=null;
  const hide=()=>{shown?.remove();shown=null;};
  return (dt,calm)=>{
    if(shown){if((left-=dt)<=0||manager.runSave?.runEnded)hide();else return;}
    if(!calm){wait=GAP;return;}
    if((wait-=dt)>0)return;wait=GAP;
    const news=dutyNews(manager);
    if(news){
      const {n,rule,state,whole}=news,head=el('header','',`${DUTY_TEXT.head}　${NUMERAL[n]}`);head.append(el('b','',DUTY_TEXT[state]));
      shown=slip(state,head,el('strong','',rule.title),el('p','',rule[state]),el('q','',rule.why),...(whole?[el('p','whole',DUTY_TEXT.whole)]:[]));left=whole?LONG+4:LONG;sound?.playPaperSign?.();return;
    }
    const spent=dutyRelief(manager);
    if(spent){shown=slip('relief',el('p','',DUTY_TEXT.relief.replace('{條}',NUMERAL[spent])));left=SHORT;sound?.playPaperSign?.();}
  };
}
