// The story keeps to one thing at a time.
// Every route is nine questions; each is asked once, answered in one plain line,
// and the answer opens the next. The panel holds the question and one step. People
// and papers beside the route wait in the notebook, each with a line that says what
// it has to do with 409. A stranger is told who is speaking.
//   node --max-old-space-size=1024 scripts/test-story-focus.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// A page small enough to read back what the panel wrote on it.
class El{
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.attrs={};this.own='';this.className='';this.hidden=false;
    const list=()=>new Set(this.className.split(/\s+/).filter(Boolean)),save=set=>{this.className=[...set].join(' ');};
    this.classList={contains:c=>list().has(c),add:(...c)=>{const s=list();c.forEach(x=>s.add(x));save(s);},remove:(...c)=>{const s=list();c.forEach(x=>s.delete(x));save(s);},
      toggle:(c,on)=>{const s=list();if(on??!s.has(c))s.add(c);else s.delete(c);save(s);}};}
  append(...nodes){for(const n of nodes){const node=typeof n==='string'?{text:n,children:[]}:n;node.parent=this;this.children.push(node);}}
  appendChild(node){this.append(node);return node;}
  prepend(node){this.children.unshift(node);}
  before(...nodes){this.parent.children.splice(this.parent.children.indexOf(this),0,...nodes);for(const n of nodes)n.parent=this.parent;}
  replaceChildren(...nodes){this.children=[];this.own='';this.append(...nodes);}
  remove(){const at=this.parent?.children.indexOf(this)??-1;if(at>=0)this.parent.children.splice(at,1);}
  setAttribute(k,v){this.attrs[k]=v;}addEventListener(){}
  set textContent(v){this.children=[];this.own=String(v);}
  get textContent(){return this.own+this.children.map(c=>c.text??c.textContent).join('');}
  all(test,out=[]){for(const c of this.children)if(c instanceof El){if(test(c))out.push(c);c.all(test,out);}return out;}
}
const panel=new El('div'),head=new El('div'),list=new El('div');panel.append(head,list);
const page={hidden:false,body:new El('body'),documentElement:new El('html'),head:new El('head'),
  createElement:tag=>new El(tag),createTextNode:text=>({text,children:[]}),
  getElementById:id=>id==='task-panel'?panel:null,
  querySelector:s=>s==='#task-panel .task-header'?head:s==='#task-panel .task-list'?list:null,
  querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},exitPointerLock(){}};
globalThis.document=page;
globalThis.window={location:{search:''},addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false})};
globalThis.location=window.location;
const log=console.log;console.log=console.info=()=>{};

