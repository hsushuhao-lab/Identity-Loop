// What 小滿 is for: she looks for her father the way the player looks for a name. Seven things she left, one
// question, one name called over the loudspeaker. No mistake brings her nearer and nothing of hers says who
// the player is.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const log=console.log;console.log=console.info=()=>{};
const X=await import('../src/story/Xiaoman.js'),{IdentityManager}=await import('../src/core/IdentityManager.js'),{CANDIDATES,NAME_TYPE,addScar}=await import('../src/story/CaseNotes.js');
const {questionsFor,askWitness}=await import('../src/story/WitnessQuestions.js'),{callState}=await import('../src/story/LastCall.js'),{caseStatus}=await import('../src/story/CaseStatus.js');
const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8'),pass=text=>log('PASS '+text);
let json=null;const store={getItem:()=>json,setItem:(_,v)=>{json=v;}},ROLES=['ZHANG','LI','ZHOU','CHEN'],shift=role=>{json=null;return IdentityManager.createForTest(role,store);};
const {TRACES,XIAOMAN,FATHER}=X,len=text=>[...text].length;

// 1. Mistakes are nobody's way to her.
assert.equal(X.wrongAnswer,undefined);
for(const file of ['story/IdentityRouteDirector.js','story/Confrontation.js','story/BeatPlayer.js','ui/SignOutPanel.js','ui/IdentityLoopPanel.js'])assert.doesNotMatch(read(file),/wrongAnswer|onWrongPins|hooks\.wrong/,file);
{const m=shift('LI');for(let n=0;n<9;n++)addScar(m,'caught');assert.deepEqual(X.handsOnGlass(m.runSave),{hands:0,fresh:false,due:false,gentle:false});}
pass('no wrong answer, scratch or chase counts for anything with her');

// 2. Seven things, one to a floor, and together they are enough to know his name.
{
  assert.equal(TRACES.length,7);assert.equal(new Set(TRACES.map(t=>t.zone)).size,7);assert.equal(new Set(TRACES.map(t=>t.id)).size,7);
  const all=[...TRACES.flatMap(t=>[t.title,t.label,t.lead,t.learn,...t.pages]),...XIAOMAN.ask,...XIAOMAN.hands,XIAOMAN.after,...Object.values(XIAOMAN.hints),...Object.values(XIAOMAN.whose),...XIAOMAN.heard.map(l=>l.text)];
  for(const text of all){assert(!CANDIDATES.some(c=>text.includes(c.name)||text.includes(c.id)),'names a doctor: '+text);assert.doesNotMatch(text,/任務|選項|玩家|累積|次數|通關|結局/,text);assert(!text.includes(FATHER),'gives his name away: '+text);}
  for(const t of TRACES){assert(t.pages.length>=2);for(const page of t.pages)assert(len(page)<=130,t.id+' '+len(page));assert(len(t.learn)<=48,t.learn);}
  const known=TRACES.map(t=>t.learn+t.pages.join('')).join('');
  assert(known.includes('劉小滿')&&known.includes('也姓劉')&&known.includes('工務')&&known.includes('遠')&&known.includes('不詳男'));
  // The man himself says his name on every route, whatever happens there.
  for(const role of ROLES)assert.match(read(`story/script/${role}.js`),/"who":"劉志遠"/,role);
  for(const [i,ch] of [...FATHER].entries())assert(NAME_TYPE[i].includes(ch));
}
pass('seven things on seven floors, none names a doctor or her father');

