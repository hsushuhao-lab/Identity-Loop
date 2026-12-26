// People stop reading. Between two things the player does (walk, press, choose, solve) there are
// at most eight pages, once or twice a route a scene that may run to twelve; nothing sends the
// player to press the same thing twice in a row, and a route does not grow back.
import assert from 'node:assert/strict';
import {IDENTITY_ROUTES} from '../src/story/IdentityRoutes.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
const MOST={ZHANG:190,LI:210,ZHOU:230,CHEN:215},PEAKS=3,LONG=8,PEAK=12;
const problems=[];
for(const role of ['ZHANG','LI','ZHOU','CHEN']){
  const module=await import(`../src/story/script/${role}.js`),script=module.default||Object.values(module)[0];
  const beats=Object.entries(script).flatMap(([step,scene])=>(scene.beats||[]).map(beat=>({...beat,key:step+':'+beat.id})));
  const peaks=new Set();let least=Infinity,most=0;
  for(const round of [1,2,3,4])for(const first of [0,1])for(const marks of [0,2]){
    // Flags as someone gets them who always takes the first, or always the second answer.
    const flags={};let total=0;
    const said=item=>(item.if||[]).every(([kind,key,values])=>{
      const has=[].concat(values??[]).includes(String(flags[key]??''));
      return kind==='r'?key.includes(round):kind==='s'?marks>=key&&marks<=values:kind==='f'?has:kind==='n'?!has:false;
    });
    for(const beat of beats){
      let run=0,longest=0;const page=()=>{run++;total++;longest=Math.max(longest,run);},rest=()=>{run=0;};
      const play=list=>{for(const item of list||[]){
        if(!said(item))continue;
        if(item.who)page();
        else if(item.choice){const option=item.choice.options[first&&!item.choice.options[1].fail||item.choice.options[0].fail?1:0];rest();flags[item.choice.flag]=option.value;play(option.then);}
        else if(item.rollcall){rest();flags[item.rollcall]=String(item[first?'no':'yes']??(first?'false':'true'));}
        else if(item.set)Object.assign(flags,item.set);
        else if(item.act||item.puzzle||item.register||item.drafts||item.flyleaf||item.cue==='chase'||item.tape==='start')rest();
      }};
      play(beat.play);
      if(beat.play?.some(item=>item.tape))continue; // the tape is listened to, not read
      if(longest>PEAK)problems.push(`${role} ${beat.key} 第 ${round} 輪：連續 ${longest} 頁`);
      else if(longest>LONG)peaks.add(beat.key);
    }
    least=Math.min(least,total);most=Math.max(most,total);
  }
  if(peaks.size>PEAKS)problems.push(`${role}：超過 ${LONG} 頁的段落有 ${peaks.size} 段（${[...peaks].join('、')}），最多 ${PEAKS} 段`);
  if(most>MOST[role])problems.push(`${role}：一輪最多要按 ${most} 頁，上限 ${MOST[role]}`);
  beats.forEach((beat,i)=>{
    const before=beats[i-1]?.bind?.ids||[],now=beat.bind||{};
    if(!now.auto&&now.ids?.length===1&&before.length===1&&before[0]===now.ids[0])problems.push(`${role} ${beat.key}：同一樣東西要按第二次，容易漏掉`);
  });
  console.log(`${role}: ${least}–${most} pages in ${beats.length} scenes, longer ones: ${[...peaks].join(', ')||'none'}`);
}
assert.deepEqual(problems,[]);
console.log('PASS the story stays short enough to be read');
// The emergency floor: whatever is to be done at the bed, at the desk or at the doctor's computer is
// done in one go. During one stay nobody is sent back to a place he has already been.
{
  const place=id=>/^ER_(NURSE_COMPUTERS|DESK_PHONE)$/.test(id)?'desk':id==='ER_DOCTOR_CHARTING'?'computer':id==='2F_JANE_DOE_ASSESSMENT'?'bed':null,walks={};
  for(const [identity,route] of Object.entries(IDENTITY_ROUTES)){
    let stay=[];walks[identity]=0;
    for(const step of route)for(const beat of getIdentityRouteScene(step,identity)){
      if(beat.zoneId!=='first_campus_2f'){stay=[];continue;}
      const at=beat.bind.ids?.map(place).find(Boolean);if(!at||stay.at(-1)===at)continue;
      assert(!stay.includes(at),`${identity} ${step}: back to the ${at} after ${stay.join(' → ')}`);stay.push(at);walks[identity]++;
    }
  }
  assert(Object.values(walks).every(n=>n<=3),JSON.stringify(walks));console.log('PASS nobody runs to and fro in the emergency room',JSON.stringify(walks));
}
// A paper of a few lines is one sheet, so that nobody misses its second page.
{
  const node=()=>({classList:{add(){},remove(){},contains:()=>false,toggle(){}},style:{},dataset:{},addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],append(){},setAttribute(){}});
  globalThis.document??={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:node,body:node()};globalThis.window??={addEventListener(){},matchMedia:()=>({matches:false})};
  const {oneSheet}=await import('../src/ui/UIManager.js');
  assert.deepEqual(oneSheet(['一','二']),['一\n\n二']);
  assert.deepEqual(oneSheet(['一'.repeat(200),'二'.repeat(200),'三']),['一'.repeat(200),'二'.repeat(200)+'\n\n三'],'a long one still turns');
  const dossier=[{kind:'personnel'},{kind:'personnel'}];assert.equal(oneSheet(dossier),dossier);
  console.log('PASS short papers fit on one sheet');process.exit(0);
}