const {NIGHT_QUESTIONS,SIDE_TIES,STAFF_ROLES,namePlate,nightOf,nightTurn,questionLog}=await import('../src/story/NightQuestions.js');
const {sit,play,soft,openAt,IDENTITY_ROUTES}=await import('./story/play.mjs');
const {UIManager}=await import('../src/ui/UIManager.js');
const {renderQuestionLog}=await import('../src/ui/QuestionLog.js');
const {getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js');
const {IDENTITY_PROFILES}=await import('../src/core/IdentityManager.js');
const {anonymousNarrative,maskIdentity}=await import('../src/story/IdentityPrivacy.js');
const {nameParts,voiceOf}=await import('../src/ui/DialogueStage.js');
const routes=Object.keys(IDENTITY_ROUTES),pass=text=>log('PASS '+text);
const FORBIDDEN=/主線|支線|任務|線索|關卡|玩家|M\d|undefined/;

// 1. Nine questions a route, one question each, one answer each, no gap and no overlap.
for(const identity of routes){
  const nights=NIGHT_QUESTIONS[identity],me=IDENTITY_PROFILES[identity];
  assert.equal(nights.length,9,identity);
  assert.deepEqual(nights.flatMap(n=>n.steps),[...IDENTITY_ROUTES[identity]],identity+': every chapter belongs to one question');
  assert.equal(new Set(nights.map(n=>n.ask)).size,9,identity+': no question is asked twice');
  maskIdentity(identity);
  for(const {ask,found,steps} of nights){
    const where=`${identity} ${steps[0]}`;
    assert.equal((ask.match(/？/g)||[]).length,1,`${where}: one question: ${ask}`);
    assert(ask.endsWith('？')&&ask.length<=28,`${where}: ${ask}`);
    assert(found.endsWith('。')&&!/？/.test(found)&&found.length<=46,`${where}: a plain answer (${found.length}): ${found}`);
    assert(!FORBIDDEN.test(ask+found),where+': '+ask+found);
    // Which of the four the player is stays the player's to find out.
    assert.equal(anonymousNarrative(ask+found),ask+found,where+' names the player');
    assert(!(ask+found).includes(me.name),where+' names the player');
  }
  assert.equal(nights[8].ask,NIGHT_QUESTIONS.ZHANG[8].ask,'the last question is everybody\'s');
}
maskIdentity(null);
pass('36 questions: one per stretch, one plain answer each, never the name of the player');

// 2. An answer only says what the shift has shown by then: its names and numbers have all been read.
{
  const read=new Map();
  for(const identity of routes){
    const run=sit({identity,pick:({options})=>/先建「不詳男」，讓他|按建檔/.test(options[0])?1:0}),turns=[];
    run.director.onNight=turn=>{turns.push({...turn,seen:run.pages.length});};
    await play(run);
    assert.deepEqual(run.failures,[],identity);
    const nights=NIGHT_QUESTIONS[identity];
    assert.deepEqual(turns.map(({found,ask})=>[found,ask]),nights.slice(0,8).map((n,i)=>[n.found,nights[i+1].ask]),identity+': eight cards, each an answer and the question it leads to');
    turns.forEach(({found,ask,seen},i)=>{
      const said=run.pages.slice(0,seen).map(p=>p.speaker+p.text).join('\n')+run.choices.map(c=>c.title+c.body).join('\n');
      for(const token of found.match(/\d{2}:\d{2}|\d{3,4}|林婉真|劉志遠|張醫師|手圈|複核|手冊|便條|保險箱|代管袋|識別證|用畢|備忘|核銷單|借用單|查哨/g)||[])
        assert(said.includes(token),`${identity} answer ${i+1} speaks of ${token} before anyone else did: ${found}`);
      for(const token of ask.match(/\d{3,4}|手圈|便條|識別證|帶子|鑰匙/g)||[])
        assert(said.includes(token)||turns.slice(0,i+1).some(t=>t.found.includes(token)),`${identity} question ${i+2} speaks of ${token} too early: ${ask}`);
    });
    read.set(identity,run);
    const rows=questionLog(run.manager);
    assert.deepEqual(rows.map(r=>r.ask),nights.map(n=>n.ask));
    assert.deepEqual(rows.map(r=>!!r.found),[...Array(8).fill(true),false]);
  }
  pass('the answers keep to what has been read, and each one opens the next question');

  // 3. A stranger's plate says what they do. At most two new voices with a name in one stretch.
  for(const [identity,run] of read){
    const met=new Set();
    for(const {steps} of NIGHT_QUESTIONS[identity]){
      const fresh=new Set();
      for(const {speaker,at} of run.pages.filter(p=>steps.includes(p.at?.split(':')[0]))){
        const name=speaker.replace(/^▣/,'').split('・')[0];
        if(Object.values(IDENTITY_PROFILES).some(p=>p.name===name))assert.fail(`${identity} ${at}: one of the four speaks by name`);
        if(!STAFF_ROLES[name])continue;
        if(!/報修單|01 床/.test(speaker)){
          const parts=nameParts(namePlate(speaker)),role=parts.find(p=>p.kind==='role')?.text||'';
          assert.equal(parts.find(p=>p.kind==='nm')?.text,name,`${identity} ${at}: ${namePlate(speaker)}`);
          assert(role.startsWith(STAFF_ROLES[name]),`${identity} ${at}: ${speaker} is not introduced`);
          assert.equal(voiceOf(namePlate(speaker)),voiceOf(speaker),`${speaker} still sounds the same`);
        }
        if(!met.has(name)){met.add(name);fresh.add(name);}
      }
      assert(fresh.size<=2,`${identity} ${steps[0]}: too many new people at once: ${[...fresh]}`);
    }
    // Every name somebody speaks under is one of these; nobody talks without a post.
    for(const {speaker} of run.pages){
      const name=speaker.replace(/^▣/,'').split('・')[0];
      if(/^[林王劉謝趙許張李周陳][\u4e00-\u9fff]{1,2}$/.test(name))assert(STAFF_ROLES[name],`${identity}: ${speaker} has no post`);
    }
  }
  assert.equal(namePlate('林婉真'),'四樓護理師・林婉真');
  assert.equal(namePlate('王世榮・電話'),'王世榮・一樓警衛電話');
  for(const same of ['內心','二院護理師・電話','劉志遠・報修單','他'])assert.equal(namePlate(same),same);
  pass('everyone with a name has a post on the plate, and at most two are new in a stretch');
}

// 4. Whatever waits beside the route, the panel holds the question and one step.
{
  const show=UIManager.prototype.renderTaskBoard;
  const rows=()=>list.all(e=>e.classList.contains('task-item')),asks=()=>list.all(e=>e.classList.contains('night-question'));
  let boards=0,beside=0;
  for(const identity of routes){
    const run=sit({identity,pick:({options})=>/先建「不詳男」，讓他|按建檔/.test(options[0])?1:0});
    // Everything that can wait is waiting: the family, the calls, the finds.
    for(const id of ['stairs:first_campus_4f','rule:secretary','4b:family','rule:glass'])run.manager.runSave.evidence[id]={id,category:'route',visibleText:'x'};
    const ui=soft({closeTaskGuide:null,nightQuestion:()=>nightOf(identity,run.director.step)?.ask||''});
    run.ui.renderTaskBoard=(title,items)=>{
      show.call(ui,title,items);
      if(!items.length)return;
      boards++;beside+=items.length-1;
      const where=`${identity} ${run.director.step}`;
      assert.equal(rows().length,1,where+': one step');
      assert.equal(rows()[0].id,'identity-route-objective',where);
      assert(rows()[0].textContent.includes(items.find(i=>i.main).text),where);
      assert.equal(asks().length,1,where+': one question');
      assert.equal(asks()[0].children[1].textContent,nightOf(identity,run.director.step).ask,where);
      assert(!/共 \d+ 項|待辦任務.*待辦任務/.test(panel.textContent),where);
      assert(!FORBIDDEN.test(list.textContent.replace('待辦任務','')),where+': '+list.textContent);
      assert.equal(items.filter(i=>i.main).length,1);
      assert.equal(ui.fieldLeads.length,items.length,where+': the notebook still knows all of it');
      for(const item of items.filter(i=>!i.main)){
        assert.equal(item.tie,SIDE_TIES[item.id],where);assert(item.tie,`${item.id} says nothing about 409`);
        assert(!list.textContent.includes(item.text),where+': '+item.text);
        assert(!String(items.find(i=>i.main).guide()).includes(item.way||item.text),where+': the hint is for the one step');
      }
    };
    await play(run);
  }
  assert(boards>200,'only '+boards);assert(beside>100,'only '+beside+' things beside the route');
  for(const [id,line] of Object.entries(SIDE_TIES))assert(line.endsWith('。')&&line.length<=42&&!FORBIDDEN.test(line),id+': '+line);
  pass(`${boards} panels with one question and one step; ${beside} other things kept to the notebook`);
}

// 5. The first page of the notebook: question, answer, question, answer, the open one last.
{
  const run=await openAt('LI','LI_ER_0033'),box=new El('div');
  renderQuestionLog(box,questionLog(run.manager));
  const rows=box.all(e=>e.tag==='li');
  assert.equal(rows.length,4);
  assert.deepEqual(rows.map(r=>r.className),['answered','answered','answered','open']);
  rows.forEach((row,i)=>{
    assert.equal(row.children[0].textContent,NIGHT_QUESTIONS.LI[i].ask);
    assert.equal(row.children[1].textContent,i<3?'查到了：'+NIGHT_QUESTIONS.LI[i].found:'還在查。');
  });
  assert(!box.textContent.includes(NIGHT_QUESTIONS.LI[3].found),'an open question does not give its answer away');
  const none=new El('div');renderQuestionLog(none,[]);assert.equal(none.children.length,0);
  assert.equal(nightTurn('LI','M1','M2'),null,'no card while the question stays the same');
  // The card: one line of answer, one line of question. The next beat waits behind it.
  const act=readFileSync(new URL('../src/story/ActPresentationDirector.js',import.meta.url),'utf8');
  assert.match(act,/subtitle:\['查到了：'\+found,lacking\]\.filter\(Boolean\)\.join\('\\n'\),title:ask/);
  const held=await openAt('ZHANG','ZHANG_4F_WITNESS_RETURN',{beat:0}),order=[];
  let turnPage;held.director.onNight=turn=>{order.push(turn.ask);return new Promise(done=>{turnPage=done;});};
  held.director.step='ZHANG_4F_WITNESS_RETURN';
  await held.director.completeBeat();
  assert.deepEqual(order,[],'the same question runs on into the next chapter');
  const last=getIdentityRouteScene('ZHANG_3F_OBSERVATION_RECORD','ZHANG').length;
  for(let i=1;i<last;i++)await held.director.completeBeat();
  const done=held.director.completeBeat();
  for(let i=0;i<50&&!turnPage;i++)await new Promise(r=>setTimeout(r,2));
  assert.deepEqual(order,[NIGHT_QUESTIONS.ZHANG[6].ask]);
  assert.equal(held.manager.currentRouteStep,'M6','the chapter is on file before the card is shown');
  assert.equal(held.director.busy,true,'nothing else begins behind the card');
  turnPage();await done;
  assert.equal(held.director.busy,false);
  held.director.onNight=()=>{throw new Error('no picture');};
  const warn=console.warn;console.warn=()=>{};
  await held.director.showNight({found:'a',ask:'b'});console.warn=warn;
  clearTimeout(held.director.autoTimer);
  pass('the notebook retells the night in order; the card waits, and never holds the shift');
}
log('PASS story focus');
process.exit(0);