// 3. One hand, two hands, then she asks, once; it lasts over a reload.
for(const role of ROLES){
  let m=shift(role);const state=()=>X.handsOnGlass(m.runSave),before=JSON.stringify(caseStatus(m));
  assert(X.findTrace(m,'photo'));assert.equal(X.findTrace(m,'photo'),false,'found once');assert.equal(X.findTrace(m,'nothing'),false);
  assert.deepEqual([state().hands,state().fresh,state().due],[1,true,false]);X.handSeen(m);assert.equal(state().fresh,false);
  X.findTrace(m,'bridge');m=new IdentityManager(store);assert.deepEqual([state().hands,state().fresh,state().due],[2,true,false],'after a reload');
  assert.equal(X.traceLead('first_campus_1f',m.runSave),TRACES[0].lead);
  X.findTrace(m,'game');assert(state().due);X.sheCame(m);assert.deepEqual([state().hands,state().fresh,state().due],[2,false,false],'her hands stay until he has been called');
  for(const id of ['ticket','paging','plate','height'])X.findTrace(m,id);assert.equal(state().due,false,'she asks once');
  assert.match(X.traceLead('first_campus_1f',m.runSave),/麥克風/);assert.equal(X.traceLead('skybridge',m.runSave),'');
  assert.deepEqual(X.whatIsKnown(m.runSave).length,8);
  // Called by any other name nobody stands up; it costs nothing and she says a little more.
  const scars=m.runSave.stalker?.scratches||0;
  for(const name of ['林婉真','不詳男',CANDIDATES[0].name]){const answer=X.callFather(m,name);assert.equal(answer.ok,false);assert.equal(answer.pages.length,3);assert(answer.pages[0].text.includes(name));assert(!X.fatherNamed(m.runSave));}
  assert.equal(m.runSave.stalker?.scratches||0,scars);assert.deepEqual(X.heardBy(m.runSave,'x'),[]);
  const right=X.callFather(m,FATHER);assert(right.ok&&!X.fatherNamed(m.runSave),'not before she has answered');assert(X.fatherCalled(m)&&X.fatherNamed(m.runSave)&&!X.fatherCalled(m));for(const page of right.pages)assert(len(page.text)<=62,page.text);
  assert.deepEqual(state(),{hands:0,fresh:false,due:false,gentle:true});assert.equal(callState(m.runSave.evidence),'named');assert.equal(X.traceLead('first_campus_1f',m.runSave),'');
  // None of it moves the shift, and none of it is a note for 04:09.
  assert.equal(JSON.stringify(caseStatus(m)),before);
  const own=CANDIDATES.find(c=>c.identity===role).name;assert.equal(X.heardBy(m.runSave,own)[0].text,`「${own}。」`);
  m.startNewRun({restart:true});assert.deepEqual(X.tracesFound(m.runSave),[]);
}
{
  const m=shift('LI');for(const [ids,hint] of [[[],'height'],[['height'],'photo'],[['height','photo'],'plate'],[['height','photo','plate'],'last']]){for(const id of ids)X.findTrace(m,id);assert.equal(X.callFather(m,'王守文').pages[2].text,XIAOMAN.hints[hint]);}
  m.runSave.xiaoman={wrong:'x',visits:-4};assert.deepEqual(X.handsOnGlass(m.runSave).hands,2);m.runSave.runEnded=true;assert.equal(X.findTrace(m,'bridge'),false);
  // The save of an older version counted mistakes; it means nothing now.
  const old=shift('CHEN');old.runSave.xiaoman={wrong:3,told:2,visits:0};assert.deepEqual(X.handsOnGlass(old.runSave),{hands:0,fresh:false,due:false,gentle:false});
}
pass('two hands, one question, one name; kept with the shift, and never a price');

// 4. She is the one who says the player's name back, after it is signed and never before.
{
  const panel=read('ui/SignOutPanel.js'),sign=panel.slice(panel.indexOf('  sign(){'),panel.indexOf('  // The shift is over and saved.'));
  assert(sign.indexOf("this.judge().code!=='OK'")<sign.indexOf('heardBy(this.manager.runSave,this.name)'));assert.equal(panel.split('heardBy(').length,2);assert.doesNotMatch(panel,/writtenPieces|XIAOMAN/);
  const m=shift('LI'),of=actor=>questionsFor(m.runSave,actor).find(q=>q.id.endsWith(':hands'));
  for(const actor of ['lin','cleaner'])assert(!of(actor));
  X.findTrace(m,'photo');for(const actor of ['lin','cleaner']){const q=of(actor);assert.equal(q.label,'玻璃上的小手印是誰的？');assert(len(q.reply)<=62,q.reply);assert.equal(askWitness(m,actor,q),q.reply);}
  for(const actor of ['er','watch','history'])assert(!of(actor));
  const clerk=questionsFor(m.runSave,'clerk')[0];askWitness(m,'clerk',clerk);assert.match(questionsFor(m.runSave,'clerk')[0].reply,/等她爸爸，工務組的。小滿以前住過院/);
  assert.equal(XIAOMAN.ask.join(''),'「大哥哥，陪我玩嗎？這次換你猜。我爸爸叫什麼名字。」');
}
pass('two people can say whose hands they are, and she answers when the name is signed');log('XIAOMAN GAME PASS');process.exit(0);
