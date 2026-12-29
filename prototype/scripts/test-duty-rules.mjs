// The sheet on the wall of 316: five rules, each about a thing that really happens in the night, and what comes of keeping them.
// node scripts/test-duty-rules.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {DUTY,DUTY_TEXT,NUMERAL,dutyEnding,dutyNews,dutyOf,dutyRelief,dutyState,dutyTag,dutyTally} from '../src/story/DutyRules.js';
import {CALLS,CALL_TEXT,answerCall} from '../src/story/GuardCalls.js';
import {ORDERS,ORDER_TEXT,answerOrder,closeLate} from '../src/story/BedOrders.js';
import {EXTRA_TEXT,keepExtra} from '../src/story/OneTooMany.js';
import {noteRule,resolveMark,legendLead,rulesByMark} from '../src/story/HospitalRules.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {IDENTITY_ROUTES} from '../src/story/IdentityRoutes.js';
import {stalkerScratches} from '../src/story/BadgeScars.js';
import {dutyPaper} from '../src/ui/ShiftSheet.js';
import {ruleWatch} from '../src/ui/RuleSlip.js';
import {violations} from '../src/story/ShiftWarning.js';
import {BeatPlayer} from '../src/story/BeatPlayer.js';

const doc=readFileSync(new URL('../../docs/narrative-v3/shared.md',import.meta.url),'utf8'),section=doc.slice(doc.indexOf('### 6.16'),doc.indexOf('\n## 7'));
const shift=(role='ZHANG')=>IdentityManager.createForTest(role),at=(m,far)=>{m.runSave.currentRouteStep=Math.ceil(far*IDENTITY_ROUTES[m.currentIdentity].length);return m;};
// ---- the paper --------------------------------------------------------------------------------------------------------------
assert.equal(DUTY.length,5);assert.equal(new Set(DUTY.map(one=>one.id)).size,5);
for(const one of DUTY)for(const text of [one.title,one.text,one.why,one.kept,one.broken])if(text){
  assert(text.length<=62,text);assert(section.includes(text),'shared.md 6.16 has not: '+text);assert.doesNotMatch(text,/李承禮|張守恆|周啟文|陳柏勳|值班醫師|選項|任務|玩家|404|408C|小滿/);
}
for(const text of [DUTY_TEXT.lead,DUTY_TEXT.foot,DUTY_TEXT.whole,DUTY_TEXT.relief,DUTY_TEXT.end,DUTY_TEXT.all])assert(section.includes(text),text);
assert.match(DUTY_TEXT.foot,/自己的全名/,'how one signs at the end stays on the sheet');
// Each of them is named on the page where it is put to the test.
assert(CALL_TEXT.title.endsWith(dutyTag('call'))&&ORDER_TEXT.title.endsWith(dutyTag('order'))&&EXTRA_TEXT.title.endsWith(dutyTag('count')));assert(rulesByMark.shadow.startsWith(dutyTag('name')));
assert(legendLead({evidence:{'rule:glass':{}}},'second_campus_5f').startsWith(dutyTag('name')));assert.equal(NUMERAL[5],'五');
// ---- every route comes to the bridge, and what is asked there is the fifth rule ---------------------------------------------
let bridges=0,rolls=0;
for(const role of Object.keys(IDENTITY_ROUTES)){
  let here=0;for(const step of IDENTITY_ROUTES[role])for(const beat of getIdentityRouteScene(step,role,{round:1}))for(const item of beat.play){
    const flag=item.choice?.flag||item.rollcall,id=flag&&dutyOf(flag);if(!id)continue;id==='bridge'?here++:rolls++;
    // The answer that breaks the rule is one that can be given, and the other one keeps it.
    const values=item.choice?item.choice.options.map(o=>o.value):[item.yes,item.no],seen=values.map(value=>dutyState({story:{flags:{[flag]:value}}})[id]);assert.deepEqual([...seen].sort(),['broken','kept'],flag);
    if(id==='bridge')assert.match(item.choice.options[seen.indexOf('broken')].text,/^回頭/);
  }
  assert.equal(here,1,role+' is asked on the bridge once');bridges+=here;
}
assert.equal(bridges,4);assert.equal(rolls,3,'three routes hear a roll call');
{ // The head of the card says so.
  const heads=[],p=new BeatPlayer({context:()=>({round:1}),flag(){},ui:{openStoryChoice(form){heads.push(form.title);form.onPrimary();},closeStoryChoice(){},showDialogue(lines,done){done();}}});p.ui??={openStoryChoice(form){heads.push(form.title);form.onPrimary();},closeStoryChoice(){},showDialogue(lines,done){done();}};
  await p.ask({title:'天橋中段',body:'',options:['a','b'],flag:'M5_LOOKED_BACK'});await p.ask({title:'櫃台',body:'',options:['a','b'],flag:'SOMETHING'});assert.deepEqual(heads,['天橋中段　／　守則五','櫃台']);
}
// ---- what is kept, what is broken, read off what really happened --------------------------------------------------------------
const none={call:'',order:'',count:'',name:'',bridge:''};assert.deepEqual(dutyState(shift().runSave),none);assert.deepEqual(dutyState(null),none);
{ // The guard's own calls prove nothing; the other voice does.
  const m=shift(),[real]=CALLS.filter(one=>one.real),[first,second]=CALLS.filter(one=>!one.real);answerCall(m,real.id,'told');assert.equal(dutyState(m.runSave).call,'');
  answerCall(m,first.id,'asked');assert.equal(dutyState(m.runSave).call,'kept');answerCall(m,second.id,'told');assert.equal(dutyState(m.runSave).call,'broken');
}
{ // Not to sign is to keep it, whether one said so or let the computer wait.
  const m=at(shift(),.45);assert(closeLate(m));assert.equal(dutyState(m.runSave).order,'kept');answerOrder(m,ORDERS[1].id,false);assert.equal(dutyState(m.runSave).order,'kept');answerOrder(m,ORDERS[2].id,true);assert.equal(dutyState(m.runSave).order,'broken');
}
for(const good of [true,false]){const m=shift('ZHOU');noteRule(m,'annie','x',good);assert.equal(dutyState(m.runSave).name,good?'kept':'broken');const n=shift('ZHOU');resolveMark(n,'shadow',false,!good);assert.equal(dutyState(n.runSave).name,good?'kept':'broken');}
// ---- said once, one after the other, and all five together --------------------------------------------------------------------
{
  const m=shift('LI'),run=m.runSave,flags=(run.story??={}).flags??={};assert.equal(dutyNews(m),null);
  noteRule(m,'annie','x',true);let news=dutyNews(m);assert.equal(news.n,4);assert.equal(news.state,'kept');assert(!news.whole);assert.equal(dutyNews(m),null,'once');
  answerCall(m,'c3','asked');keepExtra(m);at(m,.2);answerOrder(m,'o1',false);assert.deepEqual([dutyNews(m).n,dutyNews(m).n,dutyNews(m).n],[1,2,3]);
  flags.M5_LOOKED_BACK='A';news=dutyNews(m);assert.equal(news.n,5);assert.equal(news.state,'broken');assert(news.whole,'the last of the five brings the line under all of them');
  assert.deepEqual(dutyTally(run),{met:5,kept:4});assert.equal(dutyEnding(run),'五條，遇到五條，守住四條。');
  // Four kept: four scratches off, one at a time, and never more than there are.
  assert.equal(dutyRelief(m),0,'nothing to take off');run.stalker={scratches:2};const spent=[dutyRelief(m),dutyRelief(m),dutyRelief(m)];assert(spent[0]&&spent[1]&&spent[0]!==spent[1]&&!spent[2]);assert.equal(stalkerScratches(run),0);
  run.stalker.scratches=9;assert(dutyRelief(m)&&dutyRelief(m));assert.equal(dutyRelief(m),0,'each only once');assert.equal(stalkerScratches(run),7);
  // The chapter is begun again: the answer is gone, and may be another one the next time.
  delete flags.M5_LOOKED_BACK;assert.equal(dutyNews(m),null);flags.M5_LOOKED_BACK='B';news=dutyNews(m);assert.equal(news.state,'kept');assert(!news.whole,'the line under all of them is said once');assert.equal(dutyEnding(run),DUTY_TEXT.all);
  run.runEnded=true;assert.equal(dutyNews(m),null);assert.equal(dutyRelief(m),0);assert.equal(dutyEnding(shift().runSave),'');
}
{ // Whoever breaks them is called to the glass sooner (ShiftWarning.js).
  const m=shift();assert.equal(violations(m.runSave),0);answerCall(m,'c3','told');answerOrder(at(m,.2),'o1',true);assert.equal(violations(m.runSave),2);
}
{ // A rule that is broken afterwards takes nothing off any more.
  const m=shift();answerCall(m,'c3','asked');dutyNews(m);answerCall(m,'c5','told');assert.equal(dutyNews(m).state,'broken');m.runSave.stalker={scratches:3};assert.equal(dutyRelief(m),0);
}
// ---- what is seen ---------------------------------------------------------------------------------------------------------------
{
  const m=shift(),plain=dutyPaper(null);assert.equal(plain.match(/<li/g).length,5);assert.equal(dutyPaper(m.runSave),plain,'before anything has happened there are only the rules');assert.doesNotMatch(plain,new RegExp(DUTY[1].why));
  answerCall(m,'c3','told');const paper=dutyPaper(m.runSave);assert.match(paper,/class="broken"/);assert(paper.includes(DUTY[0].why)&&!paper.includes(DUTY[1].why)&&!paper.includes(DUTY_TEXT.whole));
  // The slip: one at a time, never while somebody speaks, gone by itself.
  const made=[];const node=tag=>({tag,children:[],textContent:'',className:'',setAttribute(){},append(...a){this.children.push(...a);},remove(){made.splice(made.indexOf(this),1);}});
  globalThis.document={getElementById:()=>made[0]||null,createElement:node,body:{append:o=>made.push(o)}};const tick=ruleWatch(m);
  for(let i=0;i<40;i++)tick(.1,false);assert.equal(made.length,0,'not while somebody is speaking');for(let i=0;i<20;i++)tick(.1,true);assert.equal(made.length,1);const words=o=>o.textContent+o.children.map(words).join('｜');assert(words(made[0]).includes(DUTY[0].broken)&&words(made[0]).includes(DUTY_TEXT.broken)&&words(made[0]).includes('守則　一'));
  answerOrder(at(m,.2),'o1',false);for(let i=0;i<30;i++)tick(.1,true);assert(words(made[0]).includes(DUTY[0].broken),'the first is not pushed away');for(let i=0;i<90;i++)tick(.1,true);assert(words(made[0]).includes(DUTY[1].kept));for(let i=0;i<140;i++)tick(.1,true);assert.equal(made.length,0);
}
console.log('PASS five rules, each of something that happens anyway: kept or broken as it was done, said once, one scratch off for each that was kept');
